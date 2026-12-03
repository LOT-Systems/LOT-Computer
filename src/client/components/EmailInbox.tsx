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
import { cn } from '#client/utils'
import dayjs from '#client/utils/dayjs'
import { useEmailInbox } from '#client/queries'
import { sync } from '../sync'

const INBOX_ROWS = 5

/**
 * LOT® Email inbox — lives at the top of Sync.
 * One line per correspondent (latest message). New arrivals land live via
 * SSE `direct_message` and stay bright until opened. Click → thread (/dm/:id).
 */
export const EmailInbox: React.FC = () => {
  const me = useStore(stores.me)
  const isTimeFormat12h = useStore(stores.isTimeFormat12h)
  const queryClient = useQueryClient()
  const { data } = useEmailInbox()
  const [fresh, setFresh] = React.useState<Set<string>>(new Set())

  React.useEffect(() => {
    const { dispose } = sync.listen('direct_message', (msg: any) => {
      if (msg?.receiverId === me?.id) {
        setFresh((prev) => new Set(prev).add(msg.senderId))
      }
      queryClient.invalidateQueries(['/api/email/inbox'])
    })
    return dispose
  }, [me?.id])

  const threads = data?.threads || []
  const timeFormat = isTimeFormat12h ? 'h:mm A' : 'HH:mm'

  return (
    <div className="mb-40">
      <div className="opacity-30 mb-8">
        Mail{fresh.size > 0 ? ` · ${fresh.size} new` : ''}
      </div>
      {threads.length === 0 ? (
        <div className="opacity-30">Write /email to [name] in Log.</div>
      ) : (
        threads.slice(0, INBOX_ROWS).map((t) => {
          const isNew = fresh.has(t.peer.id)
          const name = `${t.peer.firstName} ${t.peer.lastName ? t.peer.lastName.charAt(0) + '.' : ''}`.trim()
          const date = dayjs(t.createdAt)
          const when = dayjs().diff(date, 'day') >= 1 ? date.fromNow() : date.format(timeFormat)
          return (
            <div
              key={t.id}
              className={cn(
                'group flex items-start gap-x-8 cursor-pointer grid-fill-hover -mx-4 px-4 py-2 rounded',
                !isNew && 'text-acc/60'
              )}
              onClick={() => {
                setFresh((prev) => {
                  const next = new Set(prev)
                  next.delete(t.peer.id)
                  return next
                })
                stores.goTo('dm', { userId: t.peer.id })
              }}
            >
              <span className="whitespace-nowrap pr-4">{isNew ? '✉ ' : ''}{name}</span>
              <span className="flex-1 truncate">
                {t.isMine ? '→ ' : ''}{t.message.split('\n')[0]}
              </span>
              <span className="whitespace-nowrap text-acc/40">{when}</span>
            </div>
          )
        })
      )}
    </div>
  )
}
