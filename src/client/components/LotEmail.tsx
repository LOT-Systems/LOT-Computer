/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * LOT® Email — UI surfaces.
 *
 *   <EmailComposeBlock>  Log: appears under a note containing "/email to <Name>."
 *   <LotMail>            Sync: inbox / sent, live via SSE, inline reply
 */

import * as React from 'react'
import { useStore } from '@nanostores/react'
import { useQueryClient } from 'react-query'
import { AxiosError } from 'axios'
import * as stores from '#client/stores'
import { $emailComposeTo } from '#client/stores/lotEmail'
import { Block, Button, GhostButton, ResizibleGhostInput } from '#client/components/ui'
import dayjs from '#client/utils/dayjs'
import { cn } from '#client/utils'
import { useLotEmail, useSendLotEmail, useMarkLotEmailRead } from '#client/queries'
import { sync } from '../sync'
import {
  ParsedEmailCommand,
  emailSignature,
  formatPersonName,
} from '#client/utils/lotEmail'
import type { LotEmailPerson, PublicLotEmail } from '#shared/types'

const MONO: React.CSSProperties = {
  fontFamily: 'Arial, Helvetica, sans-serif',
  fontSize: '14px',
  lineHeight: '1.6',
}

const errorText = (err: AxiosError | null | undefined): string => {
  const data = (err?.response?.data || {}) as { error?: string }
  if (data.error) return data.error.toUpperCase()
  return 'DELIVERY FAILED — TRY AGAIN'
}

// ----------------------------------------------------------------------------
// LOG — compose block
// ----------------------------------------------------------------------------

type ComposeState =
  | { kind: 'idle' }
  | { kind: 'sending' }
  | { kind: 'sent'; to: LotEmailPerson; at: string; signature: string }
  | { kind: 'ambiguous'; candidates: LotEmailPerson[] }
  | { kind: 'error'; message: string }

export const EmailComposeBlock: React.FC<{ draft: ParsedEmailCommand }> = ({ draft }) => {
  const queryClient = useQueryClient()
  const [state, setState] = React.useState<ComposeState>({ kind: 'idle' })
  const signature = emailSignature(draft)
  const { mutate: send } = useSendLotEmail()

  // If the draft changes after an error / ambiguity, return to idle
  React.useEffect(() => {
    setState((s) => (s.kind === 'error' || s.kind === 'ambiguous' ? { kind: 'idle' } : s))
  }, [signature])

  const alreadySent = state.kind === 'sent' && state.signature === signature

  const doSend = React.useCallback(
    (toUserId?: string) => {
      if (!draft.body.trim() || state.kind === 'sending') return
      setState({ kind: 'sending' })
      send(
        {
          to: toUserId ? undefined : draft.to,
          toUserId,
          subject: draft.subject,
          body: draft.body,
          channel: 'log',
        },
        {
          onSuccess: (email) => {
            setState({ kind: 'sent', to: email.to, at: email.createdAt, signature })
            queryClient.invalidateQueries(['/api/email'])
          },
          onError: (err) => {
            const data = (err?.response?.data || {}) as { candidates?: LotEmailPerson[] }
            if (err?.response?.status === 409 && data.candidates?.length) {
              setState({ kind: 'ambiguous', candidates: data.candidates })
            } else {
              setState({ kind: 'error', message: errorText(err) })
            }
          },
        }
      )
    },
    [draft, signature, state.kind]
  )

  const lines: Array<[string, string]> = [
    ['TO', state.kind === 'sent' && alreadySent ? formatPersonName(state.to) : draft.to],
  ]
  if (draft.subject) lines.push(['SUBJECT', draft.subject])
  lines.push(['BODY', draft.body ? `${draft.body.length} CHARS` : 'EMPTY — WRITE BELOW THE COMMAND'])
  lines.push([
    'STATUS',
    state.kind === 'sending'
      ? 'TRANSMITTING…'
      : alreadySent
        ? `DELIVERED ${dayjs((state as any).at).format('HH:mm')} → SYNC`
        : state.kind === 'error'
          ? state.message
          : state.kind === 'ambiguous'
            ? 'SEVERAL OPERATORS — CHOOSE ONE'
            : 'READY',
  ])

  return (
    <div className="mt-8">
      <Block label="EMAIL:" blockView>
        <div className="opacity-80" style={MONO}>
          {lines.map(([k, v]) => (
            <div key={k} style={{ display: 'flex', gap: '1.5rem' }}>
              <span style={{ minWidth: '80px', opacity: 0.5 }}>{k}</span>
              <span style={{ wordBreak: 'break-word' }}>{v}</span>
            </div>
          ))}
          <div className="flex flex-wrap items-center gap-8 mt-8">
            {state.kind === 'ambiguous'
              ? state.candidates.map((c) => (
                  <Button key={c.id} type="button" kind="secondary" size="small" onClick={() => doSend(c.id)}>
                    {formatPersonName(c)}
                  </Button>
                ))
              : !alreadySent && (
                  <Button
                    type="button"
                    kind="secondary"
                    size="small"
                    disabled={!draft.body.trim() || state.kind === 'sending'}
                    onClick={() => doSend()}
                  >
                    Send
                  </Button>
                )}
          </div>
        </div>
      </Block>
    </div>
  )
}

