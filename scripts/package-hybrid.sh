#!/usr/bin/env bash
# Package hybride SideDeck : injecte le renderer compilé (out/renderer) dans
# l'AppImage officielle VR CyberDeck v2.2.0 sans toucher au moteur (out/main,
# out/preload) ni à ses ressources non empaquetées.
#
# Prérequis :
#   - machine locale (macOS/Linux) avec node, npx et ssh BatchMode vers
#     winpitoune (le paquet @electron/asar est pris par npx si absent) ;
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

# 2) Extraction, remplacement du seul out/renderer, réempaquetage asar.
log "Injection du renderer dans app.asar"
cd "$TMP_LOCAL"
ASAR=(npx --yes @electron/asar)
"${ASAR[@]}" extract official-app.asar appdir
rm -rf appdir/out/renderer
cp -R "$RENDERER_DIR" appdir/out/renderer
rm -f new-app.asar
"${ASAR[@]}" pack appdir new-app.asar --unpack-dir resources

# 3) Remplacement dans le squashfs-root et reconstruction de l'AppImage
#    (même runtime officiel, même offset, squashfs gzip 128K comme l'original).
log "Réempaquetage de l'AppImage (squashfs gzip, runtime officiel intact)"
scp -q "$TMP_LOCAL/new-app.asar" "$REMOTE:$WORKDIR/new-app.asar"
tar --no-xattrs -C "$TMP_LOCAL" -cf - new-app.asar.unpacked 2>/dev/null | "${SSH[@]}" "tar -C '$WORKDIR' -xf -"
"${SSH[@]}" bash -s -- "$WORKDIR" "$OUT_NAME" <<'REMOTE_REPACK'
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

mkdir -p "$REPO_ROOT/out"
scp -q "$REMOTE:$WORKDIR/$OUT_NAME" "$REPO_ROOT/out/$OUT_NAME"
log "Copie locale : $REPO_ROOT/out/$OUT_NAME"

if [[ "$DEPLOY" == 1 ]]; then
  log "Déploiement dans $REMOTE:$REMOTE_APP_DIR/sidedeck/ (INI + data isolés)"
  "${SSH[@]}" "mkdir -p '$REMOTE_APP_DIR/sidedeck/data'"
  scp -q "$REPO_ROOT/out/$OUT_NAME" "$REMOTE:$REMOTE_APP_DIR/sidedeck/$OUT_NAME"
  "${SSH[@]}" bash -s -- "$REMOTE_APP_DIR" <<'REMOTE_DEPLOY'
set -euo pipefail
APP_DIR="$1"
DEST="$APP_DIR/sidedeck"
chmod 0755 "$DEST"/*.AppImage
if [ ! -f "$DEST/VRCyberDeck.ini" ]; then
  printf '; SideDeck portable config (donnees isolees de VR CyberDeck).\n[paths]\ndata=%s/data\n' "$DEST" > "$DEST/VRCyberDeck.ini"
fi
ls -l "$DEST"
sha256sum "$DEST"/*.AppImage
REMOTE_DEPLOY
fi

log "Terminé."
