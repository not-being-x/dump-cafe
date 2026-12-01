import { creerEffetDesLueurs } from '../effets/lueurs.js';
import { creerEffetDeLaVapeur } from '../effets/vapeur.js';
import { creerEffetDeLaVitre } from '../effets/vitre.js';
import { demarrerLesEffets } from '../effets/effets.js';
import { brancherObjetsEnTravaux } from '../objets/travaux.js';
import { EVENEMENT_COMPOSITION_CHANGEE, cadrerLaScene } from './echelle.js';
import { dessinerLaLumiere } from './lumiere.js';
import { animerLaPluie } from './pluie.js';

const canvasDe = (selecteur) => {
  const element = document.querySelector(selecteur);
  return element instanceof HTMLCanvasElement ? element : null;
};

// Démarre la scène dans la composition choisie, et la relance quand on tourne le téléphone : canvas à la nouvelle
// taille, lumière redessinée, pluie et effets recréés. Les objets, l'audio et le minuteur ne sont pas touchés.
export function demarrerLaScene() {
  const lumiere = canvasDe('.calque--lumiere');
  const pluie = canvasDe('.calque--pluie');
  const vitre = canvasDe('.calque--vitre');
  const lueurs = canvasDe('.calque--lueurs');
  const vapeur = canvasDe('.calque--vapeur');
  const exterieur = document.querySelector('.calque--exterieur');
  const canvas = [lumiere, pluie, vitre, lueurs, vapeur].filter((c) => c !== null);

  let arreterLaPluie = () => {};
  let arreterLesEffets = () => {};

  const animer = (composition) => {
    for (const c of canvas) Object.assign(c, { width: composition.taille.largeur, height: composition.taille.hauteur });
    if (lumiere) dessinerLaLumiere(lumiere, composition);

    // État de départ : la ville SVG et la pluie 2D visibles, les effets cachés tant qu'ils ne sont pas prêts.
    if (exterieur instanceof HTMLElement) exterieur.hidden = false;
    for (const c of [vitre, lueurs, vapeur]) if (c) c.hidden = true;
    if (pluie) pluie.hidden = false;

    const effet = (nom, canvasDeLEffet, creer, { quandPret = () => {}, quandRepli = () => {} } = {}) => ({
      nom,
      creer: (options) => {
        if (!canvasDeLEffet) throw new Error(`canvas « ${nom} » absent`);
        return creer(canvasDeLEffet, options);
      },
      reussite: () => {
        if (canvasDeLEffet) canvasDeLEffet.hidden = false;
        quandPret();
      },
      repli: () => {
        if (canvasDeLEffet) canvasDeLEffet.hidden = true;
        quandRepli();
      },
    });

    arreterLesEffets = demarrerLesEffets(
      [
        // La vitre reprend la ville et la pluie dans sa texture : les calques de repli se cachent, et reviennent si elle s'arrête.
        effet('vitre', vitre, creerEffetDeLaVitre, {
          quandPret: () => {
            if (pluie) pluie.hidden = true;
            if (exterieur instanceof HTMLElement) exterieur.hidden = true;
          },
          quandRepli: () => {
            if (exterieur instanceof HTMLElement) exterieur.hidden = false;
            if (!pluie) return;
            pluie.hidden = false;
            arreterLaPluie();
            arreterLaPluie = animerLaPluie(pluie, composition.fenetre);
          },
        }),
        effet('lueurs', lueurs, creerEffetDesLueurs),
        effet('vapeur', vapeur, creerEffetDeLaVapeur),
      ],
      { composition },
    );
  };

  brancherObjetsEnTravaux();
  animer(cadrerLaScene());
  document.addEventListener(EVENEMENT_COMPOSITION_CHANGEE, (evenement) => {
    arreterLesEffets();
    arreterLaPluie();
    arreterLaPluie = () => {};
    animer(/** @type {CustomEvent} */ (evenement).detail);
  });
}
