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
import { Block, Button, GhostButton } from '#client/components/ui'
import {
  useMail,
  useMailRecipients,
  useSendDirectMessage,
} from '#client/queries'
import { useDebounce } from '#client/utils/hooks'
import dayjs from '#client/utils/dayjs'
import { MailCommand } from '#client/utils/mail'
import { MAX_MAIL_LENGTH } from '#shared/constants'
import { sync } from '../sync'

const PREVIEW_LENGTH = 140

/** Shown under a log entry that starts with "/email to Name". Sends only on click. */
export const MailComposer: React.FC<
  MailCommand & { onSent: (name: string, body: string) => void }
> = ({ name, body, onSent }) => {
  const debouncedName = useDebounce(name, 500)
  const [pickedId, setPickedId] = React.useState<string | null>(null)
  const { data, isError } = useMailRecipients(debouncedName)
  const { mutate: send, isLoading, isError: isSendError } = useSendDirectMessage()

  // Never offer a recipient that was looked up for a different name.
  const recipients = name === debouncedName ? data : undefined
  const recipient =
    recipients?.length === 1
      ? recipients[0]
      : recipients?.find((x) => x.id === pickedId)
  const isTooLong = body.length > MAX_MAIL_LENGTH

  const onSend = () => {
    if (!recipient) return
    send(
      { receiverId: recipient.id, message: body },
      { onSuccess: () => onSent(recipient.name, body) }
    )
  }

  return (
    <Block label="Mail:" blockView>
      {isError ? (
        <div>Mail is unavailable.</div>
      ) : !recipients ? (
        <div className="opacity-30">Looking for {name}...</div>
      ) : !recipients.length ? (
        <div>No member named {name}.</div>
      ) : !recipient ? (
        <div>
          <div className="mb-8">Which {name}?</div>
          <div className="flex flex-wrap gap-8">
            {recipients.map((x) => (
              <Button key={x.id} size="small" onClick={() => setPickedId(x.id)}>
                {x.name}
              </Button>
            ))}
          </div>
        </div>
      ) : (
        <div>
          <div className="mb-8">To {recipient.name}</div>
          <Button
            size="small"
            onClick={onSend}
            disabled={!body || isTooLong || isLoading}
          >
            {isLoading ? 'Sending...' : 'Send'}
          </Button>
          {!body && <div className="mt-8 opacity-30">Write your message.</div>}
          {isTooLong && (
            <div className="mt-8">
              {body.length} of {MAX_MAIL_LENGTH} characters. Shorten to send.
            </div>
          )}
          {isSendError && <div className="mt-8">Not sent. Try again.</div>}
        </div>
      )}
    </Block>
  )
}

/** Latest mail received, shown in Sync. Opens the conversation to reply. */
export const MailInbox: React.FC = () => {
  const queryClient = useQueryClient()
  const { data: mail } = useMail()

  React.useEffect(() => {
    const { dispose } = sync.listen('direct_message', () => {
      queryClient.invalidateQueries(['/api/mail'])
    })
    return dispose
  }, [queryClient])

  if (!mail?.length) return null

  return (
    <div className="mb-40">
      <Block label="Mail:" blockView>
        {mail.map((x) => (
          <div key={x.id} className="mb-8">
            <GhostButton onClick={() => stores.goTo('dm', { userId: x.senderId })}>
              {x.senderName}
            </GhostButton>
            <span className="ml-8 text-acc/40">{dayjs(x.createdAt).fromNow()}</span>
            <div
              className="whitespace-breakspaces"
              style={{ wordBreak: 'break-word' }}
            >
              {x.message.length > PREVIEW_LENGTH
                ? `${x.message.slice(0, PREVIEW_LENGTH).trimEnd()}...`
                : x.message}
            </div>
          </div>
        ))}
      </Block>
    </div>
  )
}
