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
 */

import * as React from 'react'
import { useStore } from '@nanostores/react'
import { useQueryClient } from 'react-query'
import * as stores from '#client/stores'
import { Button } from '#client/components/ui'
import dayjs from '#client/utils/dayjs'
import { cn } from '#client/utils'
import { useLotEmails, useMarkLotEmailRead } from '#client/queries'
import { buildEmailCommand } from '#client/utils/lotEmail'
import { sync } from '../sync'

const INBOX_KEY = ['/api/email']
const INBOX_VISIBLE = 5

export const LotEmailInbox: React.FC = () => {
  const me = useStore(stores.me)
  const queryClient = useQueryClient()
  const { data } = useLotEmails()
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
    })
    return dispose
  }, [me?.id, queryClient])

  const emails = data?.emails || []
  if (emails.length === 0) return null

  const visible = showAll ? emails : emails.slice(0, INBOX_VISIBLE)

  const onOpen = (id: string, isUnread: boolean) => {
    setOpenId((prev) => (prev === id ? null : id))
    if (isUnread) markRead({ id })
  }

  const onReply = (firstName: string, lastName: string) => {
    stores.logPrefill.set(buildEmailCommand(firstName, lastName))
    stores.goTo('logs')
  }

  return (
    <div className="mb-80">
      <div className="mb-16 text-acc/40">
        Email{data?.unread ? ` · ${data.unread} new` : ''}
      </div>
      <div>
        {visible.map((e) => {
          const isUnread = !e.readAt
          const isOpen = openId === e.id
          const name =
            `${e.from.firstName || ''} ${e.from.lastName ? e.from.lastName.charAt(0) + '.' : ''}`.trim() ||
            'Member'
          return (
            <div key={e.id} className="-mx-4 px-4 py-2 rounded">
              <div
                className={cn(
                  'flex items-start gap-x-8 cursor-pointer grid-fill-hover -mx-4 px-4 rounded',
                  !isUnread && !isOpen && 'text-acc/40'
                )}
                onClick={() => onOpen(e.id, isUnread)}
              >
                <span className="whitespace-nowrap">{isUnread ? '✉' : '·'} {name}</span>
                <span
                  className="flex-1 truncate"
                  style={{ wordBreak: 'break-word' }}
                >
                  {isOpen ? '' : e.body.split('\n')[0]}
                </span>
                <span className="whitespace-nowrap text-acc/40">
                  {dayjs(e.createdAt).fromNow()}
                </span>
              </div>
              {isOpen && (
                <div className="mt-8 mb-16">
                  <div
                    className="whitespace-breakspaces mb-8"
                    style={{ wordWrap: 'break-word', wordBreak: 'break-word' }}
                  >
                    {e.body}
                  </div>
                  <Button
                    size="small"
                    kind="secondary"
                    onClick={() => onReply(e.from.firstName, e.from.lastName)}
                  >
                    Reply in Log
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
