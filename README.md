# Living London

**A miniature London that runs on the real city's live data, from Westminster to Canary Wharf.** Santander Cycles docks, TfL line status, aircraft at Heathrow, the Thames at Westminster and the weather at LHR move with the real city.

Part of [Living World](https://world.pja.fyi), a globe of places other people have built. Built on [Living Boston](https://github.com/RealMithrandir/living-boston).

**Build your own city:** [Start a city](docs/NEW_CITY.md). One folder holds the place; the worldwide bake builds its map from open data.

![Westminster, the Thames and central London as a 3D miniature](docs/media/skyline.jpg)

| | |
|---|---|
| ![Central London after dark](docs/media/night.jpg) | ![Heathrow, London's main airport](docs/media/heathrow.jpg) |
| ![The Thames through central London](docs/media/thames.jpg) | ![Snow preview over the Thames](docs/media/snow.jpg) |
| ![The London Eye and the South Bank](docs/media/eye.jpg) | ![Canary Wharf on the Isle of Dogs](docs/media/canary.jpg) |
| ![Greater London from Hyde Park to Greenwich](docs/media/whole.jpg) | ![Westminster and the Palace of Westminster](docs/media/westminster.jpg) |

## What it does

- **A real place.** Buildings, streets, rail, the Thames, Westminster, the City, Canary Wharf and Heathrow come from OpenStreetMap, Overture Maps and open elevation tiles, baked for London from Hyde Park to Greenwich.
- **Real motion.** Santander Cycles docks fill and empty with the live BikePoint list. Aircraft around Heathrow and vessels on the Thames come from the worldwide feeds. TfL trains and buses stay still: live vehicle positions are not a public Unified API feed.
- **Real conditions.** Sun, moon, cloud, rain, snow, visibility and wind shape the scene. The 48-hour forecast and air quality follow the same live feeds. The weather is the METAR at EGLL, filled in by Open-Meteo. The Thames in the model rises and falls with the Environment Agency gauge at Westminster.
- **A city that notices things.** Rules read across sources: frost or gusts at Heathrow, a Met Office warning, poor air, a high Thames, a severe TfL delay, a satellite fire detection, an England bank holiday. Each note says whether it is observed and what it rests on.
- **Landmarks.** The Palace of Westminster, Tower of London, Tower Bridge, St Paul's, the Shard, the London Eye, Buckingham Palace and One Canada Square are marked as venues. Satellite fire detections appear when a pass sees one inside the city. Safecast is watched and drawn only if a current local reading appears.
- **Also:** search, saved views, weather and time previews, playback, ambient mode, source health.

Every item shows its source, its age, and whether it is *observed, estimated, scheduled, historical* or *simulated*.

## Run it

Needs Node 22.12 or newer. Node 20.19 and later 20 releases also work.

```sh
git clone https://github.com/twinfile/living-london && cd living-london
npm install
npm run bake      # needs uv; builds the map from the Greater London OSM extract
npm run build
npm start         # http://localhost:8787
```

`.env.example` already sets `CITY=london`. No keys are needed. `npm run dev` gives hot reload on port 5173.

The bake needs [uv](https://docs.astral.sh/uv/), several GB of disk, and a few minutes. All of it runs on Linux and macOS, and on Windows inside WSL.

**Deploy it** on a small server with Docker and Cloudflare: [docs/DEPLOY.md](docs/DEPLOY.md).

## How it works

```
 public sources ──► adapters ──► store ──► one shared stream ──► browser
                       │           ├──► rules ──► observations
                       │           └──► SQLite history
 OSM · Overture · elevation ──► bake ──► compressed tiles ──► browser
```

Three.js with hand-written shaders, one Node process, SQLite, server-sent events. Everything about this place is in `cities/london/`. `cities/boston/` and `cities/seattle/` stay as engine references. Details: [ARCHITECTURE.md](ARCHITECTURE.md), [writing an adapter](docs/ADAPTERS.md).

## Data

The records live in `cities/london/registry/` and `registry/engine.json`. Probe one with `CITY=london npm run probe -- '<id>' 10`.

London feeds in use: weather at EGLL, the 48-hour forecast, CAMS air quality, Met Office warnings for London and the South East, Santander Cycles, TfL line status, the Environment Agency Thames gauge at Westminster, worldwide FIRMS fire detections, a Safecast watch, NOAA space weather, England bank holidays, and mapped landmarks. NWS alerts, NEXRAD radar, AirNow monitors, USGS gauges and ACIS climate records cover the United States and stay off. TfL live vehicle positions are not a public Unified API feed. Bus Open Data vehicle positions need a key.

Worldwide feeds: aircraft, ships, Open-Meteo, sky, earthquakes and iNaturalist.

Privacy: no named people, no 311 street addresses, no camera video.

## Other cities

A city is one folder, `cities/<id>/`. To start yours, follow [docs/NEW_CITY.md](docs/NEW_CITY.md). The engine default remains Boston when `CITY` is unset; this fork sets London in `.env.example`, the Dockerfile and Compose.

Keep the OpenStreetMap attribution with the tiles. The default aircraft feed is for personal, non-commercial use.

About still shows **Built on Living Boston** and **Part of Living World**. That credit is how people find the other places.

## Using it

Drag to pan, right-drag to turn and tilt, scroll to zoom. On touch, pinch and twist. Click anything; double-click a vehicle to ride along.
`/` search · `L` layers · `P` places · `T` time and playback · `M` ambient · `H` hide interface · `?` about

## Known limits

- Building heights come from mapped values or from the kind of building. Trees, lit windows and some street detail are stylized.
- TfL live vehicles are not published on the Unified API. Arrival predictions are not drawn as moving trains. Bus Open Data needs a key.
- The Thames gauge is metres above Ordnance Datum. The scene uses a scaled anomaly from mid-tide.
- No NWS alerts, no NEXRAD radar, and no live TfL map.

## Development

`npm test` · `npm run typecheck` · `CITY=london npm run probe -- 'santander|tfl|tide|weather|firms' 20`

Code is [MIT](LICENSE). Data keeps its own licenses. Not affiliated with or endorsed by Transport for London, the Environment Agency or any data provider. Not for navigation or safety decisions.
