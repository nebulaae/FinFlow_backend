import RecurringPayment from '../models/RecurringPayment';
import { RecurringPaymentStatus } from '../../../shared/types/types';
import { Op } from 'sequelize';

export class RecurringRepository {
  async create(data: any): Promise<RecurringPayment> {
    return await RecurringPayment.create(data);
  }

  async findByUser(userId: string): Promise<RecurringPayment[]> {
    return await RecurringPayment.findAll({
      where: { userId },
      order: [['nextExecutionDate', 'ASC']],
    });
  }

  async findById(id: string): Promise<RecurringPayment | null> {
    return await RecurringPayment.findByPk(id);
  }

  async findByIdAndUser(
    id: string,
    userId: string
  ): Promise<RecurringPayment | null> {
    return await RecurringPayment.findOne({ where: { id, userId } });
  }

  async findDuePayments(): Promise<RecurringPayment[]> {
    return await RecurringPayment.findAll({
      where: {
        status: RecurringPaymentStatus.ACTIVE,
        nextExecutionDate: { [Op.lte]: new Date() },
      },
    });
  }

  async update(id: string, data: any): Promise<void> {
    await RecurringPayment.update(data, { where: { id } });
  }

  async delete(id: string): Promise<void> {
    await RecurringPayment.destroy({ where: { id } });
  }
}

export default new RecurringRepository();
