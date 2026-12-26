# SideDeck — candidature renderer

Le renderer a été compilé et vérifié localement sur la branche `sidedeck/front-v1`. Éric et OpenCode prennent en charge le paquet hybride et son déploiement sur winpitoune.

## Résultat

- Shell catalogue, transferts, casque, sauvegardes et réglages. Tableau et cartes virtualisés, recherche préindexée, inspecteur latéral, navigation clavier, chargement à la demande des panneaux et découpage des mises à jour de la file.
- Thèmes clair, sombre et système avec accent, densité, rayon, taille de texte, mouvement et opacité persistants. Le réglage de langue couvre le shell et les principaux contrôles. Plusieurs panneaux hérités contiennent encore des libellés anglais et des styles intégrés.
- Preuves dans [la recette HTML](recette/index.html) et [les mesures brutes](recette/mesures.json). Les captures utilisent le renderer compilé avec 3 085 entrées synthétiques, une file simulée et un contrat `window.api` simulé. Le thème choisi reste identique après rechargement.

## Mesures

| Indicateur | Audit de référence VRCD v2.2.0 | SideDeck, Chromium 1440 × 900 sur minis |
|---|---|---|
| Recherche | Temporisation fixe de 400 ms, relevée dans le code amont | 33,4 ms p95 sur 12 recherches, mutation du compteur suivie d’un rendu. Série avec deux rappels de rendu, 50,7 ms p95 |
| Ouverture du catalogue | 4 à 7 s, estimation de l’audit avec intro | Premier contenu à 76 ms, marqueur catalogue à 99 ms côté navigateur |
| Vue Cartes | 3 085 cartes montées pour 3 085 jeux selon l’audit amont | Bascule en 50 ms, 30 cartes montées, 455 éléments DOM |
| Vue Tableau | Tableau déjà virtualisé | 15 lignes montées |
| Animation au repos | Animations décoratives continues relevées dans le CSS amont | Aucune animation infinie détectée pendant la mesure du catalogue |

La procédure de mesure et les données sont dans [le dossier de recette](recette/README.md). Le temps de démarrage Electron, le CPU, la mémoire et le cache de jaquettes de la machine cible n’ont pas été mesurés. Les valeurs amont proviennent de [l’audit](../docs/20261226-specs-refonte-front-vrcd-antigravity.md), sans comparatif instrumenté sur la même machine.

## Vérifications

Sur minis, `npm run typecheck`, `npm run lint` et `npm test` terminent avec le code 0. Vitest a exécuté 105 tests sur 18 fichiers. Le nouveau test vérifie qu’un changement de progression seul ne rend pas à nouveau un consommateur du catalogue. Le lint signale des avertissements, et Vite signale un chunk initial au-dessus de 500 kB. Le build renderer sort dans `out/renderer/` avec `./node_modules/.bin/vite build --config vite.renderer.config.ts`. Le chunk initial mesuré est de 866 kB, 248 kB gzip.

Le code de `src/main/`, `src/preload/` et `src/shared/` correspond au checkout de départ. L’AppImage d’origine a été constatée en lecture seule sur winpitoune. Aucun téléchargement réel, transfert, essai ADB ou test du catalogue distant n’a été exécuté. La recette d’affichage ne valide pas toutes les actions métier. La console garde les commandes ADB et les macros utilisateur, avec retrait du raccourci dédié à la désactivation du contrôle des applications.

## Fichiers principaux

| Périmètre | Fichiers |
|---|---|
| Entrée et build | `vite.renderer.config.ts`, `src/renderer/index.html`, `src/renderer/src/main.tsx`, `App.tsx` |
| Shell et catalogue | `src/renderer/src/components/AppLayout.tsx`, `GamesView.tsx`, `GameInspector.tsx`, `GameDetailsDialog.tsx` |
| Présentation et préférences | `src/renderer/src/design/`, `assets/games-view.css`, `hooks/useTablePreferences.ts`, `docs/DESIGN-SYSTEM.md` |
| File et contrôles | `src/renderer/src/context/DownloadProvider.tsx`, `DownloadContext.ts`, `DownloadProvider.test.tsx`, `hooks/useDownload.ts` |
| Vues secondaires | `Settings.tsx`, `DeviceList.tsx`, `AdbShellDialog.tsx`, `AdbShortcuts.tsx` et panneaux existants de transferts et sauvegardes |

