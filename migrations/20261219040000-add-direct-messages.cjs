'use strict'
const { DataTypes } = require('sequelize')

/**
 * direct_messages — backing store for Direct Messages and LOT® Mail.
 * The model existed without a migration; this is idempotent so it is
 * safe on databases where the table was created by hand.
 */
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up({ context: queryInterface }) {
    const tables = await queryInterface.showAllTables()
    const exists = tables.some((t) => (typeof t === 'string' ? t : t.tableName) === 'direct_messages')
    if (!exists) {
      await queryInterface.createTable('direct_messages', {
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
        message: {
          type: DataTypes.TEXT,
          allowNull: false,
        },
        createdAt: DataTypes.DATE,
        updatedAt: DataTypes.DATE,
      })
    }
    await queryInterface.sequelize.query(
      'CREATE INDEX IF NOT EXISTS "direct_messages_receiver_id_created_at" ON "direct_messages" ("receiverId", "createdAt")'
    )
    await queryInterface.sequelize.query(
      'CREATE INDEX IF NOT EXISTS "direct_messages_sender_id_receiver_id_created_at" ON "direct_messages" ("senderId", "receiverId", "createdAt")'
    )
  },

  async down({ context: queryInterface }) {
    await queryInterface.dropTable('direct_messages')
  },
}
