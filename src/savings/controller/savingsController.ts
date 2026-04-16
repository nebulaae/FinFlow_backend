import { Response, NextFunction } from 'express';
import savingsService from '../service/savingsService';

export class SavingsController {
  async createGoal(req: any, res: Response, next: NextFunction) {
    try {
      const result = await savingsService.createGoal(req.user.userId, req.body);
      res.status(201).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async getGoals(req: any, res: Response, next: NextFunction) {
    try {
      const result = await savingsService.getGoals(req.user.userId);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async depositToGoal(req: any, res: Response, next: NextFunction) {
    try {
      const { amount } = req.body;
      const result = await savingsService.depositToGoal(
        req.user.userId,
        req.params.id,
        parseFloat(amount)
      );
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async withdrawFromGoal(req: any, res: Response, next: NextFunction) {
    try {
      const { amount } = req.body;
      const result = await savingsService.withdrawFromGoal(
        req.user.userId,
        req.params.id,
        parseFloat(amount)
      );
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async deleteGoal(req: any, res: Response, next: NextFunction) {
    try {
      const result = await savingsService.deleteGoal(
        req.user.userId,
        req.params.id
      );
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }
}

export default new SavingsController();
