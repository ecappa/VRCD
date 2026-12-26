# Feedback d'Éric — SideDeck V2.1 (26 déc. 2026, ~12:04)

Verbatim :

> « je viens de tester vite fait. la vue en tableau coupe l'image il faudrait pas. jamais. »

Règle produit : **une jaquette de jeu n'est jamais rognée ni tronquée, dans aucune vue** (tableau, cartes, inspecteur, file de téléchargements, lightbox). Une image s'affiche toujours en entier (ratio naturel ou `object-fit: contain` dans son cadre, fond `--sd-elevated` pour les bandes éventuelles).

## Constats mesurés sur le build déployé (renderer `f86fbcc`, AppImage `66f7320602a9fee1…`, CDP winpitoune, 26 déc. 12:05-12:08)

Les jaquettes du catalogue sont toutes en 374×214 (ratio 1,748 ; vérifié sur les 2 984 fichiers de `data/vrp-data/.meta/thumbnails/`).

1. **Inspecteur (ouvert depuis la vue tableau ou cartes)** — `GameCoverLightbox.tsx:14-18` : cadre carré `140×140` + `objectFit: 'cover'` → une jaquette 374×214 y est rognée d'environ 47 % (en largeur). C'est le rognage le plus visible : capture `_bmad-output/recette-design/constat-v3-inspecteur-140x140-cover.png`. La lightbox agrandie est déjà en `contain` (`GameCoverLightbox.tsx:113`), le bouton déclencheur ne l'est pas.
2. **Vue tableau** — `.sd-fluent .games-table .game-thumbnail-img` (`src/renderer/src/design/shell.css:362-369`, et legacy `src/renderer/src/assets/games-view.css:252-257`) : cadre forcé `aspect-ratio: 16/9` + `object-fit: cover` ; l'image 374×214 y est rognée (léger : ~0,5 px en hauteur, mais le cadre reste un recadrage `cover` et le ratio 16:9 n'est pas celui des jaquettes 374×214). La cellule héritée `.game-thumbnail-cell` fait 70×70 puis 60×69 (`shell.css:358-360`), image 50×28 : vérifier aussi qu'aucun ancêtre ne coupe les coins arrondis ni le bord.
3. **Vue cartes** — `.sd-fluent .game-card-thumbnail-wrap` `aspect-ratio: 16/9` + `img { object-fit: cover }` (`shell.css:418-428`, legacy `games-view.css:464-474`) : même recadrage `cover` (et le zoom survol `scale(1.025)` ne doit pas rogner l'image).
4. **File de téléchargements** — `DownloadsView.tsx:61-65` : miniature `60×60` + `objectFit: 'cover'` → rogne aussi les jaquettes.

## Correctif attendu

- Remplacer tous les `cover` de jaquettes de jeux par un affichage **sans recadrage** :
  - tableau : `object-fit: contain` dans le cadre 16/9 existant (ou ratio 374/214), fond `--sd-elevated` ; cellule et image entièrement visibles ;
  - cartes : `object-fit: contain` dans le cadre 16/9 (ou ratio naturel), y compris au survol ;
  - inspecteur / `GameCoverLightbox` : afficher la jaquette entière (p. ex. largeur 140 px, hauteur auto ou cadre 16/9 en `contain`), sans déformer la mise en page de l'inspecteur ni casser le déclencheur de lightbox ni son focus ;
  - `DownloadsView` : `contain` dans le cadre (ou ratio naturel).
- Passer en revue tout le renderer (`rg -n "object-fit|objectFit|background-size" src/renderer/src`) et vérifier qu'aucune autre jaquette n'est rognée (device list, dialogues, etc.). Ne pas toucher au ratio des vidéos (déjà `contain`).
- Preuve attendue : captures avant/après pour tableau, cartes, inspecteur (clic ligne tableau), file de téléchargements ; mesure CDP `object-fit` = `contain` (ou ratio naturel) et image entière ; test de régression ; vérifier que le rendu reste dense et propre à 360/390/768/1280/1440 et dans les deux thèmes.
- Puis : typecheck/lint/tests/build verts, commit + push `ecappa/VRCD:sidedeck/front-v1`, **reconstruction et redéploiement de l'AppImage** avec `scripts/package-hybrid.sh` (ne jamais le marquer bloqué ; `~/Applications/data` et VR CyberDeck PID 4244 intacts), capture réelle winpitoune, `ETAT.md`, `_bmad-output/livraison-v1.md`, suivi `suivi.py`.
