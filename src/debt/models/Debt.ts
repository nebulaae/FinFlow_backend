import { Model, DataTypes, Optional } from 'sequelize';
import db from '../../../shared/config/database';
import { DebtStatus, Currency } from '../../../shared/types/types';

export interface DebtAttributes {
  id: string;
  lenderId: string;
  borrowerId: string;
  amount: number;
  amountRepaid: number;
  interestRate: number;
  totalRepayable: number;
  monthlyPayment: number;
  termMonths: number;
  status: DebtStatus;
  currency: Currency;
  description?: string;
  nextPaymentDate?: Date;
  confirmedAt?: Date;
  completedAt?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface DebtCreationAttributes extends Optional<
  DebtAttributes,
  | 'id'
  | 'status'
  | 'amountRepaid'
  | 'interestRate'
  | 'totalRepayable'
  | 'monthlyPayment'
  | 'termMonths'
> {}

class Debt
  extends Model<DebtAttributes, DebtCreationAttributes>
  implements DebtAttributes
{
  public id!: string;
  public lenderId!: string;
  public borrowerId!: string;
  public amount!: number;
  public amountRepaid!: number;
  public interestRate!: number;
  public totalRepayable!: number;
  public monthlyPayment!: number;
  public termMonths!: number;
  public status!: DebtStatus;
  public currency!: Currency;
  public description?: string;
  public nextPaymentDate?: Date;
  public confirmedAt?: Date;
  public completedAt?: Date;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Debt.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    lenderId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'users', key: 'id' },
    },
    borrowerId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'users', key: 'id' },
    },
    amount: { type: DataTypes.DECIMAL(18, 2), allowNull: false },
    amountRepaid: { type: DataTypes.DECIMAL(18, 2), defaultValue: 0 },
    interestRate: { type: DataTypes.DECIMAL(5, 2), defaultValue: 0 },
    totalRepayable: { type: DataTypes.DECIMAL(18, 2), allowNull: false },
    monthlyPayment: { type: DataTypes.DECIMAL(18, 2), defaultValue: 0 },
    termMonths: { type: DataTypes.INTEGER, defaultValue: 1 },
    status: {
      type: DataTypes.ENUM(...Object.values(DebtStatus)),
      defaultValue: DebtStatus.PENDING_CONFIRMATION,
    },
    currency: {
      type: DataTypes.ENUM(...Object.values(Currency)),
      defaultValue: Currency.USD,
    },
    description: { type: DataTypes.STRING(500), allowNull: true },
    nextPaymentDate: { type: DataTypes.DATE, allowNull: true },
    confirmedAt: { type: DataTypes.DATE, allowNull: true },
    completedAt: { type: DataTypes.DATE, allowNull: true },
  },
  {
    sequelize: db,
    tableName: 'debts',
    modelName: 'Debt',
    indexes: [
      { fields: ['lenderId'] },
      { fields: ['borrowerId'] },
      { fields: ['status'] },
    ],
  }
);

export default Debt;
