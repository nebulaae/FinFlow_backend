import { Model, DataTypes, Optional } from 'sequelize';
import db from '../../../shared/config/database';
import {
  RecurringFrequency,
  RecurringPaymentStatus,
  Currency,
} from '../../../shared/types/types';

export interface RecurringPaymentAttributes {
  id: string;
  userId: string;
  name: string;
  amount: number;
  currency: Currency;
  frequency: RecurringFrequency;
  status: RecurringPaymentStatus;
  recipientId?: string;
  serviceId?: string;
  accountNumber?: string;
  nextExecutionDate: Date;
  lastExecutedAt?: Date;
  executionCount: number;
  maxExecutions?: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface RecurringPaymentCreationAttributes extends Optional<
  RecurringPaymentAttributes,
  'id' | 'status' | 'executionCount'
> {}

class RecurringPayment
  extends Model<RecurringPaymentAttributes, RecurringPaymentCreationAttributes>
  implements RecurringPaymentAttributes
{
  public id!: string;
  public userId!: string;
  public name!: string;
  public amount!: number;
  public currency!: Currency;
  public frequency!: RecurringFrequency;
  public status!: RecurringPaymentStatus;
  public recipientId?: string;
  public serviceId?: string;
  public accountNumber?: string;
  public nextExecutionDate!: Date;
  public lastExecutedAt?: Date;
  public executionCount!: number;
  public maxExecutions?: number;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

RecurringPayment.init(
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
    name: { type: DataTypes.STRING(200), allowNull: false },
    amount: { type: DataTypes.DECIMAL(18, 2), allowNull: false },
    currency: {
      type: DataTypes.ENUM(...Object.values(Currency)),
      defaultValue: Currency.USD,
    },
    frequency: {
      type: DataTypes.ENUM(...Object.values(RecurringFrequency)),
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM(...Object.values(RecurringPaymentStatus)),
      defaultValue: RecurringPaymentStatus.ACTIVE,
    },
    recipientId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: { model: 'users', key: 'id' },
    },
    serviceId: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    accountNumber: { type: DataTypes.STRING(100), allowNull: true },
    nextExecutionDate: { type: DataTypes.DATE, allowNull: false },
    lastExecutedAt: { type: DataTypes.DATE, allowNull: true },
    executionCount: { type: DataTypes.INTEGER, defaultValue: 0 },
    maxExecutions: { type: DataTypes.INTEGER, allowNull: true },
  },
  {
    sequelize: db,
    tableName: 'recurring_payments',
    modelName: 'RecurringPayment',
    indexes: [
      { fields: ['userId'] },
      { fields: ['status'] },
      { fields: ['nextExecutionDate'] },
    ],
  }
);

export default RecurringPayment;
