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
import { useSendMail, MailUser } from '#client/queries'
import { useDebounce } from '#client/utils/hooks'
import dayjs from '#client/utils/dayjs'
import { parseEmailCommand, stampEmailSent } from '#client/utils/lotMail'
import { recordSignal } from '#client/stores/intentionEngine'

const nameOf = (u: MailUser) => `${u.firstName || ''} ${u.lastName || ''}`.trim() || 'Member'
const ROW: React.CSSProperties = { display: 'flex', gap: '1.5rem', padding: '3px 0', fontSize: '14px', lineHeight: '1.5' }
const KEY: React.CSSProperties = { minWidth: '100px', opacity: 0.4, letterSpacing: '0.08em', fontSize: '11px', paddingTop: '3px' }

/**
 * LOT® Mail composer — appears under a Log entry as soon as the entry
 * contains "/email to <name>". Resolves the recipient against the LOT
 * community, previews the body, sends on click, then stamps the command
 * line ("✉ to Hitomi · sent 04:07") so the log can never send twice.
 */
export const LogMailComposer: React.FC<{
  value: string
  onStamp: (nextText: string) => void
}> = ({ value, onStamp }) => {
  const isTimeFormat12h = useStore(stores.isTimeFormat12h)
  const queryClient = useQueryClient()
  const cmd = React.useMemo(() => parseEmailCommand(value), [value])
  const debouncedTo = useDebounce(cmd?.to || '', 400)
  const [recipients, setRecipients] = React.useState<MailUser[] | null>(null)
  const [chosen, setChosen] = React.useState<MailUser | null>(null)
  const [status, setStatus] = React.useState<string | null>(null)

  React.useEffect(() => {
    setChosen(null)
    setStatus(null)
    if (!debouncedTo) { setRecipients(null); return }
    let cancelled = false
    fetch(`/api/mail/resolve?q=${encodeURIComponent(debouncedTo)}`, { credentials: 'include' })
      .then((r) => (r.ok ? r.json() : { recipients: [] }))
      .then((d) => { if (!cancelled) setRecipients(d.recipients || []) })
      .catch(() => { if (!cancelled) setRecipients([]) })
    return () => { cancelled = true }
  }, [debouncedTo])

  const target = chosen || (recipients && recipients.length === 1 ? recipients[0] : null)

  const { mutate: sendMail, isLoading } = useSendMail({
    onSuccess: (data) => {
      const time = dayjs(data.createdAt).format(isTimeFormat12h ? 'h:mm A' : 'HH:mm')
      recordSignal('cohort', 'lot_mail_sent', { source: 'log', hour: new Date().getHours() })
      queryClient.invalidateQueries(['/api/mail'])
      if (cmd) onStamp(stampEmailSent(value, cmd, data.to.firstName || nameOf(data.to), time))
    },
    onError: (err: any) => {
      setStatus(String(err?.response?.data?.error || 'MAIL OFFLINE').toUpperCase())
    },
  })

  if (!cmd) return null

  const onSend = () => {
    if (!target || !cmd.body || isLoading) return
    setStatus(null)
    sendMail({ to: target.id, message: cmd.body, source: 'log' })
  }

  return (
    <div className="mt-8">
      <Block label="EMAIL:" blockView>
        <div style={{ fontFamily: 'Arial, Helvetica, sans-serif' }}>
          <div style={ROW}>
            <span style={KEY}>TO</span>
            <span className="opacity-80">
              {recipients === null && <span className="opacity-40 tracking-widest">...</span>}
              {recipients && recipients.length === 0 && `NO MEMBER "${cmd.to.toUpperCase()}"`}
              {target && nameOf(target)}
              {!target && recipients && recipients.length > 1 && (
                <span className="flex flex-wrap gap-8">
                  {recipients.map((u) => (
                    <Button key={u.id} size="small" kind="secondary" onClick={() => setChosen(u)}>
                      {nameOf(u)}
                    </Button>
                  ))}
                </span>
              )}
            </span>
          </div>
          <div style={ROW}>
            <span style={KEY}>BODY</span>
            <span className="opacity-60">
              {cmd.body ? `${cmd.body.length} CHARS` : 'WRITE BELOW THE COMMAND LINE'}
            </span>
          </div>
          <div style={ROW}>
            <span style={KEY}>VIA</span>
            <span className="opacity-60">LOT® MAIL → SYNC</span>
          </div>
          <div className="flex items-center gap-x-8 mt-8">
            <Button size="small" onClick={onSend} disabled={!target || !cmd.body || isLoading}>
              {isLoading ? 'Sending…' : 'Send'}
            </Button>
            {status && <span className="opacity-40" style={{ fontSize: '11px', letterSpacing: '0.08em' }}>{status}</span>}
          </div>
        </div>
      </Block>
    </div>
  )
}
