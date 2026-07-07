#!/usr/bin/env bash
# Renames the frontend folder to your roll number, as the assignment requires.
# Usage:  ./rename_for_submission.sh 21BCE1234
set -o errexit
ROLL="$1"
if [ -z "$ROLL" ]; then
  echo "Usage: ./rename_for_submission.sh <ROLL_NUMBER>"
  echo "Example: ./rename_for_submission.sh 21BCE1234"
  exit 1
fi
if [ ! -d "frontend" ]; then
  echo "No 'frontend' folder here. Run this from the project root (where frontend/ and backend/ live)."
  exit 1
fi
git mv frontend "$ROLL" 2>/dev/null || mv frontend "$ROLL"
echo "Done. frontend/ -> $ROLL/"
echo "Next: cd $ROLL && npm install && npm run dev  (nothing inside the folder needs to change)"
