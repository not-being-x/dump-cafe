# 0019 — Plus de « que va afficher ? » : seulement des défis interactifs

Date : 01/12/2026 · Statut : acceptée, remplace en partie [0016](0016-daily-php-que-va-afficher.md) · Décidé par : Romain

## Contexte

Depuis la décision 0018, le laptop est un IDE où l'on exécute du PHP 8.5. Deviner la sortie d'un code n'a plus de sens : il suffit de l'exécuter.

## Décision

- **Familles restantes** : « crée une fonction » et « corrige le bug », **en alternance un jour sur deux**. La famille « que va afficher ? » et le bac à sable qui la suivait disparaissent.
- **Plus de variété** : 30 modèles au lieu de 14 :
  - 18 « fonction » : enum, pipe `|>`, `match`, classe readonly, chiffres romains, anagrammes, slug, parenthèses équilibrées…
  - 12 « bug » : `==` au lieu de `===`, `?:` au lieu de `??`, référence `foreach` non détruite, `array_search` qui renvoie 0, `sort` qui renvoie un booléen…
  - Le code de départ peut aller jusqu'à 72 colonnes et 24 lignes : l'IDE l'affiche sans peine.
- **Défis régénérés** dès le 01/12/2026 : le #1 d'aujourd'hui devient une « fonction ». Une ancienne partie « affiche » enregistrée pour un jour ne bloque pas le nouveau défi (`partiePourLeDefi`), et les anciennes réussites comptent toujours dans la série.

## Conséquences

- L'écran n'a plus de champ de sortie ni de bac à sable : il n'y a plus que l'éditeur, « exécuter », « voir une solution » et le panneau « Run ».
- `src/data/defis.json` passe à environ 490 Ko bruts, chargés seulement à l'ouverture du laptop : les solutions et les codes de départ sont plus longs.
- Le statut de la décision 0016 change, sans réécrire son texte. Sa génération d'avance par le vrai PHP, sa vérification en CI et le zoom restent valables.
