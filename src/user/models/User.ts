import { Model, DataTypes, Optional } from 'sequelize';
import db from '../../../shared/config/database';
import { UserRole, UserStatus, Currency } from '../../../shared/types/types';

export interface UserAttributes {
  id: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone?: string;
  role: UserRole;
  status: UserStatus;
  balance: number;
  currency: Currency;
  pin?: string;
  avatarUrl?: string;
  dateOfBirth?: Date;
  address?: string;
  kycVerified: boolean;
  twoFactorEnabled: boolean;
  twoFactorSecret?: string;
  lastLoginAt?: Date;
  loginAttempts: number;
  lockedUntil?: Date;
  refreshToken?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface UserCreationAttributes extends Optional<
  UserAttributes,
  | 'id'
  | 'role'
  | 'status'
  | 'balance'
  | 'currency'
  | 'kycVerified'
  | 'twoFactorEnabled'
  | 'loginAttempts'
> {}

class User
  extends Model<UserAttributes, UserCreationAttributes>
  implements UserAttributes
{
  public id!: string;
  public email!: string;
  public password!: string;
  public firstName!: string;
  public lastName!: string;
  public phone?: string;
  public role!: UserRole;
  public status!: UserStatus;
  public balance!: number;
  public currency!: Currency;
  public pin?: string;
  public avatarUrl?: string;
  public dateOfBirth?: Date;
  public address?: string;
  public kycVerified!: boolean;
  public twoFactorEnabled!: boolean;
  public twoFactorSecret?: string;
  public lastLoginAt?: Date;
  public loginAttempts!: number;
  public lockedUntil?: Date;
  public refreshToken?: string;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;

  get fullName(): string {
    return `${this.firstName} ${this.lastName}`;
  }

  toJSON(): object {
    const values = { ...this.get() } as any;
    delete values.password;
    delete values.pin;
    delete values.refreshToken;
    delete values.twoFactorSecret;
    return values;
  }
}

User.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    email: {
      type: DataTypes.STRING(255),
      allowNull: false,
      unique: true,
      validate: { isEmail: true },
    },
    password: { type: DataTypes.STRING(255), allowNull: false },
    firstName: { type: DataTypes.STRING(100), allowNull: false },
    lastName: { type: DataTypes.STRING(100), allowNull: false },
    phone: { type: DataTypes.STRING(20), allowNull: true, unique: true },
    role: {
      type: DataTypes.ENUM(...Object.values(UserRole)),
      defaultValue: UserRole.USER,
    },
    status: {
      type: DataTypes.ENUM(...Object.values(UserStatus)),
      defaultValue: UserStatus.ACTIVE,
    },
    balance: {
      type: DataTypes.DECIMAL(18, 2),
      defaultValue: 0.0,
      validate: { min: 0 },
    },
    currency: {
      type: DataTypes.ENUM(...Object.values(Currency)),
      defaultValue: Currency.USD,
    },
    pin: { type: DataTypes.STRING(255), allowNull: true },
    avatarUrl: { type: DataTypes.STRING(500), allowNull: true },
    dateOfBirth: { type: DataTypes.DATEONLY, allowNull: true },
    address: { type: DataTypes.STRING(500), allowNull: true },
    kycVerified: { type: DataTypes.BOOLEAN, defaultValue: false },
    twoFactorEnabled: { type: DataTypes.BOOLEAN, defaultValue: false },
    twoFactorSecret: { type: DataTypes.STRING(255), allowNull: true },
    lastLoginAt: { type: DataTypes.DATE, allowNull: true },
    loginAttempts: { type: DataTypes.INTEGER, defaultValue: 0 },
    lockedUntil: { type: DataTypes.DATE, allowNull: true },
    refreshToken: { type: DataTypes.TEXT, allowNull: true },
  },
  {
    sequelize: db,
    tableName: 'users',
    modelName: 'User',
    indexes: [
      { fields: ['email'], unique: true },
      { fields: ['phone'] },
      { fields: ['status'] },
    ],
  }
);

export default User;
