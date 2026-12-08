# SwiftParcel Courier Booking & Tracking

A React + Vite customer experience backed by an Express REST API and MongoDB/Mongoose. The project is split into `/frontend` and `/backend`; the root npm workspace provides shared run, build, and test commands.

## Requirements

- Node.js 20.19+ (or 22.12+) and npm
- MongoDB Community Server running locally, or a MongoDB Atlas connection string

## Run locally

1. Copy `.env.example` to `.env` in the project root.
2. Set `MONGO_URI` and replace `JWT_SECRET` with a long, unique random value. Do not commit `.env`.
3. Optional agent account: set all three `SEED_AGENT_NAME`, `SEED_AGENT_EMAIL`, and `SEED_AGENT_PASSWORD` values in `.env`. Use a private password; these values are only read by the seeding script.
4. Install and start the project:

   ```sh
   npm install
   npm run seed --workspace backend
   npm run dev
   ```

5. Open the Vite URL printed in the terminal (normally `http://localhost:5173`). Register a customer, then book and track parcels. The demo seed creates three hubs: two operational and one paused. Use the optional agent credentials to open `/agent`.

The API listens on `http://localhost:5000` by default. Change `PORT`, `CLIENT_ORIGIN`, and `VITE_API_URL` in `.env` if needed. The frontend reads the root `.env` file through Vite's `envDir`.

## Checks

```sh
npm test
npm run build
```

`npm test` covers charge calculation, ordered status transitions, hub-cache expiry/invalidation, and safe structured database-error responses. The frontend production build includes a separate lazy AgentPanel chunk.

## API

All application endpoints are under `/api/v1`; JSON responses use `{ "success": true, "data": ... }` or `{ "success": false, "message": ... }`.

| Method | Path | Access | Behavior |
| --- | --- | --- | --- |
| POST | `/auth/register` | Public | Create a customer (the public endpoint never grants agent/admin role). |
| POST | `/auth/login` | Public | Verify credentials and return an id/role JWT expiring in one hour. |
| GET | `/hubs` | Public | List hubs; includes `X-Cache: MISS` or `HIT`. |
| PATCH | `/hubs/:id` | Agent | Toggle `isOperational`, or set it with `{ "isOperational": true }`; invalidates hub cache. |
| POST | `/parcels` | Customer | Validate input, verify operational origin hub, calculate server-side charge, save, return `201`. |
| GET | `/parcels/my` | Customer | Return the authenticated customer's parcels, newest first. |
| PATCH | `/parcels/:id/cancel` | Owner | Cancel only that customer's parcel while it is `booked`. |
| PATCH | `/parcels/:id/status` | Agent | Advance one step in the delivery status flow. |

Protected calls use `Authorization: Bearer <token>`. Parcel booking accepts `originHubId`, `destinationCity`, `weightKg` (0.1–30), and `serviceType` (`standard` or `express`). The server ignores any client-supplied charge. It computes `round((50 + 20 × weightKg) × 1.5)` for express and `round(50 + 20 × weightKg)` for standard. Status moves forward as `booked → in-transit → out-for-delivery → delivered`; cancellation is available only from `booked`.

Validation runs before database access for parcel request fields. Duplicate keys become `409` with a structured message list, invalid Mongoose IDs/schema values become `400`, missing/invalid/expired tokens become `401`, role/ownership violations become `403`, and unknown routes become structured `404` responses. Password hashes are excluded from normal queries and never returned.

## Data model and index

The `Customer`, `Hub`, and `Parcel` Mongoose schemas all use timestamps. Customers have normalized unique email, a bcrypt-hashed password (`select: false`), and a constrained role. Hubs validate six-digit pincodes. Parcels validate references, service/status enums, weight bounds, and a unique tracking ID. The compound `{ customerId: 1, createdAt: -1 }` index supports the customer's newest-first parcel history query.

