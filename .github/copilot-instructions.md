## Purpose

Short, actionable instructions to help an AI coding assistant be productive in this repo.

---

### Repo snapshot (big picture)
- Framework: Next.js 14 application (React 18) with TailwindCSS for styling.
- Data: CSV placed at `public/data/integrated_cleaned_persons.csv` and parsed server-side by `pages/api/loadData.js` using PapaParse.
- State: Client state and filtering logic live in `store/useStore.js` (Zustand). Charts are in `components/Charts/*` and filter UI in `components/FilterPanel.jsx`.

### Quick dev commands
- Install: `npm install`
- Dev server: `npm run dev` (Next dev on :3000)
- Build: `npm run build` then `npm start`
- Lint: `npm run lint`

### Key files to read when making changes
- `pages/api/loadData.js` — CSV loading, chunked reading logic, `limit` query param, and large-file safeguards (res.setTimeout, file-size checks). Follow its patterns for memory safety.
- `store/useStore.js` — central place for filters, `setRawData`, `setFilters`, `setSearchQuery` and helper functions `parseSearchQuery` and `applyFiltersToData`.
- `components/FilterPanel.jsx` — UI controls; wire new filters here and update `useStore.setFilters`.
- `components/Charts/*` — chart implementations use Plotly; copy patterns for props/data shape.
- `pages/_app.js` — global wrappers and small console suppression logic.

### Project-specific patterns & conventions
- Data-first, client-driven filtering: server API returns CSV-parsed rows (often limited), and the client applies filters via Zustand. When introducing new filter fields, add them to `useStore` filters and ensure `applyFiltersToData` checks corresponding CSV column names.
- CSV header handling: `loadData.js` trims headers and tolerates multiple timestamp columns (`CRASH_DATETIME_x` / `_y`). Use `transformHeader` and prefer accessing both possible names when reading date fields.
- Large-file caution: `loadData.js` may return a limited preview (default 10k rows). Use `?limit=NUMBER` to request more; do not assume the full dataset is loaded during development.

### How to add a chart or filter (example)
1. Add UI control in `components/FilterPanel.jsx` and call `useStore.getState().setFilters({ yourFilter: value })`.
2. Add filter logic to `applyFiltersToData` (in `store/useStore.js`) — check existing patterns for vehicle type and contributing factors.
3. Create a presentational chart in `components/Charts/` that accepts the `filteredData` array from `useStore`.

### API and integration notes
- Use `fetch('/api/loadData?limit=5000')` from client pages to request parsed CSV. Example: `const r = await fetch('/api/loadData?limit=10000'); const { data } = await r.json();` then call `useStore.getState().setRawData(data)`.
- Avoid reading the entire CSV into memory during runtime. Follow `loadData.js` chunk/read/preview approach when writing new server-side parsers.

### Performance & deployment tips
- Local dev: a large CSV can slow or crash dev server. For iteration, keep a small sample in `public/data/` or use `?limit=`.
- Deployment: repository is Vercel-ready per README; set `NEXT_PUBLIC_MAPBOX_TOKEN` in environment if you want Mapbox visuals. Otherwise the app falls back to OSM.

### Tests / linting
- Lint is configured via `npm run lint` (Next/Eslint). There are no unit tests in the repo; when adding behavior-critical code (parsing, filtering), add small unit tests and mock CSV inputs (suggested follow-up).

---

If anything above is unclear or you'd like the assistant to expand any section (examples for adding a specific filter, chart, or a small unit-test harness), tell me which area to iterate on.
