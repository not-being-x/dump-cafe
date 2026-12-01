import { entierEntre } from '../src/scene/tirage.js';

const choisir = (tirage, liste) => liste[entierEntre(tirage, 0, liste.length - 1)];
const melanger = (tirage, liste) => [...liste].sort(() => tirage() - 0.5);

export const MODELES_AFFICHE = [
  {
    id: 'match-seuils',
    theme: 'match',
    gabarit(tirage) {
      const petit = entierEntre(tirage, 5, 20);
      const moyen = petit + entierEntre(tirage, 5, 30);
      const n = entierEntre(tirage, 0, moyen + 15);
      return {
        code: `$n = ${n};\necho match (true) {\n    $n < ${petit} => 'petit',\n    $n < ${moyen} => 'moyen',\n    default => 'grand',\n};`,
        explication: 'match (true) garde le premier bras dont la condition est vraie.',
      };
    },
  },
  {
    id: 'intdiv-modulo',
    theme: 'opérateurs',
    gabarit(tirage) {
      const a = entierEntre(tirage, 17, 99);
      const b = entierEntre(tirage, 3, 9);
      return {
        code: `echo intdiv(${a}, ${b}) . ':' . ${a} % ${b};`,
        explication: 'intdiv() donne le quotient entier, % le reste.',
      };
    },
  },
  {
    id: 'map-implode',
    theme: 'tableaux',
    gabarit(tirage) {
      const valeurs = Array.from({ length: 3 }, () => entierEntre(tirage, 1, 9));
      const facteur = entierEntre(tirage, 2, 5);
      return {
        code: `$t = [${valeurs.join(', ')}];\necho implode(',', array_map(\n    fn($x) => $x * ${facteur},\n    $t,\n));`,
        explication: 'array_map() applique la fonction fléchée à chaque valeur.',
      };
    },
  },
  {
    id: 'filter-cles',
    theme: 'tableaux',
    gabarit(tirage) {
      const valeurs = Array.from({ length: 5 }, () => entierEntre(tirage, 1, 20));
      const seuil = entierEntre(tirage, 5, 15);
      return {
        code: `$t = [${valeurs.join(', ')}];\n$gros = array_filter($t, fn($x) => $x > ${seuil});\necho implode(',', array_keys($gros));`,
        explication: 'array_filter() garde les clés d’origine : on affiche les positions retenues.',
      };
    },
  },
  {
    id: 'coalescence',
    theme: 'null',
    gabarit(tirage) {
      const cle = choisir(tirage, ['lait', 'sucre', 'cannelle']);
      const autre = choisir(tirage, ['lait', 'sucre', 'cannelle'].filter((c) => c !== cle));
      const valeur = entierEntre(tirage, 1, 3);
      const nul = tirage() < 0.5;
      return {
        code: `$cafe = ['${cle}' => ${nul ? 'null' : valeur}];\necho $cafe['${autre}']\n    ?? $cafe['${cle}']\n    ?? 'nature';`,
        explication: '?? passe au suivant si la clé manque ou vaut null.',
      };
    },
  },
  {
    id: 'pipe-chaines',
    theme: 'pipe',
    gabarit(tirage) {
      const mot = choisir(tirage, ['lofi', 'pluie', 'tasse', 'radio', 'nuit', 'moka']);
      const etapes = melanger(tirage, ['strrev(...)', 'ucfirst(...)', 'strtoupper(...)']).slice(0, 2);
      return {
        code: `echo '${mot}'\n    |> ${etapes[0]}\n    |> ${etapes[1]};`,
        explication: 'L’opérateur |> (PHP 8.5) passe le résultat à la fonction suivante, dans l’ordre.',
      };
    },
  },
  {
    id: 'spread-somme',
    theme: 'fonctions',
    gabarit(tirage) {
      const [a, b, c] = Array.from({ length: 3 }, () => entierEntre(tirage, 1, 20));
      return {
        code: `function somme(int ...$n): int {\n    return array_sum($n);\n}\necho somme(${c}, ...[${a}, ${b}]);`,
        explication: '...[] déplie le tableau en arguments, ...$n les rassemble.',
      };
    },
  },
  {
    id: 'enum-from',
    theme: 'enum',
    gabarit(tirage) {
      const tailles = [['S', 's'], ['M', 'm'], ['L', 'l']];
      const [nom, valeur] = choisir(tirage, tailles);
      const parNom = tirage() < 0.5;
      return {
        code: `enum Taille: string {\n    case S = 's';\n    case M = 'm';\n    case L = 'l';\n}\necho Taille::${parNom ? `${nom}->value` : `from('${valeur}')->name`};`,
        explication: 'Une enum adossée : ->value donne la valeur, from() retrouve le cas, ->name son nom.',
      };
    },
  },
  {
    id: 'readonly-tasse',
    theme: 'classes',
    gabarit(tirage) {
      const depart = entierEntre(tirage, 5, 20);
      const ajout = entierEntre(tirage, 2, 9);
      return {
        code: `final readonly class Tasse {\n    public function __construct(\n        public int $cl,\n    ) {}\n    public function remplir(int $cl): self {\n        return new self($this->cl + $cl);\n    }\n}\n$a = new Tasse(${depart});\n$b = $a->remplir(${ajout});\necho $a->cl . '/' . $b->cl;`,
        explication: 'Une classe readonly ne change pas : remplir() renvoie une nouvelle tasse, $a reste intacte.',
      };
    },
  },
  {
    id: 'comparaison-souple',
    theme: 'comparaisons',
    gabarit(tirage) {
      const [gauche, droite] = choisir(tirage, [
        ['0', "'a'"],
        ["'1'", "'01'"],
        ["'10'", "'1e1'"],
        ['100', "'1e2'"],
        ["'abc'", '0'],
        ['null', 'false'],
        ["'0'", 'false'],
        ["''", 'null'],
      ]);
      return {
        code: `var_dump(${gauche} == ${droite});`,
        explication: 'Depuis PHP 8, une chaîne non numérique n’est plus égale à 0 ; deux chaînes numériques se comparent comme des nombres.',
      };
    },
  },
  {
    id: 'tri-vaisseau',
    theme: 'tableaux',
    gabarit(tirage) {
      const valeurs = Array.from({ length: 4 }, () => entierEntre(tirage, 1, 50));
      const decroissant = tirage() < 0.5;
      return {
        code: `$t = [${valeurs.join(', ')}];\nusort($t, fn($a, $b) => ${decroissant ? '$b <=> $a' : '$a <=> $b'});\necho $t[1];`,
        explication: '<=> renvoie -1, 0 ou 1 ; usort() trie selon ce résultat.',
      };
    },
  },
  {
    id: 'str-pad',
    theme: 'chaînes',
    gabarit(tirage) {
      const mot = choisir(tirage, ['espresso', 'cappuccino', 'macchiato', 'cortado']);
      const debut = entierEntre(tirage, 0, 3);
      const longueur = entierEntre(tirage, 2, 4);
      const largeur = longueur + entierEntre(tirage, 1, 3);
      const cote = choisir(tirage, ['STR_PAD_LEFT', 'STR_PAD_RIGHT', 'STR_PAD_BOTH']);
      return {
        code: `$m = substr('${mot}', ${debut}, ${longueur});\necho str_pad($m, ${largeur}, '*', ${cote});`,
        explication: 'substr() découpe à partir de la position (0 au début), str_pad() complète jusqu’à la largeur.',
      };
    },
  },
  {
    id: 'sprintf',
    theme: 'chaînes',
    gabarit(tirage) {
      const valeur = (entierEntre(tirage, 10, 999) / 10).toFixed(1);
      const format = choisir(tirage, ['%05.1f', '%.0f', '%6.2f|', '%-6s|', '%x', '%b']);
      const argument = ['%x', '%b'].includes(format) ? String(entierEntre(tirage, 5, 60)) : valeur;
      return {
        code: `printf('${format}', ${argument});`,
        explication: 'printf() suit le format : largeur, zéros, décimales, base.',
      };
    },
  },
  {
    id: 'somme-chaines',
    theme: 'types',
    gabarit(tirage) {
      const valeurs = [`'${entierEntre(tirage, 1, 9)}'`, String(entierEntre(tirage, 1, 9)), `'${entierEntre(tirage, 1, 9)}.5'`];
      return {
        code: `echo array_sum([${melanger(tirage, valeurs).join(', ')}]);`,
        explication: 'Les chaînes numériques sont converties en nombres pour l’addition.',
      };
    },
  },
];

