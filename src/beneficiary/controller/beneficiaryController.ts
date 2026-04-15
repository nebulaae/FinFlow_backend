import { Request, Response, NextFunction } from 'express';
import beneficiaryService from '../service/beneficiaryService';

export class BeneficiaryController {
  async add(req: any, res: Response, next: NextFunction) {
    try {
      const result = await beneficiaryService.addBeneficiary(
        req.user.userId,
        req.body
      );
      res.status(201).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async getList(req: any, res: Response, next: NextFunction) {
    try {
      const result = await beneficiaryService.getBeneficiaries(req.user.userId);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async remove(req: any, res: Response, next: NextFunction) {
    try {
      const result = await beneficiaryService.removeBeneficiary(
        req.user.userId,
        req.params.id
      );
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }
}

export default new BeneficiaryController();
