import { DELAI_DE_L_APPUI_LONG_EN_MS, aBouge, agitSansAttendre } from '../../scene/appui-long.js';

export function brancherAppuiLong(bouton, quandAppuiLong) {
  let depart = null;
  let minuterie = 0;
  let appuiLongFait = false;
  let typeDuDernierPointeur = 'mouse';

  const annuler = () => {
    window.clearTimeout(minuterie);
    minuterie = 0;
    depart = null;
  };
  // Le clic final n'arrive pas toujours (Android après le menu contextuel) : le drapeau tombe au geste suivant.
  const oublierLAppuiLong = () => {
    annuler();
    appuiLongFait = false;
  };

  bouton.addEventListener('pointerdown', (evenement) => {
    typeDuDernierPointeur = evenement.pointerType;
    oublierLAppuiLong();
    if (evenement.button !== 0) return;
    depart = { x: evenement.clientX, y: evenement.clientY };
    minuterie = window.setTimeout(() => {
      annuler();
      appuiLongFait = true;
      quandAppuiLong();
    }, DELAI_DE_L_APPUI_LONG_EN_MS);
  });
  bouton.addEventListener('pointermove', (evenement) => {
    if (depart && aBouge(depart, { x: evenement.clientX, y: evenement.clientY })) annuler();
  });
  bouton.addEventListener('pointerup', annuler);
  for (const abandon of ['pointercancel', 'pointerleave']) bouton.addEventListener(abandon, oublierLAppuiLong);
  bouton.addEventListener('keydown', (evenement) => {
    if (evenement.key === 'Enter' || evenement.key === ' ') appuiLongFait = false;
  });

  // En capture : l'objet ne voit pas le clic qui termine un appui long.
  bouton.addEventListener(
    'click',
    (evenement) => {
      if (!appuiLongFait) return;
      appuiLongFait = false;
      evenement.preventDefault();
      evenement.stopImmediatePropagation();
    },
    { capture: true },
  );
  // Sur Android, un appui long ouvre le menu contextuel : l'objet a le sien.
  bouton.addEventListener('contextmenu', (evenement) => evenement.preventDefault());
  bouton.addEventListener('keydown', (evenement) => {
    if (evenement.key !== 'ContextMenu' && !(evenement.key === 'F10' && evenement.shiftKey)) return;
    evenement.preventDefault();
    quandAppuiLong();
  });

  return { agitSansAttendre: () => agitSansAttendre(typeDuDernierPointeur) };
}
