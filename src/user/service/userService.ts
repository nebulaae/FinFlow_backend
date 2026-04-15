import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { Op } from 'sequelize';
import userRepository from '../repository/userRepository';
import transactionRepository from '../../transaction/repository/transactionRepository';
import {
  AppError,
  UnauthorizedError,
  ValidationError,
  NotFoundError,
} from '../../../shared/utils/errorHandler';
import {
  UserRole,
  UserStatus,
  TransactionType,
  TransactionStatus,
  Currency,
} from '../../../shared/types/types';
import db from '../../../shared/config/database';
import { v4 as uuidv4 } from 'uuid';

const JWT_SECRET = process.env.JWT_SECRET || 'finflow_secret';
const JWT_REFRESH_SECRET =
  process.env.JWT_REFRESH_SECRET || 'finflow_refresh_secret';
const MAX_LOGIN_ATTEMPTS = 5;
const LOCK_DURATION_MS = 15 * 60 * 1000;

export class UserService {
  // ─── Auth ────────────────────────────────────────────────────────────────────
  async register(data: any) {
    const existing = await userRepository.findByEmail(data.email);
    if (existing) throw new ValidationError('Email already in use');

    const hashedPassword = await bcrypt.hash(data.password, 10);
    const user = await userRepository.create({
      ...data,
      password: hashedPassword,
      role: UserRole.USER,
      status: UserStatus.ACTIVE,
      balance: 0.0,
    });

    const { accessToken, refreshToken } = this.generateTokens(user);
    await userRepository.updateRefreshToken(user.id, refreshToken);
    return { user: user.toJSON(), accessToken, refreshToken };
  }

  async login(data: any) {
    const user = await userRepository.findByEmail(data.email);
    if (!user) throw new UnauthorizedError('Invalid credentials');

    // Check lock
    if (user.lockedUntil && new Date() < user.lockedUntil) {
      const remaining = Math.ceil(
        (user.lockedUntil.getTime() - Date.now()) / 1000 / 60
      );
      throw new UnauthorizedError(
        `Account locked. Try again in ${remaining} minutes`
      );
    }

    const isMatch = await bcrypt.compare(data.password, user.password);
    if (!isMatch) {
      await userRepository.incrementLoginAttempts(user.id);
      const fresh = await userRepository.findById(user.id);
      if (fresh && fresh.loginAttempts >= MAX_LOGIN_ATTEMPTS) {
        await userRepository.update(user.id, {
          lockedUntil: new Date(Date.now() + LOCK_DURATION_MS),
        } as any);
        throw new UnauthorizedError(
          'Too many failed attempts. Account locked for 15 minutes'
        );
      }
      throw new UnauthorizedError('Invalid credentials');
    }

    if (user.status !== UserStatus.ACTIVE)
      throw new UnauthorizedError('Account is blocked or pending');

    await userRepository.resetLoginAttempts(user.id);
    await userRepository.update(user.id, { lastLoginAt: new Date() } as any);

    const { accessToken, refreshToken } = this.generateTokens(user);
    await userRepository.updateRefreshToken(user.id, refreshToken);
    return { user: user.toJSON(), accessToken, refreshToken };
  }

  async refreshToken(token: string) {
    try {
      const decoded = jwt.verify(token, JWT_REFRESH_SECRET) as any;
      const user = await userRepository.findById(decoded.userId);
      if (!user || user.refreshToken !== token)
        throw new UnauthorizedError('Invalid refresh token');
      const tokens = this.generateTokens(user);
      await userRepository.updateRefreshToken(user.id, tokens.refreshToken);
      return tokens;
    } catch {
      throw new UnauthorizedError('Invalid or expired refresh token');
    }
  }

  async logout(userId: string) {
    await userRepository.updateRefreshToken(userId, null);
    return { message: 'Logged out successfully' };
  }

  // ─── Profile / CRUD ──────────────────────────────────────────────────────────
  async getProfile(userId: string) {
    const user = await userRepository.findById(userId);
    if (!user) throw new NotFoundError('User');
    return user.toJSON();
  }

  async updateProfile(userId: string, data: any) {
    const allowed = [
      'firstName',
      'lastName',
      'phone',
      'address',
      'avatarUrl',
      'dateOfBirth',
    ];
    const filtered: any = {};
    allowed.forEach((k) => {
      if (data[k] !== undefined) filtered[k] = data[k];
    });
    const updated = await userRepository.update(userId, filtered);
    if (!updated) throw new NotFoundError('User');
    return updated.toJSON();
  }

