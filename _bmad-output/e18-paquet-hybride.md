# e18 — Paquet hybride et déploiement winpitoune

Date : 2026-12-26 11:20-11:22 EST. Prise en charge : Éric / OpenCode (le pilote Codex refusait de réutiliser l'identité de build officielle dans un paquet modifié).

## Construit et déployé

- Script reproductible : `scripts/package-hybrid.sh` (build renderer optionnel, injection de `out/renderer/` dans l'`app.asar` officiel extrait, `resources` non empaquetées conservées, squashfs gzip 128K recréé avec `mksquashfs`, runtime officiel conservé : offset 188392).
- Renderer injecté : `out/renderer/` compilé depuis la branche `sidedeck/front-v1` (commit `1c1415e`), sans modification du moteur `out/main` ni de `out/preload`.
- AppImage : `/home/eric/Applications/sidedeck/SideDeck-1.0.0-x86_64.AppImage`
  - taille : 122 953 704 octets ; sha256 `a286789aa6973f7ad64524d1d14112ca552f1a72f3627256555118c7cef9c87f`
  - copie locale : `out/SideDeck-1.0.0-x86_64.AppImage` (non versionnée)
- Données isolées : `/home/eric/Applications/sidedeck/data`, INI `VRCyberDeck.ini` (`data=/home/eric/Applications/sidedeck/data`). `~/Applications/data` de VR CyberDeck non touché ; processus VRCD 4244 resté actif.
- `serverConfig` (baseUri + mot de passe serveur) recopié dans le `settings.json` isolé pour retrouver le catalogue réel.

## Vérifié sur winpitoune (vrai moteur, vrai `window.api`)

- Lancement : `./SideDeck-1.0.0-x86_64.AppImage --no-sandbox --remote-debugging-port=9223` dans la session GNOME (Wayland).
- Journal : `[Portable] userData pinned to /home/eric/Applications/sidedeck/data`, `rclone: ready (true)`, `adb: ready (true)`, `public endpoint: api key present: true`, `Loaded 3085 games`.
- CDP (titre `SideDeck`) : `2970 résultats` (filtre par défaut), 15 lignes de tableau montées ; casque `Meta Quest 3` vu par ADB, batterie 99 %, 210G libres ; bas de page `Catalogue local` / `File inactive`.
- Capture réelle sans dialogue : `_bmad-output/recette/winpitoune-catalogue-reel.png` ; capture avec le dialogue hérité `Upload Games` (libellés anglais restants) : `_bmad-output/recette/winpitoune-dialogue-upload-herite.png`.

## Limites constatées

- Au premier lancement, le dialogue hérité `Upload Games` (anglais) s'ouvre ; annulé par CDP pour la capture. Le bouton `Cancel` y est cliquable.
- Avertissements Chromium `GetVSyncParametersIfAvailable() failed` dans le journal sous Wayland (sans conséquence visible).
- Essais matériels (sideload, sauvegarde/restauration, console ADB, téléchargement réel) non exécutés ; e11-e16 restent en `revue`.
- Note de lancement : `/home/eric/Applications/sidedeck/README-lancement.md` sur winpitoune.
