/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

import * as React from 'react'
import { useQueryClient } from 'react-query'
import * as stores from '#client/stores'
import { GhostButton } from '#client/components/ui'
import { useMailInbox } from '#client/queries'
import { cn } from '#client/utils'
import dayjs from '#client/utils/dayjs'
import { sync } from '../sync'

const CONVERSATIONS_TO_SHOW = 5

/**
 * Private mail at the top of Sync: the latest message per member.
 * Bright when the last word is theirs, dim when it is yours.
 */
export const MailInbox: React.FC = () => {
  const queryClient = useQueryClient()
  const { data: conversations = [] } = useMailInbox()
  const [isExpanded, setIsExpanded] = React.useState(false)

  React.useEffect(() => {
    const { dispose } = sync.listen('direct_message', () => {
      queryClient.invalidateQueries(['/api/direct-messages'])
    })
    return dispose
  }, [queryClient])

  if (!conversations.length) return null

  const visible = isExpanded
    ? conversations
    : conversations.slice(0, CONVERSATIONS_TO_SHOW)

  return (
    <div className="mb-80">
      <div className="text-acc/40 mb-8">Mail, only you can see this</div>
      {visible.map((x) => (
        <div
          key={x.userId}
          className={cn(
            'flex items-start gap-x-8 cursor-pointer grid-fill-hover -mx-4 px-4 py-2 rounded',
            x.isMine && 'text-acc/40'
          )}
          onClick={() => stores.goTo('dm', { userId: x.userId })}
        >
          <span className="whitespace-nowrap pr-4">{x.name}</span>
          <span className="flex-1 truncate">
            {x.isMine && 'You: '}
            {x.message}
          </span>
          <span className="text-acc/40 whitespace-nowrap">
            {dayjs(x.createdAt).fromNow()}
          </span>
        </div>
      ))}
      {conversations.length > visible.length && (
        <GhostButton className="text-acc/40" onClick={() => setIsExpanded(true)}>
          All mail
        </GhostButton>
      )}
    </div>
  )
}
