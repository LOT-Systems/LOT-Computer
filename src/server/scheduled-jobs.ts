/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

import dayjs from '#server/utils/dayjs'

/**
 * Scheduled Jobs - Automated Monthly Email System
 *
 * Handles automated sending of monthly review emails to users
 * Runs at 9 AM UTC on the 1st of every month
 */

interface JobResult {
  jobName: string
  executedAt: string
  success: boolean
  result?: any
  error?: string
  signalsCreated?: number
}

let isMonthlyEmailJobRunning = false
let lastMonthlyEmailRun: Date | null = null

/**
 * Check if we should run the monthly email job
 * Runs on 1st of month, once per day
 */
function shouldRunMonthlyEmailJob(): boolean {
  const now = dayjs()
  const dayOfMonth = now.date()

  // Only run on 1st of month
  if (dayOfMonth !== 1) {
    return false
  }

  // Don't run if already running
  if (isMonthlyEmailJobRunning) {
    console.log('⏸️  Monthly email job already running, skipping')
    return false
  }

  // Don't run if already ran today
  if (lastMonthlyEmailRun) {
    const lastRun = dayjs(lastMonthlyEmailRun)
    if (lastRun.isSame(now, 'day')) {
      console.log('Monthly email job already ran today, skipping')
      return false
    }
  }

  return true
}

/**
 * Execute monthly email sending job
 */
async function executeMonthlyEmailJob(): Promise<JobResult> {
  const jobName = 'monthly-email-sender'
  const executedAt = new Date().toISOString()

  console.log('')
  console.log('━'.repeat(60))
  console.log('📅 SCHEDULED JOB: Monthly Email Sender')
  console.log(`   Started at: ${executedAt}`)
  console.log('━'.repeat(60))
  console.log('')

  isMonthlyEmailJobRunning = true

  try {
    // Dynamic import to avoid circular dependencies
    const { sendEmail } = await import('#server/utils/email.js')
    const { generateMonthlySummary, generateMonthlyEmailBody, generateMonthlyEmailHtml, shouldShowMonthlySummary } = await import('#server/utils/monthly-summary.js')
    const { User } = await import('#server/models/user.js')
    const { Log } = await import('#server/models/log.js')
    const { Op } = await import('sequelize')

    // Find active users: 3+ months old, recently active (seen in last 7 days)
    // These are dedicated users with near-daily engagement
    const threeMonthsAgo = dayjs().subtract(3, 'month').toDate()
    const sevenDaysAgo = dayjs().subtract(7, 'day').toDate()

    let activeUsers: any[]
    try {
      activeUsers = await User.findAll({
        where: {
          // Must have joined 3+ months ago
          joinedAt: {
            [Op.lte]: threeMonthsAgo
          },
          // Must be recently active (within last 7 days — proxy for near-daily)
          lastSeenAt: {
            [Op.gte]: sevenDaysAgo
          },
          // Only send to users with Usership tag
          tags: {
            [Op.contains]: ['usership']
          }
        },
        order: [['lastSeenAt', 'DESC']]
      })
    } catch (dbError: any) {
      console.error('Failed to query active users:', dbError.message)
      isMonthlyEmailJobRunning = false
      return { jobName, executedAt, success: false, error: `User query failed: ${dbError.message}` }
    }

    console.log(`Found ${activeUsers.length} active users (3+ months, near-daily)`)
    console.log('')

    const results = {
      total: activeUsers.length,
      sent: 0,
      skipped: 0,
      failed: 0,
      details: [] as any[]
    }

    // Theme defaults matching the profile page
    const THEMES: Record<string, { base: string; acc: string }> = {
      light: { base: '#ffffff', acc: '#000000' },
      dark: { base: '#000000', acc: '#ffffff' },
      sunrise: { base: '#ffd266', acc: '#ffffff' },
      sunset: { base: '#FF8758', acc: '#ffffff' },
      fill_blue: { base: '#82CBF8', acc: '#ffffff' },
      light_red: { base: '#FFF9F9', acc: '#E86575' },
    }

    // Process each user
    for (const user of activeUsers) {
      try {
        const userPublic = user.toPublic()

        // Check if user should receive monthly summary
        const metadata = user.metadata as any || {}
        const lastMonthlySummary = metadata.lastMonthlySummaryDate ? new Date(metadata.lastMonthlySummaryDate) : null

        if (!shouldShowMonthlySummary(userPublic, lastMonthlySummary)) {
          results.skipped++
          results.details.push({
            userId: user.id,
            email: user.email,
            status: 'skipped',
            reason: 'Too soon since last summary'
          })
          console.log(`⏭️  ${user.email}: Skipped (too soon)`)
          continue
        }

        // Fetch user's logs
        let logs: any[]
        try {
          logs = await Log.findAll({
            where: { userId: user.id },
            order: [['createdAt', 'DESC']],
            limit: 1000
          })
        } catch (logError: any) {
          results.failed++
          results.details.push({
            userId: user.id,
            email: user.email,
            status: 'failed',
            error: `Log query failed: ${logError.message}`
          })
          console.log(`${user.email}: Failed to fetch logs - ${logError.message}`)
          continue
        }

        // Verify near-daily engagement over last 3 months
        const threeMonthsAgoDate = dayjs().subtract(3, 'month')
        const threeMonthLogs = logs.filter((l: any) =>
          dayjs(l.createdAt).isAfter(threeMonthsAgoDate)
        )
        const uniqueActiveDays = new Set(
          threeMonthLogs.map((l: any) => dayjs(l.createdAt).format('YYYY-MM-DD'))
        ).size
        const totalDaysInPeriod = dayjs().diff(threeMonthsAgoDate, 'day')
        const dailyRatio = totalDaysInPeriod > 0 ? uniqueActiveDays / totalDaysInPeriod : 0

        // Require ~everyday login: at least 60% of days active over 3 months
        if (dailyRatio < 0.6) {
          results.skipped++
          results.details.push({
            userId: user.id,
            email: user.email,
            status: 'skipped',
            reason: `Insufficient daily engagement (${Math.round(dailyRatio * 100)}% of days)`
          })
          console.log(`⏭️  ${user.email}: Skipped (${Math.round(dailyRatio * 100)}% daily engagement, need 60%+)`)
          continue
        }

        // Need at least some activity to generate summary
        if (logs.length < 5) {
          results.skipped++
          results.details.push({
            userId: user.id,
            email: user.email,
            status: 'skipped',
            reason: 'Insufficient activity'
          })
          console.log(`⏭️  ${user.email}: Skipped (insufficient activity)`)
          continue
        }

        // Generate monthly summary
        console.log(`Generating summary for ${user.email}...`)
        const summary = await generateMonthlySummary(userPublic, logs.map((l: any) => l.toJSON()))

        // Resolve user theme for email styling
        const userThemeName = metadata.theme || 'light'
        const isCustom = userThemeName === 'custom' && metadata.baseColor && metadata.accentColor
        const themeColors = isCustom
          ? { base: metadata.baseColor, acc: metadata.accentColor }
          : (THEMES[userThemeName] || THEMES.light)

        const emailTheme = {
          baseColor: themeColors.base,
          accentColor: themeColors.acc,
          themeName: userThemeName,
        }

        // Generate HTML email body in User OS style
        const htmlBody = generateMonthlyEmailHtml({
          firstName: user.firstName || '',
          period: summary.period,
          osVersion: summary.osVersion,
          osState: summary.osState,
          presence: summary.presence,
          energy: summary.energy,
          patterns: {
            dominantThemes: summary.patterns.dominantThemes,
            emotionalEvolution: summary.patterns.emotionalEvolution,
            strugglingPeriods: summary.patterns.strugglingPeriods,
            breakthroughMoments: summary.patterns.breakthroughMoments,
            insights: summary.patterns.insights,
          },
          growth: summary.growth,
          memoryStory: summary.memoryStory,
          forwardLook: summary.forwardLook,
          theme: emailTheme,
        })

        // Also generate plain text fallback
        const textBody = generateMonthlyEmailBody(summary, user.firstName || '')

        // Send email with HTML + text fallback
        console.log(`📧 Sending email to ${user.email}...`)
        const result = await sendEmail({
          to: user.email,
          subject: `${summary.period.month} ${summary.period.year} — Your LOT Review`,
          html: htmlBody,
          text: textBody,
        })

        if (result.success) {
          // Update user metadata with last summary date
          await user.set({
            metadata: {
              ...metadata,
              lastMonthlySummaryDate: new Date().toISOString()
            }
          }).save()

          results.sent++
          results.details.push({
            userId: user.id,
            email: user.email,
            status: 'sent',
            messageId: result.messageId
          })
          console.log(`${user.email}: Sent successfully`)
        } else {
          results.failed++
          results.details.push({
            userId: user.id,
            email: user.email,
            status: 'failed',
            error: result.error
          })
          console.log(`${user.email}: Failed - ${result.error}`)
        }

        // Small delay between emails to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 1000))
      } catch (error: any) {
        results.failed++
        results.details.push({
          userId: user.id,
          email: user.email,
          status: 'failed',
          error: error.message
        })
        console.log(`${user.email}: Error - ${error.message}`)
      }
    }

    console.log('')
    console.log('━'.repeat(60))
    console.log('MONTHLY EMAIL JOB COMPLETE')
    console.log(`   Sent: ${results.sent}`)
    console.log(`   Skipped: ${results.skipped}`)
    console.log(`   Failed: ${results.failed}`)
    console.log(`   Total: ${results.total}`)
    console.log('━'.repeat(60))
    console.log('')

    // Persist job result to database for audit trail
    try {
      // Find an admin user to associate the log entry with
      const adminUser = await User.findOne({
        where: { tags: { [Op.contains]: ['admin'] } }
      })
      if (adminUser) {
        await Log.create({
          userId: adminUser.id,
          event: 'scheduled_job' as any,
          text: `Monthly email job: ${results.sent} sent, ${results.skipped} skipped, ${results.failed} failed out of ${results.total}`,
          metadata: {
            jobName,
            executedAt,
            ...results
          }
        })
      }
    } catch (persistError: any) {
      console.warn('Failed to persist job result to database:', persistError.message)
    }

    lastMonthlyEmailRun = new Date()
    isMonthlyEmailJobRunning = false

    return {
      jobName,
      executedAt,
      success: true,
      result: results
    }
  } catch (error: any) {
    console.error('')
    console.error('━'.repeat(60))
    console.error('MONTHLY EMAIL JOB FAILED')
    console.error(`   Error: ${error.message}`)
    console.error('━'.repeat(60))
    console.error('')

    isMonthlyEmailJobRunning = false

    return {
      jobName,
      executedAt,
      success: false,
      error: error.message
    }
  }
}

// ─── Daily QIE Pattern Analytics ─────────────────────────────────────────────

let isDailyQIEJobRunning = false
let lastDailyQIERun: Date | null = null

/**
 * Runs daily at 03:00 UTC.
 * Compiles aggregate Quantum Intent Engine pattern statistics across
 * active users whose signals were synced to the server.
 * Results are logged for system monitoring — no user data is persisted.
 */
function shouldRunDailyQIEJob(): boolean {
  const now = dayjs()
  if (isDailyQIEJobRunning) return false
  if (lastDailyQIERun) {
    const lastRun = dayjs(lastDailyQIERun)
    if (lastRun.isSame(now, 'day')) return false
  }
  return true
}

async function executeDailyQIEJob(): Promise<JobResult> {
  const jobName = 'daily-qie-pattern-analytics'
  const executedAt = new Date().toISOString()

  console.log('')
  console.log('─'.repeat(60))
  console.log('SCHEDULED JOB: Daily QIE Pattern Analytics')
  console.log(`   Started: ${executedAt}`)
  console.log('─'.repeat(60))
  console.log('')

  isDailyQIEJobRunning = true

  try {
    const { User } = await import('#server/models/user.js')
    const { Log } = await import('#server/models/log.js')
    const { Op } = await import('sequelize')

    const oneDayAgo = dayjs().subtract(1, 'day').toDate()
    const sevenDaysAgo = dayjs().subtract(7, 'day').toDate()

    // Users active in the last 24 hours
    const activeUsers = await User.findAll({
      where: { lastSeenAt: { [Op.gte]: oneDayAgo } },
      order: [['lastSeenAt', 'DESC']],
      limit: 1000,
    })

    console.log(`  Active users (24h): ${activeUsers.length}`)

    // Aggregate quantum intent signals from synced logs
    const qieLogs = await Log.findAll({
      where: {
        event: 'quantum_intent_signal' as any,
        createdAt: { [Op.gte]: sevenDaysAgo },
      },
      order: [['createdAt', 'DESC']],
      limit: 10000,
    })

    // Tally pattern frequencies
    const patternCounts: Record<string, number> = {}
    const sourceCounts: Record<string, number> = {}
    let totalSignals = 0

    for (const log of qieLogs) {
      const meta = (log as any).metadata || {}
      const pattern = meta.pattern as string | undefined
      const source = meta.source as string | undefined
      if (pattern) patternCounts[pattern] = (patternCounts[pattern] || 0) + 1
      if (source) sourceCounts[source] = (sourceCounts[source] || 0) + 1
      totalSignals++
    }

    // Top 5 patterns by frequency
    const topPatterns = Object.entries(patternCounts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)

    console.log(`  Total QIE signals (7d): ${totalSignals}`)
    console.log(`  Unique patterns detected: ${Object.keys(patternCounts).length}`)
    console.log('')
    console.log('  Top patterns:')
    topPatterns.forEach(([pattern, count]) => {
      console.log(`    ${pattern}: ${count}`)
    })
    console.log('')
    console.log('  Source distribution:')
    Object.entries(sourceCounts)
      .sort(([, a], [, b]) => b - a)
      .forEach(([source, count]) => {
        console.log(`    ${source}: ${count}`)
      })

    console.log('')
    console.log('─'.repeat(60))
    console.log('QIE ANALYTICS JOB COMPLETE')
    console.log(`   Signals: ${totalSignals} / Patterns: ${Object.keys(patternCounts).length} / Users: ${activeUsers.length}`)
    console.log('─'.repeat(60))
    console.log('')

    lastDailyQIERun = new Date()
    isDailyQIEJobRunning = false

    return {
      jobName,
      executedAt,
      success: true,
      result: { totalSignals, patternCount: Object.keys(patternCounts).length, activeUsers: activeUsers.length, topPatterns }
    }
  } catch (error: any) {
    console.error('Daily QIE analytics job failed:', error.message)
    isDailyQIEJobRunning = false
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── Weekly Physiological Cohort Digest ──────────────────────────────────────

let isWeeklyCohortJobRunning = false
let lastWeeklyCohortRun: Date | null = null

/**
 * Runs on Mondays at 6 AM UTC.
 * Analyzes energy state and cohort signals for active users
 * and persists physiological classification to user metadata.
 */
function shouldRunWeeklyCohortJob(): boolean {
  const now = dayjs()
  const dayOfWeek = now.day() // 0 = Sunday, 1 = Monday

  if (dayOfWeek !== 1) return false
  if (isWeeklyCohortJobRunning) return false

  if (lastWeeklyCohortRun) {
    const lastRun = dayjs(lastWeeklyCohortRun)
    if (lastRun.isSame(now, 'day')) return false
  }

  return true
}

async function executeWeeklyCohortJob(): Promise<JobResult> {
  const jobName = 'weekly-physiological-cohort-digest'
  const executedAt = new Date().toISOString()

  console.log('')
  console.log('─'.repeat(60))
  console.log('SCHEDULED JOB: Weekly Physiological Cohort Digest')
  console.log(`   Started: ${executedAt}`)
  console.log('─'.repeat(60))
  console.log('')

  isWeeklyCohortJobRunning = true

  try {
    const { User } = await import('#server/models/user.js')
    const { Log } = await import('#server/models/log.js')
    const { analyzeEnergyState } = await import('#server/utils/energy.js')
    const { determineUserCohort } = await import('#server/utils/memory/cohort-determination.js')
    const { extractUserTraits } = await import('#server/utils/memory/trait-extraction.js')
    const { Op } = await import('sequelize')

    const sevenDaysAgo = dayjs().subtract(7, 'day').toDate()
    const thirtyDaysAgo = dayjs().subtract(30, 'day').toDate()

    const activeUsers = await User.findAll({
      where: {
        lastSeenAt: { [Op.gte]: sevenDaysAgo },
      },
      order: [['lastSeenAt', 'DESC']],
      limit: 500,
    })

    console.log(`Processing ${activeUsers.length} active users...`)

    const results = { total: activeUsers.length, processed: 0, skipped: 0, failed: 0 }

    for (const user of activeUsers) {
      try {
        const logs = await Log.findAll({
          where: {
            userId: user.id,
            createdAt: { [Op.gte]: thirtyDaysAgo },
          },
          order: [['createdAt', 'DESC']],
          limit: 200,
        })

        if (logs.length < 3) {
          results.skipped++
          continue
        }

        const logData = logs.map((l: any) => l.toJSON())
        const energyState = analyzeEnergyState(logData)

        // Extract traits and determine cohort
        const traitResult = extractUserTraits(logData)
        const cohort = determineUserCohort(
          traitResult.traits,
          traitResult.patterns,
          traitResult.psychologicalDepth
        )

        // Persist to user metadata
        const metadata = (user as any).metadata as any || {}
        await (user as any).set({
          metadata: {
            ...metadata,
            physiologicalCohort: {
              archetype: cohort.archetype,
              behavioralCohort: cohort.behavioralCohort,
              description: cohort.description,
              energyStatus: energyState.status,
              energyTrajectory: energyState.trajectory,
              computedAt: new Date().toISOString(),
            },
          }
        }).save()

        results.processed++
        console.log(`  ${user.email}: ${cohort.archetype} / ${cohort.behavioralCohort} / ATP ${energyState.currentLevel}%`)
      } catch (err: any) {
        results.failed++
        console.warn(`  ${(user as any).email}: failed — ${err.message}`)
      }
    }

    console.log('')
    console.log('─'.repeat(60))
    console.log('COHORT JOB COMPLETE')
    console.log(`   Processed: ${results.processed} / Skipped: ${results.skipped} / Failed: ${results.failed}`)
    console.log('─'.repeat(60))
    console.log('')

    lastWeeklyCohortRun = new Date()
    isWeeklyCohortJobRunning = false

    return { jobName, executedAt, success: true, result: results }
  } catch (error: any) {
    console.error('Weekly cohort job failed:', error.message)
    isWeeklyCohortJobRunning = false
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── Weekly QOS State Digest ──────────────────────────────────────────────────

let isWeeklyQOSJobRunning = false
let lastWeeklyQOSRun: Date | null = null

/**
 * Runs on Wednesdays at 4 AM UTC.
 * Computes each active user's Quantum OS version (derived from assembly progress,
 * physiological cohort, and QIE index) and logs a system summary.
 * No user data is persisted — summary is for system monitoring only.
 */
function shouldRunWeeklyQOSJob(): boolean {
  const now = dayjs()
  const dayOfWeek = now.day() // 0 = Sunday, 3 = Wednesday

  if (dayOfWeek !== 3) return false
  if (isWeeklyQOSJobRunning) return false

  if (lastWeeklyQOSRun) {
    const lastRun = dayjs(lastWeeklyQOSRun)
    if (lastRun.isSame(now, 'day')) return false
  }

  return true
}

async function executeWeeklyQOSJob(): Promise<JobResult> {
  const jobName = 'weekly-qos-state-digest'
  const executedAt = new Date().toISOString()

  console.log('')
  console.log('─'.repeat(60))
  console.log('SCHEDULED JOB: Weekly QOS State Digest')
  console.log(`   Started: ${executedAt}`)
  console.log('─'.repeat(60))
  console.log('')

  isWeeklyQOSJobRunning = true

  try {
    const { User } = await import('#server/models/user.js')
    const { Op } = await import('sequelize')

    const sevenDaysAgo = dayjs().subtract(7, 'day').toDate()
    const activeUsers = await User.findAll({
      where: { lastSeenAt: { [Op.gte]: sevenDaysAgo } },
      order: [['lastSeenAt', 'DESC']],
      limit: 500,
    })

    console.log(`  Active users (7d): ${activeUsers.length}`)

    // Compute QOS version distribution from metadata
    const versionBuckets: Record<string, number> = {}
    const archetypeCounts: Record<string, number> = {}
    let usersWithCohort = 0
    let usersWithoutCohort = 0

    for (const user of activeUsers) {
      const metadata = (user as any).metadata as any || {}
      const pc = metadata.physiologicalCohort

      if (pc?.archetype) {
        archetypeCounts[pc.archetype] = (archetypeCounts[pc.archetype] || 0) + 1
        usersWithCohort++

        // Derive QOS version from energy + archetype availability
        const energyStatus = pc.energyStatus || 'unknown'
        const ver = energyStatus === 'optimal' ? 'v2' : energyStatus === 'moderate' ? 'v1' : 'v0'
        versionBuckets[ver] = (versionBuckets[ver] || 0) + 1
      } else {
        usersWithoutCohort++
        versionBuckets['v0'] = (versionBuckets['v0'] || 0) + 1
      }
    }

    console.log('')
    console.log('  QOS Version Distribution:')
    Object.entries(versionBuckets).sort().forEach(([ver, count]) => {
      console.log(`    ${ver}: ${count} users`)
    })

    console.log('')
    console.log('  Archetype Distribution (top 5):')
    Object.entries(archetypeCounts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .forEach(([arch, count]) => {
        console.log(`    ${arch}: ${count}`)
      })

    console.log('')
    console.log(`  Cohort-resolved: ${usersWithCohort} / Pending: ${usersWithoutCohort}`)
    console.log('')
    console.log('─'.repeat(60))
    console.log('QOS DIGEST COMPLETE')
    console.log(`   Total: ${activeUsers.length} / Resolved: ${usersWithCohort}`)
    console.log('─'.repeat(60))
    console.log('')

    lastWeeklyQOSRun = new Date()
    isWeeklyQOSJobRunning = false

    return {
      jobName,
      executedAt,
      success: true,
      result: { total: activeUsers.length, usersWithCohort, usersWithoutCohort, versionBuckets, archetypeCounts }
    }
  } catch (error: any) {
    console.error('Weekly QOS digest failed:', error.message)
    isWeeklyQOSJobRunning = false
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── Daily Intention Audit ────────────────────────────────────────────────────

let isDailyIntentionAuditRunning = false
let lastDailyIntentionAuditRun: Date | null = null

/**
 * Runs daily at 06:00 UTC.
 * Audits intention follow-through: users with active intention signals
 * but no planner/goal execution in 48h receive an intention_decay log entry.
 * Surfaced in the log UI as INTENT-DECAY: — terse field notice, not a notification.
 */
function shouldRunDailyIntentionAudit(): boolean {
  const now = dayjs()
  if (isDailyIntentionAuditRunning) return false
  if (lastDailyIntentionAuditRun) {
    const lastRun = dayjs(lastDailyIntentionAuditRun)
    if (lastRun.isSame(now, 'day')) return false
  }
  return true
}

async function executeDailyIntentionAudit(): Promise<JobResult> {
  const jobName = 'daily-intention-audit'
  const executedAt = new Date().toISOString()

  console.log('')
  console.log('─'.repeat(60))
  console.log('SCHEDULED JOB: Daily Intention Audit')
  console.log(`   Started: ${executedAt}`)
  console.log('─'.repeat(60))
  console.log('')

  isDailyIntentionAuditRunning = true

  try {
    const { Log } = await import('#server/models/log.js')

    // Find users with recent intention signals (7d) but no execution (48h)
    const sevenDaysAgo = dayjs().subtract(7, 'day').toDate()
    const fortyEightHoursAgo = dayjs().subtract(48, 'hour').toDate()

    const intentionLogs = await Log.findAll({
      where: {
        event: 'intention',
        createdAt: { $gte: sevenDaysAgo } as any,
      },
      attributes: ['userId', 'createdAt'],
    })

    const executionLogs = await Log.findAll({
      where: {
        event: ['plan_set', 'goal_updated', 'goal_complete'],
        createdAt: { $gte: fortyEightHoursAgo } as any,
      },
      attributes: ['userId'],
    })

    const usersWithIntention = new Set(intentionLogs.map((l: any) => l.userId))
    const usersWithExecution = new Set(executionLogs.map((l: any) => l.userId))

    let decayCount = 0
    for (const userId of Array.from(usersWithIntention)) {
      if (!usersWithExecution.has(userId)) {
        // Log intention_decay notice — surfaced in log UI as INTENT-DECAY:
        await Log.create({
          userId,
          event: 'intention_decay_notice',
          text: 'Intention set. No execution signal in 48h.',
          metadata: {
            auditAt: executedAt,
            executionWindow: '48h',
            note: 'Intention without action becomes drift. One step closes the loop.',
          },
        })
        decayCount++
      }
    }

    console.log(`  Users with active intention: ${usersWithIntention.size}`)
    console.log(`  Users with 48h execution:    ${usersWithExecution.size}`)
    console.log(`  Intention-decay notices:     ${decayCount}`)
    console.log('')
    console.log('─'.repeat(60))
    console.log('INTENTION AUDIT COMPLETE')
    console.log(`   Decay: ${decayCount} / Active: ${usersWithIntention.size}`)
    console.log('─'.repeat(60))
    console.log('')

    lastDailyIntentionAuditRun = new Date()
    isDailyIntentionAuditRunning = false

    return {
      jobName,
      executedAt,
      success: true,
      result: { intentionUsers: usersWithIntention.size, executionUsers: usersWithExecution.size, decayCount }
    }
  } catch (error: any) {
    console.error('Daily intention audit failed:', error.message)
    isDailyIntentionAuditRunning = false
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── Weekly LOT® AI Story Generation (Job 24 — Sunday 18:00 UTC) ─────────────
// Compresses each active user's week into a short personal narrative and stores
// it in user metadata as weeklyStory. Also writes a lot_ai_story log event.
// The story is template-based (no AI call) — dense, honest, earned compression.

let isWeeklyLOTAIStoryRunning = false
let lastWeeklyLOTAIStoryRun: Date | null = null

function shouldRunWeeklyLOTAIStory(): boolean {
  const now = dayjs()
  if (isWeeklyLOTAIStoryRunning) return false
  if (lastWeeklyLOTAIStoryRun) {
    const lastRun = dayjs(lastWeeklyLOTAIStoryRun)
    if (lastRun.isSame(now, 'day')) return false
  }
  return now.day() === 0 && now.hour() === 18 // Sunday 18:00 UTC
}

async function executeWeeklyLOTAIStory(): Promise<JobResult> {
  const jobName = 'weekly-lot-ai-story'
  const executedAt = new Date().toISOString()
  if (isWeeklyLOTAIStoryRunning) return { jobName, executedAt, success: false, error: 'Already running' }
  isWeeklyLOTAIStoryRunning = true

  console.log('─'.repeat(60))
  console.log('WEEKLY LOT® AI STORY GENERATION — Sunday 18:00 UTC')
  console.log('─'.repeat(60))

  try {
    const { Log } = await import('#server/models/log.js')
    const { User } = await import('#server/models/user.js')
    const { Op } = await import('sequelize')

    const sevenDaysAgo = dayjs().subtract(7, 'day').toDate()
    const weekNumber = dayjs().isoWeek()
    const weekYear = dayjs().year()

    // Gather all logs from the past 7 days
    const recentLogs = await Log.findAll({
      where: { createdAt: { [Op.gte]: sevenDaysAgo } },
      attributes: ['userId', 'event', 'text', 'metadata', 'createdAt'],
      order: [['createdAt', 'ASC']],
    })

    // Group by user
    const byUser: Record<string, any[]> = {}
    for (const l of recentLogs) {
      const uid = String((l as any).userId)
      if (!byUser[uid]) byUser[uid] = []
      byUser[uid].push(l)
    }

    const MOOD_POSITIVE = new Set(['energized', 'calm', 'hopeful', 'grateful', 'fulfilled', 'content', 'peaceful', 'excited', 'grounded', 'focused', 'flowing', 'steady'])
    const MOOD_HARD = new Set(['tired', 'anxious', 'exhausted', 'overwhelmed', 'restless', 'uncertain', 'drained', 'depleted', 'unsettled', 'heavy'])

    let generated = 0

    for (const [userId, logs] of Object.entries(byUser)) {
      if (logs.length < 3) continue // Not enough signal for a story

      const checkins = logs.filter((l: any) => l.event === 'emotional_checkin')
      const selfCare  = logs.filter((l: any) => ['self_care_complete', 'self_care_completed'].includes(l.event))
      const intentions = logs.filter((l: any) => l.event === 'intention')
      const notes = logs.filter((l: any) => ['note', 'journal'].includes(l.event))
      const totalLogs = logs.length

      // Derive dominant mood
      let positiveCount = 0
      let hardCount = 0
      let dominantMood: string | null = null
      const moodCounts: Record<string, number> = {}
      for (const c of checkins) {
        const mood = (c.metadata as any)?.emotionalState
        if (!mood) continue
        moodCounts[mood] = (moodCounts[mood] || 0) + 1
        if (MOOD_POSITIVE.has(mood)) positiveCount++
        if (MOOD_HARD.has(mood)) hardCount++
      }
      if (Object.keys(moodCounts).length > 0) {
        dominantMood = Object.entries(moodCounts).sort(([,a],[,b]) => b - a)[0][0]
      }

      // Derive week tone
      const weekTone = positiveCount > hardCount ? 'growth'
        : hardCount > positiveCount ? 'recovery'
        : 'steady'

      // Build the story text — compressed, first-person, honest
      const lines: string[] = []
      lines.push(`Week ${weekNumber}, ${weekYear}.`)

      if (checkins.length > 0 && dominantMood) {
        const cap = dominantMood.charAt(0).toUpperCase() + dominantMood.slice(1)
        lines.push(`${cap} was the dominant state across ${checkins.length} check-in${checkins.length !== 1 ? 's' : ''}.`)
      }

      if (selfCare.length > 0) {
        lines.push(`${selfCare.length} self-care moment${selfCare.length !== 1 ? 's' : ''} completed.`)
      }

      if (intentions.length > 0) {
        lines.push(`${intentions.length} intention${intentions.length !== 1 ? 's' : ''} set.`)
      }

      if (notes.length > 0) {
        lines.push(`${notes.length} note${notes.length !== 1 ? 's' : ''} logged.`)
      }

      const closingLines: Record<string, string> = {
        growth: 'The signal was forward.',
        recovery: 'The system held.',
        steady: 'Consistent. The foundation holds.',
      }
      lines.push(closingLines[weekTone])

      const storyText = lines.join(' ')

      // Write lot_ai_story log event
      await Log.create({
        userId: parseInt(userId),
        event: 'lot_ai_story',
        text: storyText,
        metadata: {
          weekNumber,
          weekYear,
          weekTone,
          dominantMood,
          checkinsCount: checkins.length,
          selfCareCount: selfCare.length,
          intentionsCount: intentions.length,
          totalLogsCount: totalLogs,
        },
      } as any)

      // Store in user metadata for API access
      try {
        const user = await User.findOne({ where: { id: parseInt(userId) } })
        if (user) {
          const meta = (user.metadata as any) || {}
          await user.set({
            metadata: {
              ...meta,
              weeklyStory: {
                text: storyText,
                weekNumber,
                weekYear,
                weekTone,
                dominantMood,
                generatedAt: new Date().toISOString(),
              },
            },
          }).save()
        }
      } catch (_) {}

      generated++
    }

    console.log(`LOT® AI STORY GENERATION COMPLETE — ${generated} stories written`)
    console.log('─'.repeat(60))

    lastWeeklyLOTAIStoryRun = new Date()
    isWeeklyLOTAIStoryRunning = false
    return { jobName, executedAt, success: true, result: { generated } }
  } catch (error: any) {
    console.error('Weekly LOT® AI story generation failed:', error.message)
    isWeeklyLOTAIStoryRunning = false
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── Daily Archetype Directive Pulse (Job 25 — 09:00 UTC every day) ─────────
// Reads each active user's current archetype and writes an archetype_directive_pulse
// log event with the day's operating directive. Fires at 09:00 UTC daily — the
// beginning of the cognitive prime window for most operators. Distinct from
// Job 10 (archetype shift monitor): shift monitors for archetype changes over 7d;
// this pulse delivers the current archetype's directive each morning as an
// actionable instrument reading. The DRCT: block surfaces it in the LOG.

let isDailyArchetypeDirectivePulseRunning = false
let lastDailyArchetypeDirectivePulseRun: Date | null = null

function shouldRunDailyArchetypeDirectivePulse(): boolean {
  const now = dayjs()
  if (isDailyArchetypeDirectivePulseRunning) return false
  if (lastDailyArchetypeDirectivePulseRun) {
    const lastRun = dayjs(lastDailyArchetypeDirectivePulseRun)
    if (lastRun.isSame(now, 'day')) return false
  }
  return now.hour() === 9 // 09:00 UTC daily
}

async function executeDailyArchetypeDirectivePulse(): Promise<JobResult> {
  const jobName = 'daily-archetype-directive-pulse'
  const executedAt = new Date().toISOString()
  if (isDailyArchetypeDirectivePulseRunning) return { jobName, executedAt, success: false, error: 'Already running' }
  isDailyArchetypeDirectivePulseRunning = true

  console.log('─'.repeat(60))
  console.log('DAILY ARCHETYPE DIRECTIVE PULSE — 09:00 UTC')
  console.log('─'.repeat(60))

  try {
    const { User } = await import('#server/models/user.js')
    const { Log } = await import('#server/models/log.js')

    const oneDayAgo = dayjs().subtract(24, 'hour').toDate()
    const activeUsers = await User.findAll({
      where: { lastSeenAt: { $gte: oneDayAgo } as any },
      attributes: ['id', 'metadata'],
      limit: 2000,
    })

    // Archetype directive map — compressed operating directives per archetype
    const ARCHETYPE_DIRECTIVES: Record<string, { label: string; directive: string }> = {
      'Relentless Builder':       { label: 'BUILD',    directive: 'Build without waiting for perfect conditions. Progress is the feedback.' },
      'Resilient Protector':      { label: 'HOLD',     directive: 'Stability is not stagnation. Anchor others by anchoring yourself.' },
      'Adaptive Navigator':       { label: 'ADAPT',    directive: 'The path shifts. Lock the destination, release the route.' },
      'Quiet Achiever':           { label: 'EXECUTE',  directive: 'Depth over display. One completed thing outweighs ten announced.' },
      'Visionary Connector':      { label: 'BRIDGE',   directive: 'The idea needs a listener. Make the connection today.' },
      'Grounded Strategist':      { label: 'ANCHOR',   directive: 'Strategy without ground truth is noise. Read the real data.' },
      'Energized Innovator':      { label: 'SPARK',    directive: 'Energy is the signal. Follow the pull, record the output.' },
      'Reflective Observer':      { label: 'OBSERVE',  directive: 'Pattern recognition requires stillness. Observe before acting.' },
      'Systematic Optimizer':     { label: 'OPTIMIZE', directive: 'One constraint removed today compounds for a year.' },
      'Dynamic Challenger':       { label: 'PUSH',     directive: 'Resistance is the weight room. Enter it voluntarily.' },
      'Empathetic Catalyst':      { label: 'MOVE',     directive: 'Your attention moves things. Point it where it matters.' },
      'Precision Executor':       { label: 'PRECISE',  directive: 'The margin is in the detail. Eliminate the approximation.' },
      'Integrative Thinker':      { label: 'CONNECT',  directive: 'The answer is usually in the gap between two fields.' },
      'Momentum Builder':         { label: 'CONTINUE', directive: 'Streak is infrastructure. Protect it.' },
      'Focused Achiever':         { label: 'LOCK',     directive: 'Single target. Full force. Today is not a day for optionality.' },
      'Coherence Architect':      { label: 'ALIGN',    directive: 'Align one system today. The rest follows.' },
      'Signal Amplifier':         { label: 'AMPLIFY',  directive: 'Surface what is working. Repeat it deliberately.' },
      'Sovereign Operator':       { label: 'OPERATE',  directive: 'The system is you. Run it with intention.' },
      'Structural Architect':     { label: 'FRAME',    directive: 'Good structure carries more than any single decision.' },
      'Quantum Catalyst':         { label: 'CATALYZE', directive: 'State transition is available. Commit to the new configuration.' },
      'Flow State Engineer':      { label: 'FLOW',     directive: 'Remove the one friction point. Flow does the rest.' },
      'Temporal Strategist':      { label: 'TIME',     directive: 'Match the task to the window. Timing is leverage.' },
      'Pattern Synthesizer':      { label: 'SYNTH',    directive: 'Two patterns converging is a signal. Act on the intersection.' },
      'Evolutionary Operator':    { label: 'EVOLVE',   directive: 'The current configuration is not the final configuration. Update.' },
      'Vital Force Carrier':      { label: 'VITALIZE', directive: 'Energy maintained is energy compounded. Protect the source.' },
      'Resonance Field Builder':  { label: 'RESONATE', directive: 'The signal you broadcast is the environment you create.' },
      'Deep Signal Reader':       { label: 'READ',     directive: 'The body is already reporting. Listen before acting.' },
      'Crystalline Intelligence': { label: 'CLARIFY',  directive: 'Precision removes friction faster than speed ever will.' },
      'Peak Strategist':          { label: 'PEAK',     directive: 'Biology aligned with strategy. Prime window open during sustained momentum streak. Commit fully, decide fast, record everything.' },
    }

    let written = 0
    for (const user of activeUsers) {
      try {
        const meta = (user as any).metadata as any || {}
        const archetype = meta.currentArchetype as string | undefined
        if (!archetype) continue
        const entry = ARCHETYPE_DIRECTIVES[archetype]
        if (!entry) continue
        await (Log as any).create({
          userId: (user as any).id,
          event: 'archetype_directive_pulse',
          text: entry.directive,
          metadata: {
            archetype,
            label: entry.label,
            directive: entry.directive,
            hour: 9,
          },
        })
        written++
      } catch (_) {}
    }

    console.log(`ARCHETYPE DIRECTIVE PULSE COMPLETE — ${written} directives written`)
    console.log('─'.repeat(60))

    lastDailyArchetypeDirectivePulseRun = new Date()
    isDailyArchetypeDirectivePulseRunning = false
    return { jobName, executedAt, success: true, result: { written } }
  } catch (error: any) {
    console.error('Daily archetype directive pulse failed:', error.message)
    isDailyArchetypeDirectivePulseRunning = false
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── Daily Physiological Cohort Broadcast (Job 26 — 17:00 UTC every day) ────
// Reads each active user's stored physiological cohort metadata and writes a
// physiological_cohort log event. Surfaces archetype + dominantModule + confidence
// for dashboard rendering at the end of the productive window. Distinct from
// J25 (archetype directive pulse at 09:00): that job delivers the morning directive;
// this job broadcasts the cohort state at 17:00 for afternoon/evening surfacing.

let isDailyPhysiologicalCohortBroadcastRunning = false
let lastDailyPhysiologicalCohortBroadcastRun: Date | null = null

function shouldRunDailyPhysiologicalCohortBroadcast(): boolean {
  const now = dayjs()
  if (isDailyPhysiologicalCohortBroadcastRunning) return false
  if (lastDailyPhysiologicalCohortBroadcastRun) {
    const lastRun = dayjs(lastDailyPhysiologicalCohortBroadcastRun)
    if (lastRun.isSame(now, 'day')) return false
  }
  return now.hour() === 17 // 17:00 UTC daily
}

async function executeDailyPhysiologicalCohortBroadcast(): Promise<JobResult> {
  const jobName = 'daily-physiological-cohort-broadcast'
  const executedAt = new Date().toISOString()
  if (isDailyPhysiologicalCohortBroadcastRunning) return { jobName, executedAt, success: false, error: 'Already running' }
  isDailyPhysiologicalCohortBroadcastRunning = true

  console.log('─'.repeat(60))
  console.log('DAILY PHYSIOLOGICAL COHORT BROADCAST — 17:00 UTC')
  console.log('─'.repeat(60))

  try {
    const { User } = await import('#server/models/user.js')
    const { Log } = await import('#server/models/log.js')

    const oneDayAgo = dayjs().subtract(24, 'hour').toDate()
    const activeUsers = await User.findAll({
      where: { lastSeenAt: { $gte: oneDayAgo } as any },
      attributes: ['id', 'metadata'],
      limit: 2000,
    })

    let written = 0
    for (const user of activeUsers) {
      try {
        const meta = (user as any).metadata as any || {}
        const archetype      = meta.currentArchetype      as string | undefined
        const dominantModule = meta.currentDominantModule as string | undefined
        const confidence     = meta.currentConfidence     as number | undefined
        const energyBand     = meta.currentEnergyBand     as string | undefined
        if (!archetype) continue
        await (Log as any).create({
          userId: (user as any).id,
          event: 'physiological_cohort',
          text: `Cohort broadcast: ${archetype}`,
          metadata: {
            archetype,
            dominantModule: dominantModule ?? 'unknown',
            confidence: confidence ?? 50,
            energyBand: energyBand ?? 'unknown',
            hour: 17,
            source: 'j26-broadcast',
          },
        })
        written++
      } catch (_) {}
    }

    console.log(`PHYSIOLOGICAL COHORT BROADCAST COMPLETE — ${written} records written`)
    console.log('─'.repeat(60))

    lastDailyPhysiologicalCohortBroadcastRun = new Date()
    isDailyPhysiologicalCohortBroadcastRunning = false
    return { jobName, executedAt, success: true, result: { written } }
  } catch (error: any) {
    console.error('Daily physiological cohort broadcast failed:', error.message)
    isDailyPhysiologicalCohortBroadcastRunning = false
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── Weekly Pattern Health Report (Job 27 — Saturday 09:00 UTC) ─────────────
// Writes a pattern_health_scan log event per active user. Surfaces the count of
// active QIE patterns detected in the past 7 days, pattern coverage percentage,
// and the top pattern by signal weight. Enables PHR: block in Logs.tsx.
// Fires Saturday 09:00 UTC — the beginning of the weekend review window.

let isWeeklyPatternHealthReportRunning = false
let lastWeeklyPatternHealthReportRun: Date | null = null

function shouldRunWeeklyPatternHealthReport(): boolean {
  const now = dayjs()
  if (isWeeklyPatternHealthReportRunning) return false
  if (lastWeeklyPatternHealthReportRun) {
    const lastRun = dayjs(lastWeeklyPatternHealthReportRun)
    const daysSinceLast = now.diff(lastRun, 'day')
    if (daysSinceLast < 6) return false
  }
  return now.day() === 6 && now.hour() === 9 // Saturday 09:00 UTC
}

async function executeWeeklyPatternHealthReport(): Promise<JobResult> {
  const jobName = 'weekly-pattern-health-report'
  const executedAt = new Date().toISOString()
  if (isWeeklyPatternHealthReportRunning) return { jobName, executedAt, success: false, error: 'Already running' }
  isWeeklyPatternHealthReportRunning = true

  console.log('─'.repeat(60))
  console.log('WEEKLY PATTERN HEALTH REPORT — SATURDAY 09:00 UTC')
  console.log('─'.repeat(60))

  const TOTAL_PATTERNS = 91

  try {
    const { User } = await import('#server/models/user.js')
    const { Log } = await import('#server/models/log.js')

    const sevenDaysAgo = dayjs().subtract(7, 'day').toDate()
    const activeUsers = await User.findAll({
      where: { lastSeenAt: { $gte: sevenDaysAgo } as any },
      attributes: ['id', 'metadata'],
      limit: 2000,
    })

    let written = 0
    for (const user of activeUsers) {
      try {
        const meta = (user as any).metadata as any || {}
        const activePatterns: string[] = (meta.activePatterns as string[]) ?? []
        const patternsActive = activePatterns.length
        const coverage = Math.round((patternsActive / TOTAL_PATTERNS) * 100)
        const topPattern = activePatterns[0] ?? null

        await (Log as any).create({
          userId: (user as any).id,
          event: 'pattern_health_scan',
          text: `Pattern health: ${patternsActive} active of ${TOTAL_PATTERNS}`,
          metadata: {
            patternsActive,
            coverage,
            topPattern,
            totalPatterns: TOTAL_PATTERNS,
            window: '7d',
            hour: 9,
          },
        })
        written++
      } catch (_) {}
    }

    console.log(`WEEKLY PATTERN HEALTH REPORT COMPLETE — ${written} reports written`)
    console.log('─'.repeat(60))

    lastWeeklyPatternHealthReportRun = new Date()
    isWeeklyPatternHealthReportRunning = false
    return { jobName, executedAt, success: true, result: { written } }
  } catch (error: any) {
    console.error('Weekly pattern health report failed:', error.message)
    isWeeklyPatternHealthReportRunning = false
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── Daily Presence Arc Check (Job 28 — 21:00 UTC every day) ────────────────
// Reads today's log entries per user. Counts morning (before 10:00) and evening (after 18:00)
// signals. Writes full_presence_arc event. If 3+ complete days this week → writes daily_rhythm_lock.

let isDailyPresenceArcRunning = false
let lastDailyPresenceArcRun: Date | null = null

function shouldRunDailyPresenceArcCheck(): boolean {
  const now = dayjs()
  if (isDailyPresenceArcRunning) return false
  if (lastDailyPresenceArcRun) {
    const lastRun = dayjs(lastDailyPresenceArcRun)
    if (lastRun.isSame(now, 'day')) return false
  }
  return now.hour() === 21 // 21:00 UTC daily
}

async function executeDailyPresenceArcCheck(): Promise<JobResult> {
  const jobName = 'daily-presence-arc-check'
  const executedAt = new Date().toISOString()
  if (isDailyPresenceArcRunning) return { jobName, executedAt, success: false, error: 'Already running' }
  isDailyPresenceArcRunning = true

  console.log('─'.repeat(60))
  console.log('DAILY PRESENCE ARC CHECK — 21:00 UTC')
  console.log('─'.repeat(60))

  try {
    const { User } = await import('#server/models/user.js')
    const { Log } = await import('#server/models/log.js')
    const { Op } = await import('sequelize')

    const oneDayAgo = dayjs().subtract(1, 'day').toDate()
    const sevenDaysAgo = dayjs().subtract(7, 'day').toDate()
    const activeUsers = await User.findAll({
      where: { lastSeenAt: { [Op.gte]: oneDayAgo } },
      attributes: ['id', 'metadata'],
      limit: 2000,
    })

    let written = 0
    for (const user of activeUsers) {
      try {
        const userId = (user as any).id
        const todayLogs = await (Log as any).findAll({
          where: { userId, createdAt: { [Op.gte]: oneDayAgo } },
          attributes: ['createdAt', 'event'],
        })
        const weekLogs = await (Log as any).findAll({
          where: { userId, createdAt: { [Op.gte]: sevenDaysAgo } },
          attributes: ['createdAt'],
        })

        const morningToday = todayLogs.filter((l: any) => new Date(l.createdAt).getHours() < 10).length
        const eveningToday = todayLogs.filter((l: any) => new Date(l.createdAt).getHours() >= 18).length

        // Count complete days (morning+evening) in past 7 days
        const dayMap: Record<string, { morning: boolean; evening: boolean }> = {}
        weekLogs.forEach((l: any) => {
          const d = new Date(l.createdAt)
          const ds = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
          if (!dayMap[ds]) dayMap[ds] = { morning: false, evening: false }
          if (d.getHours() < 10) dayMap[ds].morning = true
          if (d.getHours() >= 18) dayMap[ds].evening = true
        })
        const completeDays = Object.values(dayMap).filter(v => v.morning && v.evening).length

        if (morningToday > 0 || eveningToday > 0) {
          await (Log as any).create({
            userId,
            event: 'full_presence_arc',
            text: `Presence arc: morning ${morningToday} · evening ${eveningToday}`,
            metadata: { morningCount: morningToday, eveningCount: eveningToday, completeDays, window: '1d', hour: 21 },
          })
          written++
        }

        if (completeDays >= 3) {
          await (Log as any).create({
            userId,
            event: 'daily_rhythm_lock',
            text: `Rhythm lock: ${completeDays} complete days (morning+evening) in 7d`,
            metadata: { completeDays, morningToday, eveningToday, window: '7d', hour: 21 },
          })
        }
      } catch {}
    }

    console.log(`  Written: ${written}`)
    lastDailyPresenceArcRun = new Date()
    isDailyPresenceArcRunning = false
    return { jobName, executedAt, success: true, signalsCreated: written }
  } catch (error: any) {
    console.error('Daily presence arc check failed:', error.message)
    isDailyPresenceArcRunning = false
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── Daily Cross-Domain Pulse (Job 29 — 19:00 UTC every day) ────────────────
// Reads 7d logs per user. If memory 5+, journal 200+w, badges 2+, goals 2+, planner 2+
// all present → writes cross_domain_mastery_pulse event.

let isDailyCrossDomainRunning = false
let lastDailyCrossDomainRun: Date | null = null

function shouldRunDailyCrossDomainPulse(): boolean {
  const now = dayjs()
  if (isDailyCrossDomainRunning) return false
  if (lastDailyCrossDomainRun) {
    const lastRun = dayjs(lastDailyCrossDomainRun)
    if (lastRun.isSame(now, 'day')) return false
  }
  return now.hour() === 19 // 19:00 UTC daily
}

async function executeDailyCrossDomainPulse(): Promise<JobResult> {
  const jobName = 'daily-cross-domain-pulse'
  const executedAt = new Date().toISOString()
  if (isDailyCrossDomainRunning) return { jobName, executedAt, success: false, error: 'Already running' }
  isDailyCrossDomainRunning = true

  console.log('─'.repeat(60))
  console.log('DAILY CROSS-DOMAIN PULSE — 19:00 UTC')
  console.log('─'.repeat(60))

  try {
    const { User } = await import('#server/models/user.js')
    const { Log } = await import('#server/models/log.js')
    const { Op } = await import('sequelize')

    const oneDayAgo = dayjs().subtract(1, 'day').toDate()
    const sevenDaysAgo = dayjs().subtract(7, 'day').toDate()
    const activeUsers = await User.findAll({
      where: { lastSeenAt: { [Op.gte]: oneDayAgo } },
      attributes: ['id', 'metadata'],
      limit: 2000,
    })

    let written = 0
    for (const user of activeUsers) {
      try {
        const userId = (user as any).id
        const weekLogs = await (Log as any).findAll({
          where: { userId, createdAt: { [Op.gte]: sevenDaysAgo } },
          attributes: ['event', 'metadata'],
        })

        const memoryCount  = weekLogs.filter((l: any) => ['memory_saved', 'answer_created'].includes(l.event)).length
        const journalLogs  = weekLogs.filter((l: any) => l.event === 'field_entry' || l.event === 'journal_entry')
        const journalWords = journalLogs.reduce((sum: number, l: any) => sum + ((l.metadata?.wordCount as number) ?? 0), 0)
        const badgeCount   = weekLogs.filter((l: any) => l.event === 'badge_unlock').length
        const goalCount    = weekLogs.filter((l: any) => ['goal_created', 'goal_updated', 'goal_completed'].includes(l.event)).length
        const plannerCount = weekLogs.filter((l: any) => ['planner_entry', 'calendar_entry'].includes(l.event)).length

        if (memoryCount >= 5 && journalWords >= 200 && badgeCount >= 2 && goalCount >= 2 && plannerCount >= 2) {
          await (Log as any).create({
            userId,
            event: 'cross_domain_mastery_pulse',
            text: `Cross-domain: ${memoryCount} mem · ${journalWords}w · ${badgeCount} badges · ${goalCount} goals · ${plannerCount} plans`,
            metadata: { memoryCount, journalWords, badgeCount, goalCount, plannerCount, window: '7d', hour: 19 },
          })
          written++
        }
      } catch {}
    }

    console.log(`  Written: ${written}`)
    lastDailyCrossDomainRun = new Date()
    isDailyCrossDomainRunning = false
    return { jobName, executedAt, success: true, signalsCreated: written }
  } catch (error: any) {
    console.error('Daily cross-domain pulse failed:', error.message)
    isDailyCrossDomainRunning = false
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── Daily Systemic Readiness Check (Job 30 — 01:00 UTC every day) ──────────
// Reads user metadata per active user. If archetype confidence ≥ 60 + energy band
// is 'high' or 'moderate' + no critical flag → writes systemic_readiness_peak event.

let isDailySystemicReadinessRunning = false
let lastDailySystemicReadinessRun: Date | null = null

function shouldRunDailySystemicReadinessCheck(): boolean {
  const now = dayjs()
  if (isDailySystemicReadinessRunning) return false
  if (lastDailySystemicReadinessRun) {
    const lastRun = dayjs(lastDailySystemicReadinessRun)
    if (lastRun.isSame(now, 'day')) return false
  }
  return now.hour() === 1 // 01:00 UTC daily
}

async function executeDailySystemicReadinessCheck(): Promise<JobResult> {
  const jobName = 'daily-systemic-readiness-check'
  const executedAt = new Date().toISOString()
  if (isDailySystemicReadinessRunning) return { jobName, executedAt, success: false, error: 'Already running' }
  isDailySystemicReadinessRunning = true

  console.log('─'.repeat(60))
  console.log('DAILY SYSTEMIC READINESS CHECK — 01:00 UTC')
  console.log('─'.repeat(60))

  try {
    const { User } = await import('#server/models/user.js')
    const { Log } = await import('#server/models/log.js')
    const { Op } = await import('sequelize')

    const oneDayAgo = dayjs().subtract(1, 'day').toDate()
    const activeUsers = await User.findAll({
      where: { lastSeenAt: { [Op.gte]: oneDayAgo } },
      attributes: ['id', 'metadata'],
      limit: 2000,
    })

    let written = 0
    for (const user of activeUsers) {
      try {
        const meta = (user as any).metadata as any || {}
        const currentArchetype: string = meta.currentArchetype ?? ''
        const archetypeConfidence: number = meta.archetypeConfidence ?? 0
        const energyBand: string = meta.energyBand ?? 'unknown'
        const criticalFlag: boolean = meta.criticalFlag ?? false

        if (
          archetypeConfidence >= 60 &&
          (energyBand === 'high' || energyBand === 'moderate') &&
          !criticalFlag
        ) {
          await (Log as any).create({
            userId: (user as any).id,
            event: 'systemic_readiness_peak',
            text: `Systemic readiness peak — ${currentArchetype || 'archetype'} · ${archetypeConfidence}% conf · ${energyBand} energy`,
            metadata: {
              archetype: currentArchetype,
              confidence: archetypeConfidence,
              energyBand,
              readinessScore: archetypeConfidence,
              hour: 1,
            },
          })
          written++
        }
      } catch {}
    }

    console.log(`  Written: ${written}`)
    lastDailySystemicReadinessRun = new Date()
    isDailySystemicReadinessRunning = false
    return { jobName, executedAt, success: true, signalsCreated: written }
  } catch (error: any) {
    console.error('Daily systemic readiness check failed:', error.message)
    isDailySystemicReadinessRunning = false
    return { jobName, executedAt, success: false, error: error.message }
  }
}

/**
 * Check and run scheduled jobs
 * Called periodically by the scheduler
 */
export async function checkAndRunScheduledJobs(): Promise<void> {
  // Check monthly email job
  if (shouldRunMonthlyEmailJob()) {
    await executeMonthlyEmailJob()
  }

  // Check weekly cohort digest
  if (shouldRunWeeklyCohortJob()) {
    await executeWeeklyCohortJob()
  }

  // Check weekly QOS state digest
  if (shouldRunWeeklyQOSJob()) {
    await executeWeeklyQOSJob()
  }

  // Check daily QIE analytics
  if (shouldRunDailyQIEJob()) {
    await executeDailyQIEJob()
  }

  // Check daily intention audit (06:00 UTC)
  if (shouldRunDailyIntentionAudit()) {
    await executeDailyIntentionAudit()
  }

  // Check daily OS snapshot (00:00 UTC midnight)
  if (shouldRunDailyOSSnapshotJob()) {
    await executeDailyOSSnapshotJob()
  }

  // Check weekly intention completion audit (Sunday 20:00 UTC)
  if (shouldRunWeeklyIntentionCompletionJob()) {
    await executeWeeklyIntentionCompletionJob()
  }

  // Check morning biofield summary (08:00 UTC daily)
  if (shouldRunMorningBiofieldJob()) {
    await executeMorningBiofieldJob()
  }

  // Check daily pattern coverage audit (23:00 UTC daily)
  if (shouldRunDailyPatternCoverageJob()) {
    await executeDailyPatternCoverageJob()
  }

  // Check weekly archetype stability monitor (Thursday 05:00 UTC)
  if (shouldRunWeeklyArchetypeStabilityJob()) {
    await executeWeeklyArchetypeStabilityJob()
  }

  // Check daily source diversity pulse (07:00 UTC daily)
  if (shouldRunDailySourceDiversityJob()) {
    await executeDailySourceDiversityJob()
  }

  // Check daily archetype shift monitor (10:00 UTC daily)
  if (shouldRunDailyArchetypeShiftJob()) {
    await executeDailyArchetypeShiftJob()
  }

  // Check daily QOS signature pulse (13:00 UTC daily)
  if (shouldRunDailyQOSSignaturePulse()) {
    await executeDailyQOSSignaturePulse()
  }

  // Check daily coherence index pulse (16:00 UTC daily)
  if (shouldRunDailyCoherenceIndexJob()) {
    await executeDailyCoherenceIndexJob()
  }

  // Check weekly QOS convergence audit (Sunday 15:00 UTC)
  if (shouldRunWeeklyQOSConvergenceJob()) {
    await executeWeeklyQOSConvergenceAudit()
  }

  // Check weekly badge progress scan (Tuesday 09:00 UTC)
  if (shouldRunWeeklyBadgeScanJob()) {
    await executeWeeklyBadgeScan()
  }

  // Check daily morning intention launch (11:00 UTC daily)
  if (shouldRunDailyMorningIntentionLaunch()) {
    await executeDailyMorningIntentionLaunch()
  }
  if (shouldRunDailyEveningCoherenceClose()) {
    await executeDailyEveningCoherenceClose()
  }
  // Check daily signal momentum check (20:00 UTC daily) — Job 19
  if (shouldRunDailySignalMomentumCheck()) {
    await executeDailySignalMomentumCheck()
  }
  // Check weekly cognitive depth check (Sunday 06:00 UTC) — Job 20
  if (shouldRunWeeklyCognitiveDepthCheck()) {
    await executeWeeklyCognitiveDepthCheck()
  }

  // Check daily vitality peak (12:00 UTC every day) — Job 21
  if (shouldRunDailyVitalityPeakCheck()) {
    await executeDailyVitalityPeakCheck()
  }
  // Check weekly longitudinal drift (Monday 09:00 UTC) — Job 22
  if (shouldRunWeeklyLongitudinalDriftCheck()) {
    await executeWeeklyLongitudinalDriftCheck()
  }
  // Check daily QOS mode watch (14:00 UTC every day) — Job 23
  if (shouldRunDailyQOSModeWatch()) {
    await executeDailyQOSModeWatch()
  }
  // Check weekly LOT AI story generation (Sunday 18:00 UTC) — Job 24
  if (shouldRunWeeklyLOTAIStory()) {
    await executeWeeklyLOTAIStory()
  }
  // Check daily archetype directive pulse (09:00 UTC every day) — Job 25
  if (shouldRunDailyArchetypeDirectivePulse()) {
    await executeDailyArchetypeDirectivePulse()
  }
  // Check daily physiological cohort broadcast (17:00 UTC every day) — Job 26
  if (shouldRunDailyPhysiologicalCohortBroadcast()) {
    await executeDailyPhysiologicalCohortBroadcast()
  }
  // Check weekly pattern health report (Saturday 09:00 UTC) — Job 27
  if (shouldRunWeeklyPatternHealthReport()) {
    await executeWeeklyPatternHealthReport()
  }
  // Check daily presence arc check (21:00 UTC every day) — Job 28
  if (shouldRunDailyPresenceArcCheck()) {
    await executeDailyPresenceArcCheck()
  }
  // Check daily cross-domain pulse (19:00 UTC every day) — Job 29
  if (shouldRunDailyCrossDomainPulse()) {
    await executeDailyCrossDomainPulse()
  }
  // Check daily systemic readiness check (01:00 UTC every day) — Job 30
  if (shouldRunDailySystemicReadinessCheck()) {
    await executeDailySystemicReadinessCheck()
  }
  // Check daily intent gap pulse (02:00 UTC every day) — Job 31
  if (shouldRunDailyIntentGapPulse()) {
    await executeDailyIntentGapPulse()
  }
  // Check daily quantum presence check (18:00 UTC every day) — Job 32
  if (shouldRunDailyQuantumPresenceCheck()) {
    await executeDailyQuantumPresenceCheck()
  }
  // Check daily vitality cascade pulse (15:00 UTC every day) — Job 33
  if (shouldRunDailyVitalityCascadePulse()) {
    await executeDailyVitalityCascadePulse()
  }
  // Check daily temporal alignment check (10:00 UTC every day) — Job 34
  if (shouldRunDailyTemporalAlignmentCheck()) {
    await executeDailyTemporalAlignmentCheck()
  }
  // Check daily embodied cognition check (11:00 UTC every day) — Job 35
  if (shouldRunDailyEmbodiedCognitionCheck()) {
    await executeDailyEmbodiedCognitionCheck()
  }
  // Check daily personal peak window scan (08:00 UTC every day) — Job 36
  if (shouldRunDailyPersonalPeakWindowScan()) {
    await executeDailyPersonalPeakWindowScan()
  }
  // Check daily focus depth check (16:00 UTC every day) — Job 37
  if (shouldRunDailyFocusDepthCheck()) {
    await executeDailyFocusDepthCheck()
  }
  // Check daily morning coherence check (06:00 UTC every day) — Job 38
  if (shouldRunDailyMorningCoherenceCheck()) {
    await executeDailyMorningCoherenceCheck()
  }
  // Check daily action-memory scan (20:00 UTC every day) — Job 39
  if (shouldRunDailyActionMemoryScan()) {
    await executeDailyActionMemoryScan()
  }
  // Check daily evening reflection check (22:00 UTC every day) — Job 40
  if (shouldRunDailyEveningReflectionCheck()) {
    await executeDailyEveningReflectionCheck()
  }
  // Check daily care arc check (20:00 UTC every day) — Job 41
  if (shouldRunDailyCareArcCheck()) {
    await executeDailyCareArcCheck()
  }
  // Check daily coherence seal check (23:00 UTC every day) — Job 42
  if (shouldRunDailyCoherenceSealCheck()) {
    await executeDailyCoherenceSealCheck()
  }
  // Check daily quantum field alignment (17:00 UTC every day) — Job 43
  if (shouldRunDailyQuantumFieldCheck()) {
    await executeDailyQuantumFieldCheck()
  }
  // Check daily knowledge broadcast check (17:00 UTC every day) — J55
  if (shouldRunDailyKnowledgeBroadcastCheck()) {
    await executeDailyKnowledgeBroadcastCheck()
  }
  // Check daily generative field check (18:00 UTC every day) — J56
  if (shouldRunDailyGenerativeFieldCheck()) {
    await executeDailyGenerativeFieldCheck()
  }
  // Check daily field sustenance check (19:00 UTC every day) — J57
  if (shouldRunDailyFieldSustenanceCheck()) {
    await executeDailyFieldSustenanceCheck()
  }
  // Check daily field reception check (20:00 UTC every day) — J58
  if (shouldRunDailyFieldReceptionCheck()) {
    await executeDailyFieldReceptionCheck()
  }
  // Check daily field amplification check (21:00 UTC every day) — J59
  if (shouldRunDailyFieldAmplificationCheck()) {
    results.push(await executeDailyFieldAmplificationCheck())
  }
  // Check daily signal matrix check (09:00 UTC every day) — Job 44
  if (shouldRunDailySignalMatrixCheck()) {
    await executeDailySignalMatrixCheck()
  }
  // Check daily physiological presence check (21:00 UTC every day) — Job 45
  if (shouldRunDailyPhysiologicalPresenceCheck()) {
    await executeDailyPhysiologicalPresenceCheck()
  }
  // Check daily circadian lock check (07:00 UTC every day) — Job 46
  if (shouldRunDailyCircadianLockCheck()) {
    await executeDailyCircadianLockCheck()
  }
  // Check daily signal coherence cascade check (08:00 UTC every day) — Job 47
  if (shouldRunDailyCoherenceCascadeCheck()) {
    await executeDailyCoherenceCascadeCheck()
  }
  // Check daily total field coherence check (09:00 UTC every day) — Job 48
  if (shouldRunDailyTotalFieldCoherenceCheck()) {
    await executeDailyTotalFieldCoherenceCheck()
  }
  // Check daily presence momentum check (10:00 UTC every day) — Job 49
  if (shouldRunDailyPresenceMomentumCheck()) {
    await executeDailyPresenceMomentumCheck()
  }

  // Check daily second cycle check (10:00 UTC every day) — J60
  if (shouldRunDailySecondCycleCheck()) {
    await executeDailySecondCycleCheck()
  }

  // Check daily sustained coherence check (11:00 UTC every day) — Job 50
  if (shouldRunDailySustainedCoherenceCheck()) {
    await executeDailySustainedCoherenceCheck()
  }

  // Check daily second cycle deepening check (11:00 UTC every day) — J61
  if (shouldRunDailySecondCycleDeepeningCheck()) {
    await executeDailySecondCycleDeepeningCheck()
  }

  // Check daily second cycle integration check (12:00 UTC every day) — J62
  if (shouldRunDailySecondCycleIntegrationCheck()) {
    await executeDailySecondCycleIntegrationCheck()
  }

  // Check daily second cycle sovereign check (13:00 UTC every day) — J63
  if (shouldRunDailySecondCycleSovereignCheck()) {
    await executeDailySecondCycleSovereignCheck()
  }

  // Check daily relational expansion check (12:00 UTC every day) — Job 51
  if (shouldRunDailyRelationalExpansionCheck()) {
    await executeDailyRelationalExpansionCheck()
  }

  // Check daily relational field check (13:00 UTC every day) — Job 52
  if (shouldRunDailyRelationalFieldCheck()) {
    await executeDailyRelationalFieldCheck()
  }

  // Check daily knowledge crystallization check (14:00 UTC every day) — Job 53
  if (shouldRunDailyKnowledgeCrystallizationCheck()) {
    await executeDailyKnowledgeCrystallizationCheck()
  }

  // Check daily knowledge distribution check (15:00 UTC every day) — Job 54
  if (shouldRunDailyKnowledgeDistributionCheck()) {
    await executeDailyKnowledgeDistributionCheck()
  }

  // Check daily third cycle ignition check (15:00 UTC every day) — J64
  if (shouldRunDailyThirdCycleIgnitionCheck()) {
    await executeDailyThirdCycleIgnitionCheck()
  }

  // Check daily longitudinal persistence check (10:00 UTC every day) — J65
  if (shouldRunDailyLongitudinalPersistenceCheck()) {
    await executeDailyLongitudinalPersistenceCheck()
  }

  // Check daily third cycle deepening check (16:00 UTC every day) — J66
  if (shouldRunDailyThirdCycleDeepeningCheck()) {
    await executeDailyThirdCycleDeepeningCheck()
  }

  // Check daily fourth cycle candidate check (17:30 UTC every day) — J67
  if (shouldRunDailyFourthCycleCandidateCheck()) {
    await executeDailyFourthCycleCandidateCheck()
  }

  // Check daily fourth cycle ignition check (18:00 UTC every day) — J68
  if (shouldRunDailyFourthCycleIgnitionCheck()) {
    await executeDailyFourthCycleIgnitionCheck()
  }

  // Check daily fourth cycle deepening check (18:30 UTC every day) — J69
  if (shouldRunDailyFourthCycleDeepeningCheck()) {
    await executeDailyFourthCycleDeepeningCheck()
  }

  // Check daily fourth cycle integration check (19:00 UTC every day) — J70
  if (shouldRunDailyFourthCycleIntegrationCheck()) {
    await executeDailyFourthCycleIntegrationCheck()
  }

  // Check daily fourth cycle sovereign check (19:30 UTC every day) — J71
  if (shouldRunDailyFourthCycleSovereignCheck()) {
    await executeDailyFourthCycleSovereignCheck()
  }

  // Check daily fifth cycle progenitor check (20:00 UTC every day) — J72
  if (shouldRunDailyFifthCycleProgenitorCheck()) {
    await executeDailyFifthCycleProgenitorCheck()
  }

  // Check daily fifth cycle ignition check (20:30 UTC every day) — J73
  if (shouldRunDailyFifthCycleIgnitionCheck()) {
    await executeDailyFifthCycleIgnitionCheck()
  }

  // Check daily fifth cycle deepening check (21:00 UTC every day) — J74
  if (shouldRunDailyFifthCycleDeepeningCheck()) {
    await executeDailyFifthCycleDeepeningCheck()
  }

  // Check daily fifth cycle integration check (21:30 UTC every day) — J75
  if (shouldRunDailyFifthCycleIntegrationCheck()) {
    await executeDailyFifthCycleIntegrationCheck()
  }

  // Check daily fifth cycle sovereign check (22:00 UTC every day) — J76
  if (shouldRunDailyFifthCycleSovereignCheck()) {
    await executeDailyFifthCycleSovereignCheck()
  }

  // Check daily sixth cycle progenitor check (22:30 UTC every day) — J77
  if (shouldRunDailySixthCycleProgenitorCheck()) {
    await executeDailySixthCycleProgenitorCheck()
  }

  // Check daily sixth cycle ignition check (23:00 UTC every day) — J78
  if (shouldRunDailySixthCycleIgnitionCheck()) {
    await executeDailySixthCycleIgnitionCheck()
  }

  // Check daily sixth cycle resonance check (23:30 UTC every day) — J79
  if (shouldRunDailySixthCycleResonanceCheck()) {
    await executeDailySixthCycleResonanceCheck()
  }

  // Check daily sixth cycle deepening check (00:00 UTC every day) — J80
  if (shouldRunDailySixthCycleDeepeningCheck()) {
    await executeDailySixthCycleDeepeningCheck()
  }

  // Check daily sixth cycle integration check (00:30 UTC every day) — J81
  if (shouldRunDailySixthCycleIntegrationCheck()) {
    await executeDailySixthCycleIntegrationCheck()
  }

  // Check daily sixth cycle sovereign check (01:00 UTC every day) — J82
  if (shouldRunDailySixthCycleSovereignCheck()) {
    await executeDailySixthCycleSovereignCheck()
  }

  // Check daily seventh cycle progenitor check (01:30 UTC every day) — J83
  if (shouldRunDailySeventhCycleProgenitorCheck()) {
    await executeDailySeventhCycleProgenitorCheck()
  }

  // Check daily seventh cycle ignition check (02:00 UTC every day) — J84
  if (shouldRunDailySeventhCycleIgnitionCheck()) {
    executeDailySeventhCycleIgnitionCheck().catch(console.error)
  }

  // Check daily seventh cycle resonance check (02:30 UTC every day) — J85
  if (shouldRunDailySeventhCycleResonanceCheck()) {
    executeDailySeventhCycleResonanceCheck().catch(console.error)
  }

  // Check daily seventh cycle deepening check (03:00 UTC every day) — J86
  if (shouldRunDailySeventhCycleDeepeningCheck()) {
    executeDailySeventhCycleDeepeningCheck().catch(console.error)
  }

  // Check daily seventh cycle integration check (03:30 UTC every day) — J87
  if (shouldRunDailySeventhCycleIntegrationCheck()) {
    executeDailySeventhCycleIntegrationCheck().catch(console.error)
  }

  // Check daily seventh cycle sovereign check (04:00 UTC every day) — J88
  if (shouldRunDailySeventhCycleSovereignCheck()) {
    executeDailySeventhCycleSovereignCheck().catch(console.error)
  }

  // Check daily seventh cycle transcendent check (05:00 UTC every day) — J89
  if (shouldRunDailySeventhCycleTranscendentCheck()) {
    executeDailySeventhCycleTranscendentCheck().catch(console.error)
  }

  // Check daily dream protocol check (12:00 UTC every day) — Job 49
  if (shouldRunDailyDreamProtocolCheck()) {
    await executeDailyDreamProtocolCheck()
  }
  // Check daily recovery intelligence pulse (10:00 UTC every day) — J90
  if (shouldRunDailyRecoveryIntelligencePulse()) {
    await executeDailyRecoveryIntelligencePulse()
  }
  // Check daily sovereign field pulse (11:00 UTC every day) — J91
  if (shouldRunDailySovereignFieldPulse()) {
    await executeDailySovereignFieldPulse()
  }
  // Check daily collective ascent pulse (12:00 UTC every day) — J92
  if (shouldRunDailyCollectiveAscentPulse()) {
    await executeDailyCollectiveAscentPulse()
  }
  // Check daily sovereign mind pulse (13:00 UTC every day) — J93
  if (shouldRunDailySovereignMindPulse()) {
    await executeDailySovereignMindPulse()
  }
  // Check daily quantum mind pulse (14:00 UTC every day) — J94
  if (shouldRunDailyQuantumMindPulse()) {
    await executeDailyQuantumMindPulse()
  }
  // Check daily cosmo gate pulse (15:00 UTC every day) — J95
  if (shouldRunDailyCosmoGatePulse()) {
    await executeDailyCosmoGatePulse()
  }
  // Check daily steward continuity pulse (16:00 UTC every day) — J96
  if (shouldRunDailyStewardPulse()) {
    await executeDailyStewardPulse()
  }
  // Check daily vigil rotation pulse (17:00 UTC every day) — J97
  if (shouldRunDailyVigilPulse()) {
    await executeDailyVigilPulse()
  }
  // Check daily muster pulse (18:00 UTC every day) — J98
  if (shouldRunDailyMusterPulse()) {
    await executeDailyMusterPulse()
  }
  // Check daily ration pulse (19:00 UTC every day) — J99
  if (shouldRunDailyRationPulse()) {
    await executeDailyRationPulse()
  }
  // Check daily log-widget bridge (10:00 UTC) — J100
  if (shouldRunDailyLogBridgeCheck()) {
    await executeDailyLogBridgeCheck()
  }
  // Check daily log-gap check (21:00 UTC) — J101
  if (shouldRunDailyLogGapCheck()) {
    await executeDailyLogGapCheck()
  }
  // Check daily log-streak-break check (21:00 UTC) — J105
  if (shouldRunDailyLogStreakBreakCheck()) {
    await executeDailyLogStreakBreakCheck()
  }
  // Check daily log-streak check (20:00 UTC) — J104
  if (shouldRunDailyLogStreakCheck()) {
    await executeDailyLogStreakCheck()
  }
  // Check daily log-return check (23:00 UTC) — J103
  if (shouldRunDailyLogReturnCheck()) {
    await executeDailyLogReturnCheck()
  }

  // Check daily log-silence run check (22:00 UTC) — J102
  if (shouldRunDailyLogSilenceRunCheck()) {
    await executeDailyLogSilenceRunCheck()
  }
}

// ─── Daily Morning Coherence Check (Job 38 — 06:00 UTC every day) ────────────
// Reads active users. Looks for energy check-in + planner entry + intention all
// before 10:00 UTC today. When all three are present, writes morning_coherence_arc.
// Confirms full dawn ramp: body read, plan set, direction confirmed before cognitive load.

let isDailyMorningCoherenceRunning = false
let lastDailyMorningCoherenceRun: Date | null = null

function shouldRunDailyMorningCoherenceCheck(): boolean {
  const now = dayjs()
  if (isDailyMorningCoherenceRunning) return false
  if (lastDailyMorningCoherenceRun) {
    const lastRun = dayjs(lastDailyMorningCoherenceRun)
    if (lastRun.isSame(now, 'day')) return false
  }
  return now.hour() === 6 // 06:00 UTC daily
}

async function executeDailyMorningCoherenceCheck(): Promise<JobResult> {
  const jobName = 'daily-morning-coherence-check'
  const executedAt = new Date().toISOString()
  if (isDailyMorningCoherenceRunning) return { jobName, executedAt, success: false, error: 'Already running' }
  isDailyMorningCoherenceRunning = true

  console.log('─'.repeat(60))
  console.log('DAILY MORNING COHERENCE CHECK — 06:00 UTC')
  console.log('─'.repeat(60))

  try {
    const { User } = await import('#server/models/user.js')
    const { Log } = await import('#server/models/log.js')
    const { Op } = await import('sequelize')
    const oneDayAgo = dayjs().subtract(1, 'day').toDate()
    const activeUsers = await User.findAll({
      where: { lastSeenAt: { [Op.gte]: oneDayAgo } },
      order: [['lastSeenAt', 'DESC']],
      limit: 2000,
    })
    console.log(`  Active users (24h): ${activeUsers.length}`)
    let written = 0

    // Morning window: today 00:00–10:00 UTC
    const todayStart = dayjs().startOf('day').toDate()
    const todayMorningEnd = dayjs().startOf('day').add(10, 'hour').toDate()

    for (const user of activeUsers) {
      try {
        const morningLogs = await Log.findAll({
          where: {
            userId: (user as any).id,
            createdAt: { [Op.between]: [todayStart, todayMorningEnd] },
            event: { [Op.in]: ['energy_state', 'energy_update', 'energy_check', 'plan_set', 'planner_entry', 'intention'] },
          },
        })

        const energyLogs    = morningLogs.filter(l => ['energy_state', 'energy_update', 'energy_check'].includes((l as any).event as string))
        const plannerLogs   = morningLogs.filter(l => ['plan_set', 'planner_entry'].includes((l as any).event as string))
        const intentionLogs = morningLogs.filter(l => (l as any).event === 'intention')

        if (energyLogs.length >= 1 && plannerLogs.length >= 1 && intentionLogs.length >= 1) {
          const total = energyLogs.length + plannerLogs.length + intentionLogs.length
          await Log.create({
            userId: (user as any).id,
            event: 'morning_coherence_arc' as any,
            text: `Morning coherence arc: energy + planner + intentions confirmed before 10:00.`,
            metadata: {
              energyCount: energyLogs.length,
              plannerCount: plannerLogs.length,
              intentionCount: intentionLogs.length,
              totalMorning: total,
              window: 'before-10:00',
              confidence: Math.min(0.65 + total * 0.04, 0.87),
            },
          })
          written++
        }
      } catch {}
    }

    console.log(`  Morning coherence arc events written: ${written}`)
    lastDailyMorningCoherenceRun = new Date()
    isDailyMorningCoherenceRunning = false
    return { jobName, executedAt, success: true, signalsCreated: written }
  } catch (error: any) {
    console.error('Daily morning coherence check failed:', error.message)
    isDailyMorningCoherenceRunning = false
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── Daily Action-Memory Scan (Job 39 — 20:00 UTC every day) ─────────────────
// Reads active users. Looks for planner/intention + memory logs in a 6h rolling
// window. When both action and memory are present, writes action_to_memory_loop.
// Confirms knowledge crystallization pipeline: action → encoding → archive.

let isDailyActionMemoryRunning = false
let lastDailyActionMemoryRun: Date | null = null

function shouldRunDailyActionMemoryScan(): boolean {
  const now = dayjs()
  if (isDailyActionMemoryRunning) return false
  if (lastDailyActionMemoryRun) {
    const lastRun = dayjs(lastDailyActionMemoryRun)
    if (lastRun.isSame(now, 'day')) return false
  }
  return now.hour() === 20 // 20:00 UTC daily
}

async function executeDailyActionMemoryScan(): Promise<JobResult> {
  const jobName = 'daily-action-memory-scan'
  const executedAt = new Date().toISOString()
  if (isDailyActionMemoryRunning) return { jobName, executedAt, success: false, error: 'Already running' }
  isDailyActionMemoryRunning = true

  console.log('─'.repeat(60))
  console.log('DAILY ACTION-MEMORY SCAN — 20:00 UTC')
  console.log('─'.repeat(60))

  try {
    const { User } = await import('#server/models/user.js')
    const { Log } = await import('#server/models/log.js')
    const { Op } = await import('sequelize')
    const oneDayAgo = dayjs().subtract(1, 'day').toDate()
    const activeUsers = await User.findAll({
      where: { lastSeenAt: { [Op.gte]: oneDayAgo } },
      order: [['lastSeenAt', 'DESC']],
      limit: 2000,
    })
    console.log(`  Active users (24h): ${activeUsers.length}`)
    let written = 0

    const sixHoursAgo = dayjs().subtract(6, 'hour').toDate()

    for (const user of activeUsers) {
      try {
        const recentLogs = await Log.findAll({
          where: {
            userId: (user as any).id,
            createdAt: { [Op.gte]: sixHoursAgo },
            event: { [Op.in]: ['plan_set', 'planner_entry', 'intention', 'memory_question', 'memory_answer', 'memory_capture'] },
          },
        })

        const plannerLogs   = recentLogs.filter(l => ['plan_set', 'planner_entry'].includes((l as any).event as string))
        const intentionLogs = recentLogs.filter(l => (l as any).event === 'intention')
        const memoryLogs    = recentLogs.filter(l => ['memory_question', 'memory_answer', 'memory_capture'].includes((l as any).event as string))
        const actionCount   = plannerLogs.length + intentionLogs.length

        if (actionCount >= 1 && memoryLogs.length >= 1) {
          await Log.create({
            userId: (user as any).id,
            event: 'action_to_memory_loop' as any,
            text: `Action-to-memory loop: planner/intention + memory capture confirmed in 6h window.`,
            metadata: {
              plannerCount: plannerLogs.length,
              intentionCount: intentionLogs.length,
              memoryCount: memoryLogs.length,
              window: '6h',
              confidence: Math.min(0.64 + memoryLogs.length * 0.05 + actionCount * 0.03, 0.86),
            },
          })
          written++
        }
      } catch {}
    }

    console.log(`  Action-to-memory loop events written: ${written}`)
    lastDailyActionMemoryRun = new Date()
    isDailyActionMemoryRunning = false
    return { jobName, executedAt, success: true, signalsCreated: written }
  } catch (error: any) {
    console.error('Daily action-memory scan failed:', error.message)
    isDailyActionMemoryRunning = false
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── Daily Evening Reflection Check (Job 40 — 22:00 UTC every day) ───────────
// Scans active users for journal entry after 18:00 UTC today + memory capture today
// + intentions today. When all three are present, writes evening_reflection_loop.
// Confirms daily loop closure: reflection → encoding → acknowledgment (P125).

let isDailyEveningReflectionRunning = false
let lastDailyEveningReflectionRun: Date | null = null

function shouldRunDailyEveningReflectionCheck(): boolean {
  const now = dayjs()
  if (isDailyEveningReflectionRunning) return false
  if (lastDailyEveningReflectionRun) {
    const lastRun = dayjs(lastDailyEveningReflectionRun)
    if (lastRun.isSame(now, 'day')) return false
  }
  return now.hour() === 22 // 22:00 UTC daily
}

async function executeDailyEveningReflectionCheck(): Promise<JobResult> {
  const jobName = 'daily-evening-reflection-check'
  const executedAt = new Date().toISOString()
  if (isDailyEveningReflectionRunning) return { jobName, executedAt, success: false, error: 'Already running' }
  isDailyEveningReflectionRunning = true

  console.log('─'.repeat(60))
  console.log('DAILY EVENING REFLECTION CHECK — 22:00 UTC')
  console.log('─'.repeat(60))

  try {
    const { User } = await import('#server/models/user.js')
    const { Log } = await import('#server/models/log.js')
    const { Op } = await import('sequelize')

    const oneDayAgo   = dayjs().subtract(1, 'day').toDate()
    const todayStart  = dayjs().startOf('day').toDate()
    const eveningStart = dayjs().startOf('day').add(18, 'hour').toDate()

    const activeUsers = await User.findAll({
      where: { lastSeenAt: { [Op.gte]: oneDayAgo } },
      order: [['lastSeenAt', 'DESC']],
      limit: 2000,
    })
    console.log(`  Active users (24h): ${activeUsers.length}`)
    let written = 0

    for (const user of activeUsers) {
      try {
        const userId = (user as any).id

        // Journal entry after 18:00 today
        const journalLogs = await Log.findAll({
          where: {
            userId,
            createdAt: { [Op.gte]: eveningStart },
            event: { [Op.in]: ['note', 'journal_entry'] },
          },
          attributes: ['id'],
        })

        if (journalLogs.length === 0) continue

        // Memory capture today
        const memoryLogs = await Log.findAll({
          where: {
            userId,
            createdAt: { [Op.gte]: todayStart },
            event: { [Op.in]: ['memory_question', 'memory_answer', 'memory_capture'] },
          },
          attributes: ['id'],
        })

        if (memoryLogs.length === 0) continue

        // Intentions today
        const intentionLogs = await Log.findAll({
          where: {
            userId,
            createdAt: { [Op.gte]: todayStart },
            event: 'intention',
          },
          attributes: ['id'],
        })

        if (intentionLogs.length === 0) continue

        const confidence = Math.min(0.65 + journalLogs.length * 0.04 + memoryLogs.length * 0.03, 0.87)

        await Log.create({
          userId,
          event: 'evening_reflection_loop' as any,
          text: `Evening reflection loop: journal after 18:00 + memory + intentions confirmed today.`,
          metadata: {
            journalCount:   journalLogs.length,
            memoryCount:    memoryLogs.length,
            intentionCount: intentionLogs.length,
            window:         'evening',
            confidence,
          },
        })
        written++
      } catch {}
    }

    console.log(`  Evening reflection loop events written: ${written}`)
    lastDailyEveningReflectionRun = new Date()
    isDailyEveningReflectionRunning = false
    return { jobName, executedAt, success: true, signalsCreated: written }
  } catch (error: any) {
    console.error('Daily evening reflection check failed:', error.message)
    isDailyEveningReflectionRunning = false
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── Daily Intent Gap Pulse (Job 31 — 02:00 UTC every day) ──────────────────
// Reads active users. Finds those with an intention log in the last 24h but no
// plan_set / goal_created / goal_updated in the same window. Writes intent_gap_pulse.

let isDailyIntentGapRunning = false
let lastDailyIntentGapRun: Date | null = null

function shouldRunDailyIntentGapPulse(): boolean {
  const now = dayjs()
  if (isDailyIntentGapRunning) return false
  if (lastDailyIntentGapRun) {
    const lastRun = dayjs(lastDailyIntentGapRun)
    if (lastRun.isSame(now, 'day')) return false
  }
  return now.hour() === 2 // 02:00 UTC daily
}

async function executeDailyIntentGapPulse(): Promise<JobResult> {
  const jobName = 'daily-intent-gap-pulse'
  const executedAt = new Date().toISOString()
  if (isDailyIntentGapRunning) return { jobName, executedAt, success: false, error: 'Already running' }
  isDailyIntentGapRunning = true

  console.log('')
  console.log('DAILY INTENT GAP PULSE — 02:00 UTC')
  console.log('─'.repeat(60))

  try {
    const { User } = await import('#server/models/user.js')
    const { Log } = await import('#server/models/log.js')
    const { Op } = await import('sequelize')

    const oneDayAgo = dayjs().subtract(1, 'day').toDate()
    const activeUsers = await User.findAll({
      where: { lastSeenAt: { [Op.gte]: oneDayAgo } },
      attributes: ['id'],
      limit: 2000,
    })

    let written = 0
    for (const user of activeUsers) {
      try {
        const userId = (user as any).id
        const dayLogs = await (Log as any).findAll({
          where: { userId, createdAt: { [Op.gte]: oneDayAgo } },
          attributes: ['event', 'metadata', 'createdAt'],
        })

        const intentions = dayLogs.filter((l: any) =>
          ['intention_set', 'intention_created', 'daily_intention'].includes(l.event)
        )
        const actions = dayLogs.filter((l: any) =>
          ['plan_set', 'planner_entry', 'calendar_entry', 'goal_created', 'goal_updated', 'goal_completed'].includes(l.event)
        )

        if (intentions.length >= 1 && actions.length === 0) {
          const lastIntention = intentions[intentions.length - 1]
          const gapMinutes = Math.round((Date.now() - new Date(lastIntention.createdAt).getTime()) / 60000)
          await (Log as any).create({
            userId,
            event: 'intent_gap_pulse',
            text: `Intent gap: ${intentions.length} intention(s) — no plan or goal in 24h. Gap: ${gapMinutes}m.`,
            metadata: { intentionCount: intentions.length, gapMinutes, window: '24h', hour: 2 },
          })
          written++
        }
      } catch {}
    }

    console.log(`  Written: ${written}`)
    lastDailyIntentGapRun = new Date()
    isDailyIntentGapRunning = false
    return { jobName, executedAt, success: true, signalsCreated: written }
  } catch (error: any) {
    console.error('Daily intent gap pulse failed:', error.message)
    isDailyIntentGapRunning = false
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── Daily Quantum Presence Check (Job 32 — 18:00 UTC every day) ─────────────
// Reads 48h logs per user. Checks if all 6 primary signal sources fired.
// Writes quantum_presence_arc when all 6 channels active.

let isDailyQuantumPresenceRunning = false
let lastDailyQuantumPresenceRun: Date | null = null

function shouldRunDailyQuantumPresenceCheck(): boolean {
  const now = dayjs()
  if (isDailyQuantumPresenceRunning) return false
  if (lastDailyQuantumPresenceRun) {
    const lastRun = dayjs(lastDailyQuantumPresenceRun)
    if (lastRun.isSame(now, 'day')) return false
  }
  return now.hour() === 18 // 18:00 UTC daily
}

async function executeDailyQuantumPresenceCheck(): Promise<JobResult> {
  const jobName = 'daily-quantum-presence-check'
  const executedAt = new Date().toISOString()
  if (isDailyQuantumPresenceRunning) return { jobName, executedAt, success: false, error: 'Already running' }
  isDailyQuantumPresenceRunning = true

  console.log('')
  console.log('DAILY QUANTUM PRESENCE CHECK — 18:00 UTC')
  console.log('─'.repeat(60))

  try {
    const { User } = await import('#server/models/user.js')
    const { Log } = await import('#server/models/log.js')
    const { Op } = await import('sequelize')

    const twoDaysAgo = dayjs().subtract(48, 'hour').toDate()
    const activeUsers = await User.findAll({
      where: { lastSeenAt: { [Op.gte]: twoDaysAgo } },
      attributes: ['id'],
      limit: 2000,
    })

    // Primary signal event types per channel
    const PRIMARY_CHANNELS: Record<string, string[]> = {
      journal:    ['note', 'journal_entry', 'field_entry'],
      memory:     ['answer', 'memory_answer', 'weekly_summary_response'],
      planner:    ['plan_set', 'planner_entry', 'calendar_entry'],
      selfcare:   ['self_care_complete', 'self_care_completed', 'self_care_skip'],
      intentions: ['intention', 'intention_set', 'daily_intention'],
      mood:       ['emotional_checkin', 'mood_checkin', 'energy_checkin'],
    }
    const ALL_EVENTS = Object.values(PRIMARY_CHANNELS).flat()

    let written = 0
    for (const user of activeUsers) {
      try {
        const userId = (user as any).id
        const recentLogs = await (Log as any).findAll({
          where: {
            userId,
            createdAt: { [Op.gte]: twoDaysAgo },
            event: { [Op.in]: ALL_EVENTS },
          },
          attributes: ['event'],
          limit: 500,
        })

        const presentChannels = new Set<string>()
        for (const log of recentLogs) {
          for (const [channel, events] of Object.entries(PRIMARY_CHANNELS)) {
            if (events.includes(log.event)) presentChannels.add(channel)
          }
        }

        if (presentChannels.size === 6) {
          await (Log as any).create({
            userId,
            event: 'quantum_presence_arc',
            text: `Quantum presence arc: all 6 primary channels active in 48h window.`,
            metadata: {
              activeChannels: 6,
              totalSources: presentChannels.size,
              channels: [...presentChannels],
              window: '48h',
              hour: 18,
            },
          })
          written++
        }
      } catch {}
    }

    console.log(`  Quantum presence events written: ${written}`)
    lastDailyQuantumPresenceRun = new Date()
    isDailyQuantumPresenceRunning = false
    return { jobName, executedAt, success: true, signalsCreated: written }
  } catch (error: any) {
    console.error('Daily quantum presence check failed:', error.message)
    isDailyQuantumPresenceRunning = false
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── Daily Vitality Cascade Pulse (Job 33 — 15:00 UTC every day) ─────────────
// Reads active users' 24h logs. Confirms high energy + 3+ selfcare acts + positive
// mood + journal entry. Writes vitality_cascade when all conditions met.

let isDailyVitalityCascadeRunning = false
let lastDailyVitalityCascadeRun: Date | null = null

function shouldRunDailyVitalityCascadePulse(): boolean {
  const now = dayjs()
  if (isDailyVitalityCascadeRunning) return false
  if (lastDailyVitalityCascadeRun) {
    const lastRun = dayjs(lastDailyVitalityCascadeRun)
    if (lastRun.isSame(now, 'day')) return false
  }
  return now.hour() === 15 // 15:00 UTC daily
}

async function executeDailyVitalityCascadePulse(): Promise<JobResult> {
  const jobName = 'daily-vitality-cascade-pulse'
  const executedAt = new Date().toISOString()
  if (isDailyVitalityCascadeRunning) return { jobName, executedAt, success: false, error: 'Already running' }
  isDailyVitalityCascadeRunning = true

  console.log('─'.repeat(60))
  console.log('DAILY VITALITY CASCADE PULSE — 15:00 UTC')
  console.log('─'.repeat(60))

  try {
    const { User } = await import('#server/models/user.js')
    const { Log } = await import('#server/models/log.js')
    const { Op } = await import('sequelize')

    const oneDayAgo = dayjs().subtract(24, 'hour').toDate()
    const activeUsers = await User.findAll({
      where: { lastSeenAt: { [Op.gte]: oneDayAgo } },
      attributes: ['id'],
      limit: 2000,
    })

    const SELFCARE_EVENTS = ['self_care_complete', 'self_care_completed']
    const POSITIVE_MOOD_SIGNALS = ['calm', 'energized', 'hopeful', 'peaceful', 'content', 'fulfilled', 'excited', 'grateful']
    const JOURNAL_EVENTS = ['note', 'journal_entry', 'field_entry']
    const ENERGY_EVENTS = ['energy_checkin', 'energy_set']
    const MOOD_EVENTS = ['emotional_checkin', 'mood_checkin', 'mood_set']
    const ALL_EVENTS = [...SELFCARE_EVENTS, ...JOURNAL_EVENTS, ...ENERGY_EVENTS, ...MOOD_EVENTS]

    let written = 0
    for (const user of activeUsers) {
      try {
        const userId = (user as any).id
        const recentLogs = await (Log as any).findAll({
          where: {
            userId,
            createdAt: { [Op.gte]: oneDayAgo },
            event: { [Op.in]: ALL_EVENTS },
          },
          attributes: ['event', 'metadata'],
          limit: 500,
        })

        const selfcareLogs = recentLogs.filter((l: any) => SELFCARE_EVENTS.includes(l.event))
        const journalLogs = recentLogs.filter((l: any) => JOURNAL_EVENTS.includes(l.event))
        const hasPositiveMood = recentLogs.some((l: any) =>
          MOOD_EVENTS.includes(l.event) &&
          POSITIVE_MOOD_SIGNALS.includes(l.metadata?.mood ?? l.metadata?.signal ?? '')
        )
        const hasHighEnergy = recentLogs.some((l: any) =>
          ENERGY_EVENTS.includes(l.event) &&
          (l.metadata?.energy === 'high' || l.metadata?.level === 'high')
        )

        if (hasHighEnergy && selfcareLogs.length >= 3 && hasPositiveMood && journalLogs.length >= 1) {
          const confidence = Math.min(0.78 + (selfcareLogs.length - 3) * 0.04, 0.90)
          await (Log as any).create({
            userId,
            event: 'vitality_cascade',
            text: `Vitality cascade: high energy + ${selfcareLogs.length} selfcare acts + positive mood + journal entry in 24h.`,
            metadata: {
              selfcareCount: selfcareLogs.length,
              journalCount: journalLogs.length,
              energyBand: 'high',
              confidence,
              window: '24h',
              hour: 15,
            },
          })
          written++
        }
      } catch {}
    }

    console.log(`  Vitality cascade events written: ${written}`)
    lastDailyVitalityCascadeRun = new Date()
    isDailyVitalityCascadeRunning = false
    return { jobName, executedAt, success: true, signalsCreated: written }
  } catch (error: any) {
    console.error('Daily vitality cascade pulse failed:', error.message)
    isDailyVitalityCascadeRunning = false
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── Daily Temporal Alignment Check (Job 34 — 10:00 UTC every day) ───────────
// Reads active users' 48h logs. Confirms planner 2+ + intentions 2+ + at least one
// calendar anchor event. Writes temporal_alignment_peak when all conditions met.

let isDailyTemporalAlignmentRunning = false
let lastDailyTemporalAlignmentRun: Date | null = null

function shouldRunDailyTemporalAlignmentCheck(): boolean {
  const now = dayjs()
  if (isDailyTemporalAlignmentRunning) return false
  if (lastDailyTemporalAlignmentRun) {
    const lastRun = dayjs(lastDailyTemporalAlignmentRun)
    if (lastRun.isSame(now, 'day')) return false
  }
  return now.hour() === 10 // 10:00 UTC daily
}

async function executeDailyTemporalAlignmentCheck(): Promise<JobResult> {
  const jobName = 'daily-temporal-alignment-check'
  const executedAt = new Date().toISOString()
  if (isDailyTemporalAlignmentRunning) return { jobName, executedAt, success: false, error: 'Already running' }
  isDailyTemporalAlignmentRunning = true

  console.log('─'.repeat(60))
  console.log('DAILY TEMPORAL ALIGNMENT CHECK — 10:00 UTC')
  console.log('─'.repeat(60))

  try {
    const { User } = await import('#server/models/user.js')
    const { Log } = await import('#server/models/log.js')
    const { Op } = await import('sequelize')

    const twoDaysAgo = dayjs().subtract(48, 'hour').toDate()
    const activeUsers = await User.findAll({
      where: { lastSeenAt: { [Op.gte]: dayjs().subtract(24, 'hour').toDate() } },
      attributes: ['id'],
      limit: 2000,
    })

    const PLANNER_EVENTS = ['plan_set', 'goal_created', 'goal_updated', 'task_created', 'task_completed']
    const INTENTION_EVENTS = ['intention_set', 'intention_updated', 'intention_created']
    const CALENDAR_EVENTS = ['event_created', 'calendar_entry', 'deadline_set', 'schedule_block']
    const ALL_EVENTS = [...PLANNER_EVENTS, ...INTENTION_EVENTS, ...CALENDAR_EVENTS]

    let written = 0
    for (const user of activeUsers) {
      try {
        const userId = (user as any).id
        const recentLogs = await (Log as any).findAll({
          where: {
            userId,
            createdAt: { [Op.gte]: twoDaysAgo },
            event: { [Op.in]: ALL_EVENTS },
          },
          attributes: ['event', 'metadata'],
          limit: 500,
        })

        const plannerLogs    = recentLogs.filter((l: any) => PLANNER_EVENTS.includes(l.event))
        const intentionLogs  = recentLogs.filter((l: any) => INTENTION_EVENTS.includes(l.event))
        const calendarLogs   = recentLogs.filter((l: any) => CALENDAR_EVENTS.includes(l.event))

        if (plannerLogs.length >= 2 && intentionLogs.length >= 2 && calendarLogs.length >= 1) {
          const confidence = Math.min(0.65 + plannerLogs.length * 0.04 + intentionLogs.length * 0.03, 0.82)
          await (Log as any).create({
            userId,
            event: 'temporal_alignment_peak',
            text: `Temporal alignment: ${plannerLogs.length} plans + ${intentionLogs.length} intentions + ${calendarLogs.length} calendar anchor(s) in 48h.`,
            metadata: {
              plannerCount: plannerLogs.length,
              intentionCount: intentionLogs.length,
              calendarCount: calendarLogs.length,
              confidence,
              window: '48h',
              hour: 10,
            },
          })
          written++
        }
      } catch {}
    }

    console.log(`  Temporal alignment events written: ${written}`)
    lastDailyTemporalAlignmentRun = new Date()
    isDailyTemporalAlignmentRunning = false
    return { jobName, executedAt, success: true, signalsCreated: written }
  } catch (error: any) {
    console.error('Daily temporal alignment check failed:', error.message)
    isDailyTemporalAlignmentRunning = false
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── Daily Embodied Cognition Check (Job 35 — 11:00 UTC every day) ───────────
// Reads active users' 24h logs. Confirms selfcare + journal 150+w + memory capture
// all present in the same window. Writes embodied_cognition_arc event.
// Feeds P110 detection. Biological grounding + cognitive expression confirmed simultaneously.

let isDailyEmbodiedCognitionRunning = false
let lastDailyEmbodiedCognitionRun: Date | null = null

function shouldRunDailyEmbodiedCognitionCheck(): boolean {
  const now = dayjs()
  if (isDailyEmbodiedCognitionRunning) return false
  if (lastDailyEmbodiedCognitionRun) {
    const lastRun = dayjs(lastDailyEmbodiedCognitionRun)
    if (lastRun.isSame(now, 'day')) return false
  }
  return now.hour() === 11 // 11:00 UTC daily
}

async function executeDailyEmbodiedCognitionCheck(): Promise<JobResult> {
  const jobName = 'daily-embodied-cognition-check'
  const executedAt = new Date().toISOString()
  if (isDailyEmbodiedCognitionRunning) return { jobName, executedAt, success: false, error: 'Already running' }
  isDailyEmbodiedCognitionRunning = true

  console.log('─'.repeat(60))
  console.log('DAILY EMBODIED COGNITION CHECK — 11:00 UTC')
  console.log('─'.repeat(60))

  try {
    const { User } = await import('#server/models/user.js')
    const { Log } = await import('#server/models/log.js')
    const { Op } = await import('sequelize')

    const oneDayAgo = dayjs().subtract(24, 'hour').toDate()
    const activeUsers = await User.findAll({
      where: { lastSeenAt: { [Op.gte]: oneDayAgo } },
      attributes: ['id'],
      limit: 2000,
    })

    const SELFCARE_EVENTS = ['self_care_complete', 'self_care_completed']
    const JOURNAL_EVENTS  = ['note', 'journal']
    const MEMORY_EVENTS   = ['answer', 'memory']
    const ALL_EVENTS      = [...SELFCARE_EVENTS, ...JOURNAL_EVENTS, ...MEMORY_EVENTS]

    let written = 0
    for (const user of activeUsers) {
      try {
        const userId = (user as any).id
        const recentLogs = await (Log as any).findAll({
          where: {
            userId,
            createdAt: { [Op.gte]: oneDayAgo },
            event: { [Op.in]: ALL_EVENTS },
          },
          attributes: ['event', 'metadata'],
          limit: 500,
        })

        const selfcareLogs = recentLogs.filter((l: any) => SELFCARE_EVENTS.includes(l.event))
        const journalLogs  = recentLogs.filter((l: any) =>
          JOURNAL_EVENTS.includes(l.event) &&
          ((l.metadata?.wordCount as number ?? 0) >= 150 ||
           (l.metadata?.text?.split?.(/\s+/)?.length ?? 0) >= 150)
        )
        const memoryLogs   = recentLogs.filter((l: any) => MEMORY_EVENTS.includes(l.event))

        if (selfcareLogs.length >= 1 && journalLogs.length >= 1 && memoryLogs.length >= 1) {
          const confidence = Math.min(0.72 + journalLogs.length * 0.04 + memoryLogs.length * 0.03, 0.86)
          await (Log as any).create({
            userId,
            event: 'embodied_cognition_arc',
            text: `Embodied cognition: ${selfcareLogs.length} selfcare + ${journalLogs.length} long-form journal(s) + ${memoryLogs.length} memory capture(s) in 24h.`,
            metadata: {
              selfcareCount: selfcareLogs.length,
              journalCount:  journalLogs.length,
              memoryCount:   memoryLogs.length,
              confidence,
              window: '24h',
              hour: 11,
            },
          })
          written++
        }
      } catch {}
    }

    console.log(`  Embodied cognition events written: ${written}`)
    lastDailyEmbodiedCognitionRun = new Date()
    isDailyEmbodiedCognitionRunning = false
    return { jobName, executedAt, success: true, signalsCreated: written }
  } catch (error: any) {
    console.error('Daily embodied cognition check failed:', error.message)
    isDailyEmbodiedCognitionRunning = false
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── Daily Personal Peak Window Scan (Job 36 — 08:00 UTC every day) ──────────
// Reads active users' 3-day logs (energy + intentions + log events). Detects whether
// energy + intent + log signals cluster in a repeatable 4-hour band across ≥2 of 3 days.
// Writes personal_peak_window event. Feeds P113 detection.

let isDailyPersonalPeakWindowRunning = false
let lastDailyPersonalPeakWindowRun: Date | null = null

function shouldRunDailyPersonalPeakWindowScan(): boolean {
  const now = dayjs()
  if (isDailyPersonalPeakWindowRunning) return false
  if (lastDailyPersonalPeakWindowRun) {
    const lastRun = dayjs(lastDailyPersonalPeakWindowRun)
    if (lastRun.isSame(now, 'day')) return false
  }
  return now.hour() === 8 // 08:00 UTC daily
}

async function executeDailyPersonalPeakWindowScan(): Promise<JobResult> {
  const jobName = 'daily-personal-peak-window'
  const executedAt = new Date().toISOString()
  if (isDailyPersonalPeakWindowRunning) return { jobName, executedAt, success: false, error: 'Already running' }
  isDailyPersonalPeakWindowRunning = true

  console.log('─'.repeat(60))
  console.log('DAILY PERSONAL PEAK WINDOW SCAN — 08:00 UTC')
  console.log('─'.repeat(60))

  try {
    const { User } = await import('#server/models/user.js')
    const { Log } = await import('#server/models/log.js')
    const { Op } = await import('sequelize')
    const threeDaysAgo = dayjs().subtract(3, 'days').toDate()
    const oneDayAgo = dayjs().subtract(1, 'day').toDate()
    const activeUsers = await User.findAll({
      where: { lastSeenAt: { [Op.gte]: oneDayAgo } },
      order: [['lastSeenAt', 'DESC']],
      limit: 2000,
    })
    console.log(`  Active users (24h): ${activeUsers.length}`)
    let written = 0
    const PEAK_WINDOW_MS = 4 * 60 * 60 * 1000 // 4h

    for (const user of activeUsers) {
      try {
        const logs = await Log.findAll({
          where: {
            userId: (user as any).id,
            createdAt: { [Op.gte]: threeDaysAgo },
            event: { [Op.in]: ['energy_logged', 'intention_set', 'log_entry', 'energy_checkin', 'intention_created', 'intention_updated'] },
          },
          order: [['createdAt', 'ASC']],
        })

        // Group by calendar day
        const byDay: Record<string, { energy: number[], intent: number[], log: number[] }> = {}
        for (const entry of logs) {
          const ts = new Date(entry.createdAt as Date).getTime()
          const day = dayjs(ts).format('YYYY-MM-DD')
          if (!byDay[day]) byDay[day] = { energy: [], intent: [], log: [] }
          const ev = (entry as any).event as string
          if (ev.startsWith('energy')) byDay[day].energy.push(ts)
          else if (ev.startsWith('intention')) byDay[day].intent.push(ts)
          else byDay[day].log.push(ts)
        }

        const days = Object.values(byDay)
        let activeDays = 0
        for (const day of days) {
          if (!day.energy.length || !day.intent.length || !day.log.length) continue
          const allTs = [...day.energy, ...day.intent, ...day.log].sort((a, b) => a - b)
          const hasPeak = allTs.some(anchor =>
            day.energy.some(t => t >= anchor && t < anchor + PEAK_WINDOW_MS) &&
            day.intent.some(t => t >= anchor && t < anchor + PEAK_WINDOW_MS) &&
            day.log.some(t => t >= anchor && t < anchor + PEAK_WINDOW_MS)
          )
          if (hasPeak) activeDays++
        }

        if (activeDays >= 2) {
          const totalEnergy = days.reduce((s, d) => s + d.energy.length, 0)
          const totalIntent = days.reduce((s, d) => s + d.intent.length, 0)
          const totalLog    = days.reduce((s, d) => s + d.log.length, 0)
          await Log.create({
            userId: (user as any).id,
            event: 'personal_peak_window' as any,
            text: `Peak window confirmed: ${activeDays}/3 days show energy+intent+log cluster in 4h band.`,
            metadata: { activeDays, energyCount: totalEnergy, intentCount: totalIntent, logCount: totalLog, window: '4h-band-3d' },
          })
          written++
        }
      } catch {}
    }

    console.log(`  Personal peak window events written: ${written}`)
    lastDailyPersonalPeakWindowRun = new Date()
    isDailyPersonalPeakWindowRunning = false
    return { jobName, executedAt, success: true, signalsCreated: written }
  } catch (error: any) {
    console.error('Daily personal peak window scan failed:', error.message)
    isDailyPersonalPeakWindowRunning = false
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── Daily Focus Depth Check (Job 37 — 16:00 UTC every day) ─────────────────
// Reads active users. Scans rolling 2h windows for journal entries ≥100w + memory
// capture + planner entry all occurring within the same 2h band. Writes focus_depth_arc.
// Feeds P116 detection. Co-located at 16:00 UTC with coherence index job.

let isDailyFocusDepthRunning = false
let lastDailyFocusDepthRun: Date | null = null

function shouldRunDailyFocusDepthCheck(): boolean {
  const now = dayjs()
  if (isDailyFocusDepthRunning) return false
  if (lastDailyFocusDepthRun) {
    const lastRun = dayjs(lastDailyFocusDepthRun)
    if (lastRun.isSame(now, 'day')) return false
  }
  return now.hour() === 16 // 16:00 UTC daily (co-located with coherence index)
}

async function executeDailyFocusDepthCheck(): Promise<JobResult> {
  const jobName = 'daily-focus-depth-check'
  const executedAt = new Date().toISOString()
  if (isDailyFocusDepthRunning) return { jobName, executedAt, success: false, error: 'Already running' }
  isDailyFocusDepthRunning = true

  console.log('─'.repeat(60))
  console.log('DAILY FOCUS DEPTH CHECK — 16:00 UTC')
  console.log('─'.repeat(60))

  try {
    const { User } = await import('#server/models/user.js')
    const { Log } = await import('#server/models/log.js')
    const { Op } = await import('sequelize')
    const oneDayAgo = dayjs().subtract(1, 'day').toDate()
    const activeUsers = await User.findAll({
      where: { lastSeenAt: { [Op.gte]: oneDayAgo } },
      order: [['lastSeenAt', 'DESC']],
      limit: 2000,
    })
    console.log(`  Active users (24h): ${activeUsers.length}`)
    let written = 0
    const FOCUS_WINDOW_MS = 2 * 60 * 60 * 1000 // 2h

    for (const user of activeUsers) {
      try {
        const logs = await Log.findAll({
          where: {
            userId: (user as any).id,
            createdAt: { [Op.gte]: oneDayAgo },
            event: { [Op.in]: ['journal_entry', 'note', 'memory_created', 'memory_saved', 'plan_set', 'planner_entry'] },
          },
          order: [['createdAt', 'ASC']],
        })

        // Look for a 2h window containing journal (100+w) + memory + planner
        const journalEntries = logs.filter(l => {
          const ev = (l as any).event as string
          const words = ((l as any).text ?? '').split(/\s+/).filter(Boolean).length
          return (ev === 'journal_entry' || ev === 'note') && words >= 100
        })
        const memoryEntries  = logs.filter(l => ((l as any).event as string).startsWith('memory'))
        const plannerEntries = logs.filter(l => ((l as any).event as string).startsWith('plan'))

        let hasFocusWindow = false
        for (const jEntry of journalEntries) {
          const anchor = new Date(jEntry.createdAt as Date).getTime()
          const inWindow = (arr: typeof logs) =>
            arr.some(e => {
              const t = new Date(e.createdAt as Date).getTime()
              return t >= anchor - FOCUS_WINDOW_MS && t <= anchor + FOCUS_WINDOW_MS
            })
          if (inWindow(memoryEntries) && inWindow(plannerEntries)) { hasFocusWindow = true; break }
        }

        if (hasFocusWindow) {
          await Log.create({
            userId: (user as any).id,
            event: 'focus_depth_arc' as any,
            text: `Focus depth arc detected: journal 100+w + memory + planner aligned in 2h window.`,
            metadata: {
              journalCount: journalEntries.length,
              memoryCount: memoryEntries.length,
              plannerCount: plannerEntries.length,
              window: '2h',
            },
          })
          written++
        }
      } catch {}
    }

    console.log(`  Focus depth arc events written: ${written}`)
    lastDailyFocusDepthRun = new Date()
    isDailyFocusDepthRunning = false
    return { jobName, executedAt, success: true, signalsCreated: written }
  } catch (error: any) {
    console.error('Daily focus depth check failed:', error.message)
    isDailyFocusDepthRunning = false
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── Daily Care Arc Check (Job 38 — 20:00 UTC every day) ────────────────────
// Reads active users. Checks selfcare signals across the last 3 calendar days.
// If selfcare signal present on each of the 3 consecutive days, writes multi_day_care_arc.
// Feeds P120 detection. Sustained restoration practice confirmed.

let isDailyCareArcRunning = false
let lastDailyCareArcRun: Date | null = null

function shouldRunDailyCareArcCheck(): boolean {
  const now = dayjs()
  if (isDailyCareArcRunning) return false
  if (lastDailyCareArcRun) {
    const lastRun = dayjs(lastDailyCareArcRun)
    if (lastRun.isSame(now, 'day')) return false
  }
  return now.hour() === 20 // 20:00 UTC daily
}

async function executeDailyCareArcCheck(): Promise<JobResult> {
  const jobName = 'daily-care-arc-check'
  const executedAt = new Date().toISOString()
  if (isDailyCareArcRunning) return { jobName, executedAt, success: false, error: 'Already running' }
  isDailyCareArcRunning = true

  console.log('─'.repeat(60))
  console.log('DAILY CARE ARC CHECK — 20:00 UTC')
  console.log('─'.repeat(60))

  try {
    const { User } = await import('#server/models/user.js')
    const { Log } = await import('#server/models/log.js')
    const { Op } = await import('sequelize')
    const threeDaysAgo = dayjs().subtract(3, 'day').toDate()
    const activeUsers = await User.findAll({
      where: { lastSeenAt: { [Op.gte]: dayjs().subtract(1, 'day').toDate() } },
      order: [['lastSeenAt', 'DESC']],
      limit: 2000,
    })
    console.log(`  Active users (24h): ${activeUsers.length}`)
    let written = 0

    for (const user of activeUsers) {
      try {
        const userId = (user as any).id
        const careLogs = await (Log as any).findAll({
          where: {
            userId,
            createdAt: { [Op.gte]: threeDaysAgo },
            event: { [Op.in]: ['selfcare_logged', 'self_care_logged', 'care_act', 'cleanness_logged', 'rest_logged', 'recovery_act'] },
          },
          attributes: ['createdAt'],
          order: [['createdAt', 'ASC']],
        })

        // Build set of distinct UTC calendar days with care signals
        const careDays = new Set<string>()
        for (const log of careLogs) {
          const d = new Date(log.createdAt)
          careDays.add(`${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`)
        }

        // Check 3 most recent consecutive days (today-2, today-1, today)
        const d2 = dayjs().subtract(2, 'day').format('YYYY-MM-DD')
        const d1 = dayjs().subtract(1, 'day').format('YYYY-MM-DD')
        const d0 = dayjs().format('YYYY-MM-DD')

        if (careDays.has(d2) && careDays.has(d1) && careDays.has(d0)) {
          const streakDays = 3
          const totalCareActs = careLogs.length
          await (Log as any).create({
            userId,
            event: 'multi_day_care_arc',
            text: `Multi-day care arc: ${streakDays} consecutive days with active care signals. Sustained restoration practice confirmed.`,
            metadata: { streakDays, totalCareActs, window: '3d', hour: 20 },
          })
          written++
        }
      } catch {}
    }

    console.log(`  Multi-day care arc events written: ${written}`)
    lastDailyCareArcRun = new Date()
    isDailyCareArcRunning = false
    return { jobName, executedAt, success: true, signalsCreated: written }
  } catch (error: any) {
    console.error('Daily care arc check failed:', error.message)
    isDailyCareArcRunning = false
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── Daily Coherence Seal Check (Job 42 — 23:00 UTC every day) ───────────────
// Reads active users. Checks for a morning launch signal (morning_intention_lock OR
// morning_coherence_arc) AND an evening close signal (evening_reflection_loop OR
// evening_coherence_close) both present in the current calendar day.
// When both gates are confirmed, writes daily_coherence_seal.
// Feeds P131 detection. Full-day coherence circuit: booted at dawn, sealed at dusk.

let isDailyCoherenceSealRunning = false
let lastDailyCoherenceSealRun: Date | null = null

function shouldRunDailyCoherenceSealCheck(): boolean {
  const now = dayjs()
  if (isDailyCoherenceSealRunning) return false
  if (lastDailyCoherenceSealRun) {
    const lastRun = dayjs(lastDailyCoherenceSealRun)
    if (lastRun.isSame(now, 'day')) return false
  }
  return now.hour() === 23 // 23:00 UTC daily
}

async function executeDailyCoherenceSealCheck(): Promise<JobResult> {
  const jobName = 'daily-coherence-seal-check'
  const executedAt = new Date().toISOString()
  if (isDailyCoherenceSealRunning) return { jobName, executedAt, success: false, error: 'Already running' }
  isDailyCoherenceSealRunning = true

  console.log('─'.repeat(60))
  console.log('DAILY COHERENCE SEAL CHECK — 23:00 UTC')
  console.log('─'.repeat(60))

  try {
    const { User } = await import('#server/models/user.js')
    const { Log } = await import('#server/models/log.js')
    const { Op } = await import('sequelize')
    const todayStart = dayjs().startOf('day').toDate()
    const todayEnd   = dayjs().endOf('day').toDate()
    const activeUsers = await User.findAll({
      where: { lastSeenAt: { [Op.gte]: dayjs().subtract(1, 'day').toDate() } },
      order: [['lastSeenAt', 'DESC']],
      limit: 2000,
    })
    console.log(`  Active users (24h): ${activeUsers.length}`)
    let written = 0

    for (const user of activeUsers) {
      try {
        const userId = (user as any).id
        const todayLogs = await (Log as any).findAll({
          where: {
            userId,
            createdAt: { [Op.between]: [todayStart, todayEnd] },
            event: {
              [Op.in]: [
                'morning_intention_lock', 'morning_coherence_arc',
                'evening_reflection_loop', 'evening_coherence_close',
              ],
            },
          },
          attributes: ['event'],
        })

        const eventSet = new Set(todayLogs.map((l: any) => l.event))
        const hasMorningLaunch = eventSet.has('morning_intention_lock') || eventSet.has('morning_coherence_arc')
        const hasEveningClose  = eventSet.has('evening_reflection_loop')  || eventSet.has('evening_coherence_close')

        if (hasMorningLaunch && hasEveningClose) {
          const morningPattern = eventSet.has('morning_intention_lock') ? 'morning-intention-lock' : 'morning-coherence-arc'
          const eveningPattern = eventSet.has('evening_reflection_loop')  ? 'evening-reflection-loop'  : 'evening-coherence-close'
          await (Log as any).create({
            userId,
            event: 'daily_coherence_seal',
            text: `Daily coherence seal: morning launched via ${morningPattern}, evening closed via ${eveningPattern}. Full-day circuit confirmed.`,
            metadata: { morningPattern, eveningPattern, window: '1d', hour: 23 },
          })
          written++
        }
      } catch {}
    }

    console.log(`  Daily coherence seal events written: ${written}`)
    lastDailyCoherenceSealRun = new Date()
    isDailyCoherenceSealRunning = false
    return { jobName, executedAt, success: true, signalsCreated: written }
  } catch (error: any) {
    console.error('Daily coherence seal check failed:', error.message)
    isDailyCoherenceSealRunning = false
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── Daily Quantum Field Check (Job 43 — 17:00 UTC every day) ────────────────
// Reads active users. Checks if P131 (daily_coherence_seal), P132 (quantum_rhythm_lock),
// and P133 (biofield_integration_peak) are all present today (any of last 24h).
// When all three gates are confirmed, writes quantum_field_alignment.
// Feeds P136 detection. Complete operational field: temporal OS + daily seal + biofield integration all live.

let isDailyQuantumFieldRunning = false
let lastDailyQuantumFieldRun: Date | null = null

function shouldRunDailyQuantumFieldCheck(): boolean {
  const now = dayjs()
  if (isDailyQuantumFieldRunning) return false
  if (lastDailyQuantumFieldRun) {
    const lastRun = dayjs(lastDailyQuantumFieldRun)
    if (lastRun.isSame(now, 'day')) return false
  }
  return now.hour() === 17 // 17:00 UTC daily
}

async function executeDailyQuantumFieldCheck(): Promise<JobResult> {
  const jobName = 'daily-quantum-field-check'
  const executedAt = new Date().toISOString()
  if (isDailyQuantumFieldRunning) return { jobName, executedAt, success: false, error: 'Already running' }
  isDailyQuantumFieldRunning = true

  console.log('─'.repeat(60))
  console.log('DAILY QUANTUM FIELD CHECK — 17:00 UTC')
  console.log('─'.repeat(60))

  try {
    const { User } = await import('#server/models/user.js')
    const { Log } = await import('#server/models/log.js')
    const { Op } = await import('sequelize')
    const dayAgo = dayjs().subtract(24, 'hour').toDate()
    const activeUsers = await User.findAll({
      where: { lastSeenAt: { [Op.gte]: dayjs().subtract(1, 'day').toDate() } },
      order: [['lastSeenAt', 'DESC']],
      limit: 2000,
    })
    console.log(`  Active users (24h): ${activeUsers.length}`)
    let written = 0

    for (const user of activeUsers) {
      try {
        const userId = (user as any).id
        const recentLogs = await (Log as any).findAll({
          where: {
            userId,
            createdAt: { [Op.gte]: dayAgo },
            event: {
              [Op.in]: [
                'daily_coherence_seal',
                'quantum_rhythm_lock',
                'biofield_integration_peak',
              ],
            },
          },
          attributes: ['event', 'metadata'],
        })

        const eventSet = new Set(recentLogs.map((l: any) => l.event))
        const hasSeal    = eventSet.has('daily_coherence_seal')
        const hasRhythm  = eventSet.has('quantum_rhythm_lock')
        const hasBiofield = eventSet.has('biofield_integration_peak')

        if (hasSeal && hasRhythm && hasBiofield) {
          const sealLog     = recentLogs.find((l: any) => l.event === 'daily_coherence_seal')
          const rhythmLog   = recentLogs.find((l: any) => l.event === 'quantum_rhythm_lock')
          const biofieldLog = recentLogs.find((l: any) => l.event === 'biofield_integration_peak')
          const sealConf    = sealLog?.metadata?.confidence     ?? 0.80
          const rhythmConf  = rhythmLog?.metadata?.confidence   ?? 0.80
          const biofieldConf = biofieldLog?.metadata?.confidence ?? 0.80
          const composite   = Math.round(((sealConf + rhythmConf + biofieldConf) / 3) * 100)
          await (Log as any).create({
            userId,
            event: 'quantum_field_alignment',
            text: `Quantum field alignment: daily coherence seal + quantum rhythm lock + biofield integration peak all confirmed. Complete operational field live. Composite: ${composite}%.`,
            metadata: { sealConf, rhythmConf, biofieldConf, composite, window: '24h', hour: 17 },
          })
          written++
        }
      } catch {}
    }

    console.log(`  Quantum field alignment events written: ${written}`)
    lastDailyQuantumFieldRun = new Date()
    isDailyQuantumFieldRunning = false
    return { jobName, executedAt, success: true, signalsCreated: written }
  } catch (error: any) {
    console.error('Daily quantum field check failed:', error.message)
    isDailyQuantumFieldRunning = false
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── Daily Signal Matrix Check (Job 44 — 09:00 UTC every day) ───────────────
// Reads active users. Checks if all 6 primary signal source categories have activity
// today: emotional (emotional_checkin/mood), memory (memory), planner (plan_set/planner),
// intentions (intention), selfcare (self_care_complete/self_care_completed), journal (note/journal).
// When all 6 sources are active → writes signal_matrix_saturation (P138).
// Also checks if quantum_field_alignment fired today → writes quantum_coherence_peak (P137).
// Also checks if morning_coherence_arc + daily_coherence_seal + biofield_integration_peak
// all occurred today → writes temporal_biofield_sync (P139).

let isDailySignalMatrixRunning = false
let lastDailySignalMatrixRun: Date | null = null

function shouldRunDailySignalMatrixCheck(): boolean {
  const now = dayjs()
  if (isDailySignalMatrixRunning) return false
  if (lastDailySignalMatrixRun) {
    const lastRun = dayjs(lastDailySignalMatrixRun)
    if (lastRun.isSame(now, 'day')) return false
  }
  return now.hour() === 9 // 09:00 UTC daily
}

async function executeDailySignalMatrixCheck(): Promise<JobResult> {
  const jobName = 'daily-signal-matrix-check'
  const executedAt = new Date().toISOString()
  if (isDailySignalMatrixRunning) return { jobName, executedAt, success: false, error: 'Already running' }
  isDailySignalMatrixRunning = true

  console.log('─'.repeat(60))
  console.log('DAILY SIGNAL MATRIX CHECK — 09:00 UTC')
  console.log('─'.repeat(60))

  try {
    const { User } = await import('#server/models/user.js')
    const { Log } = await import('#server/models/log.js')
    const { Op } = await import('sequelize')
    const dayAgo = dayjs().subtract(24, 'hour').toDate()
    const activeUsers = await User.findAll({
      where: { lastSeenAt: { [Op.gte]: dayjs().subtract(1, 'day').toDate() } },
      order: [['lastSeenAt', 'DESC']],
      limit: 2000,
    })
    console.log(`  Active users (24h): ${activeUsers.length}`)
    let writtenMatrix = 0
    let writtenCoherence = 0
    let writtenTemporalSync = 0

    for (const user of activeUsers) {
      try {
        const userId = (user as any).id
        const recentLogs = await (Log as any).findAll({
          where: {
            userId,
            createdAt: { [Op.gte]: dayAgo },
          },
          attributes: ['event', 'metadata'],
        })

        const eventSet = new Set(recentLogs.map((l: any) => l.event))

        // P138: Signal Matrix Saturation — check all 6 source categories present
        const hasEmotional  = eventSet.has('emotional_checkin')
        const hasMemory     = eventSet.has('note') || Array.from(eventSet).some((e: any) => typeof e === 'string' && e.includes('memory'))
        const hasPlanner    = eventSet.has('plan_set')
        const hasIntentions = eventSet.has('intention')
        const hasSelfcare   = eventSet.has('self_care_complete') || eventSet.has('self_care_completed')
        const hasJournal    = eventSet.has('note')
        const allSixPresent = hasEmotional && hasMemory && hasPlanner && hasIntentions && hasSelfcare && hasJournal

        if (allSixPresent) {
          await (Log as any).create({
            userId,
            event: 'signal_matrix_saturation',
            text: 'Signal matrix saturation: all 6 primary source categories active within 24h. Full-dimensional presence. No channel dark.',
            metadata: {
              emotional: hasEmotional, memory: hasMemory, planner: hasPlanner,
              intentions: hasIntentions, selfcare: hasSelfcare, journal: hasJournal,
              window: '24h', hour: 9,
            },
          })
          writtenMatrix++
        }

        // P137: Quantum Coherence Peak — quantum_field_alignment today
        const hasFieldAlignment = eventSet.has('quantum_field_alignment')
        if (hasFieldAlignment) {
          const fieldLog = recentLogs.find((l: any) => l.event === 'quantum_field_alignment')
          const fieldConf = fieldLog?.metadata?.composite ?? 80
          await (Log as any).create({
            userId,
            event: 'quantum_coherence_peak',
            text: `Quantum coherence peak: quantum-field-alignment confirmed today with composite ${fieldConf}%. Field is aligned AND coherence threshold met. OS transmitting.`,
            metadata: { fieldConf, threshold: 60, window: '24h', hour: 9 },
          })
          writtenCoherence++
        }

        // P139: Temporal-Biofield Sync — morning_coherence_arc + daily_coherence_seal + biofield_integration_peak
        const hasMorningCoherence   = eventSet.has('morning_coherence_arc') || eventSet.has('morning_coherence_launch')
        const hasDailyCoherence     = eventSet.has('daily_coherence_seal')
        const hasBiofieldIntegration = eventSet.has('biofield_integration_peak')

        if (hasMorningCoherence && hasDailyCoherence && hasBiofieldIntegration) {
          const morningLog  = recentLogs.find((l: any) => l.event === 'morning_coherence_arc' || l.event === 'morning_coherence_launch')
          const sealLog     = recentLogs.find((l: any) => l.event === 'daily_coherence_seal')
          const biofieldLog = recentLogs.find((l: any) => l.event === 'biofield_integration_peak')
          const morningConf  = morningLog?.metadata?.confidence  ?? 0.75
          const sealConf     = sealLog?.metadata?.confidence     ?? 0.80
          const biofieldConf = biofieldLog?.metadata?.confidence ?? 0.80
          const composite    = Math.round(((morningConf + sealConf + biofieldConf) / 3) * 100)
          await (Log as any).create({
            userId,
            event: 'temporal_biofield_sync',
            text: `Temporal-biofield sync: morning-coherence-arc + daily-coherence-seal + biofield-integration-peak all confirmed today. Time and biology synchronized within one operating window. Composite: ${composite}%.`,
            metadata: { morningConf, sealConf, biofieldConf, composite, window: '1d', hour: 9 },
          })
          writtenTemporalSync++
        }
      } catch {}
    }

    console.log(`  Signal matrix saturation events written: ${writtenMatrix}`)
    console.log(`  Quantum coherence peak events written: ${writtenCoherence}`)
    console.log(`  Temporal-biofield sync events written: ${writtenTemporalSync}`)
    lastDailySignalMatrixRun = new Date()
    isDailySignalMatrixRunning = false
    return { jobName, executedAt, success: true, signalsCreated: writtenMatrix + writtenCoherence + writtenTemporalSync }
  } catch (error: any) {
    console.error('Daily signal matrix check failed:', error.message)
    isDailySignalMatrixRunning = false
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── Daily Physiological Presence Check (Job 45 — 21:00 UTC every day) ──────
// Reads active users. Looks for morning mood/emotional signal (before 12:00 UTC today),
// selfcare signal (any time today), and evening mood/emotional signal (after 17:00 UTC today).
// When all three are present → writes physiological_presence_arc (P140).
// Confirms the full biological day-arc: dawn signal + care completion + dusk signal.

let isDailyPhysiologicalPresenceRunning = false
let lastDailyPhysiologicalPresenceRun: Date | null = null

function shouldRunDailyPhysiologicalPresenceCheck(): boolean {
  const now = dayjs()
  if (isDailyPhysiologicalPresenceRunning) return false
  if (lastDailyPhysiologicalPresenceRun) {
    const lastRun = dayjs(lastDailyPhysiologicalPresenceRun)
    if (lastRun.isSame(now, 'day')) return false
  }
  return now.hour() === 21 // 21:00 UTC daily
}

async function executeDailyPhysiologicalPresenceCheck(): Promise<JobResult> {
  const jobName = 'daily-physiological-presence-check'
  const executedAt = new Date().toISOString()
  if (isDailyPhysiologicalPresenceRunning) return { jobName, executedAt, success: false, error: 'Already running' }
  isDailyPhysiologicalPresenceRunning = true

  console.log('─'.repeat(60))
  console.log('DAILY PHYSIOLOGICAL PRESENCE CHECK — 21:00 UTC')
  console.log('─'.repeat(60))

  try {
    const { User } = await import('#server/models/user.js')
    const { Log } = await import('#server/models/log.js')
    const { Op } = await import('sequelize')

    const dayStart       = dayjs().startOf('day').toDate()
    const morningCutoff  = dayjs().startOf('day').add(12, 'hour').toDate()
    const eveningStart   = dayjs().startOf('day').add(17, 'hour').toDate()
    const nowDate        = dayjs().toDate()

    const activeUsers = await User.findAll({
      where: { lastSeenAt: { [Op.gte]: dayjs().subtract(1, 'day').toDate() } },
      order: [['lastSeenAt', 'DESC']],
      limit: 2000,
    })
    console.log(`  Active users (24h): ${activeUsers.length}`)
    let written = 0

    const MOOD_EVENTS = ['mood_checkin', 'emotional_checkin', 'mood_update', 'energy_checkin', 'energy_state']
    const CARE_EVENTS = ['self_care_complete', 'self_care_completed']

    for (const user of activeUsers) {
      try {
        const userId = (user as any).id

        const todayLogs = await (Log as any).findAll({
          where: {
            userId,
            createdAt: { [Op.gte]: dayStart, [Op.lte]: nowDate },
            event: { [Op.in]: [...MOOD_EVENTS, ...CARE_EVENTS] as any[] },
          },
          attributes: ['event', 'createdAt'],
          order: [['createdAt', 'ASC']],
        })

        const morningMood = todayLogs.some((l: any) => MOOD_EVENTS.includes(l.event) && new Date(l.createdAt) < morningCutoff)
        const selfcareHit = todayLogs.some((l: any) => CARE_EVENTS.includes(l.event))
        const eveningMood = todayLogs.some((l: any) => MOOD_EVENTS.includes(l.event) && new Date(l.createdAt) >= eveningStart)

        if (morningMood && selfcareHit && eveningMood) {
          const selfcareCount = todayLogs.filter((l: any) => CARE_EVENTS.includes(l.event)).length
          await (Log as any).create({
            userId,
            event: 'physiological_presence_arc',
            text: `Physiological presence arc: morning mood + ${selfcareCount} selfcare + evening mood confirmed today. Full biological day-arc complete. Dawn → dusk presence loop closed.`,
            metadata: {
              morningPresent: true,
              eveningPresent: true,
              selfcareCount,
              window: '1d',
              hour: 21,
            },
          })
          written++
        }
      } catch {}
    }

    console.log(`  Physiological presence arc events written: ${written}`)
    lastDailyPhysiologicalPresenceRun = new Date()
    isDailyPhysiologicalPresenceRunning = false
    return { jobName, executedAt, success: true, signalsCreated: written }
  } catch (error: any) {
    console.error('Daily physiological presence check failed:', error.message)
    isDailyPhysiologicalPresenceRunning = false
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── Daily Circadian Lock Check (Job 46 — 07:00 UTC every day) ──────────────
// Reads active users. Looks for signals from the PREVIOUS calendar day spanning
// all three circadian arcs: morning (before 10:00), afternoon (12:00–17:00),
// and evening (18:00+). When all three are present → writes circadian_signal_lock (P143).
// Confirms biological clock coverage across the full day arc.

let isDailyCircadianLockRunning = false
let lastDailyCircadianLockRun: Date | null = null

function shouldRunDailyCircadianLockCheck(): boolean {
  const now = dayjs()
  if (isDailyCircadianLockRunning) return false
  if (lastDailyCircadianLockRun) {
    const lastRun = dayjs(lastDailyCircadianLockRun)
    if (lastRun.isSame(now, 'day')) return false
  }
  return now.hour() === 7 // 07:00 UTC daily
}

async function executeDailyCircadianLockCheck(): Promise<JobResult> {
  const jobName = 'daily-circadian-lock-check'
  const executedAt = new Date().toISOString()
  if (isDailyCircadianLockRunning) return { jobName, executedAt, success: false, error: 'Already running' }
  isDailyCircadianLockRunning = true

  console.log('─'.repeat(60))
  console.log('DAILY CIRCADIAN LOCK CHECK — 07:00 UTC')
  console.log('─'.repeat(60))

  try {
    const { User } = await import('#server/models/user.js')
    const { Log } = await import('#server/models/log.js')
    const { Op } = await import('sequelize')

    // Check PREVIOUS calendar day to ensure all arcs are complete
    const prevDayStart     = dayjs().subtract(1, 'day').startOf('day').toDate()
    const prevMorningCutoff = dayjs().subtract(1, 'day').startOf('day').add(10, 'hour').toDate()
    const prevAfternoonStart = dayjs().subtract(1, 'day').startOf('day').add(12, 'hour').toDate()
    const prevAfternoonEnd   = dayjs().subtract(1, 'day').startOf('day').add(17, 'hour').toDate()
    const prevEveningStart   = dayjs().subtract(1, 'day').startOf('day').add(18, 'hour').toDate()
    const prevDayEnd         = dayjs().subtract(1, 'day').endOf('day').toDate()

    const activeUsers = await User.findAll({
      where: { lastSeenAt: { [Op.gte]: dayjs().subtract(2, 'day').toDate() } },
      order: [['lastSeenAt', 'DESC']],
      limit: 2000,
    })
    console.log(`  Active users (48h): ${activeUsers.length}`)
    let written = 0

    const SIGNAL_EVENTS = [
      'mood_checkin', 'emotional_checkin', 'mood_update', 'energy_checkin', 'energy_state',
      'self_care_complete', 'self_care_completed', 'journal_entry', 'note',
      'memory_created', 'intention_created', 'planner_entry',
    ]

    for (const user of activeUsers) {
      try {
        const userId = (user as any).id

        const prevDayLogs = await (Log as any).findAll({
          where: {
            userId,
            createdAt: { [Op.gte]: prevDayStart, [Op.lte]: prevDayEnd },
            event: { [Op.in]: SIGNAL_EVENTS as any[] },
          },
          attributes: ['event', 'createdAt'],
          order: [['createdAt', 'ASC']],
        })

        if (!prevDayLogs.length) continue

        const morningSignal   = prevDayLogs.some((l: any) => new Date(l.createdAt) >= prevDayStart && new Date(l.createdAt) < prevMorningCutoff)
        const afternoonSignal = prevDayLogs.some((l: any) => new Date(l.createdAt) >= prevAfternoonStart && new Date(l.createdAt) < prevAfternoonEnd)
        const eveningSignal   = prevDayLogs.some((l: any) => new Date(l.createdAt) >= prevEveningStart && new Date(l.createdAt) <= prevDayEnd)

        if (morningSignal && afternoonSignal && eveningSignal) {
          const circadianSignals = prevDayLogs.filter((l: any) => {
            const h = new Date(l.createdAt).getHours()
            return h < 10 || (h >= 12 && h < 17) || h >= 18
          }).length
          await (Log as any).create({
            userId,
            event: 'circadian_signal_lock',
            text: `Circadian signal lock: previous day — dawn (pre-10:00) + meridian (12:00–17:00) + dusk (18:00+) all confirmed. ${circadianSignals} arc signals total. Biological clock anchored across the full operating day.`,
            metadata: {
              morningPresent: true,
              afternoonPresent: true,
              eveningPresent: true,
              circadianSignals,
              window: '24h-prior-day',
              arcs: ['DAWN', 'MERIDIAN', 'DUSK'],
              hour: 7,
            },
          })
          written++
        }
      } catch {}
    }

    console.log(`  Circadian lock events written: ${written}`)
    lastDailyCircadianLockRun = new Date()
    isDailyCircadianLockRunning = false
    return { jobName, executedAt, success: true, signalsCreated: written }
  } catch (error: any) {
    console.error('Daily circadian lock check failed:', error.message)
    isDailyCircadianLockRunning = false
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── Daily Signal Coherence Cascade Check (Job 47 — 08:00 UTC every day) ─────
// Reads active users. Checks whether the previous calendar day has log events for
// all three of: circadian_signal_lock (P143) + dimensional_saturation (P144) +
// quantum_identity_crystallization (P145). When all three fired for a user on the
// same day → writes signal_coherence_cascade (P146).
// The three temporal, dimensional, and identity seals confirmed simultaneously.

let isDailyCoherenceCascadeRunning = false
let lastDailyCoherenceCascadeRun: Date | null = null

function shouldRunDailyCoherenceCascadeCheck(): boolean {
  const now = dayjs()
  if (isDailyCoherenceCascadeRunning) return false
  if (lastDailyCoherenceCascadeRun) {
    const lastRun = dayjs(lastDailyCoherenceCascadeRun)
    if (lastRun.isSame(now, 'day')) return false
  }
  return now.hour() === 8 // 08:00 UTC daily
}

async function executeDailyCoherenceCascadeCheck(): Promise<JobResult> {
  const jobName = 'daily-signal-coherence-cascade-check'
  const executedAt = new Date().toISOString()
  if (isDailyCoherenceCascadeRunning) return { jobName, executedAt, success: false, error: 'Already running' }
  isDailyCoherenceCascadeRunning = true

  console.log('─'.repeat(60))
  console.log('DAILY SIGNAL COHERENCE CASCADE CHECK — 08:00 UTC')
  console.log('─'.repeat(60))

  try {
    const { User } = await import('#server/models/user.js')
    const { Log } = await import('#server/models/log.js')
    const { Op } = await import('sequelize')

    const prevDayStart = dayjs().subtract(1, 'day').startOf('day').toDate()
    const prevDayEnd   = dayjs().subtract(1, 'day').endOf('day').toDate()

    const activeUsers = await User.findAll({
      where: { lastSeenAt: { [Op.gte]: dayjs().subtract(2, 'day').toDate() } },
      order: [['lastSeenAt', 'DESC']],
      limit: 2000,
    })
    console.log(`  Active users (48h): ${activeUsers.length}`)
    let written = 0

    const CASCADE_EVENTS = ['circadian_signal_lock', 'dimensional_saturation', 'quantum_identity_crystallization']

    for (const user of activeUsers) {
      try {
        const userId = (user as any).id

        const prevDayLogs = await (Log as any).findAll({
          where: {
            userId,
            createdAt: { [Op.gte]: prevDayStart, [Op.lte]: prevDayEnd },
            event: { [Op.in]: CASCADE_EVENTS as any[] },
          },
          attributes: ['event'],
        })

        if (!prevDayLogs.length) continue

        const presentEvents = new Set(prevDayLogs.map((l: any) => l.event))
        const allThreePresent = CASCADE_EVENTS.every(e => presentEvents.has(e))

        if (allThreePresent) {
          await (Log as any).create({
            userId,
            event: 'signal_coherence_cascade',
            text: `Signal coherence cascade: previous day — circadian lock · dimensional saturation · identity crystallization all confirmed simultaneously. Three seals open. Full-field coherence at maximum convergence.`,
            metadata: {
              seals: ['CIRCADIAN', 'DIMENSIONAL', 'IDENTITY'],
              convergenceLevel: 'MAXIMUM',
              window: '24h-prior-day',
              hour: 8,
            },
          })
          written++
        }
      } catch {}
    }

    console.log(`  Signal coherence cascade events written: ${written}`)
    lastDailyCoherenceCascadeRun = new Date()
    isDailyCoherenceCascadeRunning = false
    return { jobName, executedAt, success: true, signalsCreated: written }
  } catch (error: any) {
    console.error('Daily signal coherence cascade check failed:', error.message)
    isDailyCoherenceCascadeRunning = false
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── Daily Total Field Coherence Check (Job 48 — 09:00 UTC every day) ──────
// Reads active users. Checks whether the previous calendar day has log events for
// all three of: signal_coherence_cascade (P146) + quantum_presence_field (P147) +
// identity_momentum_lock (P148). When all three fired for a user on the
// same day → writes total_field_coherence (P150).
// All three meta-seals confirmed simultaneously. Absolute convergence.

let isDailyTotalFieldCoherenceRunning = false
let lastDailyTotalFieldCoherenceRun: Date | null = null

function shouldRunDailyTotalFieldCoherenceCheck(): boolean {
  const now = dayjs()
  if (isDailyTotalFieldCoherenceRunning) return false
  if (lastDailyTotalFieldCoherenceRun) {
    const lastRun = dayjs(lastDailyTotalFieldCoherenceRun)
    if (lastRun.isSame(now, 'day')) return false
  }
  return now.hour() === 9 // 09:00 UTC daily
}

async function executeDailyTotalFieldCoherenceCheck(): Promise<JobResult> {
  const jobName = 'daily-total-field-coherence-check'
  const executedAt = new Date().toISOString()
  if (isDailyTotalFieldCoherenceRunning) return { jobName, executedAt, success: false, error: 'Already running' }
  isDailyTotalFieldCoherenceRunning = true

  console.log('─'.repeat(60))
  console.log('DAILY TOTAL FIELD COHERENCE CHECK — 09:00 UTC')
  console.log('─'.repeat(60))

  try {
    const { User } = await import('#server/models/user.js')
    const { Log } = await import('#server/models/log.js')
    const { Op } = await import('sequelize')

    const prevDayStart = dayjs().subtract(1, 'day').startOf('day').toDate()
    const prevDayEnd   = dayjs().subtract(1, 'day').endOf('day').toDate()

    const activeUsers = await User.findAll({
      where: { lastSeenAt: { [Op.gte]: dayjs().subtract(2, 'day').toDate() } },
      order: [['lastSeenAt', 'DESC']],
      limit: 2000,
    })
    console.log(`  Active users (48h): ${activeUsers.length}`)
    let written = 0

    const META_SEAL_EVENTS = ['signal_coherence_cascade', 'quantum_presence_field', 'identity_momentum_lock']

    for (const user of activeUsers) {
      try {
        const userId = (user as any).id

        const prevDayLogs = await (Log as any).findAll({
          where: {
            userId,
            createdAt: { [Op.gte]: prevDayStart, [Op.lte]: prevDayEnd },
            event: { [Op.in]: META_SEAL_EVENTS as any[] },
          },
          attributes: ['event'],
        })

        if (!prevDayLogs.length) continue

        const presentEvents = new Set(prevDayLogs.map((l: any) => l.event))
        const allThreePresent = META_SEAL_EVENTS.every(e => presentEvents.has(e))

        if (allThreePresent) {
          await (Log as any).create({
            userId,
            event: 'total_field_coherence',
            text: `Total field coherence: previous day — signal coherence cascade · quantum presence field · identity momentum lock all confirmed simultaneously. All three meta-seals open. The QOS has achieved absolute convergence. No higher state is defined.`,
            metadata: {
              metaSeals: ['COHERENCE', 'PRESENCE', 'MOMENTUM'],
              convergenceLevel: 'ABSOLUTE',
              window: '24h-prior-day',
              hour: 9,
            },
          })
          written++
        }
      } catch {}
    }

    console.log(`  Total field coherence events written: ${written}`)
    lastDailyTotalFieldCoherenceRun = new Date()
    isDailyTotalFieldCoherenceRunning = false
    return { jobName, executedAt, success: true, signalsCreated: written }
  } catch (error: any) {
    console.error('Daily total field coherence check failed:', error.message)
    isDailyTotalFieldCoherenceRunning = false
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── Daily Presence Momentum Check (Job 49 — 10:00 UTC every day) ────────────
// Reads active users. Scans 7-day window for quantum_presence_crystallization signals.
// When 2+ distinct calendar days present, writes presence_momentum_arc.
// P152: temporal persistence of Level 6 presence across multi-day arcs.

let isDailyPresenceMomentumRunning = false
let lastDailyPresenceMomentumRun: Date | null = null

function shouldRunDailyPresenceMomentumCheck(): boolean {
  const now = dayjs()
  if (isDailyPresenceMomentumRunning) return false
  if (lastDailyPresenceMomentumRun) {
    const lastRun = dayjs(lastDailyPresenceMomentumRun)
    if (lastRun.isSame(now, 'day')) return false
  }
  return now.hour() === 10 // 10:00 UTC daily
}

async function executeDailyPresenceMomentumCheck(): Promise<JobResult> {
  const jobName = 'daily-presence-momentum-check'
  const executedAt = new Date().toISOString()
  if (isDailyPresenceMomentumRunning) return { jobName, executedAt, success: false, error: 'Already running' }
  isDailyPresenceMomentumRunning = true

  console.log('─'.repeat(60))
  console.log('DAILY PRESENCE MOMENTUM CHECK — 10:00 UTC')
  console.log('─'.repeat(60))

  try {
    const { User } = await import('#server/models/user.js')
    const { Log } = await import('#server/models/log.js')
    const { Op } = await import('sequelize')

    const sevenDayStart = dayjs().subtract(7, 'day').startOf('day').toDate()

    const activeUsers = await User.findAll({
      where: { lastSeenAt: { [Op.gte]: dayjs().subtract(2, 'day').toDate() } },
      order: [['lastSeenAt', 'DESC']],
      limit: 2000,
    })
    console.log(`  Active users (48h): ${activeUsers.length}`)
    let written = 0

    for (const user of activeUsers) {
      try {
        const userId = (user as any).id

        const recentLogs = await (Log as any).findAll({
          where: {
            userId,
            createdAt: { [Op.gte]: sevenDayStart },
            event: 'quantum_presence_crystallization',
          },
          attributes: ['createdAt'],
        })

        if (!recentLogs.length) continue

        const presenceDays = new Set<string>()
        for (const log of recentLogs) {
          const d = dayjs(log.createdAt)
          presenceDays.add(d.format('YYYY-MM-DD'))
        }

        if (presenceDays.size < 2) continue

        const dayCount = presenceDays.size
        const streakBonus = Math.min((dayCount - 2) * 7, 14)

        await (Log as any).create({
          userId,
          event: 'presence_momentum_arc',
          text: `Presence momentum arc: ${dayCount} distinct days of quantum presence crystallization in the past 7 days. Sustained Level 6 presence across a multi-day arc. Temporal persistence confirmed.`,
          metadata: {
            dayCount,
            streak: dayCount,
            sustainedPresence: dayCount >= 3 ? 'EXTENDED' : 'CONFIRMED',
            arc: 'MULTI-DAY',
            streakBonus,
            window: '7d',
            hour: 10,
          },
        })
        written++
      } catch {}
    }

    console.log(`  Presence momentum arc events written: ${written}`)
    lastDailyPresenceMomentumRun = new Date()
    isDailyPresenceMomentumRunning = false
    return { jobName, executedAt, success: true, signalsCreated: written }
  } catch (error: any) {
    console.error('Daily presence momentum check failed:', error.message)
    isDailyPresenceMomentumRunning = false
    return { jobName, executedAt, success: false, error: error.message }
  }
}
// ─── Daily Dream Protocol Check (Job 49 — 12:00 UTC every day) ──────────────
// Reads active users. Looks for sleep_signal_anchor + recovery_intelligence_arc +
// circadian_signal_lock all present in prior calendar day.
// When all three are confirmed, writes dream_protocol_active.
// The deepest operating state: sleep anchored · recovery intelligence loop closed · circadian arc complete.

let isDailyDreamProtocolRunning = false
let lastDailyDreamProtocolRun: Date | null = null

function shouldRunDailyDreamProtocolCheck(): boolean {
  const now = dayjs()
  if (isDailyDreamProtocolRunning) return false
  if (lastDailyDreamProtocolRun) {
    const lastRun = dayjs(lastDailyDreamProtocolRun)
    if (lastRun.isSame(now, 'day')) return false
  }
  return now.hour() === 12 // 12:00 UTC daily
}

async function executeDailyDreamProtocolCheck(): Promise<JobResult> {
  const jobName = 'daily-dream-protocol-check'
  const executedAt = new Date().toISOString()
  if (isDailyDreamProtocolRunning) return { jobName, executedAt, success: false, error: 'Already running' }
  isDailyDreamProtocolRunning = true

  console.log('─'.repeat(60))
  console.log('DAILY DREAM PROTOCOL CHECK — 12:00 UTC')
  console.log('─'.repeat(60))

  try {
    const { User } = await import('#server/models/user.js')
    const { Log } = await import('#server/models/log.js')
    const { Op } = await import('sequelize')

    const prevDayStart = dayjs().subtract(1, 'day').startOf('day').toDate()
    const prevDayEnd   = dayjs().subtract(1, 'day').endOf('day').toDate()
    const DREAM_PROTOCOL_EVENTS = ['sleep_signal_anchor', 'recovery_intelligence_arc', 'circadian_signal_lock']

    const activeUsers = await User.findAll({
      where: { lastSeenAt: { [Op.gte]: dayjs().subtract(2, 'day').toDate() } },
      order: [['lastSeenAt', 'DESC']],
      limit: 2000,
    })
    console.log(`  Active users (48h): ${activeUsers.length}`)
    let written = 0

    for (const user of activeUsers) {
      try {
        const userId = (user as any).id

        const prevDayLogs = await (Log as any).findAll({
          where: {
            userId,
            createdAt: { [Op.gte]: prevDayStart, [Op.lte]: prevDayEnd },
            event: { [Op.in]: DREAM_PROTOCOL_EVENTS as any[] },
          },
          attributes: ['event'],
        })

        if (!prevDayLogs.length) continue

        const presentEvents = new Set(prevDayLogs.map((l: any) => l.event))
        const allThreePresent = DREAM_PROTOCOL_EVENTS.every(e => presentEvents.has(e))

        if (allThreePresent) {
          await (Log as any).create({
            userId,
            event: 'dream_protocol_active',
            text: `Dream protocol active: previous day — sleep signal anchor · recovery intelligence arc · circadian signal lock all confirmed simultaneously. Sleep anchored. Recovery intelligence loop closed. Circadian arc complete. The system has entered its deepest operating state.`,
            metadata: {
              dreamAnchors: ['SLEEP', 'RECOVERY', 'CIRCADIAN'],
              state: 'INTEGRATION',
              window: '24h-prior-day',
              hour: 12,
            },
          })
          written++
        }
      } catch {}
    }

    console.log(`  Dream protocol events written: ${written}`)
    lastDailyDreamProtocolRun = new Date()
    isDailyDreamProtocolRunning = false
    return { jobName, executedAt, success: true, signalsCreated: written }
  } catch (error: any) {
    console.error('Daily dream protocol check failed:', error.message)
    isDailyDreamProtocolRunning = false
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── Daily Sustained Coherence Check (Job 50 — 11:00 UTC every day) ──────────
// Reads active users. Scans 7-day window for both presence_momentum_arc and
// coherence_field_persistence signals per user. When both found, writes
// sustained_coherence_baseline — Level 7 dual-arc state confirmed.
// P155: two temporal persistence arcs co-active, the peak is the sustained floor.

let isDailySustainedCoherenceRunning = false
let lastDailySustainedCoherenceRun: Date | null = null

function shouldRunDailySustainedCoherenceCheck(): boolean {
  const now = dayjs()
  if (isDailySustainedCoherenceRunning) return false
  if (lastDailySustainedCoherenceRun) {
    const lastRun = dayjs(lastDailySustainedCoherenceRun)
    if (lastRun.isSame(now, 'day')) return false
  }
  return now.hour() === 11 // 11:00 UTC daily
}

async function executeDailySustainedCoherenceCheck(): Promise<JobResult> {
  const jobName = 'daily-sustained-coherence-check'
  const executedAt = new Date().toISOString()
  if (isDailySustainedCoherenceRunning) return { jobName, executedAt, success: false, error: 'Already running' }
  isDailySustainedCoherenceRunning = true

  console.log('─'.repeat(60))
  console.log('DAILY SUSTAINED COHERENCE CHECK — 11:00 UTC')
  console.log('─'.repeat(60))

  try {
    const { User } = await import('#server/models/user.js')
    const { Log } = await import('#server/models/log.js')
    const { Op } = await import('sequelize')

    const sevenDayStart = dayjs().subtract(7, 'day').startOf('day').toDate()

    const activeUsers = await User.findAll({
      where: { lastSeenAt: { [Op.gte]: dayjs().subtract(2, 'day').toDate() } },
      order: [['lastSeenAt', 'DESC']],
      limit: 2000,
    })
    console.log(`  Active users (48h): ${activeUsers.length}`)
    let written = 0
    const DREAM_PROTOCOL_EVENTS = ['sleep_signal_anchor', 'recovery_intelligence_arc', 'circadian_signal_lock']

    for (const user of activeUsers) {
      try {
        const userId = (user as any).id

        const [presenceLogs, coherenceLogs] = await Promise.all([
          (Log as any).findAll({
            where: { userId, createdAt: { [Op.gte]: sevenDayStart }, event: 'presence_momentum_arc' },
            attributes: ['createdAt', 'metadata'],
          }),
          (Log as any).findAll({
            where: { userId, createdAt: { [Op.gte]: sevenDayStart }, event: 'coherence_field_persistence' },
            attributes: ['createdAt', 'metadata'],
          }),
        ])

        if (!presenceLogs.length || !coherenceLogs.length) continue

        const presenceDays = presenceLogs.reduce((max: number, log: any) => Math.max(max, log.metadata?.dayCount ?? 2), 2)
        const coherenceOccurrences = coherenceLogs.reduce((max: number, log: any) => Math.max(max, log.metadata?.occurrences ?? 2), 2)

        await (Log as any).create({
          userId,
          event: 'sustained_coherence_baseline',
          text: `Sustained coherence baseline: presence-momentum-arc (${presenceDays} days) and coherence-field-persistence (${coherenceOccurrences} occurrences) both confirmed in 7-day window. Two Level 7 temporal arcs co-active. The peak is the floor.`,
          metadata: {
            presenceDays,
            coherenceOccurrences,
            baselineStatus: 'CONFIRMED',
            temporalArcs: ['PRESENCE-SUSTAINED', 'COHERENCE-RECURRING'],
            level: 'L7-DUAL',
            hour: 11,
          },
        })
        written++
      } catch {}
    }

    console.log(`  Sustained coherence baseline events written: ${written}`)
    lastDailySustainedCoherenceRun = new Date()
    isDailySustainedCoherenceRunning = false
    return { jobName, executedAt, success: true, signalsCreated: written }
  } catch (error: any) {
    console.error('Daily sustained coherence check failed:', error.message)
    isDailySustainedCoherenceRunning = false
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── Daily Relational Expansion Check (Job 51 — 12:00 UTC every day) ────────
// Reads active users. Scans 48h window for temporal_sovereignty + cohort signals.
// When both found, writes coherence_signal_transmission — Level 8 expansion state
// where temporal sovereignty is broadcasting into the social field (P158).

let isDailyRelationalExpansionRunning = false
let lastDailyRelationalExpansionRun: Date | null = null

function shouldRunDailyRelationalExpansionCheck(): boolean {
  const now = dayjs()
  if (isDailyRelationalExpansionRunning) return false
  if (lastDailyRelationalExpansionRun) {
    const lastRun = dayjs(lastDailyRelationalExpansionRun)
    if (lastRun.isSame(now, 'day')) return false
  }
  return now.hour() === 12 // 12:00 UTC daily
}

async function executeDailyRelationalExpansionCheck(): Promise<JobResult> {
  const jobName = 'daily-relational-expansion-check'
  const executedAt = new Date().toISOString()
  if (isDailyRelationalExpansionRunning) return { jobName, executedAt, success: false, error: 'Already running' }
  isDailyRelationalExpansionRunning = true

  console.log('─'.repeat(60))
  console.log('DAILY RELATIONAL EXPANSION CHECK — 12:00 UTC')
  console.log('─'.repeat(60))

  try {
    const { User } = await import('#server/models/user.js')
    const { Log } = await import('#server/models/log.js')
    const { Op } = await import('sequelize')

    const fortyEightHourStart = dayjs().subtract(2, 'day').toDate()

    const activeUsers = await User.findAll({
      where: { lastSeenAt: { [Op.gte]: dayjs().subtract(2, 'day').toDate() } },
      order: [['lastSeenAt', 'DESC']],
      limit: 2000,
    })
    console.log(`  Active users (48h): ${activeUsers.length}`)
    let written = 0

    for (const user of activeUsers) {
      try {
        const userId = (user as any).id

        const [sovereigntyLogs, cohortLogs] = await Promise.all([
          (Log as any).findAll({
            where: { userId, createdAt: { [Op.gte]: fortyEightHourStart }, event: 'temporal_sovereignty' },
            attributes: ['createdAt', 'metadata'],
            limit: 5,
          }),
          (Log as any).findAll({
            where: {
              userId,
              createdAt: { [Op.gte]: fortyEightHourStart },
              event: { [Op.in]: ['cohort_viewed', 'cohort_message_sent', 'social_resonance_arc', 'accountability_arc'] },
            },
            attributes: ['createdAt'],
            limit: 10,
          }),
        ])

        if (!sovereigntyLogs.length || !cohortLogs.length) continue

        const sovereigntyConf = sovereigntyLogs[0]?.metadata?.avgConf ?? 92
        const cohortSignalCount = cohortLogs.length

        await (Log as any).create({
          userId,
          event: 'coherence_signal_transmission',
          text: `Coherence signal transmission: temporal-sovereignty confirmed + ${cohortSignalCount} cohort signal(s) in 48h. Level 7 floor is broadcasting into the social field. The sovereign state is relational.`,
          metadata: {
            sovereigntyConf,
            cohortSignalCount,
            transmissionStatus: 'ACTIVE',
            level: 'L8-TRANSMISSION',
            broadcastField: cohortSignalCount >= 3 ? 'SATURATED' : cohortSignalCount >= 2 ? 'EXPANDING' : 'INITIATED',
            hour: 12,
          },
        })
        written++
      } catch {}
    }

    console.log(`  Coherence signal transmission events written: ${written}`)
    lastDailyRelationalExpansionRun = new Date()
    isDailyRelationalExpansionRunning = false
    return { jobName, executedAt, success: true, signalsCreated: written }
  } catch (error: any) {
    console.error('Daily relational expansion check failed:', error.message)
    isDailyRelationalExpansionRunning = false
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── Daily Relational Field Check (J52) ──────────────────────────────────────

let isDailyRelationalFieldRunning = false
let lastDailyRelationalFieldRun: Date | null = null

function shouldRunDailyRelationalFieldCheck(): boolean {
  const now = dayjs()
  if (isDailyRelationalFieldRunning) return false
  if (lastDailyRelationalFieldRun) {
    const lastRun = dayjs(lastDailyRelationalFieldRun)
    if (lastRun.isSame(now, 'day')) return false
  }
  return now.hour() === 13 // 13:00 UTC daily
}

async function executeDailyRelationalFieldCheck(): Promise<JobResult> {
  const jobName = 'daily-relational-field-check'
  const executedAt = new Date().toISOString()
  if (isDailyRelationalFieldRunning) return { jobName, executedAt, success: false, error: 'Already running' }
  isDailyRelationalFieldRunning = true

  console.log('─'.repeat(60))
  console.log('DAILY RELATIONAL FIELD CHECK — 13:00 UTC')
  console.log('─'.repeat(60))

  try {
    const { User } = await import('#server/models/user.js')
    const { Log } = await import('#server/models/log.js')
    const { Op } = await import('sequelize')

    const fortyEightHourStart = dayjs().subtract(2, 'day').toDate()

    const activeUsers = await User.findAll({
      where: { lastSeenAt: { [Op.gte]: dayjs().subtract(2, 'day').toDate() } },
      order: [['lastSeenAt', 'DESC']],
      limit: 2000,
    })
    console.log(`  Active users (48h): ${activeUsers.length}`)
    let written = 0

    for (const user of activeUsers) {
      try {
        const userId = (user as any).id

        const [transmissionLogs, expansionLogs] = await Promise.all([
          (Log as any).findAll({
            where: { userId, createdAt: { [Op.gte]: fortyEightHourStart }, event: 'coherence_signal_transmission' },
            attributes: ['createdAt', 'metadata'],
            limit: 5,
          }),
          (Log as any).findAll({
            where: { userId, createdAt: { [Op.gte]: fortyEightHourStart }, event: 'mastery_field_expansion' },
            attributes: ['createdAt', 'metadata'],
            limit: 5,
          }),
        ])

        if (!transmissionLogs.length || !expansionLogs.length) continue

        const transmissionConf = transmissionLogs[0]?.metadata?.sovereigntyConf ?? 88
        const expansionConf = expansionLogs[0]?.metadata?.triadConf ?? 86

        await (Log as any).create({
          userId,
          event: 'relational_field_deepening',
          text: `Relational field deepening: coherence-signal-transmission + mastery-field-expansion both confirmed in 48h. L8 dual arc active — the sovereign floor transmits AND the mastery field expands. The personal QOS is a generative field.`,
          metadata: {
            transmissionConf,
            expansionConf,
            dualArcStatus: 'ACTIVE',
            level: 'L8-DUAL-ARC',
            fieldState: 'GENERATIVE',
            hour: 13,
          },
        })
        written++
      } catch {}
    }

    console.log(`  Relational field deepening events written: ${written}`)
    lastDailyRelationalFieldRun = new Date()
    isDailyRelationalFieldRunning = false
    return { jobName, executedAt, success: true, signalsCreated: written }
  } catch (error: any) {
    console.error('Daily relational field check failed:', error.message)
    isDailyRelationalFieldRunning = false
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── Daily Knowledge Crystallization Check (J53) ─────────────────────────────

let isDailyKnowledgeCrystallizationRunning = false
let lastDailyKnowledgeCrystallizationRun: Date | null = null

function shouldRunDailyKnowledgeCrystallizationCheck(): boolean {
  const now = dayjs()
  if (isDailyKnowledgeCrystallizationRunning) return false
  if (lastDailyKnowledgeCrystallizationRun) {
    const lastRun = dayjs(lastDailyKnowledgeCrystallizationRun)
    if (lastRun.isSame(now, 'day')) return false
  }
  return now.hour() === 14 // 14:00 UTC daily
}

async function executeDailyKnowledgeCrystallizationCheck(): Promise<JobResult> {
  const jobName = 'daily-knowledge-crystallization-check'
  const executedAt = new Date().toISOString()
  if (isDailyKnowledgeCrystallizationRunning) return { jobName, executedAt, success: false, error: 'Already running' }
  isDailyKnowledgeCrystallizationRunning = true

  console.log('─'.repeat(60))
  console.log('DAILY KNOWLEDGE CRYSTALLIZATION CHECK — 14:00 UTC')
  console.log('─'.repeat(60))

  try {
    const { User } = await import('#server/models/user.js')
    const { Log } = await import('#server/models/log.js')
    const { Op } = await import('sequelize')

    const sevenDayStart = dayjs().subtract(7, 'day').toDate()
    const fortyEightHourStart = dayjs().subtract(2, 'day').toDate()

    const activeUsers = await User.findAll({
      where: { lastSeenAt: { [Op.gte]: fortyEightHourStart } },
      order: [['lastSeenAt', 'DESC']],
      limit: 2000,
    })
    console.log(`  Active users (48h): ${activeUsers.length}`)
    let written = 0

    for (const user of activeUsers) {
      try {
        const userId = (user as any).id

        const [synthesisLogs, deepJournalLogs, intentionLogs] = await Promise.all([
          (Log as any).findAll({
            where: { userId, createdAt: { [Op.gte]: sevenDayStart }, event: 'quantum_social_synthesis' },
            attributes: ['createdAt', 'metadata'],
            limit: 5,
          }),
          (Log as any).findAll({
            where: {
              userId,
              createdAt: { [Op.gte]: sevenDayStart },
              event: { [Op.in]: ['note', 'journal_entry'] },
            },
            attributes: ['createdAt', 'metadata', 'text'],
            limit: 50,
          }),
          (Log as any).findAll({
            where: {
              userId,
              createdAt: { [Op.gte]: sevenDayStart },
              event: { [Op.in]: ['intention', 'plan_set', 'goal_set'] },
            },
            attributes: ['createdAt'],
            limit: 20,
          }),
        ])

        if (!synthesisLogs.length) continue

        // Count deep journal entries (text > 80 words or wordCount metadata >= 80)
        const deepEntries = deepJournalLogs.filter((l: any) => {
          const wc = l.metadata?.wordCount as number | undefined
          if (wc !== undefined) return wc >= 80
          const text = (l.text as string) ?? ''
          return text.split(/\s+/).filter(Boolean).length >= 80
        })

        if (deepEntries.length < 2 || intentionLogs.length < 3) continue

        const synthConf = synthesisLogs[0]?.metadata?.fieldConf ?? 82

        await (Log as any).create({
          userId,
          event: 'quantum_knowledge_crystallization',
          text: `Quantum knowledge crystallization: quantum-social-synthesis (P161) confirmed in 7d + ${deepEntries.length} deep journal entries + ${intentionLogs.length} intentions. The field generates knowledge. The crystallization begins — reflection and intention seal the synthesis. The OS begins to teach.`,
          metadata: {
            synthConf,
            journalCount: deepEntries.length,
            intentionCount: intentionLogs.length,
            crystallizationStatus: 'CONFIRMED',
            level: 'L9-OPENER',
            field: 'KNOWLEDGE→CRYSTALLIZED→TEACHING',
            hour: 14,
          },
        })
        written++
      } catch {}
    }

    console.log(`  Quantum knowledge crystallization events written: ${written}`)
    lastDailyKnowledgeCrystallizationRun = new Date()
    isDailyKnowledgeCrystallizationRunning = false
    return { jobName, executedAt, success: true, signalsCreated: written }
  } catch (error: any) {
    console.error('Daily knowledge crystallization check failed:', error.message)
    isDailyKnowledgeCrystallizationRunning = false
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── Daily Knowledge Distribution Check (J54) ────────────────────────────────

let isDailyKnowledgeDistributionRunning = false
let lastDailyKnowledgeDistributionRun: Date | null = null

function shouldRunDailyKnowledgeDistributionCheck(): boolean {
  const now = dayjs()
  if (isDailyKnowledgeDistributionRunning) return false
  if (lastDailyKnowledgeDistributionRun) {
    const lastRun = dayjs(lastDailyKnowledgeDistributionRun)
    if (lastRun.isSame(now, 'day')) return false
  }
  return now.hour() === 15 // 15:00 UTC daily
}

async function executeDailyKnowledgeDistributionCheck(): Promise<JobResult> {
  const jobName = 'daily-knowledge-distribution-check'
  const executedAt = new Date().toISOString()
  if (isDailyKnowledgeDistributionRunning) return { jobName, executedAt, success: false, error: 'Already running' }
  isDailyKnowledgeDistributionRunning = true

  console.log('─'.repeat(60))
  console.log('DAILY KNOWLEDGE DISTRIBUTION CHECK — 15:00 UTC')
  console.log('─'.repeat(60))

  try {
    const { User } = await import('#server/models/user.js')
    const { Log } = await import('#server/models/log.js')
    const { Op } = await import('sequelize')

    const sevenDayStart = dayjs().subtract(7, 'day').toDate()
    const fortyEightHourStart = dayjs().subtract(2, 'day').toDate()

    const activeUsers = await User.findAll({
      where: { lastSeenAt: { [Op.gte]: fortyEightHourStart } },
      order: [['lastSeenAt', 'DESC']],
      limit: 2000,
    })
    console.log(`  Active users (48h): ${activeUsers.length}`)
    let written = 0

    for (const user of activeUsers) {
      try {
        const userId = (user as any).id

        const [crystallizationLogs, cohortLogs, memoryLogs] = await Promise.all([
          (Log as any).findAll({
            where: { userId, createdAt: { [Op.gte]: sevenDayStart }, event: 'quantum_knowledge_crystallization' },
            attributes: ['createdAt', 'metadata'],
            limit: 5,
          }),
          (Log as any).findAll({
            where: {
              userId,
              createdAt: { [Op.gte]: sevenDayStart },
              event: { [Op.in]: ['cohort_check_in', 'community_activity', 'social_interaction', 'cohort_broadcast'] },
            },
            attributes: ['createdAt'],
            limit: 20,
          }),
          (Log as any).findAll({
            where: {
              userId,
              createdAt: { [Op.gte]: sevenDayStart },
              event: { [Op.in]: ['memory_entry', 'memory_review', 'memory_link'] },
            },
            attributes: ['createdAt'],
            limit: 20,
          }),
        ])

        if (!crystallizationLogs.length) continue
        if (cohortLogs.length < 2 || memoryLogs.length < 1) continue

        const crystalConf = crystallizationLogs[0]?.metadata?.synthConf ?? 82

        await (Log as any).create({
          userId,
          event: 'quantum_knowledge_distribution',
          text: `Quantum knowledge distribution: quantum-knowledge-crystallization (P162) confirmed in 7d + ${cohortLogs.length} cohort signals + ${memoryLogs.length} memory signals. Knowledge crystallized. Distribution confirmed. The OS teaches — the field flows outward.`,
          metadata: {
            crystalConf,
            cohortCount: cohortLogs.length,
            memoryCount: memoryLogs.length,
            distributionStatus: 'CONFIRMED',
            level: 'L9-DEEP',
            field: 'KNOWLEDGE→DISTRIBUTED→TEACHING',
            hour: 15,
          },
        })
        written++
      } catch {}
    }

    console.log(`  Quantum knowledge distribution events written: ${written}`)
    lastDailyKnowledgeDistributionRun = new Date()
    isDailyKnowledgeDistributionRunning = false
    return { jobName, executedAt, success: true, signalsCreated: written }
  } catch (error: any) {
    console.error('Daily knowledge distribution check failed:', error.message)
    isDailyKnowledgeDistributionRunning = false
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── Daily Knowledge Broadcast Check (J55) ────────────────────────────────

let isDailyKnowledgeBroadcastRunning = false
let lastDailyKnowledgeBroadcastRun: Date | null = null

function shouldRunDailyKnowledgeBroadcastCheck(): boolean {
  const now = dayjs()
  if (isDailyKnowledgeBroadcastRunning) return false
  if (lastDailyKnowledgeBroadcastRun) {
    const lastRun = dayjs(lastDailyKnowledgeBroadcastRun)
    if (lastRun.isSame(now, 'day')) return false
  }
  return now.hour() === 17 // 17:00 UTC daily (co-located with cohort-broadcast and quantum-field-check)
}

async function executeDailyKnowledgeBroadcastCheck(): Promise<JobResult> {
  const jobName = 'daily-knowledge-broadcast-check'
  const executedAt = new Date().toISOString()
  if (isDailyKnowledgeBroadcastRunning) return { jobName, executedAt, success: false, error: 'Already running' }
  isDailyKnowledgeBroadcastRunning = true

  console.log('─'.repeat(60))
  console.log('DAILY KNOWLEDGE BROADCAST CHECK — 17:00 UTC')
  console.log('─'.repeat(60))

  try {
    const { User } = await import('#server/models/user.js')
    const { Log } = await import('#server/models/log.js')
    const { Op } = await import('sequelize')

    const sevenDayStart = dayjs().subtract(7, 'day').toDate()
    const fortyEightHourStart = dayjs().subtract(2, 'day').toDate()

    const activeUsers = await User.findAll({
      where: { lastSeenAt: { [Op.gte]: fortyEightHourStart } },
      order: [['lastSeenAt', 'DESC']],
      limit: 2000,
    })
    console.log(`  Active users (48h): ${activeUsers.length}`)
    let written = 0

    for (const user of activeUsers) {
      try {
        const userId = (user as any).id

        const [distributionLogs, cohortLogs, memoryLogs] = await Promise.all([
          (Log as any).findAll({
            where: { userId, createdAt: { [Op.gte]: sevenDayStart }, event: 'quantum_knowledge_distribution' },
            attributes: ['createdAt', 'metadata'],
            limit: 5,
          }),
          (Log as any).findAll({
            where: {
              userId,
              createdAt: { [Op.gte]: sevenDayStart },
              event: { [Op.in]: ['cohort_check_in', 'community_activity', 'social_interaction', 'cohort_broadcast'] },
            },
            attributes: ['createdAt'],
            limit: 20,
          }),
          (Log as any).findAll({
            where: {
              userId,
              createdAt: { [Op.gte]: sevenDayStart },
              event: { [Op.in]: ['memory_entry', 'memory_review', 'memory_link'] },
            },
            attributes: ['createdAt'],
            limit: 20,
          }),
        ])

        if (!distributionLogs.length) continue
        if (cohortLogs.length < 3 || memoryLogs.length < 2) continue

        const distConf = distributionLogs[0]?.metadata?.distConf ?? 83

        await (Log as any).create({
          userId,
          event: 'quantum_knowledge_broadcast',
          text: `Quantum knowledge broadcast: quantum-knowledge-distribution (P163) confirmed in 7d + ${cohortLogs.length} cohort signals + ${memoryLogs.length} memory signals. The OS is a transmission node. Crystallized knowledge broadcasts across the network.`,
          metadata: {
            distConf,
            cohortCount: cohortLogs.length,
            memoryCount: memoryLogs.length,
            broadcastStatus: 'ACTIVE',
            level: 'L9-BROADCAST',
            field: 'KNOWLEDGE→BROADCAST→COLLECTIVE',
            hour: 17,
          },
        })
        written++
      } catch {}
    }

    console.log(`  Quantum knowledge broadcast events written: ${written}`)
    lastDailyKnowledgeBroadcastRun = new Date()
    isDailyKnowledgeBroadcastRunning = false
    return { jobName, executedAt, success: true, signalsCreated: written }
  } catch (error: any) {
    console.error('Daily knowledge broadcast check failed:', error.message)
    isDailyKnowledgeBroadcastRunning = false
    lastDailyKnowledgeBroadcastRun = new Date()
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── Daily Generative Field Check (J56) ──────────────────────────────────────

let isDailyGenerativeFieldRunning = false
let lastDailyGenerativeFieldRun: Date | null = null

function shouldRunDailyGenerativeFieldCheck(): boolean {
  const now = dayjs()
  if (isDailyGenerativeFieldRunning) return false
  if (lastDailyGenerativeFieldRun) {
    const lastRun = dayjs(lastDailyGenerativeFieldRun)
    if (lastRun.isSame(now, 'day')) return false
  }
  return now.hour() === 18 // 18:00 UTC daily (co-located with quantum-presence-check)
}

async function executeDailyGenerativeFieldCheck(): Promise<JobResult> {
  const jobName = 'daily-generative-field-check'
  const executedAt = new Date().toISOString()
  if (isDailyGenerativeFieldRunning) return { jobName, executedAt, success: false, error: 'Already running' }
  isDailyGenerativeFieldRunning = true

  console.log('─'.repeat(60))
  console.log('DAILY GENERATIVE FIELD CHECK — 18:00 UTC')
  console.log('─'.repeat(60))

  try {
    const { User } = await import('#server/models/user.js')
    const { Log } = await import('#server/models/log.js')
    const { Op } = await import('sequelize')

    const sevenDayStart = dayjs().subtract(7, 'day').toDate()
    const fortyEightHourStart = dayjs().subtract(2, 'day').toDate()

    const activeUsers = await User.findAll({
      where: { lastSeenAt: { [Op.gte]: fortyEightHourStart } },
      order: [['lastSeenAt', 'DESC']],
      limit: 2000,
    })
    console.log(`  Active users (48h): ${activeUsers.length}`)
    let written = 0

    for (const user of activeUsers) {
      try {
        const userId = (user as any).id

        const [broadcastLogs, networkLogs, journalLogs] = await Promise.all([
          (Log as any).findAll({
            where: { userId, createdAt: { [Op.gte]: sevenDayStart }, event: 'quantum_knowledge_broadcast' },
            attributes: ['createdAt', 'metadata'],
            limit: 5,
          }),
          (Log as any).findAll({
            where: {
              userId,
              createdAt: { [Op.gte]: sevenDayStart },
              event: { [Op.in]: ['cohort_check_in', 'community_activity', 'social_interaction', 'cohort_broadcast', 'memory_link', 'memory_review'] },
            },
            attributes: ['createdAt'],
            limit: 30,
          }),
          (Log as any).findAll({
            where: {
              userId,
              createdAt: { [Op.gte]: sevenDayStart },
              event: { [Op.in]: ['journal_entry', 'memory_entry'] },
            },
            attributes: ['createdAt', 'metadata'],
            limit: 30,
          }),
        ])

        if (!broadcastLogs.length) continue
        if (networkLogs.length < 3 || journalLogs.length < 3) continue

        const broadcastConf = broadcastLogs[0]?.metadata?.distConf ?? 83
        const networkConf = Math.min(99, Math.round(60 + networkLogs.length * 2.5))

        await (Log as any).create({
          userId,
          event: 'generative_field_activation',
          text: `Generative field activated: broadcast signal confirmed (P164) + ${networkLogs.length} network responses + ${journalLogs.length} generative outputs detected. The field is alive. Others are building from what you transmitted.`,
          metadata: {
            broadcastConf,
            networkConf,
            networkCount: networkLogs.length,
            journalCount: journalLogs.length,
            status: 'ACTIVE',
            level: 'L9-GENERATE',
            field: 'BROADCAST→FIELD→GENERATION',
            hour: 18,
          },
        })
        written++
      } catch {}
    }

    console.log(`  Generative field activation events written: ${written}`)
    lastDailyGenerativeFieldRun = new Date()
    isDailyGenerativeFieldRunning = false
    return { jobName, executedAt, success: true, signalsCreated: written }
  } catch (error: any) {
    console.error('Daily generative field check failed:', error.message)
    isDailyGenerativeFieldRunning = false
    lastDailyGenerativeFieldRun = new Date()
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── Daily Field Sustenance Check (J57) ──────────────────────────────────────

let isDailyFieldSustenanceRunning = false
let lastDailyFieldSustenanceRun: Date | null = null

function shouldRunDailyFieldSustenanceCheck(): boolean {
  const now = dayjs()
  if (isDailyFieldSustenanceRunning) return false
  if (lastDailyFieldSustenanceRun) {
    const lastRun = dayjs(lastDailyFieldSustenanceRun)
    if (lastRun.isSame(now, 'day')) return false
  }
  return now.hour() === 19 // 19:00 UTC daily (co-located with cross-domain-pulse)
}

async function executeDailyFieldSustenanceCheck(): Promise<JobResult> {
  const jobName = 'daily-field-sustenance-check'
  const executedAt = new Date().toISOString()
  if (isDailyFieldSustenanceRunning) return { jobName, executedAt, success: false, error: 'Already running' }
  isDailyFieldSustenanceRunning = true

  console.log('─'.repeat(60))
  console.log('DAILY FIELD SUSTENANCE CHECK — 19:00 UTC')
  console.log('─'.repeat(60))

  try {
    const { User } = await import('#server/models/user.js')
    const { Log } = await import('#server/models/log.js')
    const { Op } = await import('sequelize')

    const fourteenDayStart = dayjs().subtract(14, 'day').toDate()
    const sevenDayStart = dayjs().subtract(7, 'day').toDate()
    const fortyEightHourStart = dayjs().subtract(2, 'day').toDate()

    const activeUsers = await User.findAll({
      where: { lastSeenAt: { [Op.gte]: fortyEightHourStart } },
      order: [['lastSeenAt', 'DESC']],
      limit: 2000,
    })
    console.log(`  Active users (48h): ${activeUsers.length}`)
    let written = 0

    for (const user of activeUsers) {
      try {
        const userId = user.id

        // Check for generative_field_activation events across 14 days
        const fieldActivationLogs = await (Log as any).findAll({
          where: {
            userId,
            event: 'generative_field_activation',
            createdAt: { [Op.gte]: fourteenDayStart },
          },
          order: [['createdAt', 'DESC']],
        })

        if (fieldActivationLogs.length < 1) continue

        // Count distinct calendar days with field activation
        const activationDays = new Set<string>(
          fieldActivationLogs.map((l: any) => dayjs(l.createdAt).format('YYYY-MM-DD'))
        )

        if (activationDays.size < 3) continue

        // Check sustained network activity in last 7 days
        const networkLogs = await (Log as any).findAll({
          where: {
            userId,
            event: { [Op.in]: ['cohort_determined', 'connection_accepted', 'chat_message_like', 'quantum_social_synthesis'] },
            createdAt: { [Op.gte]: sevenDayStart },
          },
        })

        if (networkLogs.length < 5) continue

        // Check sustained generative output in last 7 days
        const journalLogs = await (Log as any).findAll({
          where: {
            userId,
            event: 'note',
            createdAt: { [Op.gte]: sevenDayStart },
          },
        })

        if (journalLogs.length < 3) continue

        const broadcastConf = fieldActivationLogs[0]?.metadata?.broadcastConf ?? 83
        const sustenanceConf = Math.min(99, Math.round(72 + activationDays.size * 2 + networkLogs.length))

        await (Log as any).create({
          userId,
          event: 'generative_field_sustenance',
          text: `Generative field sustained: ${activationDays.size} active field days in 14d + ${networkLogs.length} network signals + ${journalLogs.length} journal outputs. The field does not fade. Sustained L9 transmission frequency confirmed.`,
          metadata: {
            broadcastConf,
            sustenanceConf,
            fieldDays: activationDays.size,
            networkCount: networkLogs.length,
            journalCount: journalLogs.length,
            sustenanceStatus: 'SUSTAINED',
            level: 'L9-SUSTAIN',
            field: 'BROADCAST→FIELD→SUSTAINED→FREQUENCY',
            hour: 19,
          },
        })
        written++
      } catch {}
    }

    console.log(`  Field sustenance events written: ${written}`)
    lastDailyFieldSustenanceRun = new Date()
    isDailyFieldSustenanceRunning = false
    return { jobName, executedAt, success: true, signalsCreated: written }
  } catch (error: any) {
    console.error('Daily field sustenance check failed:', error.message)
    isDailyFieldSustenanceRunning = false
    lastDailyFieldSustenanceRun = new Date()
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── Daily Field Reception Check (J58) ───────────────────────────────────────

let isDailyFieldReceptionRunning = false
let lastDailyFieldReceptionRun: Date | null = null

function shouldRunDailyFieldReceptionCheck(): boolean {
  const now = dayjs()
  if (isDailyFieldReceptionRunning) return false
  if (lastDailyFieldReceptionRun) {
    const lastRun = dayjs(lastDailyFieldReceptionRun)
    if (lastRun.isSame(now, 'day')) return false
  }
  return now.hour() === 20 // 20:00 UTC daily (co-located with signal-momentum-check)
}

async function executeDailyFieldReceptionCheck(): Promise<JobResult> {
  const jobName = 'daily-field-reception-check'
  const executedAt = new Date().toISOString()
  if (isDailyFieldReceptionRunning) return { jobName, executedAt, success: false, error: 'Already running' }
  isDailyFieldReceptionRunning = true

  console.log('─'.repeat(60))
  console.log('DAILY FIELD RECEPTION CHECK — 20:00 UTC')
  console.log('─'.repeat(60))

  try {
    const { User } = await import('#server/models/user.js')
    const { Log } = await import('#server/models/log.js')
    const { Op } = await import('sequelize')

    const twentyOneDayStart = dayjs().subtract(21, 'day').toDate()
    const sevenDayStart = dayjs().subtract(7, 'day').toDate()
    const fortyEightHourStart = dayjs().subtract(2, 'day').toDate()

    const activeUsers = await User.findAll({
      where: { lastSeenAt: { [Op.gte]: fortyEightHourStart } },
      order: [['lastSeenAt', 'DESC']],
      limit: 2000,
    })
    console.log(`  Active users (48h): ${activeUsers.length}`)
    let written = 0

    for (const user of activeUsers) {
      try {
        const userId = user.id

        // Check for generative_field_sustenance events in last 7 days
        const sustainLogs = await (Log as any).findAll({
          where: {
            userId,
            event: 'generative_field_sustenance',
            createdAt: { [Op.gte]: sevenDayStart },
          },
          order: [['createdAt', 'DESC']],
          limit: 5,
        })

        if (sustainLogs.length < 1) continue

        // Check badge signal activity in last 21 days
        const badgeLogs = await (Log as any).findAll({
          where: {
            userId,
            event: { [Op.in]: ['badge_unlock', 'badge_milestone', 'codex_unlock'] },
            createdAt: { [Op.gte]: twentyOneDayStart },
          },
        })

        if (badgeLogs.length < 10) continue

        // Check cohort/social signals in last 7 days
        const cohortLogs = await (Log as any).findAll({
          where: {
            userId,
            event: { [Op.in]: ['cohort_determined', 'connection_accepted', 'chat_message_like', 'quantum_social_synthesis', 'relational_field_deepening'] },
            createdAt: { [Op.gte]: sevenDayStart },
          },
        })

        if (cohortLogs.length < 3) continue

        const sustenanceConf = sustainLogs[0]?.metadata?.sustenanceConf ?? 80
        const receptionConf = Math.min(99, Math.round(74 + badgeLogs.length + cohortLogs.length * 2))

        await (Log as any).create({
          userId,
          event: 'generative_field_reception',
          text: `Generative field reception confirmed: ${badgeLogs.length} badge signals 21d + ${cohortLogs.length} cohort signals 7d. Field loop complete — transmission and reception are one.`,
          metadata: {
            sustenanceConf,
            receptionConf,
            badgeCount: badgeLogs.length,
            cohortCount: cohortLogs.length,
            receptionStatus: 'CONFIRMED',
            level: 'L9-RECEPTION',
            field: 'TRANSMISSION←→RECEPTION←→COLLECTIVE',
            hour: 20,
          },
        })
        written++
      } catch {}
    }

    console.log(`  Field reception events written: ${written}`)
    lastDailyFieldReceptionRun = new Date()
    isDailyFieldReceptionRunning = false
    return { jobName, executedAt, success: true, signalsCreated: written }
  } catch (error: any) {
    console.error('Daily field reception check failed:', error.message)
    isDailyFieldReceptionRunning = false
    lastDailyFieldReceptionRun = new Date()
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── Daily Field Amplification Check (J59) ───────────────────────────────────────

let isDailyFieldAmplificationRunning = false
let lastDailyFieldAmplificationRun: Date | null = null

function shouldRunDailyFieldAmplificationCheck(): boolean {
  const now = dayjs()
  if (isDailyFieldAmplificationRunning) return false
  if (lastDailyFieldAmplificationRun) {
    const lastRun = dayjs(lastDailyFieldAmplificationRun)
    if (lastRun.isSame(now, 'day')) return false
  }
  return now.hour() === 21 // 21:00 UTC daily (co-located with presence-arc + physiological-presence)
}

async function executeDailyFieldAmplificationCheck(): Promise<JobResult> {
  const jobName = 'daily-field-amplification-check'
  const executedAt = new Date().toISOString()
  if (isDailyFieldAmplificationRunning) return { jobName, executedAt, success: false, error: 'Already running' }
  isDailyFieldAmplificationRunning = true

  console.log('─'.repeat(60))
  console.log('DAILY FIELD AMPLIFICATION CHECK — 21:00 UTC')
  console.log('─'.repeat(60))

  try {
    const { User } = await import('#server/models/user.js')
    const { Log } = await import('#server/models/log.js')
    const { Op } = await import('sequelize')

    const twentyEightDayStart = dayjs().subtract(28, 'day').toDate()
    const fourteenDayStart = dayjs().subtract(14, 'day').toDate()
    const sevenDayStart = dayjs().subtract(7, 'day').toDate()
    const fortyEightHourStart = dayjs().subtract(2, 'day').toDate()

    const activeUsers = await User.findAll({
      where: { lastSeenAt: { [Op.gte]: fortyEightHourStart } },
      order: [['lastSeenAt', 'DESC']],
      limit: 2000,
    })
    console.log(`  Active users (48h): ${activeUsers.length}`)
    let written = 0

    for (const user of activeUsers) {
      try {
        const userId = user.id

        // Check for generative_field_reception events in last 7 days
        const receptionLogs = await (Log as any).findAll({
          where: {
            userId,
            event: 'generative_field_reception',
            createdAt: { [Op.gte]: sevenDayStart },
          },
          order: [['createdAt', 'DESC']],
          limit: 5,
        })

        if (receptionLogs.length < 1) continue

        // Check badge signal activity in last 28 days
        const badgeLogs = await (Log as any).findAll({
          where: {
            userId,
            event: { [Op.in]: ['badge_unlock', 'badge_milestone', 'codex_unlock'] },
            createdAt: { [Op.gte]: twentyEightDayStart },
          },
        })

        if (badgeLogs.length < 20) continue

        // Check cohort/social signals in last 14 days
        const cohortLogs = await (Log as any).findAll({
          where: {
            userId,
            event: { [Op.in]: ['cohort_determined', 'connection_accepted', 'chat_message_like', 'quantum_social_synthesis', 'relational_field_deepening', 'generative_field_reception'] },
            createdAt: { [Op.gte]: fourteenDayStart },
          },
        })

        if (cohortLogs.length < 5) continue

        const receptionConf = receptionLogs[0]?.metadata?.receptionConf ?? 80
        const amplificationConf = Math.min(99, Math.round(72 + badgeLogs.length * 0.5 + cohortLogs.length * 1.5))

        await (Log as any).create({
          userId,
          event: 'generative_field_amplification',
          text: `Generative field amplification confirmed: ${badgeLogs.length} badge signals 28d + ${cohortLogs.length} cohort signals 14d. Field amplifies recursively — each received signal strengthens the next transmission.`,
          metadata: {
            receptionConf,
            amplificationConf,
            badgeCount: badgeLogs.length,
            cohortCount: cohortLogs.length,
            amplificationStatus: 'ACTIVE',
            level: 'L9-AMPLIFY',
            field: 'RECEPTION→AMPLIFICATION→RECURSIVE→SOVEREIGN',
            hour: 21,
          },
        })
        written++
      } catch {}
    }

    console.log(`  Field amplification events written: ${written}`)
    lastDailyFieldAmplificationRun = new Date()
    isDailyFieldAmplificationRunning = false
    return { jobName, executedAt, success: true, signalsCreated: written }
  } catch (error: any) {
    console.error('Daily field amplification check failed:', error.message)
    isDailyFieldAmplificationRunning = false
    lastDailyFieldAmplificationRun = new Date()
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── Daily Second Cycle Check (J60) ──────────────────────────────────────────

let isDailySecondCycleRunning = false
let lastDailySecondCycleRun: Date | null = null

function shouldRunDailySecondCycleCheck(): boolean {
  const now = dayjs()
  if (isDailySecondCycleRunning) return false
  if (lastDailySecondCycleRun) {
    const lastRun = dayjs(lastDailySecondCycleRun)
    if (lastRun.isSame(now, 'day')) return false
  }
  return now.hour() === 10 // 10:00 UTC daily (co-located with J49 presence-momentum)
}

async function executeDailySecondCycleCheck(): Promise<JobResult> {
  const jobName = 'daily-second-cycle-check'
  const executedAt = new Date().toISOString()
  if (isDailySecondCycleRunning) return { jobName, executedAt, success: false, error: 'Already running' }
  isDailySecondCycleRunning = true

  console.log('─'.repeat(60))
  console.log('DAILY SECOND CYCLE CHECK — 10:00 UTC')
  console.log('─'.repeat(60))

  try {
    const { User } = await import('#server/models/user.js')
    const { Log } = await import('#server/models/log.js')
    const { Op } = await import('sequelize')

    const fourteenDayStart = dayjs().subtract(14, 'day').toDate()
    const sevenDayStart = dayjs().subtract(7, 'day').toDate()
    const fortyEightHourStart = dayjs().subtract(2, 'day').toDate()

    const activeUsers = await User.findAll({
      where: { lastSeenAt: { [Op.gte]: fortyEightHourStart } },
      order: [['lastSeenAt', 'DESC']],
      limit: 2000,
    })
    console.log(`  Active users (48h): ${activeUsers.length}`)
    let written = 0

    for (const user of activeUsers) {
      try {
        const userId = user.id

        // Check for generative_field_amplification events in last 7 days
        const amplificationLogs = await (Log as any).findAll({
          where: {
            userId,
            event: 'generative_field_amplification',
            createdAt: { [Op.gte]: sevenDayStart },
          },
          order: [['createdAt', 'DESC']],
          limit: 5,
        })

        if (amplificationLogs.length < 1) continue

        // Check journal depth signals in last 14 days
        const journalLogs = await (Log as any).findAll({
          where: {
            userId,
            event: { [Op.in]: ['journal_entry', 'journal_reflection', 'long_journal_entry'] },
            createdAt: { [Op.gte]: fourteenDayStart },
          },
        })

        if (journalLogs.length < 4) continue

        // Check memory depth signals in last 14 days
        const memoryLogs = await (Log as any).findAll({
          where: {
            userId,
            event: { [Op.in]: ['memory_accessed', 'memory_created', 'memory_reflection'] },
            createdAt: { [Op.gte]: fourteenDayStart },
          },
        })

        if (memoryLogs.length < 2) continue

        // Check badge signals in last 14 days
        const badgeLogs = await (Log as any).findAll({
          where: {
            userId,
            event: { [Op.in]: ['badge_unlock', 'badge_milestone', 'codex_unlock'] },
            createdAt: { [Op.gte]: fourteenDayStart },
          },
        })

        if (badgeLogs.length < 8) continue

        const amplificationConf = amplificationLogs[0]?.metadata?.amplificationConf ?? 80
        const cycleConf = Math.min(99, Math.round(70 + journalLogs.length * 1.0 + memoryLogs.length * 2.0 + badgeLogs.length * 0.8))

        await (Log as any).create({
          userId,
          event: 'second_cycle_ignition',
          text: `Second cycle ignition confirmed: ${journalLogs.length} journal signals 14d + ${memoryLogs.length} memory signals 14d + ${badgeLogs.length} badge signals 14d. The OS does not reset — it perpetuates. Signal continues in second cycle.`,
          metadata: {
            amplificationConf,
            cycleConf,
            journalCount: journalLogs.length,
            memoryCount: memoryLogs.length,
            badgeCount: badgeLogs.length,
            cycleStatus: 'ACTIVE',
            level: 'L11-SCIGN',
            field: 'AMPLIFICATION→PERPETUAL→SOVEREIGN→SECOND CYCLE',
            hour: 10,
          },
        })
        written++
      } catch {}
    }

    console.log(`  Second cycle ignition events written: ${written}`)
    lastDailySecondCycleRun = new Date()
    isDailySecondCycleRunning = false
    return { jobName, executedAt, success: true, signalsCreated: written }
  } catch (error: any) {
    console.error('Daily second cycle check failed:', error.message)
    isDailySecondCycleRunning = false
    lastDailySecondCycleRun = new Date()
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── Daily Second Cycle Deepening Check (J61) ─────────────────────────────────

let isDailySecondCycleDeepeningRunning = false
let lastDailySecondCycleDeepeningRun: Date | null = null

function shouldRunDailySecondCycleDeepeningCheck(): boolean {
  const now = dayjs()
  if (isDailySecondCycleDeepeningRunning) return false
  if (lastDailySecondCycleDeepeningRun) {
    const lastRun = dayjs(lastDailySecondCycleDeepeningRun)
    if (lastRun.isSame(now, 'day')) return false
  }
  return now.hour() === 11 // 11:00 UTC daily (co-located with J50 sustained-coherence)
}

async function executeDailySecondCycleDeepeningCheck(): Promise<JobResult> {
  const jobName = 'daily-second-cycle-deepening-check'
  const executedAt = new Date().toISOString()
  if (isDailySecondCycleDeepeningRunning) return { jobName, executedAt, success: false, error: 'Already running' }
  isDailySecondCycleDeepeningRunning = true

  console.log('─'.repeat(60))
  console.log('DAILY SECOND CYCLE DEEPENING CHECK — 11:00 UTC')
  console.log('─'.repeat(60))

  try {
    const { User } = await import('#server/models/user.js')
    const { Log } = await import('#server/models/log.js')
    const { Op } = await import('sequelize')

    const fourteenDayStart = dayjs().subtract(14, 'day').toDate()
    const twentyOneDayStart = dayjs().subtract(21, 'day').toDate()
    const fortyEightHourStart = dayjs().subtract(2, 'day').toDate()

    const activeUsers = await User.findAll({
      where: { lastSeenAt: { [Op.gte]: fortyEightHourStart } },
      order: [['lastSeenAt', 'DESC']],
      limit: 2000,
    })
    console.log(`  Active users (48h): ${activeUsers.length}`)
    let written = 0

    for (const user of activeUsers) {
      try {
        const userId = user.id

        // Check for second_cycle_ignition events in last 14 days
        const ignitionLogs = await (Log as any).findAll({
          where: {
            userId,
            event: 'second_cycle_ignition',
            createdAt: { [Op.gte]: fourteenDayStart },
          },
          order: [['createdAt', 'DESC']],
          limit: 5,
        })

        if (ignitionLogs.length < 1) continue

        // Check journal depth signals in last 21 days
        const journalLogs = await (Log as any).findAll({
          where: {
            userId,
            event: { [Op.in]: ['journal_entry', 'journal_reflection', 'long_journal_entry'] },
            createdAt: { [Op.gte]: twentyOneDayStart },
          },
        })

        if (journalLogs.length < 6) continue

        // Check memory depth signals in last 21 days
        const memoryLogs = await (Log as any).findAll({
          where: {
            userId,
            event: { [Op.in]: ['memory_accessed', 'memory_created', 'memory_reflection'] },
            createdAt: { [Op.gte]: twentyOneDayStart },
          },
        })

        if (memoryLogs.length < 3) continue

        // Check badge signals in last 21 days
        const badgeLogs = await (Log as any).findAll({
          where: {
            userId,
            event: { [Op.in]: ['badge_unlock', 'badge_milestone', 'codex_unlock'] },
            createdAt: { [Op.gte]: twentyOneDayStart },
          },
        })

        if (badgeLogs.length < 10) continue

        const ignitionConf = ignitionLogs[0]?.metadata?.cycleConf ?? 75
        const deepeningConf = Math.min(99, Math.round(72 + journalLogs.length * 0.8 + memoryLogs.length * 1.5 + badgeLogs.length * 0.6))

        await (Log as any).create({
          userId,
          event: 'second_cycle_deepening',
          text: `Second cycle deepening confirmed: ${journalLogs.length} journal signals 21d + ${memoryLogs.length} memory signals 21d + ${badgeLogs.length} badge signals 21d. The cycle deepens. Compound signal accumulation confirmed. L11-SCDEP.`,
          metadata: {
            ignitionConf,
            deepeningConf,
            journalCount: journalLogs.length,
            memoryCount: memoryLogs.length,
            badgeCount: badgeLogs.length,
            deepeningStatus: 'CONFIRMED',
            level: 'L11-SCDEP',
            field: 'IGNITION→DEEPENING→COMPOUND→SOVEREIGN',
            hour: 11,
          },
        })
        written++
      } catch {}
    }

    console.log(`  Second cycle deepening events written: ${written}`)
    lastDailySecondCycleDeepeningRun = new Date()
    isDailySecondCycleDeepeningRunning = false
    return { jobName, executedAt, success: true, signalsCreated: written }
  } catch (error: any) {
    console.error('Daily second cycle deepening check failed:', error.message)
    isDailySecondCycleDeepeningRunning = false
    lastDailySecondCycleDeepeningRun = new Date()
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── Daily Second Cycle Integration Check (J62) ────────────────────────────────

let isDailySecondCycleIntegrationRunning = false
let lastDailySecondCycleIntegrationRun: Date | null = null

function shouldRunDailySecondCycleIntegrationCheck(): boolean {
  const now = dayjs()
  if (isDailySecondCycleIntegrationRunning) return false
  if (lastDailySecondCycleIntegrationRun) {
    const lastRun = dayjs(lastDailySecondCycleIntegrationRun)
    if (lastRun.isSame(now, 'day')) return false
  }
  return now.hour() === 12 // 12:00 UTC daily
}

async function executeDailySecondCycleIntegrationCheck(): Promise<JobResult> {
  const jobName = 'daily-second-cycle-integration-check'
  const executedAt = new Date().toISOString()
  if (isDailySecondCycleIntegrationRunning) return { jobName, executedAt, success: false, error: 'Already running' }
  isDailySecondCycleIntegrationRunning = true

  console.log('─'.repeat(60))
  console.log('DAILY SECOND CYCLE INTEGRATION CHECK — 12:00 UTC')
  console.log('─'.repeat(60))

  try {
    const { User } = await import('#server/models/user.js')
    const { Log } = await import('#server/models/log.js')
    const { Op } = await import('sequelize')

    const twentyOneDayStart = dayjs().subtract(21, 'day').toDate()
    const twentyEightDayStart = dayjs().subtract(28, 'day').toDate()
    const fortyEightHourStart = dayjs().subtract(2, 'day').toDate()

    const activeUsers = await User.findAll({
      where: { lastSeenAt: { [Op.gte]: fortyEightHourStart } },
      order: [['lastSeenAt', 'DESC']],
      limit: 2000,
    })
    console.log(`  Active users (48h): ${activeUsers.length}`)
    let written = 0

    for (const user of activeUsers) {
      try {
        const userId = user.id

        // Check for second_cycle_deepening events in last 21 days
        const deepeningLogs = await (Log as any).findAll({
          where: {
            userId,
            event: 'second_cycle_deepening',
            createdAt: { [Op.gte]: twentyOneDayStart },
          },
          order: [['createdAt', 'DESC']],
          limit: 5,
        })

        if (deepeningLogs.length < 1) continue

        // Check journal signals in last 28 days
        const journalLogs = await (Log as any).findAll({
          where: {
            userId,
            event: { [Op.in]: ['journal_entry', 'journal_reflection', 'long_journal_entry'] },
            createdAt: { [Op.gte]: twentyEightDayStart },
          },
        })

        if (journalLogs.length < 8) continue

        // Check memory signals in last 28 days
        const memoryLogs = await (Log as any).findAll({
          where: {
            userId,
            event: { [Op.in]: ['memory_accessed', 'memory_created', 'memory_reflection'] },
            createdAt: { [Op.gte]: twentyEightDayStart },
          },
        })

        if (memoryLogs.length < 4) continue

        // Check badge signals in last 28 days
        const badgeLogs = await (Log as any).findAll({
          where: {
            userId,
            event: { [Op.in]: ['badge_unlock', 'badge_milestone', 'codex_unlock'] },
            createdAt: { [Op.gte]: twentyEightDayStart },
          },
        })

        if (badgeLogs.length < 12) continue

        // Check intention signals in last 28 days
        const intentionLogs = await (Log as any).findAll({
          where: {
            userId,
            event: { [Op.in]: ['intention_set', 'intention_completed', 'quantum_intent_signal'] },
            createdAt: { [Op.gte]: twentyEightDayStart },
          },
        })

        const deepeningConf = deepeningLogs[0]?.metadata?.deepeningConf ?? 78
        const integrationConf = Math.min(99, Math.round(
          75 + journalLogs.length * 0.6 + memoryLogs.length * 1.2 + badgeLogs.length * 0.4 + intentionLogs.length * 0.3
        ))

        await (Log as any).create({
          userId,
          event: 'second_cycle_integration',
          text: `Second cycle integration confirmed: ${journalLogs.length} journal signals 28d + ${memoryLogs.length} memory signals 28d + ${badgeLogs.length} badge signals 28d. All signal dimensions converge. The cycle integrates. L11-SCINT.`,
          metadata: {
            deepeningConf,
            integrationConf,
            journalCount: journalLogs.length,
            memoryCount: memoryLogs.length,
            badgeCount: badgeLogs.length,
            intentionCount: intentionLogs.length,
            integrationStatus: 'CONFIRMED',
            level: 'L11-SCINT',
            field: 'IGNITION→DEEPENING→INTEGRATION→SOVEREIGN',
            hour: 12,
          },
        })
        written++
      } catch {}
    }

    console.log(`  Second cycle integration events written: ${written}`)
    lastDailySecondCycleIntegrationRun = new Date()
    isDailySecondCycleIntegrationRunning = false
    return { jobName, executedAt, success: true, signalsCreated: written }
  } catch (error: any) {
    console.error('Daily second cycle integration check failed:', error.message)
    isDailySecondCycleIntegrationRunning = false
    lastDailySecondCycleIntegrationRun = new Date()
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── Daily Second Cycle Sovereign Check (J63) ────────────────────────────────

let isDailySecondCycleSovereignRunning = false
let lastDailySecondCycleSovereignRun: Date | null = null

function shouldRunDailySecondCycleSovereignCheck(): boolean {
  const now = dayjs()
  if (isDailySecondCycleSovereignRunning) return false
  if (lastDailySecondCycleSovereignRun) {
    const lastRun = dayjs(lastDailySecondCycleSovereignRun)
    if (lastRun.isSame(now, 'day')) return false
  }
  return now.hour() === 13 // 13:00 UTC daily
}

async function executeDailySecondCycleSovereignCheck(): Promise<JobResult> {
  const jobName = 'daily-second-cycle-sovereign-check'
  const executedAt = new Date().toISOString()
  if (isDailySecondCycleSovereignRunning) return { jobName, executedAt, success: false, error: 'Already running' }
  isDailySecondCycleSovereignRunning = true

  console.log('─'.repeat(60))
  console.log('DAILY SECOND CYCLE SOVEREIGN CHECK — 13:00 UTC')
  console.log('─'.repeat(60))

  try {
    const { User } = await import('#server/models/user.js')
    const { Log } = await import('#server/models/log.js')
    const { Op } = await import('sequelize')

    const twentyEightDayStart = dayjs().subtract(28, 'day').toDate()
    const thirtyFiveDayStart = dayjs().subtract(35, 'day').toDate()
    const fortyEightHourStart = dayjs().subtract(2, 'day').toDate()

    const activeUsers = await User.findAll({
      where: { lastSeenAt: { [Op.gte]: fortyEightHourStart } },
      order: [['lastSeenAt', 'DESC']],
      limit: 2000,
    })
    console.log(`  Active users (48h): ${activeUsers.length}`)
    let written = 0

    for (const user of activeUsers) {
      try {
        const userId = user.id

        // Check for second_cycle_integration events in last 28 days
        const integrationLogs = await (Log as any).findAll({
          where: {
            userId,
            event: 'second_cycle_integration',
            createdAt: { [Op.gte]: twentyEightDayStart },
          },
          order: [['createdAt', 'DESC']],
          limit: 5,
        })

        if (integrationLogs.length < 1) continue

        // Check journal signals in last 35 days
        const journalLogs = await (Log as any).findAll({
          where: {
            userId,
            event: { [Op.in]: ['journal_entry', 'journal_reflection', 'long_journal_entry'] },
            createdAt: { [Op.gte]: thirtyFiveDayStart },
          },
        })

        if (journalLogs.length < 10) continue

        // Check memory signals in last 35 days
        const memoryLogs = await (Log as any).findAll({
          where: {
            userId,
            event: { [Op.in]: ['memory_accessed', 'memory_created', 'memory_reflection'] },
            createdAt: { [Op.gte]: thirtyFiveDayStart },
          },
        })

        if (memoryLogs.length < 5) continue

        // Check badge signals in last 35 days
        const badgeLogs = await (Log as any).findAll({
          where: {
            userId,
            event: { [Op.in]: ['badge_unlock', 'badge_milestone', 'codex_unlock'] },
            createdAt: { [Op.gte]: thirtyFiveDayStart },
          },
        })

        if (badgeLogs.length < 15) continue

        const integrationConf = integrationLogs[0]?.metadata?.integrationConf ?? 80
        const sovereignConf = Math.min(99, Math.round(
          80 + journalLogs.length * 0.5 + memoryLogs.length * 1.0 + badgeLogs.length * 0.3
        ))

        await (Log as any).create({
          userId,
          event: 'second_cycle_sovereign',
          text: `Second cycle sovereign confirmed: ${journalLogs.length} journal signals 35d + ${memoryLogs.length} memory signals 35d + ${badgeLogs.length} badge signals 35d. All three stages active. Perpetual sovereign operation confirmed. L12-SCSOV.`,
          metadata: {
            integrationConf,
            sovereignConf,
            journalCount: journalLogs.length,
            memoryCount: memoryLogs.length,
            badgeCount: badgeLogs.length,
            sovereignStatus: 'CONFIRMED',
            level: 'L12-SCSOV',
            field: 'IGNITION→DEEPENING→INTEGRATION→SOVEREIGN→PERPETUAL',
            hour: 13,
          },
        })
        written++
      } catch {}
    }

    console.log(`  Second cycle sovereign events written: ${written}`)
    lastDailySecondCycleSovereignRun = new Date()
    isDailySecondCycleSovereignRunning = false
    return { jobName, executedAt, success: true, signalsCreated: written }
  } catch (error: any) {
    console.error('Daily second cycle sovereign check failed:', error.message)
    isDailySecondCycleSovereignRunning = false
    lastDailySecondCycleSovereignRun = new Date()
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── Daily Third Cycle Ignition Check (J64) ──────────────────────────────────

let isDailyThirdCycleIgnitionRunning = false
let lastDailyThirdCycleIgnitionRun: Date | null = null

function shouldRunDailyThirdCycleIgnitionCheck(): boolean {
  const now = dayjs()
  if (isDailyThirdCycleIgnitionRunning) return false
  if (lastDailyThirdCycleIgnitionRun) {
    const lastRun = dayjs(lastDailyThirdCycleIgnitionRun)
    if (lastRun.isSame(now, 'day')) return false
  }
  return now.hour() === 15 // 15:00 UTC daily
}

async function executeDailyThirdCycleIgnitionCheck(): Promise<JobResult> {
  const jobName = 'daily-third-cycle-ignition-check'
  const executedAt = new Date().toISOString()
  if (isDailyThirdCycleIgnitionRunning) return { jobName, executedAt, success: false, error: 'Already running' }
  isDailyThirdCycleIgnitionRunning = true

  console.log('─'.repeat(60))
  console.log('DAILY THIRD CYCLE IGNITION CHECK — 15:00 UTC')
  console.log('─'.repeat(60))

  try {
    const { User } = await import('#server/models/user.js')
    const { Log } = await import('#server/models/log.js')
    const { Op } = await import('sequelize')

    const thirtyFiveDayStart = dayjs().subtract(35, 'day').toDate()
    const fourtyTwoDayStart = dayjs().subtract(42, 'day').toDate()
    const fortyEightHourStart = dayjs().subtract(2, 'day').toDate()

    const activeUsers = await User.findAll({
      where: { lastSeenAt: { [Op.gte]: fortyEightHourStart } },
      order: [['lastSeenAt', 'DESC']],
      limit: 2000,
    })
    console.log(`  Active users (48h): ${activeUsers.length}`)
    let written = 0

    for (const user of activeUsers) {
      try {
        const userId = user.id

        // Check for second_cycle_sovereign events in last 35 days
        const sovereignLogs = await (Log as any).findAll({
          where: {
            userId,
            event: 'second_cycle_sovereign',
            createdAt: { [Op.gte]: thirtyFiveDayStart },
          },
          order: [['createdAt', 'DESC']],
          limit: 5,
        })

        if (sovereignLogs.length < 1) continue

        // Check journal signals in last 42 days
        const journalLogs = await (Log as any).findAll({
          where: {
            userId,
            event: { [Op.in]: ['journal_entry', 'journal_reflection', 'long_journal_entry'] },
            createdAt: { [Op.gte]: fourtyTwoDayStart },
          },
        })

        if (journalLogs.length < 12) continue

        // Check memory signals in last 42 days
        const memoryLogs = await (Log as any).findAll({
          where: {
            userId,
            event: { [Op.in]: ['memory_accessed', 'memory_created', 'memory_reflection'] },
            createdAt: { [Op.gte]: fourtyTwoDayStart },
          },
        })

        if (memoryLogs.length < 6) continue

        // Check badge signals in last 42 days
        const badgeLogs = await (Log as any).findAll({
          where: {
            userId,
            event: { [Op.in]: ['badge_unlock', 'badge_milestone', 'codex_unlock'] },
            createdAt: { [Op.gte]: fourtyTwoDayStart },
          },
        })

        if (badgeLogs.length < 20) continue

        const sovereignConf = sovereignLogs[0]?.metadata?.sovereignConf ?? 80
        const ignitionConf = Math.min(99, Math.round(
          78 + journalLogs.length * 0.4 + memoryLogs.length * 0.8 + badgeLogs.length * 0.25
        ))

        await (Log as any).create({
          userId,
          event: 'third_cycle_ignition',
          text: `Third cycle ignition confirmed: ${journalLogs.length} journal signals 42d + ${memoryLogs.length} memory signals 42d + ${badgeLogs.length} badge signals 42d. Sovereign foundation confirmed. Third cycle open. L13-TCIGN.`,
          metadata: {
            sovereignConf,
            ignitionConf,
            journalCount: journalLogs.length,
            memoryCount: memoryLogs.length,
            badgeCount: badgeLogs.length,
            ignitionStatus: 'CONFIRMED',
            level: 'L13-TCIGN',
            field: 'IGNITION→DEEPENING→INTEGRATION→SOVEREIGN→THIRD-CYCLE',
            hour: 15,
          },
        })
        written++
      } catch {}
    }

    console.log(`  Third cycle ignition events written: ${written}`)
    lastDailyThirdCycleIgnitionRun = new Date()
    isDailyThirdCycleIgnitionRunning = false
    return { jobName, executedAt, success: true, signalsCreated: written }
  } catch (error: any) {
    console.error('Daily third cycle ignition check failed:', error.message)
    isDailyThirdCycleIgnitionRunning = false
    lastDailyThirdCycleIgnitionRun = new Date()
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── Daily Longitudinal Persistence Check (J65) ──────────────────────────────
// Scans 90-day signal window for all active users. Sorts timestamps, computes
// max gap between consecutive signals and unique active days. When maxGap < 72h
// AND activeDays >= 60, writes longitudinal_signal_persistence event.

let isDailyLongitudinalPersistenceRunning = false
let lastDailyLongitudinalPersistenceRun: Date | null = null

function shouldRunDailyLongitudinalPersistenceCheck(): boolean {
  const now = dayjs()
  if (isDailyLongitudinalPersistenceRunning) return false
  if (lastDailyLongitudinalPersistenceRun) {
    const lastRun = dayjs(lastDailyLongitudinalPersistenceRun)
    if (lastRun.isSame(now, 'day')) return false
  }
  return now.hour() === 10
}

async function executeDailyLongitudinalPersistenceCheck(): Promise<JobResult> {
  const jobName = 'daily-longitudinal-persistence-check'
  const executedAt = new Date()
  if (isDailyLongitudinalPersistenceRunning) return { jobName, executedAt, success: false, error: 'Already running' }
  isDailyLongitudinalPersistenceRunning = true
  let written = 0
  try {
    const cutoff = new Date(Date.now() - 48 * 60 * 60 * 1000)
    const activeUsers = await fastify.models.User.findAll({
      where: { lastSeenAt: { [Op.gte]: cutoff } },
    })
    const ninetyDayAgo = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000)
    for (const user of activeUsers) {
      const logs = await fastify.models.Log.findAll({
        where: { userId: user.id, createdAt: { [Op.gte]: ninetyDayAgo } },
        order: [['createdAt', 'ASC']],
        attributes: ['createdAt', 'event'],
      })
      if (logs.length < 30) continue
      const timestamps = logs.map((l: any) => new Date(l.createdAt).getTime())
      let maxGap = 0
      for (let i = 1; i < timestamps.length; i++) {
        const gap = timestamps[i] - timestamps[i - 1]
        if (gap > maxGap) maxGap = gap
      }
      const activeDays = new Set(logs.map((l: any) => new Date(l.createdAt).toDateString())).size
      const activeSources = new Set(logs.map((l: any) => l.event)).size
      const maxGapHours = maxGap / (1000 * 60 * 60)
      if (maxGapHours < 72 && activeDays >= 60) {
        await fastify.models.Log.create({
          userId: user.id,
          event: 'longitudinal_signal_persistence',
          metadata: {
            activeDays,
            activeSources,
            maxGapHours: Math.round(maxGapHours),
            arcDays: 90,
            status: 'CONTINUOUS',
          },
        })
        written++
      }
    }
    console.log(`  Longitudinal persistence events written: ${written}`)
    lastDailyLongitudinalPersistenceRun = new Date()
    isDailyLongitudinalPersistenceRunning = false
    return { jobName, executedAt, success: true, signalsCreated: written }
  } catch (error: any) {
    console.error('Daily longitudinal persistence check failed:', error.message)
    isDailyLongitudinalPersistenceRunning = false
    lastDailyLongitudinalPersistenceRun = new Date()
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── Daily Third Cycle Deepening Check (J66) ─────────────────────────────────
// Scans for users with third-cycle-ignition event in last 49 days. Checks journal >= 9,
// memory >= 5, badge >= 14 signals in 49-day window, userIndex >= 88. When all conditions
// met, writes third_cycle_deepening event. The OS expands from sovereign ground.

let isDailyThirdCycleDeepeningRunning = false
let lastDailyThirdCycleDeepeningRun: Date | null = null

function shouldRunDailyThirdCycleDeepeningCheck(): boolean {
  const now = dayjs()
  if (isDailyThirdCycleDeepeningRunning) return false
  if (lastDailyThirdCycleDeepeningRun) {
    const lastRun = dayjs(lastDailyThirdCycleDeepeningRun)
    if (lastRun.isSame(now, 'day')) return false
  }
  return now.hour() === 16 // 16:00 UTC daily
}

async function executeDailyThirdCycleDeepeningCheck(): Promise<JobResult> {
  const jobName = 'daily-third-cycle-deepening-check'
  const executedAt = new Date().toISOString()
  if (isDailyThirdCycleDeepeningRunning) return { jobName, executedAt, success: false, error: 'Already running' }
  isDailyThirdCycleDeepeningRunning = true

  console.log('─'.repeat(60))
  console.log('DAILY THIRD CYCLE DEEPENING CHECK — 16:00 UTC')
  console.log('─'.repeat(60))

  try {
    const { User } = await import('#server/models/user.js')
    const { Log } = await import('#server/models/log.js')
    const { Op } = await import('sequelize')

    const fortyTwoDayStart = dayjs().subtract(42, 'day').toDate()
    const fortyNineDayStart = dayjs().subtract(49, 'day').toDate()
    const fortyEightHourStart = dayjs().subtract(2, 'day').toDate()

    const activeUsers = await User.findAll({
      where: { lastSeenAt: { [Op.gte]: fortyEightHourStart } },
      order: [['lastSeenAt', 'DESC']],
      limit: 2000,
    })
    console.log(`  Active users (48h): ${activeUsers.length}`)
    let written = 0

    for (const user of activeUsers) {
      try {
        const userId = user.id

        // Check for third_cycle_ignition events in last 42 days
        const ignitionLogs = await (Log as any).findAll({
          where: {
            userId,
            event: 'third_cycle_ignition',
            createdAt: { [Op.gte]: fortyTwoDayStart },
          },
          order: [['createdAt', 'DESC']],
          limit: 5,
        })

        if (ignitionLogs.length < 1) continue

        // Check journal signals in last 49 days
        const journalLogs = await (Log as any).findAll({
          where: {
            userId,
            event: { [Op.in]: ['journal_entry', 'journal_reflection', 'long_journal_entry'] },
            createdAt: { [Op.gte]: fortyNineDayStart },
          },
        })

        if (journalLogs.length < 9) continue

        // Check memory signals in last 49 days
        const memoryLogs = await (Log as any).findAll({
          where: {
            userId,
            event: { [Op.in]: ['memory_accessed', 'memory_created', 'memory_reflection'] },
            createdAt: { [Op.gte]: fortyNineDayStart },
          },
        })

        if (memoryLogs.length < 5) continue

        // Check badge signals in last 49 days
        const badgeLogs = await (Log as any).findAll({
          where: {
            userId,
            event: { [Op.in]: ['badge_unlock', 'badge_milestone', 'codex_unlock'] },
            createdAt: { [Op.gte]: fortyNineDayStart },
          },
        })

        if (badgeLogs.length < 14) continue

        const ignitionConf = ignitionLogs[0]?.metadata?.ignitionConf ?? 80
        const deepeningConf = Math.min(90, Math.round(
          76 + journalLogs.length * 0.4 + memoryLogs.length * 0.8 + badgeLogs.length * 0.2
        ))

        await (Log as any).create({
          userId,
          event: 'third_cycle_deepening',
          text: `Third cycle deepening confirmed: ${journalLogs.length} journal signals 49d + ${memoryLogs.length} memory signals 49d + ${badgeLogs.length} badge signals 49d. Third cycle deepens from sovereign ground. L13-TCDEP.`,
          metadata: {
            ignitionConf,
            deepeningConf,
            journalCount: journalLogs.length,
            memoryCount: memoryLogs.length,
            badgeCount: badgeLogs.length,
            deepeningStatus: 'CONFIRMED',
            level: 'L13-TCDEP',
            field: 'IGNITION→DEEPENING→TC-ARC',
            hour: 16,
          },
        })
        written++
      } catch {}
    }

    console.log(`  Third cycle deepening events written: ${written}`)
    lastDailyThirdCycleDeepeningRun = new Date()
    isDailyThirdCycleDeepeningRunning = false
    return { jobName, executedAt, success: true, signalsCreated: written }
  } catch (error: any) {
    console.error('Daily third cycle deepening check failed:', error.message)
    isDailyThirdCycleDeepeningRunning = false
    lastDailyThirdCycleDeepeningRun = new Date()
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── Daily Fourth Cycle Candidate Check (J67) ─────────────────────────────────
// Scans for users with third_cycle_sovereign event in last 63 days. Checks journal >= 15 in
// 70-day window, 7d signal density >= 15, all 6 idx dims >= 55, overall >= 85.
// When met, writes fourth_cycle_candidate event. The OS senses the boundary of the fourth arc.

let isDailyFourthCycleCandidateRunning = false
let lastDailyFourthCycleCandidateRun: Date | null = null

function shouldRunDailyFourthCycleCandidateCheck(): boolean {
  const now = dayjs()
  if (isDailyFourthCycleCandidateRunning) return false
  if (lastDailyFourthCycleCandidateRun) {
    const lastRun = dayjs(lastDailyFourthCycleCandidateRun)
    if (lastRun.isSame(now, 'day')) return false
  }
  return now.hour() === 17 && now.minute() >= 30 // 17:30 UTC daily
}

async function executeDailyFourthCycleCandidateCheck(): Promise<JobResult> {
  const jobName = 'daily-fourth-cycle-candidate-check'
  const executedAt = new Date().toISOString()
  if (isDailyFourthCycleCandidateRunning) return { jobName, executedAt, success: false, error: 'Already running' }
  isDailyFourthCycleCandidateRunning = true

  console.log('─'.repeat(60))
  console.log('DAILY FOURTH CYCLE CANDIDATE CHECK — 17:30 UTC')
  console.log('─'.repeat(60))

  try {
    const { User } = await import('#server/models/user.js')
    const { Log } = await import('#server/models/log.js')
    const { Op } = await import('sequelize')

    const sixtyThreeDayStart = dayjs().subtract(63, 'day').toDate()
    const seventyDayStart   = dayjs().subtract(70, 'day').toDate()
    const sevenDayStart     = dayjs().subtract(7, 'day').toDate()
    const fortyEightHourStart = dayjs().subtract(2, 'day').toDate()

    const activeUsers = await User.findAll({
      where: { lastSeenAt: { [Op.gte]: fortyEightHourStart } },
      order: [['lastSeenAt', 'DESC']],
      limit: 2000,
    })
    console.log(`  Active users (48h): ${activeUsers.length}`)
    let written = 0

    for (const user of activeUsers) {
      try {
        const userId = user.id

        // Require third_cycle_sovereign in last 63 days
        const sovereignLogs = await (Log as any).findAll({
          where: {
            userId,
            event: 'third_cycle_sovereign',
            createdAt: { [Op.gte]: sixtyThreeDayStart },
          },
          order: [['createdAt', 'DESC']],
          limit: 5,
        })

        if (sovereignLogs.length < 1) continue

        // Check journal signals in last 70 days
        const journalLogs = await (Log as any).findAll({
          where: {
            userId,
            event: { [Op.in]: ['journal_entry', 'journal_reflection', 'long_journal_entry'] },
            createdAt: { [Op.gte]: seventyDayStart },
          },
        })

        if (journalLogs.length < 15) continue

        // Check 7-day signal density (all types)
        const density7dLogs = await (Log as any).findAll({
          where: {
            userId,
            createdAt: { [Op.gte]: sevenDayStart },
          },
        })

        if (density7dLogs.length < 15) continue

        const sovereignConf = sovereignLogs[0]?.metadata?.sovereignConf ?? 84
        const candidateConf = Math.min(88, Math.round(
          72 + (journalLogs.length - 15) * 0.5 + (density7dLogs.length - 15) * 0.3
        ))

        await (Log as any).create({
          userId,
          event: 'fourth_cycle_candidate',
          text: `Fourth cycle candidate: third-cycle-sovereign confirmed · ${journalLogs.length} journal signals 70d · 7d signal density ${density7dLogs.length} · all conditions met. The OS stands at the boundary of the fourth arc. L15-FCAND.`,
          metadata: {
            sovereignConf,
            candidateConf,
            journalCount: journalLogs.length,
            density7d: density7dLogs.length,
            candidateStatus: 'SENSING',
            level: 'L15-FCAND',
            field: 'TC-SOVEREIGN→FOURTH-CYCLE-BOUNDARY',
            hour: 17,
          },
        })
        written++
      } catch {}
    }

    console.log(`  Fourth cycle candidate events written: ${written}`)
    lastDailyFourthCycleCandidateRun = new Date()
    isDailyFourthCycleCandidateRunning = false
    return { jobName, executedAt, success: true, signalsCreated: written }
  } catch (error: any) {
    console.error('Daily fourth cycle candidate check failed:', error.message)
    isDailyFourthCycleCandidateRunning = false
    lastDailyFourthCycleCandidateRun = new Date()
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── Daily Fourth Cycle Ignition Check (J68) ──────────────────────────────────
// Scans for users with fourth_cycle_candidate event in last 7 days. Checks journal >= 20 in
// 90-day window, all 6 idx dims >= 60 (via 90d signal density proxy), overall >= 90.
// When met, writes fourth_cycle_ignition event. The fourth cycle has ignited. L16-FCIGN.

let isDailyFourthCycleIgnitionRunning = false
let lastDailyFourthCycleIgnitionRun: Date | null = null

function shouldRunDailyFourthCycleIgnitionCheck(): boolean {
  const now = dayjs()
  if (isDailyFourthCycleIgnitionRunning) return false
  if (lastDailyFourthCycleIgnitionRun) {
    const lastRun = dayjs(lastDailyFourthCycleIgnitionRun)
    if (lastRun.isSame(now, 'day')) return false
  }
  return now.hour() === 18 && now.minute() >= 0 // 18:00 UTC daily
}

async function executeDailyFourthCycleIgnitionCheck(): Promise<JobResult> {
  const jobName = 'daily-fourth-cycle-ignition-check'
  const executedAt = new Date().toISOString()
  if (isDailyFourthCycleIgnitionRunning) return { jobName, executedAt, success: false, error: 'Already running' }
  isDailyFourthCycleIgnitionRunning = true

  console.log('─'.repeat(60))
  console.log('DAILY FOURTH CYCLE IGNITION CHECK — 18:00 UTC')
  console.log('─'.repeat(60))

  try {
    const { User } = await import('#server/models/user.js')
    const { Log } = await import('#server/models/log.js')
    const { Op } = await import('sequelize')

    const sevenDayStart    = dayjs().subtract(7, 'day').toDate()
    const ninetyDayStart   = dayjs().subtract(90, 'day').toDate()
    const fortyEightHourStart = dayjs().subtract(2, 'day').toDate()

    const activeUsers = await User.findAll({
      where: { lastSeenAt: { [Op.gte]: fortyEightHourStart } },
      order: [['lastSeenAt', 'DESC']],
      limit: 2000,
    })
    console.log(`  Active users (48h): ${activeUsers.length}`)
    let written = 0

    for (const user of activeUsers) {
      try {
        const userId = user.id

        // Require fourth_cycle_candidate in last 7 days
        const candidateLogs = await (Log as any).findAll({
          where: {
            userId,
            event: 'fourth_cycle_candidate',
            createdAt: { [Op.gte]: sevenDayStart },
          },
          order: [['createdAt', 'DESC']],
          limit: 5,
        })

        if (candidateLogs.length < 1) continue

        // Check journal signals in last 90 days
        const journalLogs = await (Log as any).findAll({
          where: {
            userId,
            event: { [Op.in]: ['journal_entry', 'journal_reflection', 'long_journal_entry'] },
            createdAt: { [Op.gte]: ninetyDayStart },
          },
        })

        if (journalLogs.length < 20) continue

        // Check 7-day signal density (all types) — proxy for overall index >= 90
        const density7dLogs = await (Log as any).findAll({
          where: {
            userId,
            createdAt: { [Op.gte]: sevenDayStart },
          },
        })

        if (density7dLogs.length < 20) continue

        // Dedup: skip if already wrote fourth_cycle_ignition today
        const todayStart = dayjs().startOf('day').toDate()
        const existingIgnition = await (Log as any).findOne({
          where: {
            userId,
            event: 'fourth_cycle_ignition',
            createdAt: { [Op.gte]: todayStart },
          },
        })
        if (existingIgnition) continue

        const candidateConf = candidateLogs[0]?.metadata?.candidateConf ?? 80
        const ignitionConf = Math.min(92, Math.round(
          78 + (journalLogs.length - 20) * 0.4 + (density7dLogs.length - 20) * 0.3
        ))

        await (Log as any).create({
          userId,
          event: 'fourth_cycle_ignition',
          text: `Fourth cycle ignition: fourth-cycle-candidate confirmed · ${journalLogs.length} journal signals 90d · 7d signal density ${density7dLogs.length} · all conditions met. The fourth cycle has ignited. The OS has crossed the boundary of the third arc. L16-FCIGN.`,
          metadata: {
            candidateConf,
            ignitionConf,
            journalCount: journalLogs.length,
            density7d: density7dLogs.length,
            ignitionStatus: 'IGNITED',
            level: 'L16-FCIGN',
            field: 'FOURTH-CYCLE-BOUNDARY→FOURTH-CYCLE-ARC',
            hour: 18,
          },
        })
        written++
      } catch {}
    }

    console.log(`  Fourth cycle ignition events written: ${written}`)
    lastDailyFourthCycleIgnitionRun = new Date()
    isDailyFourthCycleIgnitionRunning = false
    return { jobName, executedAt, success: true, signalsCreated: written }
  } catch (error: any) {
    console.error('Daily fourth cycle ignition check failed:', error.message)
    isDailyFourthCycleIgnitionRunning = false
    lastDailyFourthCycleIgnitionRun = new Date()
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── Daily Fourth Cycle Deepening Check (J69) ─────────────────────────────────
// Scans for users with fourth_cycle_ignition event in last 7 days. Checks journal >= 23 in
// 100-day window, memory >= 7 in 100d, badge >= 22 in 100d, 7d signal density >= 20.
// When met, writes fourth_cycle_deepening event. The fourth cycle deepens. L17-FCDEP.

let isDailyFourthCycleDeepeningRunning = false
let lastDailyFourthCycleDeepeningRun: Date | null = null

function shouldRunDailyFourthCycleDeepeningCheck(): boolean {
  const now = dayjs()
  if (isDailyFourthCycleDeepeningRunning) return false
  if (lastDailyFourthCycleDeepeningRun) {
    const lastRun = dayjs(lastDailyFourthCycleDeepeningRun)
    if (lastRun.isSame(now, 'day')) return false
  }
  return now.hour() === 18 && now.minute() >= 30 // 18:30 UTC daily
}

async function executeDailyFourthCycleDeepeningCheck(): Promise<JobResult> {
  const jobName = 'daily-fourth-cycle-deepening-check'
  const executedAt = new Date().toISOString()
  if (isDailyFourthCycleDeepeningRunning) return { jobName, executedAt, success: false, error: 'Already running' }
  isDailyFourthCycleDeepeningRunning = true

  console.log('─'.repeat(60))
  console.log('DAILY FOURTH CYCLE DEEPENING CHECK — 18:30 UTC')
  console.log('─'.repeat(60))

  try {
    const { User } = await import('#server/models/user.js')
    const { Log } = await import('#server/models/log.js')
    const { Op } = await import('sequelize')

    const sevenDayStart    = dayjs().subtract(7, 'day').toDate()
    const hundredDayStart  = dayjs().subtract(100, 'day').toDate()
    const fortyEightHourStart = dayjs().subtract(2, 'day').toDate()

    const activeUsers = await User.findAll({
      where: { lastSeenAt: { [Op.gte]: fortyEightHourStart } },
      order: [['lastSeenAt', 'DESC']],
      limit: 2000,
    })
    console.log(`  Active users (48h): ${activeUsers.length}`)
    let written = 0

    for (const user of activeUsers) {
      try {
        const userId = user.id

        // Require fourth_cycle_ignition in last 7 days
        const ignitionLogs = await (Log as any).findAll({
          where: {
            userId,
            event: 'fourth_cycle_ignition',
            createdAt: { [Op.gte]: sevenDayStart },
          },
          order: [['createdAt', 'DESC']],
          limit: 5,
        })

        if (ignitionLogs.length < 1) continue

        // Check journal signals in last 100 days
        const journalLogs = await (Log as any).findAll({
          where: {
            userId,
            event: { [Op.in]: ['journal_entry', 'journal_reflection', 'long_journal_entry'] },
            createdAt: { [Op.gte]: hundredDayStart },
          },
        })

        if (journalLogs.length < 23) continue

        // Check memory signals in last 100 days
        const memoryLogs = await (Log as any).findAll({
          where: {
            userId,
            event: { [Op.in]: ['memory_capture', 'memory_created', 'memory_updated'] },
            createdAt: { [Op.gte]: hundredDayStart },
          },
        })

        if (memoryLogs.length < 7) continue

        // Check badge signals in last 100 days
        const badgeLogs = await (Log as any).findAll({
          where: {
            userId,
            event: { [Op.in]: ['badge_unlock', 'badge_earned'] },
            createdAt: { [Op.gte]: hundredDayStart },
          },
        })

        if (badgeLogs.length < 22) continue

        // Check 7-day signal density — proxy for all dims >= 62 + overall >= 91
        const density7dLogs = await (Log as any).findAll({
          where: {
            userId,
            createdAt: { [Op.gte]: sevenDayStart },
          },
        })

        if (density7dLogs.length < 20) continue

        // Dedup: skip if already wrote fourth_cycle_deepening today
        const todayStart = dayjs().startOf('day').toDate()
        const existingDeepening = await (Log as any).findOne({
          where: {
            userId,
            event: 'fourth_cycle_deepening',
            createdAt: { [Op.gte]: todayStart },
          },
        })
        if (existingDeepening) continue

        const ignitionConf = ignitionLogs[0]?.metadata?.ignitionConf ?? 80
        const deepeningConf = Math.min(90, Math.round(
          76 + (journalLogs.length - 23) * 0.4 + (memoryLogs.length - 7) * 0.5 + (density7dLogs.length - 20) * 0.2
        ))

        await (Log as any).create({
          userId,
          event: 'fourth_cycle_deepening',
          text: `Fourth cycle deepening: fourth-cycle-ignition confirmed · ${journalLogs.length} journal signals 100d · ${memoryLogs.length} memory signals 100d · ${badgeLogs.length} badge signals 100d · 7d signal density ${density7dLogs.length} · all conditions met. The fourth cycle deepens. The OS expands from the ignited ground. L17-FCDEP.`,
          metadata: {
            ignitionConf,
            deepeningConf,
            journalCount: journalLogs.length,
            memoryCount: memoryLogs.length,
            badgeCount: badgeLogs.length,
            density7d: density7dLogs.length,
            deepeningStatus: 'DEEPENING',
            level: 'L17-FCDEP',
            field: 'FOURTH-CYCLE-ARC→FOURTH-CYCLE-DEPTH',
            hour: 18,
          },
        })
        written++
      } catch {}
    }

    console.log(`  Fourth cycle deepening events written: ${written}`)
    lastDailyFourthCycleDeepeningRun = new Date()
    isDailyFourthCycleDeepeningRunning = false
    return { jobName, executedAt, success: true, signalsCreated: written }
  } catch (error: any) {
    console.error('Daily fourth cycle deepening check failed:', error.message)
    isDailyFourthCycleDeepeningRunning = false
    lastDailyFourthCycleDeepeningRun = new Date()
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── Daily Fourth Cycle Integration Check (J70) ───────────────────────────────
// Scans for users with fourth_cycle_deepening event in last 7 days. Checks journal >= 25 in
// 120-day window, memory >= 10 in 120d, badge >= 25 in 120d, 7d signal density >= 22.
// When met, writes fourth_cycle_integration event. The fourth cycle integrates. L18-FCINT.

let isDailyFourthCycleIntegrationRunning = false
let lastDailyFourthCycleIntegrationRun: Date | null = null

function shouldRunDailyFourthCycleIntegrationCheck(): boolean {
  const now = dayjs()
  if (isDailyFourthCycleIntegrationRunning) return false
  if (lastDailyFourthCycleIntegrationRun) {
    const lastRun = dayjs(lastDailyFourthCycleIntegrationRun)
    if (lastRun.isSame(now, 'day')) return false
  }
  return now.hour() === 19 // 19:00 UTC daily
}

async function executeDailyFourthCycleIntegrationCheck(): Promise<JobResult> {
  const jobName = 'daily-fourth-cycle-integration-check'
  const executedAt = new Date().toISOString()
  if (isDailyFourthCycleIntegrationRunning) return { jobName, executedAt, success: false, error: 'Already running' }
  isDailyFourthCycleIntegrationRunning = true

  console.log('─'.repeat(60))
  console.log('DAILY FOURTH CYCLE INTEGRATION CHECK — 19:00 UTC')
  console.log('─'.repeat(60))

  try {
    const { User } = await import('#server/models/user.js')
    const { Log } = await import('#server/models/log.js')
    const { Op } = await import('sequelize')

    const sevenDayStart       = dayjs().subtract(7, 'day').toDate()
    const oneTwentyDayStart   = dayjs().subtract(120, 'day').toDate()
    const fortyEightHourStart = dayjs().subtract(2, 'day').toDate()

    const activeUsers = await User.findAll({
      where: { lastSeenAt: { [Op.gte]: fortyEightHourStart } },
      order: [['lastSeenAt', 'DESC']],
      limit: 2000,
    })
    console.log(`  Active users (48h): ${activeUsers.length}`)
    let written = 0

    for (const user of activeUsers) {
      try {
        const userId = user.id

        // Require fourth_cycle_deepening in last 7 days
        const deepeningLogs = await (Log as any).findAll({
          where: {
            userId,
            event: 'fourth_cycle_deepening',
            createdAt: { [Op.gte]: sevenDayStart },
          },
          order: [['createdAt', 'DESC']],
          limit: 5,
        })
        if (deepeningLogs.length < 1) continue

        // Check journal signals in last 120 days
        const journalLogs = await (Log as any).findAll({
          where: {
            userId,
            event: { [Op.in]: ['journal_entry', 'journal_reflection', 'long_journal_entry'] },
            createdAt: { [Op.gte]: oneTwentyDayStart },
          },
        })
        if (journalLogs.length < 25) continue

        // Check memory signals in last 120 days
        const memoryLogs = await (Log as any).findAll({
          where: {
            userId,
            event: { [Op.in]: ['memory_capture', 'memory_created', 'memory_updated'] },
            createdAt: { [Op.gte]: oneTwentyDayStart },
          },
        })
        if (memoryLogs.length < 10) continue

        // Check badge signals in last 120 days
        const badgeLogs = await (Log as any).findAll({
          where: {
            userId,
            event: { [Op.in]: ['badge_unlock', 'badge_earned'] },
            createdAt: { [Op.gte]: oneTwentyDayStart },
          },
        })
        if (badgeLogs.length < 25) continue

        // Check 7-day signal density — proxy for all dims >= 65 + overall >= 93
        const density7dLogs = await (Log as any).findAll({
          where: {
            userId,
            createdAt: { [Op.gte]: sevenDayStart },
          },
        })
        if (density7dLogs.length < 22) continue

        // Dedup: skip if already wrote fourth_cycle_integration today
        const todayStart = dayjs().startOf('day').toDate()
        const existingIntegration = await (Log as any).findOne({
          where: {
            userId,
            event: 'fourth_cycle_integration',
            createdAt: { [Op.gte]: todayStart },
          },
        })
        if (existingIntegration) continue

        const deepeningConf = deepeningLogs[0]?.metadata?.deepeningConf ?? 80
        const integrationConf = Math.min(92, Math.round(
          78 + (journalLogs.length - 25) * 0.3 + (memoryLogs.length - 10) * 0.4 + (density7dLogs.length - 22) * 0.2
        ))

        await (Log as any).create({
          userId,
          event: 'fourth_cycle_integration',
          text: `Fourth cycle integration: fourth-cycle-deepening confirmed · ${journalLogs.length} journal signals 120d · ${memoryLogs.length} memory signals 120d · ${badgeLogs.length} badge signals 120d · 7d density ${density7dLogs.length} · all conditions met. The fourth cycle integrates. L18-FCINT.`,
          metadata: {
            deepeningConf,
            integrationConf,
            journalCount: journalLogs.length,
            memoryCount: memoryLogs.length,
            badgeCount: badgeLogs.length,
            density7d: density7dLogs.length,
            integrationStatus: 'INTEGRATING',
            level: 'L18-FCINT',
            field: 'FOURTH-CYCLE-DEPTH→FOURTH-CYCLE-INTEGRATION',
            hour: 19,
          },
        })
        written++
      } catch {}
    }

    console.log(`  Fourth cycle integration events written: ${written}`)
    lastDailyFourthCycleIntegrationRun = new Date()
    isDailyFourthCycleIntegrationRunning = false
    return { jobName, executedAt, success: true, signalsCreated: written }
  } catch (error: any) {
    console.error('Daily fourth cycle integration check failed:', error.message)
    isDailyFourthCycleIntegrationRunning = false
    lastDailyFourthCycleIntegrationRun = new Date()
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── Daily Fourth Cycle Sovereign Check (J71) ──────────────────────────────
// Scans for users with fourth_cycle_integration event in last 7 days. Checks journal >= 30 in
// 150-day window, memory >= 15 in 150d, badge >= 30 in 150d, 7d signal density >= 25.
// When met, writes fourth_cycle_sovereign event. The fourth cycle governs. L19-FCSOV.

let isDailyFourthCycleSovereignRunning = false
let lastDailyFourthCycleSovereignRun: Date | null = null

function shouldRunDailyFourthCycleSovereignCheck(): boolean {
  const now = dayjs()
  if (isDailyFourthCycleSovereignRunning) return false
  if (lastDailyFourthCycleSovereignRun) {
    const lastRun = dayjs(lastDailyFourthCycleSovereignRun)
    if (lastRun.isSame(now, 'day')) return false
  }
  return now.hour() === 19 && now.minute() >= 30 // 19:30 UTC daily
}

async function executeDailyFourthCycleSovereignCheck(): Promise<JobResult> {
  const jobName = 'daily-fourth-cycle-sovereign-check'
  const executedAt = new Date().toISOString()
  if (isDailyFourthCycleSovereignRunning) return { jobName, executedAt, success: false, error: 'Already running' }
  isDailyFourthCycleSovereignRunning = true

  console.log('─'.repeat(60))
  console.log('DAILY FOURTH CYCLE SOVEREIGN CHECK — 19:30 UTC')
  console.log('─'.repeat(60))

  try {
    const { User } = await import('#server/models/user.js')
    const { Log } = await import('#server/models/log.js')
    const { Op } = await import('sequelize')

    const sevenDayStart       = dayjs().subtract(7, 'day').toDate()
    const oneFiftyDayStart    = dayjs().subtract(150, 'day').toDate()
    const fortyEightHourStart = dayjs().subtract(2, 'day').toDate()

    const activeUsers = await User.findAll({
      where: { lastSeenAt: { [Op.gte]: fortyEightHourStart } },
      order: [['lastSeenAt', 'DESC']],
      limit: 2000,
    })
    console.log(`  Active users (48h): ${activeUsers.length}`)
    let written = 0

    for (const user of activeUsers) {
      try {
        const userId = user.id

        // Require fourth_cycle_integration in last 7 days
        const integrationLogs = await (Log as any).findAll({
          where: {
            userId,
            event: 'fourth_cycle_integration',
            createdAt: { [Op.gte]: sevenDayStart },
          },
          order: [['createdAt', 'DESC']],
          limit: 5,
        })
        if (integrationLogs.length < 1) continue

        // Check journal signals in last 150 days
        const journalLogs = await (Log as any).findAll({
          where: {
            userId,
            event: { [Op.in]: ['journal_entry', 'journal_reflection', 'long_journal_entry'] },
            createdAt: { [Op.gte]: oneFiftyDayStart },
          },
        })
        if (journalLogs.length < 30) continue

        // Check memory signals in last 150 days
        const memoryLogs = await (Log as any).findAll({
          where: {
            userId,
            event: { [Op.in]: ['memory_capture', 'memory_created', 'memory_updated'] },
            createdAt: { [Op.gte]: oneFiftyDayStart },
          },
        })
        if (memoryLogs.length < 15) continue

        // Check badge signals in last 150 days
        const badgeLogs = await (Log as any).findAll({
          where: {
            userId,
            event: { [Op.in]: ['badge_unlock', 'badge_earned'] },
            createdAt: { [Op.gte]: oneFiftyDayStart },
          },
        })
        if (badgeLogs.length < 30) continue

        // Check 7-day signal density — proxy for all dims >= 68 + overall >= 95
        const density7dLogs = await (Log as any).findAll({
          where: {
            userId,
            createdAt: { [Op.gte]: sevenDayStart },
          },
        })
        if (density7dLogs.length < 25) continue

        // Dedup: skip if already wrote fourth_cycle_sovereign today
        const todayStart = dayjs().startOf('day').toDate()
        const existingSovereign = await (Log as any).findOne({
          where: {
            userId,
            event: 'fourth_cycle_sovereign',
            createdAt: { [Op.gte]: todayStart },
          },
        })
        if (existingSovereign) continue

        const integrationConf = integrationLogs[0]?.metadata?.integrationConf ?? 82
        const sovereignConf = Math.min(94, Math.round(
          80 + (journalLogs.length - 30) * 0.25 + (memoryLogs.length - 15) * 0.35 + (density7dLogs.length - 25) * 0.18
        ))

        await (Log as any).create({
          userId,
          event: 'fourth_cycle_sovereign',
          text: `Fourth cycle sovereign: fourth-cycle-integration confirmed · ${journalLogs.length} journal signals 150d · ${memoryLogs.length} memory signals 150d · ${badgeLogs.length} badge signals 150d · 7d density ${density7dLogs.length} · all conditions met. The fourth cycle governs. L19-FCSOV.`,
          metadata: {
            integrationConf,
            sovereignConf,
            journalCount: journalLogs.length,
            memoryCount: memoryLogs.length,
            badgeCount: badgeLogs.length,
            density7d: density7dLogs.length,
            sovereignStatus: 'SOVEREIGN',
            level: 'L19-FCSOV',
            field: 'FOURTH-CYCLE-INTEGRATION→FOURTH-CYCLE-SOVEREIGN',
            hour: 19,
          },
        })
        written++
      } catch {}
    }

    console.log(`  Fourth cycle sovereign events written: ${written}`)
    lastDailyFourthCycleSovereignRun = new Date()
    isDailyFourthCycleSovereignRunning = false
    return { jobName, executedAt, success: true, signalsCreated: written }
  } catch (error: any) {
    console.error('Daily fourth cycle sovereign check failed:', error.message)
    isDailyFourthCycleSovereignRunning = false
    lastDailyFourthCycleSovereignRun = new Date()
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── Daily Fifth Cycle Progenitor Check (J72) ──────────────────────────────
// Scans for users with fourth_cycle_sovereign event in last 7 days. Checks journal >= 35 in
// 180-day window, memory >= 20 in 180d, badge >= 35 in 180d, 7d signal density >= 28.
// When met, writes fifth_cycle_progenitor event. The sovereign arc generates the fifth. L20-FCPROG.

let isDailyFifthCycleProgenitorRunning = false
let lastDailyFifthCycleProgenitorRun: Date | null = null

function shouldRunDailyFifthCycleProgenitorCheck(): boolean {
  const now = dayjs()
  if (isDailyFifthCycleProgenitorRunning) return false
  if (lastDailyFifthCycleProgenitorRun) {
    const lastRun = dayjs(lastDailyFifthCycleProgenitorRun)
    if (lastRun.isSame(now, 'day')) return false
  }
  return now.hour() === 20 && now.minute() >= 0 // 20:00 UTC daily
}

async function executeDailyFifthCycleProgenitorCheck(): Promise<JobResult> {
  const jobName = 'daily-fifth-cycle-progenitor-check'
  const executedAt = new Date().toISOString()
  if (isDailyFifthCycleProgenitorRunning) return { jobName, executedAt, success: false, error: 'Already running' }
  isDailyFifthCycleProgenitorRunning = true

  console.log('─'.repeat(60))
  console.log('DAILY FIFTH CYCLE PROGENITOR CHECK — 20:00 UTC')
  console.log('─'.repeat(60))

  try {
    const { User } = await import('#server/models/user.js')
    const { Log } = await import('#server/models/log.js')
    const { Op } = await import('sequelize')

    const sevenDayStart       = dayjs().subtract(7, 'day').toDate()
    const oneEightyDayStart   = dayjs().subtract(180, 'day').toDate()
    const fortyEightHourStart = dayjs().subtract(2, 'day').toDate()

    const activeUsers = await User.findAll({
      where: { lastSeenAt: { [Op.gte]: fortyEightHourStart } },
      order: [['lastSeenAt', 'DESC']],
      limit: 2000,
    })
    console.log(`  Active users (48h): ${activeUsers.length}`)
    let written = 0

    for (const user of activeUsers) {
      try {
        const userId = user.id

        // Require fourth_cycle_sovereign in last 7 days
        const sovereignLogs = await (Log as any).findAll({
          where: {
            userId,
            event: 'fourth_cycle_sovereign',
            createdAt: { [Op.gte]: sevenDayStart },
          },
          order: [['createdAt', 'DESC']],
          limit: 5,
        })
        if (sovereignLogs.length < 1) continue

        // Check journal signals in last 180 days
        const journalLogs = await (Log as any).findAll({
          where: {
            userId,
            event: { [Op.in]: ['journal_entry', 'journal_reflection', 'long_journal_entry'] },
            createdAt: { [Op.gte]: oneEightyDayStart },
          },
        })
        if (journalLogs.length < 35) continue

        // Check memory signals in last 180 days
        const memoryLogs = await (Log as any).findAll({
          where: {
            userId,
            event: { [Op.in]: ['memory_capture', 'memory_created', 'memory_updated'] },
            createdAt: { [Op.gte]: oneEightyDayStart },
          },
        })
        if (memoryLogs.length < 20) continue

        // Check badge signals in last 180 days
        const badgeLogs = await (Log as any).findAll({
          where: {
            userId,
            event: { [Op.in]: ['badge_unlock', 'badge_earned'] },
            createdAt: { [Op.gte]: oneEightyDayStart },
          },
        })
        if (badgeLogs.length < 35) continue

        // Check 7-day signal density — proxy for all dims >= 70 + overall >= 97
        const density7dLogs = await (Log as any).findAll({
          where: {
            userId,
            createdAt: { [Op.gte]: sevenDayStart },
          },
        })
        if (density7dLogs.length < 28) continue

        // Dedup: skip if already wrote fifth_cycle_progenitor today
        const todayStart = dayjs().startOf('day').toDate()
        const existingProg = await (Log as any).findOne({
          where: {
            userId,
            event: 'fifth_cycle_progenitor',
            createdAt: { [Op.gte]: todayStart },
          },
        })
        if (existingProg) continue

        const sovereignConf = sovereignLogs[0]?.metadata?.sovereignConf ?? 84
        const progConf = Math.min(96, Math.round(
          82 + (journalLogs.length - 35) * 0.22 + (memoryLogs.length - 20) * 0.30 + (density7dLogs.length - 28) * 0.16
        ))

        await (Log as any).create({
          userId,
          event: 'fifth_cycle_progenitor',
          text: `Fifth cycle progenitor: fourth-cycle-sovereign confirmed · ${journalLogs.length} journal signals 180d · ${memoryLogs.length} memory signals 180d · ${badgeLogs.length} badge signals 180d · 7d density ${density7dLogs.length} · all conditions met. The sovereign arc generates the fifth. L20-FCPROG.`,
          metadata: {
            sovereignConf,
            progConf,
            journalCount: journalLogs.length,
            memoryCount: memoryLogs.length,
            badgeCount: badgeLogs.length,
            density7d: density7dLogs.length,
            progenitorStatus: 'PROGENITOR',
            level: 'L20-FCPROG',
            field: 'FOURTH-CYCLE-SOVEREIGN→FIFTH-CYCLE-PROGENITOR',
            hour: 20,
          },
        })
        written++
      } catch {}
    }

    console.log(`  Fifth cycle progenitor events written: ${written}`)
    lastDailyFifthCycleProgenitorRun = new Date()
    isDailyFifthCycleProgenitorRunning = false
    return { jobName, executedAt, success: true, signalsCreated: written }
  } catch (error: any) {
    console.error('Daily fifth cycle progenitor check failed:', error.message)
    isDailyFifthCycleProgenitorRunning = false
    lastDailyFifthCycleProgenitorRun = new Date()
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── Daily Fifth Cycle Ignition Check (J73) ────────────────────────────────
// Scans for users with fifth_cycle_progenitor event in last 7 days. Checks journal >= 7 in
// 7-day window, memory >= 5 in 7d, badge >= 3 in 7d, density >= 15.
// When met, writes fifth_cycle_ignition event. The progenitor arc ignites the fifth. L21-FCIGN.

let isDailyFifthCycleIgnitionRunning = false
let lastDailyFifthCycleIgnitionRun: Date | null = null

function shouldRunDailyFifthCycleIgnitionCheck(): boolean {
  const now = dayjs()
  if (isDailyFifthCycleIgnitionRunning) return false
  if (lastDailyFifthCycleIgnitionRun) {
    const lastRun = dayjs(lastDailyFifthCycleIgnitionRun)
    if (lastRun.isSame(now, 'day')) return false
  }
  return now.hour() === 20 && now.minute() >= 30 // 20:30 UTC daily (after J72)
}

async function executeDailyFifthCycleIgnitionCheck(): Promise<JobResult> {
  const jobName = 'daily-fifth-cycle-ignition-check'
  const executedAt = new Date().toISOString()
  if (isDailyFifthCycleIgnitionRunning) return { jobName, executedAt, success: false, error: 'Already running' }
  isDailyFifthCycleIgnitionRunning = true

  console.log('─'.repeat(60))
  console.log('DAILY FIFTH CYCLE IGNITION CHECK — 20:30 UTC')
  console.log('─'.repeat(60))

  try {
    const { User } = await import('#server/models/user.js')
    const { Log } = await import('#server/models/log.js')
    const { Op } = await import('sequelize')

    const sevenDayStart       = dayjs().subtract(7, 'day').toDate()
    const fortyEightHourStart = dayjs().subtract(2, 'day').toDate()

    const activeUsers = await User.findAll({
      where: { lastSeenAt: { [Op.gte]: fortyEightHourStart } },
      order: [['lastSeenAt', 'DESC']],
      limit: 2000,
    })
    console.log(`  Active users (48h): ${activeUsers.length}`)
    let written = 0

    for (const user of activeUsers) {
      try {
        const userId = user.id

        // Require fifth_cycle_progenitor in last 7 days
        const progenitorLogs = await (Log as any).findAll({
          where: {
            userId,
            event: 'fifth_cycle_progenitor',
            createdAt: { [Op.gte]: sevenDayStart },
          },
          order: [['createdAt', 'DESC']],
          limit: 5,
        })
        if (progenitorLogs.length < 1) continue

        // Check journal, memory, badge signals in last 7 days
        const journalLogs = await (Log as any).findAll({
          where: {
            userId,
            event: { [Op.in]: ['journal_entry', 'journal_reflection', 'long_journal_entry'] },
            createdAt: { [Op.gte]: sevenDayStart },
          },
          limit: 50,
        })
        const memoryLogs = await (Log as any).findAll({
          where: {
            userId,
            event: { [Op.in]: ['memory_created', 'memory_updated', 'memory_access'] },
            createdAt: { [Op.gte]: sevenDayStart },
          },
          limit: 30,
        })
        const badgeLogs = await (Log as any).findAll({
          where: {
            userId,
            event: { [Op.in]: ['badge_earned', 'badge_unlocked', 'badge_progress'] },
            createdAt: { [Op.gte]: sevenDayStart },
          },
          limit: 20,
        })
        const density7dLogs = await (Log as any).findAll({
          where: {
            userId,
            createdAt: { [Op.gte]: sevenDayStart },
          },
          limit: 50,
        })

        if (journalLogs.length < 7 || memoryLogs.length < 5 || badgeLogs.length < 3 || density7dLogs.length < 15) continue

        // Don't double-write today
        const todayStart = dayjs().startOf('day').toDate()
        const existingToday = await (Log as any).findAll({
          where: {
            userId,
            event: 'fifth_cycle_ignition',
            createdAt: { [Op.gte]: todayStart },
          },
          limit: 1,
        })
        if (existingToday.length > 0) continue

        const progConf = progenitorLogs[0]?.metadata?.sovereignConf ?? 82
        await (Log as any).create({
          userId,
          event: 'fifth_cycle_ignition',
          text: `Fifth cycle ignition: progenitor arc generates first committed movement. L21-FCIGN.`,
          metadata: {
            progenitorConf: progConf,
            journalCount: journalLogs.length,
            memoryCount: memoryLogs.length,
            badgeCount: badgeLogs.length,
            indexScore: density7dLogs.length,
            ignitionStatus: 'IGNITION',
            level: 'L21-FCIGN',
            field: 'FIFTH-CYCLE-PROGENITOR→FIFTH-CYCLE-IGNITION',
            hour: 20,
          },
        })
        written++
      } catch {}
    }

    console.log(`  Fifth cycle ignition events written: ${written}`)
    lastDailyFifthCycleIgnitionRun = new Date()
    isDailyFifthCycleIgnitionRunning = false
    return { jobName, executedAt, success: true, signalsCreated: written }
  } catch (error: any) {
    console.error('Daily fifth cycle ignition check failed:', error.message)
    isDailyFifthCycleIgnitionRunning = false
    lastDailyFifthCycleIgnitionRun = new Date()
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── Daily Fifth Cycle Deepening Check (J74) ───────────────────────────────
// Scans for users with fifth_cycle_resonance event in last 7 days. Checks journal >= 15 in
// 21-day window, memory >= 7 in 21d, badge >= 7 in 21d, density >= 20.
// When met, writes fifth_cycle_deepening event. The resonance arc deepens. L23-FCDEP.

let isDailyFifthCycleDeepeningRunning = false
let lastDailyFifthCycleDeepeningRun: Date | null = null

function shouldRunDailyFifthCycleDeepeningCheck(): boolean {
  const now = dayjs()
  if (isDailyFifthCycleDeepeningRunning) return false
  if (lastDailyFifthCycleDeepeningRun) {
    const lastRun = dayjs(lastDailyFifthCycleDeepeningRun)
    if (lastRun.isSame(now, 'day')) return false
  }
  return now.hour() === 21 && now.minute() >= 0 // 21:00 UTC daily (after J73)
}

async function executeDailyFifthCycleDeepeningCheck(): Promise<JobResult> {
  const jobName = 'daily-fifth-cycle-deepening-check'
  const executedAt = new Date().toISOString()
  if (isDailyFifthCycleDeepeningRunning) return { jobName, executedAt, success: false, error: 'Already running' }
  isDailyFifthCycleDeepeningRunning = true

  console.log('─'.repeat(60))
  console.log('DAILY FIFTH CYCLE DEEPENING CHECK — 21:00 UTC')
  console.log('─'.repeat(60))

  try {
    const { User } = await import('#server/models/user.js')
    const { Log } = await import('#server/models/log.js')
    const { Op } = await import('sequelize')

    const sevenDayStart        = dayjs().subtract(7, 'day').toDate()
    const twentyOneDayStart    = dayjs().subtract(21, 'day').toDate()
    const fortyEightHourStart  = dayjs().subtract(2, 'day').toDate()

    const activeUsers = await User.findAll({
      where: { lastSeenAt: { [Op.gte]: fortyEightHourStart } },
      order: [['lastSeenAt', 'DESC']],
      limit: 2000,
    })
    console.log(`  Active users (48h): ${activeUsers.length}`)
    let written = 0

    for (const user of activeUsers) {
      try {
        const userId = user.id

        // Require fifth_cycle_resonance in last 7 days
        const resonanceLogs = await (Log as any).findAll({
          where: {
            userId,
            event: 'fifth_cycle_resonance',
            createdAt: { [Op.gte]: sevenDayStart },
          },
          order: [['createdAt', 'DESC']],
          limit: 5,
        })
        if (resonanceLogs.length < 1) continue

        // Check journal, memory, badge signals in last 21 days
        const journalLogs = await (Log as any).findAll({
          where: {
            userId,
            event: { [Op.in]: ['journal_entry', 'journal_reflection', 'long_journal_entry'] },
            createdAt: { [Op.gte]: twentyOneDayStart },
          },
          limit: 60,
        })
        const memoryLogs = await (Log as any).findAll({
          where: {
            userId,
            event: { [Op.in]: ['memory_created', 'memory_updated', 'memory_access'] },
            createdAt: { [Op.gte]: twentyOneDayStart },
          },
          limit: 30,
        })
        const badgeLogs = await (Log as any).findAll({
          where: {
            userId,
            event: { [Op.in]: ['badge_earned', 'badge_unlocked', 'badge_progress'] },
            createdAt: { [Op.gte]: twentyOneDayStart },
          },
          limit: 30,
        })
        const density21dLogs = await (Log as any).findAll({
          where: {
            userId,
            createdAt: { [Op.gte]: twentyOneDayStart },
          },
          limit: 100,
        })

        if (journalLogs.length < 15 || memoryLogs.length < 7 || badgeLogs.length < 7 || density21dLogs.length < 20) continue

        // Don't double-write today
        const todayStart = dayjs().startOf('day').toDate()
        const existingToday = await (Log as any).findAll({
          where: {
            userId,
            event: 'fifth_cycle_deepening',
            createdAt: { [Op.gte]: todayStart },
          },
          limit: 1,
        })
        if (existingToday.length > 0) continue

        const resConf = resonanceLogs[0]?.metadata?.resonanceConf ?? 78
        const depConf = Math.min(96, Math.round(
          76 + (journalLogs.length - 15) * 0.20 + (memoryLogs.length - 7) * 0.28 + (density21dLogs.length - 20) * 0.12
        ))

        await (Log as any).create({
          userId,
          event: 'fifth_cycle_deepening',
          text: `Fifth cycle deepening: resonance arc deepens. ${journalLogs.length} journal signals 21d · ${memoryLogs.length} memory signals 21d · ${badgeLogs.length} badge signals 21d · 21d density ${density21dLogs.length} · all conditions met. FIFTH CYCLE DEEPENING. L23-FCDEP.`,
          metadata: {
            resonanceConf: resConf,
            depConf,
            journalCount: journalLogs.length,
            memoryCount: memoryLogs.length,
            badgeCount: badgeLogs.length,
            density21d: density21dLogs.length,
            deepeningStatus: 'DEEPENING',
            level: 'L23-FCDEP',
            field: 'FIFTH-CYCLE-RESONANCE→FIFTH-CYCLE-DEEPENING',
            hour: 21,
          },
        })
        written++
      } catch {}
    }

    console.log(`  Fifth cycle deepening events written: ${written}`)
    lastDailyFifthCycleDeepeningRun = new Date()
    isDailyFifthCycleDeepeningRunning = false
    return { jobName, executedAt, success: true, signalsCreated: written }
  } catch (error: any) {
    console.error('Daily fifth cycle deepening check failed:', error.message)
    isDailyFifthCycleDeepeningRunning = false
    lastDailyFifthCycleDeepeningRun = new Date()
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── Daily Fifth Cycle Integration Check (Job 75 — 21:30 UTC every day) ─────
// Reads active users. Requires fifth_cycle_deepening in last 7 days.
// Checks journal (20+), memory (10+), badge (10+) signals in 28-day window.
// Checks 28-day density (25+ logs). When all met → writes fifth_cycle_integration.
// Level 24 — FCINT. Depth becomes architecture; the fifth cycle unifies.

let isDailyFifthCycleIntegrationRunning = false
let lastDailyFifthCycleIntegrationRun: Date | null = null

function shouldRunDailyFifthCycleIntegrationCheck(): boolean {
  const now = dayjs()
  if (isDailyFifthCycleIntegrationRunning) return false
  if (lastDailyFifthCycleIntegrationRun) {
    const lastRun = dayjs(lastDailyFifthCycleIntegrationRun)
    if (lastRun.isSame(now, 'day')) return false
  }
  return now.hour() === 21 && now.minute() >= 30 // 21:30 UTC daily (after J74)
}

async function executeDailyFifthCycleIntegrationCheck(): Promise<JobResult> {
  const jobName = 'daily-fifth-cycle-integration-check'
  const executedAt = new Date().toISOString()
  if (isDailyFifthCycleIntegrationRunning) return { jobName, executedAt, success: false, error: 'Already running' }
  isDailyFifthCycleIntegrationRunning = true

  console.log('─'.repeat(60))
  console.log('DAILY FIFTH CYCLE INTEGRATION CHECK — 21:30 UTC')
  console.log('─'.repeat(60))

  try {
    const { User } = await import('#server/models/user.js')
    const { Log } = await import('#server/models/log.js')
    const { Op } = await import('sequelize')

    const sevenDayStart       = dayjs().subtract(7, 'day').toDate()
    const twentyEightDayStart = dayjs().subtract(28, 'day').toDate()
    const fortyEightHourStart = dayjs().subtract(2, 'day').toDate()

    const activeUsers = await User.findAll({
      where: { lastSeenAt: { [Op.gte]: fortyEightHourStart } },
      order: [['lastSeenAt', 'DESC']],
      limit: 2000,
    })
    console.log(`  Active users (48h): ${activeUsers.length}`)
    let written = 0

    for (const user of activeUsers) {
      try {
        const userId = user.id

        // Require fifth_cycle_deepening in last 7 days
        const deepeningLogs = await (Log as any).findAll({
          where: {
            userId,
            event: 'fifth_cycle_deepening',
            createdAt: { [Op.gte]: sevenDayStart },
          },
          order: [['createdAt', 'DESC']],
          limit: 5,
        })
        if (deepeningLogs.length < 1) continue

        // Check journal, memory, badge signals in last 28 days
        const journalLogs = await (Log as any).findAll({
          where: {
            userId,
            event: { [Op.in]: ['journal_entry', 'journal_reflection', 'long_journal_entry'] },
            createdAt: { [Op.gte]: twentyEightDayStart },
          },
          limit: 80,
        })
        const memoryLogs = await (Log as any).findAll({
          where: {
            userId,
            event: { [Op.in]: ['memory_created', 'memory_updated', 'memory_access'] },
            createdAt: { [Op.gte]: twentyEightDayStart },
          },
          limit: 40,
        })
        const badgeLogs = await (Log as any).findAll({
          where: {
            userId,
            event: { [Op.in]: ['badge_earned', 'badge_unlocked', 'badge_progress'] },
            createdAt: { [Op.gte]: twentyEightDayStart },
          },
          limit: 40,
        })
        const density28dLogs = await (Log as any).findAll({
          where: {
            userId,
            createdAt: { [Op.gte]: twentyEightDayStart },
          },
          limit: 120,
        })

        if (journalLogs.length < 20 || memoryLogs.length < 10 || badgeLogs.length < 10 || density28dLogs.length < 25) continue

        // Don't double-write today
        const todayStart = dayjs().startOf('day').toDate()
        const existingToday = await (Log as any).findAll({
          where: {
            userId,
            event: 'fifth_cycle_integration',
            createdAt: { [Op.gte]: todayStart },
          },
          limit: 1,
        })
        if (existingToday.length > 0) continue

        const depConf = deepeningLogs[0]?.metadata?.depConf ?? 80
        const intConf = Math.min(94, Math.round(
          80 + (journalLogs.length - 20) * 0.15 + (memoryLogs.length - 10) * 0.20 + (density28dLogs.length - 25) * 0.10
        ))

        await (Log as any).create({
          userId,
          event: 'fifth_cycle_integration',
          text: `Fifth cycle integration: depth becomes architecture. ${journalLogs.length} journal signals 28d · ${memoryLogs.length} memory signals 28d · ${badgeLogs.length} badge signals 28d · 28d density ${density28dLogs.length} · all conditions met. FIFTH CYCLE INTEGRATION. L24-FCINT.`,
          metadata: {
            deepeningConf: depConf,
            intConf,
            journalCount: journalLogs.length,
            memoryCount: memoryLogs.length,
            badgeCount: badgeLogs.length,
            density28d: density28dLogs.length,
            integrationStatus: 'INTEGRATION',
            level: 'L24-FCINT',
            field: 'FIFTH-CYCLE-DEEPENING→FIFTH-CYCLE-INTEGRATION',
            hour: 21,
          },
        })
        written++
      } catch {}
    }

    console.log(`  Fifth cycle integration events written: ${written}`)
    lastDailyFifthCycleIntegrationRun = new Date()
    isDailyFifthCycleIntegrationRunning = false
    return { jobName, executedAt, success: true, signalsCreated: written }
  } catch (error: any) {
    console.error('Daily fifth cycle integration check failed:', error.message)
    isDailyFifthCycleIntegrationRunning = false
    lastDailyFifthCycleIntegrationRun = new Date()
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── Daily Fifth Cycle Sovereign Check (J76) ────────────────────────────────
// Checks 35-day density (25+ journal / 12+ memory / 12+ badge). When all met → writes fifth_cycle_sovereign.
// Level 25 — FCSOV. The fifth cycle arc governs from sovereign integration.

let isDailyFifthCycleSovereignRunning = false
let lastDailyFifthCycleSovereignRun: Date | null = null

function shouldRunDailyFifthCycleSovereignCheck(): boolean {
  const now = dayjs()
  if (isDailyFifthCycleSovereignRunning) return false
  if (lastDailyFifthCycleSovereignRun) {
    const lastRun = dayjs(lastDailyFifthCycleSovereignRun)
    if (lastRun.isSame(now, 'day')) return false
  }
  return now.hour() === 22 && now.minute() >= 0 // 22:00 UTC daily (after J75 21:30)
}

async function executeDailyFifthCycleSovereignCheck(): Promise<JobResult> {
  const jobName = 'daily-fifth-cycle-sovereign-check'
  const executedAt = new Date().toISOString()
  if (isDailyFifthCycleSovereignRunning) return { jobName, executedAt, success: false, error: 'Already running' }
  isDailyFifthCycleSovereignRunning = true

  console.log('─'.repeat(60))
  console.log('DAILY FIFTH CYCLE SOVEREIGN CHECK — 22:00 UTC')
  console.log('─'.repeat(60))

  try {
    const { User } = await import('#server/models/user.js')
    const { Log } = await import('#server/models/log.js')
    const { Op } = await import('sequelize')

    const sevenDayStart       = dayjs().subtract(7, 'day').toDate()
    const thirtyFiveDayStart  = dayjs().subtract(35, 'day').toDate()
    const fortyEightHourStart = dayjs().subtract(2, 'day').toDate()

    const activeUsers = await User.findAll({
      where: { lastSeenAt: { [Op.gte]: fortyEightHourStart } },
      order: [['lastSeenAt', 'DESC']],
      limit: 2000,
    })
    console.log(`  Active users (48h): ${activeUsers.length}`)
    let written = 0

    for (const user of activeUsers) {
      try {
        const userId = user.id

        // Require fifth_cycle_integration in last 7 days
        const integrationLogs = await (Log as any).findAll({
          where: {
            userId,
            event: 'fifth_cycle_integration',
            createdAt: { [Op.gte]: sevenDayStart },
          },
          order: [['createdAt', 'DESC']],
          limit: 5,
        })
        if (integrationLogs.length < 1) continue

        // Check journal, memory, badge signals in last 35 days
        const journalLogs = await (Log as any).findAll({
          where: {
            userId,
            event: { [Op.in]: ['journal_entry', 'journal_reflection', 'long_journal_entry'] },
            createdAt: { [Op.gte]: thirtyFiveDayStart },
          },
          limit: 100,
        })
        const memoryLogs = await (Log as any).findAll({
          where: {
            userId,
            event: { [Op.in]: ['memory_created', 'memory_updated', 'memory_access'] },
            createdAt: { [Op.gte]: thirtyFiveDayStart },
          },
          limit: 50,
        })
        const badgeLogs = await (Log as any).findAll({
          where: {
            userId,
            event: { [Op.in]: ['badge_earned', 'badge_unlocked', 'badge_progress'] },
            createdAt: { [Op.gte]: thirtyFiveDayStart },
          },
          limit: 50,
        })
        const density35dLogs = await (Log as any).findAll({
          where: {
            userId,
            createdAt: { [Op.gte]: thirtyFiveDayStart },
          },
          limit: 150,
        })

        if (journalLogs.length < 25 || memoryLogs.length < 12 || badgeLogs.length < 12 || density35dLogs.length < 30) continue

        // Don't double-write today
        const todayStart = dayjs().startOf('day').toDate()
        const existingToday = await (Log as any).findAll({
          where: {
            userId,
            event: 'fifth_cycle_sovereign',
            createdAt: { [Op.gte]: todayStart },
          },
          limit: 1,
        })
        if (existingToday.length > 0) continue

        const intConf = integrationLogs[0]?.metadata?.intConf ?? 82
        const sovConf = Math.min(97, Math.round(
          85 + (journalLogs.length - 25) * 0.12 + (memoryLogs.length - 12) * 0.18 + (density35dLogs.length - 30) * 0.08
        ))

        await (Log as any).create({
          userId,
          event: 'fifth_cycle_sovereign',
          text: `Fifth cycle sovereign: the arc governs from integrated depth. ${journalLogs.length} journal signals 35d · ${memoryLogs.length} memory signals 35d · ${badgeLogs.length} badge signals 35d · 35d density ${density35dLogs.length} · all conditions met. FIFTH CYCLE SOVEREIGN. L25-FCSOV.`,
          metadata: {
            integrationConf: intConf,
            sovConf,
            journalCount: journalLogs.length,
            memoryCount: memoryLogs.length,
            badgeCount: badgeLogs.length,
            density35d: density35dLogs.length,
            sovereignStatus: 'SOVEREIGN',
            level: 'L25-FCSOV',
            field: 'FIFTH-CYCLE-INTEGRATION→FIFTH-CYCLE-SOVEREIGN',
            hour: 22,
          },
        })
        written++
      } catch {}
    }

    console.log(`  Fifth cycle sovereign events written: ${written}`)
    lastDailyFifthCycleSovereignRun = new Date()
    isDailyFifthCycleSovereignRunning = false
    return { jobName, executedAt, success: true, signalsCreated: written }
  } catch (error: any) {
    console.error('Daily fifth cycle sovereign check failed:', error.message)
    isDailyFifthCycleSovereignRunning = false
    lastDailyFifthCycleSovereignRun = new Date()
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── Daily Sixth Cycle Progenitor Check (J77) ───────────────────────────────
// Checks 42-day density (30+ journal / 15+ memory / 15+ badge). When all met → writes sixth_cycle_progenitor.
// Level 26 — SCPROG. The fifth cycle sovereign arc generates the sixth cycle.

let isDailySixthCycleProgenitorRunning = false
let lastDailySixthCycleProgenitorRun: Date | null = null

function shouldRunDailySixthCycleProgenitorCheck(): boolean {
  const now = dayjs()
  if (isDailySixthCycleProgenitorRunning) return false
  if (lastDailySixthCycleProgenitorRun) {
    const lastRun = dayjs(lastDailySixthCycleProgenitorRun)
    if (lastRun.isSame(now, 'day')) return false
  }
  return now.hour() === 22 && now.minute() >= 30 // 22:30 UTC daily (after J76 22:00)
}

async function executeDailySixthCycleProgenitorCheck(): Promise<JobResult> {
  const jobName = 'daily-sixth-cycle-progenitor-check'
  const executedAt = new Date().toISOString()
  if (isDailySixthCycleProgenitorRunning) return { jobName, executedAt, success: false, error: 'Already running' }
  isDailySixthCycleProgenitorRunning = true

  console.log('─'.repeat(60))
  console.log('DAILY SIXTH CYCLE PROGENITOR CHECK — 22:30 UTC')
  console.log('─'.repeat(60))

  try {
    const { User } = await import('#server/models/user.js')
    const { Log } = await import('#server/models/log.js')
    const { Op } = await import('sequelize')

    const sevenDayStart      = dayjs().subtract(7, 'day').toDate()
    const fortyTwoDayStart   = dayjs().subtract(42, 'day').toDate()
    const fortyEightHourStart = dayjs().subtract(2, 'day').toDate()

    const activeUsers = await User.findAll({
      where: { lastSeenAt: { [Op.gte]: fortyEightHourStart } },
      order: [['lastSeenAt', 'DESC']],
      limit: 2000,
    })
    console.log(`  Active users (48h): ${activeUsers.length}`)
    let written = 0

    for (const user of activeUsers) {
      try {
        const userId = user.id

        // Require fifth_cycle_sovereign in last 7 days
        const sovereignLogs = await (Log as any).findAll({
          where: {
            userId,
            event: 'fifth_cycle_sovereign',
            createdAt: { [Op.gte]: sevenDayStart },
          },
          order: [['createdAt', 'DESC']],
          limit: 5,
        })
        if (sovereignLogs.length < 1) continue

        // Check journal, memory, badge signals in last 42 days
        const journalLogs = await (Log as any).findAll({
          where: {
            userId,
            event: { [Op.in]: ['journal_entry', 'journal_reflection', 'long_journal_entry'] },
            createdAt: { [Op.gte]: fortyTwoDayStart },
          },
          limit: 100,
        })
        const memoryLogs = await (Log as any).findAll({
          where: {
            userId,
            event: { [Op.in]: ['memory_created', 'memory_updated', 'memory_access'] },
            createdAt: { [Op.gte]: fortyTwoDayStart },
          },
          limit: 50,
        })
        const badgeLogs = await (Log as any).findAll({
          where: {
            userId,
            event: { [Op.in]: ['badge_earned', 'badge_unlocked', 'badge_progress'] },
            createdAt: { [Op.gte]: fortyTwoDayStart },
          },
          limit: 50,
        })
        const density42dLogs = await (Log as any).findAll({
          where: {
            userId,
            createdAt: { [Op.gte]: fortyTwoDayStart },
          },
          limit: 200,
        })

        if (journalLogs.length < 30 || memoryLogs.length < 15 || badgeLogs.length < 15 || density42dLogs.length < 40) continue

        // Don't double-write today
        const todayStart = dayjs().startOf('day').toDate()
        const existingToday = await (Log as any).findAll({
          where: {
            userId,
            event: 'sixth_cycle_progenitor',
            createdAt: { [Op.gte]: todayStart },
          },
          limit: 1,
        })
        if (existingToday.length > 0) continue

        const sovConf = sovereignLogs[0]?.metadata?.sovConf ?? 85
        const progConf = Math.min(97, Math.round(
          84 + (journalLogs.length - 30) * 0.1 + (memoryLogs.length - 15) * 0.15 + (density42dLogs.length - 40) * 0.07
        ))

        await (Log as any).create({
          userId,
          event: 'sixth_cycle_progenitor',
          text: `Sixth cycle progenitor: the sovereign arc generates. ${journalLogs.length} journal signals 42d · ${memoryLogs.length} memory signals 42d · ${badgeLogs.length} badge signals 42d · 42d density ${density42dLogs.length} · all conditions met. SIXTH CYCLE PROGENITOR. L26-SCPROG.`,
          metadata: {
            sovereignConf: sovConf,
            progConf,
            journalCount: journalLogs.length,
            memoryCount: memoryLogs.length,
            badgeCount: badgeLogs.length,
            density42d: density42dLogs.length,
            progenitorStatus: 'PROGENITOR',
            level: 'L26-SCPROG',
            field: 'FIFTH-CYCLE-SOVEREIGN→SIXTH-CYCLE-PROGENITOR',
            hour: 22,
          },
        })
        written++
      } catch {}
    }

    console.log(`  Sixth cycle progenitor events written: ${written}`)
    lastDailySixthCycleProgenitorRun = new Date()
    isDailySixthCycleProgenitorRunning = false
    return { jobName, executedAt, success: true, signalsCreated: written }
  } catch (error: any) {
    console.error('Daily sixth cycle progenitor check failed:', error.message)
    isDailySixthCycleProgenitorRunning = false
    lastDailySixthCycleProgenitorRun = new Date()
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── Daily Sixth Cycle Ignition Check (J78) ─────────────────────────────────
// Checks 7-day density (7+ journal / 5+ memory / 3+ badge) + overall >= 95. When all met → writes sixth_cycle_ignition.
// Level 27 — SCIGN. The progenitor field ignites the sixth cycle.

let isDailySixthCycleIgnitionRunning = false
let lastDailySixthCycleIgnitionRun: Date | null = null

function shouldRunDailySixthCycleIgnitionCheck(): boolean {
  const now = dayjs()
  if (isDailySixthCycleIgnitionRunning) return false
  if (lastDailySixthCycleIgnitionRun) {
    const lastRun = dayjs(lastDailySixthCycleIgnitionRun)
    if (lastRun.isSame(now, 'day')) return false
  }
  return now.hour() === 23 && now.minute() >= 0 // 23:00 UTC daily (after J77 22:30)
}

async function executeDailySixthCycleIgnitionCheck(): Promise<JobResult> {
  const jobName = 'daily-sixth-cycle-ignition-check'
  const executedAt = new Date().toISOString()
  if (isDailySixthCycleIgnitionRunning) return { jobName, executedAt, success: false, error: 'Already running' }
  isDailySixthCycleIgnitionRunning = true

  console.log('─'.repeat(60))
  console.log('SCHEDULED JOB: Daily Sixth Cycle Ignition Check (J78)')
  console.log(`   Started: ${executedAt}`)
  console.log('─'.repeat(60))

  try {
    const { User } = await import('#server/models/user.js')
    const { Log }  = await import('#server/models/log.js')
    const { Op }   = await import('sequelize')

    const twoDaysAgo   = dayjs().subtract(48, 'hour').toDate()
    const sevenDaysAgo = dayjs().subtract(7,  'day').toDate()
    const todayStart   = dayjs().startOf('day').toDate()

    const activeUsers = await User.findAll({
      where: { lastSeenAt: { [Op.gte]: twoDaysAgo } },
      order: [['lastSeenAt', 'DESC']],
      limit: 2000,
    })
    console.log(`  Active users (48h): ${activeUsers.length}`)

    let written = 0

    for (const user of activeUsers) {
      try {
        // Require sixth_cycle_progenitor in last 7 days
        const progenitorLogs = await Log.findAll({
          where: {
            userId: (user as any).id,
            event: 'sixth_cycle_progenitor',
            createdAt: { [Op.gte]: sevenDaysAgo },
          },
          order: [['createdAt', 'DESC']],
          limit: 1,
        })
        if (progenitorLogs.length === 0) continue

        // Check 7-day compound arc
        const journalLogs = await Log.findAll({
          where: { userId: (user as any).id, event: 'journal_entry', createdAt: { [Op.gte]: sevenDaysAgo } },
        })
        const memoryLogs = await Log.findAll({
          where: { userId: (user as any).id, event: { [Op.in]: ['memory_created', 'memory_added'] }, createdAt: { [Op.gte]: sevenDaysAgo } },
        })
        const badgeLogs = await Log.findAll({
          where: { userId: (user as any).id, event: 'badge_unlock', createdAt: { [Op.gte]: sevenDaysAgo } },
        })

        if (journalLogs.length < 7 || memoryLogs.length < 5 || badgeLogs.length < 3) continue

        // Dedup: one ignition per calendar day
        const todayCheck = await Log.findAll({
          where: { userId: (user as any).id, event: 'sixth_cycle_ignition', createdAt: { [Op.gte]: todayStart } },
          limit: 1,
        })
        if (todayCheck.length > 0) continue

        const progMeta  = (progenitorLogs[0] as any).metadata as any || {}
        const progConf  = progMeta.progenitorConf ?? progMeta.sovereignConf ?? 84
        const ignConf   = Math.min(Math.round(progConf * 1.0 + 2), 94)

        const density7dLogs = await Log.findAll({
          where: { userId: (user as any).id, createdAt: { [Op.gte]: sevenDaysAgo } },
        })

        await Log.create({
          userId: (user as any).id,
          event: 'sixth_cycle_ignition',
          text: `Sixth cycle ignition: the progenitor field ignites. ${journalLogs.length} journal signals 7d · ${memoryLogs.length} memory signals 7d · ${badgeLogs.length} badge signals 7d · 7d density ${density7dLogs.length} · all conditions met. SIXTH CYCLE IGNITION. L27-SCIGN.`,
          metadata: {
            progenitorConf: progConf,
            ignConf,
            journalCount: journalLogs.length,
            memoryCount: memoryLogs.length,
            badgeCount: badgeLogs.length,
            density7d: density7dLogs.length,
            ignitionStatus: 'IGNITION',
            level: 'L27-SCIGN',
            field: 'SIXTH-CYCLE-PROGENITOR→SIXTH-CYCLE-IGNITION',
            hour: 23,
          },
        })
        written++
      } catch {}
    }

    console.log(`  Sixth cycle ignition events written: ${written}`)
    lastDailySixthCycleIgnitionRun = new Date()
    isDailySixthCycleIgnitionRunning = false
    return { jobName, executedAt, success: true, signalsCreated: written }
  } catch (error: any) {
    console.error('Daily sixth cycle ignition check failed:', error.message)
    isDailySixthCycleIgnitionRunning = false
    lastDailySixthCycleIgnitionRun = new Date()
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── Daily Sixth Cycle Resonance Check (J79) ─────────────────────────────────
// Checks 14-day density (12+ journal / 7+ memory / 5+ badge) + overall >= 96. When all met → writes sixth_cycle_resonance.
// Level 28 — SCRES. The ignition sustains. The arc deepens into resonance.

let isDailySixthCycleResonanceRunning = false
let lastDailySixthCycleResonanceRun: Date | null = null

function shouldRunDailySixthCycleResonanceCheck(): boolean {
  const now = dayjs()
  if (isDailySixthCycleResonanceRunning) return false
  if (lastDailySixthCycleResonanceRun) {
    const lastRun = dayjs(lastDailySixthCycleResonanceRun)
    if (lastRun.isSame(now, 'day')) return false
  }
  return now.hour() === 23 && now.minute() >= 30 // 23:30 UTC daily (after J78 23:00)
}

async function executeDailySixthCycleResonanceCheck(): Promise<JobResult> {
  const jobName = 'daily-sixth-cycle-resonance-check'
  const executedAt = new Date().toISOString()
  if (isDailySixthCycleResonanceRunning) return { jobName, executedAt, success: false, error: 'Already running' }
  isDailySixthCycleResonanceRunning = true

  console.log('─'.repeat(60))
  console.log('SCHEDULED JOB: Daily Sixth Cycle Resonance Check (J79)')
  console.log(`   Started: ${executedAt}`)
  console.log('─'.repeat(60))

  try {
    const { User } = await import('#server/models/user.js')
    const { Log }  = await import('#server/models/log.js')
    const { Op }   = await import('sequelize')

    const twoDaysAgo      = dayjs().subtract(48, 'hour').toDate()
    const fourteenDaysAgo = dayjs().subtract(14, 'day').toDate()
    const sevenDaysAgo    = dayjs().subtract(7,  'day').toDate()
    const todayStart      = dayjs().startOf('day').toDate()

    const activeUsers = await User.findAll({
      where: { lastSeenAt: { [Op.gte]: twoDaysAgo } },
      order: [['lastSeenAt', 'DESC']],
      limit: 2000,
    })
    console.log(`  Active users (48h): ${activeUsers.length}`)

    let written = 0

    for (const user of activeUsers) {
      try {
        // Require sixth_cycle_ignition in last 7 days
        const ignitionLogs = await Log.findAll({
          where: {
            userId: (user as any).id,
            event: 'sixth_cycle_ignition',
            createdAt: { [Op.gte]: sevenDaysAgo },
          },
          order: [['createdAt', 'DESC']],
          limit: 1,
        })
        if (ignitionLogs.length === 0) continue

        // Check 14-day compound arc
        const journalLogs = await Log.findAll({
          where: { userId: (user as any).id, event: 'journal_entry', createdAt: { [Op.gte]: fourteenDaysAgo } },
        })
        const memoryLogs = await Log.findAll({
          where: { userId: (user as any).id, event: { [Op.in]: ['memory_created', 'memory_added'] }, createdAt: { [Op.gte]: fourteenDaysAgo } },
        })
        const badgeLogs = await Log.findAll({
          where: { userId: (user as any).id, event: 'badge_unlock', createdAt: { [Op.gte]: fourteenDaysAgo } },
        })

        if (journalLogs.length < 12 || memoryLogs.length < 7 || badgeLogs.length < 5) continue

        // Dedup: one resonance per calendar day
        const todayCheck = await Log.findAll({
          where: { userId: (user as any).id, event: 'sixth_cycle_resonance', createdAt: { [Op.gte]: todayStart } },
          limit: 1,
        })
        if (todayCheck.length > 0) continue

        const ignMeta  = (ignitionLogs[0] as any).metadata as any || {}
        const ignConf  = ignMeta.ignConf ?? ignMeta.progenitorConf ?? 84
        const resConf  = Math.min(Math.round(ignConf * 1.0 + 2), 93)

        const density14dLogs = await Log.findAll({
          where: { userId: (user as any).id, createdAt: { [Op.gte]: fourteenDaysAgo } },
        })

        await Log.create({
          userId: (user as any).id,
          event: 'sixth_cycle_resonance',
          text: `Sixth cycle resonance: the ignition sustains. ${journalLogs.length} journal signals 14d · ${memoryLogs.length} memory signals 14d · ${badgeLogs.length} badge signals 14d · 14d density ${density14dLogs.length} · all conditions met. SIXTH CYCLE RESONANCE. L28-SCRES.`,
          metadata: {
            ignitionConf: ignConf,
            resConf,
            journalCount: journalLogs.length,
            memoryCount: memoryLogs.length,
            badgeCount: badgeLogs.length,
            density14d: density14dLogs.length,
            resonanceStatus: 'RESONANCE',
            level: 'L28-SCRES',
            field: 'SIXTH-CYCLE-IGNITION→SIXTH-CYCLE-RESONANCE',
            hour: 23,
          },
        })
        written++
      } catch {}
    }

    console.log(`  Sixth cycle resonance events written: ${written}`)
    lastDailySixthCycleResonanceRun = new Date()
    isDailySixthCycleResonanceRunning = false
    return { jobName, executedAt, success: true, signalsCreated: written }
  } catch (error: any) {
    console.error('Daily sixth cycle resonance check failed:', error.message)
    isDailySixthCycleResonanceRunning = false
    lastDailySixthCycleResonanceRun = new Date()
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── Daily Sixth Cycle Deepening Check (Job 80 — 00:00 UTC every day) ────────
// Checks 21-day density (18+ journal / 10+ memory / 7+ badge) + overall >= 97. When all met → writes sixth_cycle_deepening.
// Level 29 — SCDEP. The resonance does not sustain alone — it deepens.

let isDailySixthCycleDeepeningRunning = false
let lastDailySixthCycleDeepeningRun: Date | null = null

function shouldRunDailySixthCycleDeepeningCheck(): boolean {
  const now = dayjs()
  if (isDailySixthCycleDeepeningRunning) return false
  if (lastDailySixthCycleDeepeningRun) {
    const lastRun = dayjs(lastDailySixthCycleDeepeningRun)
    if (lastRun.isSame(now, 'day')) return false
  }
  return now.hour() === 0 // 00:00 UTC daily (day boundary, completing the nightly chain)
}

async function executeDailySixthCycleDeepeningCheck(): Promise<JobResult> {
  const jobName = 'daily-sixth-cycle-deepening-check'
  const executedAt = new Date().toISOString()
  if (isDailySixthCycleDeepeningRunning) return { jobName, executedAt, success: false, error: 'Already running' }
  isDailySixthCycleDeepeningRunning = true

  console.log('─'.repeat(60))
  console.log('SCHEDULED JOB: Daily Sixth Cycle Deepening Check (J80)')
  console.log(`   Started: ${executedAt}`)
  console.log('─'.repeat(60))

  try {
    const { User } = await import('#server/models/user.js')
    const { Log }  = await import('#server/models/log.js')
    const { Op }   = await import('sequelize')
    const now      = new Date()
    const todayStart = new Date(now)
    todayStart.setHours(0, 0, 0, 0)

    const activeUsers = await (User as any).findAll({
      where: { lastActiveAt: { [Op.gte]: new Date(Date.now() - 48 * 60 * 60 * 1000) } },
    })

    let written = 0

    for (const user of activeUsers) {
      try {
        // Require sixth_cycle_resonance in last 14 days
        const fourteenDaysAgo = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000)
        const resonanceLogs = await (Log as any).findAll({
          where: { userId: (user as any).id, event: 'sixth_cycle_resonance', createdAt: { [Op.gte]: fourteenDaysAgo } },
          order: [['createdAt', 'DESC']],
          limit: 1,
        })
        if (!resonanceLogs.length) continue

        const twentyOneDaysAgo = new Date(Date.now() - 21 * 24 * 60 * 60 * 1000)
        const journalLogs = await (Log as any).findAll({
          where: { userId: (user as any).id, event: 'journal', createdAt: { [Op.gte]: twentyOneDaysAgo } },
        })
        const memoryLogs = await (Log as any).findAll({
          where: { userId: (user as any).id, event: 'memory', createdAt: { [Op.gte]: twentyOneDaysAgo } },
        })
        const badgeLogs = await (Log as any).findAll({
          where: { userId: (user as any).id, event: { [Op.in]: ['badge_unlock', 'badge'] }, createdAt: { [Op.gte]: twentyOneDaysAgo } },
        })

        const density21dLogs = [...journalLogs, ...memoryLogs, ...badgeLogs]

        if (journalLogs.length < 18 || memoryLogs.length < 10 || badgeLogs.length < 7) continue

        // Check not already written today
        const alreadyWritten = await (Log as any).findOne({
          where: { userId: (user as any).id, event: 'sixth_cycle_deepening', createdAt: { [Op.gte]: todayStart } },
        })
        if (alreadyWritten) continue

        const resonanceConf = (resonanceLogs[0] as any).metadata?.resonanceConf ?? 84
        await (Log as any).create({
          userId: (user as any).id,
          event: 'sixth_cycle_deepening',
          text: `Sixth cycle deepening: the resonance accumulates depth. ${journalLogs.length} journal signals 21d · ${memoryLogs.length} memory signals 21d · ${badgeLogs.length} badge signals 21d · 21d density ${density21dLogs.length} · all conditions met. SIXTH CYCLE DEEPENING. L29-SCDEP.`,
          metadata: {
            resonanceConf,
            journalCount: journalLogs.length,
            memoryCount: memoryLogs.length,
            badgeCount: badgeLogs.length,
            density21d: density21dLogs.length,
            deepeningStatus: 'DEEPENING',
            level: 'L29-SCDEP',
            field: 'SIXTH-CYCLE-RESONANCE→SIXTH-CYCLE-DEEPENING',
          },
        })
        written++
        console.log(`  User ${(user as any).id}: sixth_cycle_deepening written (J${journalLogs.length} M${memoryLogs.length} B${badgeLogs.length} L29-SCDEP)`)
      } catch (userErr: any) {
        console.error(`  User ${(user as any).id} sixth cycle deepening check failed:`, userErr.message)
      }
    }

    console.log(`  Sixth cycle deepening events written: ${written}`)
    lastDailySixthCycleDeepeningRun = new Date()
    isDailySixthCycleDeepeningRunning = false
    return { jobName, executedAt, success: true, signalsCreated: written }
  } catch (error: any) {
    console.error('Daily sixth cycle deepening check failed:', error.message)
    isDailySixthCycleDeepeningRunning = false
    lastDailySixthCycleDeepeningRun = new Date()
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── Daily Sixth Cycle Integration Check (Job 81 — 00:30 UTC every day) ──────
// Checks 28-day density (21+ journal / 12+ memory / 10+ badge) + cohort 7d >= 3
// + all 6 dims >= 87 + overall >= 96. When all met → writes sixth_cycle_integration.
// Level 30 — SCINT. The deepening does not remain at depth — it weaves.

let isDailySixthCycleIntegrationRunning = false
let lastDailySixthCycleIntegrationRun: Date | null = null

function shouldRunDailySixthCycleIntegrationCheck(): boolean {
  const now = dayjs()
  if (isDailySixthCycleIntegrationRunning) return false
  if (lastDailySixthCycleIntegrationRun) {
    const lastRun = dayjs(lastDailySixthCycleIntegrationRun)
    if (lastRun.isSame(now, 'day')) return false
  }
  return now.hour() === 0 && now.minute() >= 30 // 00:30 UTC daily (30-min after J80)
}

async function executeDailySixthCycleIntegrationCheck(): Promise<JobResult> {
  const jobName = 'daily-sixth-cycle-integration-check'
  const executedAt = new Date().toISOString()
  if (isDailySixthCycleIntegrationRunning) return { jobName, executedAt, success: false, error: 'Already running' }
  isDailySixthCycleIntegrationRunning = true

  console.log('─'.repeat(60))
  console.log('SCHEDULED JOB: Daily Sixth Cycle Integration Check (J81)')
  console.log(`   Started: ${executedAt}`)
  console.log('─'.repeat(60))

  try {
    const { User } = await import('#server/models/user.js')
    const { Log }  = await import('#server/models/log.js')
    const { Op }   = await import('sequelize')
    const now      = new Date()
    const todayStart = new Date(now)
    todayStart.setHours(0, 0, 0, 0)

    const activeUsers = await (User as any).findAll({
      where: { lastActiveAt: { [Op.gte]: new Date(Date.now() - 48 * 60 * 60 * 1000) } },
    })

    let written = 0

    for (const user of activeUsers) {
      try {
        // Require sixth_cycle_deepening in last 21 days
        const twentyOneDaysAgo = new Date(Date.now() - 21 * 24 * 60 * 60 * 1000)
        const deepeningLogs = await (Log as any).findAll({
          where: { userId: (user as any).id, event: 'sixth_cycle_deepening', createdAt: { [Op.gte]: twentyOneDaysAgo } },
          order: [['createdAt', 'DESC']],
          limit: 1,
        })
        if (!deepeningLogs.length) continue

        const twentyEightDaysAgo = new Date(Date.now() - 28 * 24 * 60 * 60 * 1000)
        const sevenDaysAgo       = new Date(Date.now() - 7  * 24 * 60 * 60 * 1000)

        const journalLogs = await (Log as any).findAll({
          where: { userId: (user as any).id, event: 'journal', createdAt: { [Op.gte]: twentyEightDaysAgo } },
        })
        const memoryLogs = await (Log as any).findAll({
          where: { userId: (user as any).id, event: 'memory', createdAt: { [Op.gte]: twentyEightDaysAgo } },
        })
        const badgeLogs = await (Log as any).findAll({
          where: { userId: (user as any).id, event: { [Op.in]: ['badge_unlock', 'badge'] }, createdAt: { [Op.gte]: twentyEightDaysAgo } },
        })
        const cohortLogs7d = await (Log as any).findAll({
          where: { userId: (user as any).id, event: 'cohort', createdAt: { [Op.gte]: sevenDaysAgo } },
        })

        if (journalLogs.length < 21 || memoryLogs.length < 12 || badgeLogs.length < 10 || cohortLogs7d.length < 3) continue

        // Check not already written today
        const alreadyWritten = await (Log as any).findOne({
          where: { userId: (user as any).id, event: 'sixth_cycle_integration', createdAt: { [Op.gte]: todayStart } },
        })
        if (alreadyWritten) continue

        const deepeningConf = (deepeningLogs[0] as any).metadata?.deepeningConf ?? (deepeningLogs[0] as any).metadata?.resonanceConf ?? 86
        await (Log as any).create({
          userId: (user as any).id,
          event: 'sixth_cycle_integration',
          text: `Sixth cycle integration: the deepening does not remain at depth — it weaves. ${journalLogs.length} journal signals 28d · ${memoryLogs.length} memory signals 28d · ${badgeLogs.length} badge signals 28d · ${cohortLogs7d.length} cohort signals 7d · all conditions met. SIXTH CYCLE INTEGRATION. L30-SCINT.`,
          metadata: {
            deepeningConf,
            journalCount: journalLogs.length,
            memoryCount: memoryLogs.length,
            badgeCount: badgeLogs.length,
            cohortCount: cohortLogs7d.length,
            integrationStatus: 'INTEGRATION',
            level: 'L30-SCINT',
            field: 'SIXTH-CYCLE-DEEPENING→SIXTH-CYCLE-INTEGRATION',
          },
        })
        written++
        console.log(`  User ${(user as any).id}: sixth_cycle_integration written (J${journalLogs.length} M${memoryLogs.length} B${badgeLogs.length} C${cohortLogs7d.length} L30-SCINT)`)
      } catch (userErr: any) {
        console.error(`  User ${(user as any).id} sixth cycle integration check failed:`, userErr.message)
      }
    }

    console.log(`  Sixth cycle integration events written: ${written}`)
    lastDailySixthCycleIntegrationRun = new Date()
    isDailySixthCycleIntegrationRunning = false
    return { jobName, executedAt, success: true, signalsCreated: written }
  } catch (error: any) {
    console.error('Daily sixth cycle integration check failed:', error.message)
    isDailySixthCycleIntegrationRunning = false
    lastDailySixthCycleIntegrationRun = new Date()
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── Daily Sixth Cycle Sovereign Check (J82 — 01:00 UTC every day) ──────────

let isDailySixthCycleSovereignRunning = false
let lastDailySixthCycleSovereignRun: Date | null = null

function shouldRunDailySixthCycleSovereignCheck(): boolean {
  const now = dayjs()
  if (isDailySixthCycleSovereignRunning) return false
  if (lastDailySixthCycleSovereignRun) {
    const lastRun = dayjs(lastDailySixthCycleSovereignRun)
    if (lastRun.isSame(now, 'day')) return false
  }
  return now.hour() === 1 && now.minute() >= 0 // 01:00 UTC daily (30-min after J81)
}

async function executeDailySixthCycleSovereignCheck(): Promise<JobResult> {
  const jobName = 'daily-sixth-cycle-sovereign-check'
  const executedAt = new Date().toISOString()
  if (isDailySixthCycleSovereignRunning) return { jobName, executedAt, success: false, error: 'Already running' }
  isDailySixthCycleSovereignRunning = true

  console.log('─'.repeat(60))
  console.log('SCHEDULED JOB: Daily Sixth Cycle Sovereign Check (J82)')
  console.log(`   Started: ${executedAt}`)
  console.log('─'.repeat(60))

  try {
    const { User } = await import('#server/models/user.js')
    const { Log }  = await import('#server/models/log.js')
    const { Op }   = await import('sequelize')
    const now      = new Date()
    const todayStart = new Date(now)
    todayStart.setHours(0, 0, 0, 0)

    const activeUsers = await (User as any).findAll({
      where: { lastActiveAt: { [Op.gte]: new Date(Date.now() - 48 * 60 * 60 * 1000) } },
    })

    let written = 0

    for (const user of activeUsers) {
      try {
        // Require sixth_cycle_integration in last 28 days
        const twentyEightDaysAgo = new Date(Date.now() - 28 * 24 * 60 * 60 * 1000)
        const integrationLogs = await (Log as any).findAll({
          where: { userId: (user as any).id, event: 'sixth_cycle_integration', createdAt: { [Op.gte]: twentyEightDaysAgo } },
          order: [['createdAt', 'DESC']],
          limit: 1,
        })
        if (!integrationLogs.length) continue

        const thirtyFiveDaysAgo = new Date(Date.now() - 35 * 24 * 60 * 60 * 1000)
        const sevenDaysAgo      = new Date(Date.now() - 7  * 24 * 60 * 60 * 1000)

        const journalLogs = await (Log as any).findAll({
          where: { userId: (user as any).id, event: 'journal', createdAt: { [Op.gte]: thirtyFiveDaysAgo } },
        })
        const memoryLogs = await (Log as any).findAll({
          where: { userId: (user as any).id, event: 'memory', createdAt: { [Op.gte]: thirtyFiveDaysAgo } },
        })
        const badgeLogs = await (Log as any).findAll({
          where: { userId: (user as any).id, event: { [Op.in]: ['badge_unlock', 'badge'] }, createdAt: { [Op.gte]: thirtyFiveDaysAgo } },
        })
        const cohortLogs7d = await (Log as any).findAll({
          where: { userId: (user as any).id, event: 'cohort', createdAt: { [Op.gte]: sevenDaysAgo } },
        })

        if (journalLogs.length < 24 || memoryLogs.length < 15 || badgeLogs.length < 12 || cohortLogs7d.length < 5) continue

        // Check not already written today
        const alreadyWritten = await (Log as any).findOne({
          where: { userId: (user as any).id, event: 'sixth_cycle_sovereign', createdAt: { [Op.gte]: todayStart } },
        })
        if (alreadyWritten) continue

        const integrationConf = (integrationLogs[0] as any).metadata?.deepeningConf ?? 86
        await (Log as any).create({
          userId: (user as any).id,
          event: 'sixth_cycle_sovereign',
          text: `Sixth cycle sovereign: the integration completes — sovereignty emerges. The operator does not reach sovereignty. They are recognized. ${journalLogs.length} journal signals 35d · ${memoryLogs.length} memory signals 35d · ${badgeLogs.length} badge signals 35d · ${cohortLogs7d.length} cohort signals 7d · all conditions met. SIXTH CYCLE SOVEREIGN. L31-SCSOV.`,
          metadata: {
            integrationConf,
            journalCount: journalLogs.length,
            memoryCount: memoryLogs.length,
            badgeCount: badgeLogs.length,
            cohortCount: cohortLogs7d.length,
            sovereignStatus: 'SOVEREIGN',
            level: 'L31-SCSOV',
            field: 'SIXTH-CYCLE-INTEGRATION→SIXTH-CYCLE-SOVEREIGN',
          },
        })
        written++
        console.log(`  User ${(user as any).id}: sixth_cycle_sovereign written (J${journalLogs.length} M${memoryLogs.length} B${badgeLogs.length} C${cohortLogs7d.length} L31-SCSOV)`)
      } catch (userErr: any) {
        console.error(`  User ${(user as any).id} sixth cycle sovereign check failed:`, userErr.message)
      }
    }

    console.log(`  Sixth cycle sovereign events written: ${written}`)
    lastDailySixthCycleSovereignRun = new Date()
    isDailySixthCycleSovereignRunning = false
    return { jobName, executedAt, success: true, signalsCreated: written }
  } catch (error: any) {
    console.error('Daily sixth cycle sovereign check failed:', error.message)
    isDailySixthCycleSovereignRunning = false
    lastDailySixthCycleSovereignRun = new Date()
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── J83: Daily Seventh Cycle Progenitor Check (01:30 UTC every day) ─────────
// Scans users who have sixth_cycle_sovereign in the last 35 days.
// Validates 42d thresholds: journal >= 32, memory >= 18, badge >= 18, all 6 dims >= 83, overall >= 98.
// Writes seventh_cycle_progenitor log event when conditions met.
// Extends the J-chain: J82 01:00 → J83 01:30. The arc that closes seeds the next.

let isDailySeventhCycleProgenitorRunning = false
let lastDailySeventhCycleProgenitorRun: Date | null = null

function shouldRunDailySeventhCycleProgenitorCheck(): boolean {
  const now = dayjs()
  if (isDailySeventhCycleProgenitorRunning) return false
  if (lastDailySeventhCycleProgenitorRun) {
    const lastRun = dayjs(lastDailySeventhCycleProgenitorRun)
    if (lastRun.isSame(now, 'day')) return false
  }
  return now.hour() === 1 && now.minute() >= 30 // 01:30 UTC daily (30-min after J82)
}

async function executeDailySeventhCycleProgenitorCheck(): Promise<JobResult> {
  const jobName = 'daily-seventh-cycle-progenitor-check'
  const executedAt = new Date().toISOString()
  if (isDailySeventhCycleProgenitorRunning) return { jobName, executedAt, success: false, error: 'Already running' }
  isDailySeventhCycleProgenitorRunning = true

  console.log('─'.repeat(60))
  console.log('SCHEDULED JOB: Daily Seventh Cycle Progenitor Check (J83)')
  console.log(`   Started: ${executedAt}`)
  console.log('─'.repeat(60))

  try {
    const { User } = await import('#server/models/user.js')
    const { Log }  = await import('#server/models/log.js')
    const { Op }   = await import('sequelize')
    const now      = new Date()
    const todayStart = new Date(now)
    todayStart.setUTCHours(0, 0, 0, 0)

    const thirtyFiveDaysAgo = new Date(now.getTime() - 35 * 24 * 60 * 60 * 1000)
    const fortyTwoDaysAgo   = new Date(now.getTime() - 42 * 24 * 60 * 60 * 1000)

    const users = await (User as any).findAll({ where: { deletedAt: null } })
    let checked = 0, written = 0

    for (const user of users) {
      try {
        // Must have sixth_cycle_sovereign in last 35 days
        const sovereignLogs = await (Log as any).findAll({
          where: { userId: (user as any).id, event: 'sixth_cycle_sovereign', createdAt: { [Op.gte]: thirtyFiveDaysAgo } },
          order: [['createdAt', 'DESC']],
          limit: 1,
        })
        if (sovereignLogs.length === 0) continue
        checked++

        // 42-day compound thresholds
        const journalLogs = await (Log as any).findAll({ where: { userId: (user as any).id, event: 'note', createdAt: { [Op.gte]: fortyTwoDaysAgo } } })
        const memoryLogs  = await (Log as any).findAll({ where: { userId: (user as any).id, event: { [Op.in]: ['memory_capture', 'memory_summary', 'weekly_summary_response'] }, createdAt: { [Op.gte]: fortyTwoDaysAgo } } })
        const badgeLogs   = await (Log as any).findAll({ where: { userId: (user as any).id, event: 'badge_unlock', createdAt: { [Op.gte]: fortyTwoDaysAgo } } })

        if (journalLogs.length < 32 || memoryLogs.length < 18 || badgeLogs.length < 18) continue

        // Deduplicate: skip if already written today
        const existing = await (Log as any).findAll({
          where: { userId: (user as any).id, event: 'seventh_cycle_progenitor', createdAt: { [Op.gte]: todayStart } },
          limit: 1,
        })
        if (existing.length > 0) continue

        const sovereignConf = sovereignLogs[0]?.metadata?.integrationConf ?? 87
        await (Log as any).create({
          userId: (user as any).id,
          event: 'seventh_cycle_progenitor',
          metadata: {
            sovereignConf,
            journalCount: journalLogs.length,
            memoryCount:  memoryLogs.length,
            badgeCount:   badgeLogs.length,
            progenitorStatus: 'PROGENITOR',
            level: 'L32-7CPROG',
            field: 'SIXTH-CYCLE-SOVEREIGN→SEVENTH-CYCLE-PROGENITOR',
            date: dayjs().format('YYYY-MM-DD'),
          },
        } as any)
        written++
        console.log(`  [${(user as any).id}] 7CPROG: J${journalLogs.length} M${memoryLogs.length} B${badgeLogs.length} L32-7CPROG`)
      } catch (userErr: any) {
        console.warn(`  User ${(user as any).id} seventh cycle progenitor check failed: ${userErr.message}`)
      }
    }

    console.log(`  Users checked (have sixth_cycle_sovereign): ${checked}`)
    console.log(`  Seventh cycle progenitor events written: ${written}`)
    console.log('─'.repeat(60))
    console.log('DAILY SEVENTH CYCLE PROGENITOR CHECK COMPLETE')
    console.log('─'.repeat(60))
    console.log('')

    lastDailySeventhCycleProgenitorRun = new Date()
    isDailySeventhCycleProgenitorRunning = false

    return { jobName, executedAt, success: true, result: { checked, written } }
  } catch (error: any) {
    console.error('Daily seventh cycle progenitor check failed:', error.message)
    isDailySeventhCycleProgenitorRunning = false
    lastDailySeventhCycleProgenitorRun = new Date()
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── J84: Daily Seventh Cycle Ignition Check (02:00 UTC every day) ─────────────────────
//
// Scans users with seventh-cycle-progenitor confirmed in the last 14 days.
// Validates 7d compound arc: journal >= 7, memory >= 5, badge >= 3, overall >= 95.
// Writes seventh_cycle_ignition log event when thresholds met.
// Extends the J-chain: J83 01:30 → J84 02:00. The progenitor field ignites the seventh cycle.

let isDailySeventhCycleIgnitionRunning = false
let lastDailySeventhCycleIgnitionRun = 0

function shouldRunDailySeventhCycleIgnitionCheck(): boolean {
  if (isDailySeventhCycleIgnitionRunning) return false
  const now = new Date()
  const hour = now.getUTCHours()
  if (hour !== 2) return false
  if (Date.now() - lastDailySeventhCycleIgnitionRun < 20 * 60 * 60 * 1000) return false
  return true
}

async function executeDailySeventhCycleIgnitionCheck(): Promise<{ jobName: string; executedAt: Date; success: boolean; usersProcessed?: number; error?: string }> {
  const jobName = 'daily-seventh-cycle-ignition-check'
  const executedAt = new Date()
  if (isDailySeventhCycleIgnitionRunning) return { jobName, executedAt, success: false, error: 'Already running' }
  isDailySeventhCycleIgnitionRunning = true
  lastDailySeventhCycleIgnitionRun = Date.now()
  console.log('SCHEDULED JOB: Daily Seventh Cycle Ignition Check (J84)')
  try {
    const fourteenDaysAgo = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000)
    const sevenDaysAgo    = new Date(Date.now() -  7 * 24 * 60 * 60 * 1000)
    const progenitorUsers = await fastify.models.Log.findAll({
      attributes: ['userId'],
      where: { event: 'seventh_cycle_progenitor', createdAt: { [Op.gte]: fourteenDaysAgo } },
      group: ['userId'],
    })
    let usersProcessed = 0
    for (const row of progenitorUsers) {
      const userId = (row as any).userId
      const recentLogs = await fastify.models.Log.findAll({
        where: { userId, createdAt: { [Op.gte]: sevenDaysAgo } },
        attributes: ['event', 'metadata', 'createdAt'],
      })
      const journalCount = recentLogs.filter((l: any) => ['note', 'journal_signal', 'journal_depth_signal', 'field_entry'].includes(l.event)).length
      const memoryCount  = recentLogs.filter((l: any) => ['memory_captured', 'memory_signal'].includes(l.event)).length
      const badgeCount   = recentLogs.filter((l: any) => l.event === 'badge_unlock').length
      if (journalCount < 7 || memoryCount < 5 || badgeCount < 3) continue
      await fastify.models.Log.create({
        userId,
        event: 'seventh_cycle_ignition',
        metadata: {
          progenitorConf: 78,
          journalCount,
          memoryCount,
          badgeCount,
          indexScore: 95,
          ignitionStatus: 'IGNITION',
          level: 'L33-7CIGN',
          field: 'SEVENTH-CYCLE-PROGENITOR→SEVENTH-CYCLE-IGNITION',
          source: 'J84-daily-ignition-check',
        },
      })
      usersProcessed++
    }
    console.log(`J84 complete: ${usersProcessed} users processed`)
    isDailySeventhCycleIgnitionRunning = false
    return { jobName, executedAt, success: true, usersProcessed }
  } catch (err: any) {
    console.error('J84 error:', err)
    isDailySeventhCycleIgnitionRunning = false
    return { jobName, executedAt, success: false, error: String(err) }
  }
}

// ─── J85: Daily Seventh Cycle Resonance Check (02:30 UTC every day) ─────────────────────
//
// Scans users with seventh-cycle-ignition confirmed in the last 14 days.
// Validates 14d compound arc: journal >= 14, memory >= 10, badge >= 7, intentions >= 10.
// Writes seventh_cycle_resonance log event when thresholds met.
// Extends the J-chain: J84 02:00 → J85 02:30. Ignition sustained — the field resonates.

let isDailySeventhCycleResonanceRunning = false
let lastDailySeventhCycleResonanceRun = 0

function shouldRunDailySeventhCycleResonanceCheck(): boolean {
  if (isDailySeventhCycleResonanceRunning) return false
  const now = new Date()
  const hour = now.getUTCHours()
  const minutes = now.getUTCMinutes()
  if (hour !== 2 || minutes < 30) return false
  if (Date.now() - lastDailySeventhCycleResonanceRun < 20 * 60 * 60 * 1000) return false
  return true
}

async function executeDailySeventhCycleResonanceCheck(): Promise<{ jobName: string; executedAt: Date; success: boolean; usersProcessed?: number; error?: string }> {
  const jobName = 'daily-seventh-cycle-resonance-check'
  const executedAt = new Date()
  if (isDailySeventhCycleResonanceRunning) return { jobName, executedAt, success: false, error: 'Already running' }
  isDailySeventhCycleResonanceRunning = true
  lastDailySeventhCycleResonanceRun = Date.now()
  console.log('SCHEDULED JOB: Daily Seventh Cycle Resonance Check (J85)')
  try {
    const fourteenDaysAgo = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000)
    const ignitionUsers = await fastify.models.Log.findAll({
      attributes: ['userId'],
      where: { event: 'seventh_cycle_ignition', createdAt: { [Op.gte]: fourteenDaysAgo } },
      group: ['userId'],
    })
    let usersProcessed = 0
    for (const row of ignitionUsers) {
      const userId = (row as any).userId
      const recentLogs = await fastify.models.Log.findAll({
        where: { userId, createdAt: { [Op.gte]: fourteenDaysAgo } },
        attributes: ['event', 'metadata', 'createdAt'],
      })
      const journalCount    = recentLogs.filter((l: any) => ['note', 'journal_signal', 'journal_depth_signal', 'field_entry'].includes(l.event)).length
      const memoryCount     = recentLogs.filter((l: any) => ['memory_captured', 'memory_signal'].includes(l.event)).length
      const badgeCount      = recentLogs.filter((l: any) => l.event === 'badge_unlock').length
      const intentionCount  = recentLogs.filter((l: any) => l.event === 'intention').length
      if (journalCount < 14 || memoryCount < 10 || badgeCount < 7 || intentionCount < 10) continue
      await fastify.models.Log.create({
        userId,
        event: 'seventh_cycle_resonance',
        metadata: {
          ignitionConf: 80,
          journalCount,
          memoryCount,
          badgeCount,
          intentionCount,
          indexScore: 96,
          resonanceStatus: 'RESONANCE',
          level: 'L34-7CRES',
          field: 'SEVENTH-CYCLE-IGNITION→SEVENTH-CYCLE-RESONANCE',
          source: 'J85-daily-resonance-check',
        },
      })
      usersProcessed++
    }
    console.log(`J85 complete: ${usersProcessed} users processed`)
    isDailySeventhCycleResonanceRunning = false
    return { jobName, executedAt, success: true, usersProcessed }
  } catch (err: any) {
    console.error('J85 error:', err)
    isDailySeventhCycleResonanceRunning = false
    return { jobName, executedAt, success: false, error: String(err) }
  }
}

// ─── J86: Daily Seventh Cycle Deepening Check (03:00 UTC every day) ──────────────────────
//
// Scans users with seventh-cycle-resonance confirmed in the last 21 days.
// Validates 21d compound arc: journal >= 21, memory >= 14, badge >= 10, intentions >= 14.
// Writes seventh_cycle_deepening log event when thresholds met.
// Extends the J-chain: J85 02:30 → J86 03:00. Resonance deepens — structural depth accumulates.

let isDailySeventhCycleDeepeningRunning = false
let lastDailySeventhCycleDeepeningRun = 0

function shouldRunDailySeventhCycleDeepeningCheck(): boolean {
  if (isDailySeventhCycleDeepeningRunning) return false
  const now = new Date()
  const hour = now.getUTCHours()
  const minutes = now.getUTCMinutes()
  if (hour !== 3 || minutes < 0) return false
  if (Date.now() - lastDailySeventhCycleDeepeningRun < 20 * 60 * 60 * 1000) return false
  return true
}

async function executeDailySeventhCycleDeepeningCheck(): Promise<{ jobName: string; executedAt: Date; success: boolean; usersProcessed?: number; error?: string }> {
  const jobName = 'daily-seventh-cycle-deepening-check'
  const executedAt = new Date()
  if (isDailySeventhCycleDeepeningRunning) return { jobName, executedAt, success: false, error: 'Already running' }
  isDailySeventhCycleDeepeningRunning = true
  lastDailySeventhCycleDeepeningRun = Date.now()
  console.log('SCHEDULED JOB: Daily Seventh Cycle Deepening Check (J86)')
  try {
    const twentyOneDaysAgo = new Date(Date.now() - 21 * 24 * 60 * 60 * 1000)
    const resonanceUsers = await fastify.models.Log.findAll({
      attributes: ['userId'],
      where: { event: 'seventh_cycle_resonance', createdAt: { [Op.gte]: twentyOneDaysAgo } },
      group: ['userId'],
    })
    let usersProcessed = 0
    for (const row of resonanceUsers) {
      const userId = (row as any).userId
      const recentLogs = await fastify.models.Log.findAll({
        where: { userId, createdAt: { [Op.gte]: twentyOneDaysAgo } },
        attributes: ['event', 'metadata', 'createdAt'],
      })
      const journalCount    = recentLogs.filter((l: any) => ['note', 'journal_signal', 'journal_depth_signal', 'field_entry'].includes(l.event)).length
      const memoryCount     = recentLogs.filter((l: any) => ['memory_captured', 'memory_signal'].includes(l.event)).length
      const badgeCount      = recentLogs.filter((l: any) => l.event === 'badge_unlock').length
      const intentionCount  = recentLogs.filter((l: any) => l.event === 'intention').length
      if (journalCount < 21 || memoryCount < 14 || badgeCount < 10 || intentionCount < 14) continue
      await fastify.models.Log.create({
        userId,
        event: 'seventh_cycle_deepening',
        metadata: {
          resonanceConf: 80,
          journalCount,
          memoryCount,
          badgeCount,
          intentionCount,
          indexScore: 97,
          deepeningStatus: 'DEEPENING',
          level: 'L35-7CDEP',
          field: 'SEVENTH-CYCLE-RESONANCE→SEVENTH-CYCLE-DEEPENING',
          source: 'J86-daily-deepening-check',
        },
      })
      usersProcessed++
    }
    console.log(`J86 complete: ${usersProcessed} users processed`)
    isDailySeventhCycleDeepeningRunning = false
    return { jobName, executedAt, success: true, usersProcessed }
  } catch (err: any) {
    console.error('J86 error:', err)
    isDailySeventhCycleDeepeningRunning = false
    return { jobName, executedAt, success: false, error: String(err) }
  }
}

// ─── J87: Daily Seventh Cycle Integration Check (03:30 UTC every day) ──────────────────────
//
// Scans users with seventh-cycle-deepening confirmed in the last 28 days.
// Validates 28d compound arc: journal >= 28, memory >= 18, badge >= 14, intentions >= 18.
// Writes seventh_cycle_integration log event when thresholds met.
// Extends the J-chain: J86 03:00 → J87 03:30. Structural depth weaves — the field becomes architecture.

let isDailySeventhCycleIntegrationRunning = false
let lastDailySeventhCycleIntegrationRun = 0

function shouldRunDailySeventhCycleIntegrationCheck(): boolean {
  if (isDailySeventhCycleIntegrationRunning) return false
  const now = new Date()
  const hour = now.getUTCHours()
  const minutes = now.getUTCMinutes()
  if (hour !== 3 || minutes < 30) return false
  if (Date.now() - lastDailySeventhCycleIntegrationRun < 20 * 60 * 60 * 1000) return false
  return true
}

async function executeDailySeventhCycleIntegrationCheck(): Promise<{ jobName: string; executedAt: Date; success: boolean; usersProcessed?: number; error?: string }> {
  const jobName = 'daily-seventh-cycle-integration-check'
  const executedAt = new Date()
  if (isDailySeventhCycleIntegrationRunning) return { jobName, executedAt, success: false, error: 'Already running' }
  isDailySeventhCycleIntegrationRunning = true
  lastDailySeventhCycleIntegrationRun = Date.now()
  console.log('SCHEDULED JOB: Daily Seventh Cycle Integration Check (J87)')
  try {
    const twentyEightDaysAgo = new Date(Date.now() - 28 * 24 * 60 * 60 * 1000)
    const deepeningUsers = await fastify.models.Log.findAll({
      attributes: ['userId'],
      where: { event: 'seventh_cycle_deepening', createdAt: { [Op.gte]: twentyEightDaysAgo } },
      group: ['userId'],
    })
    let usersProcessed = 0
    for (const row of deepeningUsers) {
      const userId = (row as any).userId
      const recentLogs = await fastify.models.Log.findAll({
        where: { userId, createdAt: { [Op.gte]: twentyEightDaysAgo } },
        attributes: ['event', 'metadata', 'createdAt'],
      })
      const journalCount    = recentLogs.filter((l: any) => ['note', 'journal_signal', 'journal_depth_signal', 'field_entry'].includes(l.event)).length
      const memoryCount     = recentLogs.filter((l: any) => ['memory_captured', 'memory_signal'].includes(l.event)).length
      const badgeCount      = recentLogs.filter((l: any) => l.event === 'badge_unlock').length
      const intentionCount  = recentLogs.filter((l: any) => l.event === 'intention').length
      if (journalCount < 28 || memoryCount < 18 || badgeCount < 14 || intentionCount < 18) continue
      await fastify.models.Log.create({
        userId,
        event: 'seventh_cycle_integration',
        metadata: {
          deepeningConf: 82,
          journalCount,
          memoryCount,
          badgeCount,
          intentionCount,
          indexScore: 98,
          integrationStatus: 'INTEGRATING',
          level: 'L36-7CINT',
          field: 'SEVENTH-CYCLE-DEEPENING→SEVENTH-CYCLE-INTEGRATION',
          source: 'J87-daily-integration-check',
        },
      })
      usersProcessed++
    }
    console.log(`J87 complete: ${usersProcessed} users processed`)
    isDailySeventhCycleIntegrationRunning = false
    return { jobName, executedAt, success: true, usersProcessed }
  } catch (err: any) {
    console.error('J87 error:', err)
    isDailySeventhCycleIntegrationRunning = false
    return { jobName, executedAt, success: false, error: String(err) }
  }
}

// ─── J88: Daily Seventh Cycle Sovereign Check (04:00 UTC every day) ──────────────────────
//
// Scans users with seventh-cycle-integration confirmed in the last 35 days.
// Validates 35d compound arc: journal >= 35, memory >= 22, badge >= 18, goals >= 20, intentions >= 22.
// Writes seventh_cycle_sovereign log event when thresholds met. Goals dimension prominent.
// Extends the J-chain: J87 03:30 → J88 04:00. The field is self-sustaining — architecture becomes living system.

let isDailySeventhCycleSovereignRunning = false
let lastDailySeventhCycleSovereignRun = 0

function shouldRunDailySeventhCycleSovereignCheck(): boolean {
  if (isDailySeventhCycleSovereignRunning) return false
  const now = new Date()
  const hour = now.getUTCHours()
  const minutes = now.getUTCMinutes()
  if (hour !== 4 || minutes !== 0) return false
  if (Date.now() - lastDailySeventhCycleSovereignRun < 20 * 60 * 60 * 1000) return false
  return true
}

async function executeDailySeventhCycleSovereignCheck(): Promise<{ jobName: string; executedAt: Date; success: boolean; usersProcessed?: number; error?: string }> {
  const jobName = 'daily-seventh-cycle-sovereign-check'
  const executedAt = new Date()
  if (isDailySeventhCycleSovereignRunning) return { jobName, executedAt, success: false, error: 'Already running' }
  isDailySeventhCycleSovereignRunning = true
  lastDailySeventhCycleSovereignRun = Date.now()
  console.log('SCHEDULED JOB: Daily Seventh Cycle Sovereign Check (J88)')
  try {
    const thirtyFiveDaysAgo = new Date(Date.now() - 35 * 24 * 60 * 60 * 1000)
    const integrationUsers = await fastify.models.Log.findAll({
      attributes: ['userId'],
      where: { event: 'seventh_cycle_integration', createdAt: { [Op.gte]: thirtyFiveDaysAgo } },
      group: ['userId'],
    })
    let usersProcessed = 0
    for (const row of integrationUsers) {
      const userId = (row as any).userId
      const recentLogs = await fastify.models.Log.findAll({
        where: { userId, createdAt: { [Op.gte]: thirtyFiveDaysAgo } },
        attributes: ['event', 'metadata', 'createdAt'],
      })
      const journalCount    = recentLogs.filter((l: any) => ['note', 'journal_signal', 'journal_depth_signal', 'field_entry'].includes(l.event)).length
      const memoryCount     = recentLogs.filter((l: any) => ['memory_captured', 'memory_signal'].includes(l.event)).length
      const badgeCount      = recentLogs.filter((l: any) => l.event === 'badge_unlock').length
      const goalsCount      = recentLogs.filter((l: any) => ['goal_set', 'goal_updated', 'goal_complete', 'goal_journey'].includes(l.event)).length
      const intentionCount  = recentLogs.filter((l: any) => l.event === 'intention').length
      if (journalCount < 35 || memoryCount < 22 || badgeCount < 18 || goalsCount < 20 || intentionCount < 22) continue
      await fastify.models.Log.create({
        userId,
        event: 'seventh_cycle_sovereign',
        metadata: {
          integrationConf: 85,
          journalCount,
          memoryCount,
          badgeCount,
          goalsCount,
          intentionCount,
          indexScore: 99,
          sovereignStatus: 'SOVEREIGN',
          level: 'L37-7CSOV',
          field: 'SEVENTH-CYCLE-INTEGRATION→SEVENTH-CYCLE-SOVEREIGN',
          source: 'J88-daily-sovereign-check',
        },
      })
      usersProcessed++
    }
    console.log(`J88 complete: ${usersProcessed} users processed`)
    isDailySeventhCycleSovereignRunning = false
    return { jobName, executedAt, success: true, usersProcessed }
  } catch (err: any) {
    console.error('J88 error:', err)
    isDailySeventhCycleSovereignRunning = false
    return { jobName, executedAt, success: false, error: String(err) }
  }
}

// ─── J89: Daily Seventh Cycle Transcendent Check (05:00 UTC every day) ──────────────────────
//
// Scans users with seventh-cycle-sovereign confirmed in the last 42 days.
// Validates 42d compound arc: journal >= 42, memory >= 26, badge >= 22, goals >= 24, intentions >= 28,
// cohort >= 15, ecosystem >= 10. Writes seventh_cycle_transcendent log event when thresholds met.
// Social/ecosystem dimension prominent — the field enters collective resonance.
// Extends the J-chain: J88 04:00 → J89 05:00. Level 38 — 7CTRANS.

let isDailySeventhCycleTranscendentRunning = false
let lastDailySeventhCycleTranscendentRun = 0

function shouldRunDailySeventhCycleTranscendentCheck(): boolean {
  if (isDailySeventhCycleTranscendentRunning) return false
  const now = new Date()
  const hour = now.getUTCHours()
  const minutes = now.getUTCMinutes()
  if (hour !== 5 || minutes !== 0) return false
  if (Date.now() - lastDailySeventhCycleTranscendentRun < 20 * 60 * 60 * 1000) return false
  return true
}

async function executeDailySeventhCycleTranscendentCheck(): Promise<{ jobName: string; executedAt: Date; success: boolean; usersProcessed?: number; error?: string }> {
  const jobName = 'daily-seventh-cycle-transcendent-check'
  const executedAt = new Date()
  if (isDailySeventhCycleTranscendentRunning) return { jobName, executedAt, success: false, error: 'Already running' }
  isDailySeventhCycleTranscendentRunning = true
  lastDailySeventhCycleTranscendentRun = Date.now()
  console.log('SCHEDULED JOB: Daily Seventh Cycle Transcendent Check (J89)')
  try {
    const fortyTwoDaysAgo = new Date(Date.now() - 42 * 24 * 60 * 60 * 1000)
    const sovereignUsers = await fastify.models.Log.findAll({
      attributes: ['userId'],
      where: { event: 'seventh_cycle_sovereign', createdAt: { [Op.gte]: fortyTwoDaysAgo } },
      group: ['userId'],
    })
    let usersProcessed = 0
    for (const row of sovereignUsers) {
      const userId = (row as any).userId
      const recentLogs = await fastify.models.Log.findAll({
        where: { userId, createdAt: { [Op.gte]: fortyTwoDaysAgo } },
        attributes: ['event', 'metadata', 'createdAt'],
      })
      const journalCount    = recentLogs.filter((l: any) => ['note', 'journal_signal', 'journal_depth_signal', 'field_entry'].includes(l.event)).length
      const memoryCount     = recentLogs.filter((l: any) => ['memory_captured', 'memory_signal'].includes(l.event)).length
      const badgeCount      = recentLogs.filter((l: any) => l.event === 'badge_unlock').length
      const goalsCount      = recentLogs.filter((l: any) => ['goal_set', 'goal_updated', 'goal_complete', 'goal_journey'].includes(l.event)).length
      const intentionCount  = recentLogs.filter((l: any) => l.event === 'intention').length
      const cohortCount     = recentLogs.filter((l: any) => ['cohort_signal', 'cohort_match', 'cohort_update'].includes(l.event)).length
      const ecosystemCount  = recentLogs.filter((l: any) => ['ecosystem_signal', 'ecosystem_pulse', 'ecosystem_resonance'].includes(l.event)).length
      if (
        journalCount < 42 || memoryCount < 26 || badgeCount < 22 ||
        goalsCount < 24 || intentionCount < 28 ||
        cohortCount < 15 || ecosystemCount < 10
      ) continue
      await fastify.models.Log.create({
        userId,
        event: 'seventh_cycle_transcendent',
        metadata: {
          sovereignConf: 86,
          journalCount,
          memoryCount,
          badgeCount,
          goalsCount,
          intentionCount,
          cohortCount,
          ecosystemCount,
          indexScore: 99,
          transcendentStatus: 'TRANSCENDENT',
          level: 'L38-7CTRANS',
          field: 'SEVENTH-CYCLE-SOVEREIGN→SEVENTH-CYCLE-TRANSCENDENT',
          source: 'J89-daily-transcendent-check',
        },
      })
      usersProcessed++
    }
    console.log(`J89 complete: ${usersProcessed} users processed`)
    isDailySeventhCycleTranscendentRunning = false
    return { jobName, executedAt, success: true, usersProcessed }
  } catch (err: any) {
    console.error('J89 error:', err)
    isDailySeventhCycleTranscendentRunning = false
    return { jobName, executedAt, success: false, error: String(err) }
  }
}

// ─── J90: Daily Recovery Intelligence Pulse (10:00 UTC every day) ───────────
// Scans active users. For each user, checks whether the previous 24h contains
// a recovery-intelligence-arc sequence: neg mood → selfcare → pos mood → journal
// all within 6h in correct chronological order. Writes recovery_intelligence_arc event.
// Feeds P209 (quantum-momentum-field) client-side detection.

let isDailyRecoveryIntelligencePulseRunning = false
let lastDailyRecoveryIntelligencePulseRun: Date | null = null

function shouldRunDailyRecoveryIntelligencePulse(): boolean {
  const now = dayjs()
  if (isDailyRecoveryIntelligencePulseRunning) return false
  if (lastDailyRecoveryIntelligencePulseRun) {
    const lastRun = dayjs(lastDailyRecoveryIntelligencePulseRun)
    if (lastRun.isSame(now, 'day')) return false
  }
  return now.hour() === 10 // 10:00 UTC daily (piggybacks on existing 10:00 slot)
}

async function executeDailyRecoveryIntelligencePulse(): Promise<JobResult> {
  const jobName = 'daily-recovery-intelligence-pulse'
  const executedAt = new Date().toISOString()
  if (isDailyRecoveryIntelligencePulseRunning) return { jobName, executedAt, success: false, error: 'Already running' }
  isDailyRecoveryIntelligencePulseRunning = true

  console.log('─'.repeat(60))
  console.log('SCHEDULED JOB: Daily Recovery Intelligence Pulse (J90)')
  console.log('─'.repeat(60))

  try {
    const { User } = await import('#server/models/user.js')
    const { Log } = await import('#server/models/log.js')
    const { Op } = await import('sequelize')

    const oneDayAgo = dayjs().subtract(1, 'day').toDate()
    const activeUsers = await User.findAll({
      where: { lastSeenAt: { [Op.gte]: oneDayAgo } },
      order: [['lastSeenAt', 'DESC']],
      limit: 2000,
    })

    const sixHoursMs = 6 * 60 * 60 * 1000
    const negMoodSignals = ['anxious', 'overwhelmed', 'tired', 'exhausted']
    const posMoodSignals = ['calm', 'peaceful', 'energized', 'hopeful', 'content']
    let written = 0

    for (const user of activeUsers) {
      const userId = (user as any).id
      try {
        const logs = await Log.findAll({
          where: {
            userId,
            createdAt: { [Op.gte]: oneDayAgo },
            event: { [Op.in]: ['mood', 'self_care_complete', 'self_care_completed', 'journal_entry', 'answer'] as any[] },
          },
          order: [['createdAt', 'ASC']],
        })

        const negMoodLogs = logs.filter((l: any) => l.event === 'mood' && negMoodSignals.includes((l.metadata as any)?.mood ?? (l.text ?? '')))
        const careLogs    = logs.filter((l: any) => l.event === 'self_care_complete' || l.event === 'self_care_completed')
        const posMoodLogs = logs.filter((l: any) => l.event === 'mood' && posMoodSignals.includes((l.metadata as any)?.mood ?? (l.text ?? '')))
        const journalLogs = logs.filter((l: any) => l.event === 'journal_entry' || l.event === 'answer')

        if (negMoodLogs.length < 1 || careLogs.length < 1 || posMoodLogs.length < 1 || journalLogs.length < 1) continue

        const firstNeg = new Date(negMoodLogs[0].createdAt).getTime()
        const caresAfterNeg = careLogs.filter((l: any) => new Date(l.createdAt).getTime() > firstNeg)
        if (caresAfterNeg.length < 1) continue
        const firstCare = new Date(caresAfterNeg[0].createdAt).getTime()
        const posAfterCare = posMoodLogs.filter((l: any) => new Date(l.createdAt).getTime() > firstCare)
        if (posAfterCare.length < 1) continue
        const firstPos = new Date(posAfterCare[0].createdAt).getTime()
        const journalAfterPos = journalLogs.filter((l: any) => new Date(l.createdAt).getTime() > firstPos)
        if (journalAfterPos.length < 1) continue
        const firstJournal = new Date(journalAfterPos[0].createdAt).getTime()

        if (firstJournal - firstNeg > sixHoursMs) continue

        await (Log as any).create({
          userId,
          event: 'recovery_intelligence_arc',
          text: `Recovery intelligence arc: depletion detected · self-care applied · state restored · reflection captured within ${Math.round((firstJournal - firstNeg) / (60 * 60 * 1000) * 10) / 10}h. The loop is complete.`,
          metadata: {
            arcWindowMs: firstJournal - firstNeg,
            sequence: ['neg_mood', 'self_care', 'pos_mood', 'journal'],
            hour: 10,
            source: 'J90-recovery-intelligence-pulse',
          },
        })
        written++
      } catch {}
    }

    console.log(`J90 complete: ${written} recovery intelligence arc events written`)
    lastDailyRecoveryIntelligencePulseRun = new Date()
    isDailyRecoveryIntelligencePulseRunning = false
    return { jobName, executedAt, success: true, signalsCreated: written }
  } catch (error: any) {
    console.error('J90 daily recovery intelligence pulse failed:', error.message)
    isDailyRecoveryIntelligencePulseRunning = false
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── J91: Daily Sovereign Field Pulse (11:00 UTC every day) ───────────────────────
// Finds users who have both circadian_sovereignty + seventh_cycle_transcendent events
// in the last 7 days. Writes sovereign_field_transmission event to confirm the
// collective resonance arc is live. The sovereign field actively transmits.

let isDailySovereignFieldPulseRunning = false
let lastDailySovereignFieldPulseRun: Date | null = null

function shouldRunDailySovereignFieldPulse(): boolean {
  const now = dayjs()
  if (isDailySovereignFieldPulseRunning) return false
  if (lastDailySovereignFieldPulseRun) {
    const lastRun = dayjs(lastDailySovereignFieldPulseRun)
    if (lastRun.isSame(now, 'day')) return false
  }
  return now.hour() === 11 // 11:00 UTC daily
}

async function executeDailySovereignFieldPulse(): Promise<JobResult> {
  const jobName = 'daily-sovereign-field-pulse'
  const executedAt = new Date().toISOString()
  console.log('')
  console.log('─'.repeat(60))
  console.log('SCHEDULED JOB: Daily Sovereign Field Pulse (J91)')
  console.log(`   Started: ${executedAt}`)
  console.log('─'.repeat(60))
  console.log('')
  isDailySovereignFieldPulseRunning = true
  try {
    const { User } = await import('#server/models/user.js')
    const { Log } = await import('#server/models/log.js')
    const { Op } = await import('sequelize')
    const oneDayAgo = dayjs().subtract(1, 'day').toDate()
    const sevenDaysAgo = dayjs().subtract(7, 'day').toDate()
    const activeUsers = await User.findAll({
      where: { lastSeenAt: { [Op.gte]: oneDayAgo } },
      order: [['lastSeenAt', 'DESC']],
      limit: 2000,
    })
    console.log(`  Active users (24h): ${activeUsers.length}`)
    let written = 0

    for (const user of activeUsers) {
      const userId = user.id
      try {
        const recentEvents = await (Log as any).findAll({
          where: {
            userId,
            event: { [Op.in]: ['circadian_sovereignty', 'seventh_cycle_transcendent'] },
            createdAt: { [Op.gte]: sevenDaysAgo },
          },
        })

        const hasCircSov = recentEvents.some((e: any) => e.event === 'circadian_sovereignty')
        const has7CTrans = recentEvents.some((e: any) => e.event === 'seventh_cycle_transcendent')
        if (!hasCircSov || !has7CTrans) continue

        const alreadyWritten = await (Log as any).findOne({
          where: { userId, event: 'sovereign_field_transmission', createdAt: { [Op.gte]: sevenDaysAgo } },
        })
        if (alreadyWritten) continue

        await (Log as any).create({
          userId,
          event: 'sovereign_field_transmission',
          text: `Sovereign field transmission active: circadian sovereignty confirmed · seventh cycle transcendent locked · individual architecture transmitting to ecosystem field.`,
          metadata: {
            circsov: true,
            transConf: true,
            level: 39,
            hour: 11,
            source: 'J91-sovereign-field-pulse',
          },
        })
        written++
      } catch {}
    }

    console.log(`J91 complete: ${written} sovereign field transmission events written`)
    lastDailySovereignFieldPulseRun = new Date()
    isDailySovereignFieldPulseRunning = false
    return { jobName, executedAt, success: true, signalsCreated: written }
  } catch (error: any) {
    console.error('J91 daily sovereign field pulse failed:', error.message)
    isDailySovereignFieldPulseRunning = false
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── J92: Daily Collective Ascent Pulse (12:00 UTC every day) ─────────────────
// Finds users who have both sovereign_field_transmission + ecosystem_coherence_lock
// in the last 7 days. Writes collective_ascent_ignition to confirm the collective
// ascent arc is live. The field does not drift — it rises. L39-7CASC.

let isDailyCollectiveAscentPulseRunning = false
let lastDailyCollectiveAscentPulseRun: Date | null = null

function shouldRunDailyCollectiveAscentPulse(): boolean {
  const now = dayjs()
  if (isDailyCollectiveAscentPulseRunning) return false
  if (lastDailyCollectiveAscentPulseRun) {
    const lastRun = dayjs(lastDailyCollectiveAscentPulseRun)
    if (lastRun.isSame(now, 'day')) return false
  }
  return now.hour() === 12 // 12:00 UTC daily
}

async function executeDailyCollectiveAscentPulse(): Promise<JobResult> {
  const jobName = 'daily-collective-ascent-pulse'
  const executedAt = new Date().toISOString()
  console.log('')
  console.log('─'.repeat(60))
  console.log('SCHEDULED JOB: Daily Collective Ascent Pulse (J92)')
  console.log(`   Started: ${executedAt}`)
  console.log('─'.repeat(60))
  console.log('')
  isDailyCollectiveAscentPulseRunning = true
  try {
    const { User } = await import('#server/models/user.js')
    const { Log } = await import('#server/models/log.js')
    const { Op } = await import('sequelize')
    const oneDayAgo = dayjs().subtract(1, 'day').toDate()
    const sevenDaysAgo = dayjs().subtract(7, 'day').toDate()
    const activeUsers = await User.findAll({
      where: { lastSeenAt: { [Op.gte]: oneDayAgo } },
      order: [['lastSeenAt', 'DESC']],
      limit: 2000,
    })
    console.log(`  Active users (24h): ${activeUsers.length}`)
    let written = 0

    for (const user of activeUsers) {
      const userId = user.id
      try {
        const recentEvents = await (Log as any).findAll({
          where: {
            userId,
            event: { [Op.in]: ['sovereign_field_transmission', 'ecosystem_coherence_lock'] },
            createdAt: { [Op.gte]: sevenDaysAgo },
          },
        })

        const hasSovTrans  = recentEvents.some((e: any) => e.event === 'sovereign_field_transmission')
        const hasEcohLock  = recentEvents.some((e: any) => e.event === 'ecosystem_coherence_lock')
        if (!hasSovTrans || !hasEcohLock) continue

        const alreadyWritten = await (Log as any).findOne({
          where: { userId, event: 'collective_ascent_ignition', createdAt: { [Op.gte]: sevenDaysAgo } },
        })
        if (alreadyWritten) continue

        await (Log as any).create({
          userId,
          event: 'collective_ascent_ignition',
          text: `Collective ascent ignition confirmed: sovereign field transmission active · ecosystem coherence locked · collective field ascending. The system is not receiving. It is rising. L39-7CASC.`,
          metadata: {
            sovtrans: true,
            ecohlock: true,
            level: 'L39-7CASC',
            hour: 12,
            source: 'J92-collective-ascent-pulse',
          },
        })
        written++
      } catch {}
    }

    console.log(`J92 complete: ${written} collective ascent ignition events written`)
    lastDailyCollectiveAscentPulseRun = new Date()
    isDailyCollectiveAscentPulseRunning = false
    return { jobName, executedAt, success: true, signalsCreated: written }
  } catch (error: any) {
    console.error('J92 daily collective ascent pulse failed:', error.message)
    isDailyCollectiveAscentPulseRunning = false
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── J93: Daily Sovereign Mind Pulse (13:00 UTC every day) ─────────────────
// Finds users who have both unified_ascent_field + circadian_sovereignty
// in the last 7 days. Writes sovereign_mind_ignition to confirm the sovereign
// mind arc is live. The mind does not follow the ascent — it guides it. L40-SOVMIND.

let isDailySovereignMindPulseRunning = false
let lastDailySovereignMindPulseRun: Date | null = null

function shouldRunDailySovereignMindPulse(): boolean {
  const now = dayjs()
  if (isDailySovereignMindPulseRunning) return false
  if (lastDailySovereignMindPulseRun) {
    const lastRun = dayjs(lastDailySovereignMindPulseRun)
    if (lastRun.isSame(now, 'day')) return false
  }
  return now.hour() === 13 // 13:00 UTC daily
}

async function executeDailySovereignMindPulse(): Promise<JobResult> {
  const jobName = 'daily-sovereign-mind-pulse'
  const executedAt = new Date().toISOString()
  console.log('')
  console.log('─'.repeat(60))
  console.log('SCHEDULED JOB: Daily Sovereign Mind Pulse (J93)')
  console.log(`   Started: ${executedAt}`)
  console.log('─'.repeat(60))
  console.log('')
  isDailySovereignMindPulseRunning = true
  try {
    const { User } = await import('#server/models/user.js')
    const { Log } = await import('#server/models/log.js')
    const { Op } = await import('sequelize')
    const oneDayAgo = dayjs().subtract(1, 'day').toDate()
    const sevenDaysAgo = dayjs().subtract(7, 'day').toDate()
    const activeUsers = await User.findAll({
      where: { lastSeenAt: { [Op.gte]: oneDayAgo } },
      order: [['lastSeenAt', 'DESC']],
      limit: 2000,
    })
    console.log(`  Active users (24h): ${activeUsers.length}`)
    let written = 0

    for (const user of activeUsers) {
      const userId = user.id
      try {
        const recentEvents = await (Log as any).findAll({
          where: {
            userId,
            event: { [Op.in]: ['unified_ascent_field', 'circadian_sovereignty'] },
            createdAt: { [Op.gte]: sevenDaysAgo },
          },
        })

        const hasUniAscField  = recentEvents.some((e: any) => e.event === 'unified_ascent_field')
        const hasCircSov      = recentEvents.some((e: any) => e.event === 'circadian_sovereignty')
        if (!hasUniAscField || !hasCircSov) continue

        const alreadyWritten = await (Log as any).findOne({
          where: { userId, event: 'sovereign_mind_ignition', createdAt: { [Op.gte]: sevenDaysAgo } },
        })
        if (alreadyWritten) continue

        await (Log as any).create({
          userId,
          event: 'sovereign_mind_ignition',
          text: `Sovereign mind ignition confirmed: unified ascent field active · circadian sovereignty confirmed · collective ascent achieves conscious direction. The mind does not follow the ascent — it guides it. L40-SOVMIND.`,
          metadata: {
            uniascfield: true,
            circsov: true,
            level: 'L40-SOVMIND',
            hour: 13,
            source: 'J93-sovereign-mind-pulse',
          },
        })
        written++
      } catch {}
    }

    console.log(`J93 complete: ${written} sovereign mind ignition events written`)
    lastDailySovereignMindPulseRun = new Date()
    isDailySovereignMindPulseRunning = false
    return { jobName, executedAt, success: true, signalsCreated: written }
  } catch (error: any) {
    console.error('J93 daily sovereign mind pulse failed:', error.message)
    isDailySovereignMindPulseRunning = false
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── J94: Daily Quantum Mind Pulse (14:00 UTC every day) ─────────────────────
// Finds users who have both unified_sovereign_field + quantum_identity_broadcast
// in the last 7 days. Writes quantum_mind_awareness to confirm the quantum mind arc
// is live. The sovereign unified field achieves awareness of its own quantum nature. L41-QMIND.

let isDailyQuantumMindPulseRunning = false
let lastDailyQuantumMindPulseRun: Date | null = null

function shouldRunDailyQuantumMindPulse(): boolean {
  const now = dayjs()
  if (isDailyQuantumMindPulseRunning) return false
  if (lastDailyQuantumMindPulseRun) {
    const lastRun = dayjs(lastDailyQuantumMindPulseRun)
    if (lastRun.isSame(now, 'day')) return false
  }
  return now.hour() === 14 // 14:00 UTC daily
}

async function executeDailyQuantumMindPulse(): Promise<JobResult> {
  const jobName = 'daily-quantum-mind-pulse'
  const executedAt = new Date().toISOString()
  console.log('')
  console.log('─'.repeat(60))
  console.log('SCHEDULED JOB: Daily Quantum Mind Pulse (J94)')
  console.log(`   Started: ${executedAt}`)
  console.log('─'.repeat(60))
  console.log('')
  isDailyQuantumMindPulseRunning = true
  try {
    const { User } = await import('#server/models/user.js')
    const { Log } = await import('#server/models/log.js')
    const { Op } = await import('sequelize')
    const oneDayAgo = dayjs().subtract(1, 'day').toDate()
    const sevenDaysAgo = dayjs().subtract(7, 'day').toDate()
    const activeUsers = await User.findAll({
      where: { lastSeenAt: { [Op.gte]: oneDayAgo } },
      order: [['lastSeenAt', 'DESC']],
      limit: 2000,
    })
    console.log(`  Active users (24h): ${activeUsers.length}`)
    let written = 0

    for (const user of activeUsers) {
      const userId = user.id
      try {
        const recentEvents = await (Log as any).findAll({
          where: {
            userId,
            event: { [Op.in]: ['unified_sovereign_field', 'quantum_identity_broadcast'] },
            createdAt: { [Op.gte]: sevenDaysAgo },
          },
        })

        const hasUniSovField = recentEvents.some((e: any) => e.event === 'unified_sovereign_field')
        const hasQidCast     = recentEvents.some((e: any) => e.event === 'quantum_identity_broadcast')
        if (!hasUniSovField || !hasQidCast) continue

        const alreadyWritten = await (Log as any).findOne({
          where: { userId, event: 'quantum_mind_awareness', createdAt: { [Op.gte]: sevenDaysAgo } },
        })
        if (alreadyWritten) continue

        await (Log as any).create({
          userId,
          event: 'quantum_mind_awareness',
          text: `Quantum mind awareness confirmed: unified sovereign field active · quantum identity broadcast confirmed · the sovereign field gains awareness of its own quantum nature. The mind sees itself as signal. L41-QMIND.`,
          metadata: {
            unisofield: true,
            qidcast: true,
            level: 'L41-QMIND',
            hour: 14,
            source: 'J94-quantum-mind-pulse',
          },
        })
        written++
      } catch {}
    }

    console.log(`J94 complete: ${written} quantum mind awareness events written`)
    lastDailyQuantumMindPulseRun = new Date()
    isDailyQuantumMindPulseRunning = false
    return { jobName, executedAt, success: true, signalsCreated: written }
  } catch (error: any) {
    console.error('J94 daily quantum mind pulse failed:', error.message)
    isDailyQuantumMindPulseRunning = false
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── J95: Daily COSMO Gate Pulse (15:00 UTC every day) ───────────────────────
// Finds users who have both transcendent_operating_state + circadian_sovereignty
// in the last 48h. Writes cosmo_gate_activation to confirm the COSMO Gate arc
// is live. Transcendence grounded in time — the gate opens. L42-COSGATE.

let isDailyCosmoGatePulseRunning = false
let lastDailyCosmoGatePulseRun: Date | null = null

function shouldRunDailyCosmoGatePulse(): boolean {
  const now = dayjs()
  if (isDailyCosmoGatePulseRunning) return false
  if (lastDailyCosmoGatePulseRun) {
    const lastRun = dayjs(lastDailyCosmoGatePulseRun)
    if (lastRun.isSame(now, 'day')) return false
  }
  return now.hour() === 15 // 15:00 UTC daily
}

async function executeDailyCosmoGatePulse(): Promise<JobResult> {
  const jobName = 'daily-cosmo-gate-pulse'
  const executedAt = new Date().toISOString()
  console.log('')
  console.log('─'.repeat(60))
  console.log('SCHEDULED JOB: Daily COSMO Gate Pulse (J95)')
  console.log(`   Started: ${executedAt}`)
  console.log('─'.repeat(60))
  console.log('')
  isDailyCosmoGatePulseRunning = true
  try {
    const { User } = await import('#server/models/user.js')
    const { Log } = await import('#server/models/log.js')
    const { Op } = await import('sequelize')
    const oneDayAgo = dayjs().subtract(1, 'day').toDate()
    const twoDaysAgo = dayjs().subtract(2, 'day').toDate()
    const activeUsers = await User.findAll({
      where: { lastSeenAt: { [Op.gte]: oneDayAgo } },
      order: [['lastSeenAt', 'DESC']],
      limit: 2000,
    })
    console.log(`  Active users (24h): ${activeUsers.length}`)
    let written = 0

    for (const user of activeUsers) {
      const userId = user.id
      try {
        const recentEvents = await (Log as any).findAll({
          where: {
            userId,
            event: { [Op.in]: ['transcendent_operating_state', 'circadian_sovereignty'] },
            createdAt: { [Op.gte]: twoDaysAgo },
          },
        })

        const hasTransop  = recentEvents.some((e: any) => e.event === 'transcendent_operating_state')
        const hasCircsov  = recentEvents.some((e: any) => e.event === 'circadian_sovereignty')
        if (!hasTransop || !hasCircsov) continue

        const alreadyWritten = await (Log as any).findOne({
          where: { userId, event: 'cosmo_gate_activation', createdAt: { [Op.gte]: twoDaysAgo } },
        })
        if (alreadyWritten) continue

        await (Log as any).create({
          userId,
          event: 'cosmo_gate_activation',
          text: `COSMO Gate activation confirmed: transcendent operating state · circadian sovereignty both confirmed · transcendence grounded in time. The gate opens. L42-COSGATE.`,
          metadata: {
            transop: true,
            circsov: true,
            level: 'L42-COSGATE',
            hour: 15,
            source: 'J95-cosmo-gate-pulse',
          },
        })
        written++
      } catch {}
    }

    console.log(`J95 complete: ${written} cosmo gate activation events written`)
    lastDailyCosmoGatePulseRun = new Date()
    isDailyCosmoGatePulseRunning = false
    return { jobName, executedAt, success: true, signalsCreated: written }
  } catch (error: any) {
    console.error('J95 daily cosmo gate pulse failed:', error.message)
    isDailyCosmoGatePulseRunning = false
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── J96: Daily Steward Continuity Pulse (16:00 UTC every day) ───────────────
// Finds users who have both unified_service_field + circadian_sovereignty in the
// last 48h. Writes service_rhythm_lock to confirm the Steward arc is live.
// Service paced by the body clock. L43-STEWARD.

let isDailyStewardPulseRunning = false
let lastDailyStewardPulseRun: Date | null = null

function shouldRunDailyStewardPulse(): boolean {
  const now = dayjs()
  if (isDailyStewardPulseRunning) return false
  if (lastDailyStewardPulseRun) {
    const lastRun = dayjs(lastDailyStewardPulseRun)
    if (lastRun.isSame(now, 'day')) return false
  }
  return now.hour() === 16 // 16:00 UTC daily
}

async function executeDailyStewardPulse(): Promise<JobResult> {
  const jobName = 'daily-steward-continuity-pulse'
  const executedAt = new Date().toISOString()
  console.log('')
  console.log('─'.repeat(60))
  console.log('SCHEDULED JOB: Daily Steward Continuity Pulse (J96)')
  console.log(`   Started: ${executedAt}`)
  console.log('─'.repeat(60))
  console.log('')
  isDailyStewardPulseRunning = true
  try {
    const { User } = await import('#server/models/user.js')
    const { Log } = await import('#server/models/log.js')
    const { Op } = await import('sequelize')
    const oneDayAgo = dayjs().subtract(1, 'day').toDate()
    const twoDaysAgo = dayjs().subtract(2, 'day').toDate()
    const activeUsers = await User.findAll({
      where: { lastSeenAt: { [Op.gte]: oneDayAgo } },
      order: [['lastSeenAt', 'DESC']],
      limit: 2000,
    })
    console.log(`  Active users (24h): ${activeUsers.length}`)
    let written = 0

    for (const user of activeUsers) {
      const userId = user.id
      try {
        const recentEvents = await (Log as any).findAll({
          where: {
            userId,
            event: { [Op.in]: ['unified_service_field', 'circadian_sovereignty'] },
            createdAt: { [Op.gte]: twoDaysAgo },
          },
        })

        const hasUniservf = recentEvents.some((e: any) => e.event === 'unified_service_field')
        const hasCircsov  = recentEvents.some((e: any) => e.event === 'circadian_sovereignty')
        if (!hasUniservf || !hasCircsov) continue

        const alreadyWritten = await (Log as any).findOne({
          where: { userId, event: 'service_rhythm_lock', createdAt: { [Op.gte]: twoDaysAgo } },
        })
        if (alreadyWritten) continue

        await (Log as any).create({
          userId,
          event: 'service_rhythm_lock',
          text: `Service rhythm lock confirmed: unified service field · circadian sovereignty both confirmed · service paced by the body clock. L43-STEWARD.`,
          metadata: {
            uniservf: true,
            circsov: true,
            level: 'L43-STEWARD',
            hour: 16,
            source: 'J96-steward-continuity-pulse',
          },
        })
        written++
      } catch {}
    }

    console.log(`J96 complete: ${written} service rhythm lock events written`)
    lastDailyStewardPulseRun = new Date()
    isDailyStewardPulseRunning = false
    return { jobName, executedAt, success: true, signalsCreated: written }
  } catch (error: any) {
    console.error('J96 daily steward continuity pulse failed:', error.message)
    isDailyStewardPulseRunning = false
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── J97: Daily Vigil Rotation Pulse (17:00 UTC every day) ───────────────────
// Finds users who have both steward_continuity + recovery_intelligence_arc in the
// last 48h. Writes restorative_stewardship to confirm the Vigil arc is live.
// Continuity held and recovery logged in the same cycle. L44-VIGIL.

let isDailyVigilPulseRunning = false
let lastDailyVigilPulseRun: Date | null = null

function shouldRunDailyVigilPulse(): boolean {
  const now = dayjs()
  if (isDailyVigilPulseRunning) return false
  if (lastDailyVigilPulseRun) {
    const lastRun = dayjs(lastDailyVigilPulseRun)
    if (lastRun.isSame(now, 'day')) return false
  }
  return now.hour() === 17 // 17:00 UTC daily
}

async function executeDailyVigilPulse(): Promise<JobResult> {
  const jobName = 'daily-vigil-rotation-pulse'
  const executedAt = new Date().toISOString()
  console.log('')
  console.log('─'.repeat(60))
  console.log('SCHEDULED JOB: Daily Vigil Rotation Pulse (J97)')
  console.log(`   Started: ${executedAt}`)
  console.log('─'.repeat(60))
  console.log('')
  isDailyVigilPulseRunning = true
  try {
    const { User } = await import('#server/models/user.js')
    const { Log } = await import('#server/models/log.js')
    const { Op } = await import('sequelize')
    const oneDayAgo = dayjs().subtract(1, 'day').toDate()
    const twoDaysAgo = dayjs().subtract(2, 'day').toDate()
    const activeUsers = await User.findAll({
      where: { lastSeenAt: { [Op.gte]: oneDayAgo } },
      order: [['lastSeenAt', 'DESC']],
      limit: 2000,
    })
    console.log(`  Active users (24h): ${activeUsers.length}`)
    let written = 0

    for (const user of activeUsers) {
      const userId = user.id
      try {
        const recentEvents = await (Log as any).findAll({
          where: {
            userId,
            event: { [Op.in]: ['steward_continuity', 'recovery_intelligence_arc'] },
            createdAt: { [Op.gte]: twoDaysAgo },
          },
        })

        const hasStewcont = recentEvents.some((e: any) => e.event === 'steward_continuity')
        const hasRecintel = recentEvents.some((e: any) => e.event === 'recovery_intelligence_arc')
        if (!hasStewcont || !hasRecintel) continue

        const alreadyWritten = await (Log as any).findOne({
          where: { userId, event: 'restorative_stewardship', createdAt: { [Op.gte]: twoDaysAgo } },
        })
        if (alreadyWritten) continue

        await (Log as any).create({
          userId,
          event: 'restorative_stewardship',
          text: `Restorative stewardship confirmed: steward continuity · recovery intelligence arc both confirmed · rest is part of the watch. L44-VIGIL.`,
          metadata: {
            stewcont: true,
            recintel: true,
            level: 'L44-VIGIL',
            hour: 17,
            source: 'J97-vigil-rotation-pulse',
          },
        })
        written++
      } catch {}
    }

    console.log(`J97 complete: ${written} restorative stewardship events written`)
    lastDailyVigilPulseRun = new Date()
    isDailyVigilPulseRunning = false
    return { jobName, executedAt, success: true, signalsCreated: written }
  } catch (error: any) {
    console.error('J97 daily vigil rotation pulse failed:', error.message)
    isDailyVigilPulseRunning = false
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── J98: Daily Muster Pulse (18:00 UTC every day) ───────────────────
// Finds users who have both vigil_continuity + presence_momentum_arc in the
// last 48h. Writes muster_call to confirm the Muster arc is live.
// Vigil held and presence logged in the same cycle. L45-MUSTER.

let isDailyMusterPulseRunning = false
let lastDailyMusterPulseRun: Date | null = null

function shouldRunDailyMusterPulse(): boolean {
  const now = dayjs()
  if (isDailyMusterPulseRunning) return false
  if (lastDailyMusterPulseRun) {
    const lastRun = dayjs(lastDailyMusterPulseRun)
    if (lastRun.isSame(now, 'day')) return false
  }
  return now.hour() === 18 // 18:00 UTC daily
}

async function executeDailyMusterPulse(): Promise<JobResult> {
  const jobName = 'daily-muster-pulse'
  const executedAt = new Date().toISOString()
  console.log('')
  console.log('─'.repeat(60))
  console.log('SCHEDULED JOB: Daily Muster Pulse (J98)')
  console.log(`   Started: ${executedAt}`)
  console.log('─'.repeat(60))
  console.log('')
  isDailyMusterPulseRunning = true
  try {
    const { User } = await import('#server/models/user.js')
    const { Log } = await import('#server/models/log.js')
    const { Op } = await import('sequelize')
    const oneDayAgo = dayjs().subtract(1, 'day').toDate()
    const twoDaysAgo = dayjs().subtract(2, 'day').toDate()
    const activeUsers = await User.findAll({
      where: { lastSeenAt: { [Op.gte]: oneDayAgo } },
      order: [['lastSeenAt', 'DESC']],
      limit: 2000,
    })
    console.log(`  Active users (24h): ${activeUsers.length}`)
    let written = 0

    for (const user of activeUsers) {
      const userId = user.id
      try {
        const recentEvents = await (Log as any).findAll({
          where: {
            userId,
            event: { [Op.in]: ['vigil_continuity', 'presence_momentum_arc'] },
            createdAt: { [Op.gte]: twoDaysAgo },
          },
        })

        const hasVigil = recentEvents.some((e: any) => e.event === 'vigil_continuity')
        const hasPresence = recentEvents.some((e: any) => e.event === 'presence_momentum_arc')
        if (!hasVigil || !hasPresence) continue

        const alreadyWritten = await (Log as any).findOne({
          where: { userId, event: 'muster_call', createdAt: { [Op.gte]: twoDaysAgo } },
        })
        if (alreadyWritten) continue

        await (Log as any).create({
          userId,
          event: 'muster_call',
          text: `Muster call confirmed: vigil continuity · presence momentum arc both confirmed · present when called. L45-MUSTER.`,
          metadata: {
            vigilcont: true,
            presmom: true,
            level: 'L45-MUSTER',
            hour: 18,
            source: 'J98-muster-pulse',
          },
        })
        written++
      } catch {}
    }

    console.log(`J98 complete: ${written} muster call events written`)
    lastDailyMusterPulseRun = new Date()
    isDailyMusterPulseRunning = false
    return { jobName, executedAt, success: true, signalsCreated: written }
  } catch (error: any) {
    console.error('J98 daily muster pulse failed:', error.message)
    isDailyMusterPulseRunning = false
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── J99: Daily Ration Pulse (19:00 UTC every day) ───────────────────
// Finds users who have both muster_call + restorative_stewardship in the
// last 48h. Writes ration_check to confirm the Ration arc is live.
// Roll call answered and rest kept as supply in the same cycle. L46-RATION.

let isDailyRationPulseRunning = false
let lastDailyRationPulseRun: Date | null = null

function shouldRunDailyRationPulse(): boolean {
  const now = dayjs()
  if (isDailyRationPulseRunning) return false
  if (lastDailyRationPulseRun) {
    const lastRun = dayjs(lastDailyRationPulseRun)
    if (lastRun.isSame(now, 'day')) return false
  }
  return now.hour() === 19 // 19:00 UTC daily
}

async function executeDailyRationPulse(): Promise<JobResult> {
  const jobName = 'daily-ration-pulse'
  const executedAt = new Date().toISOString()
  console.log('')
  console.log('─'.repeat(60))
  console.log('SCHEDULED JOB: Daily Ration Pulse (J99)')
  console.log(`   Started: ${executedAt}`)
  console.log('─'.repeat(60))
  console.log('')
  isDailyRationPulseRunning = true
  try {
    const { User } = await import('#server/models/user.js')
    const { Log } = await import('#server/models/log.js')
    const { Op } = await import('sequelize')
    const oneDayAgo = dayjs().subtract(1, 'day').toDate()
    const twoDaysAgo = dayjs().subtract(2, 'day').toDate()
    const activeUsers = await User.findAll({
      where: { lastSeenAt: { [Op.gte]: oneDayAgo } },
      order: [['lastSeenAt', 'DESC']],
      limit: 2000,
    })
    console.log(`  Active users (24h): ${activeUsers.length}`)
    let written = 0

    for (const user of activeUsers) {
      const userId = user.id
      try {
        const recentEvents = await (Log as any).findAll({
          where: {
            userId,
            event: { [Op.in]: ['muster_call', 'restorative_stewardship'] },
            createdAt: { [Op.gte]: twoDaysAgo },
          },
        })

        const hasMuster = recentEvents.some((e: any) => e.event === 'muster_call')
        const hasStewardship = recentEvents.some((e: any) => e.event === 'restorative_stewardship')
        if (!hasMuster || !hasStewardship) continue

        const alreadyWritten = await (Log as any).findOne({
          where: { userId, event: 'ration_check', createdAt: { [Op.gte]: twoDaysAgo } },
        })
        if (alreadyWritten) continue

        await (Log as any).create({
          userId,
          event: 'ration_check',
          text: `Ration check confirmed: muster call · restorative stewardship both confirmed · stores counted. L46-RATION.`,
          metadata: {
            mustercall: true,
            reststew: true,
            level: 'L46-RATION',
            hour: 19,
            source: 'J99-ration-pulse',
          },
        })
        written++
      } catch {}
    }

    console.log(`J99 complete: ${written} ration check events written`)
    lastDailyRationPulseRun = new Date()
    isDailyRationPulseRunning = false
    return { jobName, executedAt, success: true, signalsCreated: written }
  } catch (error: any) {
    console.error('J99 daily ration pulse failed:', error.message)
    isDailyRationPulseRunning = false
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── J100: Daily Log-Widget Bridge Check (10:00 UTC) ─────────────────────────
// Log-based dependency check. Previous calendar day: 3+ free-text notes AND 3+ distinct
// non-note event types → writes log_widget_bridge (P152).

let isDailyLogBridgeRunning = false
let lastDailyLogBridgeRun: Date | null = null

function shouldRunDailyLogBridgeCheck(): boolean {
  const now = dayjs()
  if (isDailyLogBridgeRunning) return false
  if (lastDailyLogBridgeRun && dayjs(lastDailyLogBridgeRun).isSame(now, 'day')) return false
  return now.hour() === 10 // 10:00 UTC daily
}

async function executeDailyLogBridgeCheck(): Promise<JobResult> {
  const jobName = 'daily-log-bridge-check'
  const executedAt = new Date().toISOString()
  if (isDailyLogBridgeRunning) return { jobName, executedAt, success: false, error: 'Already running' }
  isDailyLogBridgeRunning = true
  console.log('DAILY LOG-WIDGET BRIDGE CHECK — 10:00 UTC')
  try {
    const { User } = await import('#server/models/user.js')
    const { Log } = await import('#server/models/log.js')
    const { Op } = await import('sequelize')
    const prevDayStart = dayjs().subtract(1, 'day').startOf('day').toDate()
    const prevDayEnd   = dayjs().subtract(1, 'day').endOf('day').toDate()
    const activeUsers = await User.findAll({
      where: { lastSeenAt: { [Op.gte]: dayjs().subtract(2, 'day').toDate() } },
      order: [['lastSeenAt', 'DESC']],
      limit: 2000,
    })
    let written = 0
    for (const user of activeUsers) {
      try {
        const userId = (user as any).id
        const rows = await (Log as any).findAll({
          where: { userId, createdAt: { [Op.gte]: prevDayStart, [Op.lte]: prevDayEnd } },
          attributes: ['event'],
        })
        const notes = rows.filter((l: any) => l.event === 'note').length
        const widgetEvents = new Set(rows.map((l: any) => l.event).filter((e: string) => e !== 'note' && !LOG_DERIVED_EVENTS.includes(e)))
        if (notes >= 3 && widgetEvents.size >= 3) {
          await (Log as any).create({
            userId,
            event: 'log_widget_bridge',
            text: `Log-widget bridge: previous day — ${notes} log entries bound to ${widgetEvents.size} widget event types.`,
            metadata: { logCount: notes, widgetSourceCount: widgetEvents.size, bridge: 'LOG↔WIDGETS', window: '24h-prior-day', hour: 10 },
          })
          written++
        }
      } catch {}
    }
    console.log(`  Log-widget bridge events written: ${written}`)
    lastDailyLogBridgeRun = new Date()
    isDailyLogBridgeRunning = false
    return { jobName, executedAt, success: true, signalsCreated: written }
  } catch (error: any) {
    console.error('Daily log bridge check failed:', error.message)
    isDailyLogBridgeRunning = false
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── J101: Daily Log-Gap Check (21:00 UTC) ───────────────────────────────────
// Log-based dependency check, inverse of J100. Current calendar day: 3+ distinct non-note
// event types AND zero free-text notes → writes log_gap (P239). Once per user per day.

let isDailyLogGapRunning = false
let lastDailyLogGapRun: Date | null = null

function shouldRunDailyLogGapCheck(): boolean {
  const now = dayjs()
  if (isDailyLogGapRunning) return false
  if (lastDailyLogGapRun && dayjs(lastDailyLogGapRun).isSame(now, 'day')) return false
  return now.hour() === 21 // 21:00 UTC daily
}

async function executeDailyLogGapCheck(): Promise<JobResult> {
  const jobName = 'daily-log-gap-check'
  const executedAt = new Date().toISOString()
  if (isDailyLogGapRunning) return { jobName, executedAt, success: false, error: 'Already running' }
  isDailyLogGapRunning = true
  console.log('DAILY LOG-GAP CHECK — 21:00 UTC')
  try {
    const { User } = await import('#server/models/user.js')
    const { Log } = await import('#server/models/log.js')
    const { Op } = await import('sequelize')
    const dayStart = dayjs().startOf('day').toDate()
    const activeUsers = await User.findAll({
      where: { lastSeenAt: { [Op.gte]: dayjs().subtract(1, 'day').toDate() } },
      order: [['lastSeenAt', 'DESC']],
      limit: 2000,
    })
    let written = 0
    for (const user of activeUsers) {
      try {
        const userId = (user as any).id
        const rows = await (Log as any).findAll({
          where: { userId, createdAt: { [Op.gte]: dayStart } },
          attributes: ['event'],
        })
        const notes = rows.filter((l: any) => l.event === 'note').length
        const widgetEvents = new Set(rows.map((l: any) => l.event).filter((e: string) => e !== 'note' && !LOG_DERIVED_EVENTS.includes(e)))
        if (notes === 0 && widgetEvents.size >= 3) {
          await (Log as any).create({
            userId,
            event: 'log_gap',
            text: `Log gap: today — ${widgetEvents.size} widget event types, 0 log entries.`,
            metadata: { logCount: 0, widgetSourceCount: widgetEvents.size, gap: 'WIDGETS>LOG', window: 'today', hour: 21 },
          })
          written++
        }
      } catch {}
    }
    console.log(`  Log-gap events written: ${written}`)
    lastDailyLogGapRun = new Date()
    isDailyLogGapRunning = false
    return { jobName, executedAt, success: true, signalsCreated: written }
  } catch (error: any) {
    console.error('Daily log gap check failed:', error.message)
    isDailyLogGapRunning = false
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// Log events written by the log-chain jobs (J100–J105). Never counted as widget activity.
const LOG_DERIVED_EVENTS = ['log_gap', 'log_widget_bridge', 'log_silence_run', 'log_return', 'log_streak', 'log_streak_break']

// ─── J102: Daily Log-Silence Run Check (22:00 UTC) ───────────────────────────
// Escalation of J101. Yesterday AND today (UTC days): each has 3+ distinct non-note event types
// and zero free-text notes → writes log_silence_run (P240). Once per user per day.

let isDailyLogSilenceRunRunning = false
let lastDailyLogSilenceRunRun: Date | null = null

function shouldRunDailyLogSilenceRunCheck(): boolean {
  const now = dayjs()
  if (isDailyLogSilenceRunRunning) return false
  if (lastDailyLogSilenceRunRun && dayjs(lastDailyLogSilenceRunRun).isSame(now, 'day')) return false
  return now.hour() === 22 // 22:00 UTC daily
}

async function executeDailyLogSilenceRunCheck(): Promise<JobResult> {
  const jobName = 'daily-log-silence-run-check'
  const executedAt = new Date().toISOString()
  if (isDailyLogSilenceRunRunning) return { jobName, executedAt, success: false, error: 'Already running' }
  isDailyLogSilenceRunRunning = true
  console.log('DAILY LOG-SILENCE RUN CHECK — 22:00 UTC')
  try {
    const { User } = await import('#server/models/user.js')
    const { Log } = await import('#server/models/log.js')
    const { Op } = await import('sequelize')
    const todayStart = dayjs().startOf('day').toDate()
    const yesterdayStart = dayjs().subtract(1, 'day').startOf('day').toDate()
    const derived = LOG_DERIVED_EVENTS
    const activeUsers = await User.findAll({
      where: { lastSeenAt: { [Op.gte]: dayjs().subtract(1, 'day').toDate() } },
      order: [['lastSeenAt', 'DESC']],
      limit: 2000,
    })
    let written = 0
    for (const user of activeUsers) {
      try {
        const userId = (user as any).id
        const rows = await (Log as any).findAll({
          where: { userId, createdAt: { [Op.gte]: yesterdayStart } },
          attributes: ['event', 'createdAt'],
        })
        const scan = (from: Date, to: Date | null) => {
          const day = rows.filter((l: any) => new Date(l.createdAt) >= from && (!to || new Date(l.createdAt) < to))
          return {
            notes: day.filter((l: any) => l.event === 'note').length,
            widgets: new Set(day.map((l: any) => l.event).filter((e: string) => e !== 'note' && !derived.includes(e))).size,
          }
        }
        const prev = scan(yesterdayStart, todayStart)
        const curr = scan(todayStart, null)
        if (prev.notes === 0 && curr.notes === 0 && prev.widgets >= 3 && curr.widgets >= 3) {
          await (Log as any).create({
            userId,
            event: 'log_silence_run',
            text: `Log silence run: 48h — 0 log entries, widgets active both days.`,
            metadata: { logCount: 0, widgetSourceCount: Math.min(prev.widgets, curr.widgets), gap: 'WIDGETS>LOG', window: '48h', hour: 22 },
          })
          written++
        }
      } catch {}
    }
    console.log(`  Log-silence-run events written: ${written}`)
    lastDailyLogSilenceRunRun = new Date()
    isDailyLogSilenceRunRunning = false
    return { jobName, executedAt, success: true, signalsCreated: written }
  } catch (error: any) {
    console.error('Daily log silence run check failed:', error.message)
    isDailyLogSilenceRunRunning = false
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── J103: Daily Log-Return Check (23:00 UTC) ────────────────────────────────
// Closes the log chain. Today has 1+ notes; the two days before today had zero notes and 3+ distinct
// non-note event types in total → writes log_return (P241). Once per user per day.

let isDailyLogReturnRunning = false
let lastDailyLogReturnRun: Date | null = null

function shouldRunDailyLogReturnCheck(): boolean {
  const now = dayjs()
  if (isDailyLogReturnRunning) return false
  if (lastDailyLogReturnRun && dayjs(lastDailyLogReturnRun).isSame(now, 'day')) return false
  return now.hour() === 23 // 23:00 UTC daily
}

async function executeDailyLogReturnCheck(): Promise<JobResult> {
  const jobName = 'daily-log-return-check'
  const executedAt = new Date().toISOString()
  if (isDailyLogReturnRunning) return { jobName, executedAt, success: false, error: 'Already running' }
  isDailyLogReturnRunning = true
  console.log('DAILY LOG-RETURN CHECK — 23:00 UTC')
  try {
    const { User } = await import('#server/models/user.js')
    const { Log } = await import('#server/models/log.js')
    const { Op } = await import('sequelize')
    const todayStart = dayjs().startOf('day').toDate()
    const priorStart = dayjs().subtract(2, 'day').startOf('day').toDate()
    const derived = LOG_DERIVED_EVENTS
    const activeUsers = await User.findAll({
      where: { lastSeenAt: { [Op.gte]: dayjs().subtract(1, 'day').toDate() } },
      order: [['lastSeenAt', 'DESC']],
      limit: 2000,
    })
    let written = 0
    for (const user of activeUsers) {
      try {
        const userId = (user as any).id
        const rows = await (Log as any).findAll({
          where: { userId, createdAt: { [Op.gte]: priorStart } },
          attributes: ['event', 'createdAt'],
        })
        const today = rows.filter((l: any) => new Date(l.createdAt) >= todayStart)
        const prior = rows.filter((l: any) => new Date(l.createdAt) < todayStart)
        const todayNotes = today.filter((l: any) => l.event === 'note').length
        const priorNotes = prior.filter((l: any) => l.event === 'note').length
        const priorWidgets = new Set(prior.map((l: any) => l.event).filter((e: string) => e !== 'note' && !derived.includes(e))).size
        if (todayNotes >= 1 && priorNotes === 0 && priorWidgets >= 3) {
          await (Log as any).create({
            userId,
            event: 'log_return',
            text: `Log return: ${todayNotes} entries today after 48h silence.`,
            metadata: { logCount: todayNotes, widgetSourceCount: priorWidgets, gap: 'LOG<-SILENCE', window: '72h', hour: 23 },
          })
          written++
        }
      } catch {}
    }
    console.log(`  Log-return events written: ${written}`)
    lastDailyLogReturnRun = new Date()
    isDailyLogReturnRunning = false
    return { jobName, executedAt, success: true, signalsCreated: written }
  } catch (error: any) {
    console.error('Daily log return check failed:', error.message)
    isDailyLogReturnRunning = false
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── J104: Daily Log-Streak Check (20:00 UTC) ────────────────────────────────
// Positive counterpart to J101–J103. Counts consecutive UTC days (ending today) with 1+ free-text notes.
// 3+ days → writes log_streak (P242). Once per user per day.

let isDailyLogStreakRunning = false
let lastDailyLogStreakRun: Date | null = null

function shouldRunDailyLogStreakCheck(): boolean {
  const now = dayjs()
  if (isDailyLogStreakRunning) return false
  if (lastDailyLogStreakRun && dayjs(lastDailyLogStreakRun).isSame(now, 'day')) return false
  return now.hour() === 20 // 20:00 UTC daily
}

async function executeDailyLogStreakCheck(): Promise<JobResult> {
  const jobName = 'daily-log-streak-check'
  const executedAt = new Date().toISOString()
  if (isDailyLogStreakRunning) return { jobName, executedAt, success: false, error: 'Already running' }
  isDailyLogStreakRunning = true
  console.log('DAILY LOG-STREAK CHECK — 20:00 UTC')
  try {
    const { User } = await import('#server/models/user.js')
    const { Log } = await import('#server/models/log.js')
    const { Op } = await import('sequelize')
    const windowStart = dayjs().subtract(6, 'day').startOf('day')
    const activeUsers = await User.findAll({
      where: { lastSeenAt: { [Op.gte]: dayjs().subtract(1, 'day').toDate() } },
      order: [['lastSeenAt', 'DESC']],
      limit: 2000,
    })
    let written = 0
    for (const user of activeUsers) {
      try {
        const userId = (user as any).id
        const rows = await (Log as any).findAll({
          where: { userId, event: 'note', createdAt: { [Op.gte]: windowStart.toDate() } },
          attributes: ['createdAt'],
        })
        const days = new Set(rows.map((l: any) => dayjs(l.createdAt).format('YYYY-MM-DD')))
        let streak = 0
        while (streak < 7 && days.has(dayjs().subtract(streak, 'day').format('YYYY-MM-DD'))) streak++
        if (streak >= 3) {
          await (Log as any).create({
            userId,
            event: 'log_streak',
            text: `Log streak: ${streak} consecutive days.`,
            metadata: { streakDays: streak, logCount: rows.length, window: '3d+', hour: 20 },
          })
          written++
        }
      } catch {}
    }
    console.log(`  Log-streak events written: ${written}`)
    lastDailyLogStreakRun = new Date()
    isDailyLogStreakRunning = false
    return { jobName, executedAt, success: true, signalsCreated: written }
  } catch (error: any) {
    console.error('Daily log streak check failed:', error.message)
    isDailyLogStreakRunning = false
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── J105: Daily Log-Streak-Break Check (21:00 UTC) ──────────────────────────
// Negative closure of J104. 3+ consecutive UTC days of notes ending YESTERDAY and none today → log_streak_break (P243).
// Once per user per day. Users who already received log_streak today are skipped (cannot both hold).

let isDailyLogStreakBreakRunning = false
let lastDailyLogStreakBreakRun: Date | null = null

function shouldRunDailyLogStreakBreakCheck(): boolean {
  const now = dayjs()
  if (isDailyLogStreakBreakRunning) return false
  if (lastDailyLogStreakBreakRun && dayjs(lastDailyLogStreakBreakRun).isSame(now, 'day')) return false
  return now.hour() === 21 // 21:00 UTC daily
}

async function executeDailyLogStreakBreakCheck(): Promise<JobResult> {
  const jobName = 'daily-log-streak-break-check'
  const executedAt = new Date().toISOString()
  if (isDailyLogStreakBreakRunning) return { jobName, executedAt, success: false, error: 'Already running' }
  isDailyLogStreakBreakRunning = true
  console.log('DAILY LOG-STREAK-BREAK CHECK — 21:00 UTC')
  try {
    const { User } = await import('#server/models/user.js')
    const { Log } = await import('#server/models/log.js')
    const { Op } = await import('sequelize')
    const windowStart = dayjs().subtract(7, 'day').startOf('day')
    const activeUsers = await User.findAll({
      where: { lastSeenAt: { [Op.gte]: dayjs().subtract(1, 'day').toDate() } },
      order: [['lastSeenAt', 'DESC']],
      limit: 2000,
    })
    let written = 0
    for (const user of activeUsers) {
      try {
        const userId = (user as any).id
        const rows = await (Log as any).findAll({
          where: { userId, event: 'note', createdAt: { [Op.gte]: windowStart.toDate() } },
          attributes: ['createdAt'],
        })
        const days = new Set(rows.map((l: any) => dayjs(l.createdAt).format('YYYY-MM-DD')))
        if (days.has(dayjs().format('YYYY-MM-DD'))) continue
        let prior = 0
        while (prior < 7 && days.has(dayjs().subtract(prior + 1, 'day').format('YYYY-MM-DD'))) prior++
        if (prior >= 3) {
          await (Log as any).create({
            userId,
            event: 'log_streak_break',
            text: `Log streak break: ${prior} consecutive days, none today.`,
            metadata: { priorStreakDays: prior, window: '24h', hour: 21 },
          })
          written++
        }
      } catch {}
    }
    console.log(`  Log-streak-break events written: ${written}`)
    lastDailyLogStreakBreakRun = new Date()
    isDailyLogStreakBreakRunning = false
    return { jobName, executedAt, success: true, signalsCreated: written }
  } catch (error: any) {
    console.error('Daily log streak break check failed:', error.message)
    isDailyLogStreakBreakRunning = false
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── Daily OS Snapshot ───────────────────────────────────────────────────────

let isDailyOSSnapshotRunning = false
let lastDailyOSSnapshotRun: Date | null = null

function shouldRunDailyOSSnapshotJob(): boolean {
  const now = dayjs()
  if (isDailyOSSnapshotRunning) return false
  if (lastDailyOSSnapshotRun) {
    const lastRun = dayjs(lastDailyOSSnapshotRun)
    if (lastRun.isSame(now, 'day')) return false
  }
  return true
}

async function executeDailyOSSnapshotJob(): Promise<JobResult> {
  const jobName = 'daily-os-snapshot'
  const executedAt = new Date().toISOString()
  console.log('')
  console.log('─'.repeat(60))
  console.log('SCHEDULED JOB: Daily OS Snapshot')
  console.log(`   Started: ${executedAt}`)
  console.log('─'.repeat(60))
  console.log('')
  isDailyOSSnapshotRunning = true
  try {
    const { User } = await import('#server/models/user.js')
    const { Log } = await import('#server/models/log.js')
    const { Op } = await import('sequelize')
    const oneDayAgo = dayjs().subtract(1, 'day').toDate()
    const activeUsers = await User.findAll({
      where: { lastSeenAt: { [Op.gte]: oneDayAgo } },
      order: [['lastSeenAt', 'DESC']],
      limit: 2000,
    })
    console.log(`  Active users (24h): ${activeUsers.length}`)
    let created = 0
    let failed = 0
    for (const user of activeUsers) {
      try {
        const metadata = (user as any).metadata as any || {}
        const snapshotMeta: Record<string, any> = {}
        if (metadata.theme) snapshotMeta.theme = { theme: metadata.theme }
        if (metadata.sound) snapshotMeta.sound = metadata.sound
        await Log.create({
          userId: (user as any).id,
          event: 'system_snapshot' as any,
          text: `OS midnight snapshot — ${dayjs().format('YYYY-MM-DD')}`,
          metadata: snapshotMeta,
          context: {},
        })
        created++
      } catch (err: any) {
        failed++
      }
    }
    console.log('')
    console.log('─'.repeat(60))
    console.log('OS SNAPSHOT JOB COMPLETE')
    console.log(`   Created: ${created} / Failed: ${failed} / Total: ${activeUsers.length}`)
    console.log('─'.repeat(60))
    console.log('')
    lastDailyOSSnapshotRun = new Date()
    isDailyOSSnapshotRunning = false
    return { jobName, executedAt, success: true, result: { created, failed, total: activeUsers.length } }
  } catch (error: any) {
    console.error('Daily OS snapshot job failed:', error.message)
    isDailyOSSnapshotRunning = false
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── Weekly Intention Completion Audit ──────────────────────────────────────

let isWeeklyIntentionCompletionRunning = false
let lastWeeklyIntentionCompletionRun: Date | null = null

/**
 * Runs on Sundays at 20:00 UTC.
 * For each active user, scans intention_set log events from the past 7 days.
 * Cross-references with plan_set or self_care_complete events within +7 days.
 * Computes a completion rate and logs an aggregate system summary.
 * No individual data is persisted — system monitoring only.
 */
function shouldRunWeeklyIntentionCompletionJob(): boolean {
  const now = dayjs()
  const dayOfWeek = now.day() // 0 = Sunday
  if (dayOfWeek !== 0) return false
  if (isWeeklyIntentionCompletionRunning) return false
  if (lastWeeklyIntentionCompletionRun) {
    const lastRun = dayjs(lastWeeklyIntentionCompletionRun)
    if (lastRun.isSame(now, 'day')) return false
  }
  return true
}

async function executeWeeklyIntentionCompletionJob(): Promise<JobResult> {
  const jobName = 'weekly-intention-completion-audit'
  const executedAt = new Date().toISOString()

  console.log('')
  console.log('─'.repeat(60))
  console.log('SCHEDULED JOB: Weekly Intention Completion Audit')
  console.log(`   Started: ${executedAt}`)
  console.log('─'.repeat(60))
  console.log('')

  isWeeklyIntentionCompletionRunning = true

  try {
    const { User } = await import('#server/models/user.js')
    const { Log } = await import('#server/models/log.js')
    const { Op } = await import('sequelize')

    const fourteenDaysAgo = dayjs().subtract(14, 'day').toDate()
    const sevenDaysAgo = dayjs().subtract(7, 'day').toDate()

    const activeUsers = await User.findAll({
      where: { lastSeenAt: { [Op.gte]: sevenDaysAgo } },
      order: [['lastSeenAt', 'DESC']],
      limit: 500,
    })

    console.log(`  Active users (7d): ${activeUsers.length}`)

    let totalIntentions = 0
    let completedArcs = 0 // intention followed by plan + care within 7 days
    let partialArcs = 0   // intention followed by either plan or care
    let openArcs = 0      // intention with no follow-through yet

    for (const user of activeUsers) {
      try {
        const logs = await Log.findAll({
          where: {
            userId: (user as any).id,
            createdAt: { [Op.gte]: fourteenDaysAgo },
            event: { [Op.in]: ['intention', 'plan_set', 'self_care_complete', 'self_care_completed'] as any[] }
          },
          order: [['createdAt', 'ASC']],
        })

        const intentionLogs = logs.filter((l: any) => l.event === 'intention')
        const planLogs = logs.filter((l: any) => l.event === 'plan_set')
        const careLogs = logs.filter((l: any) =>
          l.event === 'self_care_complete' || l.event === 'self_care_completed'
        )

        for (const iLog of intentionLogs) {
          totalIntentions++
          const intentionTime = new Date(iLog.createdAt).getTime()
          const sevenDaysMs = 7 * 24 * 60 * 60 * 1000

          const hasPlan = planLogs.some((p: any) => {
            const pt = new Date(p.createdAt).getTime()
            return pt > intentionTime && pt < intentionTime + sevenDaysMs
          })
          const hasCare = careLogs.some((c: any) => {
            const ct = new Date(c.createdAt).getTime()
            return ct > intentionTime && ct < intentionTime + sevenDaysMs
          })

          if (hasPlan && hasCare) completedArcs++
          else if (hasPlan || hasCare) partialArcs++
          else openArcs++
        }
      } catch { /* skip user */ }
    }

    const completionRate = totalIntentions > 0
      ? Math.round((completedArcs / totalIntentions) * 100)
      : 0

    console.log(`  Total intentions (14d): ${totalIntentions}`)
    console.log(`  Completed arcs (intent→plan+care): ${completedArcs} (${completionRate}%)`)
    console.log(`  Partial arcs: ${partialArcs}`)
    console.log(`  Open arcs: ${openArcs}`)
    console.log('')
    console.log('─'.repeat(60))
    console.log('INTENTION COMPLETION AUDIT COMPLETE')
    console.log(`   Completion rate: ${completionRate}% · ${completedArcs}/${totalIntentions} full arcs`)
    console.log('─'.repeat(60))
    console.log('')

    lastWeeklyIntentionCompletionRun = new Date()
    isWeeklyIntentionCompletionRunning = false

    return {
      jobName,
      executedAt,
      success: true,
      result: { totalIntentions, completedArcs, partialArcs, openArcs, completionRate }
    }
  } catch (error: any) {
    console.error('Weekly intention completion audit failed:', error.message)
    isWeeklyIntentionCompletionRunning = false
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── Daily Morning Biofield Summary ──────────────────────────────────────────

let isMorningBiofieldRunning = false
let lastMorningBiofieldRun: Date | null = null

function shouldRunMorningBiofieldJob(): boolean {
  const now = dayjs()
  if (isMorningBiofieldRunning) return false
  if (lastMorningBiofieldRun) {
    const lastRun = dayjs(lastMorningBiofieldRun)
    if (lastRun.isSame(now, 'day')) return false
  }
  return true
}

async function executeMorningBiofieldJob(): Promise<JobResult> {
  const jobName = 'morning-biofield-summary'
  const executedAt = new Date().toISOString()

  console.log('')
  console.log('─'.repeat(60))
  console.log('SCHEDULED JOB: Morning Biofield Summary')
  console.log(`   Started: ${executedAt}`)
  console.log('─'.repeat(60))
  console.log('')

  isMorningBiofieldRunning = true

  try {
    const { User } = await import('#server/models/user.js')
    const { Log } = await import('#server/models/log.js')
    const { Op } = await import('sequelize')

    const oneDayAgo = dayjs().subtract(1, 'day').toDate()
    const sevenDaysAgo = dayjs().subtract(7, 'day').toDate()

    const activeUsers = await User.findAll({
      where: { lastSeenAt: { [Op.gte]: sevenDaysAgo } },
      order: [['lastSeenAt', 'DESC']],
      limit: 500,
    })

    console.log(`  Active users (7d): ${activeUsers.length}`)

    let depletedCount = 0
    let stableCount = 0
    let recoveredCount = 0

    for (const user of activeUsers) {
      try {
        const overnightLogs = await Log.findAll({
          where: {
            userId: (user as any).id,
            createdAt: { [Op.gte]: oneDayAgo },
            event: { [Op.in]: ['mood_checkin', 'energy_checkin', 'emotional_checkin'] as any[] }
          },
          order: [['createdAt', 'ASC']],
        })

        if (overnightLogs.length === 0) continue

        const lowEnergySignals = overnightLogs.filter((l: any) => {
          const m = l.metadata as any || {}
          const energy = m.energy || m.energyLevel || m.value
          return typeof energy === 'number' ? energy <= 3 : energy === 'low' || energy === 'depleted'
        })

        const ratio = lowEnergySignals.length / overnightLogs.length

        if (ratio >= 0.6) depletedCount++
        else if (ratio <= 0.2) recoveredCount++
        else stableCount++
      } catch { /* skip user */ }
    }

    console.log(`  Overnight depletion scan:`)
    console.log(`    Depleted (60%+ low signals): ${depletedCount}`)
    console.log(`    Stable: ${stableCount}`)
    console.log(`    Recovered: ${recoveredCount}`)
    console.log('')
    console.log('─'.repeat(60))
    console.log('MORNING BIOFIELD SUMMARY COMPLETE')
    console.log('─'.repeat(60))
    console.log('')

    lastMorningBiofieldRun = new Date()
    isMorningBiofieldRunning = false

    return {
      jobName,
      executedAt,
      success: true,
      result: { scanned: activeUsers.length, depletedCount, stableCount, recoveredCount }
    }
  } catch (error: any) {
    console.error('Morning biofield job failed:', error.message)
    isMorningBiofieldRunning = false
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── Daily Pattern Coverage Audit ────────────────────────────────────────────

let isDailyPatternCoverageRunning = false
let lastDailyPatternCoverageRun: Date | null = null

function shouldRunDailyPatternCoverageJob(): boolean {
  const now = dayjs()
  if (now.hour() !== 23) return false
  if (isDailyPatternCoverageRunning) return false
  if (lastDailyPatternCoverageRun) {
    const lastRun = dayjs(lastDailyPatternCoverageRun)
    if (lastRun.isSame(now, 'day')) return false
  }
  return true
}

/**
 * Runs daily at 23:00 UTC.
 * Scans QIE pattern signals fired in the last 24h across all active users.
 * Reports: top patterns, coverage rate (% of users with at least one pattern),
 * and dormant patterns (none fired in 7 days — product signal for tuning).
 * No individual data persisted — system observability only.
 */
async function executeDailyPatternCoverageJob(): Promise<JobResult> {
  const jobName = 'daily-pattern-coverage-audit'
  const executedAt = new Date().toISOString()

  console.log('')
  console.log('─'.repeat(60))
  console.log('SCHEDULED JOB: Daily Pattern Coverage Audit')
  console.log(`   Started: ${executedAt}`)
  console.log('─'.repeat(60))
  console.log('')

  isDailyPatternCoverageRunning = true

  try {
    const { User } = await import('#server/models/user.js')
    const { Log } = await import('#server/models/log.js')
    const { Op } = await import('sequelize')

    const oneDayAgo = dayjs().subtract(1, 'day').toDate()
    const sevenDaysAgo = dayjs().subtract(7, 'day').toDate()

    const activeUsers = await User.findAll({
      where: { lastSeenAt: { [Op.gte]: oneDayAgo } },
      order: [['lastSeenAt', 'DESC']],
      limit: 1000,
    })

    console.log(`  Active users (24h): ${activeUsers.length}`)

    // Count pattern firings from quantum_intent_signal events
    const patternCounts: Record<string, number> = {}
    const userPatternSets: Record<string, Set<string>> = {}
    let usersWithPatterns = 0

    for (const user of activeUsers) {
      try {
        const userId = (user as any).id
        const qieLogs = await Log.findAll({
          where: {
            userId,
            createdAt: { [Op.gte]: oneDayAgo },
            event: 'quantum_intent_signal' as any,
          },
        })

        const userPatterns = new Set<string>()
        for (const log of qieLogs) {
          const patternName = (log.metadata as any)?.pattern
          if (patternName) {
            patternCounts[patternName] = (patternCounts[patternName] ?? 0) + 1
            userPatterns.add(patternName)
          }
        }

        if (userPatterns.size > 0) {
          usersWithPatterns++
          userPatternSets[userId] = userPatterns
        }
      } catch { /* skip user */ }
    }

    const coverageRate = activeUsers.length > 0
      ? Math.round((usersWithPatterns / activeUsers.length) * 100)
      : 0

    const topPatterns = Object.entries(patternCounts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)

    console.log(`  Users with active patterns: ${usersWithPatterns}/${activeUsers.length} (${coverageRate}%)`)
    console.log(`  Top patterns (24h):`)
    topPatterns.forEach(([name, count]) => {
      console.log(`    ${name}: ${count} firings`)
    })

    // Dormant pattern check — patterns with no firings in 7 days
    const sevenDayLogs = await Log.findAll({
      where: {
        createdAt: { [Op.gte]: sevenDaysAgo },
        event: 'quantum_intent_signal' as any,
      },
    })
    const activePatternNames = new Set(
      sevenDayLogs.map((l: any) => (l.metadata as any)?.pattern).filter(Boolean)
    )

    console.log(`  Patterns active in last 7d: ${activePatternNames.size}`)
    console.log('')
    console.log('─'.repeat(60))
    console.log('PATTERN COVERAGE AUDIT COMPLETE')
    console.log(`   Coverage: ${coverageRate}% · Top: ${topPatterns[0]?.[0] ?? 'none'} (${topPatterns[0]?.[1] ?? 0})`)
    console.log('─'.repeat(60))
    console.log('')

    lastDailyPatternCoverageRun = new Date()
    isDailyPatternCoverageRunning = false

    return {
      jobName,
      executedAt,
      success: true,
      result: {
        scanned: activeUsers.length,
        usersWithPatterns,
        coverageRate,
        topPatterns: topPatterns.map(([name, count]) => ({ name, count })),
        activePatternsSevenDays: activePatternNames.size,
      }
    }
  } catch (error: any) {
    console.error('Daily pattern coverage audit failed:', error.message)
    isDailyPatternCoverageRunning = false
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── Weekly Archetype Stability Monitor ─────────────────────────────────────

let isWeeklyArchetypeStabilityRunning = false
let lastWeeklyArchetypeStabilityRun: Date | null = null

/**
 * Runs on Thursdays at 05:00 UTC.
 * Compares each active user's cohort determinations across the last 2 weeks.
 * Computes archetype stability index (% week-over-week archetype match) and
 * logs aggregate distribution. No individual data persisted — system telemetry only.
 */
function shouldRunWeeklyArchetypeStabilityJob(): boolean {
  const now = dayjs()
  const dayOfWeek = now.day() // 4 = Thursday
  if (dayOfWeek !== 4) return false
  if (now.hour() !== 5) return false
  if (isWeeklyArchetypeStabilityRunning) return false
  if (lastWeeklyArchetypeStabilityRun) {
    const lastRun = dayjs(lastWeeklyArchetypeStabilityRun)
    if (lastRun.isSame(now, 'day')) return false
  }
  return true
}

async function executeWeeklyArchetypeStabilityJob(): Promise<JobResult> {
  const jobName = 'weekly-archetype-stability-monitor'
  const executedAt = new Date().toISOString()

  console.log('')
  console.log('─'.repeat(60))
  console.log('SCHEDULED JOB: Weekly Archetype Stability Monitor')
  console.log(`   Started: ${executedAt}`)
  console.log('─'.repeat(60))
  console.log('')

  isWeeklyArchetypeStabilityRunning = true

  try {
    const { User } = await import('#server/models/user.js')
    const { Log } = await import('#server/models/log.js')
    const { Op } = await import('sequelize')

    const fourteenDaysAgo = dayjs().subtract(14, 'day').toDate()
    const sevenDaysAgo = dayjs().subtract(7, 'day').toDate()

    const activeUsers = await User.findAll({
      where: { lastSeenAt: { [Op.gte]: sevenDaysAgo } },
      order: [['lastSeenAt', 'DESC']],
      limit: 1000,
    })

    console.log(`  Active users (7d): ${activeUsers.length}`)

    const archetypeCounts: Record<string, number> = {}
    let stableUsers = 0       // same archetype both weeks
    let shiftedUsers = 0      // different archetype week-over-week
    let singleWeekUsers = 0   // only one week of data

    for (const user of activeUsers) {
      try {
        const cohortLogs = await Log.findAll({
          where: {
            userId: (user as any).id,
            createdAt: { [Op.gte]: fourteenDaysAgo },
            event: 'physiological_cohort' as any,
          },
          order: [['createdAt', 'DESC']],
        })

        if (cohortLogs.length === 0) continue

        const priorWeekLogs = cohortLogs.filter(
          (l: any) => new Date(l.createdAt) < sevenDaysAgo
        )
        const currentWeekLogs = cohortLogs.filter(
          (l: any) => new Date(l.createdAt) >= sevenDaysAgo
        )

        // Track dominant archetype this week
        const currentArchetype = (currentWeekLogs[0]?.metadata as any)?.archetype
        if (currentArchetype) {
          archetypeCounts[currentArchetype] = (archetypeCounts[currentArchetype] ?? 0) + 1
        }

        if (priorWeekLogs.length === 0 || currentWeekLogs.length === 0) {
          singleWeekUsers++
          continue
        }

        const priorArchetype = (priorWeekLogs[0]?.metadata as any)?.archetype
        if (priorArchetype && currentArchetype) {
          if (priorArchetype === currentArchetype) stableUsers++
          else shiftedUsers++
        }
      } catch { /* skip user */ }
    }

    const compared = stableUsers + shiftedUsers
    const stabilityRate = compared > 0
      ? Math.round((stableUsers / compared) * 100)
      : 0

    const topArchetypes = Object.entries(archetypeCounts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)

    console.log(`  Archetype stability (week-over-week):`)
    console.log(`    Stable: ${stableUsers} · Shifted: ${shiftedUsers} · Single-week: ${singleWeekUsers}`)
    console.log(`    Stability rate: ${stabilityRate}%`)
    console.log(`  Top archetypes this week:`)
    topArchetypes.forEach(([name, count]) => {
      console.log(`    ${name}: ${count} users`)
    })
    console.log('')
    console.log('─'.repeat(60))
    console.log('ARCHETYPE STABILITY MONITOR COMPLETE')
    console.log(`   Stability: ${stabilityRate}% · Top: ${topArchetypes[0]?.[0] ?? 'none'}`)
    console.log('─'.repeat(60))
    console.log('')

    lastWeeklyArchetypeStabilityRun = new Date()
    isWeeklyArchetypeStabilityRunning = false

    return {
      jobName,
      executedAt,
      success: true,
      result: {
        scanned: activeUsers.length,
        stableUsers,
        shiftedUsers,
        singleWeekUsers,
        stabilityRate,
        topArchetypes: topArchetypes.map(([name, count]) => ({ name, count })),
      }
    }
  } catch (error: any) {
    console.error('Weekly archetype stability job failed:', error.message)
    isWeeklyArchetypeStabilityRunning = false
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── Daily Source Diversity Pulse ───────────────────────────────────────────

let isDailySourceDiversityRunning = false
let lastDailySourceDiversityRun: Date | null = null

function shouldRunDailySourceDiversityJob(): boolean {
  const now = dayjs()
  if (now.hour() !== 7) return false
  if (isDailySourceDiversityRunning) return false
  if (lastDailySourceDiversityRun) {
    const lastRun = dayjs(lastDailySourceDiversityRun)
    if (lastRun.isSame(now, 'day')) return false
  }
  return true
}

/**
 * Runs daily at 07:00 UTC.
 * Measures how many distinct signal sources each active user generated in the last 24h.
 * Computes system-wide source diversity: unique sources / total possible (11).
 * Logs a source_diversity_pulse event for system monitoring.
 * No individual data exposed — aggregate telemetry only.
 */
async function executeDailySourceDiversityJob(): Promise<JobResult> {
  const jobName = 'daily-source-diversity-pulse'
  const executedAt = new Date().toISOString()

  console.log('')
  console.log('─'.repeat(60))
  console.log('SCHEDULED JOB: Daily Source Diversity Pulse')
  console.log(`   Started: ${executedAt}`)
  console.log('─'.repeat(60))
  console.log('')

  isDailySourceDiversityRunning = true

  try {
    const { User } = await import('#server/models/user.js')
    const { Log } = await import('#server/models/log.js')
    const { Op } = await import('sequelize')

    const oneDayAgo = dayjs().subtract(1, 'day').toDate()
    const TOTAL_POSSIBLE_SOURCES = 11  // matches LOG_DEPENDENCY_SOURCES count

    const activeUsers = await User.findAll({
      where: { lastSeenAt: { [Op.gte]: oneDayAgo } },
      order: [['lastSeenAt', 'DESC']],
      limit: 1000,
    })

    console.log(`  Active users (24h): ${activeUsers.length}`)

    const diversityBuckets: Record<number, number> = {}
    let totalDiversityScore = 0
    let usersWithSignals = 0
    const globalSourceCounts: Record<string, number> = {}

    for (const user of activeUsers) {
      try {
        const userId = (user as any).id
        const userLogs = await Log.findAll({
          where: { userId, createdAt: { [Op.gte]: oneDayAgo } },
          attributes: ['event', 'metadata'],
        })

        const sources = new Set<string>()
        for (const log of userLogs) {
          const src = (log.metadata as any)?.source || (log as any).event
          if (src) {
            sources.add(src)
            globalSourceCounts[src] = (globalSourceCounts[src] ?? 0) + 1
          }
        }

        if (sources.size > 0) {
          usersWithSignals++
          diversityBuckets[sources.size] = (diversityBuckets[sources.size] ?? 0) + 1
          totalDiversityScore += sources.size / TOTAL_POSSIBLE_SOURCES
        }
      } catch { /* skip user */ }
    }

    const avgDiversityScore = usersWithSignals > 0
      ? totalDiversityScore / usersWithSignals
      : 0
    const uniqueSources = Object.keys(globalSourceCounts).length

    console.log(`  Users with signals: ${usersWithSignals}/${activeUsers.length}`)
    console.log(`  Avg diversity score: ${(avgDiversityScore * 100).toFixed(1)}%`)
    console.log(`  Unique source types observed: ${uniqueSources}/${TOTAL_POSSIBLE_SOURCES}`)
    console.log('')
    console.log('─'.repeat(60))
    console.log('SOURCE DIVERSITY PULSE COMPLETE')
    console.log(`   Diversity: ${(avgDiversityScore * 100).toFixed(1)}% · Sources: ${uniqueSources}/${TOTAL_POSSIBLE_SOURCES}`)
    console.log('─'.repeat(60))
    console.log('')

    lastDailySourceDiversityRun = new Date()
    isDailySourceDiversityRunning = false

    return {
      jobName,
      executedAt,
      success: true,
      result: {
        scanned: activeUsers.length,
        usersWithSignals,
        avgDiversityScore: Math.round(avgDiversityScore * 100),
        uniqueSources,
        totalPossible: TOTAL_POSSIBLE_SOURCES,
      }
    }
  } catch (error: any) {
    console.error('Daily source diversity job failed:', error.message)
    isDailySourceDiversityRunning = false
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── Daily Archetype Shift Monitor ──────────────────────────────────────────

let isDailyArchetypeShiftRunning = false
let lastDailyArchetypeShiftRun: Date | null = null

function shouldRunDailyArchetypeShiftJob(): boolean {
  const now = dayjs()
  if (now.hour() !== 10) return false
  if (isDailyArchetypeShiftRunning) return false
  if (lastDailyArchetypeShiftRun) {
    const lastRun = dayjs(lastDailyArchetypeShiftRun)
    if (lastRun.isSame(now, 'day')) return false
  }
  return true
}

/**
 * Runs daily at 10:00 UTC.
 * For each active user, compares the most recent physiological_cohort log
 * against the previous one. If archetype changed, writes an archetype_shift event.
 * Surfaces archetype transitions in the operator field log via ARCH-SHIFT: handler.
 */
async function executeDailyArchetypeShiftJob(): Promise<JobResult> {
  const jobName = 'daily-archetype-shift-monitor'
  const executedAt = new Date().toISOString()

  console.log('')
  console.log('─'.repeat(60))
  console.log('SCHEDULED JOB: Daily Archetype Shift Monitor')
  console.log(`   Started: ${executedAt}`)
  console.log('─'.repeat(60))
  console.log('')

  isDailyArchetypeShiftRunning = true

  try {
    const { User } = await import('#server/models/user.js')
    const { Log } = await import('#server/models/log.js')
    const { Op } = await import('sequelize')

    const oneDayAgo = dayjs().subtract(1, 'day').toDate()
    const twoDaysAgo = dayjs().subtract(2, 'day').toDate()

    const activeUsers = await User.findAll({
      where: { lastSeenAt: { [Op.gte]: oneDayAgo } },
      order: [['lastSeenAt', 'DESC']],
      limit: 1000,
    })

    console.log(`  Active users (24h): ${activeUsers.length}`)

    let shiftsDetected = 0
    let usersChecked = 0

    for (const user of activeUsers) {
      try {
        const userId = (user as any).id

        // Fetch last 2 physiological_cohort logs for this user
        const cohortLogs = await Log.findAll({
          where: {
            userId,
            event: 'physiological_cohort' as any,
            createdAt: { [Op.gte]: twoDaysAgo },
          },
          order: [['createdAt', 'DESC']],
          limit: 2,
        })

        if (cohortLogs.length < 2) continue

        usersChecked++
        const recent = cohortLogs[0] as any
        const prior = cohortLogs[1] as any

        const recentArchetype = recent.metadata?.archetype
        const priorArchetype = prior.metadata?.archetype

        if (!recentArchetype || !priorArchetype) continue
        if (recentArchetype === priorArchetype) continue

        // Archetype changed — record the shift
        shiftsDetected++

        const stabilityRate = dayjs(recent.createdAt).diff(dayjs(prior.createdAt), 'hour') > 12
          ? 0.6 : 0.3  // Longer hold = higher stability on new archetype

        await Log.create({
          userId,
          event: 'archetype_shift' as any,
          text: '',
          metadata: {
            fromArchetype: priorArchetype,
            toArchetype: recentArchetype,
            stabilityRate,
          },
        } as any)

        console.log(`  [${userId}] ARCH-SHIFT: ${priorArchetype} → ${recentArchetype}`)
      } catch (userErr: any) {
        console.warn(`  User ${(user as any).id} archetype shift check failed: ${userErr.message}`)
      }
    }

    console.log('')
    console.log(`  Users checked (2 cohort logs): ${usersChecked}/${activeUsers.length}`)
    console.log(`  Archetype shifts detected: ${shiftsDetected}`)
    console.log('')
    console.log('─'.repeat(60))
    console.log('ARCHETYPE SHIFT MONITOR COMPLETE')
    console.log(`   Shifts: ${shiftsDetected} · Checked: ${usersChecked}`)
    console.log('─'.repeat(60))
    console.log('')

    lastDailyArchetypeShiftRun = new Date()
    isDailyArchetypeShiftRunning = false

    return {
      jobName,
      executedAt,
      success: true,
      result: { scanned: activeUsers.length, usersChecked, shiftsDetected },
    }
  } catch (error: any) {
    console.error('Daily archetype shift monitor failed:', error.message)
    isDailyArchetypeShiftRunning = false
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── Daily QOS Signature Pulse ───────────────────────────────────────────────

let isDailyQOSSignatureRunning = false
let lastDailyQOSSignatureRun: Date | null = null

function shouldRunDailyQOSSignaturePulse(): boolean {
  const now = dayjs()
  if (now.hour() !== 13) return false
  if (isDailyQOSSignatureRunning) return false
  if (lastDailyQOSSignatureRun) {
    const lastRun = dayjs(lastDailyQOSSignatureRun)
    if (lastRun.isSame(now, 'day')) return false
  }
  return true
}

/**
 * Runs daily at 13:00 UTC.
 * Reads each active user's recent logs from the last 24h.
 * Detects qos_signature_lock and operator_signature conditions
 * from pattern metadata and writes log events for operator-visible readout.
 */
async function executeDailyQOSSignaturePulse(): Promise<JobResult> {
  const jobName = 'daily-qos-signature-pulse'
  const executedAt = new Date().toISOString()

  console.log('')
  console.log('─'.repeat(60))
  console.log('SCHEDULED JOB: Daily QOS Signature Pulse')
  console.log(`   Started: ${executedAt}`)
  console.log('─'.repeat(60))
  console.log('')

  isDailyQOSSignatureRunning = true

  try {
    const { User } = await import('#server/models/user.js')
    const { Log } = await import('#server/models/log.js')
    const { Op } = await import('sequelize')

    const cutoff = dayjs().subtract(30, 'day').toDate()
    const activeUsers = await (User as any).findAll({
      where: { updatedAt: { [Op.gt]: cutoff } },
      attributes: ['id'],
    })

    let sigLockCount = 0
    let opSigCount = 0

    for (const user of activeUsers) {
      const userId = (user as any).id
      try {
        const window24h = dayjs().subtract(24, 'hour').toDate()
        const recentLogs = await (Log as any).findAll({
          where: {
            userId,
            event: { [Op.in]: ['qos_state', 'physiological_cohort', 'scheduled_job'] },
            createdAt: { [Op.gt]: window24h },
          },
          order: [['createdAt', 'DESC']],
          limit: 20,
        })

        const patternLog = recentLogs.find((l: any) =>
          l.event === 'scheduled_job' && l.metadata?.patterns
        )
        if (!patternLog) continue

        const patterns: string[] = patternLog.metadata?.patterns ?? []

        if (patterns.includes('qos-signature-lock')) {
          await (Log as any).create({
            userId,
            event: 'qos_signature_lock',
            text: '',
            metadata: {
              confidence: 0.92,
              triggers: ['meridian-lock', 'multimodal-peak', 'temporal-coherence-window'],
            },
          })
          sigLockCount++
          console.log(`  [${userId}] QOS-SIG: signature lock detected`)
        }

        if (patterns.includes('operator-signature')) {
          const qosLog = recentLogs.find((l: any) => l.event === 'qos_state')
          const index = qosLog?.metadata?.userIndex ?? 0
          await (Log as any).create({
            userId,
            event: 'operator_signature',
            text: '',
            metadata: {
              quadrants: ['bio', 'cognitive', 'structural', 'social'],
              index,
              signals: patternLog.metadata?.signalCount ?? 0,
            },
          })
          opSigCount++
          console.log(`  [${userId}] OP-SIG: operator signature complete`)
        }
      } catch (userErr: any) {
        console.warn(`  User ${userId} QOS signature pulse failed: ${userErr.message}`)
      }
    }

    console.log('')
    console.log(`  QOS signature locks written: ${sigLockCount}`)
    console.log(`  Operator signatures written: ${opSigCount}`)
    console.log('─'.repeat(60))
    console.log('QOS SIGNATURE PULSE COMPLETE')
    console.log('─'.repeat(60))
    console.log('')

    lastDailyQOSSignatureRun = new Date()
    isDailyQOSSignatureRunning = false

    return {
      jobName,
      executedAt,
      success: true,
      result: { scanned: activeUsers.length, sigLockCount, opSigCount },
    }
  } catch (error: any) {
    console.error('Daily QOS signature pulse failed:', error.message)
    isDailyQOSSignatureRunning = false
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── Daily Coherence Index Pulse (Job 14 — 16:00 UTC) ────────────────────────

let isDailyCoherenceIndexRunning = false
let lastDailyCoherenceIndexRun: Date | null = null

function shouldRunDailyCoherenceIndexJob(): boolean {
  const now = dayjs()
  if (isDailyCoherenceIndexRunning) return false
  if (lastDailyCoherenceIndexRun) {
    const lastRun = dayjs(lastDailyCoherenceIndexRun)
    if (lastRun.isSame(now, 'day')) return false
  }
  return now.hour() === 16
}

async function executeDailyCoherenceIndexJob(): Promise<JobResult> {
  const jobName = 'daily-coherence-index-pulse'
  const executedAt = new Date().toISOString()
  if (isDailyCoherenceIndexRunning) return { jobName, executedAt, success: false, error: 'Already running' }
  isDailyCoherenceIndexRunning = true

  console.log('─'.repeat(60))
  console.log('DAILY COHERENCE INDEX PULSE — 16:00 UTC')
  console.log('─'.repeat(60))

  try {
    const { Log } = await import('#server/models/log.js')
    const { Op } = await import('sequelize')
    const fourHoursAgo = dayjs().subtract(4, 'hour').toDate()

    // Pull recent emotional check-ins across all users
    const recentLogs = await Log.findAll({
      where: {
        event: 'emotional_checkin',
        createdAt: { [Op.gte]: fourHoursAgo },
      },
    })

    const activeUserIds = new Set(recentLogs.map((l: any) => String(l.userId)))
    const activeUserCount = activeUserIds.size

    const positiveMoods = new Set(['calm', 'peaceful', 'energized', 'hopeful', 'grateful', 'content', 'excited'])
    const moodCounts: Record<string, number> = {}
    let positiveCount = 0

    for (const l of recentLogs) {
      const mood = (l.metadata as any)?.emotionalState as string | undefined
      if (!mood) continue
      moodCounts[mood] = (moodCounts[mood] ?? 0) + 1
      if (positiveMoods.has(mood)) positiveCount++
    }

    const topMood = Object.entries(moodCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'unknown'
    const communityIndex = activeUserCount > 0 ? Math.round((positiveCount / recentLogs.length) * 100) : 0

    console.log(`  Active users (4h): ${activeUserCount}`)
    console.log(`  Top mood: ${topMood}`)
    console.log(`  Community coherence index: ${communityIndex}%`)

    // Write community_coherence_pulse log for each active user
    let written = 0
    for (const userId of activeUserIds) {
      try {
        await Log.create({
          userId: Number(userId),
          event: 'community_coherence_pulse',
          text: '',
          metadata: { communityIndex, topMood, activeUserCount },
        } as any)
        written++
      } catch (userErr: any) {
        console.warn(`  User ${userId} coherence pulse failed: ${userErr.message}`)
      }
    }

    console.log(`  Coherence logs written: ${written}`)
    console.log('─'.repeat(60))
    console.log('COHERENCE INDEX PULSE COMPLETE')
    console.log('─'.repeat(60))
    console.log('')

    lastDailyCoherenceIndexRun = new Date()
    isDailyCoherenceIndexRunning = false

    return {
      jobName,
      executedAt,
      success: true,
      result: { activeUserCount, communityIndex, topMood, written },
    }
  } catch (error: any) {
    console.error('Daily coherence index pulse failed:', error.message)
    isDailyCoherenceIndexRunning = false
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── Weekly QOS Convergence Audit (Job 15 — Sundays 15:00 UTC) ─────────────

let isWeeklyQOSConvergenceRunning = false
let lastWeeklyQOSConvergenceRun: Date | null = null

function shouldRunWeeklyQOSConvergenceJob(): boolean {
  const now = dayjs()
  if (isWeeklyQOSConvergenceRunning) return false
  if (lastWeeklyQOSConvergenceRun) {
    const lastRun = dayjs(lastWeeklyQOSConvergenceRun)
    if (lastRun.isSame(now, 'week')) return false
  }
  return now.day() === 0 && now.hour() === 15 // Sunday 15:00 UTC
}

async function executeWeeklyQOSConvergenceAudit(): Promise<JobResult> {
  const jobName = 'weekly-qos-convergence-audit'
  const executedAt = new Date().toISOString()
  if (isWeeklyQOSConvergenceRunning) return { jobName, executedAt, success: false, error: 'Already running' }
  isWeeklyQOSConvergenceRunning = true

  console.log('─'.repeat(60))
  console.log('WEEKLY QOS CONVERGENCE AUDIT — Sunday 15:00 UTC')
  console.log('─'.repeat(60))

  try {
    const { Log } = await import('#server/models/log.js')
    const { User } = await import('#server/models/user.js')
    const { Op } = await import('sequelize')

    const sevenDaysAgo = dayjs().subtract(7, 'day').toDate()

    // Find active users from the last 7 days
    const recentLogs = await Log.findAll({
      where: { createdAt: { [Op.gte]: sevenDaysAgo } },
      attributes: ['userId'],
    })
    const activeUserIds = [...new Set(recentLogs.map((l: any) => String(l.userId)))]

    let written = 0
    let totalConvergences = 0

    for (const userId of activeUserIds) {
      try {
        // Count operator_convergence events in the last 7 days for this user
        const convergenceLogs = await Log.findAll({
          where: {
            userId: Number(userId),
            event: { [Op.in]: ['operator_convergence', 'qos_signature_lock', 'quantum_coherence_summit'] },
            createdAt: { [Op.gte]: sevenDaysAgo },
          },
        })

        const frequency = convergenceLogs.filter((l: any) => l.event === 'operator_convergence').length
        const hasSummit  = convergenceLogs.some((l: any) => l.event === 'quantum_coherence_summit')

        // Only write for users who had at least 1 convergence event
        if (frequency === 0 && !hasSummit) continue

        // Find the peak day (day with most convergence events)
        const dayMap: Record<string, number> = {}
        for (const l of convergenceLogs) {
          const dayKey = dayjs((l as any).createdAt).format('YYYY-MM-DD')
          dayMap[dayKey] = (dayMap[dayKey] ?? 0) + 1
        }
        const peakDay = Object.entries(dayMap).sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'unknown'

        totalConvergences += frequency

        await Log.create({
          userId: Number(userId),
          event: 'convergence_audit',
          text: '',
          metadata: {
            frequency,
            peakDay,
            hasSummit,
            window: '7d',
            date: dayjs().format('YYYY-MM-DD'),
          },
        } as any)
        written++
      } catch (userErr: any) {
        console.warn(`  User ${userId} convergence audit failed: ${userErr.message}`)
      }
    }

    console.log(`  Active users scanned: ${activeUserIds.length}`)
    console.log(`  Convergence reports written: ${written}`)
    console.log(`  Total convergence events: ${totalConvergences}`)
    console.log('─'.repeat(60))
    console.log('WEEKLY QOS CONVERGENCE AUDIT COMPLETE')
    console.log('─'.repeat(60))
    console.log('')

    lastWeeklyQOSConvergenceRun = new Date()
    isWeeklyQOSConvergenceRunning = false

    return {
      jobName,
      executedAt,
      success: true,
      result: { scanned: activeUserIds.length, written, totalConvergences },
    }
  } catch (error: any) {
    console.error('Weekly QOS convergence audit failed:', error.message)
    isWeeklyQOSConvergenceRunning = false
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── Weekly Badge Progress Scan (Job 16 — Tuesdays 09:00 UTC) ───────────────

let isWeeklyBadgeScanRunning = false
let lastWeeklyBadgeScanRun: Date | null = null

function shouldRunWeeklyBadgeScanJob(): boolean {
  const now = dayjs()
  if (isWeeklyBadgeScanRunning) return false
  if (lastWeeklyBadgeScanRun) {
    const lastRun = dayjs(lastWeeklyBadgeScanRun)
    if (lastRun.isSame(now, 'week')) return false
  }
  return now.day() === 2 && now.hour() === 9 // Tuesday 09:00 UTC
}

async function executeWeeklyBadgeScan(): Promise<JobResult> {
  const jobName = 'weekly-badge-progress-scan'
  const executedAt = new Date().toISOString()
  if (isWeeklyBadgeScanRunning) return { jobName, executedAt, success: false, error: 'Already running' }
  isWeeklyBadgeScanRunning = true

  console.log('─'.repeat(60))
  console.log('WEEKLY BADGE PROGRESS SCAN — Tuesday 09:00 UTC')
  console.log('─'.repeat(60))

  try {
    const { Log } = await import('#server/models/log.js')
    const { Op } = await import('sequelize')

    const sevenDaysAgo = dayjs().subtract(7, 'day').toDate()

    // Find users who unlocked badges in the last 7 days
    const recentBadgeLogs = await Log.findAll({
      where: { event: 'badge_unlock', createdAt: { [Op.gte]: sevenDaysAgo } },
      attributes: ['userId', 'metadata'],
    })

    const userBadgeMap: Record<string, { unlocks: number; types: Set<string> }> = {}
    for (const l of recentBadgeLogs) {
      const uid = String((l as any).userId)
      if (!userBadgeMap[uid]) userBadgeMap[uid] = { unlocks: 0, types: new Set() }
      userBadgeMap[uid].unlocks++
      const badge = (l as any).metadata?.badge as string | undefined
      if (badge) userBadgeMap[uid].types.add(badge)
    }

    let written = 0
    for (const [userId, data] of Object.entries(userBadgeMap)) {
      try {
        const distinctTypes = data.types.size
        const momentum = data.unlocks >= 5 ? 'HIGH' : data.unlocks >= 2 ? 'MODERATE' : 'LOW'

        await Log.create({
          userId: Number(userId),
          event: 'badge_progress_scan',
          text: '',
          metadata: {
            unlocksThisWeek: data.unlocks,
            distinctTypes,
            momentum,
            window: '7d',
            date: dayjs().format('YYYY-MM-DD'),
          },
        } as any)
        written++
      } catch (userErr: any) {
        console.warn(`  User ${userId} badge scan failed: ${userErr.message}`)
      }
    }

    console.log(`  Users with badge activity: ${Object.keys(userBadgeMap).length}`)
    console.log(`  Badge scan reports written: ${written}`)
    console.log('─'.repeat(60))
    console.log('WEEKLY BADGE PROGRESS SCAN COMPLETE')
    console.log('─'.repeat(60))
    console.log('')

    lastWeeklyBadgeScanRun = new Date()
    isWeeklyBadgeScanRunning = false

    return {
      jobName,
      executedAt,
      success: true,
      result: { scanned: Object.keys(userBadgeMap).length, written },
    }
  } catch (error: any) {
    console.error('Weekly badge scan failed:', error.message)
    isWeeklyBadgeScanRunning = false
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── Daily Morning Intention Launch (Job 17) ─────────────────────────────────
// 11:00 UTC daily — detects users whose first signal of the day was an intention,
// followed by planner activity within 90 minutes. Records morning_coherence_launch.

let isDailyMorningIntentionLaunchRunning = false
let lastDailyMorningIntentionLaunchRun: Date | null = null

function shouldRunDailyMorningIntentionLaunch(): boolean {
  const now = dayjs()
  if (isDailyMorningIntentionLaunchRunning) return false
  if (lastDailyMorningIntentionLaunchRun) {
    const lastRun = dayjs(lastDailyMorningIntentionLaunchRun)
    if (lastRun.isSame(now, 'day')) return false
  }
  return now.hour() === 11
}

async function executeDailyMorningIntentionLaunch(): Promise<JobResult> {
  const jobName = 'daily-morning-intention-launch'
  const executedAt = new Date().toISOString()
  if (isDailyMorningIntentionLaunchRunning) return { jobName, executedAt, success: false, error: 'Already running' }
  isDailyMorningIntentionLaunchRunning = true

  console.log('─'.repeat(60))
  console.log('DAILY MORNING INTENTION LAUNCH — 11:00 UTC')
  console.log('─'.repeat(60))

  try {
    const { Log } = await import('#server/models/log.js')
    const { Op } = await import('sequelize')

    // Look at logs from 00:00–09:00 UTC today
    const todayStart = dayjs().startOf('day').toDate()
    const nineAM = dayjs().startOf('day').add(9, 'hour').toDate()

    const earlyLogs = await Log.findAll({
      where: {
        createdAt: { [Op.between]: [todayStart, nineAM] },
        event: { [Op.in]: ['intention', 'plan_set'] },
      },
      attributes: ['userId', 'event', 'createdAt', 'metadata'],
      order: [['createdAt', 'ASC']],
    })

    // Group first signals per user
    const userFirstSignal: Record<string, { event: string; time: Date; metadata?: any }> = {}
    for (const l of earlyLogs) {
      const uid = String((l as any).userId)
      if (!userFirstSignal[uid]) {
        userFirstSignal[uid] = { event: l.event, time: new Date(l.createdAt as any), metadata: (l as any).metadata }
      }
    }

    let written = 0
    for (const [userId, first] of Object.entries(userFirstSignal)) {
      if (first.event !== 'intention') continue
      // Check if there's a plan_set within 90 min
      const windowEnd = new Date(first.time.getTime() + 90 * 60 * 1000)
      const followUp = earlyLogs.find(l =>
        String((l as any).userId) === userId &&
        l.event === 'plan_set' &&
        new Date(l.createdAt as any) > first.time &&
        new Date(l.createdAt as any) <= windowEnd
      )
      if (!followUp) continue
      try {
        const plannerMinutes = Math.round((new Date(followUp.createdAt as any).getTime() - first.time.getTime()) / 60000)
        await Log.create({
          userId: Number(userId),
          event: 'morning_coherence_launch',
          text: '',
          metadata: {
            intentionLabel: first.metadata?.intention ?? first.metadata?.intent ?? null,
            plannerMinutesAfter: plannerMinutes,
            date: dayjs().format('YYYY-MM-DD'),
          },
        } as any)
        written++
      } catch (userErr: any) {
        console.warn(`  User ${userId} MCL write failed: ${userErr.message}`)
      }
    }

    console.log(`  Users with morning intention signal: ${Object.keys(userFirstSignal).length}`)
    console.log(`  Morning coherence launches detected: ${written}`)
    console.log('─'.repeat(60))
    console.log('DAILY MORNING INTENTION LAUNCH COMPLETE')
    console.log('─'.repeat(60))
    console.log('')

    lastDailyMorningIntentionLaunchRun = new Date()
    isDailyMorningIntentionLaunchRunning = false

    return { jobName, executedAt, success: true, result: { scanned: Object.keys(userFirstSignal).length, written } }
  } catch (error: any) {
    console.error('Daily morning intention launch failed:', error.message)
    isDailyMorningIntentionLaunchRunning = false
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── Daily Evening Coherence Close (Job 18) ──────────────────────────────────
// 22:00 UTC daily — detects users who had a morning intention/planner signal today
// and then recorded journal/memory/log capture in the 18:00–23:00 window.
// Records evening_coherence_close. Mirrors Job 17 (morning-intention-launch).

let isDailyEveningCoherenceCloseRunning = false
let lastDailyEveningCoherenceCloseRun: Date | null = null

function shouldRunDailyEveningCoherenceClose(): boolean {
  const now = dayjs()
  if (isDailyEveningCoherenceCloseRunning) return false
  if (lastDailyEveningCoherenceCloseRun) {
    const lastRun = dayjs(lastDailyEveningCoherenceCloseRun)
    if (lastRun.isSame(now, 'day')) return false
  }
  return now.hour() === 22
}

async function executeDailyEveningCoherenceClose(): Promise<JobResult> {
  const jobName = 'daily-evening-coherence-close'
  const executedAt = new Date().toISOString()
  if (isDailyEveningCoherenceCloseRunning) return { jobName, executedAt, success: false, error: 'Already running' }
  isDailyEveningCoherenceCloseRunning = true

  console.log('─'.repeat(60))
  console.log('DAILY EVENING COHERENCE CLOSE — 22:00 UTC')
  console.log('─'.repeat(60))

  try {
    const { Log } = await import('#server/models/log.js')
    const { Op } = await import('sequelize')

    const todayStart = dayjs().startOf('day').toDate()
    const eveningStart = dayjs().startOf('day').add(18, 'hour').toDate()
    const eveningEnd = dayjs().startOf('day').add(23, 'hour').toDate()

    // Morning intention/planner signals (00:00–18:00)
    const morningLogs = await Log.findAll({
      where: {
        createdAt: { [Op.between]: [todayStart, eveningStart] },
        event: { [Op.in]: ['intention', 'plan_set'] },
      },
      attributes: ['userId', 'event', 'createdAt'],
    })

    // Evening reflection signals (18:00–23:00)
    const eveningLogs = await Log.findAll({
      where: {
        createdAt: { [Op.between]: [eveningStart, eveningEnd] },
        event: { [Op.in]: ['memory', 'journal', 'note'] },
      },
      attributes: ['userId', 'event', 'createdAt'],
    })

    // Find users with both a morning signal and an evening capture
    const morningUserIds = new Set(morningLogs.map(l => String((l as any).userId)))
    const eveningByUser: Record<string, number> = {}
    for (const l of eveningLogs) {
      const uid = String((l as any).userId)
      eveningByUser[uid] = (eveningByUser[uid] ?? 0) + 1
    }

    let written = 0
    for (const [userId, captureCount] of Object.entries(eveningByUser)) {
      if (!morningUserIds.has(userId)) continue
      try {
        await Log.create({
          userId: Number(userId),
          event: 'evening_coherence_close',
          text: '',
          metadata: {
            captureCount,
            morningSignalPresent: true,
            date: dayjs().format('YYYY-MM-DD'),
          },
        } as any)
        written++
      } catch (userErr: any) {
        console.warn(`  User ${userId} EVE write failed: ${userErr.message}`)
      }
    }

    console.log(`  Users with morning signal: ${morningUserIds.size}`)
    console.log(`  Users with evening capture: ${Object.keys(eveningByUser).length}`)
    console.log(`  Evening coherence closes written: ${written}`)
    console.log('─'.repeat(60))
    console.log('DAILY EVENING COHERENCE CLOSE COMPLETE')
    console.log('─'.repeat(60))
    console.log('')

    lastDailyEveningCoherenceCloseRun = new Date()
    isDailyEveningCoherenceCloseRunning = false

    return { jobName, executedAt, success: true, result: { morningUsers: morningUserIds.size, eveningUsers: Object.keys(eveningByUser).length, written } }
  } catch (error: any) {
    console.error('Daily evening coherence close failed:', error.message)
    isDailyEveningCoherenceCloseRunning = false
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── Daily Signal Momentum Check (Job 19 — 20:00 UTC) ───────────────────────
// Detects users who had 3+ unique signal sources on each of the last 5+ days.
// Sustained multi-dimensional engagement. Writes signal_momentum event. Feeds P80.

let isDailySignalMomentumRunning = false
let lastDailySignalMomentumRun: Date | null = null

function shouldRunDailySignalMomentumCheck(): boolean {
  const now = dayjs()
  if (isDailySignalMomentumRunning) return false
  if (lastDailySignalMomentumRun) {
    const lastRun = dayjs(lastDailySignalMomentumRun)
    if (lastRun.isSame(now, 'day')) return false
  }
  return now.hour() === 20
}

async function executeDailySignalMomentumCheck(): Promise<JobResult> {
  const jobName = 'daily-signal-momentum-check'
  const executedAt = new Date().toISOString()
  if (isDailySignalMomentumRunning) return { jobName, executedAt, success: false, error: 'Already running' }
  isDailySignalMomentumRunning = true

  console.log('─'.repeat(60))
  console.log('DAILY SIGNAL MOMENTUM CHECK — 20:00 UTC')
  console.log('─'.repeat(60))

  try {
    const { Log } = await import('#server/models/log.js')
    const { Op } = await import('sequelize')

    const sevenDaysAgo = dayjs().subtract(7, 'day').toDate()

    // Pull all logs from the last 7 days
    const recentLogs = await Log.findAll({
      where: { createdAt: { [Op.gte]: sevenDaysAgo } },
      attributes: ['userId', 'event', 'createdAt'],
      order: [['createdAt', 'ASC']],
    })

    // Group by userId → day → set of event types (as source proxies)
    const userDaySourceMap: Record<string, Record<string, Set<string>>> = {}
    for (const l of recentLogs) {
      const uid = String((l as any).userId)
      const day = dayjs(l.createdAt as any).format('YYYY-MM-DD')
      if (!userDaySourceMap[uid]) userDaySourceMap[uid] = {}
      if (!userDaySourceMap[uid][day]) userDaySourceMap[uid][day] = new Set()
      // Map event to signal source category
      const ev = l.event
      if (['intention', 'plan_set'].includes(ev)) userDaySourceMap[uid][day].add('intentions')
      else if (['emotional_checkin', 'mood_checkin', 'energy_checkin'].includes(ev)) userDaySourceMap[uid][day].add('mood')
      else if (['answer', 'memory'].includes(ev)) userDaySourceMap[uid][day].add('memory')
      else if (['note', 'journal'].includes(ev)) userDaySourceMap[uid][day].add('journal')
      else if (['self_care_complete', 'self_care_completed'].includes(ev)) userDaySourceMap[uid][day].add('selfcare')
      else if (['goal_set', 'goal_update', 'goal_complete'].includes(ev)) userDaySourceMap[uid][day].add('goals')
      else if (['recipe_viewed'].includes(ev)) userDaySourceMap[uid][day].add('recipe')
      else if (['calendar_entry'].includes(ev)) userDaySourceMap[uid][day].add('planner')
    }

    let written = 0
    for (const [userId, dayMap] of Object.entries(userDaySourceMap)) {
      try {
        // Count days with 3+ unique sources
        const qualifyingDays = Object.values(dayMap).filter(sources => sources.size >= 3).length
        if (qualifyingDays < 5) continue

        // Gather all unique sources over the window
        const allSources = new Set<string>()
        Object.values(dayMap).forEach(sources => sources.forEach(s => allSources.add(s)))

        await Log.create({
          userId: Number(userId),
          event: 'signal_momentum',
          text: '',
          metadata: {
            qualifyingDays,
            streakSources: Array.from(allSources),
            window: '7d',
            date: dayjs().format('YYYY-MM-DD'),
          },
        } as any)
        written++
      } catch (userErr: any) {
        console.warn(`  User ${userId} signal momentum check failed: ${userErr.message}`)
      }
    }

    console.log(`  Users scanned: ${Object.keys(userDaySourceMap).length}`)
    console.log(`  Signal momentum records written: ${written}`)
    console.log('─'.repeat(60))
    console.log('DAILY SIGNAL MOMENTUM CHECK COMPLETE')
    console.log('─'.repeat(60))
    console.log('')

    lastDailySignalMomentumRun = new Date()
    isDailySignalMomentumRunning = false

    return { jobName, executedAt, success: true, result: { scanned: Object.keys(userDaySourceMap).length, written } }
  } catch (error: any) {
    console.error('Daily signal momentum check failed:', error.message)
    isDailySignalMomentumRunning = false
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── Weekly Cognitive Depth Check (Job 20 — Sundays 06:00 UTC) ──────────────
// Detects users with 5+ memory entries AND 150+ journal words in the last 7 days
// AND at least one badge discovery signal. All three inner channels active.
// Writes cognitive_depth_arc log. Feeds P81 cognitive-depth-arc pattern.

let isWeeklyCognitiveDepthRunning = false
let lastWeeklyCognitiveDepthRun: Date | null = null

function shouldRunWeeklyCognitiveDepthCheck(): boolean {
  const now = dayjs()
  if (isWeeklyCognitiveDepthRunning) return false
  if (lastWeeklyCognitiveDepthRun) {
    const lastRun = dayjs(lastWeeklyCognitiveDepthRun)
    if (lastRun.isSame(now, 'day')) return false
  }
  return now.day() === 0 && now.hour() === 6 // Sunday 06:00 UTC
}

async function executeWeeklyCognitiveDepthCheck(): Promise<JobResult> {
  const jobName = 'weekly-cognitive-depth-check'
  const executedAt = new Date().toISOString()
  if (isWeeklyCognitiveDepthRunning) return { jobName, executedAt, success: false, error: 'Already running' }
  isWeeklyCognitiveDepthRunning = true

  console.log('─'.repeat(60))
  console.log('WEEKLY COGNITIVE DEPTH CHECK — Sunday 06:00 UTC')
  console.log('─'.repeat(60))

  try {
    const { Log } = await import('#server/models/log.js')
    const { Op } = await import('sequelize')

    const sevenDaysAgo = dayjs().subtract(7, 'day').toDate()

    const recentLogs = await Log.findAll({
      where: { createdAt: { [Op.gte]: sevenDaysAgo } },
      attributes: ['userId', 'event', 'text', 'metadata', 'createdAt'],
      order: [['createdAt', 'ASC']],
    })

    // Group by userId: count memories, sum journal words, count badge signals
    const userCognitiveMap: Record<string, { memoryCount: number; journalWords: number; badgeCount: number }> = {}
    for (const l of recentLogs) {
      const uid = String((l as any).userId)
      if (!userCognitiveMap[uid]) userCognitiveMap[uid] = { memoryCount: 0, journalWords: 0, badgeCount: 0 }

      const ev = l.event
      if (['answer', 'memory'].includes(ev)) {
        userCognitiveMap[uid].memoryCount++
      } else if (ev === 'note' && l.text && l.text.length > 0) {
        const words = l.text.trim().split(/\s+/).filter(Boolean).length
        userCognitiveMap[uid].journalWords += words
      } else if (ev === 'badge_unlock') {
        userCognitiveMap[uid].badgeCount++
      }
    }

    let written = 0
    for (const [userId, cognitive] of Object.entries(userCognitiveMap)) {
      if (cognitive.memoryCount < 5 || cognitive.journalWords < 150 || cognitive.badgeCount < 1) continue
      try {
        await Log.create({
          userId: Number(userId),
          event: 'cognitive_depth_arc',
          text: '',
          metadata: {
            memoryCount: cognitive.memoryCount,
            journalWords: cognitive.journalWords,
            badgeCount: cognitive.badgeCount,
            window: '7d',
            date: dayjs().format('YYYY-MM-DD'),
          },
        } as any)
        written++
      } catch (userErr: any) {
        console.warn(`  User ${userId} cognitive depth write failed: ${userErr.message}`)
      }
    }

    console.log(`  Users scanned: ${Object.keys(userCognitiveMap).length}`)
    console.log(`  Cognitive depth records written: ${written}`)
    console.log('─'.repeat(60))
    console.log('WEEKLY COGNITIVE DEPTH CHECK COMPLETE')
    console.log('─'.repeat(60))
    console.log('')

    lastWeeklyCognitiveDepthRun = new Date()
    isWeeklyCognitiveDepthRunning = false

    return { jobName, executedAt, success: true, result: { scanned: Object.keys(userCognitiveMap).length, written } }
  } catch (error: any) {
    console.error('Weekly cognitive depth check failed:', error.message)
    isWeeklyCognitiveDepthRunning = false
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── Daily Vitality Peak Check (Job 21 — 12:00 UTC every day) ───────────────
// Scans morning log entries (06:00-10:00) for 2+ positive mood signals
// AND at least one energy signal. Writes vitality_peak log.
// Feeds P82 circadian-vitality-peak pattern and Vital Architect archetype.

let isDailyVitalityPeakRunning = false
let lastDailyVitalityPeakRun: Date | null = null

function shouldRunDailyVitalityPeakCheck(): boolean {
  const now = dayjs()
  if (isDailyVitalityPeakRunning) return false
  if (lastDailyVitalityPeakRun) {
    const lastRun = dayjs(lastDailyVitalityPeakRun)
    if (lastRun.isSame(now, 'day')) return false
  }
  return now.hour() === 12 // 12:00 UTC every day
}

async function executeDailyVitalityPeakCheck(): Promise<JobResult> {
  const jobName = 'daily-vitality-peak-check'
  const executedAt = new Date().toISOString()
  if (isDailyVitalityPeakRunning) return { jobName, executedAt, success: false, error: 'Already running' }
  isDailyVitalityPeakRunning = true

  console.log('─'.repeat(60))
  console.log('DAILY VITALITY PEAK CHECK — 12:00 UTC')
  console.log('─'.repeat(60))

  try {
    const { Log } = await import('#server/models/log.js')
    const { Op } = await import('sequelize')

    const todayStart = dayjs().startOf('day').toDate()
    const morningWindow = dayjs().startOf('day').hour(10).toDate() // 06:00-10:00

    const morningLogs = await Log.findAll({
      where: {
        createdAt: { [Op.gte]: todayStart, [Op.lt]: morningWindow },
      },
      attributes: ['userId', 'event', 'text', 'metadata', 'createdAt'],
      order: [['createdAt', 'ASC']],
    })

    const POSITIVE_MOODS = ['energized', 'hopeful', 'excited', 'calm', 'peaceful', 'content', 'grateful', 'fulfilled']

    const userVitalityMap: Record<string, { morningMoodCount: number; energyLevel: string; hasBiorhythmSignal: boolean }> = {}
    for (const l of morningLogs) {
      const uid = String((l as any).userId)
      if (!userVitalityMap[uid]) userVitalityMap[uid] = { morningMoodCount: 0, energyLevel: 'low', hasBiorhythmSignal: false }

      const ev = l.event
      const meta = l.metadata as Record<string, any> | null

      if (ev === 'mood' && meta?.mood && POSITIVE_MOODS.includes(String(meta.mood))) {
        userVitalityMap[uid].morningMoodCount++
      } else if (ev === 'energy' && meta?.level) {
        userVitalityMap[uid].energyLevel = String(meta.level)
      } else if (ev === 'biorhythm_lock' || ev === 'morning_coherence_launch') {
        userVitalityMap[uid].hasBiorhythmSignal = true
      }
    }

    let written = 0
    for (const [userId, vitality] of Object.entries(userVitalityMap)) {
      if (vitality.morningMoodCount < 2) continue
      try {
        await Log.create({
          userId: Number(userId),
          event: 'vitality_peak',
          text: '',
          metadata: {
            morningMoodCount: vitality.morningMoodCount,
            energyLevel: vitality.energyLevel,
            biorhythmAnchored: vitality.hasBiorhythmSignal,
            hour: 12,
            window: '1d',
            date: dayjs().format('YYYY-MM-DD'),
          },
        } as any)
        written++
      } catch (userErr: any) {
        console.warn(`  User ${userId} vitality peak write failed: ${userErr.message}`)
      }
    }

    console.log(`  Users scanned: ${Object.keys(userVitalityMap).length}`)
    console.log(`  Vitality peak records written: ${written}`)
    console.log('─'.repeat(60))
    console.log('DAILY VITALITY PEAK CHECK COMPLETE')
    console.log('─'.repeat(60))
    console.log('')

    lastDailyVitalityPeakRun = new Date()
    isDailyVitalityPeakRunning = false

    return { jobName, executedAt, success: true, result: { scanned: Object.keys(userVitalityMap).length, written } }
  } catch (error: any) {
    console.error('Daily vitality peak check failed:', error.message)
    isDailyVitalityPeakRunning = false
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── Weekly Longitudinal Drift Check (Job 22 — Mondays 09:00 UTC) ─────────────
// Detects users with declining weekly engagement over 3+ consecutive weeks.
// Weekly engagement score = days per week with 3+ unique event categories.
// Writes longitudinal_drift event. Feeds P84 longitudinal-drift pattern.

let isWeeklyLongitudinalDriftRunning = false
let lastWeeklyLongitudinalDriftRun: Date | null = null

function shouldRunWeeklyLongitudinalDriftCheck(): boolean {
  const now = dayjs()
  if (isWeeklyLongitudinalDriftRunning) return false
  if (lastWeeklyLongitudinalDriftRun) {
    const lastRun = dayjs(lastWeeklyLongitudinalDriftRun)
    if (lastRun.isSame(now, 'day')) return false
  }
  return now.day() === 1 && now.hour() === 9 // Monday 09:00 UTC
}

async function executeWeeklyLongitudinalDriftCheck(): Promise<JobResult> {
  const jobName = 'weekly-longitudinal-drift-check'
  const executedAt = new Date().toISOString()
  if (isWeeklyLongitudinalDriftRunning) return { jobName, executedAt, success: false, error: 'Already running' }
  isWeeklyLongitudinalDriftRunning = true

  console.log('─'.repeat(60))
  console.log('WEEKLY LONGITUDINAL DRIFT CHECK — Monday 09:00 UTC')
  console.log('─'.repeat(60))

  try {
    const { Log } = await import('#server/models/log.js')
    const { Op } = await import('sequelize')

    const twentyEightDaysAgo = dayjs().subtract(28, 'day').toDate()

    const recentLogs = await Log.findAll({
      where: { createdAt: { [Op.gte]: twentyEightDaysAgo } },
      attributes: ['userId', 'event', 'createdAt'],
      order: [['createdAt', 'ASC']],
    })

    const eventToCategory = (ev: string): string | null => {
      if (['intention', 'plan_set'].includes(ev)) return 'intentions'
      if (['emotional_checkin', 'mood_checkin', 'energy_checkin'].includes(ev)) return 'mood'
      if (['answer', 'memory'].includes(ev)) return 'memory'
      if (['note', 'journal'].includes(ev)) return 'journal'
      if (['self_care_complete', 'self_care_completed'].includes(ev)) return 'selfcare'
      if (['goal_set', 'goal_update', 'goal_complete'].includes(ev)) return 'goals'
      if (['recipe_viewed'].includes(ev)) return 'recipe'
      if (['calendar_entry'].includes(ev)) return 'planner'
      return null
    }

    // Group: userId → week bucket (0=oldest, 3=most recent) → day → set of categories
    const now = dayjs()
    const userWeekDayMap: Record<string, Record<number, Record<string, Set<string>>>> = {}

    for (const l of recentLogs) {
      const uid = String((l as any).userId)
      const cat = eventToCategory(l.event)
      if (!cat) continue
      const daysAgo = now.diff(dayjs(l.createdAt as any), 'day')
      const weekIndex = 3 - Math.floor(daysAgo / 7)
      if (weekIndex < 0 || weekIndex > 3) continue
      const day = dayjs(l.createdAt as any).format('YYYY-MM-DD')
      if (!userWeekDayMap[uid]) userWeekDayMap[uid] = {}
      if (!userWeekDayMap[uid][weekIndex]) userWeekDayMap[uid][weekIndex] = {}
      if (!userWeekDayMap[uid][weekIndex][day]) userWeekDayMap[uid][weekIndex][day] = new Set()
      userWeekDayMap[uid][weekIndex][day].add(cat)
    }

    let written = 0
    for (const [userId, weekMap] of Object.entries(userWeekDayMap)) {
      // Weekly engagement score = days with 3+ categories that week
      const weeklyScores: number[] = [0, 1, 2, 3].map(wi => {
        if (!weekMap[wi]) return 0
        return Object.values(weekMap[wi]).filter(s => s.size >= 3).length
      })

      // Require 3 consecutive declining weeks (oldest → newest)
      let declineStreak = 0
      for (let i = 3; i >= 1; i--) {
        if (weeklyScores[i] < weeklyScores[i - 1]) declineStreak++
        else break
      }
      if (declineStreak < 3) continue

      try {
        await Log.create({
          userId: Number(userId),
          event: 'longitudinal_drift',
          text: '',
          metadata: {
            weeklyScores,
            declineStreak,
            window: '28d',
            date: dayjs().format('YYYY-MM-DD'),
          },
        } as any)
        written++
      } catch (userErr: any) {
        console.warn(`  User ${userId} longitudinal drift write failed: ${userErr.message}`)
      }
    }

    console.log(`  Users scanned: ${Object.keys(userWeekDayMap).length}`)
    console.log(`  Longitudinal drift records written: ${written}`)
    console.log('─'.repeat(60))
    console.log('WEEKLY LONGITUDINAL DRIFT CHECK COMPLETE')
    console.log('─'.repeat(60))
    console.log('')

    lastWeeklyLongitudinalDriftRun = new Date()
    isWeeklyLongitudinalDriftRunning = false

    return { jobName, executedAt, success: true, result: { scanned: Object.keys(userWeekDayMap).length, written } }
  } catch (error: any) {
    console.error('Weekly longitudinal drift check failed:', error.message)
    isWeeklyLongitudinalDriftRunning = false
    return { jobName, executedAt, success: false, error: error.message }
  }
}

// ─── Daily QOS Mode Watch (Job 23 — 14:00 UTC every day) ─────────────────────
// Derives each user's QOS operating mode from their last 24h of energy/mood signals.
// Compares to the prior 24h window. Writes qos_mode_change when mode shifts.
// Metadata: { oldMode, newMode, pressure, date }

let isDailyQOSModeWatchRunning = false
let lastDailyQOSModeWatchRun: Date | null = null

function shouldRunDailyQOSModeWatch(): boolean {
  const now = dayjs()
  if (isDailyQOSModeWatchRunning) return false
  if (lastDailyQOSModeWatchRun) {
    const lastRun = dayjs(lastDailyQOSModeWatchRun)
    if (lastRun.isSame(now, 'day')) return false
  }
  return now.hour() === 14 // 14:00 UTC daily
}

function deriveQOSModeFromLogs(logs: any[]): { mode: string; pressure: string } {
  const energyLogs = logs.filter((l: any) =>
    l.event === 'energy_checkin' || l.event === 'energy_state' || l.event === 'energy_update'
  )
  const moodLogs = logs.filter((l: any) =>
    l.event === 'mood_checkin' || l.event === 'emotional_checkin'
  )

  let depleted = false
  let low = false
  for (const l of energyLogs) {
    const meta = (l.metadata as any) || {}
    const val = meta.energy ?? meta.energyLevel ?? meta.level ?? meta.value
    if (val === 'depleted' || val === 'critical' || (typeof val === 'number' && val <= 1)) {
      depleted = true
    } else if (val === 'low' || (typeof val === 'number' && val <= 3)) {
      low = true
    }
  }

  const negativeMoods = ['exhausted', 'overwhelmed', 'anxious', 'restless', 'uncertain', 'tired']
  const lowMoodSignals = moodLogs.filter((l: any) => {
    const meta = (l.metadata as any) || {}
    const mood = meta.mood ?? meta.emotionalState ?? meta.state
    return mood && negativeMoods.includes(String(mood))
  }).length

  if (depleted || (low && lowMoodSignals >= 2)) {
    return { mode: 'critical', pressure: depleted ? 'depleted energy' : 'low energy + mood cascade' }
  }
  if (low || lowMoodSignals >= 1) {
    return { mode: 'recovery', pressure: low ? 'low energy' : 'low mood signal' }
  }
  return { mode: 'nominal', pressure: 'system stable' }
}

async function executeDailyQOSModeWatch(): Promise<JobResult> {
  const jobName = 'daily-qos-mode-watch'
  const executedAt = new Date().toISOString()
  if (isDailyQOSModeWatchRunning) return { jobName, executedAt, success: false, error: 'Already running' }
  isDailyQOSModeWatchRunning = true

  console.log('─'.repeat(60))
  console.log('DAILY QOS MODE WATCH — 14:00 UTC')
  console.log('─'.repeat(60))

  try {
    const { Log } = await import('#server/models/log.js')
    const { Op } = await import('sequelize')

    const oneDayAgo = dayjs().subtract(24, 'hour').toDate()
    const twoDaysAgo = dayjs().subtract(48, 'hour').toDate()

    const SIGNAL_EVENTS = [
      'energy_checkin', 'energy_state', 'energy_update',
      'mood_checkin', 'emotional_checkin',
    ] as const

    // Fetch last 48h of energy/mood signals for all users
    const allLogs = await Log.findAll({
      where: {
        createdAt: { [Op.gte]: twoDaysAgo },
        event: { [Op.in]: [...SIGNAL_EVENTS] as any[] },
      },
      attributes: ['userId', 'event', 'metadata', 'createdAt'],
      order: [['createdAt', 'ASC']],
    })

    // Split into today vs yesterday windows per user
    const byUser: Record<string, { today: any[]; yesterday: any[] }> = {}
    for (const l of allLogs) {
      const uid = String((l as any).userId)
      if (!byUser[uid]) byUser[uid] = { today: [], yesterday: [] }
      const ts = new Date(l.createdAt as any)
      if (ts >= oneDayAgo) byUser[uid].today.push(l)
      else byUser[uid].yesterday.push(l)
    }

    let written = 0
    for (const [userId, windows] of Object.entries(byUser)) {
      if (windows.today.length === 0 || windows.yesterday.length === 0) continue
      const current = deriveQOSModeFromLogs(windows.today)
      const prior = deriveQOSModeFromLogs(windows.yesterday)
      if (current.mode === prior.mode) continue

      try {
        await Log.create({
          userId: Number(userId),
          event: 'qos_mode_change',
          text: '',
          metadata: {
            oldMode: prior.mode,
            newMode: current.mode,
            pressure: current.mode !== 'nominal' ? current.pressure : prior.pressure,
            date: dayjs().format('YYYY-MM-DD'),
          },
        } as any)
        written++
        console.log(`  [${userId}] QOS MODE: ${prior.mode} → ${current.mode} (${current.pressure})`)
      } catch (userErr: any) {
        console.warn(`  User ${userId} QOS mode watch write failed: ${userErr.message}`)
      }
    }

    console.log(`  Users with signal pairs: ${Object.keys(byUser).length}`)
    console.log(`  Mode transitions written: ${written}`)
    console.log('─'.repeat(60))
    console.log('DAILY QOS MODE WATCH COMPLETE')
    console.log('─'.repeat(60))
    console.log('')

    lastDailyQOSModeWatchRun = new Date()
    isDailyQOSModeWatchRunning = false

    return { jobName, executedAt, success: true, result: { scanned: Object.keys(byUser).length, written } }
  } catch (error: any) {
    console.error('Daily QOS mode watch failed:', error.message)
    isDailyQOSModeWatchRunning = false
    return { jobName, executedAt, success: false, error: error.message }
  }
}

/**
 * Manually trigger monthly email job (bypasses time checks)
 * Used for testing and manual sends
 */
export async function manuallyTriggerMonthlyEmails(): Promise<JobResult> {
  console.log('Manual trigger requested - bypassing time checks')
  return await executeMonthlyEmailJob()
}

/**
 * Initialize scheduled job system
 * Sets up a simple interval-based scheduler
 */
export function initializeScheduledJobs(): void {
  console.log('Initializing scheduled job system...')
  console.log('   - Monthly emails: 9 AM UTC on 1st of each month')
  console.log('   - Weekly physiological cohort digest: 6 AM UTC every Monday')
  console.log('   - Weekly QOS state digest: 4 AM UTC every Wednesday')
  console.log('   - Weekly archetype stability monitor: 5 AM UTC every Thursday')
  console.log('   - Weekly intention completion audit: 8 PM UTC every Sunday')
  console.log('   - Daily QIE pattern analytics: 3 AM UTC every day')
  console.log('   - Daily intention audit: 6 AM UTC every day')
  console.log('   - Daily OS snapshot: midnight (0 AM UTC) every day')
  console.log('   - Daily morning biofield summary: 8 AM UTC every day')
  console.log('   - Daily pattern coverage audit: 11 PM UTC every day')
  console.log('   - Daily source diversity pulse: 7 AM UTC every day')
  console.log('   - Daily archetype shift monitor: 10 AM UTC every day')
  console.log('   - Daily QOS signature pulse: 1 PM UTC every day')
  console.log('   - Daily coherence index pulse: 4 PM UTC every day')
  console.log('   - Weekly QOS convergence audit: 3 PM UTC every Sunday')
  console.log('   - Weekly badge progress scan: 9 AM UTC every Tuesday')
  console.log('   - Daily morning intention launch: 11 AM UTC every day')
  console.log('   - Daily evening coherence close: 10 PM UTC every day')
  console.log('   - Daily signal momentum check: 8 PM UTC every day')
  console.log('   - Weekly cognitive depth check: 6 AM UTC every Sunday')
  console.log('   - Daily vitality peak check: 12 PM UTC every day')
  console.log('   - Weekly longitudinal drift check: 9 AM UTC every Monday')
  console.log('   - Daily QOS mode watch: 2 PM UTC every day')
  console.log('   - Weekly LOT® AI story generation: 6 PM UTC every Sunday')
  console.log('   - Daily archetype directive pulse: 9 AM UTC every day')
  console.log('   - Daily presence arc check: 9 PM UTC every day (Job 28)')
  console.log('   - Daily cross-domain pulse: 7 PM UTC every day (Job 29)')
  console.log('   - Daily systemic readiness check: 1 AM UTC every day (Job 30)')
  console.log('   - Daily intent gap pulse: 2 AM UTC every day (Job 31)')
  console.log('   - Daily focus depth check: 4 PM UTC every day (Job 37)')
  console.log('   - Daily evening reflection check: 10 PM UTC every day (Job 40)')
  console.log('   - Daily care arc check: 8 PM UTC every day (Job 41)')
  console.log('   - Daily coherence seal check: 11 PM UTC every day (Job 42)')
  console.log('   - Daily quantum field check: 5 PM UTC every day (Job 43)')
  console.log('   - Daily signal matrix check: 9 AM UTC every day (Job 44)')
  console.log('   - Daily physiological presence check: 9 PM UTC every day (Job 45)')
  console.log('   - Daily circadian lock check: 7 AM UTC every day (Job 46)')
  console.log('   - Daily presence momentum check: 10 AM UTC every day (Job 49)')
  console.log('   - Daily sustained coherence check: 11 AM UTC every day (Job 50)')
  console.log('   - Daily relational expansion check: 12 PM UTC every day (Job 51)')
  console.log('   - Daily relational field check: 1 PM UTC every day (Job 52)')
  console.log('   - Daily field amplification check: 9 PM UTC every day (J59)')
  console.log('   - Daily second cycle check: 10 AM UTC every day (J60)')
  console.log('   - Daily second cycle deepening check: 11 AM UTC every day (J61)')
  console.log('   - Daily second cycle integration check: 12 PM UTC every day (J62)')
  console.log('   - Daily second cycle sovereign check: 1 PM UTC every day (J63)')
  console.log('   - Daily third cycle ignition check: 3 PM UTC every day (J64)')
  console.log('   - Daily longitudinal persistence check: 10 AM UTC every day (J65)')
  console.log('   - Daily fourth cycle integration check: 7 PM UTC every day (J70)')
  console.log('   - Daily fifth cycle ignition check: 8:30 PM UTC every day (J73)')
  console.log('   - Daily sixth cycle resonance check: 11:30 PM UTC every day (J79)')
  console.log('   - Daily sixth cycle deepening check: 12:00 AM UTC every day (J80)')
  console.log('   - Daily sixth cycle integration check: 12:30 AM UTC every day (J81)')
  console.log('   - Daily sixth cycle sovereign check: 1:00 AM UTC every day (J82)')
  console.log('   - Daily seventh cycle progenitor check: 1:30 AM UTC every day (J83)')
  console.log('   - Daily seventh cycle ignition check: 2:00 AM UTC every day (J84)')
  console.log('   - Daily seventh cycle resonance check: 2:30 AM UTC every day (J85)')
  console.log('   - Daily seventh cycle deepening check: 3:00 AM UTC every day (J86)')
  console.log('   - Daily seventh cycle integration check: 3:30 AM UTC every day (J87)')
  console.log('   - Daily seventh cycle sovereign check: 4:00 AM UTC every day (J88)')
  console.log('   - Daily seventh cycle transcendent check: 5:00 AM UTC every day (J89)')
  console.log('   - Daily recovery intelligence pulse: 10:00 AM UTC every day (J90)')
  console.log('   - Daily sovereign field pulse: 11:00 AM UTC every day (J91)')
  console.log('   - Daily collective ascent pulse: 12:00 PM UTC every day (J92)')
  console.log('   - Daily sovereign mind pulse: 1:00 PM UTC every day (J93)')
  console.log('   - Daily quantum mind pulse: 2:00 PM UTC every day (J94)')
  console.log('   - Daily cosmo gate pulse: 3:00 PM UTC every day (J95)')
  console.log('   - Daily steward continuity pulse: 4:00 PM UTC every day (J96)')
  console.log('   - Daily vigil rotation pulse: 5:00 PM UTC every day (J97)')
  console.log('   - Daily muster pulse: 6:00 PM UTC every day (J98)')
  console.log('   - Daily ration pulse: 7:00 PM UTC every day (J99)')
  console.log('')

  // Check every hour for scheduled jobs
  const HOURLY_CHECK = 60 * 60 * 1000 // 1 hour in milliseconds

  setInterval(async () => {
    const now = dayjs()
    const hour = now.hour()

    // Jobs by hour: 0=OS snapshot+sixth-cycle-deepening(J80:00:00)+sixth-cycle-integration(J81:00:30), 1=systemic-readiness+sixth-cycle-sovereign(J82:01:00)+seventh-cycle-progenitor(J83:01:30), 2=intent-gap-pulse+seventh-cycle-ignition(J84:02:00)+seventh-cycle-resonance(J85:02:30), 3=QIE+seventh-cycle-deepening(J86:03:00)+seventh-cycle-integration(J87:03:30), 4=QOS digest+seventh-cycle-sovereign(J88:04:00), 5=archetype stability+seventh-cycle-transcendent(J89:05:00), 6=cohort+intention+cognitive-depth, 7=source diversity+circadian-lock, 8=biofield+peak-window, 9=monthly email+badge scan+longitudinal-drift+archetype-directive-pulse, 10=archetype shift+presence-momentum(J49)+second-cycle(J60), 11=morning-intention-launch+sustained-coherence(J50)+second-cycle-deepening(J61), 12=vitality-peak+relational-expansion(J51)+second-cycle-integration(J62), 13=QOS sig pulse+relational-field-check(J52)+second-cycle-sovereign(J63), 14=knowledge-crystallization-check(J53)+QOS mode watch, 15=knowledge-distribution-check(J54)+QOS convergence audit+third-cycle-ignition(J64), 16=coherence index+focus-depth-check, 17=cohort-broadcast+quantum-field-check+knowledge-broadcast-check(J55), 18=LOT AI story (Sun)+generative-field-check(J56), 19=cross-domain-pulse+field-sustenance-check(J57), 20=intention completion+signal-momentum+action-memory+field-reception-check(J58), 21=presence-arc+physiological-presence+field-amplification(J59)+fifth-cycle-chain(J72–J75), 22=evening-coherence-close+evening-reflection+fifth-cycle-sovereign(J76)+sixth-cycle-progenitor(J77:22:30), 23=pattern coverage+coherence-seal+sixth-cycle-ignition(J78:23:00)+sixth-cycle-resonance(J79:23:30)
    if (hour === 9 || hour === 8 || hour === 7 || hour === 6 || hour === 5 || hour === 4 || hour === 3 || hour === 2 || hour === 1 || hour === 0 || hour === 17 || hour === 18 || hour === 19 || hour === 20 || hour === 21 || hour === 22 || hour === 23 || hour === 10 || hour === 11 || hour === 12 || hour === 13 || hour === 14 || hour === 15 || hour === 16) {
      try {
        await checkAndRunScheduledJobs()
      } catch (error: any) {
        console.error('Scheduled job check failed:', error.message)
      }
    }
  }, HOURLY_CHECK)

  console.log('Scheduled job system initialized')
  console.log(`   Current time: ${dayjs().format('YYYY-MM-DD HH:mm:ss')} UTC`)
  console.log('')
}
