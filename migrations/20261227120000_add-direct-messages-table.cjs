// @ts-check
const { DataTypes } = require('sequelize')

/**
 * The direct_messages model had no migration, so a database built from this
 * folder answers 500 on every direct message. Does nothing if the table exists.
 */
module.exports = {
  async up({ context: queryInterface }) {
    if (await queryInterface.tableExists('direct_messages')) return
    const userRef = {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'users', key: 'id' },
      onDelete: 'CASCADE',
    }
    await queryInterface.sequelize.transaction(async (transaction) => {
      await queryInterface.createTable('direct_messages', {
        id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, allowNull: false, primaryKey: true },
        senderId: userRef,
        receiverId: userRef,
        message: { type: DataTypes.TEXT, allowNull: false },
        createdAt: DataTypes.DATE,
        updatedAt: DataTypes.DATE,
      }, { transaction })
      await queryInterface.addIndex('direct_messages', ['receiverId', 'createdAt'], { transaction })
      await queryInterface.addIndex('direct_messages', ['senderId', 'receiverId', 'createdAt'], { transaction })
    })
  },
  // The table may predate this migration, so undoing it must not drop messages.
  async down() {},
}
