#!/usr/bin/env bash
# Usage: scripts/new-idea.sh <name>   (lowercase letters, digits, dashes)
set -euo pipefail
name="${1:?usage: new-idea.sh <name>}"
[[ "$name" =~ ^[a-z0-9][a-z0-9-]*$ ]] || { echo "bad name"; exit 1; }
root="$(cd "$(dirname "$0")/.." && pwd)"
dest="$root/apps/$name"
[[ -e "$dest" ]] && { echo "$dest exists"; exit 1; }
cp -r "$root/apps/_template" "$dest"
mv "$dest/Caddyfile.tmpl" "$dest/Caddyfile"
grep -rl "__NAME__" "$dest" | xargs sed -i "s/__NAME__/$name/g"
echo "Created apps/$name. It will be served at https://$name.almostcertian.com"
echo "Now add it to the SITES list in proxy/landing/index.html."
