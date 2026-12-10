// @ts-check
const { Sequelize, DataTypes } = require('sequelize')

/**
 * LOT® Email — internal mail between operators.
 * Composed in Log (`/email to Hitomi.`), delivered into Sync.
 */
module.exports = {
  async up({ context: queryInterface }) {
    await queryInterface.createTable('lot_emails', {
      id: {
        type: DataTypes.UUID,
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
      subject: {
        type: DataTypes.STRING(160),
        allowNull: true,
      },
      body: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      channel: {
        type: DataTypes.STRING(16),
        allowNull: false,
        defaultValue: 'log',
      },
      readAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      createdAt: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('NOW()'),
      },
      updatedAt: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('NOW()'),
      },
    })

    // Inbox: WHERE receiverId = ? ORDER BY createdAt DESC
    await queryInterface.addIndex('lot_emails', ['receiverId', 'createdAt'], {
      name: 'idx_lot_emails_receiver_createdat',
    })
    // Outbox + rate limit: WHERE senderId = ? AND createdAt > ?
    await queryInterface.addIndex('lot_emails', ['senderId', 'createdAt'], {
      name: 'idx_lot_emails_sender_createdat',
    })
  },
  async down({ context: queryInterface }) {
    await queryInterface.dropTable('lot_emails')
  },
}
