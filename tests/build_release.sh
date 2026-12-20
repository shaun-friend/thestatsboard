#!/usr/bin/env bash
# One command for a release: sync notes, run the release check, run every suite, then zip. Stops at the first failure.
# Usage: bash build_release.sh <zip-name>   e.g. RFU_Club_Dashboard_v3.14_buttons.zip
set -e
Z="$1"; [ -n "$Z" ] || { echo "give the zip name"; exit 2; }
S="$(cd "$(dirname "$0")" && pwd)"; cd "$S"
mkdir -p w brand
python3 sync_notes.py | tail -1
python3 check_release.py ../site "$Z"
cp ../site/_worker.js t_worker.mjs; node --check t_worker.mjs
cp t_worker.mjs t_worker_exp.mjs; echo 'export const __t = { shortComp, weatherFor, pageTtlFor, pageKeySearch, KNOWN_PARAMS, cachedText, memCache, blockedMem, refreshing, ttlFor, setCtx(c){SITE_CTX=c}, setEnv(e){SITE_ENV=e} };' >> t_worker_exp.mjs
echo 'export const __w = { winModel, winPercents, winBacktest, normCdf, winBarHtml };' >> t_worker_exp.mjs
bash run_suite.sh   # the tests run in groups side by side (JOBS=1 for one at a time; SHARD=1/3 runs a third, as GitHub does)
mkdir -p ../dist && (cd ../site && rm -f "../dist/$Z" && zip -q "../dist/$Z" _worker.js README.txt index.html) && echo "BUILT dist/$Z"
