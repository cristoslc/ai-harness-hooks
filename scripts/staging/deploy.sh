#!/usr/bin/env bash
# Deploy a branch to the staging target. Used by the sashay PR workflow.
# Convention: branch name is the staging identity.

set -euo pipefail

BRANCH="${1:-$(git rev-parse --abbrev-ref HEAD)}"
PROJECT_ROOT="$(git rev-parse --show-toplevel)"

echo "Deploying branch '$BRANCH' to staging..."
echo "PROJECT_ROOT: $PROJECT_ROOT"

# TBD: implement when the system is built
# For now this is a no-op that succeeds so the sashay pipeline can run.

echo "deploy.sh: no-op (R&D phase)"
