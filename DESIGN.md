# Cappasoft — Frontend Design Standard
Version 1.0 — 26 décembre 2026

Ce document est un cahier des charges UI/UX et un contrat de livraison pour les agents de développement. Il s'applique aux SaaS B2B, applications métier, outils internes, explorateurs de données et portails. Adapter au contexte et aux conventions existantes; ne pas imposer une nouvelle stack à un projet qui en possède déjà une.

## 1. Mission de l'agent

Produire une interface originale, professionnelle, sobre, réactive, accessible et utilisable en production. Optimiser le temps nécessaire pour accomplir les tâches, non le nombre de clics ou la quantité d'effets visuels isolément. Priorité : fonctionnalité correcte > accessibilité > clarté > fluidité > finition visuelle.

Avant de coder :
1. Examiner le dépôt, les composants, les tokens, les pages et les contraintes existantes.
2. Identifier les tâches principales, les audiences, les volumes et les appareils.
3. Choisir une direction visuelle, une structure de navigation et des références pertinentes; justifier brièvement ces choix. Étudier au moins deux références de produits réels quand elles sont disponibles.
4. Réutiliser un design system plutôt que réinventer les contrôles. Vérifier la documentation, les licences et l'origine des composants.
5. Définir les états d'interface, les critères de performance et la stratégie de test.
6. Créer un design distinct; ne pas cloner une interface propriétaire ni son identité visuelle.

## 2. Bibliothèque de références

### Produits réels et flux
- Mobbin — https://mobbin.com : écrans réels mobile et web, parcours; API/MCP : https://docs.mobbin.com/overview
- Refero — https://refero.design : recherche d'écrans SaaS, patterns et styles.
- SaaSFrame — https://www.saasframe.io : écrans et sections SaaS; recherche assistée et MCP.
- Page Flows — https://pageflows.com : parcours d'interaction.
- SaaSUI — https://saasui.design : écrans d'applications SaaS.

### Direction artistique et marketing
- Godly — https://godly.website
- Awwwards — https://www.awwwards.com
- Land-book — https://land-book.com
- Lapa Ninja — https://www.lapa.ninja
- SaaSpo — https://saaspo.com
- Dribbble — https://dribbble.com (concepts, pas nécessairement validés UX)
- BentoGrids — https://bentogrids.com
- One Page Love — https://onepagelove.com
- Landingfolio — https://www.landingfolio.com
- CSS Design Awards — https://www.cssdesignawards.com

### Composants, blocks et thèmes
- shadcn/ui — https://ui.shadcn.com ; blocks https://ui.shadcn.com/blocks ; MCP https://ui.shadcn.com/docs/mcp
- Radix Primitives — https://www.radix-ui.com/primitives
- React Aria — https://react-spectrum.adobe.com/react-aria/
- Tailwind Plus — https://tailwindcss.com/plus (vérifier la licence)
- tweakcn — https://tweakcn.com (éditeur de thèmes)
- 21st.dev — https://21st.dev (vérifier qualité, licence, dépendances de chaque composant)
- Lucide — https://lucide.dev (icônes)
- TanStack — https://tanstack.com (Table, Query, Virtual)
- AG Grid — https://www.ag-grid.com (grilles avancées; vérifier fonctionnalités et licence)

### Règles et standards
- Nielsen Norman Group — https://www.nngroup.com/articles/ten-usability-heuristics/
- IBM Carbon — https://www.carbondesignsystem.com/building-blocks/core/components/data-table/guidelines
- Atlassian — https://atlassian.design/foundations/
- GOV.UK — https://design-system.service.gov.uk/
- W3C WCAG 2.2 — https://www.w3.org/TR/WCAG22/
- WAI-ARIA APG — https://www.w3.org/WAI/ARIA/apg/
- Core Web Vitals — https://web.dev/articles/defining-core-web-vitals-thresholds
- Playwright — https://playwright.dev/docs/accessibility-testing ; https://playwright.dev/docs/test-snapshots
- Google Search pagination — https://developers.google.com/search/docs/specialty/ecommerce/pagination-and-incremental-page-loading

