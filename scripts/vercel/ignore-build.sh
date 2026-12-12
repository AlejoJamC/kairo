#!/usr/bin/env bash
# Vercel "Ignored Build Step": exit 0 skips the build, exit 1 builds.
#
# A project that only publishes its production branch sets
# VERCEL_PRODUCTION_ONLY=true in its Preview environment; every non-production
# build of that project is then skipped. Without the variable, the build is
# skipped only when turbo-ignore finds no change in the app or its dependencies.

if [ "${VERCEL_PRODUCTION_ONLY:-false}" = "true" ] && [ "${VERCEL_ENV:-}" != "production" ]; then
  echo "Skipping build: this project only builds production deployments."
  exit 0
fi

exec npx turbo-ignore --fallback=HEAD^1
