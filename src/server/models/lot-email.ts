/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * LOT® Email — a member-to-member letter.
 * Composed in Log (`/email to Hitomi.`), delivered into Sync.
 */

import { DataTypes, Model, CreationOptional } from 'sequelize'
import { sequelize } from '#server/utils/db'

export type LotEmailAttributes = {
  id: string
  senderId: string
  receiverId: string
  body: string
  readAt: Date | null
  source: string | null
  createdAt: Date
  updatedAt: Date
}

type LotEmailCreateFields = Pick<LotEmailAttributes, 'senderId' | 'receiverId' | 'body'> &
  Partial<Pick<LotEmailAttributes, 'source'>>

export class LotEmail
  extends Model<LotEmailAttributes, LotEmailCreateFields>
  implements LotEmailAttributes
{
  declare id: CreationOptional<string>
  declare senderId: string
  declare receiverId: string
  declare body: string
  declare readAt: Date | null
  declare source: string | null
  declare createdAt: CreationOptional<Date>
  declare updatedAt: CreationOptional<Date>
}

LotEmail.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      allowNull: false,
      primaryKey: true,
    },
    senderId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'users', key: 'id' },
      onDelete: 'CASCADE',
    },
    receiverId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'users', key: 'id' },
      onDelete: 'CASCADE',
    },
    body: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    readAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    // Where the letter was started, e.g. "cohort:82" — null when written from scratch
    source: {
      type: DataTypes.STRING(32),
      allowNull: true,
    },
    createdAt: DataTypes.DATE,
    updatedAt: DataTypes.DATE,
  },
  {
    sequelize,
    modelName: 'lot_email',
    tableName: 'lot_emails',
    timestamps: true,
    indexes: [
      { fields: ['receiverId', 'createdAt'] },
      { fields: ['senderId', 'createdAt'] },
    ],
  }
)
