import { Request, Response, NextFunction } from 'express';
import paymentService from '../service/serviceService';
import { ServiceCategory } from '../../../shared/types/types';

export class ServiceController {
  async getServices(req: Request, res: Response, next: NextFunction) {
    try {
      const category = req.query.category as ServiceCategory;
      const result = await paymentService.getActiveServices(category);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async pay(req: any, res: Response, next: NextFunction) {
    try {
      const { serviceId, amount, accountNumber } = req.body;
      const result = await paymentService.payForService(
        req.user.userId,
        serviceId,
        amount,
        accountNumber
      );
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }
}

export default new ServiceController();