  async changePassword(
    userId: string,
    currentPassword: string,
    newPassword: string
  ) {
    const user = await userRepository.findById(userId);
    if (!user) throw new NotFoundError('User');
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) throw new ValidationError('Current password is incorrect');
    const hashed = await bcrypt.hash(newPassword, 10);
    await userRepository.update(userId, { password: hashed } as any);
    return { message: 'Password changed successfully' };
  }

  async setPin(userId: string, pin: string) {
    if (!/^\d{4}$/.test(pin))
      throw new ValidationError('PIN must be exactly 4 digits');
    const hashed = await bcrypt.hash(pin, 10);
    await userRepository.update(userId, { pin: hashed } as any);
    return { message: 'PIN set successfully' };
  }

  async getAllUsers() {
    return await userRepository.findAll();
  }

  async deleteUser(userId: string) {
    const deleted = await userRepository.delete(userId);
    if (!deleted) throw new NotFoundError('User');
    return { message: 'User deleted' };
  }

  // ─── Deposit / Withdraw ──────────────────────────────────────────────────────
  async deposit(userId: string, amount: number, note?: string) {
    if (amount <= 0 || amount > 1_000_000)
      throw new ValidationError('Invalid deposit amount');
    const t = await db.transaction();
    try {
      const user = await userRepository.findById(userId);
      if (!user) throw new NotFoundError('User');
      const balanceBefore = Number(user.balance);
      const balanceAfter = balanceBefore + amount;

      await userRepository.updateBalance(userId, amount, t);

      const tx = await transactionRepository.create(
        {
          referenceId:
            `DEP-${Date.now()}-${uuidv4().slice(0, 4)}`.toUpperCase(),
          receiverId: userId,
          type: TransactionType.DEPOSIT,
          status: TransactionStatus.COMPLETED,
          amount,
          fee: 0,
          netAmount: amount,
          currency: user.currency || Currency.USD,
          balanceBefore,
          balanceAfter,
          description: note || 'Deposit',
          completedAt: new Date(),
        },
        t
      );

      await t.commit();
      return { transaction: tx, newBalance: balanceAfter };
    } catch (e) {
      await t.rollback();
      throw e;
    }
  }

  async withdraw(userId: string, amount: number, note?: string) {
    if (amount <= 0 || amount > 1_000_000)
      throw new ValidationError('Invalid withdrawal amount');
    const t = await db.transaction();
    try {
      const user = await userRepository.findById(userId);
      if (!user) throw new NotFoundError('User');
      if (Number(user.balance) < amount)
        throw new AppError('Insufficient funds', 422);
      const balanceBefore = Number(user.balance);
      const balanceAfter = balanceBefore - amount;

      await userRepository.updateBalance(userId, -amount, t);

      const tx = await transactionRepository.create(
        {
          referenceId:
            `WDR-${Date.now()}-${uuidv4().slice(0, 4)}`.toUpperCase(),
          senderId: userId,
          type: TransactionType.WITHDRAWAL,
          status: TransactionStatus.COMPLETED,
          amount,
          fee: 0,
          netAmount: amount,
          currency: user.currency || Currency.USD,
          balanceBefore,
          balanceAfter,
          description: note || 'Withdrawal',
          completedAt: new Date(),
        },
        t
      );

      await t.commit();
      return { transaction: tx, newBalance: balanceAfter };
    } catch (e) {
      await t.rollback();
      throw e;
    }
  }

  // ─── Analytics Dashboard ─────────────────────────────────────────────────────
  async getDashboard(userId: string) {
    const user = await userRepository.findById(userId);
    if (!user) throw new NotFoundError('User');

    const { rows: transactions } =
      await transactionRepository.findByUserId(userId);
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay());

    const monthTxns = transactions.filter(
      (tx) => new Date(tx.createdAt!) >= startOfMonth
    );
    const weekTxns = transactions.filter(
      (tx) => new Date(tx.createdAt!) >= startOfWeek
    );

    const totalIn = transactions
      .filter(
        (tx) =>
          tx.receiverId === userId && tx.status === TransactionStatus.COMPLETED
      )
      .reduce((s, tx) => s + Number(tx.netAmount), 0);

    const totalOut = transactions
      .filter(
        (tx) =>
          tx.senderId === userId && tx.status === TransactionStatus.COMPLETED
      )
      .reduce((s, tx) => s + Number(tx.amount), 0);

    const monthIn = monthTxns
      .filter(
        (tx) =>
          tx.receiverId === userId && tx.status === TransactionStatus.COMPLETED
      )
      .reduce((s, tx) => s + Number(tx.netAmount), 0);

    const monthOut = monthTxns
      .filter(
        (tx) =>
          tx.senderId === userId && tx.status === TransactionStatus.COMPLETED
      )
      .reduce((s, tx) => s + Number(tx.amount), 0);

    // Spending by category this month (payments)
    const categorySpending: Record<string, number> = {};
    monthTxns
      .filter(
        (tx) => tx.senderId === userId && tx.type === TransactionType.PAYMENT
      )
      .forEach((tx) => {
        const cat = tx.serviceCategory || 'other';
        categorySpending[cat] =
          (categorySpending[cat] || 0) + Number(tx.amount);
      });

    // Monthly income/expense chart (last 6 months)
    const monthlyChart: { month: string; income: number; expense: number }[] =
      [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const end = new Date(now.getFullYear(), now.getMonth() - i + 1, 0);
      const label = d.toLocaleString('default', {
        month: 'short',
        year: '2-digit',
      });
      const slice = transactions.filter((tx) => {
        const created = new Date(tx.createdAt!);
        return (
          created >= d &&
          created <= end &&
          tx.status === TransactionStatus.COMPLETED
        );
      });
      const income = slice
        .filter((tx) => tx.receiverId === userId)
        .reduce((s, tx) => s + Number(tx.netAmount), 0);
      const expense = slice
        .filter((tx) => tx.senderId === userId)
        .reduce((s, tx) => s + Number(tx.amount), 0);
      monthlyChart.push({ month: label, income, expense });
    }

    const recentTransactions = transactions.slice(0, 10);

    return {
      balance: Number(user.balance),
      currency: user.currency,
      stats: {
        totalIn,
        totalOut,
        netBalance: totalIn - totalOut,
        monthIn,
        monthOut,
        monthNet: monthIn - monthOut,
        totalTransactions: transactions.length,
        weekTransactions: weekTxns.length,
        monthTransactions: monthTxns.length,
      },
      categorySpending,
      monthlyChart,
      recentTransactions,
    };
  }

  // ─── Private ─────────────────────────────────────────────────────────────────
  private generateTokens(user: any) {
    const payload = { userId: user.id, email: user.email, role: user.role };
    const accessToken = jwt.sign(payload, JWT_SECRET, { expiresIn: '15m' });
    const refreshToken = jwt.sign(payload, JWT_REFRESH_SECRET, {
      expiresIn: '7d',
    });
    return { accessToken, refreshToken };
  }
}

export default new UserService();
