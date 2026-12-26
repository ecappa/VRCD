# Feedback d'Éric — SideDeck V1 (26 déc. 2026, ~11:34)

Retour direct d'Éric après essai de l'AppImage déployée sur winpitoune (verbatim) :

> « les cartes sont pas terribles, je pense qu'on peut les améliorer, les icones sont boboches je pense qu'on peut avoir une meilleure librairie, quand je clique sur le bouton de tri l'écran s'efface complètement, je devrais avoir des raccourcis de tri plus cool, ca manque d'animations pour rendre ça plus user friendly, quand on clique sur un détail de carte on devrait pouvoir cliquer chercher sur internet une video si elle existe pas. »

Ces points s'appliquent en plus de l'audit `DESIGN.md` (commit `4e5af63`). Périmètre renderer seul (`src/renderer/`), `src/main/`, `src/preload/`, `window.api` intacts.

## Constats préliminaires (relevés par OpenCode dans le build déployé `index-D4r8j-hq.js`)

- L'inspecteur de détail affiché est **encore le composant legacy `GameDetailsDialog`** (`GameInspector.tsx` = 26 lignes qui l'enveloppe) : styles inline, `--vrcd-neon`, monospace, sections `// DESCRIPTION`, `// SAVE BACKUP [BETA]`, `▼ TRAILER`, `no trailer found`, `Know a trailer? Suggest one`. C'est une grande partie de l'impression « pas fini ».
- Les icônes sont `@fluentui/react-icons` (mélange de styles Fluent), pas une famille unique soignée.
- Le build du 11:14 a un en-tête de colonne de tableau legacy (`div.cursor-pointer.select-none` + `⇅` inline, pas de `<button>`) ; ton travail en cours (11:33) introduit `button.sd-sort-button` — bien couvrir le tri et son clic.
- Le dialogue hérité `UploadGamesDialog` (anglais) est déjà en cours de refonte dans ton WIP.
- `src/main/index.ts:328` : `setWindowOpenHandler` appelle `shell.openExternal(details.url)` → un `<a target="_blank" href="https://…">` ou `window.open(url)` dans le renderer ouvre le navigateur système sans toucher à main/preload.

## Actions attendues

1. **Cartes (F1)** — refonte visuelle des cartes de jeu (vue cartes, et cohérence des lignes du tableau) : jaquette 16:9 avec placeholder soigné, hiérarchie titre / paquet / version / taille / popularité lisible, badges discrets `Installé` / `Mise à jour`, étoile favori, états survol/focus/actif, densité réglable respectée. Sobre et dense, pas de cartes dans des cartes. S'inspirer de deux références de produits réels (DESIGN.md §1) et dire lesquelles.
2. **Icônes (F2)** — remplacer `@fluentui/react-icons` par une seule famille soignée et cohérente ; **Lucide** est recommandé par DESIGN.md §11 (`lucide-react`, licence ISC, vérifier l'accès npm sur minis ; si npm indisponible, le dire et proposer un plan). Taille/trait homogènes, `aria-label` pour les boutons icône seule, aucune icône décorative arbitraire. Couvrir shell, tableaux, cartes, inspecteur, réglages, dialogues.
3. **Bug tri (F3)** — « quand je clique sur le bouton de tri l'écran s'efface complètement ». Reproduire sur le build réel (AppImage winpitoune, CDP 9223, ou Chromium local), trouver la cause, corriger, ajouter un test de régression Vitest. Vérifier aussi une **ErrorBoundary** avec reprise (si un crash de rendu vide la racine, l'utilisateur ne doit plus voir un écran vide) + test. Tester le tri dans la vue tableau **et** dans les options de la vue cartes (le sélecteur/`▲ ASC ▼ DESC` de la vue cartes sont encore en style néon legacy).
4. **Raccourcis de tri « plus cool » (F4)** — contrôles de tri soignés et rapides : barre/menu de tri (popover ou chips) avec toutes les clés (Titre, Version, Popularité, Taille, Mise à jour), sens asc/desc visible, et raccourcis clavier découvrables (ex. `S` ouvre le menu de tri, `1`–`5` choisissent la colonne, flèches ou `A`/`D` inversent le sens) sans conflit avec `⌘/Ctrl+K`, `/`, `Esc`, `j/k` existants ; les afficher dans l'aide des raccourcis et au clavier seul.
5. **Animations (F5)** — micro-interactions 120–200 ms, transitions entre vues (View Transitions API si dispo), apparition en cascade douce des cartes/lignes, hover/press, entrée/sortie de l'inspecteur (slide), transition fluide au changement de tri (FLIP/layout), skeletons d'images. Respecter `prefers-reduced-motion` et le réglage mouvement (réduit/standard/riche). Interdit : boucles au repos (CPU winpitoune/NoMachine), animations qui ralentissent une action.
6. **Vidéo manquante (F6)** — dans le détail d'un jeu, quand aucun trailer n'est trouvé (ou quand il est masqué), offrir un bouton/lien clair « Chercher une vidéo sur le Web » (recherche YouTube pré-remplie avec le nom du jeu + VR trailer, ex. `https://www.youtube.com/results?search_query=<nom du jeu> VR trailer`) qui ouvre le navigateur système via `<a target="_blank">` / `window.open` (main intercepte `setWindowOpenHandler` → `shell.openExternal`). Libellé fr/en, focus visible, accessible. Ne pas ouvrir de fenêtre Electron interne.

## Fin de passe

- `npm run typecheck`, `npm run lint`, `npm test`, build `vite build --config vite.renderer.config.ts` verts.
- Recette réelle (captures avant/après, 5 largeurs, 2 thèmes, mouvement réduit), contrastes/clavier/zoom/axe selon DESIGN.md §12.
- Commits explicites, push `ecappa/VRCD:sidedeck/front-v1`, puis `scripts/package-hybrid.sh` (rebuild + redéploiement winpitoune ; `--no-deploy` pour construire seulement), capture réelle sur winpitoune, `ETAT.md`, `_bmad-output/livraison-v1.md` et suivi `suivi.py`.
