import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { idePleinEcran, ligneDeLErreur, nomDuFichier, positionLisible } from '../src/scene/ide.js';
import { COULEURS_DE_L_IDE } from '../src/scripts/ide/couleurs.js';

describe('IDE de l’écran du laptop', () => {
  it('trouve la ligne d’une erreur PHP, décalage du <?php ajouté compris', () => {
    const erreur = 'PHP Parse error:  syntax error, unexpected token "}" in php-wasm run script on line 5';
    expect(ligneDeLErreur(erreur, 1)).toBe(4);
    expect(ligneDeLErreur('Fatal error: Uncaught Error: oups in php-wasm run script:3\n  thrown in php-wasm run script on line 3', 1)).toBe(2);
    expect(ligneDeLErreur('tout va bien', 1)).toBeNull();
    expect(ligneDeLErreur('Warning: x on line 1', 1)).toBeNull();
  });

  it('nomme le fichier du défi et la position du curseur', () => {
    expect(nomDuFichier({ numero: 12 })).toBe('defi-012.php');
    expect(nomDuFichier(null)).toBe('defi.php');
    expect(positionLisible({ ligne: 4, colonne: 12 })).toBe('Ln 4, Col 12');
  });

  it('passe en plein écran quand la dalle zoomée est trop petite pour coder', () => {
    expect(idePleinEcran({ largeur: 336, hauteur: 224 })).toBe(true);
    expect(idePleinEcran({ largeur: 1008, hauteur: 672 })).toBe(false);
  });

  it('garde les couleurs de l’IDE identiques entre le JS et le SCSS, et seulement là', () => {
    const scss = readFileSync(new URL('../src/styles/_ecran-ide.scss', import.meta.url), 'utf8');
    const valeursScss = new Set([...scss.matchAll(/^\$ide-[\w-]+: (#[0-9a-f]{6});/gm)].map((m) => m[1]));
    for (const valeur of valeursScss) expect(Object.values(COULEURS_DE_L_IDE)).toContain(valeur);
    const exceptions = ['src/styles/_ecran-ide.scss', 'src/scripts/ide/couleurs.js'];
    const fichiers = readdirSync(new URL('../src/', import.meta.url), { recursive: true })
      .map((chemin) => `src/${chemin}`)
      .filter((chemin) => /\.(js|astro|scss)$/.test(chemin) && !exceptions.includes(chemin));
    expect(fichiers.length).toBeGreaterThan(30);
    for (const fichier of fichiers) {
      const contenu = readFileSync(new URL(`../${fichier}`, import.meta.url), 'utf8').toLowerCase();
      for (const valeur of Object.values(COULEURS_DE_L_IDE)) expect(contenu, fichier).not.toContain(valeur);
    }
  });
});