const PHRASES = [
  'un café pour la route',
  'la pluie tombe sur la vitre',
  'php tourne dans le navigateur',
  'une tasse de moka bien chaud',
  'la radio joue du lofi',
  'Ada Lovelace',
  'Grace Hopper',
  'alan turing',
  'Rasmus Lerdorf',
  'jean paul sartre',
];
const tirerListe = (tirage, longueur, minimum, maximum) => Array.from({ length: longueur }, () => entierEntre(tirage, minimum, maximum));
const signature = (ligne) => `${ligne}\n{\n    \n}`;

export const MODELES_FONCTION = [
  {
    id: 'compter-voyelles',
    fonction: 'compterVoyelles',
    enonce: 'Compte les voyelles (a e i o u y)\nd’un mot en minuscules sans accent.',
    depart: signature('function compterVoyelles(string $mot): int'),
    solution: 'function compterVoyelles(string $mot): int\n{\n    return preg_match_all(\'/[aeiouy]/\', $mot);\n}',
    entrees: (tirage) => ['pluie', 'rythme', 'zzz', 'ordinateur', choisir(tirage, ['moka', 'radio', 'lampe'])].map((mot) => [mot]),
  },
  {
    id: 'fizzbuzz',
    fonction: 'fizzBuzz',
    enonce: 'Fizz si $n divisible par 3, Buzz par 5,\nFizzBuzz par les deux, sinon $n.',
    depart: signature('function fizzBuzz(int $n): string'),
    solution: "function fizzBuzz(int $n): string\n{\n    return match (true) {\n        $n % 15 === 0 => 'FizzBuzz',\n        $n % 3 === 0 => 'Fizz',\n        $n % 5 === 0 => 'Buzz',\n        default => (string) $n,\n    };\n}",
    entrees: (tirage) => [3, 10, 30, entierEntre(tirage, 1, 2), entierEntre(tirage, 41, 44)].map((n) => [n]),
  },
  {
    id: 'somme-des-pairs',
    fonction: 'sommeDesPairs',
    enonce: 'Additionne les nombres pairs du tableau.',
    depart: signature('function sommeDesPairs(array $nombres): int'),
    solution: 'function sommeDesPairs(array $nombres): int\n{\n    return array_sum(array_filter($nombres, fn($n) => $n % 2 === 0));\n}',
    entrees: (tirage) => [[[]], [[1, 3, 5]], [tirerListe(tirage, 5, -9, 20)], [tirerListe(tirage, 6, 0, 50)], [[2]]],
  },
  {
    id: 'taille-de-tasse',
    fonction: 'tailleDeTasse',
    enonce: 'petite sous 10 cl, moyenne sous 25 cl,\nsinon grande.',
    depart: signature('function tailleDeTasse(int $cl): string'),
    solution: "function tailleDeTasse(int $cl): string\n{\n    return match (true) {\n        $cl < 10 => 'petite',\n        $cl < 25 => 'moyenne',\n        default => 'grande',\n    };\n}",
    entrees: (tirage) => [9, 10, 24, 25, entierEntre(tirage, 30, 60)].map((cl) => [cl]),
  },
  {
    id: 'initiales',
    fonction: 'initiales',
    enonce: 'Les initiales en majuscules, chacune\nsuivie d’un point : « ada lovelace » → A.L.',
    depart: signature('function initiales(string $nom): string'),
    solution: "function initiales(string $nom): string\n{\n    return implode('', array_map(\n        fn($mot) => strtoupper($mot[0]) . '.',\n        explode(' ', $nom),\n    ));\n}",
    entrees: (tirage) => melanger(tirage, PHRASES.filter((p) => p.split(' ').length <= 3)).slice(0, 4).concat(['x']).map((nom) => [nom]),
  },
  {
    id: 'palindrome',
    fonction: 'estUnPalindrome',
    enonce: 'Vrai si le mot se lit pareil dans les\ndeux sens, sans tenir compte de la casse.',
    depart: signature('function estUnPalindrome(string $mot): bool'),
    solution: 'function estUnPalindrome(string $mot): bool\n{\n    $mot = strtolower($mot);\n    return $mot === strrev($mot);\n}',
    entrees: (tirage) => ['kayak', 'Radar', 'lofi', 'Anna', choisir(tirage, ['tasse', 'moka', 'ici'])].map((mot) => [mot]),
  },
  {
    id: 'plus-long-mot',
    fonction: 'plusLongMot',
    enonce: 'Le mot le plus long de la phrase\n(le premier en cas d’égalité).',
    depart: signature('function plusLongMot(string $phrase): string'),
    solution: "function plusLongMot(string $phrase): string\n{\n    $plusLong = '';\n    foreach (explode(' ', $phrase) as $mot) {\n        if (strlen($mot) > strlen($plusLong)) {\n            $plusLong = $mot;\n        }\n    }\n    return $plusLong;\n}",
    entrees: (tirage) => melanger(tirage, PHRASES).slice(0, 5).map((phrase) => [phrase]),
  },
  {
    id: 'moyenne',
    fonction: 'moyenne',
    enonce: 'La moyenne des notes, arrondie à une\ndécimale ; 0 pour un tableau vide.',
    depart: signature('function moyenne(array $notes): float'),
    solution: 'function moyenne(array $notes): float\n{\n    if ($notes === []) {\n        return 0.0;\n    }\n    return round(array_sum($notes) / count($notes), 1);\n}',
    entrees: (tirage) => [[[]], [[10, 20]], [tirerListe(tirage, 3, 0, 20)], [tirerListe(tirage, 4, 0, 20)], [[7]]],
  },
];

