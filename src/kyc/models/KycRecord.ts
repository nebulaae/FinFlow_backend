import { Model, DataTypes, Optional } from 'sequelize';
import db from '../../../shared/config/database';
import { KycStatus } from '../../../shared/types/types';

export interface KycRecordAttributes {
  id: string;
  userId: string;
  status: KycStatus;
  documentType?: string;
  documentNumber?: string;
  fullName?: string;
  dateOfBirth?: Date;
  nationality?: string;
  addressProof?: string;
  submittedAt?: Date;
  verifiedAt?: Date;
  rejectionReason?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface KycRecordCreationAttributes extends Optional<
  KycRecordAttributes,
  'id' | 'status'
> {}

class KycRecord
  extends Model<KycRecordAttributes, KycRecordCreationAttributes>
  implements KycRecordAttributes
{
  public id!: string;
  public userId!: string;
  public status!: KycStatus;
  public documentType?: string;
  public documentNumber?: string;
  public fullName?: string;
  public dateOfBirth?: Date;
  public nationality?: string;
  public addressProof?: string;
  public submittedAt?: Date;
  public verifiedAt?: Date;
  public rejectionReason?: string;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

KycRecord.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      unique: true,
      references: { model: 'users', key: 'id' },
    },
    status: {
      type: DataTypes.ENUM(...Object.values(KycStatus)),
      defaultValue: KycStatus.NOT_STARTED,
    },
    documentType: { type: DataTypes.STRING(50), allowNull: true },
    documentNumber: { type: DataTypes.STRING(100), allowNull: true },
    fullName: { type: DataTypes.STRING(200), allowNull: true },
    dateOfBirth: { type: DataTypes.DATEONLY, allowNull: true },
    nationality: { type: DataTypes.STRING(100), allowNull: true },
    addressProof: { type: DataTypes.STRING(500), allowNull: true },
    submittedAt: { type: DataTypes.DATE, allowNull: true },
    verifiedAt: { type: DataTypes.DATE, allowNull: true },
    rejectionReason: { type: DataTypes.STRING(500), allowNull: true },
  },
  {
    sequelize: db,
    tableName: 'kyc_records',
    modelName: 'KycRecord',
    indexes: [{ fields: ['userId'], unique: true }, { fields: ['status'] }],
  }
);

export default KycRecord;
