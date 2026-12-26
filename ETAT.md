# ETAT — SideDeck (front adulte de VR CyberDeck)

- Mise à jour : 2026-12-26 10:50 (EST) — création par Éric/OpenCode
- Objectif : fork de `DeliciousMeatPop/VRCD` v2.2.0, refonte **renderer seul** (cœur main/preload/window.api intact), design paramétrable, perfs maximales, effets sobres, packaging hybride AppImage, déploiement sur winpitoune quand stable.
- Bras : Claude (worker Orca pilote) sur le Mac ; déploiement `ssh winpitoune`.
- Cadre : BMad v7.3.0 installé (`_bmad/`, `_bmad-output/`, `.claude/skills/bmad-*`), directives dans `docs/DIRECTIVES-PILOTE.md`, `AGENTS.md`, `_bmad/custom/rules.toml`. Specs : `docs/20261226-specs-refonte-front-vrcd-antigravity.md`.
- Fait (avant le pilote) : dépôt cloné sur `sidedeck/front-v1` (base amont `7ea4ded`), spec copiée, directives injectées.
- Reste : plan BMad (brief, UX, archi, tickets), implémentation par lots, tests, recette visuelle, AppImage hybride, déploiement winpitoune, rapport `_bmad-output/livraison-v1.md`.
- Garde-fous : ne pas toucher VR CyberDeck en cours sur winpitoune ; pas de dépense ; pas de PR GitHub sans accord.
