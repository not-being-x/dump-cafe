<?php

declare(strict_types=1);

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

// Hors des versions déployées, pour survivre aux déploiements ; le dossier temporaire ne sert qu'à php -S.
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
