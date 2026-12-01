<?php

declare(strict_types=1);

// « En ce moment je regarde » sur le tableau noir (V2, décision 0015) : les séries AniList en cours de Romain, lues
// par le serveur avec un cache de 10 minutes. Les visiteurs ne contactent jamais AniList ; aucune de leurs données
// n'est envoyée. Aucune entrée du visiteur n'est utilisée.

require __DIR__ . '/_commun.php';

// Le seul réglage : le pseudo AniList public de Romain. Vide, le tableau affiche « rien en cours ».
const PSEUDO_ANILIST = '';

const ADRESSE_DE_L_API = 'https://graphql.anilist.co';
const SECONDES_DE_CACHE = 600;
const SECONDES_ENTRE_DEUX_TENTATIVES = 60;
const TAILLE_MAXIMALE_DE_LA_REPONSE = 262144;
const TAILLE_MAXIMALE_DU_CACHE = 65536;
const DELAI_MAXIMAL_EN_SECONDES = 5;
const SERIES_AU_PLUS = 10;
const LONGUEUR_MAXIMALE_DU_TITRE = 60;
const REQUETE = <<<'GRAPHQL'
query ($nom: String) {
  MediaListCollection(userName: $nom, type: ANIME, status: CURRENT) {
    lists { entries { progress media { episodes siteUrl title { userPreferred } } } }
  }
}
GRAPHQL;

header('Content-Type: application/json; charset=utf-8');

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'GET') {
    header('Allow: GET');
    header('Cache-Control: no-store');
    repondre(405, ['erreur' => 'méthode non permise']);
}

if (PSEUDO_ANILIST === '') {
    header('Cache-Control: public, max-age=300');
    repondre(200, ['enCours' => []]);
}

// Ne garde que ce que le tableau affiche, nettoyé et borné ; un lien n'est gardé que s'il mène à AniList.
function seriesEnCours(array $reponse): array
{
    $series = [];
    foreach ($reponse['data']['MediaListCollection']['lists'] ?? [] as $liste) {
        foreach ($liste['entries'] ?? [] as $entree) {
            $media = $entree['media'] ?? [];
            $titre = $media['title']['userPreferred'] ?? null;
            if (!is_string($titre) || $titre === '') {
                continue;
            }
            $lien = $media['siteUrl'] ?? null;
            $series[] = [
                'titre' => mb_substr(trim($titre), 0, LONGUEUR_MAXIMALE_DU_TITRE),
                'episode' => is_int($entree['progress'] ?? null) ? $entree['progress'] : 0,
                'total' => is_int($media['episodes'] ?? null) ? $media['episodes'] : null,
                'lien' => is_string($lien) && str_starts_with($lien, 'https://anilist.co/') ? $lien : null,
            ];
            if (count($series) >= SERIES_AU_PLUS) {
                return $series;
            }
        }
    }
    return $series;
}

function demanderAAnilist(): array
{
    $corps = json_encode(['query' => REQUETE, 'variables' => ['nom' => PSEUDO_ANILIST]], JSON_THROW_ON_ERROR);
    $contexte = stream_context_create(['http' => [
        'method' => 'POST',
        'header' => "Content-Type: application/json\r\nAccept: application/json\r\nUser-Agent: dump-cafe\r\n",
        'content' => $corps,
        'timeout' => DELAI_MAXIMAL_EN_SECONDES,
        'follow_location' => 0,
        'ignore_errors' => true,
    ]]);
    $brut = @file_get_contents(ADRESSE_DE_L_API, false, $contexte, 0, TAILLE_MAXIMALE_DE_LA_REPONSE);
    $entetes = http_get_last_response_headers() ?? [];
    $statut = isset($entetes[0]) && preg_match('#\s(\d{3})(\s|$)#', $entetes[0], $m) ? (int) $m[1] : 0;
    if ($brut === false || $statut !== 200) {
        throw new ComptoirIndisponible();
    }
    return seriesEnCours(json_decode($brut, true, 32, JSON_THROW_ON_ERROR));
}

function lireLeCache($fichier): ?array
{
    rewind($fichier);
    $cache = json_decode((string) stream_get_contents($fichier, TAILLE_MAXIMALE_DU_CACHE), true);
    if (!is_array($cache) || !is_int($cache['temps'] ?? null)) {
        return null;
    }
    // enCours peut manquer (aucune réponse d'AniList encore) : la date de la dernière tentative compte quand même.
    return ['temps' => $cache['temps'], 'enCours' => is_array($cache['enCours'] ?? null) ? $cache['enCours'] : null, 'derniereTentative' => is_int($cache['derniereTentative'] ?? null) ? $cache['derniereTentative'] : 0];
}

// Écrit d'abord le nouveau contenu, puis coupe le reste : un échec n'abîme jamais le cache sans le dire.
function ecrireLeCache($fichier, array $cache): void
{
    $contenu = json_encode($cache, JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE);
    rewind($fichier);
    if (fwrite($fichier, $contenu) !== strlen($contenu) || !ftruncate($fichier, strlen($contenu)) || !fflush($fichier)) {
        throw new ComptoirIndisponible();
    }
}

try {
    $cheminDuCache = dossierDesDonnees() . '/anilist.json';
    $fichier = fopen($cheminDuCache, 'c+');
    if ($fichier === false || !chmod($cheminDuCache, 0600) || !flock($fichier, LOCK_SH)) {
        throw new ComptoirIndisponible();
    }
    $cache = lireLeCache($fichier);
    $maintenant = time();
    $estFrais = $cache !== null && $cache['enCours'] !== null && $maintenant - $cache['temps'] < SECONDES_DE_CACHE;
    $peutReessayer = $maintenant - (int) ($cache['derniereTentative'] ?? 0) >= SECONDES_ENTRE_DEUX_TENTATIVES;

    // Un seul visiteur rafraîchit (verrou exclusif sans attente) ; les autres servent le cache, même périmé.
    // Après un échec, on n'appelle plus AniList pendant une minute : personne n'attend en file pendant une panne.
    if (!$estFrais && $peutReessayer && flock($fichier, LOCK_EX | LOCK_NB)) {
        $cache = lireLeCache($fichier) ?? $cache;
        try {
            $cache = ['temps' => $maintenant, 'enCours' => demanderAAnilist(), 'derniereTentative' => $maintenant];
        } catch (Throwable) {
            $cache = ['temps' => $cache['temps'] ?? 0, 'enCours' => $cache['enCours'] ?? null, 'derniereTentative' => $maintenant];
        }
        ecrireLeCache($fichier, $cache);
    }
    flock($fichier, LOCK_UN);
    if (!is_array($cache['enCours'] ?? null)) {
        throw new ComptoirIndisponible();
    }
    header('Cache-Control: public, max-age=300');
    repondre(200, ['enCours' => $cache['enCours']]);
} catch (Throwable) {
    header('Cache-Control: no-store');
    repondre(503, ['erreur' => 'anilist indisponible']);
}
