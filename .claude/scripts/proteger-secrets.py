#!/usr/bin/env python3
# Hook PreToolUse : bloque tout accès aux .env (sortie 2), sauf les modèles sans secret.
import json
import os
import re
import shlex
import sys

MODELES = (".example", ".dist", ".test")
COMMANDES_SURES = {"test", "[", "ls", "stat"}


def est_secret(chemin: str) -> bool:
    nom = os.path.basename(chemin.strip("'\"<>"))
    if not re.fullmatch(r"\.env(\..+)?", nom):
        return False
    return not nom.endswith(MODELES)


def bloquer(raison: str) -> None:
    print(
        f"Bloqué par .claude/scripts/proteger-secrets.py : {raison}. "
        "Les secrets restent dans .env, que seul Romain lit et modifie. "
        "Utilise .env.example pour documenter les variables.",
        file=sys.stderr,
    )
    sys.exit(2)


def verifier_bash(commande: str) -> None:
    for segment in re.split(r"&&|\|\||;|\|", commande):
        try:
            mots = shlex.split(segment, posix=True)
        except ValueError:
            mots = segment.split()
        if not mots or mots[0] in COMMANDES_SURES:
            continue
        if mots[0] == "git" and "add" in mots and ("-f" in mots or "--force" in mots):
            if any(est_secret(m) for m in mots):
                bloquer("ajout forcé d'un .env dans git")
        for mot in mots:
            if est_secret(mot.lstrip("<>")):
                bloquer(f"la commande touche à {mot}")


def main() -> None:
    try:
        donnees = json.load(sys.stdin)
    except json.JSONDecodeError:
        sys.exit(0)

    outil = donnees.get("tool_name", "")
    entree = donnees.get("tool_input", {}) or {}

    if outil == "Bash":
        verifier_bash(entree.get("command", ""))
    else:
        for cle in ("file_path", "path", "notebook_path"):
            chemin = entree.get(cle)
            if isinstance(chemin, str) and est_secret(chemin):
                bloquer(f"accès à {chemin}")

    sys.exit(0)


if __name__ == "__main__":
    main()