## Plan, artefact et état

- [Plan BMad](planning-artifacts/prd.md), [UX](planning-artifacts/ux.md), [architecture](planning-artifacts/architecture.md) et [tickets](implementation-artifacts/tickets.md).
- [Système visuel](../docs/DESIGN-SYSTEM.md) et [état du dépôt](../ETAT.md).
- `out/renderer/index.html` et `out/renderer/assets/` contiennent le renderer compilé. La [recette locale](recette/README.md) fournit le démarrage Chromium avec IPC simulé.
- Éric et OpenCode prennent en charge e18, le paquet hybride AppImage et le déploiement sur winpitoune. Ce mandat renderer n’a réalisé aucun lancement ni modification sur cet hôte.
- Relecture indépendante Orca encore attendue. Le mandat interdisait de démarrer un autre worker. Le tableau local `suivi-sitedeck/suivi.html` a été mis à jour via son générateur.

## Paquet hybride et déploiement (e18, réalisé par Éric/OpenCode)

Voir [e18-paquet-hybride.md](e18-paquet-hybride.md) : `scripts/package-hybrid.sh` injecte `out/renderer/` dans l'AppImage officielle v2.2.0 (moteur intact, offset runtime 188392 conservé), l'AppImage `SideDeck-1.0.0-x86_64.AppImage` est déployée dans `winpitoune:/home/eric/Applications/sidedeck/` avec un data isolé, et le catalogue réel charge **3 085 jeux** (`_bmad-output/recette/winpitoune-catalogue-reel.png`). VR CyberDeck en cours n'a pas été touché.

## Mise à jour Cappasoft et retour d’Éric

Le [nouvel audit](audit-design-cappasoft.md) et la [recette](recette-design/index.html) couvrent le dialogue de téléversement bilingue, le tri commun tableau/cartes, le défilement en faible largeur, les cartes 16:9, les icônes Lucide et la recherche vidéo depuis la fiche. La panne d’affichage signalée sur winpitoune n’a pas été reproduite avec la fixture sur le build de référence. Le tri du nouveau build et la reprise après erreur ont été vérifiés indépendamment de ce constat.

Sur minis, typecheck, lint (0 erreur, 27 avertissements), 108 tests Vitest et `./node_modules/.bin/vite build --config vite.renderer.config.ts` passent. La série finale mesure 34,7 ms au p95 en recherche et 30 cartes montées à 1440 px. Axe ne signale rien dans le dialogue isolé. Les sentinelles de focus Fluent restent signalées dans le catalogue. Le zoom CSS à 200 % a été vérifié. Le zoom natif, le lecteur d’écran, la relecture indépendante et la recette matérielle restent à valider.

Le Quest 3 est visible en USB, avec VR CyberDeck encore actif (PID 4244). Les essais sur le casque partagé n’ont pas été exécutés. Le déploiement historique e18 reste en place. Le nouveau build renderer n’a pas été injecté ni redéployé.

## Retour V2 — options de vue et mouvement

La hauteur de la fenêtre s’applique uniquement au provider racine. Le portail Fluent est transparent et de hauteur nulle dans la recette. Les options Cartes restent ancrées et laissent voir le catalogue. Le curseur reçoit le focus, Échap et le clic extérieur ferment les options. Le menu d’installation, deux listes et deux familles de dialogues ont également été ouverts. La grille réserve 8 px en haut et en bas pour garder la bordure et le focus visibles. [Protocole de régression et limites](recette-v2/README.md) · [Captures](recette-v2/index.html).

