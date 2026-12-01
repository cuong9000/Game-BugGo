#!/usr/bin/env bash
# Cài dependency cho tool của skill vào scripts/node_modules (chạy một lần).
set -euo pipefail
cd "$(dirname "$0")"
npm install --no-audit --no-fund
npx playwright install chromium
echo "OK. Dùng: node $(pwd)/check-ui.mjs <url|file.html> --type=..."
echo "         bash $(pwd)/lint-css.sh \"src/**/*.css\""
