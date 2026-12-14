/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * LOT® Email inbox — lives at the top of Sync.
 * New letters arrive live over SSE (`lot_email`, delivered only to the
 * two parties). Click a letter to open it (marks read). Reply drops
 * `/email to <Name>.` into the Log, where all LOT® Email is composed.
 * `Inbox / Sent` switches to the letters you sent (with a read mark).
 */

import * as React from 'react'
import { useStore } from '@nanostores/react'
import { useQueryClient } from 'react-query'
import * as stores from '#client/stores'
import { Button } from '#client/components/ui'
import dayjs from '#client/utils/dayjs'
import { cn } from '#client/utils'
import {
  useLotEmails,
  useSentLotEmails,
  useMarkLotEmailRead,
} from '#client/queries'
import { buildEmailCommand, formatEmailSource } from '#client/utils/lotEmail'
import { sync } from '../sync'

const INBOX_KEY = ['/api/email']
const SENT_KEY = ['/api/email?box=sent']

const shortName = (p?: { firstName?: string; lastName?: string } | null) =>
  `${p?.firstName || ''} ${p?.lastName ? p.lastName.charAt(0) + '.' : ''}`.trim() ||
  'Member'
const INBOX_VISIBLE = 5

export const LotEmailInbox: React.FC = () => {
  const me = useStore(stores.me)
  const queryClient = useQueryClient()
  const { data } = useLotEmails()
  const { data: sentData } = useSentLotEmails()
  const [box, setBox] = React.useState<'inbox' | 'sent'>('inbox')
  const [openId, setOpenId] = React.useState<string | null>(null)
  const [showAll, setShowAll] = React.useState(false)

  const { mutate: markRead } = useMarkLotEmailRead({
    onSuccess: () => queryClient.invalidateQueries(INBOX_KEY),
  })

  React.useEffect(() => {
    const { dispose } = sync.listen('lot_email', (payload: any) => {
      if (payload?.receiverId === me?.id) {
        queryClient.invalidateQueries(INBOX_KEY)
      }
      if (payload?.senderId === me?.id) {
        queryClient.invalidateQueries(SENT_KEY)
      }
    })
    return dispose
  }, [me?.id, queryClient])

  const inbox = data?.emails || []
  const sent = sentData?.emails || []
  if (inbox.length === 0 && sent.length === 0) return null

  const isSent = box === 'sent'
  const emails = isSent ? sent : inbox

  const visible = showAll ? emails : emails.slice(0, INBOX_VISIBLE)

  const onOpen = (id: string, isUnread: boolean) => {
    setOpenId((prev) => (prev === id ? null : id))
    if (isUnread && !isSent) markRead({ id })
  }

  const switchBox = (next: 'inbox' | 'sent') => {
    setBox(next)
    setOpenId(null)
    setShowAll(false)
  }

  const onReply = (firstName: string, lastName: string) => {
    stores.logPrefill.set(buildEmailCommand(firstName, lastName))
    stores.goTo('logs')
  }

  return (
    <div className="mb-80">
      <div className="mb-16 flex items-baseline gap-x-8 text-acc/40">
        <span>Email{data?.unread ? ` · ${data.unread} new` : ''}</span>
        <span className="flex-1" />
        <button
          className={cn('transition-colors hover:text-acc', !isSent && 'text-acc')}
          onClick={() => switchBox('inbox')}
        >
          Inbox
        </button>
        <span>/</span>
        <button
          className={cn('transition-colors hover:text-acc', isSent && 'text-acc')}
          onClick={() => switchBox('sent')}
        >
          Sent
        </button>
      </div>
      {emails.length === 0 && (
        <div className="text-acc/40">
          {isSent ? 'Nothing sent yet. Write /email to Name. in Log.' : 'No letters yet.'}
        </div>
      )}
      <div>
        {visible.map((e) => {
          const isUnread = !isSent && !e.readAt
          const isOpen = openId === e.id
          const other = isSent ? e.to : e.from
          const name = shortName(other)
          const mark = isSent ? '→' : isUnread ? '✉' : '·'
          return (
            <div key={e.id} className="-mx-4 px-4 py-2 rounded">
              <div
                className={cn(
                  'flex items-start gap-x-8 cursor-pointer grid-fill-hover -mx-4 px-4 rounded',
                  !isUnread && !isOpen && 'text-acc/40'
                )}
                onClick={() => onOpen(e.id, isUnread)}
              >
                <span className="whitespace-nowrap">{mark} {name}</span>
                <span
                  className="flex-1 truncate"
                  style={{ wordBreak: 'break-word' }}
                >
                  {isOpen ? '' : e.body.split('\n')[0]}
                </span>
                <span className="whitespace-nowrap text-acc/40">
                  {isSent && e.readAt ? 'Read · ' : ''}
                  {dayjs(e.createdAt).fromNow()}
                </span>
              </div>
              {isOpen && (
                <div className="mt-8 mb-16">
                  {formatEmailSource(e.source) && (
                    <div className="text-acc/40 mb-8">{formatEmailSource(e.source)}</div>
                  )}
                  <div
                    className="whitespace-breakspaces mb-8"
                    style={{ wordWrap: 'break-word', wordBreak: 'break-word' }}
                  >
                    {e.body}
                  </div>
                  <Button
                    size="small"
                    kind="secondary"
                    onClick={() =>
                      onReply(other?.firstName || '', other?.lastName || '')
                    }
                  >
                    {isSent ? 'Write again in Log' : 'Reply in Log'}
                  </Button>
                </div>
              )}
            </div>
          )
        })}
      </div>
      {emails.length > INBOX_VISIBLE && (
        <button
          className="mt-8 text-acc/40 hover:text-acc transition-colors"
          onClick={() => setShowAll((v) => !v)}
        >
          {showAll ? 'Show less' : `Show all ${emails.length}`}
        </button>
      )}
    </div>
  )
}