Cascade bornée des éléments visibles, déplacements au tri, fondu de bascule et de thème, entrée et sortie de fiche, survol des cartes et retours animés. La durée est à 0 ms en mouvement système réduit. Sur minis avec 3 085 entrées simulées, le p95 est de 33,5 ms en recherche et 17,7 ms pour le tri. La bascule Cartes prend 66,6 ms contre 49,7 ms précédemment.

Typecheck, lint (23 avertissements, 0 erreur), 108 tests Vitest et le build renderer passent. La V2 précédemment déployée reste sur winpitoune. Cette passe n’a pas reconstruit ni redéployé l’AppImage. La validation native de cette révision et la relecture indépendante restent à faire.

## Retour V3 — jaquettes entières

Les jaquettes utilisent `contain` dans le tableau, les cartes, l’inspecteur, les téléchargements et la lightbox. Les commandes de la carte sont sous l’image et le survol conserve le mouvement de la carte sans agrandir la jaquette. Échap ferme la lightbox et rend le focus à sa miniature.

Les [28 captures et 35 mesures positives](recette-jaquettes/index.html) ont été produites dans Chromium sur minis avec jaquettes synthétiques. Les relevés couvrent 360, 390, 768, 1280 et 1440 px en clair et sombre. Typecheck, lint (0 erreur, 27 avertissements), 108 tests Vitest et le build renderer passent. Le commit renderer `777b3a3` a été empaqueté puis déployé sur winpitoune le 26 décembre à 12 h 15 en V2.2 (SHA‑256 `3a79e961a7c35370…`, déploiement consigné dans `7f02f7d`). La recette native a observé `Loaded 3085 games` et `object-fit: contain` dans le tableau, l’inspecteur et les cartes. [Captures de la V2.2](recette-design/).

## Corrections revue GLM 5.4

Le diagnostic indique en français et en anglais comment mettre SideDeck à jour. Le renderer ne monte plus le composant de mise à jour amont. Le dialogue de fermeture ignore les nœuds détachés et le gestionnaire d’erreurs journalise la pile React. Les options d’affichage ont des libellés bilingues, des pastilles nommées avec un état de sélection annoncé et des cibles de 24 × 24 px au minimum. DOMPurify assainit les notes de version dans le composant conservé.

Sur minis, typecheck et build renderer réussis, ESLint à 0 erreur et 23 avertissements, 111 tests Vitest réussis. La recette Chromium a mesuré les cibles à cinq largeurs, vérifié la sélection au clavier et testé le diagnostic avec IPC simulé. Le durcissement et l’essai du paquet hybride restent ouverts. Cette passe n’a effectué aucun redéploiement. [Détail, preuves et limites](reviews/20261226-fixes-revue-glm.md).

## Revue GLM v2 et déploiement V2.3

Le 26 décembre à 13 h 38, GLM 5.4 a rendu l'accord sur le delta `7f02f7d..f0b9593` ([rapport v2](reviews/20261226-1345-revue-glm-v2-sidedeck.md)) : B1 clos, points v1 clos, `src/main` et `src/preload` inchangés. Les deux corrections non bloquantes du script de paquet (contrôle du renderer dépaqueté sur la liste complète, vérification du sha256 de la copie `.new` avant `mv`) sont dans `1e499c5`. L'AppImage reconstruite le 26 décembre à 13 h 39 (SHA‑256 `5bab9c2e975fff49…`) est déployée de façon atomique sur winpitoune et relancée : `Loaded 3085 games`, `[Portable] userData pinned to …/sidedeck/data`, panneau Diagnostic affichant l'instruction SideDeck à la place du composant de mise à jour amont, VR CyberDeck PID 4244 intact. [Captures V2.3](recette-design/winpitoune-v2-3-catalogue.png) · [diagnostic](recette-design/winpitoune-v2-3-diagnostic.png). Les essais matériels e11–e16 restent à faire.
