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
import { useMailRecipients, useSendDirectMessage } from '#client/queries'
import { useDebounce } from '#client/utils/hooks'
import type { MailDraft as Draft } from '#client/utils/mail'
import { MAX_DIRECT_MESSAGE_LENGTH, isBlankMessage } from '#shared/constants'

/**
 * Shown under a log that contains "/email to <name>".
 * Nothing leaves the log until Send is pressed — logs autosave, mail must not.
 */
export const MailDraft: React.FC<{
  draft: Draft
  onSent: (draft: Draft, name: string) => void
}> = ({ draft, onSent }) => {
  const queryClient = useQueryClient()
  const name = useDebounce(draft.to, 400)
  // While the name is still being typed the looked-up members are stale
  const isSettled = name === draft.to
  const { data: recipients, isError } = useMailRecipients(name)
  const { mutate: send, isLoading: isSending, error } = useSendDirectMessage({
    onSuccess: () => queryClient.invalidateQueries(['/api/direct-messages']),
  })

  const isTooLong = draft.body.length > MAX_DIRECT_MESSAGE_LENGTH
  const canSend = !isSending && !isTooLong && !isBlankMessage(draft.body)

  return (
    <Block label="MAIL:" blockView>
      {!isSettled || (!recipients && !isError) ? (
        <div className="opacity-40">...</div>
      ) : isError ? (
        <div className="opacity-40">Mail is unavailable.</div>
      ) : !recipients?.length ? (
        <div className="opacity-40">No member named {draft.to}.</div>
      ) : (
        recipients.map((x) => (
          <div key={x.id} className="flex items-center gap-x-8 mb-4">
            <span>To {x.name}</span>
            <Button
              kind="secondary"
              size="small"
              disabled={!canSend}
              onClick={() =>
                send(
                  { receiverId: x.id, message: draft.body },
                  { onSuccess: () => onSent(draft, x.name) }
                )
              }
            >
              {isSending ? 'Sending' : 'Send'}
            </Button>
          </div>
        ))
      )}
      {isTooLong && (
        <div className="opacity-40">
          {draft.body.length} / {MAX_DIRECT_MESSAGE_LENGTH} characters.
        </div>
      )}
      {!!error && <div className="opacity-40">Not sent. Try again.</div>}
    </Block>
  )
}
