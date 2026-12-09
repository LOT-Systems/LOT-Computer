/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

import * as React from 'react'
import { useStore } from '@nanostores/react'
import * as stores from '#client/stores'
import dayjs from '#client/utils/dayjs'
import { cn } from '#client/utils'
import { useLotEmails, LotEmailRecord } from '#client/queries'
import { sync } from '../sync'

const LAST_SEEN_KEY = 'lot-mail-last-seen'
const MAIL_TO_SHOW = 8

const readLastSeen = (): number => {
  try {
    return Number(localStorage.getItem(LAST_SEEN_KEY) || 0)
  } catch {
    return 0
  }
}

/**
 * LOT® Email mailbox, rendered at the top of Sync.
 * Messages are composed in Log ("/email to Hitomi. ..."). Clicking a
 * line opens the private thread with that operator to reply.
 */
export const LotMail: React.FC = () => {
  const me = useStore(stores.me)
  const isTimeFormat12h = useStore(stores.isTimeFormat12h)
  const { data: fetched } = useLotEmails()
  const [live, setLive] = React.useState<LotEmailRecord[]>([])
  // Snapshot "last seen" once per mount so NEW marks stay visible
  // for this visit, then advance it.
  const lastSeenRef = React.useRef<number>(readLastSeen())

  React.useEffect(() => {
    try {
      localStorage.setItem(LAST_SEEN_KEY, String(Date.now()))
    } catch {}
  }, [])

  React.useEffect(() => {
    const { dispose } = sync.listen('lot_email', (data: any) => {
      setLive((prev) =>
        prev.some((x) => x.id === data.id)
          ? prev
          : [{ ...data, isMine: data.senderId === me?.id }, ...prev]
      )
    })
    return dispose
  }, [me?.id])

  const mail = React.useMemo(() => {
    const base = fetched || []
    const ids = new Set(base.map((x) => x.id))
    return [...live.filter((x) => !ids.has(x.id)), ...base].slice(0, MAIL_TO_SHOW)
  }, [fetched, live])

  if (!me || mail.length === 0) return null

  const timeFormat = isTimeFormat12h ? 'hh:mm A' : 'HH:mm'

  return (
    <div className="mb-40">
      <div className="text-acc/40 mb-8 select-none">LOT® Email</div>
      {mail.map((x) => {
        const mine = x.isMine ?? x.senderId === me.id
        const otherId = mine ? x.receiverId : x.senderId
        const isNew = !mine && dayjs(x.createdAt).valueOf() > lastSeenRef.current
        const first = (n: string) => (n || 'Operator').split(' ')[0]
        return (
          <div
            key={x.id}
            className="group flex items-start gap-x-8 cursor-pointer grid-fill-hover -mx-4 px-4 py-2 rounded"
            onClick={() => stores.goTo('dm', { userId: otherId })}
            title="Open thread to reply"
          >
            <span className={cn('whitespace-nowrap', mine && 'text-acc/40')}>
              ✉ {mine ? `To ${first(x.receiverName)}` : first(x.senderName)}
            </span>
            <div
              className={cn('whitespace-breakspaces flex-1', mine && 'text-acc/40')}
              style={{ wordWrap: 'break-word', wordBreak: 'break-word' }}
            >
              {x.message}
            </div>
            {isNew && <span className="text-acc/60 select-none">NEW</span>}
            <span className="text-acc/0 group-hover:text-acc/40 whitespace-nowrap select-none">
              {dayjs(x.createdAt).format(timeFormat)}
            </span>
          </div>
        )
      })}
    </div>
  )
}
