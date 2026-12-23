# Data sources

Generated 2026-12-23 11:05 UTC by `npm run registry` from the registry files. Do not edit by hand; edit the registry.

**36 sources investigated.** 24 integrated with no credentials, 5 integrated but waiting for a key, 1 baked into the city, 0 verified but not integrated, 0 restricted by terms or access, 6 unavailable, 0 rejected.

Classes: *live*, *near-real-time*, *scheduled*, *historical*, *static*, *simulated*. "Age" is how old the newest observation was when we last heard from the source. Full fields (endpoints, limits, licenses, caveats) are in the registry files and in the app under data sources.

## Waiting for a key

| Source | What it adds | To activate |
|---|---|---|
| Bus Open Data Service vehicle positions | GTFS-realtime / SIRI-VM | API key |
| Birds | JSON | EBIRD_API_KEY |
| AIS Stream | AIS position and static messages over websocket | AISSTREAM_API_KEY (free at aisstream.io) |
| AISHub data exchange | Latest vessel positions JSON | AISHUB_USERNAME (run and share an AIS receiver) |
| Cloudflare Radar outages | JSON | CLOUDFLARE_RADAR_TOKEN |

## Integrated (24)

| Source | Provider | Class | State | Age | Response | License | Known limitations |
|---|---|---|---|---|---|---|---|
| [AQI, pollutants and UV](https://open-meteo.com/en/docs/air-quality-api) | CAMS via Open-Meteo | near-real-time | – | – | – | CAMS via Open-Meteo CC BY 4.0 | Model concentrations, not a London Air monitor. AirNow does not cover the United Kingdom. |
| [Safecast air](https://safecast.org/) | Safecast / Blues Airnote | near-real-time | – | – | – | Safecast ingest CC BY-NC; Airnote CC0 | Pins appear only when a PM reading inside the city is newer than 14 days. The public Safecast ingest dump ends in July 2024; recent devices… |
| [Live aircraft positions (adsb.fi, fallback adsb.lol)](https://github.com/adsbfi/opendata) | adsb.fi / adsb.lol | live | – | – | ~0.2 s HTTP, position a… | adsb.fi: personal, non-commercial use, must cite and link a… | PIA, LADD, military, government, police, medical and unowned rotorcraft are withheld. Private aircraft carry a salted id and no registratio… |
| [England public holidays](https://date.nager.at/api) | Nager.Date | scheduled | – | – | – | Nager.Date public holiday API; credit Nager.Date | Scotland, Wales and Northern Ireland days are left out by the GB-ENG county filter. |
| [London landmarks](https://www.openstreetmap.org/) | OpenStreetMap locations | static | – | – | – | Locations from OpenStreetMap (ODbL) | Points only. No live occupancy or ticket feed. |
| [Earthquakes](https://earthquake.usgs.gov/fdsnws/event/1/) | USGS | live | – | – | 0.29 s | US Government work, public domain | Small events can appear hours later, after review. |
| [Campus network visibility](https://stat.ripe.net/) | RIPEstat | near-real-time | – | – | – | RIPEstat terms | Updated every 8 h, so it will not catch short outages. Cities without named networks publish an empty routing reading. |
| [Internet outage signals](https://ioda.inetintel.cc.gatech.edu/) | IODA, Georgia Tech | near-real-time | – | – | – | copyright Georgia Tech, data license unclear | Responses carry "All Rights Reserved" and no data license was found. The related software is licensed for academic use. Get permission befo… |
| [Internet probes online](https://atlas.ripe.net/docs/apis/) | RIPE NCC | live | – | – | – | RIPE Atlas terms | Counts only: probe descriptions can identify volunteers, so they are not requested. |
| [FIRMS fire detections](https://firms.modaps.eosdis.nasa.gov/) | NASA FIRMS | near-real-time | – | – | – | NASA FIRMS public data; credit NASA FIRMS | Satellite hotspots, not confirmed fires. Low-confidence hits are dropped. |
| [Wildlife seen in the last 48 h](https://api.inaturalist.org/v2/docs/) | iNaturalist | near-real-time | – | – | 0.69 to 1.2 s | per observation, mostly CC BY-NC | People excluded by taxon. Positions rounded to 100 m, obscured ones to 0.1 degree and kept obscured. No observer names; photos only when CC… |
| [Safecast radiation](https://api.safecast.org/) | Safecast | live | – | – | – | CC0 | Pins appear only when a reading inside the city is recent. A city that rejects this source replaces the record. |
| [Asteroid close approaches](https://ssd-api.jpl.nasa.gov/doc/cad.html) | NASA JPL CNEOS | scheduled | – | – | 0.36 to 0.64 s | US Government work, public domain | Sizes are a range inferred from brightness. |
| [Kp, aurora, flares, solar wind](https://www.swpc.noaa.gov/products) | NOAA SWPC | live | – | – | – | US Government work, public domain | Aurora notices use the city's Kp threshold. Products may arrive as objects or as arrays of arrays. |
| [Moon, planets, meteor showers, eclipses](https://www.imo.net/) | Computed (Meeus; JPL approximate elemen… | scheduled | – | – | – | own computation | Moon 0.02 degree, planets a few arcminutes; planet magnitudes rough. |
| [Satellites overhead and ISS/Tiangong/Hubble passes](https://celestrak.org/NORAD/documentation/gp-data-formats.php) | CelesTrak + local SGP4 | live | – | – | 0.46 to 3.8 s | free, credit CelesTrak (as commonly published by the provid… | Basis is estimated. Near-Earth orbits only. Elements refreshed every 6 h (limit 1 per 2 h). Reboosts shift passes by seconds to minutes unt… |
| [Santander Cycles docks](https://api.tfl.gov.uk/) | Transport for London | live | – | – | – | TfL Open Data; credit Transport for London | Dock counts only. Hired bikes are not tracked. |
| [TfL line status](https://api.tfl.gov.uk/) | Transport for London | live | – | – | – | TfL Open Data; credit Transport for London | Line-level status, not vehicle positions. Good Service lines are omitted. |
| [TfL rail stations](https://api.tfl.gov.uk/) | Transport for London | static | – | – | – | TfL Open Data; credit Transport for London | Platforms and entrances are dropped. Arrival predictions are not attached yet. |
| [Open Waters AIS](https://openwaters.io/api/ais/) | Open Waters | live | – | – | median 40 s, 90% under … | Free personal use, beta, no SLA. Volunteer-receiver data CC… | Depends on volunteer receivers near the harbor; one station supplies most positions. Aids to navigation and base stations are dropped. Boat… |
| [Thames tide at Westminster](https://environment.data.gov.uk/flood-monitoring/doc/reference) | Environment Agency flood monitoring | near-real-time | – | – | – | Open Government Licence v3.0 | The gauge is metres above Ordnance Datum. The scene uses a scaled anomaly from mid-tide so a spring tide does not drown the model. |
| [48 h forecast and 10 day history](https://open-meteo.com/en/docs) | Open-Meteo | scheduled | – | – | – | Open-Meteo CC BY 4.0 non-commercial | Forecast values are model output. US climate records are not used. |
| [Current weather at Heathrow](https://aviationweather.gov/data/api/) | aviationweather.gov + Open-Meteo | live | – | – | – | aviationweather.gov public METAR; Open-Meteo CC BY 4.0, non… | NWS station pages do not cover the United Kingdom. The newest METAR wins; Open-Meteo fills upper cloud and precipitation. |
| [Met Office warnings for London and the South East](https://www.metoffice.gov.uk/weather/warnings-and-advice/uk-warnings) | Met Office | live | – | – | – | Crown copyright; Met Office warnings RSS | Regional warnings, not street-level nowcasts. An empty channel means no warning is in force. |

## Baked into the city (1)

| Source | Provider | License | Result | Limitations |
|---|---|---|---|---|
| [Rail route lines](https://www.openstreetmap.org/) | OpenStreetMap contributors / Geofabrik | OpenStreetMap ODbL | Route relations supply coloured Underground, DLR, Overground, Elizabeth line and tram lines, with National Rail collapsed to one … | Geometry follows mapped tracks. Northern line black is lifted so the night map still shows it. |

## Unavailable (6)

| Source | Provider | Tested | Why |
|---|---|---|---|
| [AirNow monitoring sites](https://docs.airnowapi.org/docs/HourlyDataFactSheet.pdf) | EPA AirNow | 2026-12-22: AirNow hourly files list US sites. London bounds hold none. | The city adapter draws no AirNow pins. London Air station reads are not wired here. |
| [Daily climate normals](https://www.rcc-acis.org/docs_webservices.html) | NOAA ACIS | 2026-12-22: ACIS is a US station service. The city file names no normals station. | Skipped. No public daily climate-normal series for EGLL is wired here. |
| [TfL live vehicle positions](https://api.tfl.gov.uk/) | Transport for London | 2026-12-22: Line arrivals returned predictions with vehicle ids and station names. No public GPS vehicle-position feed was found … | Arrival predictions are not drawn as moving vehicles. Coloured lines come from OpenStreetMap route relations at bake time. |
| [NEXRAD composite frames](https://mesonet.agron.iastate.edu/ogc/) | Iowa Environmental Mesonet | 2026-12-22: NEXRAD composites stop at the United States. London is outside that mosaic. | The radar layer stays empty. Met Office rain radar is not wired here. |
| [NWS local storm reports](https://mesonet.agron.iastate.edu/GIS/apps/rview/warnings.phtml) | Iowa Environmental Mesonet | 2026-12-22: The city file names no NWS storm offices, so the engine feed stays idle. | US spotter reports only. |
| [NWS watches, warnings and advisories](https://www.weather.gov/documentation/services-web-api) | National Weather Service | 2026-12-22: HTTP 400: point 51.508,-0.128 is out of bounds for api.weather.gov. | Met Office warnings are a separate feed. |