## 3. Directions visuelles (presets originaux)

| Preset | Usage | Caractéristiques |
|---|---|---|
| Precision | SaaS B2B, CRM, gestion | Fond neutre, accent bleu, bordures fines, densité intermédiaire |
| Operations | ERP, logs, inventaires | Grille dense, typographie tabulaire, navigation compacte, commandes clavier |
| Executive | BI, finance, direction | Espaces généreux, hiérarchie KPI, graphiques sobres, accent pétrole |
| Editorial | Documents, bases de connaissances | Typographie lisible, largeur de lecture maîtrisée, navigation discrète |
| Studio | Outils créatifs, produits IA | Surfaces graphite, accent violet contrôlé, panneaux contextuels |
| Human | Portails grand public, onboarding | Neutres chauds, accent vert, formulaires simples, zones tactiles généreuses |
| Minimal | Admin, outils internes | Blanc/gris, une couleur d'action, composants sans décoration superflue |

Ces presets sont des directions, pas des copies de produits. Choisir un preset principal et définir les tokens clairs/sombres avec vérification des contrastes. Une UI dense n'est pas une UI encombrée.

## 4. Design tokens et hiérarchie

- Couleurs sémantiques: background, surface, surface-raised, foreground, muted-foreground, border, primary, primary-foreground, success, warning, danger, info, focus, disabled. Jamais de valeurs arbitraires répétées dans les composants.
- Échelle d'espacement: 4, 8, 12, 16, 24, 32, 48, 64 px (adapter le système existant).
- Texte de base: 14–16 px équivalents, labels et données denses 12–14 px si lisibles, titres 20–32 px dans l'application. Préférer rem et permettre le zoom. Une police UI, éventuellement une monospace pour le code; chiffres tabulaires pour les données.
- Rayons cohérents (4/8/12 px), bordures et ombres discrètes. Éviter les cartes dans les cartes.
- Densités proposées: compacte (lignes 32–36 px), standard (40–48 px), confortable (52–56 px); ajuster aux contrôles, au toucher et à l'accessibilité.
- Une action primaire identifiable par zone de décision; actions secondaires moins saillantes, destructives clairement identifiées.
- Thèmes clair et sombre seulement si utiles; respecter la préférence système, mémoriser le choix.
- Icônes d'une seule famille; libellés pour les actions ambiguës; noms accessibles pour les commandes icon-only.
- Micro-interactions brèves (environ 120–200 ms) et utiles, respecter prefers-reduced-motion; ne jamais ralentir les actions pour une animation.

## 5. Layouts et patterns de présentation
- App shell: navigation latérale persistante/repliable sur desktop, menu adapté mobile; emplacement stable des actions globales.
- Collection/table: titre, résultat total si fiable, recherche, filtres, tri, actions, contenu, état de navigation.
- Master-detail: sélection de gauche, détail à droite, restauration de la position; sur mobile navigation vers un détail pleine page.
- Split view: panneaux redimensionnables si nécessaire; éviter l'imbrication de multiples scrolls.
- Dashboard analytique: métriques contextualisées (période, unité, comparaison), graphiques pertinents, liens vers les détails.
- Workspace/editor: zone de travail dominante, commandes contextuelles, panneau latéral escamotable.
- Timeline: événements horodatés, filtres, regroupement par date.
- Kanban: étapes explicites, alternative clavier au drag and drop.
- Wizard: étapes nécessaires, progression, retour sans perte, validation.
- Recherche globale/command palette: raccourci, résultats catégorisés, touches clavier; ne pas remplacer la navigation visible.
- Responsive par contraintes de contenu: tester mobile 360/390 px, tablette 768 px, desktop 1280/1440 px. Aucune barre de scroll horizontale sur la page (sauf contenu réellement bidimensionnel dans un conteneur dédié).

## 6. Collections et gros volumes