// ----------------------------------------------------------------------------
// SYNC — mail panel
// ----------------------------------------------------------------------------

export const LotMail: React.FC = () => {
  const me = useStore(stores.me)
  const isTimeFormat12h = useStore(stores.isTimeFormat12h)
  const composeTo = useStore($emailComposeTo)
  const queryClient = useQueryClient()
  const { data } = useLotEmail()
  const { mutate: markRead } = useMarkLotEmailRead({
    onSuccess: () => queryClient.invalidateQueries(['/api/email']),
  })
  const { mutate: send, isLoading: isSending } = useSendLotEmail()

  const [view, setView] = React.useState<'inbox' | 'sent'>('inbox')
  const [openId, setOpenId] = React.useState<string | null>(null)
  const [reply, setReply] = React.useState('')
  const [status, setStatus] = React.useState<string | null>(null)

  // Live delivery
  React.useEffect(() => {
    const a = sync.listen('lot_email', () => queryClient.invalidateQueries(['/api/email']))
    const b = sync.listen('lot_email_read', () => queryClient.invalidateQueries(['/api/email']))
    return () => {
      a.dispose()
      b.dispose()
    }
  }, [])

  const list = (view === 'inbox' ? data?.inbox : data?.sent) || []
  const unread = data?.unread || 0
  const hasAny = (data?.inbox?.length || 0) + (data?.sent?.length || 0) > 0

  const onOpen = (m: PublicLotEmail) => {
    setOpenId(openId === m.id ? null : m.id)
    if (m.direction === 'in' && !m.readAt) markRead({ id: m.id })
  }

  const onReply = (m: PublicLotEmail) => {
    const other = m.direction === 'in' ? m.from : m.to
    $emailComposeTo.set({
      ...other,
      channel: m.channel === 'cohort' ? 'cohort' : 'sync',
      subject: m.subject ? (m.subject.startsWith('Re:') ? m.subject : `Re: ${m.subject}`) : null,
    })
  }

  const onSend = (ev?: React.FormEvent) => {
    ev?.preventDefault()
    if (!composeTo || !reply.trim()) return
    send(
      {
        toUserId: composeTo.id,
        subject: composeTo.subject || null,
        body: reply,
        channel: composeTo.channel,
      },
      {
        onSuccess: (email) => {
          setReply('')
          setStatus(`DELIVERED → ${formatPersonName(email.to).toUpperCase()}`)
          $emailComposeTo.set(null)
          setView('sent')
          queryClient.invalidateQueries(['/api/email'])
        },
        onError: (err) => setStatus(errorText(err)),
      }
    )
  }

  // Nothing to show and nothing to write — stay silent, Sync stays clean.
  if (!me || (!hasAny && !composeTo)) {
    return (
      <div className="text-acc/40 mb-40 select-none">
        Email: write <span className="text-acc/80">/email to Name.</span> in Log.
      </div>
    )
  }

  const timeFormat = isTimeFormat12h ? 'hh:mm A' : 'HH:mm'

  return (
    <div className="mb-80">
      <div className="flex items-center gap-x-16 mb-16 select-none">
        <span>Email</span>
        <GhostButton type="button" onClick={() => setView('inbox')}>
          <span className={cn(view === 'inbox' ? 'text-acc' : 'text-acc/40')}>
            Inbox{unread ? ` ${unread}` : ''}
          </span>
        </GhostButton>
        <GhostButton type="button" onClick={() => setView('sent')}>
          <span className={cn(view === 'sent' ? 'text-acc' : 'text-acc/40')}>Sent</span>
        </GhostButton>
        {status && <span className="text-acc/40">{status}</span>}
      </div>

      {composeTo && (
        <form onSubmit={onSend} className="flex items-start gap-x-8 mb-16">
          <span className="whitespace-nowrap text-acc/40">
            To {formatPersonName(composeTo)}
            {composeTo.channel === 'cohort' ? ' · Cohort' : ''}
          </span>
          <ResizibleGhostInput
            direction="vh"
            value={reply}
            onChange={setReply}
            onKeyDown={(ev: React.KeyboardEvent<HTMLTextAreaElement>) => {
              if (ev.key === 'Enter' && (ev.metaKey || ev.ctrlKey)) {
                ev.preventDefault()
                onSend()
              }
            }}
            placeholder={composeTo.subject || 'Write an email...'}
            containerClassName="flex-grow leading-normal"
            className="leading-normal"
          />
          <Button type="submit" kind="secondary" size="small" disabled={!reply.trim() || isSending}>
            Send
          </Button>
          <GhostButton type="button" onClick={() => $emailComposeTo.set(null)}>
            <span className="text-acc/40">Cancel</span>
          </GhostButton>
        </form>
      )}

      {list.length === 0 && (
        <div className="text-acc/40">{view === 'inbox' ? 'No email yet.' : 'Nothing sent yet.'}</div>
      )}

      {list.slice(0, 20).map((m) => {
        const other = m.direction === 'in' ? m.from : m.to
        const isUnread = m.direction === 'in' && !m.readAt
        const isOpen = openId === m.id
        return (
          <div
            key={m.id}
            className="group cursor-pointer grid-fill-hover -mx-4 px-4 py-2 rounded"
            onClick={() => onOpen(m)}
          >
            <div className="flex items-start gap-x-8">
              <span className={cn('whitespace-nowrap', !isUnread && 'text-acc/60')}>
                {isUnread ? '● ' : ''}
                {m.direction === 'out' ? '→ ' : ''}
                {formatPersonName(other)}
              </span>
              <span
                className={cn('flex-1', isOpen ? 'whitespace-breakspaces' : 'truncate', !isUnread && 'text-acc/60')}
                style={{ wordBreak: 'break-word' }}
              >
                {m.subject ? `${m.subject} — ` : ''}
                {isOpen ? m.body : m.body.split('\n')[0]}
              </span>
              {m.channel === 'cohort' && <span className="text-acc/40 whitespace-nowrap">Cohort</span>}
              <span className="text-acc/40 whitespace-nowrap">
                {dayjs(m.createdAt).format(timeFormat)}
                {dayjs().diff(dayjs(m.createdAt), 'day') >= 1 && `, ${dayjs(m.createdAt).fromNow()}`}
              </span>
            </div>
            {isOpen && (
              <div className="mt-4">
                <GhostButton
                  type="button"
                  onClick={(ev: React.MouseEvent) => {
                    ev.stopPropagation()
                    onReply(m)
                  }}
                >
                  <span className="text-acc/60">{m.direction === 'in' ? 'Reply' : 'Write again'}</span>
                </GhostButton>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
