import { Model, DataTypes, Optional } from 'sequelize';
import db from '../../../shared/config/database';
import { SavingsGoalStatus, Currency } from '../../../shared/types/types';

export interface SavingsGoalAttributes {
  id: string;
  userId: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  currency: Currency;
  status: SavingsGoalStatus;
  targetDate?: Date;
  icon?: string;
  color?: string;
  completedAt?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface SavingsGoalCreationAttributes extends Optional<
  SavingsGoalAttributes,
  'id' | 'currentAmount' | 'status'
> {}

class SavingsGoal
  extends Model<SavingsGoalAttributes, SavingsGoalCreationAttributes>
  implements SavingsGoalAttributes
{
  public id!: string;
  public userId!: string;
  public name!: string;
  public targetAmount!: number;
  public currentAmount!: number;
  public currency!: Currency;
  public status!: SavingsGoalStatus;
  public targetDate?: Date;
  public icon?: string;
  public color?: string;
  public completedAt?: Date;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

SavingsGoal.init(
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
    targetAmount: { type: DataTypes.DECIMAL(18, 2), allowNull: false },
    currentAmount: { type: DataTypes.DECIMAL(18, 2), defaultValue: 0 },
    currency: {
      type: DataTypes.ENUM(...Object.values(Currency)),
      defaultValue: Currency.USD,
    },
    status: {
      type: DataTypes.ENUM(...Object.values(SavingsGoalStatus)),
      defaultValue: SavingsGoalStatus.ACTIVE,
    },
    targetDate: { type: DataTypes.DATE, allowNull: true },
    icon: { type: DataTypes.STRING(50), allowNull: true },
    color: { type: DataTypes.STRING(20), allowNull: true },
    completedAt: { type: DataTypes.DATE, allowNull: true },
  },
  {
    sequelize: db,
    tableName: 'savings_goals',
    modelName: 'SavingsGoal',
    indexes: [{ fields: ['userId'] }, { fields: ['status'] }],
  }
);

export default SavingsGoal;
