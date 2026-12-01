<?php

declare(strict_types=1);

// Commun aux petits PHP du café (compteur de cafés, AniList) : inclus par un chemin fixe, jamais servi
// (.htaccess refuse les fichiers « _* »). Rien ne s'exécute ici : des fonctions et une exception.

ini_set('display_errors', '0');

final class ComptoirIndisponible extends RuntimeException
{
}

function repondre(int $statut, array $corps): never
{
    http_response_code($statut);
    echo json_encode($corps, JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

// En ligne, la racine du site est DEPLOY_PATH/current → releases/<version> : les données vivent dans DEPLOY_PATH/donnees,
// à côté des versions, pour survivre aux déploiements. Le dossier temporaire ne sert qu'au serveur de test (php -S).
function dossierDesDonnees(): string
{
    $racine = realpath(__DIR__) ?: __DIR__;
    if (basename(dirname($racine)) === 'releases') {
        $dossier = dirname($racine, 2) . '/donnees';
    } elseif (PHP_SAPI === 'cli-server') {
        $dossier = sys_get_temp_dir() . '/dump-cafe';
    } else {
        throw new ComptoirIndisponible();
    }
    if (!is_dir($dossier) && !mkdir($dossier, 0700, true) && !is_dir($dossier)) {
        throw new ComptoirIndisponible();
    }
    // Un dossier qui serait un lien ou appartiendrait à un autre compte n'est pas le nôtre.
    if (is_link($dossier) || fileowner($dossier) !== getmyuid()) {
        throw new ComptoirIndisponible();
    }
    return $dossier;
}