Seed only demo hubs with `npm run seed --workspace backend`. To create an agent, supply the optional seed variables before running the same command. Existing agent accounts are left unchanged.

## Richardson Maturity Model

The API reaches **Level 2**: resources have stable URIs and use HTTP methods/status codes according to their semantics (including `POST`, `GET`, and `PATCH`). It does not claim Level 3 because responses do not yet provide HATEOAS links describing available next actions.

## Build size

Measured with Vite 6.4.6 in this workspace on 2026-12-08. The eager baseline was built with `AgentPanel` statically imported; the lazy build uses `React.lazy` + `Suspense`. Sizes are Vite's reported raw and gzip sizes.

| Main JS entry | Raw size | Gzip |
| --- | ---: | ---: |
| Before lazy loading | 74.85 kB | 27.48 kB |
| After lazy loading | 75.79 kB | 27.99 kB |
| Deferred AgentPanel chunk | 0.89 kB | 0.47 kB |
| Shared React/router chunk | 181.38 kB | 59.77 kB |

The entry is about 0.94 kB larger after introducing the lazy-loader runtime because this AgentPanel placeholder is small; its 0.75 kB component is nevertheless excluded from the initial route and downloaded only for `/agent`. The benefit grows as agent tools are added.

## Hub cache timing

The API process caches `GET /api/v1/hubs` for 60 seconds. To measure it against the running API and a populated MongoDB, run:

```sh
npm run measure:hubs --workspace backend
```

The following run was measured against the local MongoDB and API process after seeding three hubs. The first request after startup/cache invalidation is a database-backed `MISS`, and subsequent requests during the TTL are `HIT`s.

| Request | Cache | Response time (ms) |
| --- | --- | ---: |
| 1 | MISS | 178.93 |
| 2 | HIT | 4.11 |
| 3 | HIT | 3.07 |
| 4 | HIT | 15.17 |
| 5 | HIT | 15.03 |
| 6 | HIT | 15.31 |
| Average MISS | — | 178.93 |
| Average HIT | — | 10.54 |

On this run, five in-process cache hits averaged 10.54 ms versus 178.93 ms for the initial database-backed miss (about 94% lower); actual timings vary with machine and database load. Repeat after cache expiry or a hub update to confirm a new `MISS`.

## Event-driven notification and scaling

After MongoDB saves a parcel, the API emits `parcel-booked` and immediately returns `201`; the singleton EventEmitter's listener schedules a simulated SMS log two seconds later. The response logger writes its final status and duration on the response `finish` event, before the delayed `[NOTIFY]` message. Hub changes emit `hubs-updated`, which invalidates the process-local `hubs:all` cache key.

In a three-instance deployment behind a load balancer, each process has its own cache and EventEmitter. A hub update invalidates only the instance handling that update, so another instance can serve stale hubs until its local TTL expires. A notification emitted on one process is also invisible to listeners on the other two. For a stateless design, move the shared hub cache and invalidation to Redis (for example, shared keys with pub/sub) and publish parcel notifications to a durable broker such as RabbitMQ or Azure Service Bus. Any instance can then consume work independently, with MongoDB remaining the shared source of record and JWT auth requiring no in-process session state.

## Submission evidence checklist

- Public repository name: `itue301-exam-[roll-number]-[batch]` (replace placeholders with the assigned values).
- Capture the MyParcels page with parcel cards/status filter, Postman `POST /api/v1/parcels` returning `201`, and a validation/authorization request returning `400` or `403`.
- Capture the Vite build output and the AgentPanel chunk, and DevTools Network with Slow 3G showing that chunk loads only when `/agent` is opened.
- Capture response headers showing `X-Cache: MISS` then `HIT`, a request logger line preceding the `[NOTIFY]` log, and the saved parcel in MongoDB Compass/Atlas.
- Commit the final SHA and include the report PDF as required by the course submission process. This workspace does not publish a GitHub repository or produce course-specific screenshots/PDFs.
