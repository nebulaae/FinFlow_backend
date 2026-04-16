import Portfolio from '../models/Portfolio';
import Trade from '../models/Trade';
import { AssetType, TradeStatus } from '../../../shared/types/types';

export class InvestmentRepository {
  // ─── Portfolio ───────────────────────────────────────────────────────────────
  async findPortfolioByUser(userId: string): Promise<Portfolio[]> {
    return await Portfolio.findAll({
      where: { userId },
      order: [['updatedAt', 'DESC']],
    });
  }

  async findPortfolioByUserAndType(
    userId: string,
    assetType: AssetType
  ): Promise<Portfolio[]> {
    return await Portfolio.findAll({
      where: { userId, assetType },
      order: [['updatedAt', 'DESC']],
    });
  }

  async findPortfolioItem(
    userId: string,
    symbol: string,
    assetType: AssetType
  ): Promise<Portfolio | null> {
    return await Portfolio.findOne({
      where: { userId, symbol, assetType },
    });
  }

  async createPortfolioItem(data: any, t?: any): Promise<Portfolio> {
    return await Portfolio.create(data, { transaction: t });
  }

  async updatePortfolioItem(id: string, data: any, t?: any): Promise<void> {
    await Portfolio.update(data, { where: { id }, transaction: t });
  }

  async deletePortfolioItem(id: string, t?: any): Promise<void> {
    await Portfolio.destroy({ where: { id }, transaction: t });
  }

  // ─── Trades ─────────────────────────────────────────────────────────────────
  async createTrade(data: any, t?: any): Promise<Trade> {
    return await Trade.create(data, { transaction: t });
  }

  async findTradesByUser(
    userId: string,
    filters?: {
      assetType?: AssetType;
      symbol?: string;
      limit?: number;
      offset?: number;
    }
  ): Promise<{ rows: Trade[]; count: number }> {
    const where: any = { userId };
    if (filters?.assetType) where.assetType = filters.assetType;
    if (filters?.symbol) where.symbol = filters.symbol;

    return await Trade.findAndCountAll({
      where,
      order: [['createdAt', 'DESC']],
      limit: filters?.limit || 50,
      offset: filters?.offset || 0,
    });
  }

  async findTradeById(id: string): Promise<Trade | null> {
    return await Trade.findByPk(id);
  }
}

export default new InvestmentRepository();
