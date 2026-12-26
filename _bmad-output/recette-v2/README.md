# Recette V2 — portails, cartes et mouvement

Le correctif borne la hauteur à l’enveloppe sous `#root` et rend transparente l’enveloppe de portail Fluent. La surface ancrée conserve son style. Les fonds modaux continuent à appartenir au dialogue. Le focus des options revient au bouton pendant la fermeture clavier.

## Rejouer la régression du portail

1. Compiler avec `./node_modules/.bin/vite build --config vite.renderer.config.ts`. Utiliser la [fixture renderer](../recette/README.md) dans une copie temporaire de `out/renderer` et ouvrir dans Chromium, 1200 × 900, thème sombre.
2. Passer à Cartes, attendre la fin de la bascule, puis ouvrir les options. Observer que le catalogue reste visible. Sur le parent le plus proche portant `data-portal-node="true"`, vérifier que la hauteur calculée vaut 0 px et que le fond vaut `rgba(0, 0, 0, 0)`. Vérifier que `elementFromPoint(20, 80)` atteint la navigation et que la molette fonctionne hors de la surface. Voir [mesure du portail](portail-cartes.json).
3. À l’ouverture, le focus va au curseur. Tab poursuit le parcours. Échap ferme les options et rend le focus au bouton. Rouvrir et cliquer sur le titre du catalogue. Les options se ferment à nouveau.
4. Ouvrir les options en Tableau. Ouvrir ensuite Outils → Manual Install avec un casque simulé. Pour les listes et dialogues, tester Téléchargements → unité de vitesse, Sources et miroirs → protocole du proxy et dialogue serveur, puis Casque et contenu → consentement pour les sauvegardes. Consulter le rapport pour les parcours observés.

Aucun `Tooltip` ni `Combobox` Fluent explicite dans le renderer. Les indications au survol utilisent des attributs `title`. `MirrorSelector` définit un Dropdown mais n’a aucun import ni point d’entrée.

## Vérifier la marge

Survoler la première carte, vérifier la marge supérieure puis donner le focus clavier. Aller à la dernière carte et vérifier qu’elle reste entièrement dans la zone défilante. La capture « sans marge » enlève temporairement le padding via les outils navigateur pour reproduire le CSS initial. La version précédente masquait l’application avec le portail dans [la capture prise sur winpitoune](../recette-design/bug-portail-card-view-options.png).

## Résultat observé

| Overlay ou interaction | Résultat dans Chromium sur minis |
|---|---|
| Options Cartes | Portail de hauteur 0 px, fond transparent. Surface ancrée au bouton et navigation atteignable par hit test. Le curseur reçoit le focus. Tab sort du contenu à un seul contrôle. Échap et clic extérieur ferment le popover. Une molette Chromium envoyée à (400, 600) décale la grille de 320 px et laisse les options ouvertes. [Mesure molette](molette.json). |
| Options Tableau | Ouverture sans masquer le catalogue. Curseur nommé et Échap exercé. |
| Menu Manual Install | Portail de hauteur 0 px et fond transparent. Menu et options visibles avec casque simulé. Aucun fichier installé. |
| Listes | Unité de téléchargement dans `#portal`. Protocole du proxy dans un portail Fluent de hauteur 0 px et fond transparent. |
| Dialogues | Serveur dans un portail Fluent, avertissement sauvegardes dans `#portal`, tous deux visibles. Interaction de sauvegarde non exécutée. |
| Grille | Marge supérieure calculée de 8 px et focus visible de 2 px. Carte finale d’index 3084 entièrement visible, à environ 35 px du bas lors du test. |
| Fiche | Ouverture par Entrée sur la première carte et fermeture par Échap. |
| Mouvement réduit système | Durée calculée 0 ms, aucune animation infinie dans la recette. |

Autres dialogues secondaires repérés dans le code et non ouverts pendant cette passe. La recette emploie de l’IPC simulé, sans intervention sur Electron ni sur winpitoune.

## Performance

Sur 3 085 entrées et une fenêtre de 1440 × 900, le p95 des douze recherches est de 33,5 ms contre 34,7 ms dans la recette précédente. Le p95 de tri, évalué entre le clic et le prochain rappel de rendu sur douze changements de sens, est de 17,7 ms. La bascule vers les cartes est passée de 49,7 ms à 66,6 ms dans les deux recettes. Les mesures sont locales à Chromium, sans mesure CPU ou mémoire sur la machine cible. [Recherche et bascule](performance.json) · [Tri](tri.json) · [Mouvement réduit](mouvement-reduit.json).
