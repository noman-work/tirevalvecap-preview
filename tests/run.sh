#!/bin/zsh
# usage: tests/run.sh <python with playwright> <chrome>  -> 3 screen sizes at the same time
for w in 390 820 1440; do $1 "${0:h}/actions.py" "$2" $w 2>&1 | grep -E 'FAIL|passed|Error|locator\(|waiting for' | head -14 & done; wait
