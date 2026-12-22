import { defineAdapter } from '../../../../server/src/core/adapter.ts';

const CHECKED = Date.parse('2026-12-22T12:00:00Z');
const VENUES = [
  { key: 'westminster', name: 'Palace of Westminster', kind: 'landmark', lat: 51.4995, lon: -0.1248 },
  { key: 'tower-of-london', name: 'Tower of London', kind: 'landmark', lat: 51.5081, lon: -0.0759 },
  { key: 'tower-bridge', name: 'Tower Bridge', kind: 'landmark', lat: 51.5055, lon: -0.0754 },
  { key: 'st-pauls', name: "St Paul's Cathedral", kind: 'landmark', lat: 51.5138, lon: -0.0984 },
  { key: 'the-shard', name: 'The Shard', kind: 'landmark', lat: 51.5045, lon: -0.0865 },
  { key: 'london-eye', name: 'London Eye', kind: 'landmark', lat: 51.5033, lon: -0.1196 },
  { key: 'buckingham-palace', name: 'Buckingham Palace', kind: 'landmark', lat: 51.5014, lon: -0.1419 },
  { key: 'canada-square', name: 'One Canada Square', kind: 'landmark', lat: 51.5049, lon: -0.0195 },
];

/** Central London landmarks. Points are mapped locations. */
export default defineAdapter({
  id: 'venues',
  intervalMs: 24 * 3600e3,
  async poll(ctx) {
    ctx.setEntities(VENUES.map((v) => ({
      id: 'venues:' + v.key, kind: 'venue' as const, source: 'venues', label: v.name, lat: v.lat, lon: v.lon, t: CHECKED, basis: 'observed' as const,
      props: { venue: v.key, kind: v.kind },
    })));
  },
});
