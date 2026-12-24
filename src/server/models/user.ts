/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

import { DataTypes, Model, CreationOptional, Op, type SaveOptions, type Transaction } from 'sequelize'
import config from '#server/config'
import dayjs from '#server/utils/dayjs'
import { sequelize } from '#server/utils/db'
import { USER_ONLINE_TIMEOUT_MINUTES } from '#server/constants'
import { User as UserModel, UserProfile, UserTag } from '#shared/types'
import { fp } from '#shared/utils'

type UserCreateFields = Pick<UserModel, 'email'> & Partial<UserModel>

export class User
  extends Model<UserModel, UserCreateFields>
  implements UserModel
{
  declare id: CreationOptional<string>
  declare createdAt: CreationOptional<Date>
  declare updatedAt: CreationOptional<Date>
  declare email: UserModel['email']
  declare firstName: UserModel['firstName']
  declare lastName: UserModel['lastName']
  declare country: UserModel['country']
  declare city: UserModel['city']
  declare address: UserModel['address']
  declare phone: UserModel['phone']
  declare timeZone: UserModel['timeZone']
  declare hideActivityLogs: UserModel['hideActivityLogs']
  declare timeChime?: UserModel['timeChime']
  declare tags: UserModel['tags']
  declare lastSeenAt: UserModel['lastSeenAt']
  declare joinedAt: UserModel['joinedAt']
  declare stripeCustomerId: UserModel['stripeCustomerId']
  declare metadata: UserModel['metadata']

  /**
   * metadata.basics (LOT-FM-001 ration record) has one writer: routes/basics.ts, which
   * passes `basicsWrite`. Every other feature saves a whole metadata copy it read earlier,
   * so under a row lock the stored ration record replaces whatever that copy carries.
   */
  async save(options?: SaveOptions<any>): Promise<this> {
    if (this.isNewRecord || (options as { basicsWrite?: boolean })?.basicsWrite || !this.changed('metadata')) return super.save(options)
    const run = async (transaction: Transaction) => {
      const current = await User.findByPk(this.id, { attributes: ['metadata'], transaction, lock: transaction.LOCK.UPDATE })
      const { basics: _stale, ...rest } = (this.metadata || {}) as Record<string, unknown>
      const basics = (current?.metadata as Record<string, unknown> | null)?.basics
      this.set({ metadata: basics ? { ...rest, basics } : rest })
      return super.save({ ...options, transaction } as SaveOptions<any>)
    }
    return options?.transaction ? run(options.transaction) : sequelize.transaction(run)
  }

  toPublic(): UserModel {
    return this.toJSON() as UserModel
  }

  useProfileView(): UserProfile {
    const profile = fp.pick([
      'id',
      'email',
      'firstName',
      'lastName',
      'country',
      'city',
      'address',
      'phone',
      'tags',
      'hideActivityLogs',
      'timeChime',
    ])(this.toJSON())

    // Add memory engine status based on tags
    const hasUsershipTag = this.tags.some(
      (tag) => tag.toLowerCase() === 'usership'
    )
    // Check if ANY AI engine is available (Together AI, Gemini, Mistral, Claude, OpenAI)
    const hasAIEngine = !!(
      process.env.TOGETHER_API_KEY ||
      process.env.GOOGLE_API_KEY ||
      process.env.MISTRAL_API_KEY ||
      config.anthropic?.apiKey ||
      process.env.OPENAI_API_KEY
    )

    return {
      ...profile,
      memoryEngine: hasUsershipTag && hasAIEngine ? 'ai' : 'standard',
    }
  }

  isAdmin(): boolean {
    return (
      config.admins.includes(this.email) || this.tags.includes(UserTag.Admin)
    )
  }

  canAccessUsSection(): boolean {
    // Admin and Usership users can access /us section and admin API
    return (
      this.isAdmin() ||
      this.tags.some((tag) =>
        tag.toLowerCase() === 'usership'
      )
    )
  }

  canEditTags(): boolean {
    // Only vadikmarmeladov@gmail.com (CEO) can edit user tags
    return this.email === 'vadikmarmeladov@gmail.com'
  }

  async ping() {
    return this.set({ lastSeenAt: new Date() }).save()
  }

  deferredPing() {
    process.nextTick(() => this.ping())
  }

  static async countOnline(): Promise<number> {
    return await User.count({
      where: {
        [Op.and]: [
          { lastSeenAt: { [Op.not]: null } },
          {
            lastSeenAt: {
              [Op.gte]: dayjs()
                .subtract(USER_ONLINE_TIMEOUT_MINUTES, 'minutes')
                .toDate(),
            },
          },
        ],
      },
    })
  }

  static async countJoined(): Promise<number> {
    return await User.count({
      where: {
        joinedAt: { [Op.not]: null },
      },
    })
  }
}

User.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      allowNull: false,
      primaryKey: true,
    },
    createdAt: DataTypes.DATE,
    updatedAt: DataTypes.DATE,
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    firstName: DataTypes.STRING,
    lastName: DataTypes.STRING,
    country: DataTypes.STRING,
    city: DataTypes.STRING,
    address: DataTypes.STRING,
    phone: DataTypes.STRING,
    timeZone: DataTypes.STRING,
    hideActivityLogs: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    timeChime: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    tags: {
      type: DataTypes.ARRAY(DataTypes.STRING),
      defaultValue: [],
    },
    lastSeenAt: DataTypes.DATE,
    joinedAt: DataTypes.DATE,
    stripeCustomerId: DataTypes.STRING,
    metadata: {
      type: DataTypes.JSONB,
      defaultValue: {},
    },
  },
  {
    sequelize,
    modelName: 'user',
    tableName: 'users',
    timestamps: true,
  }
)
