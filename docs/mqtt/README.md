# MQTT device protocol

The backend subscribes to MQTT over the configured `MQTT_BROKER_URL`. Use TLS (`mqtts://`) and broker ACLs in production. Topic identifiers are MongoDB ObjectIds:

`restaurant/{restaurantId}/table/{tableId}/{channel}`

Supported device-to-backend channels:

| Channel | Required JSON fields | Effect |
|---|---|---|
| `occupancy` | `occupied` boolean; optional `confidence` 0–1, `sensorType`, `timestamp` | Updates table occupancy, creates/closes a table session, stores analytics, emits Socket.IO event |
| `service-request` | `type`: `call_waiter`, `bill`, `water`, `assistance`, or `other`; optional `message` | Persists a request, routes to assigned/least-loaded waiter, emits staff event |
| `device-status` | `deviceId` string, `online` boolean; optional `reading` | Updates the registered device/sensor status and last-seen time |
| `sensor-error` | `message` string (1–500 chars); optional `deviceId` | Marks sensor error, records analytics event, notifies staff |

Backend-to-device command channels: `command`, `display`, and `led`. Commands are sent with QoS 1 only when the broker is connected. The API returns an explicit 503 if MQTT is unavailable.

Example occupancy message:

```json
{
  "deviceId": "ESP32-001",
  "sensorType": "PIR",
  "occupied": true,
  "confidence": 0.94,
  "timestamp": "2026-10-09T12:00:00.000Z"
}
```
