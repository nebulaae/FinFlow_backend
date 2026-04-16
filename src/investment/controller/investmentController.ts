import { Response, NextFunction } from 'express';
import investmentService from '../service/investmentService';
import { AssetType } from '../../../shared/types/types';

export class InvestmentController {
  async getStockMarket(req: any, res: Response, next: NextFunction) {
    try {
      const result = investmentService.getStockMarket(req.query.search);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async getCryptoMarket(req: any, res: Response, next: NextFunction) {
    try {
      const result = investmentService.getCryptoMarket(req.query.search);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async getAssetPrice(req: any, res: Response, next: NextFunction) {
    try {
      const { symbol, type } = req.params;
      const result = investmentService.getAssetPrice(symbol, type as AssetType);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async buyStock(req: any, res: Response, next: NextFunction) {
    try {
      const { symbol, quantity } = req.body;
      const result = await investmentService.buyAsset(
        req.user.userId,
        symbol,
        AssetType.STOCK,
        parseFloat(quantity)
      );
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async sellStock(req: any, res: Response, next: NextFunction) {
    try {
      const { symbol, quantity } = req.body;
      const result = await investmentService.sellAsset(
        req.user.userId,
        symbol,
        AssetType.STOCK,
        parseFloat(quantity)
      );
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async buyCrypto(req: any, res: Response, next: NextFunction) {
    try {
      const { symbol, quantity } = req.body;
      const result = await investmentService.buyAsset(
        req.user.userId,
        symbol,
        AssetType.CRYPTO,
        parseFloat(quantity)
      );
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async sellCrypto(req: any, res: Response, next: NextFunction) {
    try {
      const { symbol, quantity } = req.body;
      const result = await investmentService.sellAsset(
        req.user.userId,
        symbol,
        AssetType.CRYPTO,
        parseFloat(quantity)
      );
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async getPortfolio(req: any, res: Response, next: NextFunction) {
    try {
      const assetType = req.query.type as AssetType | undefined;
      const result = await investmentService.getPortfolio(
        req.user.userId,
        assetType
      );
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async getTradeHistory(req: any, res: Response, next: NextFunction) {
    try {
      const result = await investmentService.getTradeHistory(
        req.user.userId,
        req.query
      );
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }
}

export default new InvestmentController();