export const MODELES_BUG = [
  {
    id: 'bug-strpos',
    fonction: 'contientUnA',
    enonce: 'Doit dire si le mot contient un « a ».\nÇa rate certains mots. Corrige.',
    depart: "function contientUnA(string $mot): bool\n{\n    if (strpos($mot, 'a')) {\n        return true;\n    }\n    return false;\n}",
    solution: "function contientUnA(string $mot): bool\n{\n    return str_contains($mot, 'a');\n}",
    entrees: (tirage) => ['ardoise', 'tasse', 'lofi', 'avion', choisir(tirage, ['moka', 'pluie', 'radio'])].map((mot) => [mot]),
  },
  {
    id: 'bug-boucle',
    fonction: 'somme',
    enonce: 'Doit additionner tous les nombres.\nLe résultat est faux. Corrige.',
    depart: 'function somme(array $nombres): int\n{\n    $total = 0;\n    for ($i = 1; $i < count($nombres); $i++) {\n        $total += $nombres[$i];\n    }\n    return $total;\n}',
    solution: 'function somme(array $nombres): int\n{\n    return array_sum($nombres);\n}',
    entrees: (tirage) => [[[]], [[5]], [tirerListe(tirage, 4, 1, 30)], [tirerListe(tirage, 5, -10, 10)], [[1, 2, 3]]],
  },
  {
    id: 'bug-maximum',
    fonction: 'maximum',
    enonce: 'Doit renvoyer le plus grand nombre.\nFaux avec des négatifs. Corrige.',
    depart: 'function maximum(array $nombres): int\n{\n    $max = 0;\n    foreach ($nombres as $n) {\n        if ($n > $max) {\n            $max = $n;\n        }\n    }\n    return $max;\n}',
    solution: 'function maximum(array $nombres): int\n{\n    return max($nombres);\n}',
    entrees: (tirage) => [[[3, 9, 2]], [[-4, -2, -8]], [tirerListe(tirage, 4, -50, -1)], [tirerListe(tirage, 5, -20, 20)], [[-1]]],
  },
  {
    id: 'bug-premier-pair',
    fonction: 'premierPair',
    enonce: 'Doit renvoyer le premier nombre pair,\nou null. Ça plante parfois. Corrige.',
    depart: 'function premierPair(array $nombres): ?int\n{\n    $pairs = array_filter(\n        $nombres,\n        fn($n) => $n % 2 === 0,\n    );\n    return $pairs[0] ?? null;\n}',
    solution: 'function premierPair(array $nombres): ?int\n{\n    return array_find($nombres, fn($n) => $n % 2 === 0);\n}',
    entrees: (tirage) => [[[2, 3]], [[1, 4, 6]], [[1, 3, 5]], [tirerListe(tirage, 4, 1, 9).map((n) => n * 2 + 1).concat([entierEntre(tirage, 1, 9) * 2])], [[7, 8]]],
  },
  {
    id: 'bug-moyenne-entiere',
    fonction: 'moyenne',
    enonce: 'Doit renvoyer la moyenne exacte.\nLes décimales disparaissent. Corrige.',
    depart: 'function moyenne(array $notes): float\n{\n    $total = array_sum($notes);\n    return intdiv($total, count($notes));\n}',
    solution: 'function moyenne(array $notes): float\n{\n    return array_sum($notes) / count($notes);\n}',
    entrees: (tirage) => [[[10, 20]], [[10, 15]], [[1, 2, 2]], [tirerListe(tirage, 3, 0, 20)], [[7]]],
  },
  {
    id: 'bug-match',
    fonction: 'boisson',
    enonce: 'Café avant 12 h, thé avant 17 h, tisane\navant 22 h, sinon eau. Ça plante. Corrige.',
    depart: "function boisson(int $heure): string\n{\n    return match (true) {\n        $heure < 12 => 'café',\n        $heure < 17 => 'thé',\n        $heure < 22 => 'tisane',\n    };\n}",
    solution: "function boisson(int $heure): string\n{\n    return match (true) {\n        $heure < 12 => 'café',\n        $heure < 17 => 'thé',\n        $heure < 22 => 'tisane',\n        default => 'eau',\n    };\n}",
    entrees: (tirage) => [8, 13, 20, 23, entierEntre(tirage, 0, 23)].map((h) => [h]),
  },
];
