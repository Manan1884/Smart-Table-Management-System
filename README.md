# Smart Restaurant Backend

Node.js/Express REST API for restaurant operations, using MongoDB Atlas as the system of record. The API includes authentication, restaurant-scoped staff access, QR-token customer workflows, tables, menu, carts/orders, service requests, waiter assignment, analytics, device/MQTT commands, Socket.IO events, Razorpay and a controlled AI analytics endpoint.

## Architecture alignment

The requested directory and file structure is implemented, including repositories, split domain services, MQTT handlers, Socket.IO authentication/rooms/events, background jobs, all listed models, scripts, test areas, documentation, and Docker configuration. The runtime follows `routes -> controllers -> services -> repositories -> Mongoose models`; legacy `src/config/mqtt.js` and `src/config/socket.js` simply preserve compatible entry points into the dedicated integration modules.

Not every optional model has a separate CRUD API: for example, table zones are available as a model for restaurant configuration but do not yet have dedicated endpoints. Every API endpoint in the Postman collection is backed by real MongoDB operations; external integrations return explicit errors until configured.

## Run locally

1. Use Node.js 20 or newer.
2. Copy `.env.example` to `.env`.
3. Set `MONGODB_URI` to your MongoDB Atlas connection string. In Atlas, create a database user and allow the development machine's IP address in Network Access. Keep the URI private.
4. Set two different random JWT secrets, each at least 32 characters.
5. Install and start:

   ```powershell
   npm install
   npm run dev
   ```

The API listens on `http://localhost:5000/api/v1`. Startup fails with an explicit message if MongoDB or either JWT secret is not configured. `GET /api/v1/health/ready` returns 503 until MongoDB is connected.

Register a manager using `POST /api/v1/auth/register` with `name`, `email`, `password` (10+ characters), and `restaurantName`. Registration creates a real restaurant and manager record. The returned access token is used as a Bearer token for staff endpoints; the returned `restaurantId` is the tenant scope.

Table QR tokens are returned only when a table is created or its QR token is regenerated. The database stores only a one-way token hash; save the returned QR URL when provisioning table signage. Regenerating a table QR token invalidates the previous URL.

For development only, `npm run seed` inserts/updates example menu categories and items for an already registered restaurant. Set `SEED_RESTAURANT_ID` to that restaurant's MongoDB ID before running it. This is optional; production APIs do not fall back to or depend on seed data.

## Integrations

