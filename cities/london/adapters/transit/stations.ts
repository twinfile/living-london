import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { defineAdapter } from '../../../../server/src/core/adapter.ts';
import { tilesDir } from '../../../../server/src/core/load.ts';
import { inBounds, type Entity } from '../../../../shared/model.ts';

/** Official TfL colours, keyed by Unified API line id. Northern is lifted so the night map still shows it. */
const COLOR: Record<string, string> = {
  bakerloo: '#B36305', central: '#E32017', circle: '#FFD300', district: '#00782A', 'hammersmith-city': '#F3A9BB',
  jubilee: '#A0A5A9', metropolitan: '#9B0056', northern: '#4a4a4a', piccadilly: '#003688', victoria: '#0098D4',
  'waterloo-city': '#95CDBA', dlr: '#00A4A7', elizabeth: '#6950A1', tram: '#84B817',
  liberty: '#5D6061', lioness: '#FAA61A', mildmay: '#0077AD', suffragette: '#5BBD72', weaver: '#823A62', windrush: '#ED1B00',
};
const KEEP = new Set(['NaptanMetroStation', 'NaptanRailStation', 'TransportInterchange']);
const MODES = 'tube,dlr,overground,elizabeth-line,tram';

interface Stop {
  id?: string; naptanId?: string; stationNaptan?: string; commonName?: string; lat?: number; lon?: number;
  stopType?: string; modes?: string[]; lines?: { id?: string; name?: string }[];
}
interface BakedStation { id: string; name: string; lat: number; lon: number; color?: string | null; network?: string | null; lines?: string[]; names?: string[] }

function bakedStations(): Entity[] {
  let rows: BakedStation[] = [];
  try { rows = JSON.parse(readFileSync(join(tilesDir(), 'stations.json'), 'utf8')); } catch { rows = []; }
  const now = Date.now(), out: Entity[] = [];
  for (const s of rows) {
    if (!s?.id || !Number.isFinite(s.lat) || !Number.isFinite(s.lon) || !inBounds(s.lat, s.lon)) continue;
    out.push({
      id: 'transit-stations:' + s.id, kind: 'station', source: 'transit-stations', label: s.name || s.id,
      lat: s.lat, lon: s.lon, t: now, basis: 'scheduled',
      props: { stopId: s.id, color: s.color || undefined, names: s.names, lines: s.lines, network: s.network || undefined },
    });
  }
  return out;
}

function tflStations(stops: Stop[]): Entity[] {
  const now = Date.now(), seen = new Set<string>(), out: Entity[] = [];
  for (const s of stops) {
    if (!KEEP.has(s.stopType ?? '') || s.lat == null || s.lon == null || !inBounds(s.lat, s.lon)) continue;
    const id = s.stationNaptan || s.naptanId || s.id;
    if (!id || seen.has(id)) continue;
    seen.add(id);
    const lines = (s.lines ?? []).map((l) => l.id).filter((x): x is string => !!x);
    const names = (s.lines ?? []).map((l) => l.name || l.id).filter((x): x is string => !!x);
    const colors = [...new Set(lines.map((l) => COLOR[l]).filter(Boolean))];
    out.push({
      id: 'transit-stations:' + id, kind: 'station', source: 'transit-stations',
      label: (s.commonName ?? id).replace(/ (Underground|Rail|DLR) Station$/i, ''),
      lat: s.lat, lon: s.lon, t: now, basis: 'observed',
      props: { stopId: id, lines, names, colors, color: colors[0], modes: s.modes },
    });
  }
  return out;
}

/** Underground, DLR, Overground, Elizabeth line and tram stations. Baked stops paint first; TfL replaces them when the StopPoint list arrives. */
export default defineAdapter({
  id: 'transit-stations',
  intervalMs: 6 * 3600e3,
  staleAfterMs: 24 * 3600e3,
  async poll(ctx) {
    const baked = bakedStations();
    if (baked.length) ctx.setEntities(baked);
    try {
      const body = await ctx.json<{ stopPoints?: Stop[] }>(`https://api.tfl.gov.uk/StopPoint/Mode/${MODES}`, { timeoutMs: 90e3, maxBytes: 40e6 });
      const live = tflStations(body.stopPoints ?? []);
      if (!live.length) throw new Error('no TfL stations in bounds');
      ctx.setEntities(live);
    } catch (e) {
      if (!baked.length) throw e;
      ctx.log(`TfL stations unavailable, using ${baked.length} baked stations`);
    }
  },
});
