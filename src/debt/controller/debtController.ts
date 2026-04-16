import { Response, NextFunction } from 'express';
import debtService from '../service/debtService';

export class DebtController {
  async lendMoney(req: any, res: Response, next: NextFunction) {
    try {
      const { borrowerId, amount, termMonths, interestRate, description } =
        req.body;
      const result = await debtService.lendMoney(
        req.user.userId,
        borrowerId,
        parseFloat(amount),
        termMonths ? parseInt(termMonths) : undefined,
        interestRate ? parseFloat(interestRate) : undefined,
        description
      );
      res.status(201).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async confirmDebt(req: any, res: Response, next: NextFunction) {
    try {
      const result = await debtService.confirmDebt(
        req.user.userId,
        req.params.id
      );
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async rejectDebt(req: any, res: Response, next: NextFunction) {
    try {
      const result = await debtService.rejectDebt(
        req.user.userId,
        req.params.id
      );
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async repayDebt(req: any, res: Response, next: NextFunction) {
    try {
      const { amount } = req.body;
      const result = await debtService.repayDebt(
        req.user.userId,
        req.params.id,
        parseFloat(amount)
      );
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async getUserDebts(req: any, res: Response, next: NextFunction) {
    try {
      const result = await debtService.getUserDebts(req.user.userId);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async getDebtDetails(req: any, res: Response, next: NextFunction) {
    try {
      const result = await debtService.getDebtDetails(
        req.user.userId,
        req.params.id
      );
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async getPendingDebts(req: any, res: Response, next: NextFunction) {
    try {
      const result = await debtService.getPendingDebts(req.user.userId);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }
}

export default new DebtController();
