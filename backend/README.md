# Aykel Connect API

SQLite-backed API for traffic observations and incident reports. Requires Node.js 20 or newer.

## Run locally

```powershell
cd backend
npm.cmd install
npm.cmd start
```

By default the API listens on `127.0.0.1:3000` and creates `backend/data/agri.sqlite`. Set `PORT`, `HOST`, or `DATABASE_PATH` to override those defaults. Keep the default host for local-only use; bind to a network interface only when the deployment environment is configured appropriately.

Run the API tests with `npm.cmd test`.

## Endpoints

All API routes are under `/api/v1`. JSON errors use `{ "error": { "code": "...", "message": "...", "details": [] } }`.

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/health` | Check API and database availability |
| `GET` | `/api/v1/dashboard` | Observation count, active incident count, and latest activity |
| `GET` | `/api/v1/observations?page=1&pageSize=20` | Page through observations |
| `POST` | `/api/v1/observations` | Record an observation |
| `GET` | `/api/v1/incidents?page=1&pageSize=20&status=open` | Page through incidents, optionally filtered by status |
| `POST` | `/api/v1/incidents` | Report an incident |
| `PATCH` | `/api/v1/incidents/:id/status` | Change status to `open`, `investigating`, or `resolved` |

Observation bodies require `roadName`, `location`, and `trafficLevel` (`light`, `moderate`, or `heavy`). Incident bodies require `roadName`, `location`, `severity` (`low`, `medium`, `high`, or `critical`), and `description`. Both support ISO-8601 timestamps and optional latitude/longitude supplied together.

## Deployment note

This initial API has no authentication or authorization. Do not expose write endpoints to an untrusted network or use this service for operational data until identity, role-based access, transport security, and deployment-specific CORS/network controls are added.
