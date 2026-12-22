import { defineAdapter, plain } from '../../../../server/src/core/adapter.ts';
import { CENTER, type CityEvent } from '../../../../shared/model.ts';

const URL = 'https://api.tfl.gov.uk/Line/Mode/tube,dlr,overground,elizabeth-line,tram/Status';
const PAGE = 'https://tfl.gov.uk/tube-dlr-overground/status/';
const severityOf = (text: string): 0 | 1 | 2 | 3 => /suspend|closed|closure/i.test(text) ? 3 : /severe/i.test(text) ? 2 : /minor|reduced|delay|part/i.test(text) ? 1 : 0;

/** TfL line status for Underground, DLR, Overground, Elizabeth line and tram. */
export default defineAdapter({
  id: 'tfl-line-status',
  intervalMs: 60e3,
  staleAfterMs: 10 * 60e3,
  async poll(ctx) {
    const rows = await ctx.json<{ id?: string; name?: string; lineStatuses?: { statusSeverityDescription?: string; reason?: string; validityPeriods?: { fromDate?: string; toDate?: string; isNow?: boolean }[] }[] }[]>(URL);
    const now = Date.now(), ev: CityEvent[] = [];
    for (const line of rows) {
      for (const st of line.lineStatuses ?? []) {
        const text = st.statusSeverityDescription ?? '';
        if (!text || /^good service$/i.test(text)) continue;
        const period = (st.validityPeriods ?? []).find((p) => p.isNow) ?? st.validityPeriods?.[0];
        const start = Date.parse(period?.fromDate ?? '') || now, end = Date.parse(period?.toDate ?? '') || undefined;
        ev.push({
          id: 'tfl-line-status:' + (line.id ?? line.name) + ':' + text, kind: 'transit-alert', source: 'tfl-line-status',
          title: `${line.name ?? line.id}: ${text}`, detail: plain(st.reason ?? '', 400) || undefined,
          lat: CENTER.lat, lon: CENTER.lon, t: now, start, end, severity: severityOf(text), basis: 'observed',
          url: PAGE, expires: now + 10 * 60e3, props: { line: line.id, status: text },
        });
      }
    }
    ctx.setEvents(ev);
  },
});
