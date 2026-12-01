export const MARQUE_DES_RESULTATS = '@@resultats-du-daily-php@@';

function chaineLitteralePhp(texte) {
  return `'${texte.replaceAll('\\', '\\\\').replaceAll("'", "\\'")}'`;
}

// Dans le navigateur, la marque est tirée à chaque exécution : le code du visiteur ne peut pas imiter les résultats.
// Le lanceur suit le code du visiteur : il appelle la fonction sur chaque entrée et imprime les résultats après une marque.
export function programmeDeTest(code, { fonction, tests }, marque = MARQUE_DES_RESULTATS) {
  const entrees = chaineLitteralePhp(JSON.stringify(tests.map((test) => test.entree)));
  return [
    code,
    ';',
    '$__resultats = [];',
    `foreach (json_decode(${entrees}, true) as $__arguments) {`,
    '    try {',
    `        $__resultats[] = ['ok' => true, 'valeur' => json_encode(${fonction}(...$__arguments))];`,
    '    } catch (\\Throwable $__erreur) {',
    "        $__resultats[] = ['ok' => false, 'valeur' => get_class($__erreur) . ': ' . $__erreur->getMessage()];",
    '    }',
    '}',
    `echo "\\n${marque}", json_encode($__resultats);`,
  ].join('\n');
}

export function resultatsBruts(sortie, marque = MARQUE_DES_RESULTATS) {
  const position = sortie.lastIndexOf(marque);
  if (position === -1) return null;
  try {
    const resultats = JSON.parse(sortie.slice(position + marque.length).trim());
    return Array.isArray(resultats) ? resultats : null;
  } catch {
    return null;
  }
}

export function sortieDuVisiteur(sortie, marque = MARQUE_DES_RESULTATS) {
  const position = sortie.lastIndexOf(marque);
  return (position === -1 ? sortie : sortie.slice(0, position)).replace(/\s+$/, '');
}

/** @returns {{ reussis: number, total: number, premierEcart: null | { entree: unknown[], attendu: string, obtenu: string } }} */
export function lireLesResultats(sortie, { tests }, marque = MARQUE_DES_RESULTATS) {
  const resultats = resultatsBruts(sortie, marque) ?? [];
  let reussis = 0;
  let premierEcart = null;
  tests.forEach((test, rang) => {
    const resultat = resultats[rang];
    const obtenu = resultat ? String(resultat.valeur) : 'aucun résultat';
    if (resultat?.ok && obtenu === test.attendu) reussis += 1;
    else premierEcart ??= { entree: test.entree, attendu: test.attendu, obtenu };
  });
  return { reussis, total: tests.length, premierEcart };
}
