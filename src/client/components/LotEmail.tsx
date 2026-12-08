/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * LOT® Email — the simplest mail system.
 *
 *  Log   →  `/email to Hitomi` + body  → EMAIL: block → Send
 *  Sync  →  EMAIL inbox (unread first, reply inline, compose from Cohort)
 *
 * No subjects, no folders, no attachments. First line reads as the subject.
 */

import * as React from 'react'
import { useStore } from '@nanostores/react'
import { useQueryClient } from 'react-query'
import { Block, Button, GhostButton, ResizibleGhostInput } from '#client/components/ui'
import {
  useLotEmail,
  useLotEmailRecipients,
  useMarkLotEmailRead,
  useSendLotEmail,
} from '#client/queries'
import { useDebounce } from '#client/utils/hooks'
import dayjs from '#client/utils/dayjs'
import { cn } from '#client/utils'
import { sync } from '#client/sync'
import { $lotEmailComposeTo } from '#client/stores/lotEmail'
import { recordSignal } from '#client/stores/intentionEngine'
import {
  LotEmailDraft,
  lotEmailDisplayName,
  lotEmailSubject,
} from '#client/utils/lotEmail'
import type { LotEmailPerson, PublicLotEmail } from '#shared/types'

const LOT_EMAIL_QUERY_KEY = ['/api/lot-email']
const ROW = 'flex gap-x-16 items-baseline'
const KEY = 'min-w-[56px] opacity-30 uppercase tracking-widest text-xs'

function errorText(err: any): string {
  const status = err?.response?.status
  if (status === 429) return 'HOURLY LIMIT REACHED — TRY LATER'
  if (status === 404) return 'RECIPIENT NOT FOUND'
  return 'NOT SENT — RETRY'
}

// ---------------------------------------------------------------------------
// Log: compose block under the editor
// ---------------------------------------------------------------------------

