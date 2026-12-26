#!/usr/bin/env bash
# Package hybride SideDeck : injecte le renderer compilé (out/renderer) dans
# l'AppImage officielle VR CyberDeck v2.2.0 sans toucher au moteur (out/main,
# out/preload) ni à ses ressources non empaquetées.
#
# Prérequis :
#   - machine locale (macOS/Linux) avec node, npx et ssh BatchMode vers
#     winpitoune (le paquet @electron/asar est pris par npx si absent, version figée) ;
#   - distant (winpitoune) : AppImage officielle dans ~/Applications/,
#     mksquashfs/unsquashfs (squashfs-tools), AppImage officielle extractible.
#
# Usage :
#   scripts/package-hybrid.sh                   # construit, copie dans out/ et déploie dans ~/Applications/sidedeck
#   scripts/package-hybrid.sh --no-deploy       # construit et copie dans out/ seulement
#   scripts/package-hybrid.sh --build-renderer  # lance aussi vite build avant le packaging
#
# Ne touche jamais à VR CyberDeck en cours ni à ~/Applications/data.

set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
RENDERER_DIR="${RENDERER_DIR:-$REPO_ROOT/out/renderer}"
REMOTE="${REMOTE:-winpitoune}"
SOURCE_APPIMAGE="${SOURCE_APPIMAGE:-VR-CyberDeck-2.2.0-x86_64.AppImage}"
OUT_NAME="${OUT_NAME:-SideDeck-1.0.0-x86_64.AppImage}"
REMOTE_APP_DIR="${REMOTE_APP_DIR:-/home/eric/Applications}"
DEPLOY=1
BUILD_RENDERER=0

for arg in "$@"; do
  case "$arg" in
    --no-deploy) DEPLOY=0 ;;
    --build-renderer) BUILD_RENDERER=1 ;;
    *) echo "Option inconnue : $arg" >&2; exit 2 ;;
  esac
done

log() { printf '[package-hybrid] %s\n' "$*"; }
SSH=(ssh -o BatchMode=yes "$REMOTE")

hash_file() {
  if command -v sha256sum >/dev/null 2>&1; then
    sha256sum "$1" | awk '{print $1}'
  else
    shasum -a 256 "$1" | awk '{print $1}'
  fi
}
manifest() {
  local dir="$1" out="$2"
  (cd "$dir" && find . -type f -print | LC_ALL=C sort | while IFS= read -r f; do
    printf '%s  %s\n' "$(hash_file "$f")" "${f#./}"
  done) > "$out"
}

if [[ "$BUILD_RENDERER" == 1 ]]; then
  log "Build du renderer (vite build --config vite.renderer.config.ts)"
  (cd "$REPO_ROOT" && ./node_modules/.bin/vite build --config vite.renderer.config.ts)
fi

[[ -f "$RENDERER_DIR/index.html" ]] || { echo "Renderer absent : $RENDERER_DIR/index.html (lancer --build-renderer)" >&2; exit 1; }

TMP_LOCAL="$(mktemp -d "${TMPDIR:-/tmp}/sidedeck-hybrid.XXXXXX")"
WORKDIR="$("${SSH[@]}" 'mktemp -d /tmp/sidedeck-pkg.XXXXXX')"
cleanup() {
  rm -rf "$TMP_LOCAL"
  "${SSH[@]}" "rm -rf '$WORKDIR'" >/dev/null 2>&1 || true
}
trap cleanup EXIT
log "Distant : $REMOTE:$WORKDIR"

# 1) Extraction de l'AppImage officielle et récupération de son app.asar (+unpacked).
log "Extraction de l'AppImage officielle $SOURCE_APPIMAGE"
"${SSH[@]}" bash -s -- "$WORKDIR" "$REMOTE_APP_DIR/$SOURCE_APPIMAGE" <<'REMOTE_EXTRACT'
set -euo pipefail
WORKDIR="$1"; SRC="$2"
cp "$SRC" "$WORKDIR/source.AppImage"
chmod +x "$WORKDIR/source.AppImage"
cd "$WORKDIR"
./source.AppImage --appimage-offset > offset.txt
./source.AppImage --appimage-extract >/dev/null
test -f squashfs-root/resources/app.asar
test -d squashfs-root/resources/app.asar.unpacked
REMOTE_EXTRACT
scp -q "$REMOTE:$WORKDIR/offset.txt" "$TMP_LOCAL/offset.txt"
scp -q "$REMOTE:$WORKDIR/squashfs-root/resources/app.asar" "$TMP_LOCAL/official-app.asar"
scp -q -r "$REMOTE:$WORKDIR/squashfs-root/resources/app.asar.unpacked" "$TMP_LOCAL/official-app.asar.unpacked"

