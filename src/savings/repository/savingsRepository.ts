import SavingsGoal from '../models/SavingsGoal';
import { SavingsGoalStatus } from '../../../shared/types/types';

export class SavingsRepository {
  async create(data: any): Promise<SavingsGoal> {
    return await SavingsGoal.create(data);
  }

  async findByUser(userId: string): Promise<SavingsGoal[]> {
    return await SavingsGoal.findAll({
      where: { userId },
      order: [['createdAt', 'DESC']],
    });
  }

  async findById(id: string): Promise<SavingsGoal | null> {
    return await SavingsGoal.findByPk(id);
  }

  async findByIdAndUser(
    id: string,
    userId: string
  ): Promise<SavingsGoal | null> {
    return await SavingsGoal.findOne({ where: { id, userId } });
  }

  async update(id: string, data: any, t?: any): Promise<void> {
    await SavingsGoal.update(data, { where: { id }, transaction: t });
  }

  async delete(id: string): Promise<void> {
    await SavingsGoal.destroy({ where: { id } });
  }
}

export default new SavingsRepository();
