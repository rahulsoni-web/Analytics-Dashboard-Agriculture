# Agriculture Analytics Dashboard

A Next.js frontend project for a farmer-producer organization's analytics dashboard. The project currently includes a read-only mock API backed by clearly identified sample produce-delivery data; it is not connected to a live agriculture data source.

## Requirements

- Node.js 20.9 or newer
- npm

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Mock API

All API responses include `"dataSource": "sample"` to distinguish demonstration data from live data.

### Dashboard summary and date comparison

```http
GET /api/dashboard?from=2026-12-01&to=2026-12-14
```

The endpoint returns production, revenue, active-farmer, and delivery summaries, along with daily totals. By default, the requested period is compared with the immediately preceding period of equal length. An explicit comparison range can be supplied with both `compareFrom` and `compareTo`.

### Delivery records for a selected period

```http
GET /api/records?from=2026-12-01&to=2026-12-14
GET /api/records?from=2026-12-01&to=2026-12-14&crop=Rice
```

Both endpoints require valid `from` and `to` dates in `YYYY-MM-DD` format. Invalid or reversed ranges return HTTP 400. The records endpoint optionally filters by crop.

Sample delivery data and date-range helpers are in `src/lib/mock-agriculture-data.ts`. Replace this mock data source with the real API contract if one is provided.

## Checks

```bash
npm run build
npx eslint src/app/api src/lib/mock-agriculture-data.ts
```
