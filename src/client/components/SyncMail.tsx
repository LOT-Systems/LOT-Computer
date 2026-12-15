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
import { Tag } from '#client/components/ui'
import { useMail } from '#client/queries'
import dayjs from '#client/utils/dayjs'
import { cn } from '#client/utils'
import { sync } from '../sync'

const SEEN_KEY = 'lot-mail-seen-at'
const readSeen = (): number => {
  try { return Number(localStorage.getItem(SEEN_KEY)) || 0 } catch { return 0 }
}
const writeSeen = (t: number) => {
  try { localStorage.setItem(SEEN_KEY, String(t)) } catch { /* private mode */ }
}

/**
 * LOT® Mail inbox inside Sync. One row per person, newest first.
 * Inbound mail newer than the last visit carries a NEW tag. Rows open
 * the private thread (/dm/:userId) where the conversation continues.
 * Compose from Log: "/email to Hitomi".
 */
export const SyncMail: React.FC = () => {
  const isTimeFormat12h = useStore(stores.isTimeFormat12h)
  const queryClient = useQueryClient()
  const { data } = useMail()
  const [seenAt] = React.useState(readSeen)

  React.useEffect(() => {
    queryClient.invalidateQueries(['/api/mail'])
    const { dispose } = sync.listen('direct_message' as any, () => {
      queryClient.invalidateQueries(['/api/mail'])
    })
    return () => {
      dispose()
      writeSeen(Date.now())
    }
  }, [])

  const threads = data?.threads || []
  if (threads.length === 0) {
    return (
      <div className="mb-40 text-acc/40">
        Mail · write <span className="text-acc">/email to Name</span> in Log
      </div>
    )
  }

  const timeFmt = isTimeFormat12h ? 'h:mm A' : 'HH:mm'
  return (
    <div className="mb-80">
      <div className="text-acc/40 mb-8">Mail</div>
      {threads.slice(0, 8).map((t) => {
        const isNew = !t.isMine && new Date(t.createdAt).getTime() > seenAt
        const name = t.with.firstName || 'Member'
        const d = dayjs(t.createdAt)
        return (
          <div
            key={t.id}
            className={cn(
              'group flex items-start gap-x-8 cursor-pointer grid-fill-hover -mx-4 px-4 py-2 rounded',
              !isNew && t.isMine && 'text-acc/60'
            )}
            onClick={() => stores.goTo('dm', { userId: t.with.id })}
          >
            <span className="whitespace-nowrap pr-4">{t.isMine ? `→ ${name}` : name}</span>
            <div
              className="flex-1 whitespace-breakspaces"
              style={{ wordWrap: 'break-word', wordBreak: 'break-word' }}
            >
              {t.message.length > 160 ? `${t.message.slice(0, 160)}…` : t.message}
            </div>
            {isNew && <Tag className="text-acc/60 select-none -mt-[2px]" fill={false}>New</Tag>}
            <span className="text-acc/40 whitespace-nowrap select-none">
              {d.isSame(dayjs(), 'day') ? d.format(timeFmt) : d.format('MMM D')}
            </span>
          </div>
        )
      })}
    </div>
  )
}
