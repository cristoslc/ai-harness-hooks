#!/usr/bin/env bash
# Tear down a staging deployment. Used by the sashay PR workflow to clean up after a branch.

set -euo pipefail

BRANCH="${1:-$(git rev-parse --abbrev-ref HEAD)}"

echo "Tearing down staging for branch '$BRANCH'..."
echo "teardown.sh: no-op (R&D phase)"
