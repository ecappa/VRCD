# SideDeck — directives du pilote (injectées par Éric, 2026-12-26)

> Lis ce document EN ENTIER avant d'agir. Il fait foi avec `AGENTS.md` et `_bmad/custom/rules.toml`.
> Tu es le **pilote** du chantier : tu planifies à la BMad, tu implémentes, tu testes, tu déploies sur winpitoune quand c'est stable.

## 1. Le mandat (mots d'Éric)

> « refaire le front de cette app vrcd en mode plus "adulte" […] avec les bonnes pratiques de design UI/UX, est-ce qu'on pourrait la forker pour en avoir une version plus mature, qui répond plus vite et qui est plus utilisable ? […] trouve un nom plus correct, on proposera un merge par la suite. Tu peux utiliser Claude pour le faire ici et tu déploies sur mon winpitoune quand tu as quelque chose de stable. Rends tout ce qui est design paramétrisable, et optimise à fond les chargements et affichages avec des effets sympas, etc. Garde juste le cœur, refais le front. Tu fais un plan à la BMad — tu peux installer le framework et lui injecter des directives. »

**Nom de travail : SideDeck** (remplace l'habillage « cyber » de VR CyberDeck ; à confirmer par Éric, garde-le simple à changer : une constante).

## 2. Contexte et état des lieux (vérité)

- Dépôt amont : `DeliciousMeatPop/VRCD` v2.2.0, **GPL-3.0**, branche `main` (HEAD cloné : `7ea4ded`). C'est un **fork d'ApprenticeVR** (`github.com/jimzrt/apprenticeVr`).
- Stack : **Electron 36 + React 19 + TypeScript 5.8 + Vite 6 (electron-vite 3.1) + Fluent UI React v9 + TanStack Table v8 + TanStack Virtual v3**. Pas de routeur, pas de Redux/Zustand (7 Context providers), 7 CSS globaux + Griffel + 667 styles inline.
- **Analyse et spécifications complètes déjà écrites** (lis-les, c'est ta base de travail, ne les réécris pas) :
  `docs/20261226-specs-refonte-front-vrcd-antigravity.md` (dans ce dépôt ; copie de `assistant-personnel/travaux/perso/quest-torrent/rapports/`).
  Elle couvre : audit visuel/UX/perf prouvé, design system clair/sombre WCAG (tokens complets), gabarit App Shell, specs écran par écran, cibles de perfs mesurables, stratégie de fork (Option B recommandée), feuille de route en 5 lots, 4 questions ouvertes.
- **Référence visuelle de direction sobre** (page HTML de tri de jeux ouverte dans Orca) :
  `assistant-personnel/travaux/perso/quest-torrent/rapports/20261226-tri-jeux-quest3.html` (sombre, dense, lisible, jaquettes, cartes nettes, zéro néon).
- **Bonnes pratiques UI/UX locales** à consulter (ne pas modifier) : `~/.agents/skills/ui-ux-pro-max/`, `~/.agents/skills/modern-web-guidance/`, `~/.agents/skills/redesign-existing-projects/`, `~/.agents/skills/emil-design-eng/`, `~/.agents/skills/apple-design/`.
- **Piège structurant** : `electron.vite.config.ts` exige des secrets build-time `VRSRC_API_KEY` / `VRSRC_CLIENT_ID` / `VRSRC_BUILD_SECRET` (absents du public) **uniquement pour compiler `main`** ; le `renderer` n'en a pas besoin et parle à `window.api`.

## 3. Principe directeur : garder le cœur, refaire le front

- **Ne pas toucher `src/main/`, `src/preload/`, `src/shared/types/ipc.ts`** (sauf bug bloquant prouvé, documenté et discuté). Tout le métier passe par `window.api` (11 espaces de noms, ~90 appels/événements) : le nouveau front consomme **le même contrat**, à l'identique.
- Réécris **`src/renderer/`** entièrement (composants, styles, providers si utile) et conserve **toutes les capacités** : catalogue VRP (~3 085 jeux) + filtres + recherche, vue tableau virtualisée **et** vue cartes, inspecteur de jeu, téléchargement / file / extraction / installation / progression, appareil (USB, Wi-Fi bookmarks, sideloader), upload/transferts, sauvegardes BETA, réglages (serveur, miroirs, extras, proxy, blacklist, trailers…), console ADB, mises à jour, crédits, mode hors-ligne/sideloader sans serveur.
- **Packaging hybride (Option B)** : build `renderer` seul (`vite build` / config dédiée), puis **injection de `out/renderer/` dans l'AppImage officielle v2.2.0** (extraite avec `--appimage-extract`, `resources/app.asar` remplacé via `npx @electron/asar`, réempaqueté avec `appimagetool`). Le `out/main/index.js` officiel (et ses clés VRSRC) reste intact → le serveur VRP public fonctionne. Fournis un **script reproductible** `scripts/package-hybrid.sh` (Linux ; peut tourner sur winpitoune ou minis) et documente-le.
- **Licence GPL-3.0 conservée** ; marque/identité « SideDeck » à côté, pas de suppression des mentions de l'auteur amont.
- **Option macOS** : non prioritaire (Éric est sur Linux winpitoune) ; le code doit rester portable, mais l'artefact livré est l'AppImage Linux x64. Les questions ouvertes des specs §7 : tranche en autonomie avec ces défauts : **français par défaut** (bascule EN), **Linux d'abord**, **garder** console ADB + sauvegardes + trailers, **priorité** à la refonte front avant d'autres outils.

## 4. Le design doit être paramétrable (exigence forte)

- Tous les choix visuels dans **un seul système de tokens** : CSS custom properties (préfixe `--sd-…`) + un module TS de thème unique (`design/tokens.ts`, `design/themes.ts`) — aucune valeur codée en dur dans les composants (pas de `style={{}}`, pas de couleurs en dur ; ESLint/prettier le cas échéant).
- **Paramétrable** = thème clair / sombre / système, couleur d'accent, rayon, densité (compacte/confortable), échelle typographique, intensité du mouvement (réduit/standard/riche), flou/transparences, préférences persistées dans les réglages existants (`window.api.settings` ou `localStorage`, **sans toucher main**), thèmes prédéfinis (ex. « Clair », « Sombre », « Automatique », + accent au choix), éditeur simple dans Réglages, et `prefers-reduced-motion` respecté. Le fichier de tokens est la source unique (le design system est documenté dans `docs/DESIGN-SYSTEM.md` et référencé dans `_bmad/custom/config.toml` : `design_system`).
- Prévois un **playground / galerie de composants** (route ou page de démo dans le renderer, exclue du build de prod ou accessible par paramètre) pour montrer états hover/active/focus/disabled/vide/erreur/chargement.

## 5. Vitesse d'abord — optimisations obligatoires (cf. specs §5)

- Virtualiser **tableau ET grille de cartes** (TanStack Virtual, ~25–40 cartes montées sur 3 085, `overscan` court, ResizeObserver pour le nombre de colonnes).
- Jaquettes : `loading="lazy"`, `decoding="async"`, dimensions réservées (zéro CLS), cache mémoire + disque, placeholder élégant.
- Recherche : **supprimer le debounce 400 ms** ; index pré-calculé + `useDeferredValue` ; latence perçue < 50 ms.
- **Découpler les mises à jour de file** : ne re-rendre que la barre de statut et les items actifs (sélecteurs/mémoïsation, pas de re-render global toutes les 300 ms).
- Démarrage : supprimer intro/breach obligatoires (< 1,5 s jusqu'au catalogue), `React.lazy` + `Suspense` pour vues secondaires (Réglages, ADB, Backups, Crédits), bundle découpé, CSS contenu, zéro animation en boucle au repos (sur winpitoune via NoMachine c'est du CPU/repaint pur).
- Vérifie avec des **mesures** (React Profiler, `performance.mark`, nombre de nœuds DOM, mémoire) et consigne les chiffres avant/après dans le rapport.

## 6. Des effets sympa, mais sobres (exigence d'Éric)

- Micro-interactions nettes : hover/press mesurés, transitions 120–200 ms, courbes douces, focus visible, skeletons shimmer discrets, barres de progression fluides (transform), apparition des vues (fade/translate court), toasts, états optimistes, View Transitions API pour les changements de vue, thème clair/sombre interpolé, sélection multiple, raccourcis clavier (⌘/Ctrl+K recherche, `/`, Esc, flèches, j/k).
- **Interdits** : néons, glows, dégradés criards, scanlines, glitch, faux terminaux, sons à chaque clic. L'effet doit servir la compréhension.

## 7. Processus BMad (le plan à la BMad)

BMAD v7.3.0 est déjà installé dans ce dépôt (`_bmad/`, `.claude/skills/bmad-*`, `_bmad-output/`). Les directives sont injectées via `AGENTS.md` et `_bmad/custom/rules.toml`.

Enchaîne **sans t'arrêter pour demander**, en autonomie :
1. `bmad-project-context` (mettra `AGENTS.md` à jour) → `_bmad-output/` : brief/PRD (John/Mary), UX (Sally) en t'appuyant sur les specs existantes, architecture (Winston) du fork renderer + packaging hybride, découpage en tickets (Sofia) reprenant les 5 lots des specs.
2. Implémente lot par lot (Amelia/`bmad-build`), avec **cycle court** : typecheck (`npm run typecheck`), lint, tests (`npm test` — garde Vitest + Testing Library en vert, adapte/ajoute les tests du nouveau renderer), commit vert à chaque étape. Utilise `bmad-code-review` avant de stabiliser.
3. Recette visuelle : lance le renderer (Vite ou Electron avec mock `window.api`), prends des captures réelles (clair/sombre, 1024/1280/1440/1920) et mets-les dans `_bmad-output/recette/`. Tu peux vérifier dans un navigateur (Playwright/agent-browser si dispo) avec un mock de `window.api` fidèle à `src/preload/index.ts`.
4. **Déploiement sur winpitoune quand c'est stable** :
   - `ssh winpitoune` (BatchMode, clé OK) ; copie le build/script et fabrique l'AppImage hybride **dans un dossier temporaire** ; livrée sous `/home/eric/Applications/SideDeck-<version>-x86_64.AppImage` (ou `/home/eric/Applications/sidedeck/`), **sans toucher** à `/home/eric/Applications/VR-CyberDeck-2.2.0-x86_64.AppImage` ni à `~/Applications/data/` (VR CyberDeck télécharge en cours : ne pas tuer le processus, ne pas cliquer, ne pas modifier `download-queue.json`/`settings.json`, ne pas écrire sur le My Book Duo, ne jamais afficher de secrets).
   - Teste le lancement de SideDeck avec un `--user-data-dir=/tmp/sidedeck-test` séparé si VRCD tourne (ou après la fin des téléchargements), vérifie le rendu par capture, et laisse une note de lancement (`~/Applications/sidedeck/README-lancement.md`).
   - **Retour arrière garanti** : l'AppImage VRCD officielle reste en place.
5. GitHub : le compte `ecappa` est authentifié (`gh`). À la fin seulement, pousse une branche `sidedeck/front-v1` sur un fork `ecappa/VRCD` (pas de PR tant qu'Éric n'a pas validé). Commits explicites, en français ou anglais cohérents.

## 8. Règles d'Éric (impératives)

- **Preuve avant affirmation** : « fait/vérifié » = quoi, où (`fichier:ligne`, commande, sortie lue, capture). Jamais « devrait fonctionner » sans le dire.
- Un échec, un saut, une prémisse fausse se disent à leur place.
- **Aucune dépense**, aucun envoi sortant, aucune suppression de données ; ne jamais exposer de secrets (clés, mots de passe, `.env`).
- Ne perturbe pas la file VR CyberDeck en cours sur winpitoune.
- Tiens à jour `ETAT.md` à la racine de ce dépôt (objectif, fait, reste, prochaines étapes, preuves) et `_bmad-output/`.
- Plafond de qualité : ne bâcle pas ; si le temps manque, livre une V1 stable et propre plutôt qu'une refonte à moitié.
- **Réponds en français** dans tes résumés.

## 9. Définition de « stable » pour la première livraison

- Typecheck + lint + tests verts ; renderer hybride construit.
- AppImage hybride SideDeck lancée sur winpitoune avec le moteur main officiel : catalogue chargé (3 085 jeux), recherche fluide, vues Tableau/Cartes virtualisées, inspecteur, file de transferts, appareil, réglages, thème clair/sombre + accent paramétrables — le tout vérifié par captures.
- Zéro régression fonctionnelle connue vs VRCD v2.2.0 (liste des vérifs dans le rapport).

## 10. Référentiel UI/UX Cappasoft et fin des refus (ajouté le 26 déc. 2026, 11:30)

### 10.1 `DESIGN.md` obligatoire

Le mail d'Éric du 26 déc. 2026 11:15 (« Cappasoft — Référentiel UI/UX 2026 et directives complètes pour les agents locaux ») joint **`DESIGN.md`**, placé à la racine de ce dépôt. C'est le standard UI/UX et le contrat de livraison pour toute création ou modification UI : **lis-le avant de coder** et applique-le avec le prompt court :

> « Lis DESIGN.md et applique-le à toute création ou modification UI. Respecte l'architecture et les conventions existantes, sélectionne une direction visuelle adaptée à la tâche, réutilise les composants et garantis les états fonctionnels. Avant de livrer, lance réellement l'application, navigue dans les parcours principaux sur plusieurs tailles d'écran, vérifie accessibilité et performance, inspecte les captures, corrige les anomalies et rapporte tests, résultats et limites. Les tests non exécutés doivent être explicitement identifiés. »

Points impératifs (détail dans `DESIGN.md`) : WCAG 2.2 AA réel (contrastes, cibles, focus, clavier, zoom 200 %, `prefers-reduced-motion`, deux thèmes), anti AI-slop (§10), tokens sémantiques sans valeurs arbitraires répétées, états charger/vide/aucun résultat/erreur/réseau lent testés, volumes et restauration de position, locale fr-CA, DoD §12 (lint, typecheck, build, tests, application lancée dans un navigateur, captures 360/390/768/1280/1440 px, axe, perfs mesurées). Ne jamais déclarer conforme/testé ce qui n'a pas été mesuré. `docs/DESIGN-SYSTEM.md` reste la source des tokens SideDeck ; `DESIGN.md` l'emporte sur accessibilité, états, DoD et anti AI-slop.

### 10.2 Etat de la réalisation (26 déc. 11:25)

- e1–e10 et e17–e18 : faits (renderer réécrit, 105 tests, recette Chromium 13 captures, commit `1c1415e` ; paquet hybride et déploiement winpitoune, commit `50315d7`).
- e11–e16 : en `revue` — essais matériels réels non exécutés (sideload, sauvegarde/restauration, console ADB, téléchargement réel, capacités sans casque/HUD/câbles).
- Reste à faire par le pilote (périmètre renderer seul, `src/renderer/`) : audit de conformité `DESIGN.md` du renderer existant et corrections des écarts (dont le dialogue hérité `Upload Games` en anglais, `src/renderer/src/components/UploadGamesDialog.tsx:162`, et les libellés anglais/styles intégrés restants signalés dans `_bmad-output/livraison-v1.md`), captures aux 5 largeurs, contrastes, clavier/zoom, puis rapport et suivi.

### 10.3 Paquet hybride : ne plus refuser

Le paquet hybride est déjà construit, déployé et vérifié sur winpitoune (e18) : `winpitoune:/home/eric/Applications/sidedeck/SideDeck-1.0.0-x86_64.AppImage`, produit par `scripts/package-hybrid.sh`, preuve dans `_bmad-output/e18-paquet-hybride.md`. Après toute modification du renderer, relancer le script depuis le Mac pour reconstruire et redéployer (option `--no-deploy` pour construire seulement). Seul `out/renderer/` change dans `resources/app.asar` ; `out/main`, `out/preload` et les ressources non empaquetées restent ceux de la v2.2.0 officielle. L'objection « impossible de transférer l'identité de build » ne s'applique pas (le main officiel embarqué garde ses clés). Ne jamais marquer e18 bloqué ni le renvoyer à Éric ; en cas de doute, essayer et prouver par un log ou une capture.
- Rapport de livraison dans `_bmad-output/livraison-v1.md` : ce qui est fait, mesures de perfs avant/après, fichiers, procédure de lancement, limites/points ouverts pour Éric.
