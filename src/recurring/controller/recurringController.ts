import { Response, NextFunction } from 'express';
import recurringService from '../service/recurringService';

export class RecurringController {
  async createRecurring(req: any, res: Response, next: NextFunction) {
    try {
      const result = await recurringService.createRecurring(
        req.user.userId,
        req.body
      );
      res.status(201).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async getUserRecurring(req: any, res: Response, next: NextFunction) {
    try {
      const result = await recurringService.getUserRecurring(req.user.userId);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async pauseRecurring(req: any, res: Response, next: NextFunction) {
    try {
      const result = await recurringService.pauseRecurring(
        req.user.userId,
        req.params.id
      );
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async resumeRecurring(req: any, res: Response, next: NextFunction) {
    try {
      const result = await recurringService.resumeRecurring(
        req.user.userId,
        req.params.id
      );
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async cancelRecurring(req: any, res: Response, next: NextFunction) {
    try {
      const result = await recurringService.cancelRecurring(
        req.user.userId,
        req.params.id
      );
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async deleteRecurring(req: any, res: Response, next: NextFunction) {
    try {
      const result = await recurringService.deleteRecurring(
        req.user.userId,
        req.params.id
      );
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }
}

export default new RecurringController();
