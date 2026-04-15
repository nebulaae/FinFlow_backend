import beneficiaryRepository from '../repository/beneficiaryRepository';
import userRepository from '../../user/repository/userRepository';
import { AppError } from '../../../shared/utils/errorHandler';

export class BeneficiaryService {
  async addBeneficiary(userId: string, data: any) {
    // Если передан ID пользователя-получателя, проверим его существование
    if (data.beneficiaryUserId) {
      const userExists = await userRepository.findById(data.beneficiaryUserId);
      if (!userExists) throw new AppError('Beneficiary user not found', 404);
    }

    return await beneficiaryRepository.create({
      userId,
      ...data,
    });
  }

  async getBeneficiaries(userId: string) {
    return await beneficiaryRepository.findByUserId(userId);
  }

  async removeBeneficiary(userId: string, beneficiaryId: string) {
    const deleted = await beneficiaryRepository.delete(beneficiaryId, userId);
    if (!deleted) throw new AppError('Beneficiary not found', 404);
    return { message: 'Beneficiary removed' };
  }
}

export default new BeneficiaryService();
