import { Model, DataTypes, Optional } from 'sequelize';
import db from '../../../shared/config/database';
import { NotificationType } from '../../../shared/types/types';

export interface NotificationAttributes {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  isRead: boolean;
  metadata?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface NotificationCreationAttributes extends Optional<
  NotificationAttributes,
  'id' | 'isRead'
> {}

class Notification
  extends Model<NotificationAttributes, NotificationCreationAttributes>
  implements NotificationAttributes
{
  public id!: string;
  public userId!: string;
  public type!: NotificationType;
  public title!: string;
  public message!: string;
  public isRead!: boolean;
  public metadata?: string;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Notification.init(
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
    type: {
      type: DataTypes.ENUM(...Object.values(NotificationType)),
      allowNull: false,
    },
    title: { type: DataTypes.STRING(200), allowNull: false },
    message: { type: DataTypes.STRING(1000), allowNull: false },
    isRead: { type: DataTypes.BOOLEAN, defaultValue: false },
    metadata: { type: DataTypes.TEXT, allowNull: true },
  },
  {
    sequelize: db,
    tableName: 'notifications',
    modelName: 'Notification',
    indexes: [
      { fields: ['userId'] },
      { fields: ['isRead'] },
      { fields: ['createdAt'] },
    ],
  }
);

export default Notification;
