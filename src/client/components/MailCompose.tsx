/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

import * as React from 'react'
import { useQueryClient } from 'react-query'
import { Block, Button } from '#client/components/ui'
import { useSendMail, useMail, MailSent } from '#client/queries'
import { goTo } from '#client/stores'
import { cn } from '#client/utils'
import { sync } from '../sync'
import { parseMailCommand } from '#shared/utils/mail'
import dayjs from '#client/utils/dayjs'
import { Log } from '#shared/types'

/**
 * LOT® Mail — Log composer.
 *
 * Appears under the Log editor when the entry starts with
 *   /email to Hitomi
 * The rest of the entry is the letter. Nothing leaves until Send is
 * pressed (autosave never mails). Once sent, the Log entry is stamped
 * server-side (metadata.mail) and the block reads SENT.
 */
export const MailCompose: React.FC<{ log: Log; text: string }> = ({ log, text }) => {
  const queryClient = useQueryClient()
  const cmd = React.useMemo(() => parseMailCommand(text), [text])
  const [sent, setSent] = React.useState<MailSent | null>(
    (log.metadata?.mail as MailSent | undefined) ?? null
  )
  const [error, setError] = React.useState<string | null>(null)

  React.useEffect(() => {
    if (log.metadata?.mail) setSent(log.metadata.mail as MailSent)
  }, [log.metadata?.mail])

  const { mutate: sendMail, isLoading } = useSendMail({
    onSuccess: (data) => {
      setSent(data)
      setError(null)
      queryClient.invalidateQueries(['/api/mail'])
    },
    onError: (err) => {
      const d = (err.response?.data || {}) as { error?: string; candidates?: string[] }
      setError(
        d.candidates?.length
          ? `${d.error || 'Ambiguous.'} ${d.candidates.join(' · ')}`
          : d.error || 'Mail offline.'
      )
    },
  })

  if (!cmd && !sent) return null

  const words = cmd?.body ? cmd.body.split(/\s+/).filter(Boolean).length : 0

  const onSend = () => {
    if (!cmd || !cmd.body || isLoading) return
    setError(null)
    sendMail({ to: cmd.to, message: cmd.body, logId: log.id })
  }

  return (
    <div className="mt-8">
      <Block label="MAIL:" blockView>
        {sent ? (
          <div className="flex items-baseline justify-between gap-x-8">
            <span>Sent to {sent.to}</span>
            <span className="opacity-40 tabular-nums whitespace-nowrap">
              {dayjs(sent.sentAt).format('HH:mm, D MMM')}
            </span>
          </div>
        ) : cmd ? (
          <div className="flex flex-col gap-y-8">
            <div className="flex items-baseline justify-between gap-x-8">
              <span>To {cmd.to}</span>
              <span className="opacity-40 tabular-nums whitespace-nowrap">
                {words} {words === 1 ? 'word' : 'words'}
              </span>
            </div>
            {error && <div className="opacity-60">{error}</div>}
            <div className="flex items-center gap-x-8">
              <Button
                kind="secondary"
                size="small"
                disabled={!cmd.body || isLoading}
                onClick={onSend}
              >
                {isLoading ? 'Sending...' : 'Send'}
              </Button>
              {!cmd.body && (
                <span className="opacity-40">Write the letter below the first line.</span>
              )}
            </div>
          </div>
        ) : null}
      </Block>
    </div>
  )
}

/**
 * LOT® Mail — Sync inbox.
 *
 * Latest letters in (←) and out (→). Click a name to open the thread
 * (/dm/:userId). Live via the direct_message SSE event.
 */
export const MailInbox: React.FC<{ limit?: number }> = ({ limit = 7 }) => {
  const queryClient = useQueryClient()
  const { data } = useMail()

  React.useEffect(() => {
    const { dispose } = sync.listen('direct_message', () => {
      queryClient.invalidateQueries(['/api/mail'])
    })
    return dispose
  }, [])

  const letters = (data?.letters || []).slice(0, limit)

  return (
    <div className="mb-40">
      <div className="flex items-baseline justify-between mb-8">
        <span className="opacity-40">Mail:</span>
        <span className="opacity-20">/email to [name] in Log</span>
      </div>
      {letters.length === 0 ? (
        <div className="text-acc/40">No letters yet.</div>
      ) : (
        letters.map((x) => (
          <div
            key={x.id}
            className="group flex items-start gap-x-8 cursor-pointer grid-fill-hover -mx-4 px-4 py-2 rounded"
            onClick={() => goTo('dm', { userId: x.userId })}
          >
            <span className="opacity-40 select-none w-[1ch]">{x.isMine ? '→' : '←'}</span>
            <span className="whitespace-nowrap">{x.name}</span>
            <span
              className={cn('flex-1 truncate', x.isMine && 'text-acc/40')}
              title={x.message}
            >
              {x.message.split('\n')[0]}
            </span>
            <span className="text-acc/40 whitespace-nowrap tabular-nums">
              {dayjs(x.createdAt).fromNow()}
            </span>
          </div>
        ))
      )}
    </div>
  )
}
