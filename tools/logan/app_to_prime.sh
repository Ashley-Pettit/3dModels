#!/usr/bin/env bash
# Puts the Logan LiDAR Viewer's Windows installer on Ash's own hosting, at https://prime3d.au/logan-lidar/app/ (the last job of
# .github/workflows/logan-lidar-desktop.yml). It was only on a GitHub release, which nobody else can download from once the repository is private.
#   tools/logan/app_to_prime.sh <folder with the three files>     FTP_SERVER, FTP_USERNAME and FTP_PASSWORD in the environment (publish.yml's secrets)
# Each file goes up under another name and takes its own once it's all there, so nobody downloads half of one. latest.yml goes last: it's what tells the
# apps people have that there's a new version. The site's own copy only ever deletes what it sent itself, so it leaves this folder alone.
set -euo pipefail
from="$1"; site="${SITE:-https://prime3d.au}/logan-lidar/app"; folder="logan-lidar/app"
clean() { printf '%s' "$1" | tr -d '[:space:]'; }
host=$(clean "$FTP_SERVER" | sed -E 's#^[A-Za-z]+://##; s#[/?].*$##; s#^.*@##; s#:.*$##'); user=$(clean "$FTP_USERNAME")
[ -z "${GITHUB_ACTIONS:-}" ] || { echo "::add-mask::$host"; echo "::add-mask::$user"; }
login=$(mktemp); trap 'rm -f "$login"' EXIT; chmod 600 "$login"
esc() { printf '%s' "$1" | sed 's/[\\"]/\\&/g'; }
printf 'user = "%s:%s"\n' "$(esc "$user")" "$(esc "$FTP_PASSWORD")" > "$login"  # (in a file, not on the command line)
# encrypted, or not at all. -k: a shared host shows its own certificate, not one for this name (as "security: loose" in .github/actions/to-prime)
ftp() { curl -sS --fail -k --ssl-reqd --config "$login" --connect-timeout 30 "$@"; }
for f in Logan-LiDAR-Viewer-Setup.exe.blockmap Logan-LiDAR-Viewer-Setup.exe latest.yml; do
  size=$(stat -c %s "$from/$f"); echo "$f, $size bytes"
  if ! ftp --ftp-create-dirs --max-time 600 -T "$from/$f" "ftp://$host/$folder/$f.part" -Q "-RNFR $f.part" -Q "-RNTO $f"; then
    ftp "ftp://$host/$folder/" -o /dev/null -Q "-*DELE $f.part" || true  # (so a failed one doesn't fill the disk)
    echo "::error::$f didn't get to $site"; exit 1
  fi
  got=$(curl -fsSIL -H 'Cache-Control: no-cache' "$site/$f?v=$(date +%s)" | tr -d '\r' | awk 'tolower($1) == "content-length:" { n = $2 } END { print n }')
  [ "${got:-0}" = "$size" ] || echo "::warning::$site/$f says it's ${got:-nothing} bytes, not $size"
done
echo "It's at $site/Logan-LiDAR-Viewer-Setup.exe"
