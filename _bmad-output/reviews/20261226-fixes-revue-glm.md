# Corrections revue GLM 5.4

Constats traités à la suite de la revue du diff `6abb6ea..7f02f7d` remise sous `20261226-1230-revue-glm-sidedeck.md`.

| Point | Correctif et preuve |
| --- | --- |
| B1 · Mise à jour amont | `src/renderer/src/components/Settings.tsx:1561` affiche l’instruction SideDeck en français et en anglais. `Settings.test.tsx:22` ouvre Diagnostic dans les deux langues et vérifie l’absence d’abonnement et d’appel de téléchargement ou d’installation. `rg -n 'UpdateNotification' src/renderer/src` ne trouve que la déclaration. Le moteur continue sa vérification de version au démarrage (`src/main/index.ts:287`). Elle n’appelle pas l’installation. |
| Intégrité et déploiement du paquet hybride | Fermé par OpenCode le 26 déc. 13:24-13:39 (corrections revue v2 dans `1e499c5`) : `scripts/package-hybrid.sh:92` fige `@electron/asar` à la version installée (3.4.1) ; `:100-146` compare le manifeste sha256 et le statut pack/unpack des fichiers hors `out/renderer` entre l’asar officiel et l’asar neuf, vérifie `out/main/index.js` (`17392925…`) et `out/preload/index.js` (`3c35e8d6…`) identiques, refuse un renderer vide ou dépaqueté et les fichiers `._*` ; `:172-179` compare le sha256 distant au local ; `:183-210` refuse le déploiement si un processus SideDeck tourne (`pgrep`), copie en `.new` puis `mv -f` et vérifie le sha256 distant. Essai `bash scripts/package-hybrid.sh --no-deploy` réussi : `Intégrité OK : 21 fichiers renderer remplacés … 5 entrées dépaquetées inchangées`, AppImage `21a0cef0ec63bd94a37b1b8db93faa2262bf8b25b7aa295d639466583e2af583` (copie locale `out/`). Déploiement non refait (SideDeck V2.2 tourne sur winpitoune). |
| Fermeture après plantage | `src/renderer/src/components/AppLayout.tsx:86` conserve le retour de la fonction de désabonnement. `AppLayout.tsx:93` exige un dialogue connecté et fermé. `AppLayout.test.tsx:19` vérifie le désabonnement, l’ouverture unique et le cas détaché. `ErrorBoundary.tsx:14` journalise l’erreur et la pile React. `ErrorBoundary.test.tsx:19` vérifie le journal et la reprise. |
| Options d’affichage | `src/renderer/src/components/GamesView.tsx:3190` traduit le bouton, le popover et ses titres. `GamesView.tsx:3265` nomme le commutateur. `GamesView.tsx:3293` et `:3310` nomment les pastilles et les sélecteurs natifs. L’état pressé est annoncé et représenté par une icône. `src/renderer/src/design/shell.css:894` fixe les cibles à 24 × 24 px et `:911` les porte à 44 × 44 px pour les pointeurs grossiers. |
| HTML des notes | `src/renderer/src/components/UpdateNotification.tsx:225` assainit le HTML issu de Markdown et le texte de repli avant leur insertion, avec le profil HTML de DOMPurify. Dépendance de production 3.5.2 résolue dans `package-lock.json`. [Documentation DOMPurify](https://github.com/cure53/DOMPurify#how-do-i-use-it). |
| Documentation V3 | `_bmad-output/livraison-v1.md:71` reprend la trace du déploiement de la V2.2 à 12 h 15, SHA‑256 `3a79e961a7c35370…`, consignée dans `7f02f7d`. |

## Vérifications

Sur minis, Node 24.15.0, dans une copie du dépôt avec `npm ci --ignore-scripts --no-audit --no-fund`.

| Commande | Résultat |
| --- | --- |
| `npm run typecheck` | Configurations Node et renderer réussies |
| `npm run lint` | 0 erreur, 23 avertissements existants |
| `npm test` | 111 tests réussis dans 22 fichiers |
| `./node_modules/.bin/vite build --config vite.renderer.config.ts` | 4 700 modules, `out/renderer/index.html` et ressources générés en 2,68 s |

Chromium via `agent-browser --session sidedeck-glm`, build de production servi en local avec la [fixture IPC](../recette/mock-api.js). Les 16 contrôles de couleur mesuraient chacun 24 × 24 px et tenaient dans la fenêtre à 360, 390, 768, 1280 et 1440 px en français sombre et en anglais clair. Espace sur une pastille met `aria-pressed` à `true` et le focus reste visible. Échap rend le focus au bouton des options. Le curseur de taille est nommé dans les options des cartes en anglais. Le diagnostic anglais affiche l’instruction SideDeck avec zéro abonnement à la mise à jour amont.

Captures de la recette : [360 px en français sombre](../recette-revue-glm/options-tableau-360-fr.png), [360 px en anglais clair](../recette-revue-glm/options-tableau-360-en.png), [1280 px en français sombre](../recette-revue-glm/options-tableau-1280-fr.png).

Essais non exécutés pour cette passe : AppImage, winpitoune, matériel, taille de cible sur pointeur tactile réel, lecteur d’écran, zoom 200 %, audit axe et performance complète. Les notes de version du composant amont n’ont pas été affichées en recette puisque le composant n’est plus monté.
