/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * LOT® Email composer — rendered under a Log entry that contains
 * `/email to <Name>.`. Resolves the recipient, previews the letter
 * and sends only on an explicit [Send] — never while typing.
 * Once sent, the Log keeps a `✉ Sent to …` receipt line, which also
 * locks the composer so the same letter cannot be sent twice.
 */

import * as React from 'react'
import { Block, Button } from '#client/components/ui'
import { useDebounce } from '#client/utils/hooks'
import dayjs from '#client/utils/dayjs'
import { useStore } from '@nanostores/react'
import * as stores from '#client/stores'
import {
  parseEmailCommand,
  sameRecipient,
  formatEmailSource,
} from '#client/utils/lotEmail'
import { resolveEmailRecipient, useSendLotEmail } from '#client/queries'

type Recipient = { id: string; firstName: string; lastName: string }

const RECEIPT_PREFIX = '✉ Sent to'
const MONO: React.CSSProperties = {
  fontFamily: 'Arial, Helvetica, sans-serif',
  fontSize: '14px',
  lineHeight: '1.6',
  whiteSpace: 'pre-wrap',
}

const displayName = (r: Recipient) =>
  [r.firstName, r.lastName ? r.lastName.charAt(0) + '.' : ''].filter(Boolean).join(' ')

export const LogEmailComposer: React.FC<{
  text: string
  onSent: (receipt: string) => void
}> = ({ text, onSent }) => {
  const command = React.useMemo(() => parseEmailCommand(text), [text])
  const alreadySent = text.includes(RECEIPT_PREFIX)
  const debouncedTo = useDebounce(command?.to || '', 500)
  // Cohort Connect context — applies only while the command names that member
  const context = useStore(stores.emailContext)
  const source =
    command && context && sameRecipient(command.to, context.to) ? context.source : null

  const [matches, setMatches] = React.useState<Recipient[] | null>(null)
  const [picked, setPicked] = React.useState<Recipient | null>(null)
  const [status, setStatus] = React.useState<'idle' | 'resolving' | 'sending' | 'error'>('idle')
  const [error, setError] = React.useState<string | null>(null)

  React.useEffect(() => {
    if (!debouncedTo || alreadySent) return
    let cancelled = false
    setStatus('resolving')
    setPicked(null)
    resolveEmailRecipient(debouncedTo)
      .then((list) => {
        if (cancelled) return
        setMatches(list)
        setPicked(list.length === 1 ? list[0] : null)
        setStatus('idle')
      })
      .catch(() => {
        if (cancelled) return
        setMatches([])
        setStatus('error')
        setError('RESOLVE OFFLINE')
      })
    return () => {
      cancelled = true
    }
  }, [debouncedTo, alreadySent])

  const { mutate: sendEmail } = useSendLotEmail({
    onSuccess: () => {
      if (!picked) return
      setStatus('idle')
      if (source) stores.emailContext.set(null)
      onSent(`${RECEIPT_PREFIX} ${displayName(picked)} · ${dayjs().format('HH:mm')}`)
    },
    onError: (err) => {
      setStatus('error')
      const code = err.response?.status
      setError(code === 429 ? 'HOURLY LIMIT REACHED' : 'DELIVERY FAILED')
    },
  })

  if (!command || alreadySent) return null

  const body = command.body
  const canSend = !!picked && !!body && status !== 'sending'

  const onSend = () => {
    if (!canSend || !picked) return
    setStatus('sending')
    setError(null)
    sendEmail(source ? { receiverId: picked.id, body, source } : { receiverId: picked.id, body })
  }

  return (
    <div className="mt-8">
      <Block label="EMAIL:" blockView>
        <div className="opacity-60" style={MONO}>
          <div>
            {'TO              '}
            {picked
              ? `${picked.firstName} ${picked.lastName}`.trim().toUpperCase()
              : status === 'resolving' || debouncedTo !== command.to
                ? 'RESOLVING...'
                : matches && matches.length > 1
                  ? 'SELECT RECIPIENT'
                  : `NO MEMBER "${command.to.toUpperCase()}"`}
          </div>
          <div>{'BODY            '}{body ? `${body.length} CHARS` : 'WRITE BELOW THE COMMAND'}</div>
          <div>{'CHANNEL         LOT® SYNC'}</div>
          {source && <div>{'CONTEXT         '}{(formatEmailSource(source) || '').toUpperCase()}</div>}
          {error && <div>{'STATUS          '}{error}</div>}
        </div>

        {!picked && matches && matches.length > 1 && (
          <div className="flex flex-wrap gap-8 mt-8">
            {matches.map((m) => (
              <Button key={m.id} size="small" kind="secondary" onClick={() => setPicked(m)}>
                {displayName(m)}
              </Button>
            ))}
          </div>
        )}

        <div className="mt-8">
          <Button size="small" kind="secondary" disabled={!canSend} onClick={onSend}>
            {status === 'sending' ? 'Sending...' : 'Send'}
          </Button>
        </div>
      </Block>
    </div>
  )
}
