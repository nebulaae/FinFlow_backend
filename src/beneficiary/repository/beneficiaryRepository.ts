import Beneficiary, {
  BeneficiaryCreationAttributes,
} from '../models/Beneficiary';

export class BeneficiaryRepository {
  async create(data: BeneficiaryCreationAttributes): Promise<Beneficiary> {
    return await Beneficiary.create(data);
  }

  async findByUserId(userId: string): Promise<Beneficiary[]> {
    return await Beneficiary.findAll({
      where: { userId },
      order: [
        ['isFavorite', 'DESC'],
        ['name', 'ASC'],
      ],
    });
  }

  async delete(id: string, userId: string): Promise<number> {
    return await Beneficiary.destroy({ where: { id, userId } });
  }
}

export default new BeneficiaryRepository();
