# lot-device-sim

A LOT-01 device simulator and mock LOT Device API. It uses only the Python 3 standard library.
Protocol: [docs/hardware/07-LOT-API-CONNECTOR.md](../../docs/hardware/07-LOT-API-CONNECTOR.md).

```
python3 lot_device_sim.py selftest      # end-to-end contract test
python3 lot_device_sim.py serve         # mock server :8787
python3 lot_device_sim.py device        # interactive device (Enter = Copy)
```
