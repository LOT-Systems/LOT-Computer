// @ts-check

// LOT Pager (SQUARE-01) — hardware device registry.
// Each paired device holds a bearer token; only its SHA-256 hash is stored.
module.exports = {
  async up({ context: queryInterface }) {
    const { DataTypes } = require('sequelize')
    await queryInterface.createTable('devices', {
      id: { type: DataTypes.UUID, allowNull: false, primaryKey: true },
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
      createdAt: { type: DataTypes.DATE, allowNull: false },
      updatedAt: { type: DataTypes.DATE, allowNull: false },
    })
    await queryInterface.addIndex('devices', ['userId'], { name: 'idx_devices_userid' })
  },
  async down({ context: queryInterface }) {
    await queryInterface.dropTable('devices')
  },
}
