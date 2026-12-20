#!/usr/bin/env bash
# Runs suite_body.sh in groups side by side.
#   bash run_suite.sh                 all groups, as many at once as there are CPU cores (JOBS=n to change; JOBS=1 is one at a time)
#   SHARD=2/3 bash run_suite.sh       only the groups that belong to shard 2 of 3 (GitHub runs three shards as separate jobs)
# Each group runs in its own copy of the tests folder, so tests that write files cannot disturb each other.
S="$(cd "$(dirname "$0")" && pwd)"; cd "$S"
R="$(cd .. && pwd)"; W="$R/.shards"; rm -rf "$W"; mkdir -p "$W"
JOBS="${JOBS:-$(nproc 2>/dev/null || echo 2)}"
# split the test list into group files
awk -v w="$W" 'BEGIN{g=1} /^#@@ group/{g++; next} /^#/ && !seen{next} {seen=1; print > (w "/body" g ".txt")}' suite_body.sh
N=$(ls "$W"/body*.txt | wc -l)
SI=1; SN=1; if [ -n "$SHARD" ]; then SI="${SHARD%/*}"; SN="${SHARD#*/}"; fi
MINE=""
for g in $(seq 1 "$N"); do
  if [ $(( (g - 1) % SN + 1 )) -eq "$SI" ]; then
    d="$W/g$g"; mkdir -p "$d"; cp -a "$S" "$d/tests"; ln -s "$R/site" "$d/site"
    { echo 'set -e'; echo "S=\"$d/tests\"; cd \"\$S\""; echo 'source ./suite_lib.sh'; [ -n "$TIMES" ] && echo "trap 'echo \"\$EPOCHREALTIME \$BASH_COMMAND\" >> \"$W/g$g.times\"' DEBUG; trap 'echo \"\$EPOCHREALTIME END\" >> \"$W/g$g.times\"' EXIT"; cat "$W/body$g.txt"; } > "$d/run.sh"
    MINE="$MINE $g"
  fi
done
echo "running groups:$MINE (up to $JOBS at once)"
START=$(date +%s)
printf '%s\n' $MINE | xargs -P "$JOBS" -I{} bash -c "bash '$W/g{}/run.sh' > '$W/g{}.log' 2>&1; echo \$? > '$W/g{}.rc'"
FAIL=0
for g in $MINE; do
  echo "--- group $g (exit $(cat "$W/g$g.rc")) ---"; cat "$W/g$g.log"
  [ "$(cat "$W/g$g.rc")" = 0 ] || FAIL=1
done
echo "tests took $(( $(date +%s) - START )) seconds"
[ -n "$TIMES" ] && cp "$W"/g*.times "$TIMES"/ 2>/dev/null
rm -rf "$W"
[ "$FAIL" = 0 ] || { echo "TESTS FAILED"; exit 1; }
