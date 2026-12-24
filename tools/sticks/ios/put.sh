# puts what the test has so far on the stick-ios-results branch (the workflow gives TOKEN and IMAGE)
D="$RUNNER_TEMP/res"; URL="https://x-access-token:$TOKEN@github.com/$GITHUB_REPOSITORY.git"
rm -rf "$D"; git clone -q --depth 1 -b stick-ios-results "$URL" "$D" 2>/dev/null || { git init -q -b stick-ios-results "$D"; git -C "$D" remote add origin "$URL"; }
mkdir -p "$D/$GITHUB_RUN_ID"; rm -rf "$D/$GITHUB_RUN_ID/$IMAGE"; cp -R "$RUNNER_TEMP/out" "$D/$GITHUB_RUN_ID/$IMAGE"; gzip -f "$D/$GITHUB_RUN_ID/$IMAGE/ios.log"; cd "$D"
for f in $(find "$GITHUB_RUN_ID" -name '*.png'); do sips -Z 900 "$f" >/dev/null 2>&1; done
git add -A; git -c user.name="github-actions[bot]" -c user.email="41898282+github-actions[bot]@users.noreply.github.com" commit -q -m "Stick test $GITHUB_RUN_ID, $IMAGE, from ${GITHUB_SHA::7}"
for i in 1 2 3 4; do git push -q origin HEAD:stick-ios-results && break; git pull -q --rebase origin stick-ios-results; done
