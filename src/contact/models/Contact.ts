import { Model, DataTypes, Optional } from 'sequelize';
import db from '../../../shared/config/database';

export interface ContactAttributes {
  id: string;
  userId: string;
  contactUserId: string;
  nickname?: string;
  isFavorite: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface ContactCreationAttributes extends Optional<
  ContactAttributes,
  'id' | 'isFavorite'
> {}

class Contact
  extends Model<ContactAttributes, ContactCreationAttributes>
  implements ContactAttributes
{
  public id!: string;
  public userId!: string;
  public contactUserId!: string;
  public nickname?: string;
  public isFavorite!: boolean;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Contact.init(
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
    contactUserId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'users', key: 'id' },
    },
    nickname: { type: DataTypes.STRING(100), allowNull: true },
    isFavorite: { type: DataTypes.BOOLEAN, defaultValue: false },
  },
  {
    sequelize: db,
    tableName: 'contacts',
    modelName: 'Contact',
    indexes: [
      { fields: ['userId'] },
      { fields: ['userId', 'contactUserId'], unique: true },
    ],
  }
);

export default Contact;
