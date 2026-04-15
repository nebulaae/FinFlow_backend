import Service from '../models/Service';
import { ServiceCategory } from '../../../shared/types/types';

export class ServiceRepository {
  async findActive(category?: ServiceCategory): Promise<Service[]> {
    const whereClause: any = { isActive: true };
    if (category) whereClause.category = category;

    return await Service.findAll({
      where: whereClause,
      order: [['name', 'ASC']],
    });
  }

  async findById(id: string): Promise<Service | null> {
    return await Service.findOne({ where: { id, isActive: true } });
  }
}

export default new ServiceRepository();
