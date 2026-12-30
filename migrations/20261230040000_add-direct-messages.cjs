// @ts-check
/**
 * LOT Mail storage. The DirectMessage model and its routes shipped without a
 * migration, so the table may or may not exist (it could have been created by
 * hand). Raw IF NOT EXISTS keeps this safe to run in both cases.
 */
module.exports = {
  async up({ context: queryInterface }) {
    await queryInterface.sequelize.query(`
      CREATE TABLE IF NOT EXISTS "direct_messages" (
        "id" UUID PRIMARY KEY,
        "senderId" UUID NOT NULL REFERENCES "users" ("id") ON DELETE CASCADE,
        "receiverId" UUID NOT NULL REFERENCES "users" ("id") ON DELETE CASCADE,
        "message" TEXT NOT NULL,
        "createdAt" TIMESTAMP WITH TIME ZONE,
        "updatedAt" TIMESTAMP WITH TIME ZONE
      )
    `)
    await queryInterface.sequelize.query(`
      CREATE INDEX IF NOT EXISTS "direct_messages_receiver_id_created_at"
        ON "direct_messages" ("receiverId", "createdAt")
    `)
    await queryInterface.sequelize.query(`
      CREATE INDEX IF NOT EXISTS "direct_messages_sender_id_receiver_id_created_at"
        ON "direct_messages" ("senderId", "receiverId", "createdAt")
    `)
  },
  // Deliberately keeps the table: it may predate this migration, and dropping
  // it would destroy members' mail.
  async down() {},
}
