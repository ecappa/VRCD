# Feedback d'Éric — SideDeck V2 (26 déc. 2026, ~11:47)

Verbatim :

> « c'est mieux - card view opion fait encore masquer l'écrn au complet. regarde la source et si d'autre boutons ne font pas ça. j'ai pas beaucoup d'effets visuels. »
>
> « feedback : pour la première rangée de cartes le border qui s'affiche sur le mouse over est masqué en haut - il faurait un padding supplémentaire pour éviter ça »

Périmètre renderer seul (`src/renderer/`), `src/main/`, `src/preload/`, `window.api` intacts. S'ajoute à `DESIGN.md` et à `_bmad-output/feedback-eric-v1.md`.

## 1. Bug des portails Fluent : « Card view options » masque tout l'écran

Reproduit et diagnostiqué sur winpitoune (build `3e3d22e`, AppImage sha256 `a5e80d7d6068894e…`), capture `_bmad-output/recette-design/bug-portail-card-view-options.png`.

- **Symptôme** : clic sur le bouton « Card view options » (`Popover`/`PopoverTrigger`/`PopoverSurface`, `src/renderer/src/components/GamesView.tsx:3121-3260`) → tout l'écran devient un aplat gris opaque, seul le popover reste visible.
- **Cause (prouvée par CDP et les styles calculés)** : Fluent UI v9 crée un nœud portail `div[data-portal-node="true"]` ajouté à `document.body` par `usePortalMountNode()` (`@fluentui/react-portal`) avec `position:absolute; top:0; left:0; right:0; z-index:1000000`. Ce nœud hérite de la classe `sd-fluent` du `FluentProvider` racine → la règle `.sd-fluent { height: 100dvh }` (`src/renderer/src/design/shell.css:45`) le rend **plein écran** (1200×900 mesuré), et le style FluentProvider `background-color: var(--colorNeutralBackground1)` (rgb(41,41,41) en sombre) le rend **opaque**. Il recouvre donc toute l'application au z-index 1000000.
- **Correctif attendu à la racine** (pas bouton par bouton) : neutraliser ce nœud portail, p. ex. en CSS `.sd-fluent[data-portal-node="true"] { height: auto; background-color: transparent; }` (ou variante équivalente), ou en changeant `height` pour qu'il ne s'applique qu'au provider racine. Vérifier que le popover reste ancré au bouton, que le clic extérieur ferme, que Tab/Échap marchent, et que le portail ne bloque plus les clics.
- **Recenser tous les overlays Fluent** qui passent par ce portail : `Popover` (options vue cartes/tableau), `Menu`/`MenuPopover` (menu « Manual Install » du panneau latéral, `GamesView.tsx:2889-2930`), `Tooltip`, `Dropdown`/`Combobox`, etc. Les tester réellement (bouton cliqué → capture + fond visible) et ajouter une régression (test ou recette documentée). Les `Dialog` passent déjà par `mountNode={document.getElementById('portal')}` : vérifier sans supposer.

## 2. Bordure de survol coupée sur la première rangée de cartes

- **Cause** : `.sd-card-scroll` (`shell.css:376`) est en `overflow: auto` sans padding en haut, et `.game-card:hover` applique `transform: translateY(-2px)` (`shell.css:789-793`) → la bordure/outline du haut de la première rangée sort du conteneur et est rognée.
- **Correctif** : ajouter un padding en haut du conteneur scroll (p. ex. `padding-block: var(--sd-2)` ou au moins 4–6 px pour couvrir le déplacement de −2 px + la bordure 1 px + l'outline focus 2 px décalé de 2 px) sans casser la virtualisation (`.sd-card-spacer`/`.sd-card-row` restent positionnés dans le conteneur). Vérifier première et dernière rangée, focus clavier, et mouvement réduit. Capture avant/après.

## 3. Plus d'effets visuels

Éric : « j'ai pas beaucoup d'effets visuels ». Renforcer les animations et micro-interactions sobres (DESIGN.md §4/§6/§10) :

- apparition en cascade des cartes/lignes (stagger léger, ~150-300 ms au total) au chargement et au changement de filtre/tri ;
- transition au changement de tri (FLIP/layout) et à la bascule tableau ↔ cartes ;
- zoom léger de la jaquette et élévation/bordure animée au survol des cartes ;
- entrée/sortie glissée de l'inspecteur, ouverture des vues secondaires, transition de thème (crossfade) ;
- squelettes animés, barres de progression et toasts animés, indicateur actif de la navigation ;
- respecter `prefers-reduced-motion` et le réglage mouvement (réduit = instantané) ; pas de boucle au repos (CPU winpitoune/NoMachine), pas d'animation qui retarde une action, pas de néons/glows (DESIGN.md §10) ; vérifier que la fluidité ne régresse pas (p95 recherche/tri).

## 4. Fin de passe

`npm run typecheck`, `npm run lint`, `npm test`, build `vite build --config vite.renderer.config.ts` verts ; recette réelle (captures avant/après, 5 largeurs, 2 thèmes, mouvement réduit) ; commits explicites + push `ecappa/VRCD:sidedeck/front-v1` ; `scripts/package-hybrid.sh` pour reconstruire et redéployer sur winpitoune (sans toucher `~/Applications/data` ni VR CyberDeck PID 4244) ; capture réelle winpitoune ; `ETAT.md`, `_bmad-output/livraison-v1.md` et suivi `suivi.py`.
