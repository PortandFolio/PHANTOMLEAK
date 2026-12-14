#!/bin/sh
# Rebuild worker/index.js: base/v2_index.js -> v3 lures -> v5 observatory -> v6 aliases -> v7 bulk dumps -> v8 extra lures
set -e
cd "$(dirname "$0")/.."
node tools/patch_v3.mjs
node tools/patch_v5.mjs
node tools/patch_v6.mjs
node tools/patch_v7.mjs
node tools/patch_v8.mjs
node --check worker/index.js
echo build ok
