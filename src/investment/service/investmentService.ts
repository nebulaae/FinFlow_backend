import { v4 as uuidv4 } from 'uuid';
import db from '../../../shared/config/database';
import investmentRepository from '../repository/investmentRepository';
import userRepository from '../../user/repository/userRepository';
import transactionRepository from '../../transaction/repository/transactionRepository';
import priceCache from '../../../shared/services/priceCache';
import {
  AppError,
  InsufficientFundsError,
  NotFoundError,
  ValidationError,
} from '../../../shared/utils/errorHandler';
import {
  AssetType,
  TradeAction,
  TradeStatus,
  TransactionType,
  TransactionStatus,
  Currency,
} from '../../../shared/types/types';

const TRADE_FEE_PERCENT = 0.1; // 0.1% fee

export class InvestmentService {
  // ─── Market Data ────────────────────────────────────────────────────────────
  getStockMarket(query?: string) {
    if (query) return priceCache.searchStocks(query);
    return priceCache.getAllStocks();
  }

  getCryptoMarket(query?: string) {
    if (query) return priceCache.searchCrypto(query);
    return priceCache.getAllCrypto();
  }

  getAssetPrice(symbol: string, assetType: AssetType) {
    const price = priceCache.getPrice(symbol, assetType);
    if (!price) throw new NotFoundError(`Asset ${symbol}`);
    return price;
  }

  // ─── Buy Asset ──────────────────────────────────────────────────────────────
  async buyAsset(
    userId: string,
    symbol: string,
    assetType: AssetType,
    quantity: number
  ) {
    if (quantity <= 0) throw new ValidationError('Quantity must be positive');

    const priceData = priceCache.getPrice(symbol, assetType);
    if (!priceData) throw new NotFoundError(`Asset ${symbol}`);

    const totalAmount = +(priceData.price * quantity).toFixed(2);
    const fee = +((totalAmount * TRADE_FEE_PERCENT) / 100).toFixed(2);
    const totalCost = totalAmount + fee;

    const t = await db.transaction();
    try {
      const user = await userRepository.findById(userId);
      if (!user) throw new NotFoundError('User');
      if (Number(user.balance) < totalCost) throw new InsufficientFundsError();

      const balanceBefore = Number(user.balance);
      const balanceAfter = balanceBefore - totalCost;

      // Deduct from user balance
      await userRepository.updateBalance(userId, -totalCost, t);

      // Update or create portfolio position
      let portfolio = await investmentRepository.findPortfolioItem(
        userId,
        symbol,
        assetType
      );
      if (portfolio) {
        const oldQty = Number(portfolio.quantity);
        const oldAvg = Number(portfolio.averageBuyPrice);
        const newQty = oldQty + quantity;
        const newAvg = (oldAvg * oldQty + priceData.price * quantity) / newQty;
        await investmentRepository.updatePortfolioItem(
          portfolio.id,
          {
            quantity: newQty,
            averageBuyPrice: +newAvg.toFixed(8),
            totalInvested: +(
              Number(portfolio.totalInvested) + totalAmount
            ).toFixed(2),
          },
          t
        );
      } else {
        portfolio = await investmentRepository.createPortfolioItem(
          {
            userId,
            assetType,
            symbol: symbol.toUpperCase(),
            name: priceData.name,
            quantity,
            averageBuyPrice: priceData.price,
            totalInvested: totalAmount,
            currency: Currency.USD,
          },
          t
        );
      }

      // Record trade
      const trade = await investmentRepository.createTrade(
        {
          userId,
          portfolioId: portfolio.id,
          assetType,
          symbol: symbol.toUpperCase(),
          name: priceData.name,
          action: TradeAction.BUY,
          status: TradeStatus.EXECUTED,
          quantity,
          pricePerUnit: priceData.price,
          totalAmount,
          fee,
          currency: Currency.USD,
          executedAt: new Date(),
        },
        t
      );

      // Record transaction
      const txType =
        assetType === AssetType.CRYPTO
          ? TransactionType.CRYPTO_BUY
          : TransactionType.STOCK_BUY;
      await transactionRepository.create(
        {
          referenceId:
            `${assetType === AssetType.CRYPTO ? 'CBY' : 'SBY'}-${Date.now()}-${uuidv4().slice(0, 4)}`.toUpperCase(),
          senderId: userId,
          type: txType,
          status: TransactionStatus.COMPLETED,
          amount: totalCost,
          fee,
          netAmount: totalAmount,
          currency: Currency.USD,
          description: `Buy ${quantity} ${symbol.toUpperCase()} @ $${priceData.price}`,
          balanceBefore,
          balanceAfter,
          metadata: JSON.stringify({
            tradeId: trade.id,
            symbol,
            quantity,
            pricePerUnit: priceData.price,
          }),
          completedAt: new Date(),
        },
        t
      );

      await t.commit();
      return { trade, newBalance: balanceAfter };
    } catch (e) {
      await t.rollback();
      throw e;
    }
  }

