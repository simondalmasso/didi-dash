 Didi Dash

Mobile-first, public read-only dashboard for DiDi/Uber driving, ride earnings, rewards and vehicle operating costs.

## Access, privacy and data model

- Dashboard and JSON read APIs are public. Anyone with the URL can view and export the ledger.
- Browser writes are rejected everywhere except the single ingestion route. Cloudflare Access protects only didi-dash.simondalmasso44.workers.dev/api/ingest; public GET APIs and the dashboard remain public. The Worker verifies the signed Cf-Access-Jwt-Assertion (RS256, issuer, audience, expiry and the one allowlisted email). No browser Bearer token is used.
- Passenger names, phone numbers, pickup/drop-off addresses and location fields are discarded by the record normalizers and are never persisted.
- Cloudflare Workers KV stores the ledger under a single `ledger:v1` key.
- Exact record IDs are deduplicated. Trip re-ingestion can enrich one incomplete record when date, start time and platform identify exactly one existing trip. A confirmed DiDi detail is authoritative for the final driver amount; if its amount differs from the history-list amount, the existing row is corrected while preserving its ID. It preserves the original ID and fills missing kilometres and/or duration. If more than one trip matches that identity, the record is not inserted or merged; the response increments `ambiguous` so the collision can be reviewed.
- Rewards and incentives are stored separately from rides.

The public URL exposes financial activity. Do not store passenger-identifying information in the ledger. Route addresses may be used transiently by an importer to estimate a route, but must not be sent to this API or persisted.

## Kilometres and trip data

Each trip has a `km_source`:

- `actual`: kilometres read from the DiDi trip detail screen.
- `estimated`: route-distance estimate computed from pickup to drop-off. Always send this value explicitly; the API must not infer it.
- `unknown`: no distance is available. Store `km: null` with `km_source: "unknown"`; a numeric zero is not an observed distance.

For backwards compatibility, a positive `km` without `km_source` defaults to `actual`. New importers should always send `km_source` explicitly.

Trip-level kilometres measure only the passenger ride. They are not the vehicle's total kilometres and must not be used to calculate total fuel consumption.

## Gross earnings, net operating result and fuel