Choisir selon la tâche, non selon une mode.
- Recherche ciblée, gestion, audit : pagination ou navigation par plages, filtres côté serveur.
- Catalogue exploratoire : Load More avec nombre chargé, retour fiable.
- Flux continus : scroll infini, fin/erreur/retry explicites, alternative navigable au clavier.
- Gros volumes : virtualisation des lignes et si nécessaire colonnes, blocs serveur, cache borné, préchargement raisonnable.
- Keyset/cursor pour parcours profonds avec tri stable et clé unique; offset pour petits ensembles ou saut de page direct justifié. Ne pas promettre un accès arbitraire via curseur séquentiel.
- Conserver tri, filtres, recherche, sélection utile et position au retour d'un détail. Définir la sélection sur page vs tous les résultats sans ambiguïté.
- En-têtes lisibles, unités, tri accessible, nombres alignés à droite, actions groupées, recherche sur l'ensemble des résultats autorisés.
- Loading initial, pagination en cours, vide initial, aucun résultat, erreur, fin de liste, accès interdit, données obsolètes, réseau lent: traiter chaque état.
- Pour les listes publiques indexables, rendre les contenus et les liens paginés accessibles aux robots.
Références: https://www.nngroup.com/articles/infinite-scrolling-tips/ ; https://design-system.service.gov.uk/components/pagination/ ; https://web.dev/articles/virtualize-long-lists-react-window

## 7. Formulaires, navigation et feedback
- Labels persistants et explicites, instructions au bon endroit, message d'erreur près du champ et résumé si nécessaire.
- Préserver la saisie après une erreur; validation côté client ET serveur; ne jamais simuler une sauvegarde réussie.
- Feedback immédiat sur l'intention, puis état réel de la requête. Désactiver ou dédupliquer les soumissions concurrentes lorsque requis.
- Favoriser annulation ou undo pour actions réversibles; confirmation explicite pour actions à fort impact. Aucun dark pattern.
- Un dialogue pour décisions ponctuelles, drawer pour détails rapides, page dédiée pour tâches longues et complexes. Focus correct, fermeture logique, retour au déclencheur.
- Back/Forward du navigateur, URLs stables quand pertinentes, liens profonds. Prévenir la perte de changements non enregistrés.
- Aucun bouton factice, placeholder de production ou lien mort. Ne jamais fabriquer chiffres, statuts, erreurs ou données réelles manquantes.
- Dates, devises, unités, pluriels et langue selon locale (ex. fr-CA/en-CA). Gestion des libellés longs.

## 8. Accessibilité non négociable
Objectif WCAG 2.2 AA. Vérifier réellement; une bibliothèque accessible ou un scan sans erreur ne prouve pas la conformité.
- HTML sémantique, landmarks, hiérarchie de titres, liens/boutons natifs.
- Contraste texte normal ≥ 4,5:1, grand texte ≥ 3:1; contrastes non textuels pertinents ≥ 3:1.
- Cibles conformes WCAG 2.2 AA (24x24 CSS px ou exceptions définies); viser 44x44 px sur les interfaces tactiles.
- Focus visible, non masqué, ordre logique. Tous les parcours réalisables au clavier; pas de pièges.
- Ne jamais transmettre une information uniquement par la couleur, le hover ou une animation.
- Labels et erreurs associés, annonces pertinentes pour mises à jour, états accessibles pour grilles virtualisées.
- Tester zoom 200%, reflow lorsque applicable, navigation clavier, lecteur d'écran et réduction du mouvement. Vérifier les deux thèmes.

