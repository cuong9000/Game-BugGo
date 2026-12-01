#!/usr/bin/env bash
# Chạy stylelint với config của skill, từ thư mục dự án hiện tại.
# Dùng: bash lint-css.sh "src/**/*.css" [tham số stylelint khác]
set -euo pipefail
DIR="$(cd "$(dirname "$0")" && pwd)"
if [ -x node_modules/.bin/stylelint ]; then BIN=node_modules/.bin/stylelint
elif [ -x "$DIR/node_modules/.bin/stylelint" ]; then BIN="$DIR/node_modules/.bin/stylelint"
else echo "Thiếu stylelint. Chạy một lần: bash $DIR/setup.sh" >&2; exit 2; fi
exec "$BIN" --config "$DIR/stylelint.config.mjs" "${@:-**/*.css}"
