# Revue GLM 5.4 — SideDeck, diff `6abb6ea..7f02f7d`

Relecture du 26 déc. 2026 à 13:07 par le relecteur GLM 5.4 (`opencode`, `zai-coding-plan/glm-5.4`). Diff lu en entier pour le code, hors diff limité aux fichiers autorisés, aucune sonde distante.

**Verdict : à corriger.** Le contrat `window.api` et les flux métier du renderer sont préservés. Un point est à fermer avant de livrer l'hybride et cinq corrections restent non bloquantes.

## Bloquant avant livraison

- **B1 · La mise à jour amont remplace l'hybride** (déduit du code, non exécuté). Scénario : VRCD publie une version au-dessus de 2.2.0, Éric ouvre Réglages › Diagnostics › « État des mises à jour » et installe. Impact : le moteur officiel, resté en 2.2.0, installe la build amont et le renderer SideDeck disparaît. Preuve : `Settings.tsx:1567-1570` monte `UpdateNotification`, qui appelle `startDownload` (`UpdateNotification.tsx:168`) et `installUpdate` (`:210`). Correction : masquer ou désactiver ces deux actions dans l'hybride. Limite : la fin du flux dans `updateService` n'a pas été lue (hors périmètre autorisé), l'impact exact reste à confirmer.

## À corriger (non bloquant)

- **Contrôles d'intégrité du paquet.** Scénario : relance après un changement amont de la liste « unpacked » ou une nouvelle version de `@electron/asar`. Impact : `out/main` ou `out/preload` peuvent changer sans que rien ne le signale, et l'AppImage est déployée quand même. Preuve : `scripts/package-hybrid.sh:82` reconstruit la liste avec le seul filtre `--unpack-dir resources`, `:77` lance `npx --yes @electron/asar` sans version, `:103` ne contrôle que l'offset du runtime. Correction : figer la version, comparer `asar list --is-pack` entre l'officiel et le neuf (seul `out/renderer` doit différer), vérifier le sha256 de `out/main/index.js` et `out/preload/index.js` avant le déploiement.
- **Déploiement non atomique** (déduit du code). Scénario : SideDeck est ouvert pendant le script. Impact : `:115` écrase l'AppImage en place sous l'instance montée (lectures incohérentes ou scp en échec), et le sha de `:104` n'est pas comparé à celui de `:125`. Correction : copie en `*.new` puis `mv -f`, refus si un processus SideDeck tourne, `test` d'égalité des sha.
- **Fermeture après plantage** (déduit du code). Scénario : une vue plante pendant des transferts, puis on ferme la fenêtre. Impact : `AppLayout.tsx:86-96` ne retourne pas le désabonnement (la version de base le retournait), le dialogue détaché reçoit `showModal()` et lève une exception, la fenêtre ne se ferme plus. `ErrorBoundary.tsx:7-30` n'a pas de `componentDidCatch` : rien ne part dans `main.log`. Correction : retourner le désabonnement et journaliser l'erreur.
- **Options d'affichage.** Scénario : clavier ou lecteur d'écran sur « Options des cartes ». Impact : `GamesView.tsx:3260-3263` `Switch` sans nom, `:3290-3306` pastilles de 22×22 px avec `title` seul et état non annoncé, `:3308-3322` sélecteur de couleur de 22×22, libellés anglais en `:3190` et `:3227-3259`. Écart à DESIGN.md §7 et §8, visible dans `recette-v2/options-cartes-1200-sombre.png`. Correction : `aria-label` et `aria-pressed`, cibles d'au moins 24 px, libellés via `t()`.
- **HTML non assaini** (hérité, hors diff). `UpdateNotification.tsx:355` injecte `marked.parse()` sans sanitizer, sans CSP dans `index.html`, avec `webSecurity: false` (`src/main/index.ts:128`). Correction : DOMPurify.
- **Doc de livraison.** `livraison-v1.md` (section V3) dit que la révision n'a pas été empaquetée, alors que `ETAT.md:34` et `7f02f7d` annoncent le déploiement de la V2.2. Correction : aligner le texte.

