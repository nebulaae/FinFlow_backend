import { Request, Response, NextFunction } from 'express';
import transactionService from '../service/transactionService';

export class TransactionController {
  async transfer(req: any, res: Response, next: NextFunction) {
    try {
      const { receiverId, amount, note } = req.body;
      const senderId = req.user.userId;
      const result = await transactionService.transfer(
        senderId,
        receiverId,
        amount,
        note
      );
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async getHistory(req: any, res: Response, next: NextFunction) {
    try {
      const result = await transactionService.getHistory(
        req.user.userId,
        req.query
      );
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async getById(req: any, res: Response, next: NextFunction) {
    try {
      const result = await transactionService.getById(
        req.user.userId,
        req.params.id
      );
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async getStats(req: any, res: Response, next: NextFunction) {
    try {
      const result = await transactionService.getStats(req.user.userId);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  // Admin only
  async getAllTransactions(req: any, res: Response, next: NextFunction) {
    try {
      const result = await transactionService.getAllTransactions(req.query);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }
}

export default new TransactionController();
