import KycRecord from '../models/KycRecord';
import { KycStatus } from '../../../shared/types/types';

export class KycRepository {
  async create(data: any): Promise<KycRecord> {
    return await KycRecord.create(data);
  }

  async findByUser(userId: string): Promise<KycRecord | null> {
    return await KycRecord.findOne({ where: { userId } });
  }

  async update(id: string, data: any): Promise<void> {
    await KycRecord.update(data, { where: { id } });
  }

  async findAll(filters?: {
    status?: KycStatus;
    limit?: number;
    offset?: number;
  }): Promise<{ rows: KycRecord[]; count: number }> {
    const where: any = {};
    if (filters?.status) where.status = filters.status;
    return await KycRecord.findAndCountAll({
      where,
      order: [['createdAt', 'DESC']],
      limit: filters?.limit || 50,
      offset: filters?.offset || 0,
    });
  }
}

export default new KycRepository();
