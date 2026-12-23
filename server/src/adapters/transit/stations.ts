import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { defineAdapter } from '../../core/adapter.ts';
import { tilesDir } from '../../core/load.ts';
import { inBounds, type Entity } from '../../../../shared/model.ts';

interface BakedStation { id: string; name: string; lat: number; lon: number; color?: string | null; network?: string | null; lines?: string[]; names?: string[] }

/**
 * Rail and metro stations baked with the city (GTFS parent stations, or OpenStreetMap otherwise).
 * A city with a richer station API replaces this feed by using the same id.
 */
export default defineAdapter({
  id: 'transit-stations',
  intervalMs: 6 * 3600e3,
  staleAfterMs: 24 * 3600e3,
  async poll(ctx) {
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
    ctx.setEntities(out);
  },
});
