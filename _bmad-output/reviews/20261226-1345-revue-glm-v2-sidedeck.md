# Revue GLM 5.4 v2 — SideDeck, delta `7f02f7d..f0b9593`

Relecture du 26 déc. 2026 à 13 h 37 par le relecteur GLM 5.4 (`--agent opencode --model zai-coding-plan/glm-5.4`), Run `run_b3009bd715d9`. Delta lu en entier (19 fichiers), `scripts/package-hybrid.sh` relu en entier ; hors diff, consultation de `updateService.ts` et d'`electron-log`. Une sonde en lecture seule sur winpitoune (`pgrep`, `ls`).

**Verdict : ACCORD.** Le verdict v1 (« à corriger ») est levé : B1 est clos et aucun point bloquant ne reste. Deux corrections non bloquantes restent à faire dans `package-hybrid.sh`, sans nouvelle revue. L'accord porte sur le code : la V2.2 déployée sur winpitoune ne contient pas encore ces corrections.

## Points v1

- **B1 · Mise à jour amont : clos.** `Settings.tsx:1565-1570` affiche l'instruction SideDeck ; l'import et l'état `updatesOpen` ont disparu. Aucun module n'importe `UpdateNotification` (seule la déclaration subsiste, `UpdateNotification.tsx:137`) ; tous les appels à `window.api.updates` sont dans ce composant (`:153-380`) ; le build `out/renderer` de 13 h 23 ne contient ni `startDownload` ni `installUpdate`. Limite de v1 levée : le moteur ne peut pas se déclencher seul. `updateService.ts:170-221` n'émet que `update-available`, `startDownload` n'est appelé que par l'IPC `update:start-download` (`src/main/index.ts:821`) et `installUpdate` exige un téléchargement déjà fait (`updateService.ts:331-335`). Test : `Settings.test.tsx:22-51`, en français et en anglais.
- **Intégrité du paquet : clos, un contrôle inopérant (non bloquant).** Version figée `:92-93` (3.4.1, égale au verrou `package-lock.json:635` et au paquet installé) ; manifeste sha256 hors `out/renderer` `:104-112` ; statut empaqueté/dépaqueté et liste des entrées dépaquetées `:113-129` ; `out/main/index.js` et `out/preload/index.js` `:134-139` ; renderer non vide `:140-141` ; `._*` `:142-145`. Défaut : le contrôle « renderer dépaqueté » de `:130-133` lit `new-pack.txt`, dont `:113` a déjà retiré toutes les lignes `out/renderer`. Il ne peut jamais se déclencher (reproduit avec le pipeline exact sur `unpack : /out/renderer/assets/x.bin`). Aucun déclencheur connu : `out/renderer` ne contient que `index.html` et `assets/`.
- **Déploiement atomique : clos.** Refus si SideDeck tourne `:184-188`, copie en `.new` `:190`, `mv -f` `:200`, sha256 distant et local `:172-180`. Le modèle `pgrep` est vérifié contre les processus réels de winpitoune (runtime `./SideDeck-1.0.0-x86_64.AppImage`, PID 71836 ; enfants `/tmp/.mount_SideDe…/vr-cyberdeck`, PID 71829).
- **Fermeture après plantage : clos.** `AppLayout.tsx:86-97` retourne le désabonnement et `:93` exige un dialogue connecté et fermé (`AppLayout.test.tsx:19-48`). Journalisation : `ErrorBoundary.tsx:14-16` écrit sur la console du renderer, testé (`ErrorBoundary.test.tsx:23-27`). Non vérifié : l'arrivée dans `main.log`. Le renderer n'appelle pas `log.initialize()` (`main.tsx:4-7`) et le main ne transfère pas `console-message` (`src/main/index.ts:220-227`).
- **Options d'affichage : clos.** Déclencheur et panneau nommés (`GamesView.tsx:3190-3200`, `:3209-3213`), titres et curseurs traduits (`:3231-3250`), commutateur nommé `:3265`, pastilles `aria-label` et `aria-pressed` avec icône visible `:3293-3294`, sélecteur natif nommé `:3310`, cibles 24 × 24 puis 44 × 44 (`shell.css:894-915`). Captures consultées : `recette-revue-glm/options-tableau-1280-fr.png` et `-360-en.png`, libellés français en sombre et anglais en clair, popover dans la fenêtre à 360 px.
- **HTML non assaini : clos.** `UpdateNotification.tsx:233` assainit le Markdown et le texte de repli (`package.json:43`, verrou 3.5.2) ; c'est le seul `dangerouslySetInnerHTML` du renderer (`:358`). Le composant n'est plus monté : le correctif n'a aucun effet en exploitation.
- **Doc de livraison : clos.** `livraison-v1.md:71` consigne l'empaquetage et le déploiement de la V2.2 à 12 h 15 ; `ETAT.md` est cohérent.

