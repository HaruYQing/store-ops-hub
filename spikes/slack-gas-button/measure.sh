#!/usr/bin/env bash
# Measure GAS Web App response time with a fake Slack-like POST.
# Usage: ./measure.sh <WEB_APP_EXEC_URL> [count]
#   cold test: leave the web app idle >= 15 min, then run with count=1 (repeat 5 times on different occasions)
#   warm test: run with count=10
set -euo pipefail

URL="${1:?usage: measure.sh <exec_url> [count]}"
COUNT="${2:-1}"
PAYLOAD='{"type":"block_actions","actions":[{"action_id":"curl_ping"}]}'

echo "--- first hop only (no redirect follow): status code that Slack would see ---"
curl -s -o /dev/null -w "status=%{http_code} redirect=%{redirect_url} time_total=%{time_total}s\n" \
  --data-urlencode "payload=${PAYLOAD}" "$URL"

echo "--- with redirect follow (-L), ${COUNT} run(s) ---"
for i in $(seq 1 "$COUNT"); do
  curl -s -o /dev/null -L \
    -w "run=${i} status=%{http_code} hops=%{num_redirects} first_hop_done~%{time_redirect}s total=%{time_total}s\n" \
    --data-urlencode "payload=${PAYLOAD}" "$URL"
done
