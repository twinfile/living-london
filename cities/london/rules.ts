import type { Rule } from '../../server/src/intel/engine.ts';

export const RULES: Rule[] = [
  { id: 'weather', run(c) {
    const w = c.env('weather');
    if (w?.tempC != null && (w.gustMps ?? 0) > 13.4) c.emit({ id: 'wind', kind: 'weather', text: `${Math.round(w.tempC)}°C with gusts to ${Math.round(w.gustMps * 3.6)} km/h at Heathrow.`, certainty: 'observed', lat: 51.4707, lon: -0.4599, weight: 0.55, sources: ['weather-now'] });
    if (w?.tempC != null && w.tempC <= 0) c.emit({ id: 'frost', kind: 'weather', text: `${Math.round(w.tempC)}°C at Heathrow.`, certainty: 'observed', lat: 51.4707, lon: -0.4599, weight: 0.5, sources: ['weather-now'] });
  } },
  { id: 'alerts', run(c) {
    const alerts = c.events('weather-alert').filter((e) => e.source === 'metoffice-warnings' && e.severity >= 2 && (!e.end || e.end > c.now));
    if (alerts[0]) c.emit({ id: 'metoffice:' + alerts[0].id, kind: 'weather', text: alerts[0].title, certainty: 'observed', lat: alerts[0].lat, lon: alerts[0].lon, weight: 0.9, evidence: alerts.slice(0, 3), sources: ['metoffice-warnings'] });
  } },
  { id: 'air', run(c) {
    const a = c.env('air'); if (a?.aqi != null && a.aqi > 100) c.emit({ id: 'aqi', kind: 'weather', text: `Air quality near London is ${a.category ?? 'unhealthy'} (AQI ${a.aqi}).`, certainty: a.stations?.length ? 'observed' : 'inferred', weight: 0.7, sources: ['air-quality'] });
  } },
  { id: 'tide', run(c) {
    const t = c.env('tide'); if (t?.levelAod == null) return;
    if (t.levelAod >= 3.6) c.emit({ id: 'high-tide', kind: 'flood', text: `The Thames at Westminster is ${t.levelAod.toFixed(2)} m AOD, ${t.trend ?? 'high'}.`, certainty: 'observed', lat: 51.501216, lon: -0.12385, weight: 0.6, sources: ['tide-westminster'] });
  } },
  { id: 'transit', run(c) {
    const alerts = c.events('transit-alert').filter((e) => e.source === 'tfl-line-status' && e.severity >= 2);
    if (alerts[0]) c.emit({ id: 'tfl:' + alerts[0].id, kind: 'transit', text: alerts[0].title, certainty: 'observed', weight: 0.7, evidence: alerts.slice(0, 4), sources: ['tfl-line-status'] });
  } },
  { id: 'fire', run(c) {
    const fires = c.events('fire').filter((e) => e.source === 'firms-fires');
    if (fires[0]) c.emit({ id: 'firms', kind: 'weather', text: `${fires.length === 1 ? 'A satellite fire detection is' : fires.length + ' satellite fire detections are'} inside the city bounds.`, certainty: 'observed', lat: fires[0].lat, lon: fires[0].lon, weight: 0.75, evidence: fires.slice(0, 4), sources: ['firms-fires'] });
  } },
  { id: 'sky', run(c) {
    const a = c.env('aurora'); if (a?.kp >= 7) c.emit({ id: 'aurora', kind: 'sky', text: `Geomagnetic storm: Kp ${a.kp}. Aurora is possible low in the north if skies are dark and clear.`, certainty: 'inferred', weight: 0.9, sources: ['space-weather'] });
  } },
  { id: 'holiday', run(c) {
    const today = c.events('community').find((e) => e.source === 'us-holidays' && e.start && e.start <= c.now && (e.end ?? e.start) >= c.now);
    if (today) c.emit({ id: 'holiday:' + today.id, kind: 'city', text: `Today is ${today.title}.`, certainty: 'observed', weight: 0.4, evidence: [today], sources: ['us-holidays'] });
  } },
];
