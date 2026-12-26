# État de SideDeck

**26 décembre 2026, America/Toronto.** Branche `sidedeck/front-v1`, base VRCD v2.2.0. Candidature renderer vérifiée sur minis avec IPC simulé.

- Plan BMad dans `_bmad-output/planning-artifacts/` et cinq lots dans `_bmad-output/implementation-artifacts/tickets.md`.
- Shell, thèmes et réglages, catalogue virtualisé, recherche préindexée, inspecteur latéral, file de transferts découplée et console ADB dans `src/renderer/`.
- `npm run typecheck`, `npm run lint` et `npm test` passent. 105 tests et 18 fichiers, avec avertissements de lint. `npx vite build --config vite.renderer.config.ts` produit `out/renderer/`.
- Recette Chromium avec 3 085 entrées simulées dans `_bmad-output/recette/`. La série principale donne 33,4 ms p95 en recherche et 30 cartes montées à 1440 px. La seconde méthode donne 50,7 ms p95.
- Rapport `_bmad-output/livraison-v1.md`. Relecture indépendante et essais matériels encore attendus.
- **e18 fait (26 déc. 11:20-11:22)** : paquet hybride et déploiement pris en charge par Éric/OpenCode, script `scripts/package-hybrid.sh`. AppImage `SideDeck-1.0.0-x86_64.AppImage` (sha256 `a286789aa6973f7ad64524d1d14112ca552f1a72f3627256555118c7cef9c87f`) déployée dans `winpitoune:/home/eric/Applications/sidedeck/` (data isolé). Vérifié sur winpitoune : `[Portable] userData pinned to …/sidedeck/data`, `Loaded 3085 games`, CDP `2970 résultats`, 15 lignes montées, casque Meta Quest 3 vu par ADB. Preuve : `_bmad-output/e18-paquet-hybride.md` et `_bmad-output/recette/winpitoune-catalogue-reel.png`.
- **Référentiel UI/UX Cappasoft imposé (26 déc. 11:30)** : `DESIGN.md` (v1.0, mail d'Éric du 26 déc. 11:15) à la racine, référencé dans `AGENTS.md` et `docs/DIRECTIVES-PILOTE.md` §10. Reste au pilote : audit de conformité `DESIGN.md` du renderer, corrections (dont `UploadGamesDialog` en anglais), captures 360/390/768/1280/1440 px, essais matériels e11-e16.

## Passe Cappasoft et retour d’Éric du 26 décembre

- Audit `_bmad-output/audit-design-cappasoft.md` et recette `_bmad-output/recette-design/index.html`. Téléversement bilingue, tri clavier, cartes 16:9, icônes Lucide et recherche vidéo dans la fiche.
- 108 tests Vitest passent. Lint à zéro erreur, 27 avertissements. Build renderer vert. p95 de recherche à 34,7 ms sur catalogue synthétique.
- L’effacement après tri n’a pas été reproduit sur le build de référence avec IPC simulé. Les nouveaux contrôles de tri ont été testés en tableau et en cartes.
- Quest USB constaté avec VR CyberDeck actif. e11–e16 restent en revue pour les essais matériels. Le déploiement historique e18 est conservé et cette passe livre le renderer compilé.

- **Passe Cappasoft + feedback Éric V1 (26 déc. 11:39-11:42)** : commit `3e3d22e` (rapport `_bmad-output/audit-design-cappasoft.md`, 108 tests, 16 captures `_bmad-output/recette-design/`) : icônes Lucide, cartes refaites, tri `S`/`1`–`5` en tableau et cartes, ErrorBoundary + tests, lien YouTube si vidéo absente, `UploadGamesDialog` refondu. AppImage reconstruite et redéployée à 11:42 (sha256 `a5e80d7d6068894e…`), relancée sur winpitoune : `Loaded 3085 games`, capture `_bmad-output/recette-design/winpitoune-v2-cartes.png`. Restent : animations en cascade/sortie, fiche legacy, essais matériels e11-e16.

## Retour V2 — portails et mouvement

- Options Cartes/Tableau et menu Fluent vérifiés dans Chromium avec portail de hauteur nulle, et captures des listes et dialogues. Marge grille de 8 px, focus et dernier résultat vérifiés.
- Tri animé, bascule et thème en fondu, fiche glissée, animations courtes neutralisées en mouvement réduit. Recherche à 33,5 ms p95, tri à 17,7 ms p95, bascule Cartes à 66,6 ms sur IPC simulé.
- Rapport et preuves dans `_bmad-output/recette-v2/`. Typecheck, lint, 108 tests et build renderer verts. Déploiement V2 existant conservé.
- **Passe feedback V2 (26 déc. 11:59-12:02)** : commit `f86fbcc` (rapport `_bmad-output/recette-v2/README.md`, 23 captures, 108 tests) : portails Fluent libérés (`#root > .sd-fluent { height:100dvh }` + fond transparent sur `[data-portal-node]`), padding 8 px du conteneur de cartes, animations (cascade, tri, inspecteur, thème, squelettes). AppImage reconstruite et redéployée à 12:01 (sha256 `66f7320602a9fee1…`), relancée sur winpitoune : `Loaded 3085 games`, popover « Card View Options » désormais transparent au-dessus des cartes (mesuré 1200×0, fond rgba(0,0,0,0)), captures `_bmad-output/recette-design/sidedeck-v3-options.png` et `sidedeck-v3-catalogue.png`. VRCD PID 4244 intact.

## Retour V3 — jaquettes entières

- Composant commun à cinq rendus. Le survol et les commandes Carte ne recouvrent plus l’image. Fermeture de lightbox et retour du focus vérifiés.
- `_bmad-output/recette-jaquettes/` contient 28 captures et 35 mesures positives dans Chromium sur minis. Typecheck, lint, 108 tests et build renderer passent.
- La V2.1 déployée reste en place. La nouvelle révision renderer n’a pas été empaquetée ni validée sur winpitoune.
- **Passe jaquettes entières (26 déc. 12:14-12:16)** : commit `777b3a3` (rapport `_bmad-output/recette-jaquettes/README.md`, 28 captures, 35 mesures sans rognage, 108 tests) : jaquettes en `object-fit: contain` dans les cartes, le tableau, l'inspecteur (`GameCover`, 140×78,8) et les téléchargements. AppImage reconstruite et redéployée à 12:15 (sha256 `3a79e961a7c35370…`), relancée sur winpitoune : `Loaded 3085 games`, mesures CDP `contain` sur tableau (40×22,5), inspecteur (140×78,8) et cartes (207×109,6), captures `_bmad-output/recette-design/winpitoune-v2-2-{tableau,inspecteur,cartes}.png`. VRCD PID 4244 intact.

## Corrections revue GLM 5.4

- Diagnostic SideDeck bilingue, fermeture protégée, erreurs de rendu journalisées, options d’affichage accessibles et notes de version assainies.
- Sur minis, `npm run typecheck`, `npm run lint` (0 erreur, 23 avertissements), `npm test` (111 tests) et build Vite renderer réussis. Recette Chromium sur build avec IPC simulé. [Rapport et captures](_bmad-output/reviews/20261226-fixes-revue-glm.md).
- La V2.2 déployée à 12 h 15 correspond à `777b3a3`. Aucun redéploiement pendant cette passe.
- **Paquet hybride durci (26 déc. 13:24-13:39)** : `scripts/package-hybrid.sh` fige `@electron/asar` (3.4.1), contrôle l’intégrité hors `out/renderer` (manifeste sha256, statut pack/unpack, `out/main/index.js` et `out/preload/index.js` identiques, 5 entrées dépaquetées inchangées, pas de `._*`, aucun fichier renderer dépaqueté), compare les sha256 distant/local, refuse de déployer si SideDeck tourne et déploie en `.new` vérifié puis `mv -f`. Revue GLM v2 : **ACCORD** (`_bmad-output/reviews/20261226-1345-revue-glm-v2-sidedeck.md`) ; ses deux corrections non bloquantes sont dans `1e499c5`.
- **Déploiement V2.3 (26 déc. 13:39)** : AppImage `5bab9c2e975fff49d8e8402b983603558a4462421ed5044e509c8b82d42a1b42` (renderer `85087dd`, script `1e499c5`) déployée atomiquement et relancée sur winpitoune : `Loaded 3085 games`, `[Portable] userData pinned to …/sidedeck/data`, Diagnostic affiche l’instruction SideDeck (plus de mise à jour amont), VRCD PID 4244 intact. Captures `_bmad-output/recette-design/winpitoune-v2-3-{catalogue,diagnostic}.png`.

## État au 26 décembre 2026, 14 h 30 — livraison en pause

- **Dernier déployé sur winpitoune : V2.3** — AppImage `SideDeck-1.0.0-x86_64.AppImage` sha256 `5bab9c2e975fff49d8e8402b983603558a4462421ed5044e509c8b82d42a1b42`, renderer `85087dd`, script `1e499c5`, docs `c5322b7` (tous poussés sur `ecappa/VRCD:sidedeck/front-v1`). Relancée le 26 déc. 14:25 : `Loaded 3085 games`, `[Portable] userData pinned to /home/eric/Applications/sidedeck/data`, port CDP 9223, VR CyberDeck PID 4244 intact. Raccourci bureau : `winpitoune:~/Desktop/sidedeck.desktop` (icône `~/.local/share/icons/sidedeck.png`, aussi dans `~/.local/share/applications/`).
- **Revues GLM 5.4 closes** : v1 « à corriger » (`reviews/20261226-1230-revue-glm-sidedeck.md`), corrections `85087dd` + `f0b9593` + `1e499c5`, v2 **ACCORD** (`reviews/20261226-1345-revue-glm-v2-sidedeck.md`). B1 clos (plus de mise à jour amont dans les Réglages), `src/main` et `src/preload` intacts, 111 tests Vitest, typecheck, lint 0 erreur, build verts.
- **Reste à faire** :
  1. **Anonymisation complète + PR** : attendre le pseudo GitHub et l'e-mail alias d'Éric ; créer un fork `DeliciousMeatPop/VRCD` depuis ce compte, réécrire l'historique au pseudo (`NUMÉRO+pseudo@users.noreply.github.com`), nettoyer le contenu (Eric, Cappannelli, Cappasoft dans `DESIGN.md`, `feedback-eric-v*.md`, `winpitoune`, chemins `/Users/ecappannelli/...`, captures), pousser et ouvrir la PR avec un résumé court.
  2. Essais matériels e11-e16 sur le Quest 3 (casque, sideloader, uploads, réglages, sauvegardes, ADB) — nécessitent de libérer VR CyberDeck un moment.
  3. Confirmer le nom « SideDeck » et le mode de livraison (PR sur `DeliciousMeatPop/VRCD` ou branche du fork).
- **Ne pas refaire** : l'inspecteur de détail reste le legacy `GameDetailsDialog` (assumé, réserve documentée) ; l'AppImage officielle dans `winpitoune:~/Applications/VR-CyberDeck-2.2.0-x86_64.AppImage` ne doit pas être modifiée.
- **Reprendre** : lire `_bmad-output/livraison-v1.md` (dernière section « Revue GLM v2 et déploiement V2.3 »), `_bmad-output/reviews/20261226-1345-revue-glm-v2-sidedeck.md`, et côté assistant `travaux/perso/quest-torrent/ETAT.md` + `suivi-sitedeck/suivi.html`.
