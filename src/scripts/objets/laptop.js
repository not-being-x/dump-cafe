import { avancerLeCode, codeDeDepart, ligneEnCoursEstFinie, positionDuCurseur, rectanglesDuCode } from '../../scene/code-du-laptop.js';
import { couleur } from '../../scene/palette.js';
import { creerTirage } from '../../scene/tirage.js';
import { demarrerBoucle } from '../scene/boucle.js';
import { EVENEMENT_ZOOM } from '../scene/echelle.js';

const SECONDES_PAR_FRAPPE = 0.12;
const PAUSE_EN_FIN_DE_LIGNE_EN_SECONDES = 0.7;
const DEMI_PERIODE_DU_CURSEUR_EN_SECONDES = 0.5;
const ESPACE_SVG = 'http://www.w3.org/2000/svg';

function rectangle({ x, y, largeur, hauteur, couleur: nom }) {
  const rect = document.createElementNS(ESPACE_SVG, 'rect');
  for (const [attribut, valeur] of Object.entries({ x, y, width: largeur, height: hauteur, fill: couleur(nom) })) {
    rect.setAttribute(attribut, String(valeur));
  }
  return rect;
}

export function brancherLeCodeDuLaptop(ecran) {
  const code = ecran.querySelector('[data-code]');
  const curseur = ecran.querySelector('[data-curseur]');
  if (!code || !(curseur instanceof SVGRectElement)) return;

  const preferenceDeMouvement = window.matchMedia('(prefers-reduced-motion: reduce)');
  const tirage = creerTirage(Math.floor(Math.random() * 2 ** 32));
  let etat = codeDeDepart();
  let attente = PAUSE_EN_FIN_DE_LIGNE_EN_SECONDES;
  let horlogeDuCurseur = 0;
  let arreter = null;

  const dessiner = () => {
    code.replaceChildren(...rectanglesDuCode(etat).map(rectangle));
    const { x, y } = positionDuCurseur(etat);
    curseur.setAttribute('x', String(x));
    curseur.setAttribute('y', String(y));
  };

  const avancer = (delta) => {
    horlogeDuCurseur += delta;
    const visibilite = Math.floor(horlogeDuCurseur / DEMI_PERIODE_DU_CURSEUR_EN_SECONDES) % 2 === 0 ? 'visible' : 'hidden';
    if (curseur.style.visibility !== visibilite) curseur.style.visibility = visibilite;
    attente -= delta;
    if (attente > 0) return;
    etat = avancerLeCode(etat, tirage);
    attente = ligneEnCoursEstFinie(etat) ? PAUSE_EN_FIN_DE_LIGNE_EN_SECONDES : SECONDES_PAR_FRAPPE;
    dessiner();
  };

  const suivreLeMouvement = () => {
    if (preferenceDeMouvement.matches || document.documentElement.dataset.zoomSur === 'laptop') {
      arreter?.();
      arreter = null;
      curseur.style.visibility = 'visible';
    } else if (!arreter) {
      arreter = demarrerBoucle(avancer);
    }
  };

  preferenceDeMouvement.addEventListener('change', suivreLeMouvement);
  document.addEventListener(EVENEMENT_ZOOM, suivreLeMouvement);
  suivreLeMouvement();
}
