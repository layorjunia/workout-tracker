#!/bin/bash
# Double-click: the newest Sets & Steps on your iPhone with a new signature. The app's data stays.
cd "$(dirname "$0")" || exit 1
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
python3 scripts/update-phone.py
status=$?
echo
read -r -n 1 -s -p "Press any key to close this window."
echo
exit $status
