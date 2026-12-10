#!/bin/sh
# Run the end-to-end test on one or more samples, one after another (headless Edge profile is cleaned between runs).
# Usage: sh eval/run.sh <sample> [<sample> ...]   (sample = file name in public/samples without .wav); target language uk
cd "$(dirname "$0")/.." || exit 1
for s in "$@"; do
  powershell -NoProfile -Command "Get-CimInstance Win32_Process -Filter \"Name='msedge.exe'\" | Where-Object { \$_.CommandLine -like '*mostchk*' } | ForEach-Object { Stop-Process -Id \$_.ProcessId -Force -ErrorAction SilentlyContinue }"
  sleep 3
  timeout 280 node test/e2e.mjs http://localhost:8811/index.html "samples/$s.wav" uk 270 > "eval/run-$s.log" 2>&1
  echo "$s: $(grep -E 'processed|Error' "eval/run-$s.log" | head -1)"
done
