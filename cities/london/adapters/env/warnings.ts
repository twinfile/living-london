import { defineAdapter, plain } from '../../../../server/src/core/adapter.ts';
import { CENTER, type CityEvent } from '../../../../shared/model.ts';

const URL = 'https://www.metoffice.gov.uk/public/data/PWSCache/WarningsRSS/Region/se';
const PAGE = 'https://www.metoffice.gov.uk/weather/warnings-and-advice/uk-warnings';
const item = (xml: string, tag: string) => xml.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, 'i'))?.[1]?.replace(/<!\[CDATA\[|\]\]>/g, '').trim();
const severityOf = (title: string): 0 | 1 | 2 | 3 => /red/i.test(title) ? 3 : /amber/i.test(title) ? 2 : /yellow/i.test(title) ? 1 : 1;

/** Met Office warnings for London and South East England. */
export default defineAdapter({
  id: 'metoffice-warnings',
  intervalMs: 5 * 60e3,
  staleAfterMs: 30 * 60e3,
  async poll(ctx) {
    const xml = await ctx.text(URL);
    const blocks = xml.match(/<item[\s\S]*?<\/item>/gi) ?? [];
    const now = Date.now(), ev: CityEvent[] = [];
    for (const block of blocks) {
      const title = plain(item(block, 'title') ?? '', 180); if (!title) continue;
      const link = item(block, 'link') ?? PAGE, guid = item(block, 'guid') ?? title;
      const t = Date.parse(item(block, 'pubDate') ?? '') || now;
      ev.push({
        id: 'metoffice-warnings:' + guid.replace(/\W+/g, '-').slice(0, 80), kind: 'weather-alert', source: 'metoffice-warnings',
        title, detail: plain(item(block, 'description') ?? '', 700) || undefined,
        lat: CENTER.lat, lon: CENTER.lon, place: 'London and South East England', t, severity: severityOf(title),
        basis: 'observed', url: link, expires: now + 6 * 3600e3, props: { region: 'se' },
      });
    }
    ctx.setEvents(ev);
  },
});
