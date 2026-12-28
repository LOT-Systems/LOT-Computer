// Host test: the buzz never drives the motor above its maximum (Session 13).
#include <cstdio>
#include "haptic.h"
static int bad = 0, n = 0;
static void ok(bool c, const char* what) { n++; if (!c) { bad++; std::printf("FAIL %s\n", what); } }
int main() {
  using namespace haptic;
  const uint32_t v = outputMv(duty(DRIVE_MV));
  ok(v >= 1690 && v <= 1700, "normal buzz is 1.70 V");
  ok(outputMv(1u << PWM_BITS) == FULL_MV, "100 % duty is 2.2 V, the Rev A wiring");
  ok(outputMv(1u << PWM_BITS) > MOTOR_MAX_MV, "and that is above the motor maximum");
  bool clamp = true, close = true;
  for (uint32_t mv = 0; mv <= 5000; mv++) {
    const uint32_t out = outputMv(duty(mv)), want = mv > MOTOR_MAX_MV ? MOTOR_MAX_MV : mv;
    clamp &= out <= want; close &= want - out <= 6;
  }
  ok(clamp, "no request gives more than asked or more than the motor maximum");
  ok(close, "error stays within 6 mV");
  ok(outputMv(BRAKE) == 0 && 2 * BRAKE < (1 << PWM_BITS), "brake value is below 50 % duty");
  ok(ON_MS >= 50, "pulse is longer than the motor rise time");
  std::printf("%d of %d haptic checks pass, buzz = %u mV at duty %u/%u\n", n - bad, n, (unsigned)v, duty(DRIVE_MV), 1u << PWM_BITS);
  return bad != 0;
}
