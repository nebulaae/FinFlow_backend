import { Response, NextFunction } from 'express';
import loanService from '../service/loanService';

export class LoanController {
  async requestLoan(req: any, res: Response, next: NextFunction) {
    try {
      const { amount, termMonths, purpose } = req.body;
      const result = await loanService.requestLoan(
        req.user.userId,
        parseFloat(amount),
        parseInt(termMonths),
        purpose
      );
      res.status(201).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async makeRepayment(req: any, res: Response, next: NextFunction) {
    try {
      const result = await loanService.makeRepayment(
        req.user.userId,
        req.params.id
      );
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async getUserLoans(req: any, res: Response, next: NextFunction) {
    try {
      const result = await loanService.getUserLoans(req.user.userId);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async getLoanDetails(req: any, res: Response, next: NextFunction) {
    try {
      const result = await loanService.getLoanDetails(
        req.user.userId,
        req.params.id
      );
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async getRepaymentSchedule(req: any, res: Response, next: NextFunction) {
    try {
      const result = await loanService.getRepaymentSchedule(
        req.user.userId,
        req.params.id
      );
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async calculatePreview(req: any, res: Response, next: NextFunction) {
    try {
      const { amount, termMonths } = req.query;
      const result = loanService.calculateLoanPreview(
        parseFloat(amount),
        parseInt(termMonths)
      );
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }
}

export default new LoanController();
