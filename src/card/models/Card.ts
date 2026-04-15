import { Model, DataTypes, Optional } from 'sequelize';
import db from '../../../shared/config/database';
import { CardStatus, CardType, Currency } from '../../../shared/types/types';

export interface CardAttributes {
  id: string;
  userId: string;
  cardNumber: string; // 16-digit, stored hashed, last4 shown
  cardNumberLast4: string; // last 4 digits for display
  cardHolder: string;
  expiryMonth: number;
  expiryYear: number;
  cvv: string; // hashed
  type: CardType;
  status: CardStatus;
  balance: number;
  currency: Currency;
  color: string; // card UI color
  label?: string; // user-defined label e.g. "My Visa"
  isDefault: boolean;
  dailyLimit: number;
  monthlyLimit: number;
  dailySpent: number;
  monthlySpent: number;
  lastUsedAt?: Date;
  frozenAt?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface CardCreationAttributes extends Optional<
  CardAttributes,
  | 'id'
  | 'status'
  | 'balance'
  | 'currency'
  | 'isDefault'
  | 'dailyLimit'
  | 'monthlyLimit'
  | 'dailySpent'
  | 'monthlySpent'
> {}

class Card
  extends Model<CardAttributes, CardCreationAttributes>
  implements CardAttributes
{
  public id!: string;
  public userId!: string;
  public cardNumber!: string;
  public cardNumberLast4!: string;
  public cardHolder!: string;
  public expiryMonth!: number;
  public expiryYear!: number;
  public cvv!: string;
  public type!: CardType;
  public status!: CardStatus;
  public balance!: number;
  public currency!: Currency;
  public color!: string;
  public label?: string;
  public isDefault!: boolean;
  public dailyLimit!: number;
  public monthlyLimit!: number;
  public dailySpent!: number;
  public monthlySpent!: number;
  public lastUsedAt?: Date;
  public frozenAt?: Date;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;

  get maskedNumber(): string {
    return `**** **** **** ${this.cardNumberLast4}`;
  }

  get isExpired(): boolean {
    const now = new Date();
    const expiry = new Date(this.expiryYear, this.expiryMonth - 1);
    return now > expiry;
  }

  toJSON(): object {
    const values = { ...this.get() } as any;
    delete values.cardNumber;
    delete values.cvv;
    values.maskedNumber = this.maskedNumber;
    return values;
  }
}

Card.init(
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
    cardNumber: { type: DataTypes.STRING(255), allowNull: false, unique: true },
    cardNumberLast4: { type: DataTypes.STRING(4), allowNull: false },
    cardHolder: { type: DataTypes.STRING(100), allowNull: false },
    expiryMonth: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: { min: 1, max: 12 },
    },
    expiryYear: { type: DataTypes.INTEGER, allowNull: false },
    cvv: { type: DataTypes.STRING(255), allowNull: false },
    type: {
      type: DataTypes.ENUM(...Object.values(CardType)),
      defaultValue: CardType.VIRTUAL,
    },
    status: {
      type: DataTypes.ENUM(...Object.values(CardStatus)),
      defaultValue: CardStatus.ACTIVE,
    },
    balance: { type: DataTypes.DECIMAL(18, 2), defaultValue: 0.0 },
    currency: {
      type: DataTypes.ENUM(...Object.values(Currency)),
      defaultValue: Currency.USD,
    },
    color: { type: DataTypes.STRING(20), defaultValue: '#1a1a2e' },
    label: { type: DataTypes.STRING(100), allowNull: true },
    isDefault: { type: DataTypes.BOOLEAN, defaultValue: false },
    dailyLimit: { type: DataTypes.DECIMAL(18, 2), defaultValue: 5000.0 },
    monthlyLimit: { type: DataTypes.DECIMAL(18, 2), defaultValue: 50000.0 },
    dailySpent: { type: DataTypes.DECIMAL(18, 2), defaultValue: 0.0 },
    monthlySpent: { type: DataTypes.DECIMAL(18, 2), defaultValue: 0.0 },
    lastUsedAt: { type: DataTypes.DATE, allowNull: true },
    frozenAt: { type: DataTypes.DATE, allowNull: true },
  },
  {
    sequelize: db,
    tableName: 'cards',
    modelName: 'Card',
    indexes: [
      { fields: ['userId'] },
      { fields: ['status'] },
      { fields: ['cardNumber'], unique: true },
    ],
  }
);

export default Card;
