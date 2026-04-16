import { Op } from 'sequelize';
import Loan from '../models/Loan';
import LoanRepayment from '../models/LoanRepayment';
import { LoanStatus, RepaymentStatus } from '../../../shared/types/types';

export class LoanRepository {
  // ─── Loans ──────────────────────────────────────────────────────────────────
  async create(data: any, t?: any): Promise<Loan> {
    return await Loan.create(data, { transaction: t });
  }

  async findByUser(userId: string): Promise<Loan[]> {
    return await Loan.findAll({
      where: { userId },
      order: [['createdAt', 'DESC']],
    });
  }

  async findById(id: string): Promise<Loan | null> {
    return await Loan.findByPk(id);
  }

  async findActive(userId: string): Promise<Loan[]> {
    return await Loan.findAll({
      where: { userId, status: LoanStatus.ACTIVE },
    });
  }

  async update(id: string, data: any, t?: any): Promise<void> {
    await Loan.update(data, { where: { id }, transaction: t });
  }

  async findAll(filters?: {
    status?: LoanStatus;
    limit?: number;
    offset?: number;
  }): Promise<{ rows: Loan[]; count: number }> {
    const where: any = {};
    if (filters?.status) where.status = filters.status;
    return await Loan.findAndCountAll({
      where,
      order: [['createdAt', 'DESC']],
      limit: filters?.limit || 50,
      offset: filters?.offset || 0,
    });
  }

  // ─── Repayments ─────────────────────────────────────────────────────────────
  async createRepayment(data: any, t?: any): Promise<LoanRepayment> {
    return await LoanRepayment.create(data, { transaction: t });
  }

  async createRepayments(data: any[], t?: any): Promise<LoanRepayment[]> {
    return await LoanRepayment.bulkCreate(data, { transaction: t });
  }

  async findRepaymentsByLoan(loanId: string): Promise<LoanRepayment[]> {
    return await LoanRepayment.findAll({
      where: { loanId },
      order: [['installmentNumber', 'ASC']],
    });
  }

  async findNextPendingRepayment(
    loanId: string
  ): Promise<LoanRepayment | null> {
    return await LoanRepayment.findOne({
      where: { loanId, status: RepaymentStatus.PENDING },
      order: [['installmentNumber', 'ASC']],
    });
  }

  async updateRepayment(id: string, data: any, t?: any): Promise<void> {
    await LoanRepayment.update(data, { where: { id }, transaction: t });
  }

  async findOverdueRepayments(): Promise<LoanRepayment[]> {
    return await LoanRepayment.findAll({
      where: {
        status: RepaymentStatus.PENDING,
        dueDate: { [Op.lt]: new Date() },
      },
    });
  }
}

export default new LoanRepository();
