import { describe, expect, it } from 'vitest';
import { saneShipSize } from '@twinfile/feeds';
import { shipClass } from '../server/src/adapters/sea/_ais.ts';
import { plausibleVesselLength, vesselLength } from '../web/src/live/fleet.ts';

describe('AIS ship size', () => {
  it('keeps a Clipper length and drops a 512 m hull with no ship type', () => {
    expect(saneShipSize(32, 7, 40)).toEqual({ length: 32, beam: 7 });
    expect(saneShipSize(512, 64)).toEqual({ length: undefined, beam: 64 });
    expect(saneShipSize(254, 33, 51)).toEqual({ length: undefined, beam: 33 });
    expect(shipClass({ type: 40, length: 32, name: 'JUPITER CLIPPER' }).class).toBe('ferry');
  });
  it('draws a harbour craft at a harbour size when the reported length is impossible', () => {
    expect(plausibleVesselLength({ length: 32, class: 'ferry' })).toBe(32);
    expect(plausibleVesselLength({ length: 512, class: 'other' })).toBeUndefined();
    expect(vesselLength({ length: 512, class: 'other' })).toBe(20);
    expect(vesselLength({ length: 180, class: 'cargo' })).toBe(180);
  });
});
