#!/bin/sh
# Rebuild worker/index.js: base/v2_index.js -> patch_v3 (lures, storefront, who/what) -> patch_v5 (observatory dashboard) -> patch_v6 (backup aliases)
set -e
cd "$(dirname "$0")/.."
node tools/patch_v3.mjs
node tools/patch_v5.mjs
node tools/patch_v6.mjs
node --check worker/index.js
echo build ok