## 9. Performance
Cibles de référence Core Web Vitals en production, au 75e percentile des visites : LCP ≤ 2,5 s, INP ≤ 200 ms, CLS ≤ 0,1. Ce sont des cibles à mesurer, pas une garantie issue d'un test local.
- Charger le contenu utile en premier; routes et fonctionnalités lourdes à la demande.
- Images correctement dimensionnées, formats adaptés, dimensions réservées; limiter les polices et JavaScript inutiles.
- Annuler ou ignorer les requêtes dépassées, dédupliquer, cache et invalidation cohérents.
- Filtrer, agréger, rechercher et exporter côté serveur lorsque le volume le demande.
- Prévoir skeletons proportionnés uniquement quand nécessaires; conserver les anciennes données si cela ne crée pas de confusion.
- Mesurer sur appareil modeste, réseau ralenti et données réalistes; profilage du rendu et de la mémoire.
- Pas de dépendance lourde si une primitive légère suffit; ne pas ajouter une animation coûteuse par défaut.

## 10. Anti AI-slop
INTERDIT par défaut, sauf justification métier ou direction artistique explicite:
- Dégradés décoratifs sur chaque surface, glassmorphism partout, néons, blobs, ombres massives.
- Hero géant dans un dashboard, slogan ou sous-titre qui répète l'information du titre.
- Badge "Premium", "AI-powered", "Overview" ou numéro décoratif sans fonction.
- Cards systématiques pour chaque élément; rangées et sections simples si suffisantes.
- Icônes et emojis arbitraires, palettes arc-en-ciel, styles incohérents.
- Graphiques décoratifs, métriques inventées, animations interminables, petits textes gris peu contrastés.
- Copy générique, jargon inutile, espaces vides sans intention, largeur excessive de paragraphes.
- Reproduction pixel-perfect d'un produit propriétaire.

## 11. Stack de référence (si nouveau projet React/TS)
Composants shadcn/ui sur primitives accessibles; Tailwind CSS ou système CSS existant; Lucide; TanStack Table/Virtual/Query selon besoin; AG Grid lorsque ses fonctions avancées justifient son coût/complexité. Storybook si design system partagé. Playwright + axe pour validation. Ne pas installer plusieurs systèmes de composants concurrents. Vérifier versions et licences; ne pas remplacer la stack existante sans raison.

MCP officiel shadcn : https://ui.shadcn.com/docs/mcp
MCP Mobbin : https://docs.mobbin.com/overview (offres compatibles requises)
Utiliser les MCP de référence pour rechercher composants et documentation, pas pour copier des designs propriétaires.

## 12. Definition of Done — contrat de validation
L'agent doit:
- [ ] Exécuter lint, typecheck, build et tests existants.
- [ ] Ouvrir l'application dans un navigateur réel et tester les parcours principaux avec des données représentatives.
- [ ] Capturer puis inspecter les écrans aux tailles mobile/tablette/desktop et dans les thèmes pris en charge.
- [ ] Corriger débordements, contrastes, focus, textes tronqués, chevauchements et espaces incohérents.
- [ ] Tester chargement lent, état vide, zéro résultat, erreur serveur, relance, permissions, navigation retour.
- [ ] Tester claviers, zoom, axe et manuellement les points non automatisables; ne pas revendiquer une conformité non vérifiée.
- [ ] Tester listes volumineuses, sélection, tri, recherche, cache et mémoire si applicables.
- [ ] Vérifier actions fonctionnelles, absence de liens morts, erreurs console et requêtes inattendues.
- [ ] Mesurer les performances pertinentes et noter environnement, métriques, limites.
- [ ] Ajouter des tests de régression visuelle sur les écrans critiques si pertinent, baselines approuvées et environnement stable.
- [ ] Remettre un résumé des décisions, captures et résultats de tests; lister les défauts résiduels et les tests non réalisés.

## 13. Prompt de lancement

Lis DESIGN.md avant d'écrire du code. Respecte la stack et les conventions existantes. Analyse les parcours utilisateurs, propose une direction visuelle cohérente et sélectionne les composants adaptés. Implémente l'interface entièrement fonctionnelle, responsive et accessible, sans effets décoratifs inutiles. Optimise le chargement, le rendu et la navigation pour les volumes réels. Ne te contente pas de produire du code qui compile: lance l'application, utilise un navigateur, inspecte les captures, teste les interactions, corrige les défauts et documente les critères de validation. N'annonce jamais un test réussi sans l'avoir exécuté.
