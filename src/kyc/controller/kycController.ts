import { Response, NextFunction } from 'express';
import kycService from '../service/kycService';

export class KycController {
  async submitKyc(req: any, res: Response, next: NextFunction) {
    try {
      const result = await kycService.submitKyc(req.user.userId, req.body);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async getKycStatus(req: any, res: Response, next: NextFunction) {
    try {
      const result = await kycService.getKycStatus(req.user.userId);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  // Admin endpoints
  async verifyKyc(req: any, res: Response, next: NextFunction) {
    try {
      const { userId, approved, rejectionReason } = req.body;
      const result = await kycService.verifyKyc(
        userId,
        approved,
        rejectionReason
      );
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async getAllKyc(req: any, res: Response, next: NextFunction) {
    try {
      const result = await kycService.getAllKyc(req.query);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }
}

export default new KycController();
