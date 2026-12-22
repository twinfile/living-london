# Data licenses and attribution

The MIT license covers the code in this repository. It does not cover data. Every source keeps its own terms; the full record for each
is in `cities/london/registry/*.json` and summarized in [DATA_SOURCES.md](cities/london/DATA_SOURCES.md).

## The baked city

The downloadable city tiles combine several datasets. Because they include OpenStreetMap and Overture data, **the tile package is
offered under the [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/)**. Keep this attribution with it:

- © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) (ODbL): streets, rail, land use, inland water, places
- [Overture Maps Foundation](https://overturemaps.org/) (ODbL): building footprints, coastline
- Terrain Tiles (Mapzen, AWS Open Data): terrain

## Live feeds with conditions

| Source | Condition |
|---|---|
| adsb.fi (aircraft) | Personal, non-commercial use, with citation and link. `AIRCRAFT_PROVIDER=adsb.lol` switches to ODbL data. |
| Open-Meteo (weather, air and marine models) | CC BY 4.0, free tier is non-commercial |
| Transport for London (Santander Cycles, line status) | TfL Open Data; credit Transport for London |
| Environment Agency (Thames at Westminster) | Open Government Licence v3.0 |
| Met Office warnings | Crown copyright |
| Open Waters AIS (ships) | Free for personal use; commercial use by arrangement. Credit Open Waters AIS (openwaters.io/ais) and, for partner data, AISHub (aishub.net). Volunteer-receiver data is CC0 and the aggregate ODbL. Not for navigation. |
| iNaturalist | Observations carry their observers' licenses; only facts and links are shown |
| Venue coordinates | From OpenStreetMap (ODbL) |

## Not used

Sources whose terms or access controls rule this use out are recorded as `restricted` in the registry and are not contacted. TfL live vehicle positions stay off: there is no public Unified API GPS feed. Bus Open Data vehicle positions need a key.

Living London is an independent experiment, not affiliated with or endorsed by Transport for London, the Environment Agency or any data provider.
Names and marks belong to their owners.
