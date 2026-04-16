import Debt from '../models/Debt';
import { DebtStatus } from '../../../shared/types/types';
import { Op } from 'sequelize';

export class DebtRepository {
  async create(data: any, t?: any): Promise<Debt> {
    return await Debt.create(data, { transaction: t });
  }

  async findById(id: string): Promise<Debt | null> {
    return await Debt.findByPk(id);
  }

  async findByUser(userId: string): Promise<Debt[]> {
    return await Debt.findAll({
      where: {
        [Op.or]: [{ lenderId: userId }, { borrowerId: userId }],
      },
      order: [['createdAt', 'DESC']],
    });
  }

  async findAsLender(userId: string): Promise<Debt[]> {
    return await Debt.findAll({
      where: { lenderId: userId },
      order: [['createdAt', 'DESC']],
    });
  }

  async findAsBorrower(userId: string): Promise<Debt[]> {
    return await Debt.findAll({
      where: { borrowerId: userId },
      order: [['createdAt', 'DESC']],
    });
  }

  async findPendingForBorrower(userId: string): Promise<Debt[]> {
    return await Debt.findAll({
      where: {
        borrowerId: userId,
        status: DebtStatus.PENDING_CONFIRMATION,
      },
    });
  }

  async update(id: string, data: any, t?: any): Promise<void> {
    await Debt.update(data, { where: { id }, transaction: t });
  }
}

export default new DebtRepository();
