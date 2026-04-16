import { Model, DataTypes, Optional } from 'sequelize';
import db from '../../../shared/config/database';
import {
  AssetType,
  TradeAction,
  TradeStatus,
  Currency,
} from '../../../shared/types/types';

export interface TradeAttributes {
  id: string;
  userId: string;
  portfolioId?: string;
  assetType: AssetType;
  symbol: string;
  name: string;
  action: TradeAction;
  status: TradeStatus;
  quantity: number;
  pricePerUnit: number;
  totalAmount: number;
  fee: number;
  currency: Currency;
  executedAt?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface TradeCreationAttributes extends Optional<
  TradeAttributes,
  'id' | 'status' | 'fee'
> {}

class Trade
  extends Model<TradeAttributes, TradeCreationAttributes>
  implements TradeAttributes
{
  public id!: string;
  public userId!: string;
  public portfolioId?: string;
  public assetType!: AssetType;
  public symbol!: string;
  public name!: string;
  public action!: TradeAction;
  public status!: TradeStatus;
  public quantity!: number;
  public pricePerUnit!: number;
  public totalAmount!: number;
  public fee!: number;
  public currency!: Currency;
  public executedAt?: Date;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Trade.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'users', key: 'id' },
    },
    portfolioId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: { model: 'portfolios', key: 'id' },
    },
    assetType: {
      type: DataTypes.ENUM(...Object.values(AssetType)),
      allowNull: false,
    },
    symbol: { type: DataTypes.STRING(20), allowNull: false },
    name: { type: DataTypes.STRING(200), allowNull: false },
    action: {
      type: DataTypes.ENUM(...Object.values(TradeAction)),
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM(...Object.values(TradeStatus)),
      defaultValue: TradeStatus.PENDING,
    },
    quantity: { type: DataTypes.DECIMAL(18, 8), allowNull: false },
    pricePerUnit: { type: DataTypes.DECIMAL(18, 8), allowNull: false },
    totalAmount: { type: DataTypes.DECIMAL(18, 2), allowNull: false },
    fee: { type: DataTypes.DECIMAL(18, 2), defaultValue: 0 },
    currency: {
      type: DataTypes.ENUM(...Object.values(Currency)),
      defaultValue: Currency.USD,
    },
    executedAt: { type: DataTypes.DATE, allowNull: true },
  },
  {
    sequelize: db,
    tableName: 'trades',
    modelName: 'Trade',
    indexes: [
      { fields: ['userId'] },
      { fields: ['symbol'] },
      { fields: ['assetType'] },
      { fields: ['status'] },
    ],
  }
);

export default Trade;