- **MongoDB Atlas:** required. All operational resources are persisted in MongoDB.
- **Razorpay:** set `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, and `RAZORPAY_WEBHOOK_SECRET`. Without keys, payment operations return a specific 503 response. Checkout verification checks Razorpay's payment status, order ID, amount, and currency; webhooks verify the HMAC and recorded amount before marking an order paid. Configure the webhook URL as `/api/v1/payments/webhook` and subscribe to `payment.captured`.
- **MQTT:** set `MQTT_BROKER_URL` and optional username/password to enable IoT occupancy, service-request, device-status, and sensor-error subscriptions plus device command publishing. Device commands return 503 unless connected. Incoming topic IDs must be MongoDB ObjectIds: `restaurant/{restaurantId}/table/{tableId}/{occupancy|service-request|device-status|sensor-error}`. Register devices before publishing status updates.
- **AI:** set `AI_API_KEY` and optionally `AI_MODEL` to enable `/ai/ask`. The model receives only restaurant-scoped aggregate metrics, never unrestricted database access. Without a key, it returns 503.
- **Socket.IO:** runs on the same HTTP server; clients authenticate with `{ auth: { token: "<access-token>" } }` and join their restaurant room.
- **Background jobs:** enabled by default; set `JOBS_ENABLED=false` to disable. Stale service requests are checked every minute; abandoned carts, daily aggregate logs, and optional daily AI summaries run daily.

The MQTT topic and payload contract is documented in [`docs/mqtt/README.md`](./docs/mqtt/README.md); system module boundaries are in [`docs/architecture/README.md`](./docs/architecture/README.md).

## Admin and QR scripts

- Create an admin for an existing restaurant: `npm run create:admin -- <restaurantObjectId> <name> <email> <password>` (password must be at least 12 characters).
- Regenerate a table QR credential: `npm run generate:table-qr -- <tableObjectId>`. The script invalidates the previous credential and prints the new URL once.
- Run the idempotent development menu seed: set `SEED_RESTAURANT_ID` and run `npm run seed`; this script refuses to run with `NODE_ENV=production`.

## Docker

After configuring `.env` as above, build and start with `docker compose up --build`. The container runs as a non-root user and its health check requires an active MongoDB connection.

## API conventions

Success responses use `{ "success": true, "message": "...", "data": ..., "requestId": "..." }`. Errors use `{ "success": false, "message": "...", "code": "...", "errors": [...], "requestId": "..." }`. Send staff access tokens using `Authorization: Bearer <accessToken>`. QR customer workflows use `X-Table-Token: <qrToken>`. Pagination is `page` and `limit` (maximum 100); analytics date filters are ISO-8601 `from` and `to`.

### Endpoints

| Method | Path | Access |
|---|---|---|
| POST | `/auth/register`, `/auth/login`, `/auth/refresh` | Public |
| POST | `/auth/logout`; GET `/auth/me` | Staff token |
| GET/PATCH | `/restaurants/:restaurantId` | Manager token |
| GET/POST | `/restaurants/:restaurantId/tables` | Staff / manager |
| GET | `/tables/:tableId/status` | Staff token or table QR token |
| PATCH | `/tables/:tableId`; POST `/tables/:tableId/qr/regenerate` | Manager |
| POST | `/tables/:tableId/occupancy` | Staff token |
| GET | `/restaurants/:restaurantId/menu` | Public |
| POST | `/menu/categories`, `/menu/items`; PATCH `/menu/items/:itemId` | Manager |
| GET/POST | `/tables/:tableId/cart`; POST `/tables/:tableId/cart/items` | Staff token or table QR token |
| POST | `/tables/:tableId/orders`; GET `/orders/:orderId` | Staff token or table QR token |
| PATCH | `/orders/:orderId/status` | Staff token |
| GET/POST | `/restaurants/:restaurantId/waiters` | Manager |
| POST | `/waiters/:waiterId/assignments`; GET `/waiters/:waiterId/requests` | Staff token |
| POST | `/tables/:tableId/service-requests` | Staff token or table QR token |
| GET | `/service-requests`; PATCH `/service-requests/:requestId/acknowledge` or `/complete` | Staff token |
| POST | `/orders/:orderId/payment/order`; GET `/orders/:orderId/payment` | Staff token or table QR token |
| POST | `/payments/verify`, `/payments/webhook` | Payment signature / Razorpay |
| GET | `/dashboard/overview`, `/dashboard/tables/live` | Staff token |
| GET | `/analytics/response-times`, `/occupancy`, `/orders`, `/peak-hours` | Manager |
| POST | `/ai/ask`; GET `/ai/insights` | Manager; AI provider configured |
| POST | `/devices/register`; GET `/devices`, `/devices/:deviceId`; POST `/devices/:deviceId/command` | Manager |
| GET | `/health`, `/health/ready` | Public |

## Postman

Import [`docs/api/Smart Restaurant Backend.postman_collection.json`](./docs/api/Smart%20Restaurant%20Backend.postman_collection.json). The collection contains the actual API requests and saves IDs/tokens between steps. Set `baseUrl` if the server is not at `localhost:5000`. Payment, MQTT and AI requests require their real provider credentials; the API reports unavailable integration configuration rather than simulating success.

## Tests

Run `npm test`. The included HTTP tests cover the health/ready checks, standard response envelope, unknown routes, and request validation without requiring an Atlas instance. End-to-end resource workflows need a configured test MongoDB URI.
