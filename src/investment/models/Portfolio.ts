import { Model, DataTypes, Optional } from 'sequelize';
import db from '../../../shared/config/database';
import { AssetType, Currency } from '../../../shared/types/types';

export interface PortfolioAttributes {
  id: string;
  userId: string;
  assetType: AssetType;
  symbol: string;
  name: string;
  quantity: number;
  averageBuyPrice: number;
  totalInvested: number;
  currency: Currency;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface PortfolioCreationAttributes extends Optional<
  PortfolioAttributes,
  'id' | 'totalInvested'
> {}

class Portfolio
  extends Model<PortfolioAttributes, PortfolioCreationAttributes>
  implements PortfolioAttributes
{
  public id!: string;
  public userId!: string;
  public assetType!: AssetType;
  public symbol!: string;
  public name!: string;
  public quantity!: number;
  public averageBuyPrice!: number;
  public totalInvested!: number;
  public currency!: Currency;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Portfolio.init(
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
    assetType: {
      type: DataTypes.ENUM(...Object.values(AssetType)),
      allowNull: false,
    },
    symbol: { type: DataTypes.STRING(20), allowNull: false },
    name: { type: DataTypes.STRING(200), allowNull: false },
    quantity: {
      type: DataTypes.DECIMAL(18, 8),
      allowNull: false,
      defaultValue: 0,
    },
    averageBuyPrice: {
      type: DataTypes.DECIMAL(18, 8),
      allowNull: false,
      defaultValue: 0,
    },
    totalInvested: {
      type: DataTypes.DECIMAL(18, 2),
      allowNull: false,
      defaultValue: 0,
    },
    currency: {
      type: DataTypes.ENUM(...Object.values(Currency)),
      defaultValue: Currency.USD,
    },
  },
  {
    sequelize: db,
    tableName: 'portfolios',
    modelName: 'Portfolio',
    indexes: [
      { fields: ['userId'] },
      { fields: ['userId', 'symbol', 'assetType'], unique: true },
    ],
  }
);

export default Portfolio;
