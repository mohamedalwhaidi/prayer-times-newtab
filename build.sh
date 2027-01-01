#!/bin/sh
# Packages the extension into dist/prayer-times-newtab-<version>.zip for the Chrome Web Store.
set -e
cd "$(dirname "$0")"
V=$(python3 -c "import json;print(json.load(open('manifest.json'))['version'])")
mkdir -p dist
rm -f "dist/prayer-times-newtab-$V.zip"
zip -r -X "dist/prayer-times-newtab-$V.zip" manifest.json newtab.html style.css app.js core.js content.js background.js locations.js _locales icons img data lang -x '*.DS_Store'
echo "dist/prayer-times-newtab-$V.zip"
