#!/bin/sh
# Resumable whole-tier run: one shard at a time; a shard whose .done exists is skipped (survives a machine restart).
# usage: run-shards.sh <repo-dir> <build.html> <outdir>
cd "$1" || exit 1
export PLAYWRIGHT_PATH=/opt/node-tools/node_modules/playwright
for k in 0 1 2 3 4 5 6 7; do  # shards count from 0 (CI: check (0) to (7))
  [ -f "$3/s$k.done" ] && continue
  node tests/run.mjs "$2" --tier=quick --shard=$k/8 --workers=4 > "$3/s$k.raw" 2>&1 && : ; touch "$3/s$k.done"
done
[ -f "$3/long.done" ] || { node tests/run.mjs "$2" --only=bondNoHandout,sk2Migrate --workers=2 > "$3/long.raw" 2>&1; touch "$3/long.done"; }
touch "$3/all.done"
