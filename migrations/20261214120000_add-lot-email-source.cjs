// @ts-check
const { DataTypes } = require('sequelize')

/**
 * LOT® Email — optional letter context.
 * `source` records where a letter was started, e.g. "cohort:82"
 * (Cohort Connect, 82% match). Null for letters written from scratch.
 */
module.exports = {
  async up({ context: queryInterface }) {
    await queryInterface.addColumn('lot_emails', 'source', {
      type: DataTypes.STRING(32),
      allowNull: true,
    })
  },

  async down({ context: queryInterface }) {
    await queryInterface.removeColumn('lot_emails', 'source')
  },
}
