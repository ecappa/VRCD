# Spécifications détaillées — Refonte « adulte » du front de VR CyberDeck (v2.2.0)

**Date :** 2026-12-26  
**Objet :** État des lieux technique, audit visuel/UX/performance, design system cible, spécifications écran par écran et stratégie de fork pour obtenir une interface mature, rapide et utilisable de VR CyberDeck.  
**Mode :** Analyse et spécifications uniquement (lecture seule ; aucune modification de l'app en cours sur `winpitoune`, aucun fork ni code créé).

**Sources vérifiées :**
- Copie extraite de l'AppImage v2.2.0 : `/private/var/folders/6g/vkg46b893b95b6vgmbg6ky4r0000gn/T/opencode/vrcd-extracted/` (`package.json`, `VERSIONING.md`, `out/main/index.js`, `out/preload/index.js`, `out/renderer/index.html`, `out/renderer/assets/index-CuKEf-L4.js`, `out/renderer/assets/index-C4bUPetV.css`, `tsconfig.node.tsbuildinfo`, `data/README.md`)
- Dépôt public upstream vérifié via GitHub API : `https://github.com/DeliciousMeatPop/VRCD` (`package.json`, `electron.vite.config.ts`, `electron-builder.yml`, `README.md`, arborescence `src/`, licence `GPL-3.0`)
- Historique local et référence visuelle d'Éric : `travaux/perso/quest-vr/README.md`, `travaux/perso/quest-torrent/ETAT.md`, `travaux/perso/quest-torrent/rapports/20261226-analyse-pilotage-vrcd-antigravity.md`, `travaux/perso/quest-torrent/rapports/20261226-tri-jeux-quest3.html`
- Capture en direct de l'écran `winpitoune` : `http://127.0.0.1:8765/frame.jpg` (observée, affichait Chrome ouvert sur `github.com/DeliciousMeatPop/VRCD` avec notification bureau VRCD ; l'interface VRCD elle-même a été auditée directement depuis le CSS et le JSX non minifié du bundle)

---

## Synthèse exécutive

