import { SOURCES, tflLineStatus } from '@twinfile/feeds';
import { defineAdapter, plain } from '../../../../server/src/core/adapter.ts';
import { CENTER, type CityEvent } from '../../../../shared/model.ts';

/** TfL line status for Underground, DLR, Overground, Elizabeth line and tram. */
export default defineAdapter({
  id: 'tfl-line-status',
  intervalMs: 60e3,
  staleAfterMs: 10 * 60e3,
  async poll(ctx) {
    const rows = await tflLineStatus();
    const now = Date.now(), ev: CityEvent[] = rows.map((row) => ({
      id: 'tfl-line-status:' + row.line + ':' + row.status, kind: 'transit-alert', source: 'tfl-line-status',
      title: `${row.name}: ${row.status}`, detail: plain(row.reason ?? '', 400) || undefined,
      lat: CENTER.lat, lon: CENTER.lon, t: now, start: row.start, end: row.end, severity: row.severity, basis: 'observed',
      url: SOURCES.tfl.statusPage, expires: now + 10 * 60e3, props: { line: row.line, status: row.status },
    }));
    ctx.setEvents(ev);
  },
});
