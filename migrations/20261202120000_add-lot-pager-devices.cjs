// @ts-check
const { Sequelize, DataTypes } = require('sequelize')

/**
 * LOT Pager (SQUARE-01) hardware connector, P2.
 * Three additive tables. Nothing existing is altered.
 * Contract: docs/hardware/lot-pager/06-LOT-API-CONNECTOR.md
 */
module.exports = {
  async up({ context: queryInterface }) {
    const ts = {
      createdAt: { type: DataTypes.DATE, allowNull: false, defaultValue: Sequelize.literal('NOW()') },
      updatedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: Sequelize.literal('NOW()') },
    }
    const userRef = {
      type: DataTypes.UUID,
      references: { model: 'users', key: 'id' },
      onDelete: 'CASCADE',
    }

    await queryInterface.createTable('devices', {
      id: { type: DataTypes.UUID, primaryKey: true, allowNull: false, defaultValue: Sequelize.literal('gen_random_uuid()') },
      userId: { ...userRef, allowNull: false },
      hwId: { type: DataTypes.STRING(32), allowNull: false, unique: true },
      name: { type: DataTypes.STRING(64), allowNull: false, defaultValue: 'LOT Pager' },
      tokenHash: { type: DataTypes.STRING(64), allowNull: false, unique: true },
      fwVersion: { type: DataTypes.STRING(32), allowNull: true },
      lastSeenAt: { type: DataTypes.DATE, allowNull: true },
      battery: { type: DataTypes.SMALLINT, allowNull: true },
      rssi: { type: DataTypes.SMALLINT, allowNull: true },
      revokedAt: { type: DataTypes.DATE, allowNull: true },
      ...ts,
    })
    await queryInterface.addIndex('devices', ['userId'], { name: 'idx_devices_user_id' })

    await queryInterface.createTable('device_pair_requests', {
      id: { type: DataTypes.UUID, primaryKey: true, allowNull: false, defaultValue: Sequelize.literal('gen_random_uuid()') },
      hwId: { type: DataTypes.STRING(32), allowNull: false },
      fwVersion: { type: DataTypes.STRING(32), allowNull: true },
      userCode: { type: DataTypes.STRING(8), allowNull: false, unique: true },
      deviceCodeHash: { type: DataTypes.STRING(64), allowNull: false, unique: true },
      userId: { ...userRef, allowNull: true },
      status: { type: DataTypes.STRING(16), allowNull: false, defaultValue: 'pending' },
      expiresAt: { type: DataTypes.DATE, allowNull: false },
      ...ts,
    })

    await queryInterface.createTable('device_notifications', {
      id: { type: DataTypes.UUID, primaryKey: true, allowNull: false, defaultValue: Sequelize.literal('gen_random_uuid()') },
      userId: { ...userRef, allowNull: false },
      deviceId: {
        type: DataTypes.UUID,
        allowNull: true,
        references: { model: 'devices', key: 'id' },
        onDelete: 'CASCADE',
      },
      text: { type: DataTypes.STRING(64), allowNull: false },
      kind: { type: DataTypes.STRING(16), allowNull: false, defaultValue: 'ai' },
      priority: { type: DataTypes.SMALLINT, allowNull: false, defaultValue: 1 },
      displayAt: { type: DataTypes.DATE, allowNull: false },
      expiresAt: { type: DataTypes.DATE, allowNull: false },
      deliveredAt: { type: DataTypes.DATE, allowNull: true },
      ackedAt: { type: DataTypes.DATE, allowNull: true },
      source: { type: DataTypes.JSONB, allowNull: false, defaultValue: {} },
      ...ts,
    })
    await queryInterface.addIndex('device_notifications', ['userId', 'deliveredAt', 'displayAt'], {
      name: 'idx_device_notifications_pending',
    })
  },

  async down({ context: queryInterface }) {
    await queryInterface.dropTable('device_notifications')
    await queryInterface.dropTable('device_pair_requests')
    await queryInterface.dropTable('devices')
  },
}