export const LotEmailCompose: React.FC<{
  draft: LotEmailDraft
}> = ({ draft }) => {
  const queryClient = useQueryClient()
  const { data: mail } = useLotEmail()
  const debouncedTo = useDebounce(draft.to, 400) as string
  const { data, isLoading } = useLotEmailRecipients(debouncedTo)
  const recipients = data?.recipients || []
  const [pickedId, setPickedId] = React.useState<string | null>(null)
  const [status, setStatus] = React.useState<string | null>(null)

  React.useEffect(() => { setPickedId(null); setStatus(null) }, [debouncedTo])

  const recipient: LotEmailPerson | null =
    recipients.find((r) => r.id === pickedId) ||
    (recipients.length === 1 ? recipients[0] : null)

  const { mutate: send, isLoading: isSending } = useSendLotEmail({
    onSuccess: () => {
      queryClient.invalidateQueries(LOT_EMAIL_QUERY_KEY)
      try { recordSignal('mood', 'lot_email_sent', { source: 'log', hour: new Date().getHours() }) } catch {}
    },
    onError: (err) => setStatus(errorText(err)),
  })

  // Already sent? Same recipient + same body in the Sent list → no resend.
  const sentMatch = recipient
    ? (mail?.sent || []).find(
        (e) => e.to.id === recipient.id && e.body.trim() === draft.body.trim()
      )
    : undefined

  const canSend = !!recipient && draft.body.trim().length > 0 && !isSending && !sentMatch

  return (
    <div className="mt-8">
      <Block label="EMAIL:" blockView>
        <div className="flex flex-col gap-y-4">
          <div className={ROW}>
            <span className={KEY}>To</span>
            {isLoading || debouncedTo !== draft.to ? (
              <span className="opacity-40 tracking-widest">...</span>
            ) : recipient ? (
              <span>
                {lotEmailDisplayName(recipient)}
                {recipient.city && <span className="opacity-30"> · {recipient.city}</span>}
              </span>
            ) : recipients.length > 1 ? (
              <span className="flex flex-wrap gap-x-8">
                {recipients.map((r) => (
                  <GhostButton key={r.id} onClick={() => setPickedId(r.id)}>
                    {lotEmailDisplayName(r)}{r.city ? ` · ${r.city}` : ''}
                  </GhostButton>
                ))}
              </span>
            ) : (
              <span className="opacity-40">No community member named “{draft.to}”</span>
            )}
          </div>
          <div className={ROW}>
            <span className={KEY}>Body</span>
            <span className={cn(!draft.body && 'opacity-30')}>
              {draft.body
                ? `${lotEmailSubject(draft.body)} · ${draft.body.length} chars`
                : 'Write your message on the next line'}
            </span>
          </div>
          <div className={cn(ROW, 'mt-4')}>
            <span className={KEY} />
            {sentMatch ? (
              <span className="opacity-60">
                ✉ Sent {dayjs(sentMatch.createdAt).format('HH:mm')}
                {sentMatch.readAt && <span className="opacity-60"> · read</span>}
              </span>
            ) : (
            <Button
              size="small"
              kind="secondary"
              disabled={!canSend}
              onClick={() =>
                recipient && send({ receiverId: recipient.id, body: draft.body, source: 'log' })
              }
            >
              {isSending ? 'Sending...' : 'Send'}
            </Button>
            )}
            {status && <span className="opacity-40 text-xs tracking-widest">{status}</span>}
          </div>
        </div>
      </Block>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Sync: inbox, reply, compose-from-Cohort
// ---------------------------------------------------------------------------

const ReplyForm: React.FC<{
  to: LotEmailPerson
  replyToId?: string
  source: 'sync' | 'cohort'
  placeholder?: string
  onDone: () => void
}> = ({ to, replyToId, source, placeholder, onDone }) => {
  const queryClient = useQueryClient()
  const [body, setBody] = React.useState('')
  const [status, setStatus] = React.useState<string | null>(null)
  const { mutate: send, isLoading } = useSendLotEmail({
    onSuccess: () => {
      queryClient.invalidateQueries(LOT_EMAIL_QUERY_KEY)
      try { recordSignal('mood', 'lot_email_sent', { source, hour: new Date().getHours() }) } catch {}
      setBody('')
      onDone()
    },
    onError: (err) => setStatus(errorText(err)),
  })
  const submit = (ev?: React.FormEvent) => {
    ev?.preventDefault()
    if (!body.trim() || isLoading) return
    send({ receiverId: to.id, body, replyToId, source })
  }
  return (
    <form onSubmit={submit} className="flex items-start gap-x-8 mt-8">
      <ResizibleGhostInput
        direction="v"
        value={body}
        onChange={setBody}
        onKeyDown={(ev: React.KeyboardEvent<HTMLTextAreaElement>) => {
          if (ev.key === 'Enter' && (ev.metaKey || ev.ctrlKey)) { ev.preventDefault(); submit() }
        }}
        placeholder={placeholder || `Reply to ${lotEmailDisplayName(to)}...`}
        containerClassName="flex-grow"
        rows={2}
      />
      <Button type="submit" size="small" kind="secondary" disabled={!body.trim() || isLoading}>
        {isLoading ? 'Sending...' : 'Send'}
      </Button>
      {status && <span className="opacity-40 text-xs tracking-widest">{status}</span>}
    </form>
  )
}

export const LotEmailInbox: React.FC = () => {
  const queryClient = useQueryClient()
  const { data } = useLotEmail()
  const composeTo = useStore($lotEmailComposeTo)
  const [openId, setOpenId] = React.useState<string | null>(null)
  const [showSent, setShowSent] = React.useState(false)
  const { mutate: markRead } = useMarkLotEmailRead({
    onSuccess: () => queryClient.invalidateQueries(LOT_EMAIL_QUERY_KEY),
  })

  React.useEffect(() => {
    const { dispose } = sync.listen('lot_email', () => {
      queryClient.invalidateQueries(LOT_EMAIL_QUERY_KEY)
    })
    return dispose
  }, [])

  const inbox = data?.inbox || []
  const sent = data?.sent || []
  const list: PublicLotEmail[] = showSent ? sent : inbox

  if (!composeTo && inbox.length === 0 && sent.length === 0) {
    return (
      <div className="mb-40 opacity-30">
        Email · empty. Write <span className="opacity-100">/email to Name</span> in Log.
      </div>
    )
  }

  const onOpen = (e: PublicLotEmail) => {
    const willOpen = openId !== e.id
    setOpenId(willOpen ? e.id : null)
    if (willOpen && !e.isMine && !e.readAt) markRead({ id: e.id })
  }

  return (
    <div className="mb-40">
      <div className="flex items-baseline gap-x-16 mb-8">
        <span className="opacity-30 uppercase tracking-widest text-xs">Email</span>
        <span className={cn(showSent && 'opacity-30')}>
          <GhostButton onClick={() => setShowSent(false)}>
            Inbox{data?.unread ? ` · ${data.unread}` : ''}
          </GhostButton>
        </span>
        <span className={cn(!showSent && 'opacity-30')}>
          <GhostButton onClick={() => setShowSent(true)}>Sent</GhostButton>
        </span>
      </div>

      {composeTo && (
        <div className="mb-16">
          <div className="opacity-30">New email to {lotEmailDisplayName(composeTo)}</div>
          <ReplyForm
            to={composeTo}
            source={composeTo.source === 'cohort' ? 'cohort' : 'sync'}
            placeholder={`Write to ${lotEmailDisplayName(composeTo)}...`}
            onDone={() => $lotEmailComposeTo.set(null)}
          />
        </div>
      )}

      {list.length === 0 && (
        <div className="opacity-30">{showSent ? 'Nothing sent yet.' : 'No email yet.'}</div>
      )}

      {list.slice(0, 12).map((e) => {
        const isOpen = openId === e.id
        const other = e.isMine ? e.to : e.from
        const unread = !e.isMine && !e.readAt
        return (
          <div key={e.id} className="-mx-4 px-4 py-2 rounded">
            <div
              className="flex items-baseline gap-x-8 cursor-pointer grid-fill-hover -mx-4 px-4 rounded"
              onClick={() => onOpen(e)}
            >
              <span className="w-[8px] select-none">{unread ? '•' : ''}</span>
              <span className="whitespace-nowrap">
                {e.isMine ? '→ ' : ''}{lotEmailDisplayName(other)}
              </span>
              <span className={cn('flex-1 truncate', !unread && 'opacity-60')}>
                {lotEmailSubject(e.body)}
              </span>
              <span className="opacity-30 whitespace-nowrap">{dayjs(e.createdAt).fromNow()}</span>
            </div>
            {isOpen && (
              <div className="ml-16 mt-8 mb-8">
                <div className="whitespace-breakspaces opacity-80" style={{ wordBreak: 'break-word' }}>
                  {e.body}
                </div>
                <div className="opacity-30 mt-4 text-xs tracking-widest uppercase">
                  {dayjs(e.createdAt).format('D MMM YYYY · HH:mm')} · via {e.source}
                </div>
                {!e.isMine && (
                  <ReplyForm to={e.from} replyToId={e.id} source="sync" onDone={() => setOpenId(null)} />
                )}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
