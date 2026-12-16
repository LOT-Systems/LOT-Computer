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
import { $featureUnlocks } from '#client/stores/evolution'
import {
  Button,
  Clock,
  GhostButton,
  ResizibleGhostInput,
  Tag,
} from '#client/components/ui'
import dayjs from '#client/utils/dayjs'
import { cn } from '#client/utils'
import {
  useCreateChatMessage,
  useChatMessages,
  useLikeChatMessage,
  useMail,
} from '#client/queries'
import { sync } from '../sync'
import { PublicChatMessage, UserTag } from '#shared/types'
import {
  SYNC_CHAT_MESSAGES_TO_SHOW,
  MAX_SYNC_CHAT_MESSAGE_LENGTH,
  isBlankMessage,
} from '#shared/constants'

const CHAT_ALLOWED_TAGS: string[] = [
  UserTag.Admin,
  UserTag.RND,
  UserTag.Usership,
  UserTag.Onyx,
  UserTag.Legacy,
].map((t) => t.toLowerCase())

export const Sync = React.memo(function SyncInner() {
  const formRef = React.useRef<HTMLFormElement>(null)
  const me = useStore(stores.me)
  const isTouchDevice = useStore(stores.isTouchDevice)
  const isTimeFormat12h = useStore(stores.isTimeFormat12h)
  const featureUnlocks = useStore($featureUnlocks)
  const queryClient = useQueryClient()

  const [message, setMessage] = React.useState('')
  // SSE-received messages not yet reflected in the API response
  const [sseMessages, setSseMessages] = React.useState<PublicChatMessage[]>([])

  // Check if current user can access /us section (admin-level access)
  const canAccessUserProfiles = React.useMemo(() => {
    if (!me) return false
    if (me.isAdmin) return true
    return me.tags.some((tag) =>
      tag.toLowerCase() === UserTag.Usership.toLowerCase() ||
      tag.toLowerCase() === UserTag.RND.toLowerCase()
    )
  }, [me])

  // Chat is restricted to Admin / R&D / Usership / Onyx / Legacy
  const canAccessChat = React.useMemo(() => {
    if (!me) return false
    if (me.isAdmin) return true
    return me.tags.some((tag) => CHAT_ALLOWED_TAGS.includes(tag.toLowerCase()))
  }, [me])

  const { data: fetchedMessages } = useChatMessages()
  const { mutate: createChatMessage } = useCreateChatMessage({
    onSuccess: () => setMessage(''),
  })
  const { mutate: likeChatMessage } = useLikeChatMessage({
    onSuccess: () => {
      queryClient.invalidateQueries(['/api/chat-messages'])
    }
  })

  // Ensure fresh data on mount (filters suspended users)
  React.useEffect(() => {
    queryClient.invalidateQueries(['/api/chat-messages'])
  }, [])

  // Merge: SSE-only messages (not yet in API response) prepended to API list
  const messages = React.useMemo(() => {
    const fetched = fetchedMessages || []
    const fetchedIds = new Set(fetched.map((m) => m.id))
    const fresh = sseMessages.filter((m) => !fetchedIds.has(m.id))
    const combined = [...fresh, ...fetched].filter((m) => !isBlankMessage(m.message))
    return canAccessUserProfiles ? combined : combined.slice(0, SYNC_CHAT_MESSAGES_TO_SHOW)
  }, [fetchedMessages, sseMessages, canAccessUserProfiles])

  React.useEffect(() => {
    const { dispose: disposeChatMessageListener } = sync.listen(
      'chat_message',
      (data) => {
        setSseMessages((prev) => {
          if (prev.some((x) => x.id === data.id)) return prev
          return [data, ...prev]
        })
      }
    )
    const { dispose: disposeChatMessageLikeListener } = sync.listen(
      'chat_message_like',
      (data) => {
        setSseMessages((prev) =>
          prev.map((x) => {
            if (x.id !== data.messageId) return x
            if (data.userId === me?.id) return { ...x, likes: data.likes, isLiked: data.isLiked }
            return { ...x, likes: data.likes }
          })
        )
        queryClient.invalidateQueries(['/api/chat-messages'])
      }
    )
    return () => {
      disposeChatMessageListener()
      disposeChatMessageLikeListener()
    }
  }, [me?.id])

  const onChangeMessage = React.useCallback((value: string) => setMessage(value), [])

  const onSubmitMessage = React.useCallback(
    (ev?: React.FormEvent) => {
      ev?.preventDefault()
      createChatMessage({ message })
    },
    [message]
  )

  const onToggleLike = React.useCallback(
    (messageId: string) => (ev: React.MouseEvent) => {
      ev?.preventDefault()
      ev?.stopPropagation()
      likeChatMessage({ messageId })
    },
    [likeChatMessage]
  )

  const onNavigateToUserProfile = React.useCallback(
    (userId: string) => (ev: React.MouseEvent | React.TouchEvent) => {
      ev?.preventDefault()
      ev?.stopPropagation()
      // Usership users go to /us/u (internal profile within /us context)
      // Regular users go to /u (public profile for sharing)
      window.location.href = canAccessUserProfiles ? `/us/u/${userId}` : `/u/${userId}`
    },
    [canAccessUserProfiles]
  )

  const onKeyDown = React.useCallback(
    (ev: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (ev.key === 'Enter') {
        if (isTouchDevice) return
        if (!ev.metaKey && !ev.shiftKey) {
          onSubmitMessage()
          ev.preventDefault()
        }
      }
    },
    [onSubmitMessage]
  )

  React.useEffect(() => {
    formRef.current?.querySelector('textarea')?.focus()
  }, [])

  if (!canAccessChat) {
    return (
      <div className="max-w-[700px]">
        <MailInbox />
        <div className="text-acc/40 py-8">
          Sync is available for Usership, Onyx, Legacy, R&D, and Admin members.
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-[700px]">
      <MailInbox />
      <div className="flex items-center mb-80">
        <span className="mr-8 whitespace-nowrap leading-normal">
          {me!.firstName}
        </span>
        <form
          onSubmit={onSubmitMessage}
          className="flex items-center gap-x-8 flex-1"
          ref={formRef}
        >
          <ResizibleGhostInput
            direction="vh"
            value={message}
            onChange={onChangeMessage}
            onKeyDown={onKeyDown}
            placeholder="Type a message..."
            containerClassName="flex-grow leading-normal"
            className="leading-normal"
          />
          <div className="flex items-center gap-x-8">
            <span className="text-acc/40 pointer-events-none select-none whitespace-nowrap leading-normal">
              <Clock format="hh:mm A" interval={5e3} />
            </span>
            <Button
              type="submit"
              kind="secondary"
              size="small"
              disabled={!message.trim()}
            >
              Send
            </Button>
          </div>
        </form>
      </div>

      <div>
        {messages.map((x, i) => {
          const authorObj = typeof x.author === 'object' ? x.author : null
          const authorName = typeof x.author === 'string'
            ? x.author
            : authorObj
              ? `${authorObj.firstName || ''} ${authorObj.lastName || ''}`.trim() || 'Unknown'
              : 'Unknown'
          const authorId = authorObj?.id || x.authorUserId

          return (
            <div
              key={x.id}
              className={cn(
                'group flex items-start gap-x-8 cursor-pointer grid-fill-hover -mx-4 px-4 py-2 rounded',
                i >= SYNC_CHAT_MESSAGES_TO_SHOW && 'text-acc/20'
              )}
              onClick={onToggleLike(x.id)}
            >
              {authorId && (featureUnlocks?.socialMentions || canAccessUserProfiles) ? (
                <GhostButton
                  className="whitespace-nowrap pr-4"
                  onClick={onNavigateToUserProfile(authorId)}
                  onTouchEnd={onNavigateToUserProfile(authorId)}
                >
                  {authorName}
                </GhostButton>
              ) : (
                <span className="whitespace-nowrap -ml-4 px-4 pr-8">{authorName}</span>
              )}
              <div
                className="whitespace-breakspaces"
                style={{
                  wordWrap: 'break-word',
                  wordBreak: 'break-word',
                }}
              >
                {x.message}
              </div>

              {!!x.likes && (
                <Tag
                  className={cn(
                    'text-acc/40 select-none -mt-[2px]',
                    x.isLiked ? 'border-acc/40' : 'border-transparent'
                  )}
                  title="Click message to like/unlike"
                  key={`${x.id}_${x.isLiked}`}
                  fill={false}
                >
                  {x.likes}
                </Tag>
              )}

              {!isTouchDevice && (
                <div className="text-acc/0 transition-opacity select-none pointer-events-none whitespace-nowrap group-hover:text-acc/40">
                  <MessageTimeLabel dateString={x.createdAt} isTimeFormat12h={isTimeFormat12h} />
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
})

const MessageTimeLabel: React.FC<{ dateString: string | Date; isTimeFormat12h: boolean }> = ({ dateString, isTimeFormat12h }) => {
  const date = dayjs(dateString)
  const now = dayjs()
  const isPast = now.diff(date, 'day') >= 1
  const timeFormat = isTimeFormat12h ? 'hh:mm A' : 'HH:mm'
  const fromNow = date.fromNow()
  return (
    <span>
      {date.format(timeFormat)}
      {isPast && `, ${fromNow}`}
    </span>
  )
}

/**
 * LOT® Mail inbox — private mail composed in Log ("/email to Name").
 * Hidden when empty. New mail since the last visit is full-strength;
 * read mail fades. Clicking a sender opens the shared DM thread.
 */
const MAIL_SEEN_KEY = 'lot-mail-seen-at'
const MAIL_TO_SHOW = 5

const readSeenAt = (): number => {
  try { return Number(localStorage.getItem(MAIL_SEEN_KEY)) || 0 } catch { return 0 }
}

const MailInbox: React.FC = () => {
  const me = useStore(stores.me)
  const isTimeFormat12h = useStore(stores.isTimeFormat12h)
  const queryClient = useQueryClient()
  const { data } = useMail()
  const [seenAt] = React.useState<number>(readSeenAt)

  React.useEffect(() => {
    const onMail = (mail: any) => {
      if (mail?.receiverId === me?.id) {
        queryClient.invalidateQueries(['/api/mail'])
      }
    }
    const a = sync.listen('lot_mail', onMail)
    const b = sync.listen('direct_message' as any, onMail)
    return () => { a.dispose(); b.dispose() }
  }, [me?.id])

  const messages = (data?.messages || []).slice(0, MAIL_TO_SHOW)

  // Mark as read on leave, so this visit still shows what was new
  React.useEffect(() => {
    if (!messages.length) return
    const newest = new Date(messages[0].createdAt).getTime()
    return () => {
      try { localStorage.setItem(MAIL_SEEN_KEY, String(Math.max(newest, readSeenAt()))) } catch {}
    }
  }, [messages[0]?.id])

  if (!messages.length) return null
  const unread = messages.filter((m) => new Date(m.createdAt).getTime() > seenAt).length

  return (
    <div className="mb-40">
      <div className="text-acc/40 mb-8 select-none">
        Mail{unread > 0 ? ` · ${unread} new` : ''}
      </div>
      {messages.map((m) => {
        const isNew = new Date(m.createdAt).getTime() > seenAt
        return (
          <div
            key={m.id}
            className={cn(
              'group flex items-start gap-x-8 cursor-pointer grid-fill-hover -mx-4 px-4 py-2 rounded',
              !isNew && 'text-acc/40'
            )}
            onClick={() => stores.goTo('dm', { userId: m.senderId })}
          >
            <span className="whitespace-nowrap">✉ {m.senderName}</span>
            <div
              className="whitespace-breakspaces flex-1"
              style={{ wordWrap: 'break-word', wordBreak: 'break-word' }}
            >
              {m.message.length > 280 ? `${m.message.slice(0, 280)}…` : m.message}
            </div>
            <span className="text-acc/40 whitespace-nowrap select-none">
              <MessageTimeLabel dateString={m.createdAt} isTimeFormat12h={isTimeFormat12h} />
            </span>
          </div>
        )
      })}
    </div>
  )
}
