import { defineAdapter } from '../../../../server/src/core/adapter.ts';
import { inBounds, type Entity } from '../../../../shared/model.ts';

const URL = 'https://api.tfl.gov.uk/BikePoint';
const PAGE = 'https://tfl.gov.uk/modes/cycling/santander-cycles';
const prop = (row: { additionalProperties?: { key?: string; value?: string }[] }, key: string) => row.additionalProperties?.find((p) => p.key === key)?.value;
const num = (v: string | undefined) => { const n = Number(v); return Number.isFinite(n) ? n : 0; };

/** Santander Cycles docks, from the TfL BikePoint list. */
export default defineAdapter({
  id: 'santander-cycles',
  intervalMs: 60e3,
  async poll(ctx) {
    const rows = await ctx.json<{ id?: string; commonName?: string; lat?: number; lon?: number; additionalProperties?: { key?: string; value?: string }[] }[]>(URL);
    const now = Date.now(), out: Entity[] = [];
    for (const row of rows) {
      if (row.lat == null || row.lon == null || !inBounds(row.lat, row.lon)) continue;
      const bikes = num(prop(row, 'NbBikes')), ebikes = num(prop(row, 'NbEBikes')), docks = num(prop(row, 'NbEmptyDocks')), capacity = num(prop(row, 'NbDocks'));
      const installed = prop(row, 'Installed') !== 'false', locked = prop(row, 'Locked') === 'true';
      out.push({
        id: 'santander-cycles:' + String(row.id ?? '').replace(/^BikePoints_/, ''), kind: 'bikeshare', source: 'santander-cycles',
        label: row.commonName ?? 'Santander Cycles', lat: row.lat, lon: row.lon, t: now, basis: 'observed', expires: now + 15 * 60e3,
        props: { bikes, ebikes, docks, capacity, status: !installed || locked ? 'Out of service' : undefined, url: PAGE },
      });
    }
    if (!out.length) throw new Error('no Santander Cycles stations in bounds');
    ctx.setEntities(out);
  },
});
