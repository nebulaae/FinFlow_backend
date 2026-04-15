import { Model, DataTypes, Optional } from 'sequelize';
import db from '../../../shared/config/database';
import {
  TransactionType,
  TransactionStatus,
  Currency,
} from '../../../shared/types/types';

export interface TransactionAttributes {
  id: string;
  referenceId: string;
  senderId?: string;
  receiverId?: string;
  senderCardId?: string;
  receiverCardId?: string;
  type: TransactionType;
  status: TransactionStatus;
  amount: number;
  fee: number;
  netAmount: number;
  currency: Currency;
  description?: string;
  note?: string;
  serviceName?: string;
  serviceCategory?: string;
  metadata?: string;
  balanceBefore?: number;
  balanceAfter?: number;
  failureReason?: string;
  reversedAt?: Date;
  completedAt?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface TransactionCreationAttributes extends Optional<
  TransactionAttributes,
  'id' | 'status' | 'fee' | 'netAmount'
> {}

class Transaction
  extends Model<TransactionAttributes, TransactionCreationAttributes>
  implements TransactionAttributes
{
  public id!: string;
  public referenceId!: string;
  public senderId?: string;
  public receiverId?: string;
  public senderCardId?: string;
  public receiverCardId?: string;
  public type!: TransactionType;
  public status!: TransactionStatus;
  public amount!: number;
  public fee!: number;
  public netAmount!: number;
  public currency!: Currency;
  public description?: string;
  public note?: string;
  public serviceName?: string;
  public serviceCategory?: string;
  public metadata?: string;
  public balanceBefore?: number;
  public balanceAfter?: number;
  public failureReason?: string;
  public reversedAt?: Date;
  public completedAt?: Date;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Transaction.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    referenceId: { type: DataTypes.STRING(60), allowNull: false, unique: true },
    senderId: { type: DataTypes.UUID, allowNull: true },
    receiverId: { type: DataTypes.UUID, allowNull: true },
    senderCardId: { type: DataTypes.UUID, allowNull: true },
    receiverCardId: { type: DataTypes.UUID, allowNull: true },
    type: {
      type: DataTypes.ENUM(...Object.values(TransactionType)),
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM(...Object.values(TransactionStatus)),
      defaultValue: TransactionStatus.PENDING,
    },
    amount: {
      type: DataTypes.DECIMAL(18, 2),
      allowNull: false,
      validate: { min: 0.01 },
    },
    fee: { type: DataTypes.DECIMAL(18, 2), defaultValue: 0.0 },
    netAmount: {
      type: DataTypes.DECIMAL(18, 2),
      allowNull: false,
      defaultValue: 0,
    },
    currency: {
      type: DataTypes.ENUM(...Object.values(Currency)),
      defaultValue: Currency.USD,
    },
    description: { type: DataTypes.STRING(500), allowNull: true },
    note: { type: DataTypes.STRING(255), allowNull: true },
    serviceName: { type: DataTypes.STRING(100), allowNull: true },
    serviceCategory: { type: DataTypes.STRING(50), allowNull: true },
    metadata: { type: DataTypes.TEXT, allowNull: true },
    balanceBefore: { type: DataTypes.DECIMAL(18, 2), allowNull: true },
    balanceAfter: { type: DataTypes.DECIMAL(18, 2), allowNull: true },
    failureReason: { type: DataTypes.STRING(500), allowNull: true },
    reversedAt: { type: DataTypes.DATE, allowNull: true },
    completedAt: { type: DataTypes.DATE, allowNull: true },
  },
  {
    sequelize: db,
    tableName: 'transactions',
    modelName: 'Transaction',
    indexes: [
      { fields: ['senderId'] },
      { fields: ['receiverId'] },
      { fields: ['referenceId'], unique: true },
      { fields: ['status'] },
      { fields: ['type'] },
      { fields: ['createdAt'] },
    ],
  }
);

export default Transaction;
