/**
 * LOT SYSTEMS CORPORATION
 * LOT Pager (SQUARE-01) hardware connector models.
 * Contract: docs/hardware/lot-pager/06-LOT-API-CONNECTOR.md
 */

import { DataTypes, Model, CreationOptional } from 'sequelize'
import { sequelize } from '#server/utils/db'

// ── devices ────────────────────────────────────────────────────────────────
type DeviceAttrs = {
  id: string
  userId: string
  hwId: string
  name: string
  tokenHash: string
  fwVersion: string | null
  lastSeenAt: Date | null
  battery: number | null
  rssi: number | null
  revokedAt: Date | null
  createdAt: Date
  updatedAt: Date
}
type DeviceCreate = Pick<DeviceAttrs, 'userId' | 'hwId' | 'tokenHash'> & Partial<DeviceAttrs>

export class Device extends Model<DeviceAttrs, DeviceCreate> implements DeviceAttrs {
  declare id: CreationOptional<string>
  declare userId: string
  declare hwId: string
  declare name: string
  declare tokenHash: string
  declare fwVersion: string | null
  declare lastSeenAt: Date | null
  declare battery: number | null
  declare rssi: number | null
  declare revokedAt: Date | null
  declare createdAt: CreationOptional<Date>
  declare updatedAt: CreationOptional<Date>

  /** Public shape for the Settings › Devices list. Never exposes tokenHash. */
  toPublic() {
    return {
      id: this.id,
      hwId: this.hwId,
      name: this.name,
      fwVersion: this.fwVersion,
      lastSeenAt: this.lastSeenAt,
      battery: this.battery,
      rssi: this.rssi,
      revoked: !!this.revokedAt,
      createdAt: this.createdAt,
    }
  }
}

Device.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true, allowNull: false },
    userId: { type: DataTypes.UUID, allowNull: false },
    hwId: { type: DataTypes.STRING(32), allowNull: false, unique: true },
    name: { type: DataTypes.STRING(64), allowNull: false, defaultValue: 'LOT Pager' },
    tokenHash: { type: DataTypes.STRING(64), allowNull: false, unique: true },
    fwVersion: DataTypes.STRING(32),
    lastSeenAt: DataTypes.DATE,
    battery: DataTypes.SMALLINT,
    rssi: DataTypes.SMALLINT,
    revokedAt: DataTypes.DATE,
    createdAt: DataTypes.DATE,
    updatedAt: DataTypes.DATE,
  },
  { sequelize, modelName: 'device', tableName: 'devices', timestamps: true }
)

// ── device_pair_requests ───────────────────────────────────────────────────
type PairAttrs = {
  id: string
  hwId: string
  fwVersion: string | null
  userCode: string
  deviceCodeHash: string
  userId: string | null
  status: 'pending' | 'approved'
  expiresAt: Date
  createdAt: Date
  updatedAt: Date
}
type PairCreate = Pick<PairAttrs, 'hwId' | 'userCode' | 'deviceCodeHash' | 'expiresAt'> & Partial<PairAttrs>

export class DevicePairRequest extends Model<PairAttrs, PairCreate> implements PairAttrs {
  declare id: CreationOptional<string>
  declare hwId: string
  declare fwVersion: string | null
  declare userCode: string
  declare deviceCodeHash: string
  declare userId: string | null
  declare status: 'pending' | 'approved'
  declare expiresAt: Date
  declare createdAt: CreationOptional<Date>
  declare updatedAt: CreationOptional<Date>
}

DevicePairRequest.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true, allowNull: false },
    hwId: { type: DataTypes.STRING(32), allowNull: false },
    fwVersion: DataTypes.STRING(32),
    userCode: { type: DataTypes.STRING(8), allowNull: false, unique: true },
    deviceCodeHash: { type: DataTypes.STRING(64), allowNull: false, unique: true },
    userId: DataTypes.UUID,
    status: { type: DataTypes.STRING(16), allowNull: false, defaultValue: 'pending' },
    expiresAt: { type: DataTypes.DATE, allowNull: false },
    createdAt: DataTypes.DATE,
    updatedAt: DataTypes.DATE,
  },
  { sequelize, modelName: 'device_pair_request', tableName: 'device_pair_requests', timestamps: true }
)

// ── device_notifications ───────────────────────────────────────────────────
export type DeviceNotificationKind = 'ai' | 'reminder' | 'weather' | 'system'
type NotifAttrs = {
  id: string
  userId: string
  deviceId: string | null
  text: string
  kind: DeviceNotificationKind
  priority: number
  displayAt: Date
  expiresAt: Date
  deliveredAt: Date | null
  ackedAt: Date | null
  source: Record<string, any>
  createdAt: Date
  updatedAt: Date
}
type NotifCreate = Pick<NotifAttrs, 'userId' | 'text' | 'displayAt' | 'expiresAt'> & Partial<NotifAttrs>

export class DeviceNotification extends Model<NotifAttrs, NotifCreate> implements NotifAttrs {
  declare id: CreationOptional<string>
  declare userId: string
  declare deviceId: string | null
  declare text: string
  declare kind: DeviceNotificationKind
  declare priority: number
  declare displayAt: Date
  declare expiresAt: Date
  declare deliveredAt: Date | null
  declare ackedAt: Date | null
  declare source: Record<string, any>
  declare createdAt: CreationOptional<Date>
  declare updatedAt: CreationOptional<Date>
}

DeviceNotification.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true, allowNull: false },
    userId: { type: DataTypes.UUID, allowNull: false },
    deviceId: DataTypes.UUID,
    text: { type: DataTypes.STRING(64), allowNull: false },
    kind: { type: DataTypes.STRING(16), allowNull: false, defaultValue: 'ai' },
    priority: { type: DataTypes.SMALLINT, allowNull: false, defaultValue: 1 },
    displayAt: { type: DataTypes.DATE, allowNull: false },
    expiresAt: { type: DataTypes.DATE, allowNull: false },
    deliveredAt: DataTypes.DATE,
    ackedAt: DataTypes.DATE,
    source: { type: DataTypes.JSONB, allowNull: false, defaultValue: {} },
    createdAt: DataTypes.DATE,
    updatedAt: DataTypes.DATE,
  },
  { sequelize, modelName: 'device_notification', tableName: 'device_notifications', timestamps: true }
)
