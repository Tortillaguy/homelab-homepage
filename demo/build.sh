#!/usr/bin/env bash
# Render the theme with demo data and save a static copy to docs/ (GitHub Pages).
# Needs Docker and Node with playwright-core + a Chromium (CHROMIUM=/path).
# Optional demo/containers.map ("name-in-services.yaml real-container-name" per line)
# points the status dots at containers that exist on your machine.
set -euo pipefail
cd "$(dirname "$0")"
rm -rf build && mkdir -p build && cp -r ../config build/config
S=build/config/services.yaml
sed -i -e 's#http://weight:8770/latest.json#http://mock:8080/latest.json#' \
       -e 's#http://vpn-status:8080/#http://mock:8080/#' \
       -e 's#{{HOMEPAGE_VAR_DESKTOP_IP}}:8188#{{HOMEPAGE_VAR_DESKTOP_IP}}#' "$S"
if [[ -f containers.map ]]; then
  while read -r from to; do [[ -n "$from" ]] && sed -i "s#container: $from\$#container: $to#" "$S"; done < containers.map
fi
docker compose -p homepage-demo up -d
trap 'docker compose -p homepage-demo down' EXIT
for i in $(seq 60); do curl -sf -m 5 http://127.0.0.1:3019/ >/dev/null && break; sleep 1; done
node capture.cjs http://127.0.0.1:3019/ ../docs
# fonts Homepage's CSS points at, and the PWA icons
mkdir -p ../docs/assets/static
docker compose -p homepage-demo cp homepage:/app/.next/static/media ../docs/assets/static/
cp -r ../images ../docs/
