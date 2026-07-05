# Ivory Coast Map Explorer

An interactive MapLibre map of Côte d'Ivoire built to do two things:

1. Click anywhere on the map and get everything available about that point:
   coordinates, a reverse-geocoded address (Nominatim), and nearby named
   features (Overpass).
2. Switch between four free tile/style providers - **OpenStreetMap raw
   raster**, **MapTiler**, **Stadia Maps**, and **Protomaps** (self-hosted) -
   and compare load time, request count, and visual output, with the
   provider abstracted behind a single registry so adding a fifth is a
   one-file change.

## Stack

- Next.js 14 (App Router, TypeScript)
- MapLibre GL JS for rendering
- Nominatim for reverse geocoding (proxied through a Next.js API route)
- Overpass API for nearby POIs (proxied through a Next.js API route)
- `pmtiles` + `@protomaps/basemaps` for the self-hosted Protomaps option
- No database - everything is client state, nothing is persisted

## Getting started

```bash
npm install
cp .env.local.example .env.local
# fill in whichever provider keys you want to test (see below)
npm run dev
```

Open http://localhost:3000. The OSM raw-raster provider works with zero
configuration; the other three need a key/file as described below.

## Project structure

```
src/
  lib/
    providers.ts     <- single source of truth for every provider
    types.ts          shared TypeScript types
    geo.ts             Ivory Coast center/bbox + haversine distance
    geocoding.ts        client helpers that call our own API routes
  app/
    page.tsx            wires map + sidebar together, owns all state
    api/
      reverse-geocode/  Nominatim proxy (sets a proper User-Agent)
      overpass/         Overpass proxy (nearby named features)
  components/
    MapView.tsx         MapLibre instance, style swapping, perf measurement
    ProviderSwitcher.tsx segmented control driven entirely by providers.ts
    LocationPanel.tsx    address + nearby POIs + raw JSON for a clicked point
    PerformanceStats.tsx load time / request count / approx. KB per provider
```

### How the provider abstraction works

Everything else in the app (the map, the switcher UI, the performance panel)
only imports from `src/lib/providers.ts`. To add a new provider:

1. Add one entry to `PROVIDER_META` (label, whether it needs a key, a short
   free-tier blurb).
2. Add one `case` to `buildStyleForProvider()` that returns either a style
   URL string (vector providers usually just point at a hosted
   `style.json`) or an inline MapLibre `StyleSpecification` (used for the
   raw OSM raster style and for Protomaps).

Nothing in `MapView.tsx` or `ProviderSwitcher.tsx` needs to change.

## Setting up each provider

### OpenStreetMap raw raster - no setup

Works immediately. This is the classic `tile.openstreetmap.org/{z}/{x}/{y}.png`
endpoint. It's genuinely free and keyless, but the
[OSM tile usage policy](https://operations.osmfoundation.org/policies/tiles/)
explicitly says this endpoint isn't meant for production or high-volume
traffic - treat it as a baseline for comparison, not a deployment target.

### MapTiler - free key, no credit card

1. Sign up at https://cloud.maptiler.com and grab a key from
   **Account → Keys**.
2. Put it in `.env.local` as `NEXT_PUBLIC_MAPTILER_KEY`.
3. Free plan: 100,000 tile/API requests/month **and** 5,000 map sessions/month.
   Exceeding either pauses the service until next month (no surprise bills).

### Stadia Maps - free key, no credit card

1. Sign up at https://client.stadiamaps.com and create an API key.
2. Put it in `.env.local` as `NEXT_PUBLIC_STADIA_KEY`.
3. Free tier is credit-based (roughly 2,500 credits/month at time of
   writing) and is explicitly scoped to development/evaluation/non-commercial
   use - check https://docs.stadiamaps.com/limits/ before using it for
   anything real.

### Protomaps - free & self-hosted, no key at all

Protomaps isn't a hosted API - you generate a `.pmtiles` file for the area
you need and serve it yourself as a static file (even Next.js's own
`public/` folder works fine for a country-sized extract).

```bash
# 1. install the pmtiles CLI (single Go binary, see
#    https://github.com/protomaps/go-pmtiles/releases)

# 2. find a recent daily world build at https://build.protomaps.com
#    (or maps.protomaps.com/builds) - it looks like
#    https://build.protomaps.com/20260704.pmtiles

# 3. extract just Ivory Coast's bounding box (west,south,east,north)
pmtiles extract https://build.protomaps.com/20260704.pmtiles \
  public/data/ivory-coast.pmtiles \
  --bbox=-8.6,4.2,-2.4,10.9

# 4. point the app at the file
echo "NEXT_PUBLIC_PROTOMAPS_URL=/data/ivory-coast.pmtiles" >> .env.local
```

A country-sized extract at reasonable zoom levels is typically tens of MB,
not gigabytes - the whole-planet build is only there so the CLI can carve
out your slice from it. Because PMTiles uses HTTP range requests, you never
serve more than the tiles actually requested, even though the source file on
disk covers the whole country.

## Provider comparison notes (free tier, as of mid-2026)

| Provider | Type | Key needed | Free tier | Best for |
|---|---|---|---|---|
| OSM raw raster | Raster | No | Best-effort, rate-limited, no SLA | Quick baseline only |
| MapTiler | Vector | Yes (no card) | 100k requests **or** 5k sessions/mo | Polished default styles, generous quota |
| Stadia Maps | Vector | Yes (no card) | ~2,500 credits/mo, non-commercial | Nice cartography, smaller quota |
| Protomaps | Vector | No (self-hosted file) | Unlimited requests; you pay for hosting/bandwidth | Full control, no third-party rate limits |

Use the in-app performance panel (style load time, tile/style request count,
approximate KB transferred) plus your browser's Network tab for exact
numbers - transfer size for cross-origin tile responses is often hidden from
JavaScript unless the provider sends `Timing-Allow-Origin`, so the KB figure
in the UI is a best-effort lower bound, not gospel.

## Reverse geocoding & POI lookups

Both Nominatim and Overpass calls go through this app's own API routes
(`/api/reverse-geocode`, `/api/overpass`) rather than being called directly
from the browser:

- Nominatim's [usage policy](https://operations.osmfoundation.org/policies/nominatim/)
  asks for a real, identifying `User-Agent` header (browsers won't let
  client-side JS set that) and a max of ~1 request/second. Update the
  `USER_AGENT` constant in `src/app/api/reverse-geocode/route.ts` with your
  own contact info before using this beyond local testing.
- Overpass queries are built server-side so the Overpass QL text isn't part
  of the client bundle, and so the endpoint can be swapped (e.g. for a
  self-hosted Overpass instance) in one place.

## No database, on purpose

All state (selected provider, clicked point, address, nearby features,
performance samples) lives in React state in `page.tsx`. Nothing is
persisted - refreshing the page resets everything. If you want to persist
click history later, `PerformanceStats`'s `history` array and
`LocationPanel`'s inputs are the natural place to start wiring up storage.