# 2) Extraction, remplacement du seul out/renderer, réempaquetage asar,
#    puis contrôles d'intégrité contre l'asar officiel.
log "Injection du renderer dans app.asar"
cd "$TMP_LOCAL"
ASAR_VERSION="$(node -e "console.log(require('$REPO_ROOT/node_modules/@electron/asar/package.json').version)" 2>/dev/null || echo 3.4.1)"
ASAR=(npx --yes "@electron/asar@$ASAR_VERSION")
log "Version @electron/asar figée : $ASAR_VERSION"
"${ASAR[@]}" extract official-app.asar appdir
manifest appdir official.manifest
"${ASAR[@]}" list --is-pack official-app.asar | sed -n -E 's/^(pack|unpack) *: \/(.*)$/\1 \2/p' | grep -vE '^[a-z]+ out/renderer(/|$)' | LC_ALL=C sort > official-pack.txt
rm -rf appdir/out/renderer
cp -R "$RENDERER_DIR" appdir/out/renderer
rm -f new-app.asar
rm -rf new-app.asar.unpacked verifydir
"${ASAR[@]}" pack appdir new-app.asar --unpack-dir resources

"${ASAR[@]}" extract new-app.asar verifydir
manifest verifydir new.manifest
grep -vE ' out/renderer/' official.manifest > official-outside.txt
grep -vE ' out/renderer/' new.manifest > new-outside.txt
if ! diff -u official-outside.txt new-outside.txt > outside.diff; then
  echo "Intégrité rompue : fichiers hors out/renderer différents de l'asar officiel" >&2
  head -40 outside.diff >&2
  exit 1
fi
"${ASAR[@]}" list --is-pack new-app.asar | sed -n -E 's/^(pack|unpack) *: \/(.*)$/\1 \2/p' > new-pack-all.txt
grep -vE '^[a-z]+ out/renderer(/|$)' new-pack-all.txt | LC_ALL=C sort > new-pack.txt
# Les entrées de dossier peuvent être marquées pack (asar officiel) ou unpack (asar repacké) :
# la comparaison porte sur les fichiers hors out/renderer, dont le statut pack/unpack doit être identique.
( awk '{print $2}' official-outside.txt; awk '{print $2}' new-outside.txt ) | LC_ALL=C sort -u > outside-files.txt
awk 'NR==FNR{f[$0]=1;next} ($2 in f)' outside-files.txt official-pack.txt > official-pack-files.txt
awk 'NR==FNR{f[$0]=1;next} ($2 in f)' outside-files.txt new-pack.txt > new-pack-files.txt
if ! diff -u official-pack-files.txt new-pack-files.txt > pack.diff; then
  echo "Intégrité rompue : statut empaqueté/dépaqueté différent hors out/renderer" >&2
  head -40 pack.diff >&2
  exit 1
fi
OFFICIAL_UNPACK="$(awk '$1=="unpack"{print $2}' official-pack-files.txt | LC_ALL=C sort)"
NEW_UNPACK="$(awk '$1=="unpack"{print $2}' new-pack-files.txt | LC_ALL=C sort)"
if [[ "$OFFICIAL_UNPACK" != "$NEW_UNPACK" ]]; then
  echo "Intégrité rompue : liste des fichiers dépaquetés différente" >&2
  exit 1
fi
if awk '$1=="unpack"{print $2}' new-pack-all.txt | grep -q '^out/renderer'; then
  echo "Intégrité rompue : un fichier du renderer est dépaqueté" >&2
  exit 1
fi
MAIN_OFF="$(awk '$2=="out/main/index.js"{print $1}' official.manifest)"
MAIN_NEW="$(awk '$2=="out/main/index.js"{print $1}' new.manifest)"
PRELOAD_OFF="$(awk '$2=="out/preload/index.js"{print $1}' official.manifest)"
PRELOAD_NEW="$(awk '$2=="out/preload/index.js"{print $1}' new.manifest)"
[[ -n "$MAIN_OFF" && "$MAIN_OFF" == "$MAIN_NEW" ]] || { echo "out/main/index.js modifié ou absent" >&2; exit 1; }
[[ -n "$PRELOAD_OFF" && "$PRELOAD_OFF" == "$PRELOAD_NEW" ]] || { echo "out/preload/index.js modifié ou absent" >&2; exit 1; }
RENDERER_COUNT="$(awk '$2 ~ /^out\/renderer\//' new.manifest | wc -l | tr -d ' ')"
[[ "$RENDERER_COUNT" -gt 0 ]] || { echo "Renderer vide dans l'asar neuf" >&2; exit 1; }
if find new-app.asar.unpacked -name '._*' | grep -q .; then
  echo "Fichiers AppleDouble ._* dans new-app.asar.unpacked" >&2
  exit 1
fi
log "Intégrité OK : $RENDERER_COUNT fichiers renderer remplacés ; out/main/index.js $MAIN_NEW ; out/preload/index.js $PRELOAD_NEW ; $(printf '%s\n' "$NEW_UNPACK" | grep -c .) entrées dépaquetées inchangées"

