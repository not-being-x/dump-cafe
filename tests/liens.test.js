import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { LIEN_GITHUB } from '../src/scene/liens.js';

describe('lien GitHub', () => {
  it('pointe en https vers un profil GitHub', () => {
    expect(LIEN_GITHUB).toMatch(/^https:\/\/github\.com\/[\w-]+$/);
  });

  it('a son logo crédité (Octicons, MIT)', () => {
    const credits = readFileSync(new URL('../docs/credits.md', import.meta.url), 'utf8');
    expect(credits.split('\n').find((ligne) => ligne.startsWith('| `src/components/LienGithub.astro`'))).toMatch(/MIT/);
  });
});
