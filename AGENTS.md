# AGENTS — SideDeck (front « adulte » de VR CyberDeck)

Ce dépôt est le fork de `DeliciousMeatPop/VRCD` (v2.2.0, GPL-3.0) pour reconstruire **uniquement le front renderer** :
interface plus mature, plus rapide, plus utilisable, design paramétrable. Le cœur (`src/main/`, `src/preload/`, `window.api`) reste tel quel.

**Directives complètes et impératives : `docs/DIRECTIVES-PILOTE.md`** (à lire en entier avant toute action).
**Spécifications détaillées (audit + design system + specs écran + plan perf + fork) : `docs/20261226-specs-refonte-front-vrcd-antigravity.md`.**
**Processus : BMad Method v7.3.0** (`_bmad/`, skills `.claude/skills/bmad-*`, sorties `_bmad-output/`). Respecte `_bmad/custom/rules.toml`.

## Règles de conduite
- Réponds en français ; preuve avant affirmation (fichier:ligne, commande, sortie, capture) ; dis les échecs.
- Aucune dépense, aucun envoi sortant, aucune suppression de données ; jamais de secret en clair.
- Ne pas toucher à `src/main/` ni `src/preload/` sans raison bloquante documentée.
- Ne pas perturber VR CyberDeck en cours sur `winpitoune` (`ssh winpitoune`).
- Commits verts explicites ; branche `sidedeck/front-v1` ; push GitHub seulement à la fin (fork `ecappa/VRCD`), pas de PR sans accord.
- `npm run typecheck`, `npm run lint`, `npm test` doivent passer avant chaque commit.
- Tiens `ETAT.md` à jour.
