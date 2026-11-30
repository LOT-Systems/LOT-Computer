/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

import * as React from 'react'
import { useStore } from '@nanostores/react'
import { useQueryClient } from 'react-query'
import * as stores from '#client/stores'
import { GhostButton } from '#client/components/ui'
import dayjs from '#client/utils/dayjs'
import { cn } from '#client/utils'
import { useEmailInbox } from '#client/queries'
import { sync } from '../sync'

/**
 * LOT® Email — inbox rendered at the top of Sync.
 *
 * Compose from Log ("/email to Hitomi."), read here. One row per
 * correspondent; a dot marks threads with mail newer than this
 * browser last opened them. Click opens the private thread (/dm/:id).
 */
const SEEN_KEY = 'lot-mail-seen'

function readSeen(): Record<string, number> {
  try {
    return JSON.parse(localStorage.getItem(SEEN_KEY) || '{}') || {}
  } catch {
    return {}
  }
}

function writeSeen(seen: Record<string, number>) {
  try {
    localStorage.setItem(SEEN_KEY, JSON.stringify(seen))
  } catch {}
}

export const MailInbox = React.memo(function MailInboxInner() {
  const me = useStore(stores.me)
  const isTimeFormat12h = useStore(stores.isTimeFormat12h)
  const queryClient = useQueryClient()
  const { data } = useEmailInbox()
  const [seen, setSeen] = React.useState<Record<string, number>>(readSeen)

  React.useEffect(() => {
    const { dispose } = sync.listen('direct_message' as any, (msg: any) => {
      if (msg?.receiverId === me?.id || msg?.senderId === me?.id) {
        queryClient.invalidateQueries(['/api/email/inbox'])
      }
    })
    return dispose
  }, [me?.id])

  const threads = data?.threads || []
  if (!threads.length) return null

  const open = (userId: string) => (ev: React.MouseEvent) => {
    ev.preventDefault()
    const next = { ...seen, [userId]: Date.now() }
    setSeen(next)
    writeSeen(next)
    stores.goTo('dm', { userId })
  }

  const timeFormat = isTimeFormat12h ? 'hh:mm A' : 'HH:mm'

  return (
    <div className="mb-80">
      <div className="text-acc/40 mb-8 select-none">Mail</div>
      {threads.map((t) => {
        const name =
          [t.firstName, t.lastName ? `${t.lastName.slice(0, 1)}.` : '']
            .filter(Boolean)
            .join(' ') || 'Member'
        const at = dayjs(t.lastAt)
        const unread = !t.lastIsMine && at.valueOf() > (seen[t.userId] || 0)
        return (
          <div
            key={t.userId}
            className="group flex items-start gap-x-8 cursor-pointer grid-fill-hover -mx-4 px-4 py-2 rounded"
            onClick={open(t.userId)}
          >
            <GhostButton className="whitespace-nowrap pr-4" onClick={open(t.userId)}>
              {unread ? '● ' : ''}
              {name}
            </GhostButton>
            <div
              className={cn('flex-1 truncate', !unread && 'text-acc/60')}
              style={{ wordBreak: 'break-word' }}
            >
              {t.lastIsMine ? '→ ' : ''}
              {t.lastMessage}
            </div>
            <div className="text-acc/40 whitespace-nowrap select-none">
              {dayjs().diff(at, 'day') >= 1 ? at.format('MMM D') : at.format(timeFormat)}
            </div>
          </div>
        )
      })}
      <div className="text-acc/30 mt-8 select-none">
        Write in Log: /email to [name].
      </div>
    </div>
  )
})
