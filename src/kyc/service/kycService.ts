import kycRepository from '../repository/kycRepository';
import userRepository from '../../user/repository/userRepository';
import {
  AppError,
  NotFoundError,
  ValidationError,
} from '../../../shared/utils/errorHandler';
import { KycStatus } from '../../../shared/types/types';

export class KycService {
  async submitKyc(userId: string, data: any) {
    if (!data.documentType || !data.documentNumber || !data.fullName) {
      throw new ValidationError(
        'Document type, number and full name are required'
      );
    }

    const user = await userRepository.findById(userId);
    if (!user) throw new NotFoundError('User');

    let existing = await kycRepository.findByUser(userId);
    if (existing && existing.status === KycStatus.VERIFIED) {
      throw new AppError('KYC already verified', 400);
    }

    if (existing) {
      await kycRepository.update(existing.id, {
        documentType: data.documentType,
        documentNumber: data.documentNumber,
        fullName: data.fullName,
        dateOfBirth: data.dateOfBirth ? new Date(data.dateOfBirth) : undefined,
        nationality: data.nationality,
        addressProof: data.addressProof,
        status: KycStatus.PENDING,
        submittedAt: new Date(),
        rejectionReason: undefined,
      });
    } else {
      existing = await kycRepository.create({
        userId,
        documentType: data.documentType,
        documentNumber: data.documentNumber,
        fullName: data.fullName,
        dateOfBirth: data.dateOfBirth ? new Date(data.dateOfBirth) : undefined,
        nationality: data.nationality,
        addressProof: data.addressProof,
        status: KycStatus.PENDING,
        submittedAt: new Date(),
      });
    }

    return {
      message: 'KYC submitted for verification',
      status: KycStatus.PENDING,
    };
  }

  async getKycStatus(userId: string) {
    const record = await kycRepository.findByUser(userId);
    if (!record) return { status: KycStatus.NOT_STARTED };
    return record;
  }

  // Admin: approve or reject
  async verifyKyc(userId: string, approved: boolean, rejectionReason?: string) {
    const record = await kycRepository.findByUser(userId);
    if (!record) throw new NotFoundError('KYC record');
    if (record.status !== KycStatus.PENDING)
      throw new AppError('KYC is not pending', 400);

    if (approved) {
      await kycRepository.update(record.id, {
        status: KycStatus.VERIFIED,
        verifiedAt: new Date(),
      });
      await userRepository.update(userId, { kycVerified: true } as any);
      return { message: 'KYC approved', status: KycStatus.VERIFIED };
    } else {
      await kycRepository.update(record.id, {
        status: KycStatus.REJECTED,
        rejectionReason,
      });
      return { message: 'KYC rejected', status: KycStatus.REJECTED };
    }
  }

  // Admin: list all KYC submissions
  async getAllKyc(query: any = {}) {
    const page = parseInt(query.page) || 1;
    const limit = parseInt(query.limit) || 50;
    const offset = (page - 1) * limit;

    return await kycRepository.findAll({
      status: query.status,
      limit,
      offset,
    });
  }
}

export default new KycService();
