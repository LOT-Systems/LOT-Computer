/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * LOT® Mail — the simplest email inside LOT.
 *
 *   Log   →  "/email to Hitomi."  + body on the next lines  →  Send
 *   Sync  →  Mail section lists received + sent, live over SSE
 *
 * Messages live on the direct_messages table; delivery events are
 * private (SSE only reaches sender + recipient).
 */

import * as React from 'react'
import { useStore } from '@nanostores/react'
import { useQueryClient } from 'react-query'
import * as stores from '#client/stores'
import { Block, Button, GhostButton } from '#client/components/ui'
import dayjs from '#client/utils/dayjs'
import { cn } from '#client/utils'
import { useLotMail, useSendLotMail, LotMailRecord } from '#client/queries'
import { composeLotMail } from '#client/stores/lotMail'
import { sync } from '../sync'
import { LotMailDraft, LOT_MAIL_MAX_LENGTH } from '#shared/utils/lot-mail'

const mono: React.CSSProperties = { fontFamily: 'Arial, Helvetica, sans-serif', fontSize: '14px', lineHeight: '1.6' }

// ---------------------------------------------------------------------------
// Composer — rendered under the primary Log editor while a draft exists
// ---------------------------------------------------------------------------

export const LotMailComposer: React.FC<{
  draft: LotMailDraft
  onSent: (mail: LotMailRecord) => void
}> = ({ draft, onSent }) => {
  const queryClient = useQueryClient()
  const [error, setError] = React.useState<string | null>(null)
  const [candidates, setCandidates] = React.useState<{ id: string; name: string }[]>([])

  // Reset ambiguity state when the recipient changes
  React.useEffect(() => {
    setError(null)
    setCandidates([])
  }, [draft.to])

  const { mutate: send, isLoading } = useSendLotMail({
    onSuccess: (mail) => {
      setError(null)
      setCandidates([])
      queryClient.invalidateQueries(['/api/mail'])
      onSent(mail)
    },
    onError: (err) => {
      const data: any = err.response?.data || {}
      if (err.response?.status === 409 && Array.isArray(data.candidates)) {
        setCandidates(data.candidates)
        setError('Several members match. Choose one:')
      } else {
        setError(data.error || 'Mail not sent. Try again.')
      }
    },
  })

  const canSend = !!draft.body.trim() && !isLoading
  const onSend = (recipientId?: string) => {
    if (!draft.body.trim()) return
    send(recipientId ? { recipientId, message: draft.body } : { to: draft.to, message: draft.body })
  }

  return (
    <div className="mt-8">
      <Block label="MAIL:" blockView inProgress={isLoading}>
        <div style={mono}>
          <div className="flex gap-x-16">
            <span className="opacity-40 min-w-[48px]">TO</span>
            <span>{draft.to}</span>
          </div>
          <div className="flex gap-x-16">
            <span className="opacity-40 min-w-[48px]">BODY</span>
            <span className="opacity-60 tabular-nums">
              {draft.body.trim()
                ? `${draft.body.length}/${LOT_MAIL_MAX_LENGTH}`
                : 'Write the message on the next line'}
            </span>
          </div>
          {error && <div className="opacity-60 mt-8">{error}</div>}
          {candidates.length > 0 && (
            <div className="flex flex-wrap gap-8 mt-8">
              {candidates.map((c) => (
                <Button key={c.id} size="small" kind="secondary" disabled={isLoading} onClick={() => onSend(c.id)}>
                  {c.name}
                </Button>
              ))}
            </div>
          )}
          {candidates.length === 0 && (
            <div className="mt-8">
              <Button size="small" kind="secondary" disabled={!canSend} onClick={() => onSend()}>
                {isLoading ? 'Sending…' : 'Send'}
              </Button>
            </div>
          )}
        </div>
      </Block>
    </div>
  )
}

export const LotMailReceipt: React.FC<{ mail: LotMailRecord }> = ({ mail }) => (
  <div className="mt-8">
    <Block label="MAIL:" blockView>
      <div className="opacity-60" style={mono}>
        SENT TO {mail.toName.toUpperCase()} · {dayjs(mail.createdAt).format('HH:mm')} · DELIVERED TO SYNC
      </div>
    </Block>
  </div>
)

// ---------------------------------------------------------------------------
// Inbox — rendered at the top of Sync
// ---------------------------------------------------------------------------

const INBOX_TO_SHOW = 10

export const LotMailInbox: React.FC = () => {
  const me = useStore(stores.me)
  const isTouchDevice = useStore(stores.isTouchDevice)
  const { data } = useLotMail()
  const [live, setLive] = React.useState<LotMailRecord[]>([])
  const [openId, setOpenId] = React.useState<string | null>(null)

  React.useEffect(() => {
    const { dispose } = sync.listen('lot_mail', (mail: LotMailRecord) => {
      setLive((prev) => (prev.some((x) => x.id === mail.id) ? prev : [mail, ...prev]))
    })
    return dispose
  }, [me?.id])

  const messages = React.useMemo(() => {
    const fetched = data?.messages || []
    const ids = new Set(fetched.map((m) => m.id))
    return [...live.filter((m) => !ids.has(m.id)), ...fetched].slice(0, INBOX_TO_SHOW)
  }, [data, live])

  return (
    <div className="mb-80">
      <div className="flex items-baseline justify-between mb-8">
        <span>Mail</span>
        <span className="opacity-40">Compose in Log: /email to Name.</span>
      </div>
      {messages.length === 0 && <div className="opacity-40">No mail yet.</div>}
      {messages.map((m) => {
        const isOpen = openId === m.id
        const other = m.isMine ? m.toName : m.fromName
        const otherId = m.isMine ? m.toId : m.fromId
        return (
          <div
            key={m.id}
            className={cn('group cursor-pointer grid-fill-hover -mx-4 px-4 py-2 rounded', m.isMine && 'opacity-40')}
            onClick={() => setOpenId(isOpen ? null : m.id)}
          >
            <div className="flex items-start gap-x-8">
              <span className="whitespace-nowrap">{m.isMine ? `To ${other}` : other}</span>
              <span
                className={cn('flex-1', !isOpen && 'truncate')}
                style={{ wordBreak: 'break-word', whiteSpace: isOpen ? 'pre-wrap' : undefined }}
              >
                {m.message}
              </span>
              {!isTouchDevice && (
                <span className="opacity-0 group-hover:opacity-40 whitespace-nowrap select-none">
                  {dayjs(m.createdAt).fromNow()}
                </span>
              )}
            </div>
            {isOpen && (
              <div className="flex gap-x-8 mt-8">
                <GhostButton
                  onClick={(e: React.MouseEvent) => {
                    e.stopPropagation()
                    composeLotMail(other)
                  }}
                >
                  Reply in Log
                </GhostButton>
                <GhostButton
                  onClick={(e: React.MouseEvent) => {
                    e.stopPropagation()
                    stores.goTo('dm', { userId: otherId })
                  }}
                >
                  Thread
                </GhostButton>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
