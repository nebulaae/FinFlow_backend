import { Request, Response, NextFunction } from 'express';
import cardService from '../service/cardService';

export class CardController {
  async issueCard(req: any, res: Response, next: NextFunction) {
    try {
      const result = await cardService.issueVirtualCard(req.user.userId);
      res.status(201).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async getCards(req: any, res: Response, next: NextFunction) {
    try {
      const result = await cardService.getUserCards(req.user.userId);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async getCardDetails(req: any, res: Response, next: NextFunction) {
    try {
      const result = await cardService.getCardDetails(
        req.user.userId,
        req.params.id
      );
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async blockCard(req: any, res: Response, next: NextFunction) {
    try {
      const result = await cardService.blockCard(
        req.user.userId,
        req.params.id
      );
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async unblockCard(req: any, res: Response, next: NextFunction) {
    try {
      const result = await cardService.unblockCard(
        req.user.userId,
        req.params.id
      );
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async deleteCard(req: any, res: Response, next: NextFunction) {
    try {
      const result = await cardService.deleteCard(
        req.user.userId,
        req.params.id
      );
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async setDefaultCard(req: any, res: Response, next: NextFunction) {
    try {
      const result = await cardService.setDefaultCard(
        req.user.userId,
        req.params.id
      );
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async updateCardLimit(req: any, res: Response, next: NextFunction) {
    try {
      const { dailyLimit, monthlyLimit } = req.body;
      const result = await cardService.updateCardLimit(
        req.user.userId,
        req.params.id,
        dailyLimit,
        monthlyLimit
      );
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }
}

export default new CardController();
