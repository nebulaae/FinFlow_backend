import { v4 as uuidv4 } from 'uuid';
import db from '../../../shared/config/database';
import savingsRepository from '../repository/savingsRepository';
import userRepository from '../../user/repository/userRepository';
import transactionRepository from '../../transaction/repository/transactionRepository';
import {
  AppError,
  InsufficientFundsError,
  NotFoundError,
  ValidationError,
} from '../../../shared/utils/errorHandler';
import {
  SavingsGoalStatus,
  TransactionType,
  TransactionStatus,
  Currency,
} from '../../../shared/types/types';

export class SavingsService {
  async createGoal(userId: string, data: any) {
    if (!data.name) throw new ValidationError('Name is required');
    if (!data.targetAmount || data.targetAmount <= 0)
      throw new ValidationError('Valid target amount is required');

    const goal = await savingsRepository.create({
      userId,
      name: data.name,
      targetAmount: data.targetAmount,
      currentAmount: 0,
      currency: data.currency || Currency.USD,
      status: SavingsGoalStatus.ACTIVE,
      targetDate: data.targetDate ? new Date(data.targetDate) : undefined,
      icon: data.icon,
      color: data.color,
    });

    return goal;
  }

  async getGoals(userId: string) {
    const goals = await savingsRepository.findByUser(userId);
    return goals.map((g) => ({
      ...g.toJSON(),
      progress:
        Number(g.targetAmount) > 0
          ? +((Number(g.currentAmount) / Number(g.targetAmount)) * 100).toFixed(
              1
            )
          : 0,
    }));
  }

  async depositToGoal(userId: string, goalId: string, amount: number) {
    if (amount <= 0) throw new ValidationError('Amount must be positive');

    const goal = await savingsRepository.findByIdAndUser(goalId, userId);
    if (!goal) throw new NotFoundError('Savings goal');
    if (goal.status !== SavingsGoalStatus.ACTIVE)
      throw new AppError('Goal is not active', 400);

    const t = await db.transaction();
    try {
      const user = await userRepository.findById(userId);
      if (!user) throw new NotFoundError('User');
      if (Number(user.balance) < amount) throw new InsufficientFundsError();

      const balanceBefore = Number(user.balance);
      const balanceAfter = balanceBefore - amount;

      await userRepository.updateBalance(userId, -amount, t);

      const newAmount = Number(goal.currentAmount) + amount;
      const isCompleted = newAmount >= Number(goal.targetAmount);

      await savingsRepository.update(
        goalId,
        {
          currentAmount: +newAmount.toFixed(2),
          status: isCompleted
            ? SavingsGoalStatus.COMPLETED
            : SavingsGoalStatus.ACTIVE,
          ...(isCompleted ? { completedAt: new Date() } : {}),
        },
        t
      );

      await transactionRepository.create(
        {
          referenceId:
            `SAV-${Date.now()}-${uuidv4().slice(0, 4)}`.toUpperCase(),
          senderId: userId,
          type: TransactionType.SAVINGS_DEPOSIT,
          status: TransactionStatus.COMPLETED,
          amount,
          fee: 0,
          netAmount: amount,
          currency: user.currency || Currency.USD,
          description: `Savings deposit: ${goal.name}`,
          balanceBefore,
          balanceAfter,
          metadata: JSON.stringify({ goalId }),
          completedAt: new Date(),
        },
        t
      );

      await t.commit();
      return {
        newBalance: balanceAfter,
        goalAmount: +newAmount.toFixed(2),
        isCompleted,
      };
    } catch (e) {
      await t.rollback();
      throw e;
    }
  }

  async withdrawFromGoal(userId: string, goalId: string, amount: number) {
    if (amount <= 0) throw new ValidationError('Amount must be positive');

    const goal = await savingsRepository.findByIdAndUser(goalId, userId);
    if (!goal) throw new NotFoundError('Savings goal');
    if (Number(goal.currentAmount) < amount)
      throw new AppError('Insufficient savings amount', 422);

    const t = await db.transaction();
    try {
      const user = await userRepository.findById(userId);
      if (!user) throw new NotFoundError('User');

      const balanceBefore = Number(user.balance);
      const balanceAfter = balanceBefore + amount;

      await userRepository.updateBalance(userId, amount, t);

      const newAmount = Number(goal.currentAmount) - amount;
      await savingsRepository.update(
        goalId,
        {
          currentAmount: +newAmount.toFixed(2),
          status: SavingsGoalStatus.ACTIVE,
        },
        t
      );

      await transactionRepository.create(
        {
          referenceId:
            `SWD-${Date.now()}-${uuidv4().slice(0, 4)}`.toUpperCase(),
          receiverId: userId,
          type: TransactionType.SAVINGS_WITHDRAWAL,
          status: TransactionStatus.COMPLETED,
          amount,
          fee: 0,
          netAmount: amount,
          currency: user.currency || Currency.USD,
          description: `Savings withdrawal: ${goal.name}`,
          balanceBefore,
          balanceAfter,
          metadata: JSON.stringify({ goalId }),
          completedAt: new Date(),
        },
        t
      );

      await t.commit();
      return { newBalance: balanceAfter, goalAmount: +newAmount.toFixed(2) };
    } catch (e) {
      await t.rollback();
      throw e;
    }
  }

  async deleteGoal(userId: string, goalId: string) {
    const goal = await savingsRepository.findByIdAndUser(goalId, userId);
    if (!goal) throw new NotFoundError('Savings goal');

    // Return funds to balance if any
    if (Number(goal.currentAmount) > 0) {
      const t = await db.transaction();
      try {
        await userRepository.updateBalance(
          userId,
          Number(goal.currentAmount),
          t
        );
        await savingsRepository.update(
          goalId,
          {
            currentAmount: 0,
            status: SavingsGoalStatus.CANCELLED,
          },
          t
        );
        await t.commit();
      } catch (e) {
        await t.rollback();
        throw e;
      }
    } else {
      await savingsRepository.delete(goalId);
    }

    return { message: 'Savings goal deleted, funds returned to balance' };
  }
}

export default new SavingsService();
