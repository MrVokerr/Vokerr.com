#!/usr/bin/env bash
# Every check for this site, on this machine. Replaces the GitHub Actions run.
set -euo pipefail
cd "$(dirname "$0")/.."

if command -v gitleaks >/dev/null 2>&1; then
  gitleaks detect --redact --no-banner --exit-code 1
else
  echo "SKIPPED secret scan: gitleaks is not installed"
fi
[ -d node_modules ] || npm ci
npm audit --omit=dev --audit-level=high
npm run build
npm run check:public
echo "All local checks passed"
