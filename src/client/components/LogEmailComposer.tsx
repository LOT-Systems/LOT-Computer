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
import { Block, Button } from '#client/components/ui'
import { useSendEmail, EmailPeer } from '#client/queries'
import { parseEmailCommand, markEmailSent } from '#client/utils/emailCommand'
import dayjs from '#client/utils/dayjs'

/**
 * LOT® Email composer — appears under the Log entry whenever it holds
 *   /email to Hitomi
 * Sending is always an explicit click; nothing leaves on autosave.
 */
export const LogEmailComposer: React.FC<{
  value: string
  onSent: (updatedText: string) => void
}> = ({ value, onSent }) => {
  const isTimeFormat12h = useStore(stores.isTimeFormat12h)
  const queryClient = useQueryClient()
  const draft = React.useMemo(() => parseEmailCommand(value), [value])
  const [status, setStatus] = React.useState<string | null>(null)
  const [candidates, setCandidates] = React.useState<EmailPeer[]>([])

  const { mutate: sendEmail, isLoading } = useSendEmail({
    onSuccess: (data) => {
      const name = `${data.to.firstName} ${data.to.lastName ? data.to.lastName.charAt(0) + '.' : ''}`.trim()
      const time = dayjs(data.createdAt).format(isTimeFormat12h ? 'h:mm A' : 'HH:mm')
      setStatus(`SENT → ${name.toUpperCase()} · ${time}`)
      setCandidates([])
      queryClient.invalidateQueries(['/api/email/inbox'])
      if (draft) onSent(markEmailSent(value, draft, name, time))
    },
    onError: (err) => {
      const data: any = err.response?.data || {}
      if (err.response?.status === 409 && Array.isArray(data.candidates)) {
        setCandidates(data.candidates)
        setStatus('SEVERAL MATCHES — CHOOSE ONE')
      } else {
        setCandidates([])
        setStatus(String(data.error || 'SEND FAILED').toUpperCase())
      }
    },
  })

  // Reset stale status when the recipient changes
  const to = draft?.to || ''
  React.useEffect(() => {
    setCandidates([])
    setStatus((s) => (s && s.startsWith('SENT') ? s : null))
  }, [to])

  if (!draft) {
    return status && status.startsWith('SENT') ? (
      <div className="mt-8">
        <Block label="EMAIL:" blockView>
          <div className="opacity-60">{status}</div>
        </Block>
      </div>
    ) : null
  }

  const words = draft.body ? draft.body.split(/\s+/).filter(Boolean).length : 0
  const canSend = !!draft.to && !!draft.body && !isLoading

  return (
    <div className="mt-8">
      <Block label="EMAIL:" blockView>
        <div style={{ fontFamily: 'Arial, Helvetica, sans-serif', fontSize: '14px', lineHeight: '1.6' }}>
          <div className="flex gap-x-24">
            <span className="min-w-[80px] opacity-40">TO</span>
            <span>{draft.to || <span className="opacity-30">name…</span>}</span>
          </div>
          <div className="flex gap-x-24">
            <span className="min-w-[80px] opacity-40">BODY</span>
            <span className="opacity-60">
              {words ? `${words} ${words === 1 ? 'word' : 'words'}` : 'write below the command'}
            </span>
          </div>
          {status && <div className="mt-8 opacity-60 tracking-wide">{status}</div>}
          {candidates.length > 0 && (
            <div className="mt-8 flex flex-wrap gap-8">
              {candidates.map((c) => (
                <Button
                  key={c.id}
                  size="small"
                  kind="secondary"
                  disabled={isLoading}
                  onClick={() => sendEmail({ toUserId: c.id, message: draft.body })}
                >
                  {`${c.firstName} ${c.lastName ? c.lastName.charAt(0) + '.' : ''}${c.city ? ' · ' + c.city : ''}`}
                </Button>
              ))}
            </div>
          )}
          <div className="mt-8">
            <Button
              size="small"
              kind="secondary"
              disabled={!canSend}
              onClick={() => {
                setStatus('SENDING…')
                sendEmail({ to: draft.to, message: draft.body })
              }}
            >
              Send
            </Button>
          </div>
        </div>
      </Block>
    </div>
  )
}
