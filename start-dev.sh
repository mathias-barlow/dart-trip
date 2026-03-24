#!/bin/sh
export PATH="/opt/homebrew/bin:$PATH"
cd /Users/mathiasbarlow/dart-trip
exec npm run dev -- --port 3000
