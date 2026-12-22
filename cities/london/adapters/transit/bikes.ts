import { SOURCES, tflBikePoints } from '@twinfile/feeds';
import { defineAdapter } from '../../../../server/src/core/adapter.ts';
import { BOUNDS, type Entity } from '../../../../shared/model.ts';

/** Santander Cycles docks, from the TfL BikePoint list. */
export default defineAdapter({
  id: 'santander-cycles',
  intervalMs: 60e3,
  async poll(ctx) {
    const rows = await tflBikePoints({ bounds: BOUNDS });
    const now = Date.now(), out: Entity[] = [];
    for (const row of rows) {
      const installed = row.installed !== false, locked = row.locked === true;
      out.push({
        id: 'santander-cycles:' + row.id.replace(/^tfl-bike:/, ''), kind: 'bikeshare', source: 'santander-cycles',
        label: row.name, lat: row.lat, lon: row.lon, t: now, basis: 'observed', expires: now + 15 * 60e3,
        props: { bikes: row.bikes, ebikes: row.ebikes, docks: row.docks, capacity: row.capacity, status: !installed || locked ? 'Out of service' : undefined, url: SOURCES.tfl.bikePage },
      });
    }
    if (!out.length) throw new Error('no Santander Cycles stations in bounds');
    ctx.setEntities(out);
  },
});
