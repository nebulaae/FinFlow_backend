import { Model, DataTypes, Optional } from 'sequelize';
import db from '../../../shared/config/database';
import { ServiceCategory } from '../../../shared/types/types';

export interface ServiceAttributes {
  id: string;
  name: string;
  description?: string;
  category: ServiceCategory;
  logoUrl?: string;
  minAmount: number;
  maxAmount: number;
  fixedAmount?: number; // if null, user can enter any amount
  isActive: boolean;
  requiresAccountNumber: boolean;
  accountNumberLabel?: string; // e.g. "Phone number", "Account ID"
  feePercent: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface ServiceCreationAttributes extends Optional<
  ServiceAttributes,
  'id' | 'isActive' | 'requiresAccountNumber' | 'feePercent'
> {}

class Service
  extends Model<ServiceAttributes, ServiceCreationAttributes>
  implements ServiceAttributes
{
  public id!: string;
  public name!: string;
  public description?: string;
  public category!: ServiceCategory;
  public logoUrl?: string;
  public minAmount!: number;
  public maxAmount!: number;
  public fixedAmount?: number;
  public isActive!: boolean;
  public requiresAccountNumber!: boolean;
  public accountNumberLabel?: string;
  public feePercent!: number;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Service.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    name: { type: DataTypes.STRING(100), allowNull: false },
    description: { type: DataTypes.STRING(500), allowNull: true },
    category: {
      type: DataTypes.ENUM(...Object.values(ServiceCategory)),
      allowNull: false,
    },
    logoUrl: { type: DataTypes.STRING(500), allowNull: true },
    minAmount: {
      type: DataTypes.DECIMAL(18, 2),
      allowNull: false,
      defaultValue: 1.0,
    },
    maxAmount: {
      type: DataTypes.DECIMAL(18, 2),
      allowNull: false,
      defaultValue: 10000.0,
    },
    fixedAmount: { type: DataTypes.DECIMAL(18, 2), allowNull: true },
    isActive: { type: DataTypes.BOOLEAN, defaultValue: true },
    requiresAccountNumber: { type: DataTypes.BOOLEAN, defaultValue: true },
    accountNumberLabel: { type: DataTypes.STRING(100), allowNull: true },
    feePercent: { type: DataTypes.DECIMAL(5, 2), defaultValue: 0.0 },
  },
  {
    sequelize: db,
    tableName: 'services',
    modelName: 'Service',
    indexes: [{ fields: ['category'] }, { fields: ['isActive'] }],
  }
);

export default Service;
