/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * Device — a paired LOT Pager (SQUARE-01) hardware unit.
 * The bearer token is never stored; only its SHA-256 hex digest.
 */

import { DataTypes, Model, CreationOptional } from 'sequelize'
import { sequelize } from '#server/utils/db'

export type DeviceTelemetry = {
  tempC?: number
  humidity?: number
  pressureHpa?: number
  gasOhm?: number
  iaq?: number
  batteryPct?: number
  charging?: boolean
  rssi?: number
  at?: string
}

export type DeviceRecord = {
  id: string
  userId: string
  name: string
  serial: string | null
  tokenHash: string
  firmwareVersion: string | null
  lastSeenAt: Date | null
  metadata: { telemetry?: DeviceTelemetry; lastAutoPageAt?: string; [key: string]: any }
  createdAt: Date
  updatedAt: Date
}

type DeviceCreateFields = Pick<DeviceRecord, 'userId' | 'tokenHash'> & Partial<DeviceRecord>

export class Device extends Model<DeviceRecord, DeviceCreateFields> implements DeviceRecord {
  declare id: DeviceRecord['id']
  declare userId: DeviceRecord['userId']
  declare name: DeviceRecord['name']
  declare serial: DeviceRecord['serial']
  declare tokenHash: DeviceRecord['tokenHash']
  declare firmwareVersion: DeviceRecord['firmwareVersion']
  declare lastSeenAt: DeviceRecord['lastSeenAt']
  declare metadata: DeviceRecord['metadata']
  declare createdAt: CreationOptional<DeviceRecord['createdAt']>
  declare updatedAt: CreationOptional<DeviceRecord['updatedAt']>

  toPublic() {
    return {
      id: this.id,
      name: this.name,
      serial: this.serial,
      firmwareVersion: this.firmwareVersion,
      lastSeenAt: this.lastSeenAt,
      telemetry: this.metadata?.telemetry ?? null,
      createdAt: this.createdAt,
    }
  }
}

Device.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      allowNull: false,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'users', key: 'id' },
      onDelete: 'CASCADE',
    },
    name: { type: DataTypes.STRING(64), allowNull: false, defaultValue: 'LOT Pager' },
    serial: { type: DataTypes.STRING(32), allowNull: true },
    tokenHash: { type: DataTypes.STRING(64), allowNull: false, unique: true },
    firmwareVersion: { type: DataTypes.STRING(32), allowNull: true },
    lastSeenAt: { type: DataTypes.DATE, allowNull: true },
    metadata: { type: DataTypes.JSONB, allowNull: false, defaultValue: {} },
    createdAt: DataTypes.DATE,
    updatedAt: DataTypes.DATE,
  },
  {
    sequelize,
    modelName: 'device',
    tableName: 'devices',
    timestamps: true,
  }
)
