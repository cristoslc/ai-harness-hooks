#!/usr/bin/env bash
# Run end-to-end tests against the staging target. Used by the sashay PR workflow.

set -euo pipefail

BRANCH="${1:-$(git rev-parse --abbrev-ref HEAD)}"

echo "Running E2E for branch '$BRANCH' against staging..."
echo "e2e.sh: no-op (R&D phase)"
