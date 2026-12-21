/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * LOT® Email composer — appears inside a Log entry when the entry
 * contains "/email to <Name>". The rest of the entry is the message.
 * Sending replaces the command line with a "✉ Sent to …" marker so a
 * log can never send the same email twice.
 */

import * as React from 'react'
import { useStore } from '@nanostores/react'
import { useQueryClient } from 'react-query'
import * as stores from '#client/stores'
import { Block, Button, GhostButton } from '#client/components/ui'
import { findLotEmailRecipients, useSendLotEmail } from '#client/queries'
import { parseEmailCommand, sentMarker } from '#client/utils/lotEmail'
import { useDebounce } from '#client/utils/hooks'
import dayjs from '#client/utils/dayjs'

type Person = { id: string; firstName: string | null; lastName: string | null }

const fullName = (p: Person) => [p.firstName, p.lastName].filter(Boolean).join(' ') || 'Unknown'

export const LotEmailComposer: React.FC<{
  text: string
  onSent: (nextText: string) => void
}> = ({ text, onSent }) => {
  const isTimeFormat12h = useStore(stores.isTimeFormat12h)
  const queryClient = useQueryClient()
  const command = React.useMemo(() => parseEmailCommand(text), [text])
  const debouncedTo = useDebounce(command?.to || '', 400)

  const [recipients, setRecipients] = React.useState<Person[] | null>(null)
  const [selected, setSelected] = React.useState<Person | null>(null)
  const [error, setError] = React.useState<string | null>(null)

  React.useEffect(() => {
    setSelected(null)
    setError(null)
    if (!debouncedTo) {
      setRecipients(null)
      return
    }
    let cancelled = false
    setRecipients(null)
    findLotEmailRecipients(debouncedTo)
      .then((list) => {
        if (cancelled) return
        setRecipients(list)
        if (list.length === 1) setSelected(list[0])
      })
      .catch((err) => {
        if (cancelled) return
        setRecipients([])
        setError(err?.response?.status === 403 ? 'LOT EMAIL REQUIRES LOT COMMUNITY ACCESS' : 'LOOKUP FAILED')
      })
    return () => {
      cancelled = true
    }
  }, [debouncedTo])

  const { mutate: send, isLoading: isSending } = useSendLotEmail({
    onSuccess: (email) => {
      queryClient.invalidateQueries(['/api/emails'])
      const time = dayjs(email.createdAt).format(isTimeFormat12h ? 'h:mm A' : 'HH:mm')
      const marker = sentMarker(fullName(email.to), time)
      if (command) onSent(text.replace(command.line, marker))
    },
    onError: (err) => {
      const status = err?.response?.status
      setError(
        status === 429 ? 'HOURLY LIMIT REACHED' :
        status === 404 ? 'RECIPIENT NOT IN LOT COMMUNITY' :
        'SEND FAILED — TRY AGAIN'
      )
    },
  })

  if (!command) return null

  const onSend = () => {
    if (!selected || !command.body || isSending) return
    setError(null)
    send({ receiverId: selected.id, body: command.body, source: 'log' })
  }

  const isSearching = !!command.to && (debouncedTo !== command.to || recipients === null) && !error

  return (
    <div className="mt-8">
      <Block label="EMAIL:" blockView>
        <div style={{ fontFamily: 'Arial, Helvetica, sans-serif', fontSize: '14px', lineHeight: '1.6' }}>
          <div className="flex gap-x-16">
            <span className="opacity-40 min-w-[40px]">TO</span>
            {isSearching && <span className="opacity-40 tracking-widest">...</span>}
            {!isSearching && selected && <span>{fullName(selected)}</span>}
            {!isSearching && !selected && recipients && recipients.length > 1 && (
              <span className="flex flex-wrap gap-x-16">
                {recipients.map((r) => (
                  <GhostButton key={r.id} onClick={() => setSelected(r)}>
                    {fullName(r)}
                  </GhostButton>
                ))}
              </span>
            )}
            {!isSearching && !error && recipients && recipients.length === 0 && (
              <span className="opacity-40">NO COMMUNITY MEMBER NAMED {command.to.toUpperCase()}</span>
            )}
          </div>
          <div className="flex gap-x-16">
            <span className="opacity-40 min-w-[40px]">MSG</span>
            <span className="opacity-60">
              {command.body
                ? `${command.body.length} chars`
                : 'Write your message on the next line.'}
            </span>
          </div>
          {error && <div className="opacity-60 mt-4">{error}</div>}
          <div className="mt-8 flex items-center gap-x-16">
            <Button
              kind="secondary"
              size="small"
              disabled={!selected || !command.body || isSending}
              onClick={onSend}
            >
              {isSending ? 'Sending…' : 'Send'}
            </Button>
            <span className="opacity-40 text-[11px] tracking-[0.08em]">DELIVERS TO SYNC</span>
          </div>
        </div>
      </Block>
    </div>
  )
}
