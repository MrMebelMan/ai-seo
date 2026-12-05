#!/usr/bin/env bash
# Ships this repo to Hades and installs the model tunnel on Beast. Usage: AI_SEO_SSH_KEY=<key> scripts/deploy.sh [--skip-check]
set -euo pipefail

BEAST=root@92.107.57.95
BEAST_PORT=2323
HADES=10.250.250.137
APP=/datapool/llmscan/ai-seo
SOURCE_CSV=/mnt/data/theyrule/exports/input-5-12-2026-companies-geneva-canton_unique.csv
UNIT=ai-seo-model-tunnel.service

KEY=${AI_SEO_SSH_KEY:?set AI_SEO_SSH_KEY to the SSH key that logs in to Beast}
ROOT=$(cd "$(dirname "$0")/.." && pwd)
BEAST_SSH=(ssh -i "$KEY" -o IdentitiesOnly=yes -p "$BEAST_PORT" "$BEAST")

step() { printf '\n== %s\n' "$*"; }
beast() { "${BEAST_SSH[@]}" "$@"; }
hades() { beast ssh "$HADES" "$@"; }

if [ "${1:-}" != "--skip-check" ]; then
  step "Local checks (npm run check)"
  (cd "$ROOT" && npm run check)
fi

step "Copy repo to Hades $APP (via Beast)"
hades mkdir -p "$APP"
rsync -rlptz --delete \
  --exclude=.git/ --exclude=node_modules/ --exclude=dist/ --exclude=coverage/ --exclude=test/ --exclude=reference/ \
  --exclude=.stryker-tmp/ --exclude=/data/ --exclude=/pgdata/ --exclude=/backups/ --exclude=/grafana-data/ \
  --exclude=/bin/ --exclude=/.env \
  -e "${BEAST_SSH[*]} ssh" "$ROOT/" "$HADES:$APP/"

step "Source CSV to Hades (only if missing)"
hades mkdir -p "$APP/data/incoming"
hades test -f "$APP/data/incoming/$(basename "$SOURCE_CSV")" ||
  beast scp -q "$SOURCE_CSV" "$HADES:$APP/data/incoming/"

step "Hades setup"
hades bash "$APP/deploy/hades-setup.sh"

step "Model tunnel on Beast ($UNIT)"
if ! beast cat "/etc/systemd/system/$UNIT" 2>/dev/null | cmp -s - "$ROOT/deploy/systemd/$UNIT"; then
  "${BEAST_SSH[@]}" "cat > /etc/systemd/system/$UNIT" <"$ROOT/deploy/systemd/$UNIT"
  beast systemctl daemon-reload
  beast systemctl enable "$UNIT"
  beast systemctl restart "$UNIT"
  echo "installed and restarted"
else
  beast systemctl is-active --quiet "$UNIT" || beast systemctl restart "$UNIT"
  echo "unchanged"
fi
sleep 3
echo "Hades -> model: $(hades curl -fsS --max-time 5 http://127.0.0.1:18081/health || echo 'not reachable')"
