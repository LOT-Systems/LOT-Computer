'use strict'

// The DirectMessage model shipped without a migration. IF NOT EXISTS keeps this
// safe on databases where the table was created by hand.
module.exports = {
  async up({ context: queryInterface }) {
    await queryInterface.sequelize.query(`
      CREATE TABLE IF NOT EXISTS direct_messages (
        id UUID PRIMARY KEY,
        "senderId" UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
        "receiverId" UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
        message TEXT NOT NULL,
        "createdAt" TIMESTAMPTZ,
        "updatedAt" TIMESTAMPTZ
      )
    `)
    await queryInterface.sequelize.query(
      `CREATE INDEX IF NOT EXISTS idx_direct_messages_receiver_createdat
       ON direct_messages ("receiverId", "createdAt")`
    )
    await queryInterface.sequelize.query(
      `CREATE INDEX IF NOT EXISTS idx_direct_messages_sender_receiver_createdat
       ON direct_messages ("senderId", "receiverId", "createdAt")`
    )
  },
  // The table is kept on purpose: it may predate this migration and hold mail.
  async down({ context: queryInterface }) {
    await queryInterface.sequelize.query(
      `DROP INDEX IF EXISTS idx_direct_messages_receiver_createdat`
    )
    await queryInterface.sequelize.query(
      `DROP INDEX IF EXISTS idx_direct_messages_sender_receiver_createdat`
    )
  },
}
