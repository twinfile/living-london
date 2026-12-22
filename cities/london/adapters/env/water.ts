import { defineAdapter } from '../../../../server/src/core/adapter.ts';
import { readings } from '../../../../server/src/adapters/env/_readings.ts';

/** Thames tide at Westminster. Environment Agency station 0006, 15-minute tidal level in metres AOD. */
export const AT = { lat: 51.501216, lon: -0.12385 };
export const MID_AOD = 1.5;
const URL = 'https://environment.data.gov.uk/flood-monitoring/id/measures/0006-level-tidal_level-i-15_min-mAOD/readings?latest';
const PAGE = 'https://environment.data.gov.uk/flood-monitoring/id/stations/0006';

export default defineAdapter({
  id: 'tide-westminster',
  intervalMs: 6 * 60e3,
  staleAfterMs: 45 * 60e3,
  async poll(ctx) {
    const j = await ctx.json<{ items?: { dateTime?: string; value?: number }[] }>(URL, { timeoutMs: 40_000 });
    const row = j.items?.[0], level = row?.value, t = Date.parse(row?.dateTime ?? '');
    if (level == null || !Number.isFinite(level) || !Number.isFinite(t)) throw new Error('Environment Agency Westminster reading missing');
    const prev = ctx.cacheGet<{ t: number; level: number }>('prev');
    const rate = prev && t > prev.t ? (level - prev.level) / ((t - prev.t) / 3600e3) : 0;
    ctx.cacheSet('prev', { t, level }, 6 * 3600e3);
    const trend = Math.abs(rate) < 0.05 ? 'steady' : rate > 0 ? 'rising' : 'falling';
    // A spring tide at Westminster swings several metres. The scene uses a scaled anomaly from mid-tide.
    const levelMsl = +(((level - MID_AOD) * 0.35).toFixed(2));
    ctx.env('tide', { levelMsl, levelAod: +level.toFixed(3), trend, rateMPerH: +rate.toFixed(2), datum: 'mAOD', station: 'Environment Agency 0006 Thames at Westminster' }, t, 'observed');
    ctx.setEntities([{
      id: 'tide-westminster:0006', kind: 'gauge', source: 'tide-westminster', basis: 'observed', label: 'Thames at Westminster', ...AT, t,
      props: { readings: readings([['Water level', level, 'm AOD'], ['Change', rate, 'm an hour']]), status: trend, url: PAGE },
    }]);
  },
});
