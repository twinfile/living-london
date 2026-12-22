import { eaFloodLatest, fill, SOURCES } from '@twinfile/feeds';
import { defineAdapter } from '../../../../server/src/core/adapter.ts';
import { readings } from '../../../../server/src/adapters/env/_readings.ts';

/** Thames tide at Westminster. Environment Agency station 0006, 15-minute tidal level in metres AOD. */
export const AT = { lat: 51.501216, lon: -0.12385 };
export const MID_AOD = 1.5;
const MEASURE = '0006-level-tidal_level-i-15_min-mAOD';

export default defineAdapter({
  id: 'tide-westminster',
  intervalMs: 6 * 60e3,
  staleAfterMs: 45 * 60e3,
  async poll(ctx) {
    const rec = await eaFloodLatest({ measure: MEASURE, station: '0006', timeoutMs: 40_000 });
    const prev = ctx.cacheGet<{ t: number; level: number }>('prev');
    const rate = prev && rec.t > prev.t ? (rec.value - prev.level) / ((rec.t - prev.t) / 3600e3) : 0;
    ctx.cacheSet('prev', { t: rec.t, level: rec.value }, 6 * 3600e3);
    const trend = Math.abs(rate) < 0.05 ? 'steady' : rate > 0 ? 'rising' : 'falling';
    // A spring tide at Westminster swings several metres. The scene uses a scaled anomaly from mid-tide.
    const levelMsl = +(((rec.value - MID_AOD) * 0.35).toFixed(2));
    ctx.env('tide', { levelMsl, levelAod: +rec.value.toFixed(3), trend, rateMPerH: +rate.toFixed(2), datum: 'mAOD', station: 'Environment Agency 0006 Thames at Westminster' }, rec.t, 'observed');
    ctx.setEntities([{
      id: 'tide-westminster:0006', kind: 'gauge', source: 'tide-westminster', basis: 'observed', label: 'Thames at Westminster', ...AT, t: rec.t,
      props: { readings: readings([['Water level', rec.value, 'm AOD'], ['Change', rate, 'm an hour']]), status: trend, url: fill(SOURCES.eaFlood.stationPage, { station: '0006' }, false) },
    }]);
  },
});
