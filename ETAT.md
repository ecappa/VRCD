# État de SideDeck

**26 décembre 2026, America/Toronto.** Branche `sidedeck/front-v1`, base VRCD v2.2.0. Candidature renderer vérifiée sur minis avec IPC simulé.

- Plan BMad dans `_bmad-output/planning-artifacts/` et cinq lots dans `_bmad-output/implementation-artifacts/tickets.md`.
- Shell, thèmes et réglages, catalogue virtualisé, recherche préindexée, inspecteur latéral, file de transferts découplée et console ADB dans `src/renderer/`.
- `npm run typecheck`, `npm run lint` et `npm test` passent. 105 tests et 18 fichiers, avec avertissements de lint. `npx vite build --config vite.renderer.config.ts` produit `out/renderer/`.
- Recette Chromium avec 3 085 entrées simulées dans `_bmad-output/recette/`. La série principale donne 33,4 ms p95 en recherche et 30 cartes montées à 1440 px. La seconde méthode donne 50,7 ms p95.
- Rapport `_bmad-output/livraison-v1.md`. Relecture indépendante et essais matériels encore attendus. Éric et OpenCode prennent en charge e18, le paquet hybride AppImage et le déploiement sur winpitoune.
