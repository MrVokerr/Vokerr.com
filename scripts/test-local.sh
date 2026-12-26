#!/usr/bin/env bash
# Every check for this site, on this machine. Replaces the GitHub Actions run.
set -euo pipefail
cd "$(dirname "$0")/.."

if ! command -v gitleaks >/dev/null 2>&1; then
  echo "FAIL gitleaks is not installed, so the secret scan can't run." >&2
  echo "Install it, open a new terminal and try again:" >&2
  echo "  Windows: winget install --id Gitleaks.Gitleaks    Mac: brew install gitleaks" >&2
  exit 1
fi
gitleaks detect --redact --no-banner --exit-code 1
[ -d node_modules ] || npm ci
npm audit --audit-level=high
npm run lint
npm run build
npm run check:public
echo "All local checks passed"
