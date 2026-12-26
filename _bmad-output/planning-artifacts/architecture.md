# Architecture du renderer

1. Point d’entrée Vite dédié, chemins relatifs et alias du renderer. Les modules IPC partagés sont consommés par le renderer. Le moteur et le preload proviennent de l’artefact local officiel.
2. App shell indépendant de la progression des transferts. Les providers métier existants portent les transitions testées et les abonnements Electron. Les vues auxiliaires sont chargées à la demande.
3. Index normalisé des titres, paquets et publications. Recherche différée sans temporisation fixe. TanStack Virtual borne les lignes du tableau et les rangées de cartes. Les URL de jaquettes en cache restent gérées par le moteur, et Chromium décode les jaquettes à la demande.
4. Préférences SideDeck versionnées dans localStorage. Un module valide, lit et applique les paramètres. Les composants utilisent les variables CSS sémantiques du design.
5. Packaging Linux x64 dans un répertoire de travail privé et contrôle des fichiers scellés au périmètre de modification. L’AppImage finale vit dans ~/Applications/sidedeck, avec son INI et un data distinct. Le bootstrap portable donne priorité au chemin INI, même en présence de --user-data-dir. La recette isolée vérifie les deux chemins.
6. L’application garde ses mécanismes d’authentification existants. L’outil de packaging traite l’artefact local et n’expose aucun identifiant.

## État de la livraison

Le service d’accès amont utilise une identité de build pour obtenir des clés de téléchargement. Le paquet hybride demandé aboutirait à réutiliser cette identité dans un build modifié. Ce volet et le déploiement correspondant sont arrêtés. Le build renderer seul est vérifié sur un contrat IPC simulé.
