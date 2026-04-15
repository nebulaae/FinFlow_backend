import { v4 as uuidv4 } from 'uuid';
import db from '../../../shared/config/database';
import transactionRepository from '../repository/transactionRepository';
import userRepository from '../../user/repository/userRepository';
import {
  AppError,
  InsufficientFundsError,
  NotFoundError,
} from '../../../shared/utils/errorHandler';
import {
  TransactionType,
  TransactionStatus,
  Currency,
} from '../../../shared/types/types';

export class TransactionService {
  async transfer(
    senderId: string,
    receiverId: string,
    amount: number,
    note?: string
  ) {
    if (senderId === receiverId)
      throw new AppError('Cannot transfer to yourself', 400);
    if (amount <= 0) throw new AppError('Invalid amount', 400);

    const t = await db.transaction();
    try {
      const sender = await userRepository.findById(senderId);
      const receiver = await userRepository.findById(receiverId);
      if (!sender) throw new NotFoundError('Sender');
      if (!receiver) throw new NotFoundError('Receiver');
      if (Number(sender.balance) < amount) throw new InsufficientFundsError();

      const balanceBefore = Number(sender.balance);
      const balanceAfter = balanceBefore - amount;

      await userRepository.updateBalance(senderId, -amount, t);
      await userRepository.updateBalance(receiverId, amount, t);

      const tx = await transactionRepository.create(
        {
          referenceId:
            `TXN-${Date.now()}-${uuidv4().slice(0, 4)}`.toUpperCase(),
          senderId,
          receiverId,
          type: TransactionType.TRANSFER,
          status: TransactionStatus.COMPLETED,
          amount,
          fee: 0,
          netAmount: amount,
          currency: sender.currency || Currency.USD,
          balanceBefore,
          balanceAfter,
          note,
          description: `Transfer to ${receiver.firstName} ${receiver.lastName}`,
          completedAt: new Date(),
        },
        t
      );

      await t.commit();
      return tx;
    } catch (e) {
      await t.rollback();
      throw e;
    }
  }

  async getHistory(userId: string, query: any = {}) {
    const page = parseInt(query.page) || 1;
    const limit = parseInt(query.limit) || 20;
    const offset = (page - 1) * limit;

    const { rows, count } = await transactionRepository.findByUserId(userId, {
      type: query.type,
      status: query.status,
      from: query.from ? new Date(query.from) : undefined,
      to: query.to ? new Date(query.to) : undefined,
      limit,
      offset,
    });

    return {
      data: rows,
      meta: {
        total: count,
        page,
        limit,
        totalPages: Math.ceil(count / limit),
        hasNext: page * limit < count,
        hasPrev: page > 1,
      },
    };
  }

  async getById(userId: string, txId: string) {
    const tx = await transactionRepository.findById(txId);
    if (!tx) throw new NotFoundError('Transaction');
    if (tx.senderId !== userId && tx.receiverId !== userId)
      throw new AppError('Forbidden', 403);
    return tx;
  }

  // Admin
  async getAllTransactions(query: any = {}) {
    const page = parseInt(query.page) || 1;
    const limit = parseInt(query.limit) || 50;
    const offset = (page - 1) * limit;
    const { rows, count } = await transactionRepository.findAll({
      limit,
      offset,
    });
    return {
      data: rows,
      meta: { total: count, page, limit, totalPages: Math.ceil(count / limit) },
    };
  }

  async getStats(userId: string) {
    const { rows } = await transactionRepository.findByUserId(userId, {});

    let totalSent = 0;
    let totalReceived = 0;
    let totalTransactions = rows.length;
    let completedCount = 0;
    let pendingCount = 0;

    rows.forEach((tx: any) => {
      if (tx.status === TransactionStatus.COMPLETED) completedCount++;
      if (tx.status === TransactionStatus.PENDING) pendingCount++;

      if (tx.senderId === userId && tx.status === TransactionStatus.COMPLETED) {
        totalSent += Number(tx.netAmount);
      }
      if (
        tx.receiverId === userId &&
        tx.status === TransactionStatus.COMPLETED
      ) {
        totalReceived += Number(tx.netAmount);
      }
    });

    return {
      totalTransactions,
      completedCount,
      pendingCount,
      totalSent,
      totalReceived,
      netBalance: totalReceived - totalSent,
    };
  }

  async getAdminStats(query: any = {}) {
    const from = query.from
      ? new Date(query.from)
      : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const to = query.to ? new Date(query.to) : new Date();

    const { rows } = await transactionRepository.findAll({});

    const filtered = rows.filter((tx: any) => {
      const txDate = new Date(tx.createdAt);
      return txDate >= from && txDate <= to;
    });

    let totalVolume = 0;
    let totalFees = 0;
    let completedTxCount = 0;
    let failedTxCount = 0;

    filtered.forEach((tx: any) => {
      if (tx.status === TransactionStatus.COMPLETED) {
        totalVolume += Number(tx.amount);
        totalFees += Number(tx.fee);
        completedTxCount++;
      } else if (tx.status === TransactionStatus.FAILED) {
        failedTxCount++;
      }
    });

    return {
      dateRange: { from, to },
      totalTransactions: filtered.length,
      completedCount: completedTxCount,
      failedCount: failedTxCount,
      totalVolume,
      totalFees,
      averageTransaction:
        completedTxCount > 0 ? totalVolume / completedTxCount : 0,
      successRate:
        filtered.length > 0
          ? ((completedTxCount / filtered.length) * 100).toFixed(2)
          : 0,
    };
  }
}

export default new TransactionService();
