import { entierEntre } from '../src/scene/tirage.js';

const choisir = (tirage, liste) => liste[entierEntre(tirage, 0, liste.length - 1)];
const melanger = (tirage, liste) => [...liste].sort(() => tirage() - 0.5);

export const MODELES = [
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
