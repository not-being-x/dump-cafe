<?php

declare(strict_types=1);

// Cafés servis à tous les visiteurs (étape 7, décision 0011) : GET lit le total, POST sert un café.
// Fichier plat hors de la racine web et hors des versions déployées ; l'IP n'est jamais gardée en clair.

ini_set('display_errors', '0');

const SECONDES_ENTRE_DEUX_CAFES = 20;
const SECONDES_DE_MEMOIRE_DES_VISITEURS = 60;
// Au-delà, le comptoir est saturé : on refuse sans écrire (le fichier ne grossit pas sous une rafale).
const VISITEURS_RETENUS_AU_PLUS = 1000;

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

final class ComptoirIndisponible extends RuntimeException
{
}

function repondre(int $statut, array $corps): never
{
    http_response_code($statut);
    echo json_encode($corps, JSON_THROW_ON_ERROR);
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

function lireLEtat($fichier): array
{
    rewind($fichier);
    $brut = stream_get_contents($fichier);
    $etat = is_string($brut) && $brut !== '' ? json_decode($brut, true) : null;
    $cafes = is_array($etat) && is_int($etat['cafes'] ?? null) && $etat['cafes'] >= 0 ? $etat['cafes'] : 0;
    $visiteurs = is_array($etat) && is_array($etat['visiteurs'] ?? null) ? $etat['visiteurs'] : [];
    return ['cafes' => $cafes, 'visiteurs' => array_filter($visiteurs, 'is_int')];
}

// Écrit d'abord le nouveau contenu, puis coupe le reste : un échec n'efface jamais le total sans le dire.
function ecrireLEtat($fichier, array $etat): void
{
    $contenu = json_encode($etat, JSON_THROW_ON_ERROR);
    rewind($fichier);
    if (fwrite($fichier, $contenu) !== strlen($contenu) || !ftruncate($fichier, strlen($contenu)) || !fflush($fichier)) {
        throw new ComptoirIndisponible();
    }
}

function vientDuSite(): bool
{
    $site = $_SERVER['HTTP_SEC_FETCH_SITE'] ?? null;
    if ($site !== null) {
        return $site === 'same-origin';
    }
    // Navigateurs sans Sec-Fetch-Site : l'origine doit être le site lui-même (schéma ignoré, hôte et port comparés).
    $origine = (string) ($_SERVER['HTTP_ORIGIN'] ?? '');
    $hote = (string) ($_SERVER['HTTP_HOST'] ?? '');
    return $hote !== '' && preg_replace('#^https?://#', '', $origine) === $hote;
}

// Une IPv6 est ramenée à son /64 : changer d'adresse dans le même réseau ne contourne pas l'attente.
function adresseDuVisiteur(): string
{
    $binaire = @inet_pton((string) ($_SERVER['REMOTE_ADDR'] ?? ''));
    if ($binaire === false) {
        return '';
    }
    return strlen($binaire) === 16 ? substr($binaire, 0, 8) : $binaire;
}

// Empreinte du visiteur : HMAC de son adresse par un sel aléatoire renouvelé chaque jour, jamais l'IP en clair.
function empreinteDuVisiteur(string $dossier): string
{
    $fichierDuSel = $dossier . '/sel';
    $aujourdhui = date('Y-m-d');
    $lu = is_file($fichierDuSel) ? explode(':', (string) file_get_contents($fichierDuSel), 2) : [];
    $sel = count($lu) === 2 && $lu[0] === $aujourdhui && strlen($lu[1]) === 64 ? $lu[1] : null;
    if ($sel === null) {
        $sel = bin2hex(random_bytes(32));
        if (file_put_contents($fichierDuSel, $aujourdhui . ':' . $sel, LOCK_EX) === false || !chmod($fichierDuSel, 0600)) {
            throw new ComptoirIndisponible();
        }
    }
    return hash_hmac('sha256', adresseDuVisiteur(), $sel);
}

$methode = $_SERVER['REQUEST_METHOD'] ?? 'GET';
if ($methode !== 'GET' && $methode !== 'POST') {
    header('Allow: GET, POST');
    repondre(405, ['erreur' => 'méthode non permise']);
}
if ($methode === 'POST' && !vientDuSite()) {
    repondre(403, ['erreur' => 'les cafés se servent depuis le café']);
}

try {
    $dossier = dossierDesDonnees();
    $fichier = fopen($dossier . '/cafes.json', 'c+');
    if ($fichier === false || !flock($fichier, $methode === 'POST' ? LOCK_EX : LOCK_SH)) {
        throw new ComptoirIndisponible();
    }
    chmod($dossier . '/cafes.json', 0600);

    $etat = lireLEtat($fichier);
    if ($methode === 'GET') {
        repondre(200, ['cafes' => $etat['cafes']]);
    }

    $maintenant = time();
    $etat['visiteurs'] = array_filter($etat['visiteurs'], fn (int $instant) => $maintenant - $instant < SECONDES_DE_MEMOIRE_DES_VISITEURS);
    $visiteur = empreinteDuVisiteur($dossier);
    $estTropTot = $maintenant - ($etat['visiteurs'][$visiteur] ?? 0) < SECONDES_ENTRE_DEUX_CAFES;
    $estSature = !isset($etat['visiteurs'][$visiteur]) && count($etat['visiteurs']) >= VISITEURS_RETENUS_AU_PLUS;
    if ($estTropTot || $estSature) {
        repondre(429, ['cafes' => $etat['cafes']]);
    }

    $etat['cafes'] = $etat['cafes'] < PHP_INT_MAX ? $etat['cafes'] + 1 : PHP_INT_MAX;
    $etat['visiteurs'][$visiteur] = $maintenant;
    ecrireLEtat($fichier, $etat);
    repondre(200, ['cafes' => $etat['cafes']]);
} catch (Throwable) {
    // Aucun détail (chemin, message) ne sort : le café se sert sans total côté navigateur.
    repondre(503, ['erreur' => 'comptoir indisponible']);
}
