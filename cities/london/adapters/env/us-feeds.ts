import { defineAdapter } from '../../../../server/src/core/adapter.ts';

/** NWS alerts cover the United States only. London uses Met Office warnings instead. */
const alerts = defineAdapter({
  id: 'nws-alerts',
  intervalMs: 30 * 60e3,
  async poll(ctx) { ctx.setEvents([]); },
});

/** NEXRAD composites cover the United States only. */
const radar = defineAdapter({
  id: 'radar',
  intervalMs: 30 * 60e3,
  async poll() { /* no worldwide radar mosaic is wired here */ },
});

/** AirNow monitors are a United States network. Air quality still comes from the CAMS model. */
const airnow = defineAdapter({
  id: 'airnow-monitors',
  intervalMs: 30 * 60e3,
  async poll(ctx) { ctx.setEntities([]); },
});

export default [alerts, radar, airnow];