# 3) Remplacement dans le squashfs-root et reconstruction de l'AppImage
#    (même runtime officiel, même offset, squashfs gzip 128K comme l'original).
log "Réempaquetage de l'AppImage (squashfs gzip, runtime officiel intact)"
scp -q "$TMP_LOCAL/new-app.asar" "$REMOTE:$WORKDIR/new-app.asar"
scp -q -r "$TMP_LOCAL/new-app.asar.unpacked" "$REMOTE:$WORKDIR/"
REMOTE_RESULT="$("${SSH[@]}" bash -s -- "$WORKDIR" "$OUT_NAME" <<'REMOTE_REPACK'
set -euo pipefail
WORKDIR="$1"; OUT_NAME="$2"
cd "$WORKDIR"
cp new-app.asar squashfs-root/resources/app.asar
rm -rf squashfs-root/resources/app.asar.unpacked
cp -a new-app.asar.unpacked squashfs-root/resources/app.asar.unpacked
sed -i 's/^Name=VR CyberDeck$/Name=SideDeck/' squashfs-root/vr-cyberdeck.desktop || true
mksquashfs squashfs-root filesystem.squashfs -root-owned -noappend -comp gzip -b 131072 -no-fragments -no-xattrs -no-progress >/dev/null
OFFSET="$(cat offset.txt)"
head -c "$OFFSET" source.AppImage > "$OUT_NAME"
cat filesystem.squashfs >> "$OUT_NAME"
chmod +x "$OUT_NAME"
# Contrôle : l'AppImage reconstruite expose le même offset runtime.
test "$(./"$OUT_NAME" --appimage-offset)" = "$OFFSET"
sha256sum "$OUT_NAME"
ls -l "$OUT_NAME"
REMOTE_REPACK
)"
printf '%s\n' "$REMOTE_RESULT"
REMOTE_SHA="$(printf '%s\n' "$REMOTE_RESULT" | awk 'length($1)==64 && $2 ~ /AppImage$/ {print $1; exit}')"
[[ -n "$REMOTE_SHA" ]] || { echo "sha256 distant introuvable" >&2; exit 1; }

mkdir -p "$REPO_ROOT/out"
scp -q "$REMOTE:$WORKDIR/$OUT_NAME" "$REPO_ROOT/out/$OUT_NAME"
LOCAL_SHA="$(hash_file "$REPO_ROOT/out/$OUT_NAME")"
[[ "$LOCAL_SHA" == "$REMOTE_SHA" ]] || { echo "sha256 local ($LOCAL_SHA) différent du distant ($REMOTE_SHA)" >&2; exit 1; }
log "Copie locale : $REPO_ROOT/out/$OUT_NAME (sha256 $LOCAL_SHA confirmé)"

if [[ "$DEPLOY" == 1 ]]; then
  log "Déploiement atomique dans $REMOTE:$REMOTE_APP_DIR/sidedeck/ (INI + data isolés)"
  if "${SSH[@]}" "pgrep -af '[m]ount_SideDe|[S]ideDeck-1.0.0-x86_64.AppImage' | head -5 | grep -q ."; then
    echo "SideDeck tourne encore sur $REMOTE : le fermer avant de déployer." >&2
    "${SSH[@]}" "pgrep -af '[m]ount_SideDe|[S]ideDeck-1.0.0-x86_64.AppImage' | head -5" >&2
    exit 1
  fi
  "${SSH[@]}" "mkdir -p '$REMOTE_APP_DIR/sidedeck/data'"
  scp -q "$REPO_ROOT/out/$OUT_NAME" "$REMOTE:$REMOTE_APP_DIR/sidedeck/$OUT_NAME.new"
  "${SSH[@]}" bash -s -- "$REMOTE_APP_DIR" "$OUT_NAME" "$LOCAL_SHA" <<'REMOTE_DEPLOY'
set -euo pipefail
APP_DIR="$1"; NAME="$2"; EXPECT="$3"
DEST="$APP_DIR/sidedeck"
NEW="$DEST/$NAME.new"
chmod 0755 "$NEW"
if [ ! -f "$DEST/VRCyberDeck.ini" ]; then
  printf '; SideDeck portable config (donnees isolees de VR CyberDeck).\n[paths]\ndata=%s/data\n' "$DEST" > "$DEST/VRCyberDeck.ini"
fi
ACTUAL_NEW="$(sha256sum "$NEW" | awk '{print $1}')"
if [ "$ACTUAL_NEW" != "$EXPECT" ]; then
  echo "sha256 de la copie .new ($ACTUAL_NEW) différent de l'attendu ($EXPECT)" >&2
  exit 1
fi
mv -f "$NEW" "$DEST/$NAME"
ACTUAL="$(sha256sum "$DEST/$NAME" | awk '{print $1}')"
if [ "$ACTUAL" != "$EXPECT" ]; then
  echo "sha256 distant ($ACTUAL) différent de l'attendu ($EXPECT)" >&2
  exit 1
fi
ls -l "$DEST"
sha256sum "$DEST/$NAME"
REMOTE_DEPLOY
fi

log "Terminé."