- **En quoi c'est codé :** Electron 36 + React 19 + TypeScript 5.8 + Vite 6 (`electron-vite` 3.1) + **Fluent UI React v9** (`@fluentui/react-components` 9.65) + **TanStack Table v8** + **TanStack Virtual v3**.
- **Ce qu'était « la précédente » :** **ApprenticeVR** (`github.com/jimzrt/apprenticeVr`), utilisé par Éric d'avril à mai 2026 (`~/.config/apprenticevr/downloads/` sur `winpitoune`), arrêté en octobre 2026 sur erreur `403 Forbidden` (`travaux/perso/quest-vr/README.md`). **VR CyberDeck est littéralement un fork d'ApprenticeVR** (confirmé dans le `README.md` de VRCD et par la clé `avr-table-prefs-v6` à `index-CuKEf-L4.js:51883`) : il a conservé le moteur solide d'ApprenticeVR, ajouté de vraies améliorations métier (5 téléchargements parallèles, vue cartes, badges NEW/UPDATED, backups BETA, ADB Shell, trailers nocookie, auto-update), puis plaqué par-dessus une couche esthétique « terminal hacker » envahissante.
- **Bonne nouvelle pour le fork :** le dépôt `DeliciousMeatPop/VRCD` est **public sous licence GPL-3.0** (965 commits, actif au 25 déc. 2026) et toute l'API métier est déjà proprement isolée derrière `window.api` (`src/preload/index.ts`).
- **Piège critique à connaître avant de forker :** `electron.vite.config.ts:7-36` exige des secrets de build (`VRSRC_API_KEY`, `VRSRC_CLIENT_ID`, `VRSRC_BUILD_SECRET`, absents du dépôt public) pour obfusquer la clé du serveur VRP par défaut **uniquement dans le processus `main`**. Sans ces secrets, un build complet de `main` échoue ou reçoit `403` sur le serveur par défaut. **Solution recommandée :** forker le dépôt pour réécrire proprement `src/renderer/` seul, et packager soit avec un miroir/serveur configuré par l'utilisateur, soit en injectant le bundle `out/renderer/` compilé dans l'AppImage officielle v2.2.0 (qui garde intact `out/main/index.js` et ses mécanismes d'authentification).

---

## 1. En quoi c'est codé — état des lieux technique exact

### 1.1 Stack complète et versions vérifiées

Relevé croisé entre `package.json` du dépôt `DeliciousMeatPop/VRCD` (branche `main`, v2.2.0) et le bundle extrait de l'AppImage sur `winpitoune` :

| Couche | Technologie | Version (`package.json` / runtime) | Preuve |
|---|---|---|---|
| Runtime desktop | Electron / Chromium | `^36.4.0` (runtime constaté : `Electron/36.9.5`, `Chrome/136.0.7103.177`) | `package.json` GitHub ; rapport pilotage §1 |
| UI Framework | React + ReactDOM | `^19.1.0` | `package.json` GitHub |
| Langage | TypeScript | `^5.8.3` (`tsbuildinfo` v6.0.2) | `package.json` GitHub ; `tsconfig.node.tsbuildinfo` |
| Bundler | Vite + `electron-vite` | Vite `^6.3.5` / `electron-vite` `^3.1.0` | `package.json` ; `electron.vite.config.ts` |
| Packaging | `electron-builder` | `^26.0.12` (cibles AppImage, deb, dmg, nsis, portable) | `electron-builder.yml` |
| Design system de base | Fluent UI React v9 + Griffel | `@fluentui/react-components ^9.65.0`, `@fluentui/react-icons ^2.0.302` | `package.json` GitHub ; `index-CuKEf-L4.js` (L16072–48000) |
| Tableau & virtualisation | TanStack Table + Virtual | `@tanstack/react-table ^8.21.3`, `@tanstack/react-virtual ^3.13.10` | `package.json` GitHub ; `index-CuKEf-L4.js:52866, 52901` |
| Dates / Markdown | `date-fns`, `marked` | `^4.1.0` (renderer), `^18.0.2` (main/deps) | `package.json` |
| Gestion d'état | React Context API (7 providers) + `localStorage` | Natif React (pas de Redux/Zustand/Router) | `src/renderer/src/context/*` |
| Navigation | État local `useState(0 | 1)` + 2 `Drawer` + modales | Pas de `react-router` | `index-CuKEf-L4.js:63646-63664` |
| Style | 7 fichiers CSS globaux + `makeStyles` (Griffel) + **667 `style={{}}` inline** | Pas de Tailwind ni CSS Modules | `src/renderer/src/assets/*.css` ; comptage bundle |
| Backend Main | `@devicefarmer/adbkit ^3.3.8`, `axios ^1.9.0`, `execa ^9.6.0`, `node-7z ^3.0.0`, `electron-log ^5.4.1`, `ini ^5.0.0`, `pingman ^2.0.0`, `compare-versions ^6.1.1` | Node (externe via `externalizeDepsPlugin()`) | `package.json` extrait ; `electron.vite.config.ts:23` |
| Tests | Vitest `^4.1.10`, `@testing-library/react ^16.3.2`, `jsdom ^26.1.0`, `node --test` | 20+ fichiers de tests dans `src/` | Arborescence GitHub ; `vitest.config.ts` |

### 1.2 Disponibilité du code source, licence et taille des bundles

- **Dans l'AppImage extrait :**
  - **Pas de dossier `src/`** (exclu par `!src/*` dans `electron-builder.yml:8`), **aucune sourcemap (`.map`)**, et un `package.json` de production allégé (27 lignes, sans `scripts` ni `devDependencies`).
  - En revanche, les artefacts compilés ne sont **pas minifiés** (noms de variables, commentaires et structure lisibles) :
    - `out/main/index.js` : **460,5 Ko** (11 921 lignes)
    - `out/preload/index.js` : **19,9 Ko** (353 lignes)
    - `out/renderer/index.html` : **313 o** (13 lignes)
    - `out/renderer/assets/index-CuKEf-L4.js` : **2,5 Mo** (65 266 lignes — dont ~35 000 lignes de vendor React/Fluent UI/Griffel/TanStack et ~23 866 lignes de code applicatif)
    - `out/renderer/assets/index-C4bUPetV.css` : **40,0 Ko** (1 836 lignes)
    - Images embarquées dans le renderer : `sideloader-bg-C5jUOXly.png` (**1,5 Mo**), `not-on-server-BVLveg1i.png` (**529,8 Ko**), `game-placeholder-DxOc9tm3.png` (**24,4 Ko**).
- **Sur GitHub (upstream officiel) :**
  - Dépôt **public** : `https://github.com/DeliciousMeatPop/VRCD` (223 étoiles, 8 forks, 965 commits, dernier push le `2026-12-25`).
  - Licence : **GNU General Public License v3.0 (`GPL-3.0`)** (`LICENSE`, 35 138 o). Le fork est donc légalement libre (avec obligation de conserver GPL-3.0 si distribué publiquement).
  - Contient l'intégralité de `src/main/`, `src/preload/`, `src/renderer/`, `src/shared/`, les scripts de build, `VERSIONING.md`, `electron.vite.config.ts`, `electron-builder.yml`, `pnpm-lock.yaml` et `package-lock.json`.

### 1.3 Architecture Main / Preload / Renderer et cartographie des écrans

Le découpage est sain sur le plan des frontières processus, mais monolithique dans le renderer :

1. **Processus Main (`src/main/`, ~30 fichiers TS → `out/main/index.js`) :**
   - `index.ts` crée `BrowserWindow` (`minWidth: 900`, `minHeight: 640`, `preload: "../preload/index.js"`, `sandbox: false`, `webSecurity: false` pour lire les jaquettes en `file://`, `webviewTag: true` pour les trailers YouTube — `out/main/index.js:11016-11057`).
   - Services métier découplés : `adbService`, `dependencyService`, `downloadService` (+ `queueManager`, `downloadProcessor`, `extractionProcessor`, `installationProcessor`), `gameService`, `metaStoreService`, `gameDescriptionService`, `mirrorService`, `settingsService`, `uploadService`, `backupService`, `wifiBookmarksService`, `updateService`, `logsService`, `portableSetup`.
2. **Preload (`src/preload/index.ts` → `out/preload/index.js`, 353 lignes) :**
   - Expose **11 espaces de noms typés** dans `window.api` via `contextBridge.exposeInMainWorld("api", api)` (`out/preload/index.js:46-345`) : `app`, `dependency`, `adb`, `games`, `downloads`, `uploads`, `updates`, `settings`, `logs`, `backup`, `mirrors`, `dialog`, `wifiBookmarks`, plus 3 listeners `onDependency*`.
   - Contrat IPC complet (~90 appels/événements) défini dans `src/shared/types/ipc.ts` (12 Ko) et `src/shared/types/index.ts` (26,5 Ko). **Le front ne touche jamais directement Node, le disque ou ADB** — tout passe par `window.api`.
3. **Renderer (`src/renderer/src/`) :**
   - **7 Providers React imbriqués** (`SettingsProvider`, `DependencyProvider`, `DownloadProvider`, `UploadProvider`, `AdbProvider`, `GamesProvider`, `GameDialogProvider`).
   - **Écrans et gros monolithes :**
     - `App.tsx` (542 o) : monte `AppLayoutWithProviders` + `IntroAnimation` par-dessus.
     - `AppLayout.tsx` (**51 Ko**) : shell global, `FluentProvider`, en-tête (`HackerConsole`, logo glitch, faux switch Dark Mode + modale blague), `TransferStrip`, bannière `DownloadStorageWarning`, `MainContent` (switch entre `currentView === 0` `DeviceList` et `1` `GamesView`), `Drawer` Transferts (700 px, onglets `DownloadsView` / `UploadsView`), `Drawer` Réglages (700 px), modale `CreditsDialog`, modale confirmation fermeture.
     - `GamesView.tsx` (**142,7 Ko** !) : concentre à lui seul le mode Sideloader sans serveur, le drag-and-drop global, la barre d'outils, les filtres, le tableau virtualisé TanStack, la grille de cartes non virtualisée, le menu contextuel, l'installation manuelle et le pont vers `GameDetailsDialog` / `AdbShellDialog`.
     - `Settings.tsx` (**85,9 Ko**) : 12 sections accordéon (`ServerConfigSettings`, `MirrorManagement`, `ExtraSystemsSettings`, `BackupPanel`, `MpUsernameSettings`, `LogUploadSettings`, `DownloadProxySettingsPanel`, `BlacklistSettings`, `MatrixIdentitySettings`, `TrailerScanSettings`, `ResetAppDataSettings`, etc.).
     - `DeviceList.tsx` (**42 Ko**) : liste USB + Wi-Fi bookmarks + `BreachSequence` animée + bouton `FIX USB ACCESS`.
     - `GameDetailsDialog.tsx` (**33,7 Ko**), `AdbShellDialog.tsx` (**28 Ko**) + `AdbShortcuts.tsx` (**22,2 Ko**), `DownloadsView.tsx` (**27,2 Ko**), `ErrorDetailDialog.tsx` (**23,2 Ko**), `MirrorManagement.tsx` (**18,7 Ko**), `UpdateNotification.tsx` (**15,6 Ko**), `NoteRenderer.tsx` (**13,8 Ko**), `UploadGamesDialog.tsx` (**11 Ko**), `LocalUploadDialog.tsx` (**9,9 Ko**), `IntroAnimation.tsx` (**9,5 Ko**), `UploadsView.tsx` (**6 Ko**), `UninstallWarningDialog.tsx` (**5,6 Ko**), `backup/*` (~27 Ko).
   - **Organisation CSS :**
     - 7 feuilles (`index.css`, `base.css`, `app.css`, `games-view.css` 25 Ko, `credits-dialog.css` 7,9 Ko, `device-list-breach.css` 4,6 Ko, `device-list.css` 2,5 Ko) compilées en un seul `index-C4bUPetV.css` (40 Ko).
     - **Seulement 5 variables CSS custom** à la racine (`index-C4bUPetV.css:1787-1792`) : `--vrcd-neon`, `--vrcd-neon-raw`, `--vrcd-purple`, `--vrcd-purple-raw`, `--vrcd-font-mono`, plus une surcharge `html.vrcd-colorblind` (`:1796-1801`).
     - **Pas de thème clair fonctionnel :** `FluentProvider` reçoit `teamsDarkTheme` / `teamsLightTheme` (`index-CuKEf-L4.js:63737`), mais les fonds `#050514` / `#030310` et les couleurs néon sont codés en dur partout dans le CSS et dans les 667 objets `style={{}}` inline — et le bouton « Dark Mode » de l'en-tête est un **faux switch en lecture seule** qui ouvre une blague (`isDarkModeJokeOpen`, `L63795-64080`).

### 1.4 Verdict technique net

> **C'est du Electron 36 + React 19 + TypeScript + Fluent UI v9 + TanStack Table/Virtual, issu d'un fork d'ApprenticeVR, en source ouverte GPL-3.0.**  
> Pour refaire le front proprement, il faut réécrire **uniquement `src/renderer/`** (~30 composants + CSS) sans toucher au moteur `main`/`preload` (`window.api` reste inchangé).  
> **Difficulté du fork :** **faible côté code front**, **moyenne côté build/packaging** à cause du seul point bloquant identifié : les clés build-time `VRSRC_*` exigées par `electron.vite.config.ts` pour `main` (contournable proprement — voir §6).

---

## 2. Audit de l'existant — pourquoi c'est « cyber ado » et lent

### 2.1 Audit visuel — l'esthétique « terminal hacker »

Les faits relevés dans `out/renderer/assets/index-C4bUPetV.css` et `out/renderer/assets/index-CuKEf-L4.js` expliquent exactement le ressenti d'Éric :

1. **Palette agressive et saturée :** fond bleu-noir `#050514` / `#030310` / `#02020e` (51 occurrences codées en dur dans le JSX), texte principal vert fluo `#39ff14` (`--vrcd-neon`, 497 occurrences), secondaire violet néon `#a855f7` (`--vrcd-purple`, 90 occurrences), cyan `#00d4ff` et rose `#ff88cc` dans les crédits. Le vert fluo saturé à 100 % sur fond quasi noir provoque un effet de halation (fatigue oculaire rapide en lecture de liste).
2. **Police monospace forcée partout :** `--vrcd-font-mono: 'Courier New', Courier, monospace` (`index-C4bUPetV.css:1792`, `DEFAULT_FONT_FAMILY = "cyberpunk"` à `index-CuKEf-L4.js:13148`) utilisée pour les boutons, filtres, métadonnées, modales, bandeaux et en-têtes — en `text-transform: uppercase` + `letter-spacing: 0.08em–0.22em`. Or `Courier New` est une fonte à traits maigres conçue pour les machines à écrire, notoirement pénible sur écran HiDPI et à densité élevée.
3. **Surcharge d'effets décoratifs et d'animations infinies :**
   - Titre `CYBERDECK` animé en **glitch RGB permanent** (`@keyframes glitch-shift` + `glitch-pulse` 5 s en boucle infinie sur `::before`/`::after`, `index-C4bUPetV.css:1726-1785`).
   - **Scanlines CRT** en superposition sur la séquence Breach et les Crédits (`repeating-linear-gradient` animé `scanlineDrift 0.8s linear infinite`, `:118-129`, `:269-280`).
   - **Radar animé + pulsation néon** (`radarSweep`, `ringPulse`, `ringPulse2`, `targetLockPulse`, `:3-115`).
   - **Clignotement simulé** (`crd-flicker` 4 s / 6 s, `crd-glow-pulse` 2,8 s, `dz-bounce`, `:367-424`, `:1491-1499`).
   - **25 `textShadow` et 35 `boxShadow` lumineux** (néon diffus sur texte, barres de progression, boutons et modales), jusqu'à 3 `drop-shadow` SVG empilés (`L63876`).
   - **Boutons et panneaux sci-fi biseautés** en `clip-path: polygon(...)` (`index-C4bUPetV.css:1388-1402`, `:1595-1607`) + image de fond cyberdeck 1,5 Mo (`sideloader-bg.png`).
4. **Gimmicks « ado » assumés :**
   - `IntroAnimation` (`L64413-64631`) : fausse frappe terminal + écran rouge `UNAUTHORIZED! ACCESS DENIED` puis `AUTHORIZED` au démarrage.
   - `BreachSequence` (`L43506`) : faux piratage radar à chaque connexion du Quest.
   - `g33kyu$3rn4m3$.json` : pseudonyme Matrix aléatoire généré par session.
   - `HackerConsole` (`L62591-62652`) : bloc 210 px à gauche du header affichant `SRV ONLINE / DEV QUEST 3 / LIB 3085 TITLES`.
   - `TransferStrip` (`L62673-62895`) : bandeau `// TRANSFER_BUS` clignotant/rotatif toutes les 4 s.
   - **Faux switch Dark Mode** (`L63795-64080`) : cliquer ouvre une modale avec SVG néon *« This is just for looks. Do people actually USE light mode? »* et bouton `[ *Cries in binary ]`.
   - Même le bouton `⚡ Disable ALL Extras` (`L58124`) ne retire que l'intro, le breach et la pluie Matrix du shell ADB : le néon, le glitch du titre, la HackerConsole, `TRANSFER_BUS`, les bordures fluorescentes et les 667 styles inline restent intacts.
5. **Audit contraste WCAG 2.1 (calculé mathématiquement sur `#050514` / `#02020f`) :**

| Élément mesuré dans VRCD v2.2.0 | Couleur effective | Contraste | Verdict WCAG AA (4,5:1 texte normal) |
|---|---|---|---|
| Texte néon pur `#39ff14` sur `#050514` | `#39ff14` | **14,92:1** | Passe techniquement, mais saturation 100 % → halation forte |
| Bouton filtre inactif (`rgba(57,255,20,0.5)`) | `#1f8214` | **4,10:1** | **Échec AA** |
| Sous-titre package / méta carte (`rgba(168,85,247,0.85)`) | `#9049d5` | **3,95:1** | **Échec AA** (très utilisé en 11 px !) |
| Placeholder recherche (`rgba(57,255,20,0.35)`) | `#175c14` | **2,48:1** | **Échec AA** |
| Numéro de version header (`rgba(168,85,247,0.6)`) | `#67359c` | **2,47:1** | **Échec AA** |
| Titre fenêtre Crédits (`rgba(0,212,255,0.45)` sur `#02020f`) | `#01607b` | **2,85:1** | **Échec AA** |
| Reliquat `.connected-device` (`#3c4043` sur `#050514`) | `#3c4043` | **1,93:1** | **Échec sévère** (reliquat ApprenticeVR clair) |
| Reliquat `.device-warning` (`#d93025` sur `#050514`) | `#d93025` | **4,24:1** | **Échec AA** |

> À comparer avec `20261226-tri-jeux-quest3.html` qu'Éric apprécie : même en mode sombre, la page utilise une typo système proportionnelle (`SF Pro Text` / `Inter`), des surfaces ardoise sobres (`#090b12` → `#131829`), des bordures discrètes (`rgba(255,255,255,.09)`), du texte blanc cassé (`#eef1fa`) + gris doux (`#9aa3bd`), des chiffres tabulaires (`tabular-nums`), et la couleur ne sert **qu'à la sémantique** (vert = garder, rose = virer, ambre = taille/espace).

### 2.2 Audit UX — frictions concrètes

1. **Architecture de navigation datée (modèle à 2 écrans + tiroirs) :**
   - `AppLayout` ne connaît que 2 vues (`0: DEVICE_LIST`, `1: GAMES`, `L63646-63649`). Les Transferts et les Réglages sont relégués dans deux `Drawer` latéraux de 700 px en overlay (`L64103-64120`) qui recouvrent le catalogue et empêchent de surveiller confortablement la file tout en parcourant les jeux.
   - L'écran d'accueil `DeviceList` force un passage par une vue dédiée avant d'arriver au catalogue (même avec l'auto-connect, la transition déclenche `BreachSequence` par défaut).