## À corriger sans nouvelle revue

1. `package-hybrid.sh:130-133` : contrôler sur une liste non filtrée (garder la sortie du `sed` dans un second fichier avant le `grep -vE`), ou retirer le contrôle et la mention « refuse un renderer … dépaqueté » du rapport de correctifs.
2. `package-hybrid.sh:200-205` : le sha256 est vérifié après le `mv`, donc une copie abîmée serait déjà en place quand l'échec est annoncé. Vérifier `$NEW` avant le `mv`.

## Risques résiduels acceptés

- SideDeck en cours : le script s'arrête avant tout envoi vers `sidedeck/`, l'AppImage reste dans `out/` ; il faut fermer SideDeck et relancer tout l'empaquetage. Si `pgrep` manquait, le garde-fou passerait sans bruit ; le renommage laisse alors l'instance en cours sur son ancien inode (déduit, non exécuté).
- L'intégrité est relative à l'AppImage source de `~/Applications/` sur winpitoune, pas à une empreinte constante de la v2.2.0.
- `window.api.updates` reste exposé par le preload officiel : le téléchargement reste appelable depuis DevTools ou CDP, pas depuis l'interface. Hors delta : l'instance V2.2 en cours a un port de débogage ouvert (`--remote-debugging-port=9223`, boucle locale).
- Bordure des pastilles non sélectionnées : 1,49:1 en clair et 1,73:1 en sombre contre la surface, sous les 3:1 de WCAG 1.4.11 (calculé depuis `tokens.css:6` et `:44`, non mesuré dans un navigateur). L'icône de sélection est à 11,3:1 et 8,3:1.

## Contrôles réussis

- `src/main`, `src/preload`, `src/shared` : aucun diff sur `7f02f7d..f0b9593` ni sur `6abb6ea..f0b9593`. 136 membres `window.api` et `window.electron` à la base et à la tête ; seul écart, l'appel sur deux lignes de `Settings.tsx:630-632`, antérieur au delta.
- Vitest relancé sur le Mac sous `nice -n 19` : 22 fichiers, 111 tests réussis en 2,14 s, arbre Git propre avant et après. `bin/ou-lancer` a rendu « minis » (Mac en swap) dans la même commande : ces 2 s ont tourné sur le Mac malgré ce verdict.
- `out/SideDeck-1.0.0-x86_64.AppImage` : sha256 `21a0cef0ec63bd94a37b1b8db93faa2262bf8b25b7aa295d639466583e2af583`, identique à l'essai annoncé ; `out/` est ignoré par Git (`.gitignore:3`).
- winpitoune, en lecture seule : `sidedeck/SideDeck-1.0.0-x86_64.AppImage` de 12 h 15 (V2.2), pas de `.new` oublié, AppImage officielle intacte (08 h 24), `pgrep` en `/usr/bin`.
- Aucun secret dans les lignes ajoutées (balayage par motif), aucun fichier hors périmètre parmi les 19 fichiers du delta.

## Non couvert

- Typecheck, lint, build et empaquetage non relancés ; pas de navigateur rouvert ; durée non chronométrée.
- Redéploiement non fait : il exige de fermer SideDeck et revient au parent. Jusque-là, la V2.2 sur winpitoune garde le bouton de mise à jour amont.

FIN
