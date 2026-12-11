// @ts-check
const { DataTypes } = require('sequelize')

/**
 * LOT® Email — member-to-member letters.
 * Composed in Log via `/email to <Name>.`, delivered into Sync.
 */
module.exports = {
  async up({ context: queryInterface }) {
    await queryInterface.createTable('lot_emails', {
      id: {
        type: DataTypes.UUID,
        primaryKey: true,
        allowNull: false,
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
      createdAt: {
        type: DataTypes.DATE,
        allowNull: false,
      },
      updatedAt: {
        type: DataTypes.DATE,
        allowNull: false,
      },
    })
    await queryInterface.addIndex('lot_emails', ['receiverId', 'createdAt'], {
      name: 'lot_emails_receiver_created_idx',
    })
    await queryInterface.addIndex('lot_emails', ['senderId', 'createdAt'], {
      name: 'lot_emails_sender_created_idx',
    })
  },

  async down({ context: queryInterface }) {
    await queryInterface.dropTable('lot_emails')
  },
}
