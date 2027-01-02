/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

import * as React from 'react'
import { useStore } from '@nanostores/react'
import * as stores from '#client/stores'
import { Block } from '#client/components/ui'
import { useBreathe } from '#client/utils/breathe'

/**
 * Mirror / Sound / Radio / Breathe.
 *
 * Kept out of System on purpose: Breathe updates 10x per second and the radio
 * countdown once per second. Subscribing in System re-rendered every widget on
 * the tab at that rate; here each tick re-renders one line.
 */
export function SystemControls() {
  const isMirrorOn = useStore(stores.isMirrorOn)
  return (
    <div>
      <Block
        label="Mirror:"
        onClick={() => stores.isMirrorOn.set(!isMirrorOn)}
      >
        {isMirrorOn ? 'On' : 'Off'}
      </Block>
      <SoundRadioControl />
      <BreatheControl />
    </div>
  )
}

function SoundRadioControl() {
  const isSoundOn = useStore(stores.isSoundOn)
  const soundDescription = useStore(stores.soundDescription)
  const isRadioOn = useStore(stores.isRadioOn)
  const radioTrackName = useStore(stores.radioTrackName)
  // Radio keeps playing across tabs, so reopen on the control that is active
  const [showRadio, setShowRadio] = React.useState(isRadioOn)
  const lastToggle = React.useRef(0)

  const mode = showRadio ? stores.isRadioOn : stores.isSoundOn
  const isOn = showRadio ? isRadioOn : isSoundOn
  const detail = showRadio ? radioTrackName : soundDescription

  return (
    <Block
      label={showRadio ? 'Radio:' : 'Sound:'}
      onLabelClick={() => {
        mode.set(false) // turn off the mode being switched away from
        setShowRadio(!showRadio)
      }}
      onChildrenClick={() => {
        // Ignore double taps: audio start/stop needs a moment to settle
        const now = Date.now()
        if (now - lastToggle.current < 300) return
        lastToggle.current = now
        mode.set(!isOn)
      }}
    >
      {isOn ? (detail ? `On (${detail})` : 'On') : 'Off'}
    </Block>
  )
}

function BreatheControl() {
  const [isOn, setIsOn] = React.useState(false)
  const breathe = useBreathe(isOn)
  return (
    <Block label="Breathe:" onClick={() => setIsOn(!isOn)}>
      {isOn ? breathe.display : 'Off'}
    </Block>
  )
}