- **Gross earnings** = driver earnings from trips + recorded rewards/bonuses. Rewards are shown separately but included in gross.
- **Net operating estimate** = gross earnings - estimated fuel cost based on vehicle kilometres - prorated monthly fixed costs - one-off operating expenses. It is an estimate, not accounting profit. **Cash after fuel purchases** is reported separately as gross earnings - recorded fuel payments - known other costs; it measures cash outlay, not fuel consumed, and is never combined with the estimated fuel cost in the same result.
- Monthly fixed-cost fields include insurance, maintenance reserve, tyres, vehicle tax/registration and other fixed costs. One-off entries include repairs, service, washing, tolls, parking and other expenses.
- Cost settings, one-off expenses and odometer work sessions entered in the dashboard are stored in that browser's local storage, not in the public KV ledger. They are included in the JSON backup downloaded from the dashboard and do not automatically sync between PC and phone. Fuel purchases can also be privately ingested into the KV ledger. Both ingestion and browser entry accept a paid total before date, litres or odometer are known; missing fields remain null instead of being guessed. Undated fuel purchases are included in cash after fuel purchases for every selected date range, but are not assigned to a day/month or used to measure consumption. Incomplete fuel records are never used for tank-to-tank measurement until the required fields are supplied. Blank monthly costs are treated as unknown; a user must enter a value or explicitly enter zero before the dashboard can report a complete net operating estimate.
- Fuel consumption uses **8.8 L/100 km** as the working urban reference from an Argentine road test of the Etios Hatchback 1.5 manual six-speed ([MotorMagazine test](https://motormagazine.com.ar/prueba-toyota-etios-2016-hatchback-1-5-xls-manual/)). Toyota's controlled urban-cycle homologation is **7.4 L/100 km** ([Toyota Argentina energy-efficiency label](https://media.toyota.com.ar/db0d73f4-69fe-4d99-af5d-d47c7204e400.pdf)). The 8.8 figure is a measured test reference, not the guaranteed consumption of this particular car.
- The YPF Súper price history starts with a regional reference of **ARS 2,167/L**, effective **2026-11-02**, from YPF San Carlos Centro, Santa Fe ([station record based on Secretary of Energy pump-price data](https://energyia.ar/energydata/estaciones/ypf-san-carlos-centro)). It also includes an observed ticket price of **ARS 2,178.65/L**, effective **2026-11-10**, calculated from the driver's own YPF Súper receipt (**ARS 20,000 / 9.180 L**). The exact station location was not recorded, so this is not a verified Santa Fe citywide or chainwide tariff; prices can vary between stations. The station-price page warns that declarations can be stale because reporting each price change stopped being mandatory in June 2025. Confirm the current price at the actual station and add a new effective-date snapshot whenever it changes. The calculator applies the most recent saved price snapshot effective on each trip/session date and never applies a future price retroactively.
- Fuel formula: `litres = vehicle_km × consumption_L_per_100km / 100`; `fuel_cost = litres × YPF_Super_price_for_that_date`.
- Fuel distance is taken from work-session odometer differences, never estimated route kilometres. If odometer readings are missing, the dashboard shows only a **partial minimum** based on real passenger-ride kilometres; it does not treat that as the car's total fuel cost or complete net profit. Estimated pickup-to-dropoff route kilometres are excluded from fuel calculations.
- When two or more consecutive full-tank fuel records contain odometer readings, the calculator derives a tank-to-tank consumption figure from litres added and odometer distance, replacing the 8.8 reference for the estimate. Until then, it uses the test reference.
- Complete net operating status requires odometer readings for every selected work session, a dated YPF price for the dates being evaluated, and a confirmed value (including zero) for every fixed-cost category. Otherwise the dashboard labels the result **partial/incomplete**.
- Rewards count toward gross earnings but not ride count, passenger kilometres, passenger minutes or trip-only activity charts.
## Dashboard views

- / is Helio: financial exploration, a Monday–Sunday prime-time matrix and a distance-strategy comparison. The primary provisional cash KPI remains trip earnings minus recorded fuel purchases, with rewards excluded from that headline. The distance recommendation ranks only bands that meet the sample and duration-coverage thresholds; it is gross passenger-hour performance, not net profit.
- /fuel/ is the dedicated fuel board: paid purchases, observed litres and effective price, measured/reference consumption, and clearly labelled partial fuel-cost estimates.
- /panel/ preserves the previous general dashboard.
- /inputs/ contains local-only fuel tickets, odometer work sessions, fixed-cost settings, one-off expenses and YPF price history.
- /trips/ contains the ride history, rewards, JSON backup and CSV export.
- Navigation uses one shared HTML/JavaScript source. The Worker rewrites /inputs/, /trips/, /panel/ and /fuel/ paths to index.html, while the browser selects the requested view from the original URL. This keeps one implementation and preserves same-origin local-storage entries.
- Period filters are deep links: Hoy uses range=1, 7 días uses range=7, Todo uses range=all, and 30 días is the default. Refreshing or sharing a filtered URL keeps the same period, and navigation preserves it across views.
- The active navigation link is selected from the current route and exposes `aria-current=page`. The secondary cash KPI is labelled explicitly as including rewards and subtracting recorded fuel purchases and other entered costs.

## Dashboard contents

- Ride KPIs and history: date, time, platform, amount, actual passenger kilometres, estimated route kilometres and duration.
- Vehicle kilometres, a primary fuel-consumption KPI (measured tank-to-tank when complete readings exist; otherwise the 8.8 L/100 km Etios road-test reference), YPF Súper price history, fuel estimate, cash after fuel purchases and net operating result with completeness indicators.
- Daily/monthly totals for earnings and recorded kilometres, with actual and estimated passenger distance kept separate.
- Rewards, fuel tickets and work sessions remain separate collections. Browser-only cost settings and one-off expenses are included in the local JSON backup.
- JSON backup and CSV trip export are public.

## Runtime

- Cloudflare Worker: `didi-dash`
- Static assets: `public/`
- KV binding: `DATA` → `didi-dash-data`
- KV key: `ledger:v1`
- Cloudflare Access variables: CF_ACCESS_TEAM_DOMAIN, CF_ACCESS_AUD, CF_ACCESS_ALLOWED_EMAIL, and CF_ACCESS_SERVICE_TOKEN_CLIENT_ID. These are issuer/audience/identity configuration, not secrets. The service-token Client ID is allowlisted by exact common_name claim; its Client Secret is held only in Windows Credential Manager.

## Deploy

Production deploy is automated by GitHub Actions on successful pushes to main. The workflow runs the test suite before deploying with the Cloudflare account ID and API token. It does not pass or create an ingestion bearer secret. The Cloudflare Access application is configured independently and protects only the ingestion hostname/path.

## One-time Cloudflare Access setup

Create a Self-hosted Access application in Zero Trust > Access > Applications for the exact destination didi-dash.simondalmasso44.workers.dev/api/ingest. Do not enable Worker-level protection: the dashboard and public GET APIs must remain public. Add an Allow policy for the owner's exact verified email and a Service Auth policy for one dedicated Service Token. Do not use an any-service-token rule.

Set CF_ACCESS_TEAM_DOMAIN, CF_ACCESS_AUD, CF_ACCESS_ALLOWED_EMAIL, and CF_ACCESS_SERVICE_TOKEN_CLIENT_ID in Workers & Pages > didi-dash > Settings > Variables. These are non-secret configuration values. The browser uses the /api/ingest?login=1 Access sign-in flow. The Worker validates the signed JWT against the Access JWKS, issuer, audience, expiry, token type and either the allowlisted email or the exact Service Token common_name.

Create one dedicated Access Service Token for the TIRÓN/PowerShell automation and allow only that token in the Service Auth policy. Run scripts/tiron/set-access-credentials.ps1 once to store its Client ID and Client Secret in Windows Credential Manager under didi-dash/CF_ACCESS_CLIENT_ID and didi-dash/CF_ACCESS_CLIENT_SECRET. The script prompts for the secret as SecureString and does not write it to disk or print it. The Client ID must match CF_ACCESS_SERVICE_TOKEN_CLIENT_ID. The Client Secret is never stored in the Worker, repository, workflow, payload, or dashboard.

Do not deploy the Access gate until the Access application, both policies, all four Worker variables and the Windows Credential Manager pair are configured. The browser uses the user policy; scripts/tiron/invoke-ingest.ps1 uses the Service Token headers. Without the required Worker variables, the Worker fails closed with HTTP 503 for ingestion.
## Private ingestion

POST /api/ingest is protected by the Cloudflare Access application for the exact path. Sign in once through the dashboard link /api/ingest?login=1; Cloudflare Access establishes the browser Access session. Same-origin preview and commit requests include that session automatically. The Worker validates the signed Cf-Access-Jwt-Assertion against the configured issuer, audience, signature, expiry and token type. It accepts either the exact allowlisted human email or the exact configured Service Token Client ID in common_name. No Authorization Bearer header or INGEST_TOKEN is used.

Content-Type: application/json
A request accepts up to 500 total records:

```json
{
  "trips": [
    {
      "date": "2026-11-03",
      "start": "17:35",
      "amount": 2300,
      "km": 2.7,
      "km_source": "actual",
      "min": 9.9,
      "platform": "didi",
      "source": "didi_history_detail"
    },
    {
      "date": "2026-11-03",
      "start": "17:50",
      "amount": 1800,
      "km": 4.1,
      "km_source": "estimated",
      "min": 0,
      "platform": "didi",
      "source": "route_estimate"
    }
  ],
  "rewards": [
    {
      "date": "2026-11-06",
      "start": "21:33",
      "amount": 35000,
      "label": "Recompensa",
      "source": "sentinelx_ocr"
    }
  ],
  "fuel": [],
  "sessions": [],
  "withdrawals": []
}
```

The API accepts the legacy bare trips array too. `withdrawals` store transfer principal separately from fees: an unknown fee is `fee_ars: null`, and only a numeric fee with `reconciled: true` contributes to observed cash fees. Explicit reconciled zero is distinct from missing evidence. The response includes `inserted`, `updated`, `duplicates` and `ambiguous` counts for trips. Ambiguous trip identities are left untouched to avoid corrupting or silently duplicating the ledger. Passenger and location fields are excluded before storage.

Phone extraction is done with TIRÓN (`scripts/tiron/`): ADB screen capture plus local OCR of the DiDi trip history. The full procedure — validation gates, capture, candidate classification, detail enrichment, dry-run import and verification — is documented in `docs/EXTRACCION-A22.md`.

## Public read APIs

- `GET|HEAD /api/health`
- `GET|HEAD /api/trips?limit=5000&from=YYYY-MM-DD&to=YYYY-MM-DD&platform=didi`
- `GET /api/rewards?limit=5000&from=YYYY-MM-DD&to=YYYY-MM-DD`
- `GET /api/fuel?limit=5000`
- `GET /api/sessions?limit=5000`
- `GET /api/withdrawals?limit=5000`
- `GET /api/export` — JSON backup of all ledger collections.

KV holds the complete ledger in one value (maximum 25 MiB). This project is intended for one rider's low-volume personal ledger, not high-concurrency multi-user writes. Back up the ledger after every authorized ingest session with `npm run backup`; the full backup and disaster-recovery procedure is in `docs/BACKUP-RESTORE.md`.

## Local verification

Requires Node.js 22 or newer:

```sh
npm ci
npm test
```


## Detailed DiDi trip analytics

A history-list import (source didi_history) may preserve the label visibly shown on the list as modality. It does not provide verified service_type, kilometres, duration or fare detail. Only a detail import (source didi_history_detail) may supply service_type, exact duration_seconds, fare_breakdown, fare_total_ars, adjusted_from_ars, earnings_adjusted and detail_verified. The fare object is independently whitelisted to distance, time, waiting, dynamic base, differential price and tariff reimbursement. Unknown nested fields are discarded. Conflicting non-null fare details are classified ambiguous rather than overwriting existing values.

The ride history includes a daily journey timeline with start time, amount, exact duration, estimated end, actual passenger kilometres and fare-component chips. Inter-trip gaps are shown as unclassified unless a synchronized work session provides evidence; they are not inferred to be waiting or online time. A trip with `detail_verified=false` remains visible with a partial-detail indicator.

See [the current data status](docs/DATA-STATUS.md) for the 2026-11-14 A22 reconciliation and production snapshot.

## Browser-native private import

The import dialog lives on /trips/. Select a structured JSON backup and use Iniciar sesión en Cloudflare Access once. The link opens the Access-protected ingestion path in a new tab; after successful sign-in it returns to the dashboard. Return to the original tab to generate the preview. No token or password is pasted into the dashboard, browser storage, import file or request headers.

Automated TIRÓN ingestion uses scripts/tiron/invoke-ingest.ps1 -Mode preview|commit -PayloadPath <path>. It reads the Cloudflare Access Client ID and Client Secret from Windows Credential Manager targets didi-dash/CF_ACCESS_CLIENT_ID and didi-dash/CF_ACCESS_CLIENT_SECRET, keeps them in process memory, and sends the CF-Access-Client-Id and CF-Access-Client-Secret headers. The Worker accepts only the exact configured Client ID from the signed common_name claim.

The browser sends the sanitized, field-whitelisted payload as a same-origin POST /api/ingest?dry=1. The Access session cookie is handled by the browser; Cloudflare adds its signed assertion and the Worker verifies its signature, issuer, audience, expiry and exact allowlisted email using the published JWKS. The Worker normalizes and classifies the exact records without writing KV. The UI enables commit only after a successful preview; a separate confirmation is required before POST /api/ingest. If a commit response is lost or uncertain, refresh /api/export before retrying.
Undated fuel purchases are retained only when the source supplies a stable record ID. Their total affects cash arithmetic but they are not assigned to a day/month and do not enter tank-to-tank consumption. A missing date is never inferred.

Production deployment is automated by GitHub Actions after tests pass on main. The deploy uses the Cloudflare API token and account ID only. The ingestion route is protected separately by the Cloudflare Access application; deployment does not create, read or rotate an ingestion credential.

## Data Fina — real fare breakdown and operating picture

The Trips view includes a live data-fina section: registered cash net, a locally editable daily gross target, verified-detail coverage, trip-data coverage, actual component allocation, active-day gross bars, start-hour distribution and Etios reference efficiency. All figures are calculated from the current ledger with public/data-fina.mjs; the reference HTML received from GLM is not bundled and its illustrative component allocations are not used.

Canonical trip detail uses modality and breakdown with source actual and a components list. Six component codes are supported because DiDi's actual detail screen includes a separate waiting-fare line: distancia, tiempo, espera, base_dinamica, diferencial, and reembolso_tarifario. See docs/DATA-FINA-SCHEMA.md.

The component bar includes only actual breakdowns that reconcile to trip amount within ARS 2. Missing or null lines are absent, not zero. A partial trip remains unallocated until reconciled. The 2026-11-15 snapshot associated with this historical section is documented in docs/DATA-STATUS.md. The latest live snapshot is at the top of that file. No synchronized sessions exist, so the hourly KPI is per reported trip-time hour, never connected-hour productivity. Undated fuel purchases affect cash but are never assigned to a day or month.
