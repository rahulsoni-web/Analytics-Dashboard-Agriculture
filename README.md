# Agriculture Analytics Dashboard

A responsive analytics dashboard for a farmer-producer organization to review harvest production, sales, farmer participation, regional performance, and produce deliveries.

> **Data note:** No live agriculture API or dataset was provided with the task. This project uses a read-only mock API and clearly labelled sample data, including illustrative region assignments. It is not connected to a production data source.

## Technology Stack

- **Framework:** Next.js App Router
- **Language:** TypeScript
- **UI:** React, Tailwind CSS, shadcn/ui
- **Charts:** Recharts
- **Runtime:** Node.js 20.9 or newer

## 7-Day Build Plan

- **Day 1 — Setup and data contract:** Create the Next.js project, initialize the component library, define the sample agriculture data, and add read-only dashboard and records API routes. **Complete**
- **Day 2 — Dashboard foundation:** Build the responsive dashboard layout, navigation, KPI cards, chart areas, and record-list area. **Complete**
- **Day 3 — API integration:** Connect the dashboard to the API and handle loading, error, and empty states. **Complete**
- **Day 4 — Date comparisons:** Add date-range controls and interactive charts comparing the selected period with a previous period. **Complete**
- **Day 5 — Record drill-down:** Let users select chart data and inspect the associated produce-delivery records. **Complete**
- **Day 6 — Export and accessibility:** Add CSV/PDF export and verify keyboard access, screen-reader labels, and responsive behavior. **Complete**
- **Day 7 — Verification and submission:** Run checks, deploy and test a preview, record a short walkthrough, and prepare the submission links. Deployment and walkthrough complete; final submission pending.

The task is due **December 26, 2026**. The seven build days are planned for December 16–22, leaving December 23–25 as a buffer.

## Run Locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

No `.env` file or external API credentials are required for the sample-data version.

## Mock API

Every response includes `"dataSource": "sample"` to distinguish demonstration data from live data.

### Dashboard summary and date comparison

```http
GET /api/dashboard?from=2026-12-01&to=2026-12-14
```

Returns production, revenue, active-farmer, and delivery summaries with daily totals. By default, the requested range is compared with the immediately preceding range of equal length. Supply both `compareFrom` and `compareTo` to choose a comparison range explicitly.

### Delivery records

```http
GET /api/records?from=2026-12-01&to=2026-12-14
GET /api/records?from=2026-12-01&to=2026-12-14&crop=Rice
```

Both endpoints require valid `from` and `to` dates in `YYYY-MM-DD` format. Invalid or reversed ranges return HTTP 400. The records endpoint optionally filters by crop. Each sample delivery includes an illustrative `region` field.

Sample delivery records and date-range helpers are in `src/lib/mock-agriculture-data.ts`. Replace the mock data source with a real API contract if one is provided.

## Write Actions and CSRF

The current mock API is read-only and does not expose write actions. If write actions are added, protect them against CSRF and prevent duplicate submissions as required by the task.

## Export and Accessibility

- **CSV:** Export delivery rows for the selected current date range. The file includes delivery ID, date, farmer, region, crop, quantity, and sales.
- **PDF:** Choose **Save dashboard as PDF** to open the browser print dialog, then select **Save as PDF**. Print styles omit navigation and controls.
- Dashboard controls use native keyboard-accessible inputs and buttons, labelled navigation and tables, and an accessible chart description. Date selectors provide a keyboard-accessible way to inspect chart-date records.
- Regional performance and farmer participation summaries follow the selected current date range. Region names are illustrative sample data and should be replaced with the organization’s real region data when an API is provided.

## Verification

```bash
npm run lint
npm run build
```

## Submission Checklist

- [x] Complete and verify date-range comparisons.
- [x] Complete chart-to-record drill-down.
- [x] Complete CSV and PDF export.
- [x] Verify responsive and accessible behavior.
- [x] Deploy and test the preview URL.
- [x] Record a short walkthrough video.
- [ ] Submit the preview URL, repository link, and walkthrough video.

**Preview:** [Agriculture Analytics Dashboard](https://analytics-dashboard-agriculture-fpt6odznr-rahulsoni-web.vercel.app/)

**Repository:** [rahulsoni-web/Analytics-Dashboard-Agriculture](https://github.com/rahulsoni-web/Analytics-Dashboard-Agriculture)