  // ─── Sell Asset ─────────────────────────────────────────────────────────────
  async sellAsset(
    userId: string,
    symbol: string,
    assetType: AssetType,
    quantity: number
  ) {
    if (quantity <= 0) throw new ValidationError('Quantity must be positive');

    const priceData = priceCache.getPrice(symbol, assetType);
    if (!priceData) throw new NotFoundError(`Asset ${symbol}`);

    const portfolio = await investmentRepository.findPortfolioItem(
      userId,
      symbol,
      assetType
    );
    if (!portfolio || Number(portfolio.quantity) < quantity) {
      throw new AppError('Insufficient asset quantity', 422);
    }

    const totalAmount = +(priceData.price * quantity).toFixed(2);
    const fee = +((totalAmount * TRADE_FEE_PERCENT) / 100).toFixed(2);
    const netProceeds = totalAmount - fee;

    const t = await db.transaction();
    try {
      const user = await userRepository.findById(userId);
      if (!user) throw new NotFoundError('User');

      const balanceBefore = Number(user.balance);
      const balanceAfter = balanceBefore + netProceeds;

      // Credit user balance
      await userRepository.updateBalance(userId, netProceeds, t);

      // Update portfolio
      const remainingQty = Number(portfolio.quantity) - quantity;
      if (remainingQty <= 0.00000001) {
        await investmentRepository.deletePortfolioItem(portfolio.id, t);
      } else {
        await investmentRepository.updatePortfolioItem(
          portfolio.id,
          {
            quantity: +remainingQty.toFixed(8),
            totalInvested: +(
              Number(portfolio.totalInvested) -
              Number(portfolio.averageBuyPrice) * quantity
            ).toFixed(2),
          },
          t
        );
      }

      // Record trade
      const trade = await investmentRepository.createTrade(
        {
          userId,
          portfolioId: portfolio.id,
          assetType,
          symbol: symbol.toUpperCase(),
          name: priceData.name,
          action: TradeAction.SELL,
          status: TradeStatus.EXECUTED,
          quantity,
          pricePerUnit: priceData.price,
          totalAmount,
          fee,
          currency: Currency.USD,
          executedAt: new Date(),
        },
        t
      );

      // Record transaction
      const txType =
        assetType === AssetType.CRYPTO
          ? TransactionType.CRYPTO_SELL
          : TransactionType.STOCK_SELL;
      await transactionRepository.create(
        {
          referenceId:
            `${assetType === AssetType.CRYPTO ? 'CSL' : 'SSL'}-${Date.now()}-${uuidv4().slice(0, 4)}`.toUpperCase(),
          receiverId: userId,
          type: txType,
          status: TransactionStatus.COMPLETED,
          amount: totalAmount,
          fee,
          netAmount: netProceeds,
          currency: Currency.USD,
          description: `Sell ${quantity} ${symbol.toUpperCase()} @ $${priceData.price}`,
          balanceBefore,
          balanceAfter,
          metadata: JSON.stringify({
            tradeId: trade.id,
            symbol,
            quantity,
            pricePerUnit: priceData.price,
          }),
          completedAt: new Date(),
        },
        t
      );

      await t.commit();
      return { trade, newBalance: balanceAfter };
    } catch (e) {
      await t.rollback();
      throw e;
    }
  }

  // ─── Portfolio ──────────────────────────────────────────────────────────────
  async getPortfolio(userId: string, assetType?: AssetType) {
    const items = assetType
      ? await investmentRepository.findPortfolioByUserAndType(userId, assetType)
      : await investmentRepository.findPortfolioByUser(userId);

    let totalValue = 0;
    let totalInvested = 0;

    const enriched = items.map((item) => {
      const currentPrice = priceCache.getPrice(item.symbol, item.assetType);
      const currentValue = currentPrice
        ? +(currentPrice.price * Number(item.quantity)).toFixed(2)
        : 0;
      const invested = Number(item.totalInvested);
      const pnl = +(currentValue - invested).toFixed(2);
      const pnlPercent =
        invested > 0 ? +((pnl / invested) * 100).toFixed(2) : 0;

      totalValue += currentValue;
      totalInvested += invested;

      return {
        ...item.toJSON(),
        currentPrice: currentPrice?.price || 0,
        currentValue,
        pnl,
        pnlPercent,
        change24h: currentPrice?.changePercent24h || 0,
      };
    });

    return {
      positions: enriched,
      summary: {
        totalValue: +totalValue.toFixed(2),
        totalInvested: +totalInvested.toFixed(2),
        totalPnl: +(totalValue - totalInvested).toFixed(2),
        totalPnlPercent:
          totalInvested > 0
            ? +(((totalValue - totalInvested) / totalInvested) * 100).toFixed(2)
            : 0,
      },
    };
  }

  // ─── Trade History ──────────────────────────────────────────────────────────
  async getTradeHistory(userId: string, query: any = {}) {
    const page = parseInt(query.page) || 1;
    const limit = parseInt(query.limit) || 20;
    const offset = (page - 1) * limit;

    const { rows, count } = await investmentRepository.findTradesByUser(
      userId,
      {
        assetType: query.assetType,
        symbol: query.symbol?.toUpperCase(),
        limit,
        offset,
      }
    );

    return {
      data: rows,
      meta: {
        total: count,
        page,
        limit,
        totalPages: Math.ceil(count / limit),
        hasNext: page * limit < count,
        hasPrev: page > 1,
      },
    };
  }
}

export default new InvestmentService();