2. **37 appels `window.alert` / `window.confirm` natifs (`index-CuKEf-L4.js`) :**
   - Exemple dans `DownloadsView.tsx` (`L56252, 56258, 56264, 56275, 56279, 56286`) : chaque erreur d'installation ou de désinstallation fige l'interface avec une popup OS synchrone et un message vague (*« Failed to start installation. Please check the main process logs. »*).
3. **Fiche jeu en modale centrée bloquante (`GameDetailsDialog`, 33,7 Ko) :**
   - Pour comparer 5 jeux d'affilée (taille, version, description, note, statut), il faut : cliquer → attendre la modale → lire → fermer (`✕` ou clic extérieur, avec un `setTimeout(..., 300)` à `L52962` avant de vider `dialogGame`) → recommencer. Un inspecteur latéral non bloquant (type Finder / Linear / Steam) supprime 50 % des clics.
4. **Réglages fourre-tout (`Settings.tsx`, 86 Ko, 12 accordéons empilés) :**
   - Mélange réglages critiques (chemins de téléchargement, serveur/miroirs, proxy, parallélisme, gestion des doublons) avec gadgets (`Intro`, `Breach`, `Matrix Shell`, `Matrix Identity`, `Sound Effects`, `Trailer Scan`, bannière `Credits`).
5. **Erreurs critiques et cas réels mal accompagnés :**
   - **`SIGNATURE_MISMATCH`** (subi par Éric sur Beat Saber et SUPERHOT VR) : le seul bouton proposé est `Uninstall & Update (Erase Save Data)` (`L50185`) sans proposer en un clic « Sauvegarder les données puis réinstaller », alors que `BackupService` existe déjà dans l'app !
   - **État de file bloqué visuellement** (constaté sur H3VR 2 dans `ETAT.md` : reste affiché `Extracting 100` alors que le jeu est bien installé) : aucun bouton de resynchronisation/vérification par item ni distinction visuelle nette entre « téléchargé sur disque » et « installé sur le casque ».
