# Flowhook

A self-hostable **webhook automation hub**. Receive webhooks on a generated URL,
optionally reshape the payload, and fan them out to one or more destinations —
with a full delivery log and a dashboard.

Built with **NestJS + PostgreSQL (TypeORM) + React (Vite)**.

## What it does

```
producer ──POST /hooks/:slug──▶  Flowhook  ──┬─▶ destination A   (transform → POST, logged)
                                  (stores     ├─▶ destination B   (transform → POST, logged)
                                   the event) └─▶ …
```

1. Create an **endpoint** → you get a unique ingest URL `POST /hooks/:slug`.
2. Add one or more **forwards** (destination URL + optional payload transform).
3. Producers POST to the ingest URL. Flowhook stores the **event** and, for each
   active forward, applies the transform and delivers it.
4. Every attempt is recorded as a **delivery** (status, HTTP code, response
   snippet, error) — visible per event in the dashboard.

Forwarding is fire-and-forget, so a slow destination never blocks the producer.

### Payload transforms

A forward's optional `transform` remaps the incoming payload by dotted path:

```json
{ "repo": "repository.name", "author": "pusher.name" }
```

A GitHub-style payload `{"repository":{"name":"flowhook"},"pusher":{"name":"giorgio"}}`
is delivered as `{"repo":"flowhook","author":"giorgio"}`. Omit the transform to
pass the body through unchanged.

## Data model

| Entity     | Holds                                                            |
| ---------- | --------------------------------------------------------------- |
| `Endpoint` | an ingest source: name, unguessable `slug`, active flag         |
| `Forward`  | a destination: target URL, method, headers, transform, active   |
| `Event`    | a received webhook: payload + headers                           |
| `Delivery` | one forward attempt: status, HTTP code, response snippet, error |

## API

| Method | Route                              | Purpose                       |
| ------ | ---------------------------------- | ----------------------------- |
| POST   | `/hooks/:slug`                     | **Ingest** a webhook (public) |
| POST   | `/api/endpoints`                   | Create an endpoint            |
| GET    | `/api/endpoints`                   | List endpoints                |
| GET    | `/api/endpoints/:id`               | Endpoint + its forwards       |
| DELETE | `/api/endpoints/:id`               | Delete an endpoint            |
| POST   | `/api/endpoints/:id/forwards`      | Add a forward                 |
| PATCH  | `/api/endpoints/forwards/:id`      | Edit / toggle a forward       |
| DELETE | `/api/endpoints/forwards/:id`      | Delete a forward              |
| GET    | `/api/endpoints/:id/events`        | Recent events + deliveries    |
| GET    | `/api/events/:id`                  | One event + deliveries        |
| GET    | `/health`                          | Health check                  |

## Run it

```bash
# 1. API
cp .env.example .env
createdb flowhook
npm install
PORT=3002 npm run start:dev

# 2. Dashboard (separate terminal)
cd web
npm install
npm run dev            # http://localhost:5173
```

Schema auto-syncs in dev (TypeORM `synchronize`). The dashboard reads the API
base from `web/.env` (`VITE_API_URL`, default `http://localhost:3002`).

### Quick try (curl)

```bash
# create endpoint, grab its slug
curl -s localhost:3002/api/endpoints -H 'content-type: application/json' \
  -d '{"name":"my hook"}'

# add a forward
curl -s localhost:3002/api/endpoints/<id>/forwards -H 'content-type: application/json' \
  -d '{"name":"to service","targetUrl":"https://example.com/in","transform":{"repo":"repository.name"}}'

# send a webhook
curl -s localhost:3002/hooks/<slug> -H 'content-type: application/json' \
  -d '{"repository":{"name":"flowhook"}}'
```

## Roadmap

- Delivery retries with backoff
- Per-forward secret / HMAC signature verification on ingest
- Filtering rules (only forward when payload matches)
- Migrations (replace `synchronize`) and deployment config
