# Crowd Management Dashboard

Front end for the Kloudspot crowd management assessment: login, live occupancy, footfall and dwell summaries, hourly occupancy and demographics charts, a paginated entry/exit table, and live activity over Socket.IO.

## Run it

```
npm install
npm run dev     # http://localhost:5173
npm run build   # production build in dist/
npm test        # vitest
```

Sign in with the staging test account Kloudspot sent in the assessment brief.

## What it talks to

Everything comes from the staging API at `https://hiring-dev.internal.kloudspot.com`. There is no mock data anywhere.

| Endpoint | Used for |
| --- | --- |
| `POST /api/auth/login` | sign in, returns the JWT |
| `GET /api/sites` | site list and the zones inside each site |
| `POST /api/analytics/footfall` | today's entries and yesterday's, for the comparison |
| `POST /api/analytics/dwell` | average dwell time, same two windows |
| `POST /api/analytics/occupancy` | hourly average occupancy over the last two days |
| `POST /api/analytics/demographics` | male and female counts per hour today |
| `POST /api/analytics/entry-exit` | the visitor table, paginated |

Socket.IO runs on the same host. The client connects with `{ auth: { token } }` and listens for two events:

- `alert` - a single entry or exit, with person, direction, zone and severity.
- `live_occupancy` - current counts for one site and zone, plus a gender split.

The server broadcasts for every site, so the dashboard filters events down to the site picked in the header.

## How it is put together

- `src/api/client.ts` - fetch wrapper, one function per endpoint, token in the `Authorization` header.
- `src/auth.tsx` - the token lives in sessionStorage for the tab.
- `src/site.tsx` - site list from `/api/sites`, chosen site kept in localStorage.
- `src/lib/time.ts` - the site's local day as epoch millis, plus the date formats the API uses.
- `src/lib/metrics.ts` - turns API buckets into chart rows and works out the comparison percentages.
- `src/lib/live.ts` - alert feed reducer.
- `src/hooks/useSiteMetrics.ts` - the five analytics calls for the selected site.
- `src/hooks/useLiveEvents.ts` - socket connection, alerts and live occupancy.
- `src/pages/` - login, overview, crowd entries.

## Notes

- "Today" means the site's day, not the browser's. The API takes epoch millis, so `startOfDayInZone` works out local midnight for the site's IANA timezone.
- Yesterday's numbers cover the same elapsed window as today, so the comparison chips compare like with like.
- The JWT expires after an hour. When it does, the app drops back to the login screen.
- Footfall and dwell have no push channel, so they re-read once a minute and on the Refresh button. Live occupancy comes from the socket.
- One stylesheet, plain CSS. The entries table turns into stacked cards under 720px.

## Tests

`npm test` covers the timezone day window, the chart data mapping, the alert reducer, the login form and the summary cards.
