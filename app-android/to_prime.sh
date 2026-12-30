#!/usr/bin/env bash
# Puts the copy of the Android app that testers install on Ash's own hosting, at https://prime3d.au/inverloch-3d/android/ (the last job of
# .github/workflows/android-app.yml). It's tools/logan/app_to_prime.sh with other files: that one says why each step's there.
#   app-android/to_prime.sh <folder with the two files>     FTP_SERVER, FTP_USERNAME and FTP_PASSWORD in the environment (publish.yml's secrets)
# latest.json goes last: it's what the page there shows. The page itself (pages/) is part of the site, and the site's copy leaves these two alone.
set -euo pipefail
from="$1"; site="${SITE:-https://prime3d.au}/inverloch-3d/android"; folder="inverloch-3d/android"
clean() { printf '%s' "$1" | tr -d '[:space:]'; }
host=$(clean "$FTP_SERVER" | sed -E 's#^[A-Za-z]+://##; s#[/?].*$##; s#^.*@##; s#:.*$##'); user=$(clean "$FTP_USERNAME")
[ -z "${GITHUB_ACTIONS:-}" ] || { echo "::add-mask::$host"; echo "::add-mask::$user"; }
login=$(mktemp); trap 'rm -f "$login"' EXIT; chmod 600 "$login"
esc() { printf '%s' "$1" | sed 's/[\\"]/\\&/g'; }
printf 'user = "%s:%s"\n' "$(esc "$user")" "$(esc "$FTP_PASSWORD")" > "$login"
ftp() { curl -sS --fail -k --ssl-reqd --config "$login" --connect-timeout 30 "$@"; }
for f in Inverloch-Prime.apk latest.json; do
  size=$(stat -c %s "$from/$f"); echo "$f, $size bytes"
  if ! ftp --ftp-create-dirs --max-time 600 -T "$from/$f" "ftp://$host/$folder/$f.part" -Q "-RNFR $f.part" -Q "-RNTO $f"; then
    ftp "ftp://$host/$folder/" -o /dev/null -Q "-*DELE $f.part" || true
    echo "::error::$f didn't get to $site"; exit 1
  fi
  got=$(curl -fsSIL -H 'Cache-Control: no-cache' "$site/$f?v=$(date +%s)" | tr -d '\r' | awk 'tolower($1) == "content-length:" { n = $2 } END { print n }')
  [ "${got:-0}" = "$size" ] || echo "::warning::$site/$f says it's ${got:-nothing} bytes, not $size"
done
echo "It's at $site/"
