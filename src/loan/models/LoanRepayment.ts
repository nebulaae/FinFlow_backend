import { Model, DataTypes, Optional } from 'sequelize';
import db from '../../../shared/config/database';
import { RepaymentStatus } from '../../../shared/types/types';

export interface LoanRepaymentAttributes {
  id: string;
  loanId: string;
  userId: string;
  amount: number;
  principal: number;
  interest: number;
  installmentNumber: number;
  status: RepaymentStatus;
  dueDate: Date;
  paidAt?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface LoanRepaymentCreationAttributes extends Optional<
  LoanRepaymentAttributes,
  'id' | 'status'
> {}

class LoanRepayment
  extends Model<LoanRepaymentAttributes, LoanRepaymentCreationAttributes>
  implements LoanRepaymentAttributes
{
  public id!: string;
  public loanId!: string;
  public userId!: string;
  public amount!: number;
  public principal!: number;
  public interest!: number;
  public installmentNumber!: number;
  public status!: RepaymentStatus;
  public dueDate!: Date;
  public paidAt?: Date;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

LoanRepayment.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    loanId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'loans', key: 'id' },
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'users', key: 'id' },
    },
    amount: { type: DataTypes.DECIMAL(18, 2), allowNull: false },
    principal: { type: DataTypes.DECIMAL(18, 2), allowNull: false },
    interest: { type: DataTypes.DECIMAL(18, 2), allowNull: false },
    installmentNumber: { type: DataTypes.INTEGER, allowNull: false },
    status: {
      type: DataTypes.ENUM(...Object.values(RepaymentStatus)),
      defaultValue: RepaymentStatus.PENDING,
    },
    dueDate: { type: DataTypes.DATE, allowNull: false },
    paidAt: { type: DataTypes.DATE, allowNull: true },
  },
  {
    sequelize: db,
    tableName: 'loan_repayments',
    modelName: 'LoanRepayment',
    indexes: [
      { fields: ['loanId'] },
      { fields: ['userId'] },
      { fields: ['status'] },
      { fields: ['dueDate'] },
    ],
  }
);

export default LoanRepayment;
