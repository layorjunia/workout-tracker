#!/bin/bash
# Double-click with a new iPhone plugged in: adds it to the install link and publishes a freshly signed app.
cd "$(dirname "$0")" || exit 1
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
python3 scripts/install-link.py "$@"
status=$?
echo
read -r -n 1 -s -p "Press any key to close this window."
echo
exit $status