6. **Défauts d'accessibilité et clavier :**
   - **`aria-label` inversés** dans le tableau (`L52626` : l'icône `isDownloaded` porte `aria-label="Installed"` ; `L52634` : `isInstalled` porte `aria-label="Downloaded"`).
   - **Aucun raccourci clavier métier** : pas de `⌘/Ctrl+K` ou `/` pour la recherche, pas de flèches ↑/↓ dans le catalogue, pas de `Entrée` pour ouvrir la fiche, pas de `Échap` unifié sur les overlays custom (`div` fixe `onClick` pour la modale fermeture et la blague Dark Mode, sans piège de focus ni `role="dialog"`).
   - **En-tête rigide :** `GamesView` calcule sa hauteur avec `height: calc(100vh - 110px)` (`L52051`) ; si le bandeau d'avertissement stockage (`DownloadStorageWarning`) ou la bannière de mise à jour (`UpdateNotification`) s'affichent, le calcul de hauteur casse le scroll interne sur les petits écrans (900×640 ou 1024×768).

### 2.3 Audit performance — faits prouvés vs hypothèses

#### Faits vérifiés dans le code

| # | Goulot constaté | Preuve exacte | Impact utilisateur |
|---|---|---|---|
| **P1** | **Vue Cartes NON virtualisée** : boucle `rows.map(...)` sur tous les jeux filtrés | `index-CuKEf-L4.js:55009-55088` (`useVirtualizer` n'est utilisé que pour la table à `:52901`) | En vue Cartes avec 3 085 jeux : **3 085 nœuds `.game-card`** (~25 000 éléments DOM) créés d'un coup. Freeze de plusieurs secondes au basculement table→cartes et à chaque filtre. |
| **P2** | **Zéro `loading="lazy"` sur les jaquettes** | Recherche `loading="lazy"` → **0 occurrence** dans tout le bundle ; `<img>` nu à `L52658` (table) et `L55032` (cartes) | En vue Cartes, Chromium lance simultanément jusqu'à **3 085 chargements/décodages d'images** `file://`. |
| **P3** | **Debounce recherche figé à 400 ms** + filtrage non indexé | `setTimeout(() => setGlobalFilter(val), 400)` (`L52421`) ; `filterGameNameAndPackage` appelle `.toLowerCase()` sur 3 chaînes par ligne à chaque filtre (`L52040-52046`) | Impression immédiate de « lenteur » à la frappe (latence minimale de 400 ms avant tout retour visuel), même quand le filtrage lui-même prend < 15 ms. |
| **P4** | **Re-renders globaux toutes les 300 ms pendant les transferts** | `DownloadService` émet `download:queue-updated` avec debounce 300 ms (`out/main/index.js:7458, 8063`) → `DownloadProvider` met à jour `queue` → `AppLayout` (`L63667`), `HackerConsole` (`L62591`) et `GamesView` (`L52530`) re-rendent tous ensemble | `HackerConsole` exécute **3 `.filter()` sur 3 085 jeux sans `useMemo`** (`L62596-62601`) à chaque tick ; `GamesView` reconstruit `downloadStatusMap` et re-render toutes les cartes si en vue Cartes. |
| **P5** | **Latence artificielle au boot et à la connexion** | `IntroAnimation` (`L64413`, timers de frappe + phases `unauthorized`/`authorized`/`fade`) + `BreachSequence` (`L43506`) actifs par défaut (`readBool(..., true)` à `L13149`) | Plusieurs secondes perdues avant l'accès au catalogue au premier usage. |
| **P6** | **Vérification upload candidates en boucle IPC séquentielle** | `GamesProvider.checkForUploadCandidates` (`L13564-13580`) : `for (const pkg of installedPackages) { await isGameBlacklisted(...); await getApplicationLabel(...); }` | Avec 40–80 apps sur le Quest, enchaîne des dizaines d'allers-retours IPC + commandes ADB `aapt`/dumpsys séquentielles au démarrage du jour. |
| **P7** | **Bundle renderer monolithique + assets lourds** | Un seul JS de **2,5 Mo** (`index-CuKEf-L4.js`), 0 `React.lazy`, Fluent UI v9 complet + Griffel CSS-in-JS runtime, `sideloader-bg.png` 1,5 Mo, `not-on-server.png` 530 Ko | Temps de parsing/évaluation JS initial inutilement élevé (Settings, AdbShell, Credits, Backups, ErrorDetailDialog chargés dès le boot). |
| **P8** | **667 objets `style={{}}` recréés dans les renders** + `click` listener global | Comptage JSX : 667 `style: {` ; listener `document.addEventListener("click", ..., true)` (`L63673-63686`) appelant `playSound("click")` sur tout clic | Garbage collection accrue et travail DOM/style inutile sur chaque interaction. |

#### Hypothèses probables (non mesurées au profileur sur `winpitoune` pour respecter la lecture seule)

- **H1 — Coût GPU/CPU des animations infinies et `backdrop-filter: blur()` sur `winpitoune` via NoMachine/X11 :** les animations CSS permanentes (`glitch-shift`, `scanlineDrift`, `crd-glow-pulse`) et `backdrop-filter: blur(4px)` forcent des repaints/compositing continus ; sur une session distante NoMachine (encodage vidéo de l'écran), chaque pixel qui scintille déclenche du trafic vidéo et de la charge CPU.
- **H2 — Payload IPC `games:get-games` :** transfère les 3 085 objets complets d'un bloc à chaque sync ; l'impact mémoire/sérialisation est probablement modéré (~2–4 Mo JSON), mais amplifié si couplé à `primeLibraryDescriptions` (`L13503-13514`).

---

## 3. Direction artistique « adulte » — design system proposé

### 3.1 Principes directeurs

Objectif : un **outil de bureau sobre, précis et rapide**, dans la lignée d'**ApprenticeVR**, **Linear**, **Apple HIG / Finder**, **Raycast** et la page `20261226-tri-jeux-quest3.html` validée par Éric.

1. **Calme visuel :** surfaces neutres (ardoise en sombre, gris-blanc papier en clair), bordures 1 px nettes, **zéro glow, zéro néon, zéro scanline, zéro glitch, zéro `clip-path` biseauté**.
2. **Hiérarchie typographique avant tout :** police système proportionnelle lisible, contrastes de poids et de taille clairs ; la police monospace est **strictement cantonnée** aux identifiants techniques (`com.beatgames.beatsaber`), commandes ADB et données chiffrées alignées.
3. **Couleur = information, jamais décoration :** 90 % de l'interface est neutre ; l'accent bleu signale l'action principale et le focus ; vert = installé/succès, ambre = mise à jour/avertissement, rouge = erreur/action destructive.
4. **Densité maîtrisée :** afficher les données utiles d'un coup d'œil (titre, taille, version, statut, popularité) avec un rythme d'espacement 4/8 px constant, sans chrome inutile.
5. **Micro-animations sobres et utiles :** transitions courtes `120–160 ms ease-out` uniquement sur les changements d'état (`background-color`, `border-color`, `opacity`, `transform`), **0 animation infinie décorative**, respect strict de `@media (prefers-reduced-motion: reduce)`.
6. **Respect du choix de l'utilisateur :** vrai mode **Sombre**, vrai mode **Clair** et mode **Système** (par défaut), plus mode daltonien fonctionnel (doubles signaux couleur + icône + libellé).

#### Ce qu'on garde de VR CyberDeck (ADN fonctionnel) vs ce qu'on retire

- **Conservé intégralement :** moteur ADB/rclone/7zzs/install.txt via `window.api`, téléchargements parallèles (1–5), vues Tableau + Cartes, favoris (étoiles), badges `Nouveau` / `Mis à jour`, filtre Ports & 18+, mode Sideloader sans serveur (glisser-déposer APK/ZIP/dossier/OBB), ADB Shell + raccourcis + macros perso, gestion des miroirs/proxy, sauvegarde de données BETA, trailers YouTube `nocookie` (repliés par défaut), confirmation avant fermeture si transferts actifs, auto-updater, mode portable `VRCyberDeck.ini`.
- **Supprimé :** `IntroAnimation`, `BreachSequence`, `HackerConsole`, `g33kyu$3rn4m3$`, `MatrixIdentitySettings`, pluie Matrix dans `AdbShellDialog`, faux switch Dark Mode (`isDarkModeJokeOpen`), effets sonores gadgets (ou désactivés et retirés de la surface), titre glitché, fond `sideloader-bg.png` (1,5 Mo), bannière crédits clignotante.

### 3.2 Tokens complets (Sombre + Clair, contrastes WCAG vérifiés)

Tous les ratios ci-dessous ont été calculés selon la formule de luminance relative WCAG 2.1. Chaque texte dépasse **WCAG AA (≥ 4,5:1)** ; le texte primaire et secondaire dépasse **WCAG AAA (≥ 7:1)** en sombre et s'en approche/le dépasse en clair.

#### Palette Sombre (`[data-theme="dark"]` — par défaut si OS sombre)

| Token CSS | Valeur Hex | Rôle | Contraste vérifié |
|---|---|---|---|
| `--bg-canvas` | `#0D1017` | Fond global de la fenêtre / sidebar | Base |
| `--bg-surface` | `#141923` | Fond principal (table, cartes, panneaux) | Surface principale |
| `--bg-elevated` | `#1C2331` | Barres d'outils, menus, modales, hover ligne | Surface élevée |
| `--bg-subtle` | `#181F2C` | Zébrage léger (optionnel), puces inactives | Subtil |
| `--border-subtle` | `#232B3B` | Séparateurs internes, lignes de tableau | Séparation discrète |
| `--border-default` | `#2A3346` | Bordures de cartes, champs, boutons | 1,39:1 vs surface |
| `--border-strong` | `#3B4760` | Bordure hover / contrôle actif | Net |
| `--text-primary` | `#EEF2F7` | Titres, noms de jeux, valeurs clés | **16,93:1** sur canvas / **15,66:1** sur surface (**AAA**) |
| `--text-secondary` | `#A3B0C5` | Métadonnées, labels, descriptions | **8,67:1** sur canvas / **8,02:1** sur surface (**AAA**) |
| `--text-tertiary` | `#7D8CA6` | Placeholders, horodatages, aides | **5,59:1** sur canvas / **5,17:1** sur surface (**AA**) |
| `--accent` | `#2563EB` | Bouton primaire, onglet/filtre actif | Texte `#FFFFFF` : **5,17:1** (**AA**) |
| `--accent-hover` | `#1D4ED8` | Survol bouton primaire | Plus sombre |
| `--accent-text` | `#60A5FA` | Liens, texte accentué sur fond sombre | **6,92:1** sur surface (**AA+**) |
| `--accent-soft` | `rgba(59, 130, 246, 0.14)` | Fond de sélection / puce active | Teinte légère |
| `--status-success` | `#34D399` | Installé, connecté, terminé | **9,16:1** sur surface (**AAA**) |
| `--status-success-bg` | `rgba(52, 211, 153, 0.12)` | Fond badge Installé | — |
| `--status-warning` | `#FBBF24` | Mise à jour dispo, espace faible, avertissement | **10,54:1** sur surface (**AAA**) |
| `--status-warning-bg` | `rgba(251, 191, 36, 0.12)` | Fond badge Mise à jour | — |
| `--status-danger` | `#F87171` | Erreur, signature mismatch, suppression | **6,36:1** sur surface (**AA+**) |
| `--status-danger-bg` | `rgba(248, 113, 113, 0.12)` | Fond alerte / bouton danger | — |
| `--focus-ring` | `#93C5FD` | Anneau de focus clavier (`2px solid`, `outline-offset: 2px`) | **9,76:1** sur surface |

#### Palette Clair (`[data-theme="light"]`)

| Token CSS | Valeur Hex | Rôle | Contraste vérifié |
|---|---|---|---|
| `--bg-canvas` | `#F6F7F9` | Fond global / sidebar | Base |
| `--bg-surface` | `#FFFFFF` | Cartes, table, inspecteur, champs | Surface principale |
| `--bg-elevated` | `#EEF1F5` | Barres d'outils, hover, surfaces secondaires | Surface élevée |
| `--bg-subtle` | `#F1F4F8` | Zébrage léger, puces inactives | Subtil |
| `--border-subtle` | `#E5E9F0` | Lignes de tableau, séparateurs internes | Discret |
| `--border-default` | `#CBD3DF` | Bordures cartes, champs, boutons | 1,51:1 vs surface |
| `--border-strong` | `#94A3B8` | Bordure hover / actif | Net |
| `--text-primary` | `#111827` | Titres, noms de jeux, valeurs clés | **17,74:1** sur surface (**AAA**) |
| `--text-secondary` | `#4B5563` | Métadonnées, descriptions, labels | **7,56:1** sur surface (**AAA**) |
| `--text-tertiary` | `#5E6B80` | Placeholders, aides, dates | **5,40:1** sur surface (**AA**) |
| `--accent` | `#2563EB` | Bouton primaire, indicateur actif | Texte `#FFFFFF` : **5,17:1** (**AA**) |
| `--accent-hover` | `#1D4ED8` | Survol bouton primaire | — |
| `--accent-text` | `#1D4ED8` | Liens, texte accentué | **6,70:1** sur surface (**AA+**) |
| `--accent-soft` | `rgba(37, 99, 235, 0.10)` | Fond sélection / puce active | — |
| `--status-success` | `#047857` | Installé, connecté, terminé | **5,48:1** sur surface (**AA**) |
| `--status-success-bg` | `rgba(4, 120, 87, 0.10)` | Fond badge Installé | — |
| `--status-warning` | `#B45309` | Mise à jour dispo, avertissement | **5,02:1** sur surface (**AA**) |
| `--status-warning-bg` | `rgba(180, 83, 9, 0.10)` | Fond badge Mise à jour | — |
| `--status-danger` | `#B91C1C` | Erreur, action destructive | **6,47:1** sur surface (**AA+**) |
| `--status-danger-bg` | `rgba(185, 28, 28, 0.10)` | Fond alerte / danger | — |
| `--focus-ring` | `#2563EB` | Anneau de focus clavier (`2px solid`, `outline-offset: 2px`) | **5,17:1** sur surface |

#### Typographie, espacements, rayons, élévations, icônes et états

- **Familles :**
  - `--font-sans`: `-apple-system, BlinkMacSystemFont, "SF Pro Text", "Inter", "Segoe UI", Roboto, system-ui, sans-serif`
  - `--font-mono`: `ui-monospace, "SF Mono", "JetBrains Mono", Menlo, Consolas, monospace` (uniquement pour `packageName`, hashes, chemins fichiers, sortie ADB Shell)
- **Échelle typographique** (compatible avec le réglage `fontScale` 90 % – 150 % via `rem` sur `html`) :
  - `xs` : `11px / 1.35` (weight `500–600`, badges, labels de colonnes, barre de statut)
  - `sm` : `12px / 1.4` (weight `400–500`, métadonnées secondaires, `packageName`, dates)
  - `base` : `13.5px / 1.45` (weight `400–500`, cellules tableau, corps, boutons, champs)
  - `md` : `15px / 1.4` (weight `600`, titres de cartes, sous-sections)
  - `lg` : `18px / 1.3` (weight `650`, `letter-spacing: -0.015em`, titre de panneau/vue)
  - `xl` : `22px / 1.2` (weight `700`, `letter-spacing: -0.02em`, titre de la fiche jeu)
  - **Chiffres tabulaires obligatoires** (`font-variant-numeric: tabular-nums`) sur : tailles (Mo/Go), vitesses (Mo/s), pourcentages, ETA, batterie, espace disque, compteurs de filtres, versions et popularité.
- **Grille d'espacement (base 4 px) :** `--space-1: 4px`, `--space-2: 8px`, `--space-3: 12px`, `--space-4: 16px`, `--space-5: 20px`, `--space-6: 24px`, `--space-8: 32px`.
- **Rayons :** `--radius-sm: 6px` (boutons, champs, lignes sélectionnées), `--radius-md: 8px` (miniatures, alertes, menus), `--radius-lg: 12px` (cartes, modales, inspecteur), `--radius-pill: 999px` (puces de filtre, badges statut).
- **Élévations :**
  - Niveau 0 (plat) : bordure `1px solid var(--border-subtle)`, pas d'ombre.
  - Niveau 1 (carte/popover) : `0 4px 16px rgba(0, 0, 0, 0.24)` (sombre) / `0 2px 8px rgba(15, 23, 42, 0.08)` (clair).
  - Niveau 2 (modale/toast) : `0 16px 40px rgba(0, 0, 0, 0.45)` (sombre) / `0 12px 32px rgba(15, 23, 42, 0.14)` (clair).
- **Iconographie :** `@fluentui/react-icons` déjà présent (ou `lucide-react` 16/20 px, trait 1,75 px, couleur `currentColor` — jamais de néon ni de `drop-shadow`). Toujours apparier icône + libellé ou tooltip accessible.
- **États interactifs unifiés :**
  - `hover` : fond `--bg-elevated`, bordure `--border-strong` (`transition: background-color 120ms ease, border-color 120ms ease`).
  - `active` : opacité `0.9` ou légère translation/fond pressé (jamais de bounce).
  - `focus-visible` : `outline: 2px solid var(--focus-ring); outline-offset: 2px;` (jamais `outline: none` sans remplacement).
  - `disabled` : `opacity: 0.42; cursor: not-allowed; pointer-events: none`.
  - `selected` : fond `--accent-soft`, barre verticale gauche `2px solid var(--accent)` sur ligne de table ou item de sidebar.

### 3.3 Gabarit (App Shell bureau) et comportement responsive

Remplacement du header 110 px + 2 drawers par un **App Shell 4 zones** classique des apps desktop modernes :

```
┌───────────────┬─────────────────────────────────────────┬───────────────────────┐
│ Sidebar 220px │ Topbar contextuelle (52px)              │                       │
│               │ [🔍 Rechercher ⌘K] [Filtres] [Tri] [⊞≡] │                       │
│ • Catalogue   ├─────────────────────────────────────────┤ Inspecteur latéral    │
│ • Transferts 3│                                         │ (380–420px, repliable)│
│ • Casque      │         Zone principale                 │                       │
│ • Sauvegardes │   (Tableau virtualisé ou Grille         │ Jaquette, méta,       │
│               │    de cartes virtualisée)               │ description, actions  │
│ ───────────── │                                         │ contextuelles         │
│ • Réglages    │                                         │                       │
│ [Casque: 82%] │                                         │                       │
├───────────────┴─────────────────────────────────────────┴───────────────────────┤
│ Barre de statut (28px) : Quest 3 (USB · 235 Go libres) │ RE4 Install. 64% · 18 Mo/s │ Catalogue sync 10:12 │
└─────────────────────────────────────────────────────────────────────────────────┘
```

#### Comportement aux largeurs clés (minimum fenêtre `900×640` conservé)

| Largeur fenêtre | Sidebar | Zone Catalogue (Table / Cartes) | Inspecteur de jeu |
|---|---|---|---|
| **1024 px** (et 900–1199 px) | Réduite en **rail d'icônes 60 px** (tooltips au survol, dépliable) | Table : colonnes essentielles (Étoile, Jaquette, Nom/Package, Version, Taille, Statut). Cartes : 3–4 colonnes | **Overlay coulissant** (380 px à droite, `Échap` pour fermer) pour ne pas écraser le tableau |
| **1280 px** (laptop standard) | **Complète 212 px** (rétractable) | Table : toutes colonnes sauf Popularité si inspecteur ouvert. Cartes : 3–4 colonnes (avec inspecteur) ou 5 (sans) | **Panneau latéral ancré 380 px** (fermable) |
| **1440 px** (desktop confort) | **Complète 220 px** | Table : toutes colonnes confortables. Cartes : 4–5 colonnes (avec inspecteur) ou 6 (sans) | **Panneau latéral ancré 400 px** |
| **1920 px** (grand écran) | **Complète 232 px** | Table : toutes colonnes avec `Nom / Package` expansible (max largeur de lecture 1480 px dans les réglages). Cartes : 6–8 colonnes | **Panneau latéral ancré 420 px** |

### 3.4 Microcopie et langue

- **Constat actuel :** 100 % anglais (`DESCRIPTION_LANGUAGE = "en"` à `L13468`, aucune lib i18n, chaînes codées en dur), pollué par un jargon hacker (`// TRANSFER_BUS`, `NO_SRC`, `OPERATE. DEPLOY. CONTROL.`, `BREACH`, `Unauthorized`, `*Cries in binary`).
- **Convention proposée :**
  - Ton **factuel, direct, calme** — verbes d'action courts à l'infinitif (`Télécharger`, `Installer`, `Mettre à jour`, `Désinstaller`, `Mettre en pause`).
  - **Prévoir un petit dictionnaire JSON (`fr` / `en`)** dès la refonte (~250 clés, zéro dépendance lourde type `i18next` obligatoire, simple hook `useT()`), avec **français par défaut** pour l'usage d'Éric et anglais disponible en 1 clic si partage/PR upstream.
  - **Réécriture des messages critiques :**

| Situation technique | Actuel (VRCD v2.2.0) | Cible « adulte » (FR) |
|---|---|---|
| `SIGNATURE_MISMATCH` | *« Uninstall & Update (Erase Save Data) »* + `window.alert` ailleurs | **Signature différente du jeu installé.** Impossible de mettre à jour par-dessus. Actions proposées dans l'ordre : **[1. Sauvegarder les données puis réinstaller]** (si backup dispo) · **[2. Désinstaller et réinstaller (efface la progression)]** · **[Annuler]**. |
| Dossier déjà téléchargé (`needs-prompt`) | Modale néon 2 boutons cryptiques | **Fichiers déjà présents sur l'ordinateur** (taille + date du dossier). **[Installer la copie locale]** (rapide) · **[Retélécharger depuis le serveur]** · **[Annuler]**. |
| Espace disque / casque insuffisant | Erreur brute dans la file ou `DownloadStorageWarning` rouge néon | **Espace insuffisant sur le Quest 3** : 12,4 Go requis, 8,1 Go libres. Lien direct **[Voir les jeux les plus lourds installés]**. |
| ADB déconnecté / udev Linux | `DEV OFFLINE` + erreur texte ADB | **Aucun casque détecté.** Vérifier le câble USB et accepter l'invite dans le casque. Sous Linux si `no permissions` : bouton **[Configurer l'accès USB (udev)]** avec explication claire. |
| Miroir / serveur 403 | Erreur technique rclone/HTTP | **Serveur inaccessible (HTTP 403).** La clé d'accès ou le miroir actif est refusé. **[Ouvrir Sources & Miroirs]**. |

---

## 4. Spécifications écran par écran

### 4.1 Catalogue / Bibliothèque (vue par défaut)

- **Hiérarchie visuelle :**
  1. Barre supérieure : champ de recherche instantané (largeur min 280 px, raccourci `⌘K`/`Ctrl+K`, bouton effacer `×`), compteur de résultats (`42 / 3 085 jeux`), sélecteur de vue (`Tableau` / `Cartes`), bouton `Synchroniser` (avec horodatage relatif en tooltip : *« Synchronisé il y a 2 h »*).
  2. Rangée de filtres en chips combinables : `Tous`, `Installés (N)`, `Mises à jour (N)`, `Favoris (N)`, `Téléchargés localement (N)`, `Nouveaux (30 j)`, `Ports`, toggle discret `Masquer 18+`, plus menu `Tri` (Nom, Taille ↓, Popularité ↓, Date ↓, Note ↓).
  3. Liste principale occupant 100 % de la hauteur restante (`flex: 1; min-height: 0` — plus de `calc(100vh - 110px)` fragile).
- **Mode Tableau (par défaut — héritage ApprenticeVR) :**
  - Virtualisé (`@tanstack/react-virtual`), densité réglable (`Compact 44 px` / `Confort 56 px` / `Large 72 px`).
  - Colonnes : `★` (36 px), `Jaquette` (48×48 ou 64×36 arrondie 6 px), `Nom & Package` (flexible, titre primaire + `packageName` discret en mono 11 px + badge subtil `NOUVEAU` / `MÀJ` / `PORT`), `Version` (catalogue + ligne secondaire `Installée : vX` si différent), `Taille` (aligné à droite, `tabular-nums`), `Popularité / Note`, `Statut / Action rapide` (bouton discret apparaissant au survol/focus : `Télécharger`, `Mettre à jour`, `Installer`, ou barre de progression fine inline si en cours).
  - En-têtes cliquables avec flèche de tri nette, colonnes redimensionnables.
- **Mode Cartes (virtualisé par lignes !) :**
  - Grille responsive (3 à 7 colonnes selon largeur et curseur de taille, mais **virtualisée par rangées** via `@tanstack/react-virtual`).
  - Carte sobre : jaquette ratio `16:9` (format Meta Quest réel, évite le recadrage carré `1:1` destructeur de l'actuel `index-C4bUPetV.css:1132`), badge unique discret en haut à gauche (`Installé`, `Mise à jour`, ou `Nouveau`), bouton étoile en haut à droite au survol/actif, titre sur 2 lignes max, ligne méta (`v1.45 · 4,4 Go`), mini-barre de progression en bas si transfert actif.
- **Interactions clavier & souris :**
  - Clic simple sur ligne/carte → sélectionne et ouvre/met à jour l'**inspecteur latéral**.
  - Double-clic → lance l'action principale contextuelle (avec garde-fou si destructive).
  - Clic droit → menu contextuel propre (Télécharger/Installer, Mettre à jour, Ouvrir dossier local, Copier packageName, Favori, Désinstaller).
  - Clavier : `⌘/Ctrl+K` ou `/` focus recherche, `↑`/`↓` parcourt la liste, `Entrée` ouvre l'inspecteur, `Échap` ferme l'inspecteur ou vide la recherche.
- **États :**
  - *Sans serveur configuré* : état vide propre centré avec 2 cartes d'action claires (« Sideloader un fichier local » + « Configurer une source / un miroir »), au lieu de l'écran cyberdeck avec fond de 1,5 Mo.
  - *Chargement initial* : squelettes (skeleton rows) sobres + barre de progression fine en haut de liste pendant l'extraction de `meta.7z`.
  - *Aucun résultat* : message clair + bouton « Réinitialiser les filtres ».

### 4.2 Inspecteur de jeu (remplace la modale `GameDetailsDialog`)

- **Disposition :** panneau latéral droit (380–420 px) non bloquant, scrollable indépendamment du catalogue.
- **Hiérarchie de haut en bas :**
  1. **En-tête :** jaquette pleine largeur (ratio `16:9`, clic = lightbox plein écran sans glow), titre du jeu (`20px bold`), `packageName` en mono cliquable pour copier (confirmation « Copié » inline), boutons icône `★ Favori` et `✕ Fermer`.
  2. **Barre d'action primaire (sticky ou bien visible dès l'ouverture) :**
     - Non installé, non téléchargé → bouton primaire **[Télécharger et installer]** (si casque connecté) ou **[Télécharger sur le PC]** (si casque déconnecté).
     - Téléchargé sur le PC, non installé → **[Installer sur le casque]** (primaire) + **[Supprimer fichiers locaux]** (secondaire).
     - En cours (Queued / Downloading / Extracting / Installing) → barre de progression dédiée (étape, %, vitesse, ETA) + **[Mettre en pause]** / **[Annuler]**.
     - Installé, à jour → badge vert `Installé (vX)` + actions secondaires **[Réinstaller]**, **[Extraire vers PC (Pull)]**, **[Désinstaller]** (danger).
     - Installé, mise à jour dispo → bouton primaire ambre/bleu **[Mettre à jour vX → vY]** + actions secondaires.
     - Erreur `InstallError` / `SIGNATURE_MISMATCH` → bandeau d'alerte lisible directement dans l'inspecteur avec diagnostic humain (issu de `DIAGNOSES` dans `ErrorDetailDialog`) + bouton **[Détails techniques / Logs]** + actions de résolution guidées.
  3. **Grille de métadonnées (2×3 compacte, `tabular-nums`) :** Taille totale (APK + OBB), Version catalogue, Version installée, Dernière mise à jour, Popularité / Note, Statut local (`Sur disque : 4,4 Go` ou `Non téléchargé`).
  4. **Description & Notes :** `GameDescriptionPanel` lisible (largeur max 60 ch, interligne 1.55) + `NoteRenderer` (avertissements multi, DLC, instructions spéciales) dans un encadré neutre.
  5. **Sauvegarde des données (`GameSaveBackupControls`) :** bloc discret visible si jeu installé (dernière sauvegarde locale, bouton **[Sauvegarder]**, **[Restaurer]**).
  6. **Bande-annonce (repliée par défaut) :** accordéon `Bande-annonce YouTube (sans suivi)` — charge la `<webview>` `youtube-nocookie.com` **uniquement à l'ouverture** (économie RAM/réseau) + lien discret « Signaler une mauvaise vidéo » / « Masquer ».

### 4.3 File de transferts (vue dédiée dans la sidebar)

- Remplace le `Drawer` 700 px par une **vraie vue pleine page** accessible en 1 clic dans la sidebar (avec badge compteur discret si transferts actifs) + suivi permanent minimal dans la barre de statut en bas de fenêtre.
- **Sous-onglets propres :** `Téléchargements` (par défaut) et `Téléversements (Uploads)`.
- **Regroupement visuel dans Téléchargements :**
  - Barre d'actions en haut : filtre rapide `Tous` / `En cours` / `Erreurs (N)` / `Terminés`, bouton **[Scanner le dossier local]**, bouton **[Effacer les terminés]** (sans supprimer les fichiers disque, comportement explicite).
  - **Section 1 — Actifs** (Downloading / Extracting / Installing) : cartes horizontales denses avec miniature 40×40, titre, étape claire (`Téléchargement`, `Extraction 7z`, `Installation APK`, `Copie OBB`), barre de progression nette 6 px, %, vitesse, ETA, et boutons `Pause` / `Annuler`.
  - **Section 2 — En attente (`Queued`)** : liste compacte avec boutons `Monter en tête`, `↑`, `↓`, `Retirer`.
  - **Section 3 — Attention requise (`InstallError` / `Error`)** : mise en avant en haut si non vide, résumé de cause lisible (sans devoir ouvrir une popup), boutons `Réessayer`, `Résoudre` (ex. signature mismatch), `Détails`, `Retirer`.
  - **Section 4 — Terminés / Annulés** : liste repliable/compacte, indique clairement `Sur disque uniquement` vs `Installé sur Quest 3` (croisé avec `installedPackages` — évite la confusion constatée sur H3VR 2), boutons `Installer sur casque`, `Supprimer fichiers`, `Retirer`.
- **Onglet Téléversements (`UploadsView`) :** même langage de lignes propres + bouton **[Ajouter un jeu depuis le casque]** (`UploadGamesDialog`) et **[Ajouter un dossier/ZIP local]** (`LocalUploadDialog`).

### 4.4 Casque & Outils ADB (remplace `DeviceList` + `Sideloader` + `AdbShellDialog`)

- **Fini l'écran d'accueil bloquant :** au lancement, l'app s'ouvre directement sur le **Catalogue** tout en connectant le Quest automatiquement en arrière-plan (affichage dans la barre de statut + indicateur dans la sidebar).
- **Vue `Casque` (3 blocs organisés) :**
  1. **Appareils détectés & Wi-Fi :** carte de l'appareil connecté (modèle Quest 3, série, mode USB/Wi-Fi, batterie %, espace libre/total avec barre visuelle, IP locale, nom d'utilisateur multijoueur éditable), boutons `Actualiser`, `Déconnecter`, `Activer ADB Wi-Fi (tcpip 5555)` ; liste des signets Wi-Fi enregistrés avec ping discret et connexion en 1 clic ; sous Linux, bouton contextuel `Corriger les permissions USB (udev)` visible uniquement si erreur de permission.
  2. **Installation manuelle (Sideloading) :** zone de glisser-déposer sobre (bordure pointillée neutre, s'éclaire en bleu accent au survol, fonctionne aussi en glisser-déposer global sur toute la fenêtre sans animation rebondissante) + 3 boutons nets : **[Installer un APK]**, **[Installer un dossier / ZIP]**, **[Copier un dossier OBB]**. Barre de progression dédiée pendant l'opération.
  3. **Console ADB (onglet ou tiroir bas repliable, style terminal développeur sobre) :** sortie monospace lisible sur fond sombre neutre, historique des commandes (`↑`/`↓`), barre de raccourcis par catégories (`Performance`, `Mises à jour OS`, `Système`, `Paquets`, `Réseau`) et gestion des macros personnalisées — **sans pluie Matrix**.

### 4.5 Sauvegardes de jeux (Backup BETA)

- Accessible directement depuis la sidebar (`Sauvegardes`), au lieu d'être enfouie dans un accordéon de `Settings.tsx`.
- En-tête sobre avec étiquette `BÊTA` (avertissement informatif non bloquant une seule fois, remplace `BackupBetaWarningDialog` néon).
- Tableau des sauvegardes locales : Jeu, Date, Modèle de casque, Nombre de fichiers & taille, Statut de vérification (`Vérifié`, `Non vérifié`, `Échec`), Actions (`Restaurer sur le casque`, `Signaler un échec`, `Supprimer`).

### 4.6 Réglages (vue pleine page à onglets latéraux)

Remplace les 12 accordéons empilés de `Settings.tsx` (86 Ko) par une vue structurée en **5 onglets clairs** (largeur de contenu max 760 px pour la lisibilité) :

1. **Général & Apparence :** Thème (`Système` / `Sombre` / `Clair`), Langue (`FR` / `EN`), Taille du texte (`90 %` à `150 %`), Densité par défaut du catalogue, Mode contraste/daltonien, Mises à jour automatiques de l'app.
2. **Téléchargements & Stockage :** Dossier de téléchargement, Dossier d'extraction, Téléchargements simultanés (`1` à `5`), Limite de débit téléchargement / téléversement, Comportement si dossier déjà présent (`Demander` / `Installer local` / `Retélécharger`), Comportement au retrait de la file (`Demander` / `Garder fichiers` / `Supprimer fichiers`).
3. **Sources & Miroirs :** Configuration serveur (`ServerConfigSettings`), Gestionnaire de miroirs rclone (`MirrorManagement` avec test de latence en tableau propre), Proxy de téléchargement (`DownloadProxySettingsPanel`).
4. **Casque & Contenu :** Désactiver le sideloading (verrou sécurité), Nom d'utilisateur multijoueur (`MpUsernameSettings`), Contenu 18+ (masquer par défaut), Liste noire d'uploads (`BlacklistSettings`), Confirmation avant désinstallation.
5. **Diagnostic & Données :** Ouvrir le dossier/fichier de logs, Téléverser le log actuel (support), Scan des bandes-annonces manquantes (rangé en outil avancé), Zone de danger : `Réinitialiser les données de l'application` (double confirmation), et À propos / Crédits sobres (version, licence GPL-3.0, liens GitHub, mention ApprenticeVR).

### 4.7 Modales, confirmations destructrices et retours utilisateur

- **Toasts non bloquants** (coin bas droit, pile max 3, auto-dismiss 4 s sauf erreurs) : remplacent **100 % des `window.alert` informatifs** (ajout à la file, copie presse-papiers, scan terminé, installation réussie).
- **Modales accessibles (`role="dialog"`, `aria-modal="true"`, piège focus, fermeture `Échap`)** réservées aux seuls choix bloquants :
  1. **Désinstaller un jeu** : rappelle que les données locales du jeu sur le casque seront effacées ; case à cocher *« Créer une sauvegarde avant de désinstaller »* (cochée si profil connu ou proposée) ; bouton rouge `Désinstaller`.
  2. **Supprimer fichiers locaux** : indique le chemin exact et la taille libérée en Go avant confirmation.
  3. **Conflit dossier existant (`needs-prompt`)** : choix explicite `Installer la copie locale` vs `Retélécharger` + case *« Se souvenir de ce choix »*.
  4. **Fermeture pendant transferts actifs** : liste concise des transferts en cours + `Rester ouvert` (défaut) vs `Quitter et interrompre`.
  5. **Réinitialiser toutes les données** : demande de cocher la confirmation ou saisir `REINITIALISER`.

### 4.8 Récapitulatif de ce qu'on supprime / simplifie

- **Supprimé :** `IntroAnimation`, `BreachSequence`, `HackerConsole`, `TransferStrip` rotatif criard, faux switch Dark Mode (`isDarkModeJokeOpen`), `g33kyu$3rn4m3$` / `MatrixIdentitySettings`, pluie Matrix dans ADB Shell, effets sonores clics/clavier, bannière crédits clignotante, fond `sideloader-bg.png` (1,5 Mo), 37 `window.alert`/`window.confirm`.
- **Simplifié :** `GamesView.tsx` (142 Ko) découpé en ~8 composants ciblés ; `Settings.tsx` (86 Ko) découpé en 5 panneaux ; un seul système de thème par variables CSS sémantiques au lieu de Fluent UI + CSS overrides + 667 `style={{}}` inline.

---

## 5. Prime à la vitesse et à l'utilisabilité — plan concret

### 5.1 Cibles de performance mesurables

| Métrique | État actuel (estimé / constaté) | Cible refonte | Méthode de mesure |
|---|---|---|---|
| **Démarrage à froid → catalogue interactif** | ~4–7 s (intro + breach + bundle 2,5 Mo) | **< 1,5 s** (catalogue affiché depuis cache disque) | Chronomètre `app ready` → premier paint catalogue |
| **Rendu initial 3 085 jeux (Table)** | ~200–400 ms | **< 80 ms** (≤ 35 lignes montées) | `performance.mark` + DevTools React Profiler |
| **Rendu / bascule vers Vue Cartes (3 085 jeux)** | **Multi-secondes / freeze** (3 085 DOM + 3 085 `<img>`) | **< 100 ms** (≤ 40 cartes montées via virtualisation par lignes) | `performance.mark` + compteur nœuds DOM `< 600` |
| **Latence frappe dans la recherche** | **≥ 400 ms** (debounce artificiel fixe) | **< 50 ms** (p95, filtrage indexé + `useDeferredValue`) | Mesure `input` → paint liste filtrée |
| **Changement de vue (Catalogue ↔ Transferts ↔ Réglages)** | ~150–300 ms (ouverture Drawer 700 px + blur) | **< 50 ms** | DevTools Performance |
| **Re-renders pendant téléchargement actif** | Toute la page toutes les 300 ms | **Seuls la barre de statut + les items actifs concernés** | React Profiler (highlight updates) |
| **Mémoire renderer (3 085 jeux, vue Cartes)** | Forte (3 085 images décodées + Fluent/Griffel) | **< 220 Mo** | `process.getProcessMemoryInfo()` / Task Manager Chromium |
| **CPU idle / NoMachine X11** | Non nul (animations CSS infinies) | **~0 % CPU au repos** (0 repaint en idle) | Chrome DevTools *Paint Flashing* + `top` sur `winpitoune` |

### 5.2 Chantiers d'optimisation front

1. **Virtualiser la Vue Cartes par rangées (`@tanstack/react-virtual`) :** calculer `cols = Math.max(2, Math.floor((containerWidth + gap) / (minCardWidth + gap)))` via un seul `ResizeObserver`, grouper `rows` en tranches de `cols`, et virtualiser `Math.ceil(rows.length / cols)` rangées avec `overscan: 3`. Passe de **3 085 cartes DOM à ~25–40 cartes**.
2. **Remplacer le debounce 400 ms par un index pré-calculé + `useDeferredValue` :**
   - À la réception de `games` dans `GamesProvider`, pré-calculer une seule fois pour chaque jeu un champ `_searchKey = "${name} ${packageName} ${releaseName}".toLowerCase()` et `_sizeBytes` / `_updatedMs` numériques (évite `parseSizeBytes()` et `new Date()` dans les fonctions de tri !).
   - Lier l'input à un état immédiat + `const deferredQuery = useDeferredValue(query)` : la frappe reste à 60 FPS et le filtrage sur 3 085 chaînes pré-normalisées prend **< 3 ms**.
3. **Chargement paresseux et décodage asynchrone des jaquettes :**
   - Ajouter `loading="lazy" decoding="async" fetchPriority="low"` sur chaque `<img>`, dimensions explicites (`width`/`height` ou `aspect-ratio: 16/9`) pour zéro CLS.
   - Ajouter `content-visibility: auto` et `contain: layout style paint` sur les cartes et lignes.
4. **Isoler les re-renders liés aux transferts (`DownloadProvider`) :**
   - Séparer le contexte en deux (ou utiliser un petit store `useSyncExternalStore` / Zustand ~1 Ko) : un état **métadonnées/statuts discrets** (ne change que lorsqu'un jeu change de statut : `Queued → Downloading → Completed`) pour le Catalogue, et un abonnement **progression fine** (vitesse, %, ETA) consommé **uniquement** par la vue Transferts, la barre de statut et l'inspecteur du jeu affiché.
   - Résultat : le tableau/grille de 3 085 jeux **ne re-render plus du tout** toutes les 300 ms pendant un téléchargement.
5. **Code-splitting du bundle renderer (`React.lazy` + `Suspense`) :**
   - Charger à la demande : `SettingsView`, `AdbShellPanel`, `BackupsView`, `UploadsView`, `TrailerPlayer`, `ErrorDetailDialog`.
   - Retirer `sideloader-bg.png` (1,5 Mo) et remplacer `not-on-server.png` (530 Ko) par un SVG léger (< 2 Ko) → **-2 Mo d'assets statiques** immédiats.
   - Remplacer progressivement les lourds composants Fluent UI/Griffel par des primitives HTML/CSS sémantiques + CSS Tokens (ou ne garder que le strict minimum) : division potentielle du bundle JS par 3 à 5 (2,5 Mo → ~400–600 Ko).
6. **Zéro animation infinie et zéro `backdrop-filter` coûteux :** améliore instantanément la fluidité sous NoMachine/X11 sur `winpitoune`.

### 5.3 Front seul vs modifications Main/IPC — frontière et risques

| Amélioration | Sans toucher à `main`/`preload` ? | Détail / risque |
|---|---|---|
| Refonte visuelle complète, thèmes Clair/Sombre, design system | **Oui (100 % renderer)** | Zéro impact `window.api` |
| App Shell (sidebar, inspecteur latéral, vue Transferts/Réglages/Casque) | **Oui (100 % renderer)** | Utilise les mêmes hooks `window.api.*` |
| Virtualisation vue Cartes, index recherche < 50 ms, `lazy` images, découplage re-renders, code-splitting | **Oui (100 % renderer)** | Aucun changement IPC |
| Remplacement des 37 `window.alert/confirm` par toasts/modales | **Oui (100 % renderer)** | Aucun changement IPC |
| Workflow guidé `SIGNATURE_MISMATCH` (« Sauvegarder puis réinstaller ») | **Oui (100 % renderer)** | Orchestre `backup.createBackup` → `adb.uninstallPackage` → `downloads.installFromCompleted` déjà exposés |
| Paralléliser/batcher `checkForUploadCandidates` (P6) | **Optionnel côté main** (ou concurrence bornée `p-limit(4)` côté renderer) | Côté renderer suffit pour diviser le temps par 3 sans toucher à `main` |
| Cache de miniatures redimensionnées (ex. 320×180 WebP) | **Demande une modif `main`** (dans `GameService`) | Utile seulement si les jaquettes VRP dépassent 100 Ko pièce (non critique en V1) |
| Corriger le bug de statut bloqué `Extracting 100` (cas H3VR 2) | **Demande une modif `main`** (`DownloadService`) | Hors refonte front pure, mais le front peut afficher un badge « Déjà installé sur le casque » en croisant `installedPackages` |

**Invariants critiques à ne jamais casser :**
- Conserver strictement le contrat `window.api` (et `window.api.downloads.setAppConnectionState` appelé dès qu'un casque est sélectionné, indispensable à l'auto-install post-extraction et au futur outil `bin/vrcd-ctl` par CDP).
- Ne pas toucher à `VRCyberDeck.ini` (mode portable sur `winpitoune`), `download-queue.json`, `settings.json`, ni au démarrage `--remote-debugging-port=9222`.
- Maintenir `window.api.app.onCloseRequested` → `confirmClose()` pour la sécurité de fermeture pendant un transfert.

---

## 6. Stratégie de fork — options et recommandation

### 6.1 Contrainte structurante découverte dans le build upstream

Avant de comparer les options, un fait vérifié dans `electron.vite.config.ts:7-36` dicte la stratégie :
- Lors d'un `electron-vite build`, le processus **`main`** exige `process.env.VRSRC_API_KEY` (et optionnellement `VRSRC_CLIENT_ID` / `VRSRC_BUILD_SECRET`) pour embarquer de façon obfusquée les identifiants du serveur VRP par défaut.
- Ces variables sont des **secrets GitHub Actions de `DeliciousMeatPop/VRCD`**, absents du dépôt public.
- **Conséquence :**
  - Si on compile `main` depuis un fork GitHub sans ces clés, il faut contourner le `throw` de `electron.vite.config.ts` et **le serveur VRP intégré répondra `403`** (seul un miroir/serveur configuré manuellement via `Manage Remotes` / `rclone` ou le mode Sideloader fonctionnera).
  - En revanche, **`renderer` (`out/renderer/`) n'utilise AUCUNE clé secrète** (`electron.vite.config.ts:51-59`) et parle exclusivement à `window.api`.

### 6.2 Comparatif des 3 options

| Critère | Option A — Patch CSS / thème « Clean » par-dessus l'existant | Option B — Fork du renderer uniquement (hybride AppImage ou miroir) | Option C — Fork complet (main + preload + renderer) / PR upstream |
|---|---|---|---|
| **Principe** | Injecter/modifier `index-C4bUPetV.css` et quelques variables sans réécrire le JSX | Fork Git de `DeliciousMeatPop/VRCD`, réécriture propre de `src/renderer/` seul ; déploiement soit par injection de `out/renderer/` dans l'AppImage officiel (garde `main` + clés intactes), soit build complet si serveur/miroir perso | Fork complet + maintenance de `main`/`preload`/`renderer` + builds AppImage/DMG propres ; ou soumission PR upstream |
| **Qualité visuelle & UX** | **Médiocre** : bloqué par les **667 `style={{}}` inline**, les 497 `--vrcd-neon`, le faux switch Dark Mode, les 37 `window.alert`, la modale bloquante, les 2 drawers et le monolithisme | **Excellente** : design system complet clair/sombre, App Shell moderne, inspecteur latéral, vue Cartes virtualisée, recherche < 50 ms | **Excellente** (identique à B sur l'UI) + possibilité de corriger les bugs `main` (ex. H3VR 2 `Extracting 100`) |
| **Accès au code & légalité** | Possible mais fragile | Code source complet en **GPL-3.0** sur GitHub ; aucune extraction de secret nécessaire si repacking AppImage local | Code source complet en **GPL-3.0**, mais **bloqué sur le serveur VRP par défaut** sans clé `VRSRC_*` ou miroir propre |
| **Effort estimé** | 1–2 jours (résultat décevant) | **5–8 jours** (V1 complète, propre et rapide) | 8–12 jours + maintenance continue des merges upstream + gestion clé/miroir |
| **Maintenabilité / suivi upstream** | Casse à chaque mise à jour CSS/hash | **Très bonne** : les mises à jour `src/main/` d'upstream se fusionnent presque sans conflit tant que `window.api` ne casse pas (et on peut même réinjecter `out/renderer/` dans VRCD v2.3.0+) | Moyenne : conflits fréquents sur `main` et pipeline CI/release à maintenir |
| **Risques Electron / compilation** | Faibles | **Très faibles** : si repacking `out/renderer/` dans l'AppImage (via `asar` + `appimagetool`), **zéro compilation native Electron**, binaire `main` 100 % officiel ; build renderer = simple `vite build` (< 5 s) | Moyens : signature macOS, `electron-builder` multi-OS, absence `VRSRC_API_KEY` |

### 6.3 Recommandation nette : **Option B (Fork propre de `src/renderer/` + packaging hybride)**

- **Pourquoi :**
  1. **Option A est une impasse** : les 667 styles inline néon dans le JSX rendent impossible un résultat vraiment « adulte » ou rapide (la vue Cartes reste non virtualisée et le debounce reste à 400 ms).
  2. **Option B donne 100 % des gains visuels, UX et performance** tout en évitant le piège `VRSRC_API_KEY` et en gardant les mises à jour moteur de `DeliciousMeatPop/VRCD` faciles à absorber.
  3. **Deux modes de déploiement compatibles depuis le même repo forké :**
     - *Mode 1 (recommandé pour `winpitoune` immédiat)* : `vite build` produit `out/renderer/` (en ~3 s) ; un petit script reproductible extrait l'AppImage officielle v2.2.0 (`--appimage-extract`), remplace uniquement `resources/app.asar` → `out/renderer/` (via `npx @electron/asar`), et ré-empaquette `VR-CyberDeck-2.2.0-adult-x86_64.AppImage` (`appimagetool`). **Résultat :** zéro secret à manipuler, 100 % du moteur VRP officiel intact, retour arrière instantané en lançant l'AppImage d'origine.
     - *Mode 2 (si Éric utilise son propre miroir / mode Sideloader ou obtient un build complet)* : `electron-vite build && electron-builder --linux --x64` produit une AppImage/DMG autonome.
  4. **Et une PR upstream ?** Peu réaliste pour un remplacement complet de la direction artistique (l'auteur revendique fortement l'identité cyberpunk dans son `README.md` et son faux switch Dark Mode), mais les correctifs isolés de performance (virtualisation vue Cartes, `loading="lazy"`, fix `aria-label` inversés) pourraient tout à fait être proposés en PR si souhaité.

### 6.4 Arborescence proposée pour `src/renderer/src/` (dans le fork)

```text
src/renderer/src/
├── main.tsx
├── App.tsx                          # AppShell + ErrorBoundary + ThemeProvider + ToastProvider
├── styles/
│   ├── tokens.css                   # Variables sémantiques Clair / Sombre / Daltonien
│   ├── base.css                     # Reset, typographie, tabular-nums, focus-visible, scrollbars
│   └── components.css               # Primitives légères (Button, Badge, Input, Dialog, Toast)
├── i18n/
│   ├── index.ts                     # Hook useT() léger (~40 lignes)
│   ├── fr.json                      # Libellés français sobres
│   └── en.json                      # Libellés anglais sobres
├── stores/                          # Contexts/stores découplés (évite re-renders 300 ms)
│   ├── themeStore.ts
│   ├── gamesStore.ts                # Pré-indexation _searchKey / _sizeBytes / _updatedMs
│   ├── transferStore.ts             # Sépare statuts discrets vs progression temps réel
│   ├── adbStore.ts
│   └── settingsStore.ts
├── layout/
│   ├── AppShell.tsx                 # Sidebar + Main + StatusBar
│   ├── Sidebar.tsx                  # Navigation 5 entrées + indicateur casque compact
│   └── StatusBar.tsx                # 28 px : Casque, transfert actif résumé, dernière sync
├── features/
│   ├── catalog/
│   │   ├── CatalogView.tsx          # Toolbar + filtres + switch Table/Cartes + Inspecteur
│   │   ├── CatalogToolbar.tsx       # Recherche instantanée ⌘K + chips + tri + densité
│   │   ├── GamesTable.tsx           # TanStack Table + Virtualizer (lignes)
│   │   ├── GamesGrid.tsx            # Grille virtualisée par rangées + img lazy
│   │   ├── GameInspector.tsx        # Panneau latéral droit (actions, méta, notes, backup, trailer)
│   │   └── GameContextMenu.tsx
│   ├── transfers/
│   │   ├── TransfersView.tsx        # Vue pleine page Téléchargements / Téléversements
│   │   ├── DownloadRow.tsx          # Étape, progression, actions, diagnostic erreur inline
│   │   └── UploadPanel.tsx          # UploadsView + dialogues locaux/casque
│   ├── device/
│   │   ├── DeviceView.tsx           # Casque USB/Wi-Fi, batterie/stockage, signets
│   │   ├── SideloadDropzone.tsx     # Drag-and-drop propre + boutons APK/dossier/OBB
│   │   └── AdbShellPanel.tsx        # Console développeur sobre + raccourcis + macros (lazy)
│   ├── backups/
│   │   └── BackupsView.tsx          # Gestion sauvegardes BETA (lazy)
│   └── settings/
│       ├── SettingsView.tsx         # 5 onglets (lazy)
│       └── panels/                  # General, Downloads, SourcesMirrors, DeviceContent, Diagnostics
└── components/                      # Modales destructrices, ToastStack, ErrorDetailDialog, Lightbox
```

### 6.5 Commandes de build / release et points à vérifier avant de coder

```bash
# 1. Cloner le fork sur minis (jamais de build lourd sur le Mac)
git clone https://github.com/DeliciousMeatPop/VRCD.git vrcd-adult
cd vrcd-adult && pnpm install

# 2. Vérifications qualité pendant le dev
pnpm run typecheck && pnpm run test && pnpm run lint

# 3. Build renderer seul (mode hybride — ne requiert PAS VRSRC_API_KEY)
npx vite build --config vite.renderer.config.ts   # ou cible renderer seule

# 4. Empaquetage hybride AppImage Linux (conserve out/main/index.js officiel v2.2.0)
#    a) /home/eric/Applications/VR-CyberDeck-2.2.0-x86_64.AppImage --appimage-extract
#    b) npx @electron/asar extract squashfs-root/resources/app.asar /tmp/vrcd-asar
#    c) rsync -a --delete out/renderer/ /tmp/vrcd-asar/out/renderer/
#    d) npx @electron/asar pack /tmp/vrcd-asar squashfs-root/resources/app.asar --unpack "resources/**"
#    e) appimagetool squashfs-root VR-CyberDeck-2.2.0-adult-x86_64.AppImage

# 5. Alternative build complet (si miroir perso ou clé VRSRC_API_KEY fournie)
pnpm run build:linux:x64   # produit dist/vr-cyberdeck-2.2.0-x86_64.AppImage
```

**À vérifier avant le premier commit (non vérifié dans cette analyse) :**
1. L'auto-updater (`UpdateService`) n'écrase-t-il pas l'AppImage hybride si l'utilisateur accepte une mise à jour upstream ? → Désactiver l'auto-update par défaut dans le renderer forké (ou afficher « Nouvelle version upstream disponible — reconstruire le front »).
2. La structure exacte de `app.asar` dans `VR-CyberDeck-2.2.0-x86_64.AppImage` (`asar list`) et la présence de `appimagetool` sur `minis` ou `winpitoune`.
3. Le comportement du `<webview>` YouTube `nocookie` une fois le renderer compilé hors `FluentProvider` (doit rester identique car géré par `ytSession` dans `main`).

### 6.6 Estimation d'effort et feuille de route si Éric dit oui

**Effort global estimé : ~6 à 8 jours-agent** répartis en 5 lots incrémentaux et testables :
1. **Lot 1 — Socle & packaging hybride (1 j) :** fork du repo, config Vite renderer-only, tokens CSS Clair/Sombre, App Shell (Sidebar + StatusBar), premier repack AppImage testé à blanc sur `winpitoune` (avec `--remote-debugging-port=9222` pour vérification E2E).
2. **Lot 2 — Catalogue ultra-rapide & Inspecteur (2 j) :** store pré-indexé, recherche < 50 ms, Tableau virtualisé, Grille de cartes virtualisée avec `img lazy`, Inspecteur latéral complet + workflow `SIGNATURE_MISMATCH` guidé.
3. **Lot 3 — Transferts & Casque/Sideloading (1,5 j) :** vue Transferts pleine page découplée des re-renders, vue Casque/Wi-Fi/Sideloading propre, remplacement des 37 `window.alert` par toasts + modales accessibles.
4. **Lot 4 — Réglages, Backups & Console ADB (1,5 j) :** 5 onglets de réglages, vue Sauvegardes BETA, Console ADB sobre avec macros.
5. **Lot 5 — Recette E2E & polish (1 j) :** tests Vitest/Testing Library + revue visuelle multi-résolutions (`1024/1280/1440/1920`, Clair/Sombre) + benchmark 3 085 jeux (CPU/RAM/frappe/scroll) sur `winpitoune`.

---

## 7. Questions ouvertes / points à trancher par Éric

1. **Langue de l'interface :** veux-tu l'app **en français par défaut** (avec bascule anglais en option), ou rester en **anglais** pour coller aux noms de jeux et aux logs ADB ?
2. **Cible OS & usage :** l'objectif est-il uniquement ton poste **Linux `winpitoune`** (AppImage hybride la plus simple et rapide, qui préserve 100 % du serveur VRP officiel sans clé), ou veux-tu aussi un binaire **macOS arm64** ?
3. **Périmètre des fonctionnalités avancées :** souhaites-tu conserver telles quelles la **Console ADB + macros**, les **Sauvegardes BETA** et les **Bandes-annonces YouTube**, ou alléger encore en retirant ce que tu n'utilises pas ?
4. **Priorité entre cette refonte GUI et le pilotage CLI/MCP (`bin/vrcd-ctl`) :** veux-tu garder la refonte GUI pour plus tard (une fois `bin/vrcd-ctl` testé via CDP) ou lancer le Lot 1 dès la fin de la file actuelle sur `winpitoune` ?

FIN
