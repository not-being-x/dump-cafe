import { describe, expect, it } from 'vitest';
import { TOLERANCE_DE_L_APPUI_LONG_EN_PIXELS, aBouge, agitSansAttendre } from '../src/scene/appui-long.js';

describe('appui long', () => {
  it('tolère un doigt qui tremble, pas un doigt qui glisse', () => {
    const depart = { x: 100, y: 100 };
    expect(aBouge(depart, { x: 104, y: 105 })).toBe(false);
    expect(aBouge(depart, { x: 100 + TOLERANCE_DE_L_APPUI_LONG_EN_PIXELS + 1, y: 100 })).toBe(true);
  });

  it('agit tout de suite au toucher et au stylet, attend un double-clic éventuel à la souris', () => {
    expect(agitSansAttendre('touch')).toBe(true);
    expect(agitSansAttendre('pen')).toBe(true);
    expect(agitSansAttendre('mouse')).toBe(false);
  });
});
