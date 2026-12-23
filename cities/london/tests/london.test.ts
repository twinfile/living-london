import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { loadAdapters, loadRegistry, tilesCity, tilesDir } from '../../../server/src/core/load.ts';
import { localTime } from '../../../server/src/core/adapter.ts';
import { decodeTile } from '../../../web/src/engine/codec.ts';
import { Intelligence } from '../../../server/src/intel/engine.ts';
import { Store } from '../../../server/src/core/store.ts';
import { RULES } from '../rules.ts';
import { MID_AOD } from '../adapters/env/water.ts';

describe('time', () => {
  it('parses times in London across GMT and BST', () => {
    expect(localTime('2026-01-15 19:05')).toBe(Date.parse('2026-01-15T19:05:00+00:00'));
    expect(localTime('2026-07-04T21:30:00')).toBe(Date.parse('2026-07-04T21:30:00+01:00'));
  });
});

describe('feeds', () => {
  it('does not load Boston, Chattanooga, Inglewood or Dubai feed ids', async () => {
    const ids = (await loadAdapters()).map((a) => a.id);
    expect(ids.filter((id) => /boston|mbta|bluebikes|logan|kbos|carta|chattanooga|inglewood|culvercity|metro-bikes|caltrans|dubai|careem|omdb/i.test(id))).toEqual([]);
    expect(ids).toEqual(expect.arrayContaining(['weather-now', 'weather-forecast', 'air-quality', 'radar', 'nws-alerts', 'metoffice-warnings', 'tide-westminster', 'santander-cycles', 'tfl-line-status', 'transit-stations', 'safecast', 'safecast-air', 'firms-fires', 'space-weather', 'us-holidays', 'venues']));
  });
  it('keeps TfL live vehicles and US-only feeds off the map', () => {
    const reg = loadRegistry();
    expect(reg.find((r) => r.id === 'tfl-vehicles')?.status).toBe('unavailable');
    expect(reg.find((r) => r.id === 'nws-alerts')?.status).toBe('unavailable');
    expect(reg.find((r) => r.id === 'bods-vehicles')?.status).toBe('needs-key');
  });
  it('treats mid-tide at Westminster as 1.5 m AOD', () => {
    expect(MID_AOD).toBe(1.5);
  });
  it('notices a strong geomagnetic storm, a holiday and a severe TfL delay', () => {
    const now = Date.parse('2026-12-25T12:00:00Z'), s = new Store();
    s.setEnv({ key: 'aurora', value: { kp: 7 }, t: now, source: 'space-weather', basis: 'observed' });
    s.setEvents('us-holidays', '', [{ id: 'us-holidays:2026-12-25:Christmas Day', kind: 'community', source: 'us-holidays', title: 'Christmas Day', t: now, start: Date.parse('2026-12-25T00:00:00Z'), end: Date.parse('2026-12-25T23:59:59Z'), severity: 0, basis: 'scheduled', props: { allDay: true } }]);
    s.setEvents('tfl-line-status', '', [{ id: 'tfl-line-status:district:Severe Delays', kind: 'transit-alert', source: 'tfl-line-status', title: 'District: Severe Delays', t: now, severity: 2, basis: 'observed', props: {} }]);
    new Intelligence(s, null, RULES).tick(now);
    expect([...s.observations.values()].map((o) => o.id)).toEqual(expect.arrayContaining(['aurora', 'holiday:us-holidays:2026-12-25:Christmas Day', 'tfl:tfl-line-status:district:Severe Delays']));
  });
});

const city = tilesDir();
describe.skipIf(!existsSync(city + '/meta.json') || tilesCity() !== 'london')('baked city', () => {
  it('draws the London Eye as a wheel above the old 120 m building clip', () => {
    const z = gunzipSync(readFileSync(city + '/b/0_-1.bin.gz'));
    const { head, s } = decodeTile(z.buffer.slice(z.byteOffset, z.byteOffset + z.byteLength) as ArrayBuffer);
    expect(head.names).toContain('London Eye');
    const info = s.info as Int16Array;
    let top = 0;
    for (let i = 0; i < info.length; i += 7) top = Math.max(top, info[i + 5] / 4);
    expect(top).toBeGreaterThan(130);
    const zs = new Set<number>();
    for (let i = 1; i < s.p.length; i += 4) zs.add(s.p[i]);
    expect(zs.size).toBeGreaterThan(24);
  });
  it('draws coloured Underground, DLR and Elizabeth line routes', () => {
    const shapes = JSON.parse(readFileSync(city + '/shapes.json', 'utf8')) as { rail: Record<string, { name: string; color: string; type: string; lines: unknown[] }> };
    const names = Object.values(shapes.rail).map((r) => r.name + ' ' + r.color);
    expect(Object.keys(shapes.rail).length).toBeGreaterThan(15);
    expect(Object.keys(shapes.rail).length).toBeLessThan(80);
    expect(names.some((n) => /Central/i.test(n))).toBe(true);
    expect(names.some((n) => /Victoria/i.test(n))).toBe(true);
    expect(names.some((n) => /DLR|Elizabeth/i.test(n))).toBe(true);
    expect(Object.values(shapes.rail).some((r) => /Elizabeth/i.test(r.name) && r.type === 'subway')).toBe(true);
    expect(Object.values(shapes.rail).every((r) => /^#[0-9a-f]{6}$/i.test(r.color) && r.lines.length)).toBe(true);
    const stations = JSON.parse(readFileSync(city + '/stations.json', 'utf8')) as { id: string; lat: number; lon: number }[];
    expect(stations.length).toBeGreaterThan(100);
  });
});
