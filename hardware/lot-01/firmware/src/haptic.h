// LOT-01 pager buzz: DRV2603 drive level for the 8 mm LRA (Session 13). Header-only, host-tested.
//
// In LRA mode the DRV2603 gives 2.2 V RMS at 100 % PWM duty. The motor (Vybronics VG0832012) is rated 1.8 V RMS and must
// not see more than 1.85 V. Rev A had PWM tied to 3V3, which is 100 % duty: 19 % above that maximum on every buzz.
// Between 50 and 100 % duty the output rises in a straight line from 0 to full; below 50 % the driver brakes the motor.
#pragma once
#include <stdint.h>

namespace haptic {

constexpr uint16_t FULL_MV      = 2200;    // DRV2603 LRA mode, 100 % duty (TI, typical)
constexpr uint16_t MOTOR_MAX_MV = 1850;    // VG0832012 operating maximum
constexpr uint16_t DRIVE_MV     = 1700;    // what we ask for: 8 % below the maximum, 6 % below rated
constexpr uint32_t PWM_HZ       = 20000;   // DRV2603 accepts 10 to 250 kHz
constexpr uint8_t  PWM_BITS     = 10;
constexpr uint16_t BRAKE        = 0;       // 0 % duty: active stop, so the pulse ends cleanly
constexpr uint8_t  START_MS     = 2;       // driver start-up time 1.3 ms
constexpr uint16_t ON_MS        = 100;     // the motor needs up to 50 ms to reach full strength; 60 ms (0.1.4) was a weak tick
constexpr uint8_t  BRAKE_MS     = 40;
constexpr uint8_t  GAP_MS       = 80;

// PWM compare value for a wanted output voltage. Rounded down and clamped, so it never asks for more than the motor allows.
constexpr uint16_t duty(uint32_t mv) {
  return (uint16_t)((((uint32_t)1 << PWM_BITS) * (FULL_MV + (mv > MOTOR_MAX_MV ? MOTOR_MAX_MV : mv))) / (2u * FULL_MV));
}

// The voltage a compare value gives (0 while braking).
constexpr uint32_t outputMv(uint16_t d) {
  return 2u * d <= (1u << PWM_BITS) ? 0 : (uint32_t)FULL_MV * (2u * d - (1u << PWM_BITS)) / (1u << PWM_BITS);
}

static_assert(outputMv(duty(DRIVE_MV)) <= DRIVE_MV, "duty() must round down");
static_assert(PWM_HZ >= 10000 && PWM_HZ <= 250000, "outside the DRV2603 PWM input range");

}  // namespace haptic
