import { Model, DataTypes, Optional } from 'sequelize';
import db from '../../../shared/config/database';

export interface BeneficiaryAttributes {
  id: string;
  userId: string;
  beneficiaryUserId?: string;
  name: string;
  email?: string;
  phone?: string;
  cardNumber?: string; // last 4 digits
  isFavorite: boolean;
  alias?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface BeneficiaryCreationAttributes extends Optional<
  BeneficiaryAttributes,
  'id' | 'isFavorite'
> {}

class Beneficiary
  extends Model<BeneficiaryAttributes, BeneficiaryCreationAttributes>
  implements BeneficiaryAttributes
{
  public id!: string;
  public userId!: string;
  public beneficiaryUserId?: string;
  public name!: string;
  public email?: string;
  public phone?: string;
  public cardNumber?: string;
  public isFavorite!: boolean;
  public alias?: string;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Beneficiary.init(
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
    beneficiaryUserId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: { model: 'users', key: 'id' },
    },
    name: { type: DataTypes.STRING(100), allowNull: false },
    email: { type: DataTypes.STRING(255), allowNull: true },
    phone: { type: DataTypes.STRING(20), allowNull: true },
    cardNumber: { type: DataTypes.STRING(4), allowNull: true },
    isFavorite: { type: DataTypes.BOOLEAN, defaultValue: false },
    alias: { type: DataTypes.STRING(50), allowNull: true },
  },
  {
    sequelize: db,
    tableName: 'beneficiaries',
    modelName: 'Beneficiary',
    indexes: [{ fields: ['userId'] }],
  }
);

export default Beneficiary;