## Réserves acceptées

- Code mort laissé en place : `IntroAnimation.tsx`, `HackerConsole.tsx`, `TransferStrip.tsx`, `useSoundEffects.ts`, `utils/safetyFix.ts`. Les retraits (sons au clic, raccourci « safety fix ») sont conformes à `DIRECTIVES-PILOTE.md:50` et à `livraison-v1.md`.
- Onglet Transferts non persisté (`AppLayout.tsx:165`), erreurs d'enregistrement des réglages limitées à `console.error` (`Settings.tsx:631-634`).
- Accent clair possible : `tokens.css:18` fixe le texte sur accent à blanc, le contraste n'est pas garanti.
- Lightbox sans piège de focus et libellé anglais en dur (`GameCoverLightbox.tsx:68`, `:84-109`) ; styles intégrés et anglais des panneaux hérités, comme annoncé dans la livraison.
- Tri : `S` et `1`–`5` seulement, pas d'inversion `A`/`D` (`GamesView.tsx:3118-3123`).

## Contrôles réussis

- `src/main`, `src/preload` et `electron-api.d.ts` : aucun diff. Tous les membres `window.api` et `window.electron` appelés à la base le sont encore à la tête (comparaison par script, 136 membres ; seul écart, un appel chaîné en `Settings.tsx:631-632`). `onCloseRequested` et `confirmClose` sont conservés avec la même condition (`AppLayout.tsx:71-96`).
- Paquet hybride : le script n'écrit que sous `/tmp` (`package-hybrid.sh:48-49`) et `~/Applications/sidedeck/` (`:114-123`), l'AppImage officielle est seulement copiée (`:62`), `:79-80` ne remplace que `out/renderer` et l'INI n'est créé que s'il est absent (`:121`). Le moteur l'applique (journal `[Portable] userData pinned to …sidedeck/data`, `e18-paquet-hybride.md:18`). Aucun secret dans les lignes ajoutées (balayage par motif).
- V2 : `shell.css:45-52` limite la hauteur au provider racine et rend le portail transparent, `:378-383` réserve 8 px en haut. La capture `recette-v2/options-cartes-1200-sombre.png` montre le popover ancré sur un catalogue visible.
- V3 : `game-cover.css:3` met `contain`, `GameCover` sert les cinq rendus (`GamesView.tsx:943`, `:3552`, `DownloadsView.tsx:356`, `GameCoverLightbox.tsx:40`, `:100`) et `object-fit: cover` a disparu. La capture réelle `winpitoune-v2-2-cartes.png` montre des jaquettes entières.
- Mouvement : `theme.ts:58`, `motion.ts:3-10` et `shell.css:718-724` neutralisent tout en réduit, l'animation de tri est coupée (`GamesView.tsx:1323`) et les boucles sont limitées à un cycle (`shell.css:257`). Pas de dégradé ni de halo dans `shell.css`.
- Liens : `https?` seul dans les notes (`NoteRenderer.tsx:6`), recherche YouTube encodée (`GameDetailsDialog.tsx:842`), `rel="noopener noreferrer"` partout, aucune nouvelle insertion de HTML.
- Relancé sur le Mac : Vitest 20 fichiers et 108 tests passés en 2,57 s, `tsc -p tsconfig.web.json` sans sortie, ESLint 0 erreur et 23 avertissements, arbre Git propre après.

## Non couvert

- Aucun test sur `GamesView` (tri, clavier), `AppLayout`, `UploadGamesDialog`, `DeviceList`, `Settings`, ni sur les correctifs V2 et V3 (CSS). `IntroAnimation.test.tsx` et `safetyFix.test.ts` testent du code qui n'est plus monté.
- e11–e16 non exécutés : sideload, sauvegarde et restauration, console ADB, téléchargement réel, coexistence ADB avec VR CyberDeck. Typecheck node, build et essai sur winpitoune n'ont pas été refaits ici.

FIN
