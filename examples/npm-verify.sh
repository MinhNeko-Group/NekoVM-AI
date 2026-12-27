#!/usr/bin/env bash
set -euo pipefail

[[ -f package.json ]] || { echo "Run this script from the web project root (package.json not found)." >&2; exit 2; }
command -v node >/dev/null 2>&1 || { echo "Node.js is not installed." >&2; exit 127; }
command -v npm >/dev/null 2>&1 || { echo "npm is not installed." >&2; exit 127; }

printf 'Node: '; node --version
printf 'npm:  '; npm --version
printf '\nAvailable package scripts:\n'
npm run

if [[ "${INSTALL_DEPS:-0}" == "1" ]]; then
  [[ -f package-lock.json ]] || { echo "INSTALL_DEPS=1 requires package-lock.json; inspect the project's package manager first." >&2; exit 3; }
  echo "Installing locked npm dependencies with npm ci..."
  npm ci
fi

has_script() {
  node -e 'const p=require("./package.json"); process.exit(p.scripts?.[process.argv[1]] ? 0 : 1)' "$1"
}

for script in check typecheck test build; do
  if has_script "$script"; then
    printf '\n== npm run %s ==\n' "$script"
    npm run "$script"
  else
    echo "Skipping absent script: npm run $script"
  fi
done

printf '\nVerification script finished. Start the dev server separately with its documented command, e.g. npm run dev.\n'
