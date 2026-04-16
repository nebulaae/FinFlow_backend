import { Model, DataTypes, Optional } from 'sequelize';
import db from '../../../shared/config/database';
import { LoanStatus, Currency } from '../../../shared/types/types';

export interface LoanAttributes {
  id: string;
  userId: string;
  amount: number;
  interestRate: number;
  termMonths: number;
  monthlyPayment: number;
  totalRepayable: number;
  amountRepaid: number;
  status: LoanStatus;
  currency: Currency;
  purpose?: string;
  approvedAt?: Date;
  nextPaymentDate?: Date;
  completedAt?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface LoanCreationAttributes extends Optional<
  LoanAttributes,
  'id' | 'status' | 'amountRepaid'
> {}

class Loan
  extends Model<LoanAttributes, LoanCreationAttributes>
  implements LoanAttributes
{
  public id!: string;
  public userId!: string;
  public amount!: number;
  public interestRate!: number;
  public termMonths!: number;
  public monthlyPayment!: number;
  public totalRepayable!: number;
  public amountRepaid!: number;
  public status!: LoanStatus;
  public currency!: Currency;
  public purpose?: string;
  public approvedAt?: Date;
  public nextPaymentDate?: Date;
  public completedAt?: Date;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Loan.init(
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
    amount: { type: DataTypes.DECIMAL(18, 2), allowNull: false },
    interestRate: { type: DataTypes.DECIMAL(5, 2), allowNull: false },
    termMonths: { type: DataTypes.INTEGER, allowNull: false },
    monthlyPayment: { type: DataTypes.DECIMAL(18, 2), allowNull: false },
    totalRepayable: { type: DataTypes.DECIMAL(18, 2), allowNull: false },
    amountRepaid: { type: DataTypes.DECIMAL(18, 2), defaultValue: 0 },
    status: {
      type: DataTypes.ENUM(...Object.values(LoanStatus)),
      defaultValue: LoanStatus.PENDING,
    },
    currency: {
      type: DataTypes.ENUM(...Object.values(Currency)),
      defaultValue: Currency.USD,
    },
    purpose: { type: DataTypes.STRING(500), allowNull: true },
    approvedAt: { type: DataTypes.DATE, allowNull: true },
    nextPaymentDate: { type: DataTypes.DATE, allowNull: true },
    completedAt: { type: DataTypes.DATE, allowNull: true },
  },
  {
    sequelize: db,
    tableName: 'loans',
    modelName: 'Loan',
    indexes: [{ fields: ['userId'] }, { fields: ['status'] }],
  }
);

export default Loan;
