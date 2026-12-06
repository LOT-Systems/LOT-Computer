'use strict'

/**
 * LOT® Email — the simplest mail layer on top of direct_messages.
 * An email is a direct message with a non-null `subject`.
 * `readAt` powers the unread count surfaced in the Sync inbox (all DMs).
 */
module.exports = {
  async up({ context: queryInterface }) {
    await queryInterface.sequelize.query(
      `ALTER TABLE direct_messages ADD COLUMN IF NOT EXISTS "subject" TEXT NULL`
    )
    await queryInterface.sequelize.query(
      `ALTER TABLE direct_messages ADD COLUMN IF NOT EXISTS "readAt" TIMESTAMPTZ NULL`
    )
    // Pre-existing DMs are treated as read so the Sync inbox starts clean
    await queryInterface.sequelize.query(
      `UPDATE direct_messages SET "readAt" = "createdAt" WHERE "readAt" IS NULL`
    )
  },
  async down({ context: queryInterface }) {
    await queryInterface.sequelize.query(
      `ALTER TABLE direct_messages DROP COLUMN IF EXISTS "readAt"`
    )
    await queryInterface.sequelize.query(
      `ALTER TABLE direct_messages DROP COLUMN IF EXISTS "subject"`
    )
  },
}
