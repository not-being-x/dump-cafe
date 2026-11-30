// Ville vivante : quelques fenêtres changent d'état de temps en temps, le lampadaire grésille parfois,
// et un éclair rare traverse le ciel. Tout est piloté par le temps écoulé (en secondes) et un tirage.

export const REGLAGES_DE_LA_VILLE = {
  intervalleEntreFenetres: [4, 12],
  // Au plus deux fenêtres changent à la fois : la ville vit sans clignoter.
  fenetresParChangement: [1, 2],
  intervalleEntreGresillements: [15, 40],
  dureeDUnGresillement: [0.6, 1.4],
  intervalleEntreEclairs: [120, 300],
  intensiteMaximaleDeLEclair: 0.6,
};

const entre = (tirage, intervalle) => intervalle[0] + tirage() * (intervalle[1] - intervalle[0]);

export function creerVilleVivante(nombreDeFenetres, allumeesAuDepart, tirage, { reglages = REGLAGES_DE_LA_VILLE, maintenant = 0, mouvementReduit = false } = {}) {
  return {
    allumees: Array.from({ length: nombreDeFenetres }, (_, rang) => allumeesAuDepart[rang] ?? false),
    prochainChangement: maintenant + entre(tirage, reglages.intervalleEntreFenetres),
    gresillement: { debut: maintenant + entre(tirage, reglages.intervalleEntreGresillements), duree: entre(tirage, reglages.dureeDUnGresillement) },
    // En mouvement réduit : ni éclair ni grésillement (flashs).
    prochainEclair: mouvementReduit ? Infinity : prochainEclair(tirage, maintenant, reglages),
    debutDeLEclair: -Infinity,
    mouvementReduit,
  };
}

export function prochainEclair(tirage, maintenant, reglages = REGLAGES_DE_LA_VILLE) {
  return maintenant + entre(tirage, reglages.intervalleEntreEclairs);
}

// Éclair doux : montée en 50 ms, une seconde lueur plus faible, extinction avant 300 ms. Jamais de flash plein.
export function intensiteDeLEclair(secondesDepuisLeDebut, reglages = REGLAGES_DE_LA_VILLE) {
  const t = secondesDepuisLeDebut;
  if (t < 0 || t >= 0.3) return 0;
  const premiere = t < 0.05 ? t / 0.05 : Math.max(0, 1 - (t - 0.05) / 0.1);
  const seconde = t >= 0.14 ? 0.55 * Math.max(0, 1 - Math.abs(t - 0.19) / 0.05) : 0;
  return reglages.intensiteMaximaleDeLEclair * Math.max(premiere, seconde);
}

// Pendant un grésillement, le lampadaire s'éteint et se rallume par à-coups (environ 12 par seconde).
export function lampadaireAllume(etat, maintenant) {
  if (etat.mouvementReduit) return true;
  const { debut, duree } = etat.gresillement;
  if (maintenant < debut || maintenant >= debut + duree) return true;
  const aCoup = Math.floor((maintenant - debut) * 12);
  return (aCoup * 2654435761) % 7 > 2;
}

export function avancerVille(etat, maintenant, tirage, reglages = REGLAGES_DE_LA_VILLE) {
  if (maintenant >= etat.prochainChangement && etat.allumees.length > 0) {
    const nombre = Math.round(entre(tirage, reglages.fenetresParChangement));
    for (let i = 0; i < nombre; i += 1) {
      const rang = Math.floor(tirage() * etat.allumees.length);
      etat.allumees[rang] = !etat.allumees[rang];
    }
    etat.prochainChangement = maintenant + entre(tirage, reglages.intervalleEntreFenetres);
  }
  const { debut, duree } = etat.gresillement;
  if (maintenant >= debut + duree) {
    etat.gresillement = { debut: maintenant + entre(tirage, reglages.intervalleEntreGresillements), duree: entre(tirage, reglages.dureeDUnGresillement) };
  }
  if (maintenant >= etat.prochainEclair) {
    etat.debutDeLEclair = maintenant;
    etat.prochainEclair = prochainEclair(tirage, maintenant, reglages);
  }
  return etat;
}

export function eclairEnCours(etat, maintenant, reglages = REGLAGES_DE_LA_VILLE) {
  return intensiteDeLEclair(maintenant - etat.debutDeLEclair, reglages);
}
