/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * LOT® Mail — the inbox inside Sync. New LOT Emails arrive live via SSE.
 * Reply hands a "/email to <Name>" draft to Log, where all mail is composed.
 */

import * as React from 'react'
import { useStore } from '@nanostores/react'
import { useQueryClient } from 'react-query'
import * as stores from '#client/stores'
import { GhostButton } from '#client/components/ui'
import { useLotEmails, useMarkLotEmailRead } from '#client/queries'
import { buildEmailDraft } from '#client/utils/lotEmail'
import { cn } from '#client/utils'
import dayjs from '#client/utils/dayjs'
import { sync } from '../sync'
import { PublicLotEmail } from '#shared/types'

const MAIL_ROWS = 7

const name = (p: { firstName: string | null; lastName: string | null }) =>
  [p.firstName, p.lastName].filter(Boolean).join(' ') || 'Unknown'

export const LotMail: React.FC = () => {
  const isTimeFormat12h = useStore(stores.isTimeFormat12h)
  const queryClient = useQueryClient()
  const { data } = useLotEmails()
  const { mutate: markRead } = useMarkLotEmailRead({
    onSuccess: () => queryClient.invalidateQueries(['/api/emails']),
  })
  const [live, setLive] = React.useState<PublicLotEmail[]>([])
  const [expanded, setExpanded] = React.useState(false)
  const [readLocal, setReadLocal] = React.useState<Set<string>>(new Set())

  React.useEffect(() => {
    const { dispose } = sync.listen('lot_email', (email: any) => {
      setLive((prev) => (prev.some((x) => x.id === email.id) ? prev : [email, ...prev]))
    })
    return () => dispose()
  }, [])

  const emails = React.useMemo(() => {
    const fetched = data?.emails || []
    const ids = new Set(fetched.map((e) => e.id))
    return [...live.filter((e) => !ids.has(e.id)), ...fetched]
  }, [data, live])

  const isUnread = (e: PublicLotEmail) => !e.isMine && !e.readAt && !readLocal.has(e.id)
  const unread = emails.filter(isUnread).length
  const visible = expanded ? emails : emails.slice(0, MAIL_ROWS)

  const onOpen = (e: PublicLotEmail) => {
    if (!isUnread(e)) return
    setReadLocal((prev) => new Set(prev).add(e.id))
    markRead({ id: e.id })
  }

  const onReply = (e: PublicLotEmail) => (ev: React.MouseEvent) => {
    ev.stopPropagation()
    const other = e.isMine ? e.to : e.from
    stores.lotEmailDraft.set(buildEmailDraft(other.firstName, other.lastName))
    stores.goTo('logs')
  }

  const fmt = (d: string | Date) => {
    const date = dayjs(d)
    const t = date.format(isTimeFormat12h ? 'h:mm A' : 'HH:mm')
    return dayjs().diff(date, 'day') >= 1 ? `${t}, ${date.fromNow()}` : t
  }

  return (
    <div className="mb-80">
      <div className="flex items-center gap-x-8 mb-8 text-acc/40 select-none">
        <span>Mail</span>
        {unread > 0 && <span className="text-acc">{unread} new</span>}
      </div>
      {emails.length === 0 ? (
        <div className="text-acc/40">
          No mail yet. Write <span className="text-acc">/email to Name</span> in Log.
        </div>
      ) : (
        <div>
          {visible.map((e) => (
            <div
              key={e.id}
              onClick={() => onOpen(e)}
              className={cn(
                'group flex items-start gap-x-8 -mx-4 px-4 py-2 rounded grid-fill-hover',
                isUnread(e) ? 'cursor-pointer' : 'text-acc/60'
              )}
            >
              <span className="whitespace-nowrap">
                {isUnread(e) ? '✉ ' : ''}
                {e.isMine ? `To ${name(e.to)}` : name(e.from)}
              </span>
              <div
                className="flex-1 whitespace-breakspaces"
                style={{ wordWrap: 'break-word', wordBreak: 'break-word' }}
              >
                {e.body}
              </div>
              <span className="whitespace-nowrap text-acc/40 select-none">{fmt(e.createdAt)}</span>
              <GhostButton className="whitespace-nowrap text-acc/40 hover:text-acc" onClick={onReply(e)}>
                {e.isMine ? 'Write' : 'Reply'}
              </GhostButton>
            </div>
          ))}
          {emails.length > MAIL_ROWS && (
            <GhostButton className="text-acc/40 mt-4" onClick={() => setExpanded((x) => !x)}>
              {expanded ? 'Less' : `All ${emails.length}`}
            </GhostButton>
          )}
        </div>
      )}
    </div>
  )
}
