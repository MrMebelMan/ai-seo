#!/usr/bin/env bash
# Runs on Hades from the deployed copy; idempotent.
set -euo pipefail

APP=/datapool/llmscan/ai-seo
NODE_MAJOR=26
PG_IMAGE=postgres:18
GRAFANA_IMAGE=grafana/grafana:13.2
PG_PORT=5434
GRAFANA_BIND=10.250.250.137:3000
SOURCE_CSV=/mnt/data/theyrule/exports/input-5-12-2026-companies-geneva-canton_unique.csv

step() { printf '\n== %s\n' "$*"; }
cd "$APP"

step "Node $NODE_MAJOR (nvm, default alias unchanged)"
# shellcheck source=/dev/null
source "$HOME/.nvm/nvm.sh"
nvm ls "$NODE_MAJOR" >/dev/null 2>&1 || nvm install "$NODE_MAJOR" --no-progress
NODE_BIN=$(dirname "$(nvm which "$NODE_MAJOR")")
export PATH="$NODE_BIN:$PATH"
node --version

step "Secrets ($APP/.env, created once)"
if [ ! -f .env ]; then
  (
    umask 077
    {
      echo "POSTGRES_PASSWORD=$(openssl rand -hex 24)"
      echo "GRAFANA_DB_PASSWORD=$(openssl rand -hex 24)"
      echo "GRAFANA_ADMIN_PASSWORD=$(openssl rand -hex 16)"
      echo "ZEFIX_PASSWORD=$(openssl rand -hex 24)"
    } >.env
  )
  echo "created"
fi
set -a
# shellcheck source=/dev/null
source .env
set +a
DATABASE_URL="postgres://ai_seo:${POSTGRES_PASSWORD}@127.0.0.1:${PG_PORT}/ai_seo"
ZEFIX_URL="postgres://ai_seo_reader:${ZEFIX_PASSWORD}@127.0.0.1:5433/zefix"

step "Docker network and Postgres ($PG_IMAGE, 127.0.0.1:$PG_PORT)"
docker network inspect ai-seo >/dev/null 2>&1 || docker network create ai-seo
mkdir -p pgdata backups data/incoming grafana-data
# The postgres image enters the mount point as the postgres user.
chmod 0755 pgdata
if ! docker container inspect ai-seo-pg >/dev/null 2>&1; then
  docker run -d --name ai-seo-pg --network ai-seo --restart unless-stopped \
    -e POSTGRES_USER=ai_seo -e POSTGRES_DB=ai_seo -e POSTGRES_PASSWORD="$POSTGRES_PASSWORD" \
    -v "$APP/pgdata:/var/lib/postgresql" -p "127.0.0.1:${PG_PORT}:5432" "$PG_IMAGE"
fi
for i in $(seq 1 60); do
  docker exec ai-seo-pg pg_isready -U ai_seo -d ai_seo -q 2>/dev/null && break
  if [ "$i" = 60 ]; then
    docker logs --tail 20 ai-seo-pg
    exit 1
  fi
  sleep 2
done

step "Build"
npm ci --no-audit --no-fund
npm run build

step "Migrations"
DATABASE_URL="$DATABASE_URL" node dist/cli.js migrate

step "Grafana read-only role"
docker exec -i ai-seo-pg psql -U ai_seo -d ai_seo -v ON_ERROR_STOP=1 -v pw="$GRAFANA_DB_PASSWORD" <<'SQL'
select format('create role grafana_reader login password %L', :'pw')
  where not exists (select from pg_roles where rolname = 'grafana_reader') \gexec
select format('alter role grafana_reader password %L', :'pw') \gexec
grant connect on database ai_seo to grafana_reader;
grant usage on schema public to grafana_reader;
grant select on all tables in schema public to grafana_reader;
alter default privileges in schema public grant select on tables to grafana_reader;
SQL

step "Zefix read-only role (zefix-pg)"
docker exec -i zefix-pg psql -U postgres -d zefix -v ON_ERROR_STOP=1 -v pw="$ZEFIX_PASSWORD" <<'SQL'
select format('create role ai_seo_reader login password %L', :'pw')
  where not exists (select from pg_roles where rolname = 'ai_seo_reader') \gexec
select format('alter role ai_seo_reader password %L', :'pw') \gexec
grant connect on database zefix to ai_seo_reader;
grant usage on schema public to ai_seo_reader;
grant select on public.companies to ai_seo_reader;
SQL

step "Grafana ($GRAFANA_IMAGE, http://$GRAFANA_BIND)"
chown 472:0 grafana-data
if ! docker container inspect ai-seo-grafana >/dev/null 2>&1; then
  docker run -d --name ai-seo-grafana --network ai-seo --restart unless-stopped \
    -e GF_SECURITY_ADMIN_PASSWORD="$GRAFANA_ADMIN_PASSWORD" -e GRAFANA_DB_PASSWORD="$GRAFANA_DB_PASSWORD" \
    -e GF_ANALYTICS_REPORTING_ENABLED=false -e GF_ANALYTICS_CHECK_FOR_UPDATES=false \
    -v "$APP/grafana-data:/var/lib/grafana" \
    -v "$APP/grafana/provisioning:/etc/grafana/provisioning:ro" \
    -v "$APP/grafana/dashboards:/var/lib/grafana/dashboards:ro" \
    -p "$GRAFANA_BIND:3000" "$GRAFANA_IMAGE"
else
  docker restart ai-seo-grafana >/dev/null
fi

step "Command wrapper ($APP/bin/ai-seo)"
mkdir -p bin
cat >bin/ai-seo <<EOF
#!/usr/bin/env bash
set -euo pipefail
set -a; source "$APP/.env"; set +a
export DATABASE_URL="$DATABASE_URL" ZEFIX_URL="$ZEFIX_URL" AI_SEO_DATA_DIR="$APP/data"
exec "$NODE_BIN/node" "$APP/dist/cli.js" "\$@"
EOF
chmod 700 bin/ai-seo

step "/datapool/llmscan/.gitignore (only if missing)"
[ -f /datapool/llmscan/.gitignore ] || cp deploy/llmscan.gitignore /datapool/llmscan/.gitignore

step "Source CSV (pushed from Beast by scripts/deploy.sh)"
sha256sum "data/incoming/$(basename "$SOURCE_CSV")"

step "Smoke check"
bin/ai-seo status
for _ in $(seq 1 30); do curl -fsS "http://$GRAFANA_BIND/api/health" >/dev/null 2>&1 && break; sleep 2; done
curl -fsS "http://$GRAFANA_BIND/api/health"
echo
echo "Model tunnel: $(curl -fsS --max-time 5 http://127.0.0.1:18081/health || echo 'not up yet')"
