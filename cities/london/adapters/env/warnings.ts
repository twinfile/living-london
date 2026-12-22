import { metOfficeWarnings, SOURCES } from '@twinfile/feeds';
import { defineAdapter, plain } from '../../../../server/src/core/adapter.ts';
import { CENTER, type CityEvent } from '../../../../shared/model.ts';

/** Met Office warnings for London and South East England. */
export default defineAdapter({
  id: 'metoffice-warnings',
  intervalMs: 5 * 60e3,
  staleAfterMs: 30 * 60e3,
  async poll(ctx) {
    const rows = await metOfficeWarnings({ region: 'se' });
    const ev: CityEvent[] = rows.map((row) => ({
      id: 'metoffice-warnings:' + row.id.replace(/^metoffice:/, ''), kind: 'weather-alert', source: 'metoffice-warnings',
      title: plain(row.event, 180), detail: plain(row.description ?? '', 700) || undefined,
      lat: CENTER.lat, lon: CENTER.lon, place: 'London and South East England', t: row.t, severity: row.severity,
      basis: 'observed', url: row.url ?? SOURCES.metoffice.warningsPage, expires: row.t + 6 * 3600e3, props: { region: 'se' },
    }));
    ctx.setEvents(ev);
  },
});
