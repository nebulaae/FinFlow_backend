import { Op, WhereOptions } from 'sequelize';
import Transaction, {
  TransactionCreationAttributes,
} from '../model/Transaction';
import {
  TransactionStatus,
  TransactionType,
} from '../../../shared/types/types';

export class TransactionRepository {
  async create(
    data: TransactionCreationAttributes,
    t?: any
  ): Promise<Transaction> {
    // auto-fill netAmount if missing
    if (!data.netAmount)
      (data as any).netAmount = Number(data.amount) - Number(data.fee || 0);
    return await Transaction.create(data, { transaction: t });
  }

  async findByUserId(
    userId: string,
    filters?: {
      type?: TransactionType;
      status?: TransactionStatus;
      from?: Date;
      to?: Date;
      limit?: number;
      offset?: number;
    }
  ): Promise<{ rows: Transaction[]; count: number }> {
    const where: WhereOptions = {
      [Op.or]: [{ senderId: userId }, { receiverId: userId }],
    } as any;

    if (filters?.type) (where as any).type = filters.type;
    if (filters?.status) (where as any).status = filters.status;
    if (filters?.from || filters?.to) {
      (where as any).createdAt = {};
      if (filters.from) (where as any).createdAt[Op.gte] = filters.from;
      if (filters.to) (where as any).createdAt[Op.lte] = filters.to;
    }

    return await Transaction.findAndCountAll({
      where,
      order: [['createdAt', 'DESC']],
      limit: filters?.limit || 50,
      offset: filters?.offset || 0,
    });
  }

  async findById(id: string): Promise<Transaction | null> {
    return await Transaction.findByPk(id);
  }

  async findByReferenceId(referenceId: string): Promise<Transaction | null> {
    return await Transaction.findOne({ where: { referenceId } });
  }

  async updateStatus(
    id: string,
    status: TransactionStatus,
    t?: any
  ): Promise<void> {
    await Transaction.update({ status }, { where: { id }, transaction: t });
  }

  // Admin: all transactions
  async findAll(filters?: {
    limit?: number;
    offset?: number;
  }): Promise<{ rows: Transaction[]; count: number }> {
    return await Transaction.findAndCountAll({
      order: [['createdAt', 'DESC']],
      limit: filters?.limit || 50,
      offset: filters?.offset || 0,
    });
  }
}

export default new TransactionRepository();
