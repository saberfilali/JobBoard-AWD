#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
# Git checkout may use umask 077 in the Ubuntu playground.
# Only these public seed files must be readable by the container users.
chmod 644 awd-monolith/database/candidat.sql awd-monolith/database/job.sql keycloak/realm-export.json
umask 077
if [[ ! -f .env.killercoda ]]; then
  for key in GATEWAY_CLIENT_SECRET KC_ADMIN_PASSWORD JOB_DB_PASSWORD CANDIDAT_DB_PASSWORD RABBITMQ_PASSWORD; do
    printf '%s=%s\n' "$key" "$(openssl rand -hex 24)"
  done > .env.killercoda
fi
files=(-f compose.cloud.yml)
if (( $(awk '/^MemTotal:/ {print $2}' /proc/meminfo) < 2600000 )); then
  files+=(-f compose.small.yml)
fi
dc() { docker compose --env-file .env.killercoda -p jobboardlab "${files[@]}" "$@"; }
if [[ ${1:-} == stop ]]; then dc down; exit; fi
dc config --quiet
dc pull
docker pull node:22-alpine
dc up -d --no-build --wait --wait-timeout 720
dc ps
for domain in candidat job; do
  dc exec -T "mysql-$domain" sh -c 'MYSQL_PWD="$MYSQL_PASSWORD" mysql -u"$MYSQL_USER" "$MYSQL_DATABASE" -e "SHOW TABLES"'
done
for i in $(seq 1 50); do
  if curl -fsS http://127.0.0.1:9999/docs/job >/dev/null && curl -fsS http://127.0.0.1:9999/docs/candidat >/dev/null; then break; fi
  sleep 4
done
for path in 18761/eureka/apps 28081/actuator/health 28082/actuator/health 28083/health 8093/health 8084/health 9999/docs/job 9999/docs/candidat 8089/realms/JobBoardKeycloack/.well-known/openid-configuration; do
  curl -fsS -o /dev/null -w "$path  %{http_code}\n" "http://127.0.0.1:$path"
done
# Run the same smoke suite without installing Node on the host.
docker run --rm --network host --env-file .env.killercoda -v "$PWD/verify.mjs:/verify.mjs:ro" node:22-alpine node /verify.mjs
echo "JobBoard OK"
