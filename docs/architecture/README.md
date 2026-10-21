# Runtime architecture

The backend is a modular monolith. Express routes validate requests and apply authentication/restaurant scope before controllers call domain services. Services use MongoDB repositories and Mongoose models for persistent state. Integrations are configured independently under `src/config/`.

- MongoDB Atlas is required before the server starts.
- MQTT messages are dispatched by topic to dedicated handlers; invalid messages are logged and do not produce success-shaped API responses.
- Socket.IO authenticates access tokens and places each connection in a restaurant-only room.
- Payment verification is server-authoritative and checks Razorpay signatures and provider payment data.
- AI receives only approved restaurant-scoped aggregate metrics.
- Background jobs are scheduled by `src/jobs/index.js`; stale request escalation starts after 15 seconds, while cleanup/analytics/AI summaries run on a daily interval. The scheduler catches and logs individual job failures.

See the root README and the Postman collection for local startup and endpoint workflows.
