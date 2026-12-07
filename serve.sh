#!/bin/bash
cd "$(dirname "$0")"
echo "FlowState running at http://localhost:3000/login.html"
if command -v npx >/dev/null 2>&1; then
  npx --yes serve -p 3000
elif command -v python3 >/dev/null 2>&1; then
  python3 -m http.server 3000
else
  python -m http.server 3000
fi
