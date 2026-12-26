# Recette des jaquettes

Comparaison du renderer `47966ea` et du correctif, dans Chromium sur minis avec IPC simulé. Les builds sont produits par `./node_modules/.bin/vite build --config vite.renderer.config.ts`. Les images de test 374 × 214 et 192 × 320 portent des liserés colorés distincts sur leurs quatre côtés. Un adaptateur de recette remplace uniquement le chemin des jaquettes de test par une URL de ce serveur HTTP local. Les composants, les dimensions et les styles du renderer compilé restent ceux du build testé.

## Régression à rejouer

1. Ouvrir le catalogue avec la fixture et vérifier le tableau. Passer en Cartes et survoler une jaquette. Ouvrir la fiche et la lightbox par la miniature, puis appuyer sur Échap. Le focus doit revenir à la miniature et la fiche rester ouverte. Ouvrir ensuite Transferts.
2. Pour chaque image décodée, relever `objectFit`, `naturalWidth`, `naturalHeight`, le rectangle CSS et le rectangle des pixels dessinés. Avec `contain`, le facteur d’échelle est le minimum des rapports largeur et hauteur. Le rectangle dessiné doit tenir dans le cadre, sans transformation agrandissante, arrondi de l’image ou rognage par un ancêtre. Dans un tableau défilant, amener la cellule dans la zone visible avant de mesurer.
3. Rejouer le tableau et les cartes à 360, 390, 768, 1280 et 1440 px dans les deux thèmes. Vérifier aussi une image portrait pour éviter un correctif spécifique à un rapport d’aspect.

La recherche `rg -n 'object-fit|objectFit|background-size|thumbnailPath' src/renderer/src` rattache les cinq rendus de jaquette au composant partagé `GameCover`. Le `background-size: cover` restant concerne le fond du sideloader. La vidéo garde son affichage `contain`.

## Résultats

Les quatre surfaces précédemment en `cover` reproduisent le rognage. Avec la jaquette 374 × 214, le tableau impose 50 × 28,125 px et dessine une image d’environ 50 × 28,61 px. L’inspecteur dessine 241,18 × 138 px dans un cadre carré de 140 px bord compris.

Après correction, les **35 mesures** donnent `object-fit: contain`, aucune transformation propre à l’image, aucun arrondi sur l’image et aucun ancêtre détecté comme rognant le rectangle peint. La jaquette de l’inspecteur est entière dans un cadre de 140 × 78,75 px. Les téléchargements gardent leur carré de 60 px. Les commandes Carte sont sous la jaquette et la hauteur virtuelle a été ajustée en conséquence. Le test a aussi vérifié le retour du focus à la miniature par Échap et la conservation de la fiche ouverte.

Les [28 captures](index.html) couvrent quatre comparaisons avant/après et le tableau et les cartes aux cinq largeurs en clair et sombre. Le retour au catalogue après Transferts a expiré dans le script de comparaison. La matrice responsive a été exécutée séparément dans une session Chromium neuve. La V2.1 déployée n’a servi que de référence documentaire à cette passe. [Constat initial winpitoune](../recette-design/constat-v3-inspecteur-140x140-cover.png).
