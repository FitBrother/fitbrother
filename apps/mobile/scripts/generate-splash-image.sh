#!/bin/bash
# Renders the idle Brô (assets/brand/bro.svg) into the native splash PNG.
# Keep bro.svg in sync with components/domain/bro/Bro.tsx. Its viewBox is centered on the body, not on the
# accessories box, so the splash centers Brô. Google Chrome (CHROME overrides the path); run from apps/mobile/.
set -euo pipefail

CHROME="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
WIDTH=768
HEIGHT=753
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

printf '<html><body style="margin:0;background:transparent"><img src="file://%s/assets/brand/bro.svg" width="%s" height="%s"></body></html>' \
  "$PWD" "$WIDTH" "$HEIGHT" > "$TMP/page.html"

"$CHROME" --headless --disable-gpu --hide-scrollbars --default-background-color=00000000 \
  --window-size="$WIDTH,$HEIGHT" --screenshot="$PWD/assets/brand/bro-splash.png" "file://$TMP/page.html" >/dev/null 2>&1
