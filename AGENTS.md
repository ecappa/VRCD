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

## Référentiel UI/UX Cappasoft (impératif — mail d'Éric du 26 déc. 2026 11:15)

**`DESIGN.md` à la racine est le standard UI/UX et le contrat de livraison pour toute création ou modification UI** (Cappasoft — Frontend Design Standard v1.0, 26 décembre 2026, joint au mail « Cappasoft — Référentiel UI/UX 2026 et directives complètes pour les agents locaux »). À lire avant de coder. Il s'ajoute à `docs/DIRECTIVES-PILOTE.md` et à `docs/DESIGN-SYSTEM.md`.

- **Priorité** : fonctionnalité correcte > accessibilité > clarté > fluidité > finition visuelle.
- **Anti AI-slop (§10)** : pas de dégradés décoratifs sur chaque surface, pas de glassmorphism partout, pas de néons/blobs/ombres massives, pas de hero géant, pas de badges « Premium »/« AI-powered »/« Overview » ni numéro décoratif, pas de cartes systématiques, pas d'icônes ou d'emojis arbitraires, pas de palettes arc-en-ciel, pas de métriques inventées, pas de textes gris peu contrastés, pas de copy générique.
- **Tokens (§4)** : couleurs sémantiques seulement (background, surface, surface-raised, foreground, muted-foreground, border, primary, primary-foreground, success, warning, danger, info, focus, disabled), jamais de valeurs arbitraires répétées dans les composants ; espacement 4/8/12/16/24/32/48/64 px ; rayons 4/8/12 ; densités compacte 32–36 px, standard 40–48, confortable 52–56 ; texte de base 14–16 px ; chiffres tabulaires pour les données ; une seule famille d'icônes.
- **Accessibilité WCAG 2.2 AA (§8)** : contraste texte ≥ 4,5:1, grand texte et non textuel ≥ 3:1 ; cibles ≥ 24×24 px (44×44 tactile) ; focus visible non masqué, parcours complet au clavier, pas de piège ; jamais l'information par la couleur/le hover/l'animation seule ; zoom 200 % ; `prefers-reduced-motion` respecté ; libellés et erreurs associés ; états annoncés pour les grilles virtualisées ; vérifier réellement les deux thèmes.
- **États et volumes (§6-7)** : charger initial, pagination en cours, vide initial, aucun résultat, erreur, accès interdit, données obsolètes, réseau lent, fin de liste ; conserver tri, filtres, recherche, sélection et position au retour ; dates, unités, pluriels selon locale fr-CA/en-CA ; gestion des libellés longs ; aucun bouton factice, placeholder de production ou lien mort ; aucun chiffre/statut fabriqué.
- **DoD (§12)** : lint, typecheck, build, tests existants ; application lancée réellement dans un navigateur et parcours principaux testés avec données représentatives ; captures inspectées mobile 360/390 px, tablette 768 px, desktop 1280/1440 px et thèmes ; corriger débordements, contrastes, focus, troncatures, chevauchements ; clavier, zoom, axe, états ; perfs mesurées (environnement, métriques, limites) ; résumé des décisions, captures, résultats, défauts résiduels et tests non réalisés. **Ne jamais déclarer conforme, performant ou testé ce qui n'a pas été mesuré.**
- **Conflit** : `docs/DESIGN-SYSTEM.md` reste la source unique des tokens SideDeck (`--sd-…`, `design/tokens.ts`, `design/themes.ts`) ; `DESIGN.md` l'emporte sur l'accessibilité, les états, la DoD et l'anti AI-slop. Ne pas imposer une nouvelle stack : la stack existante (React 19, Fluent UI v9, TanStack, Vite) reste.

Prompt court (DESIGN.md, compléments §6) : « Lis DESIGN.md et applique-le à toute création ou modification UI. Respecte l'architecture et les conventions existantes, sélectionne une direction visuelle adaptée à la tâche, réutilise les composants et garantis les états fonctionnels. Avant de livrer, lance réellement l'application, navigue dans les parcours principaux sur plusieurs tailles d'écran, vérifie accessibilité et performance, inspecte les captures, corrige les anomalies et rapporte tests, résultats et limites. Les tests non exécutés doivent être explicitement identifiés. »

## Paquet hybride : fin des refus (26 déc. 2026)

Le paquet hybride SideDeck **est dans le mandat**, il **est déjà construit et déployé** (e18, 26 déc. 11:20 ; script `scripts/package-hybrid.sh`, commit `50315d7` ; AppImage `winpitoune:/home/eric/Applications/sidedeck/SideDeck-1.0.0-x86_64.AppImage`, data isolé `…/sidedeck/data`). Ne jamais le renvoyer à Éric ni le marquer bloqué.

- **Ce qu'il change** : seul `out/renderer/` est remplacé dans `resources/app.asar` ; `out/main/index.js`, `out/preload/index.js` et `resources/app.asar.unpacked` officiels v2.2.0 restent identiques. Aucune clé VRSRC n'est demandée, aucun secret de build n'est utilisé : c'est le main officiel déjà compilé qui parle au serveur VRP avec ses clés embarquées.
- **Objection refusée** : « je ne peux pas transférer l'identité de build dans un paquet modifié » ne s'applique pas — on ne recompile pas le main et on ne réclame rien au miroir. Refuser ce point n'est plus acceptable.
- **Procédure** : lancer `scripts/package-hybrid.sh` depuis le Mac (ssh `winpitoune`, `npx @electron/asar`, `mksquashfs` gzip 128K, runtime officiel au même offset 188392) ; il construit, copie dans `out/`, déploie et laisse VR CyberDeck intact. `--no-deploy` pour ne pas déployer, `--build-renderer` pour recompiler le renderer avant (build sur minis : `ssh minis`, Node v24 via `$HOME/.nvm/versions/node/v24.15.0/bin`, copie de travail `/tmp/sidedeck.hOscpOTO`, `./node_modules/.bin/vite build --config vite.renderer.config.ts`).
- **Si tu crois qu'un point est impossible** : essaie-le et prouve l'échec (commande, log, capture). Interdit de conclure par un raisonnement sans l'avoir exécuté.
- **Ne pas toucher** à `winpitoune:/home/eric/Applications/data` (VR CyberDeck en cours, PID 4244) ni à l'AppImage officielle ; ne pas tuer/redémarrer VR CyberDeck.
