#!/usr/bin/env python3
"""Stage the Logan LiDAR Viewer (logan-lidar/) for the website or for the PC app.

The website: build.py calls stage() to put it at /logan-lidar/ with its version filled in:
    __COMMIT__ (the short commit id shown in the app), __BUILD__ (a hash of the app's own files, so the update prompt only
    shows when the app itself changed) and __URL__ (its public address, for link previews), plus version.json.

The PC app (desktop/logan-lidar/, built by .github/workflows/logan-lidar-desktop.yml): the same files, with its own, much bigger
set of ready-made squares in base/ (levels 12 to 15 over the whole city, baked by tools/logan/lidar_bake.py) in place of the
website's (levels 12 and 13), so it opens instantly and shows all of Logan offline.

    python3 tools/logan/lidar_viewer.py --out _site/logan-lidar
    python3 tools/logan/lidar_viewer.py --out desktop/logan-lidar/web --desktop --base desktop/logan-lidar/pack
"""
import argparse
import hashlib
import json
import os
import shutil
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / "logan-lidar"
SKIP = {"README.md"}


def app_files():
    """Every file the app is made of, in a fixed order."""
    return sorted(p for p in SRC.rglob("*") if p.is_file() and p.name not in SKIP)


def build_id():
    h = hashlib.sha1()
    for p in app_files():
        h.update(str(p.relative_to(SRC)).encode())
        h.update(p.read_bytes())
    return h.hexdigest()[:12]


def commit_id(commit=None):
    commit = commit or os.environ.get("AN_COMMIT") or os.environ.get("GITHUB_SHA") or ""
    if not commit:
        try:
            commit = subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=ROOT, text=True, stderr=subprocess.DEVNULL).strip()
        except (OSError, subprocess.CalledProcessError):
            commit = ""
    return commit[:7] or "dev"


def stage(dst, commit=None, url="https://ashley-pettit.github.io/3dModels/logan-lidar/", desktop=False, base=None):
    dst = Path(dst)
    if dst.exists():
        shutil.rmtree(dst)
    build, short = build_id(), commit_id(commit)
    for p in app_files():
        rel = p.relative_to(SRC)
        if base and rel.parts[0] == "base":
            continue  # the PC app's own, bigger set goes in below
        out = dst / rel
        out.parent.mkdir(parents=True, exist_ok=True)
        if p.suffix in (".html", ".js", ".webmanifest"):
            text = p.read_text(encoding="utf-8")
            text = text.replace("__COMMIT__", short).replace("__BUILD__", build).replace("__URL__", url)
            out.write_text(text, encoding="utf-8")
        else:
            shutil.copy2(p, out)
    if desktop:
        # Explore Logan's layers (satellite, heat, moisture, ground change, floods), which the website reads from town3d/logan/
        logan = ROOT / "town3d" / "logan"
        out = dst / "data" / "logan"
        (out / "eo").mkdir(parents=True, exist_ok=True)
        for f in [logan / "flood.json", *logan.glob("flood-*.png")]:
            shutil.copy2(f, out / f.name)
        for f in (logan / "eo").iterdir():
            if f.suffix in (".json", ".png", ".webp"):
                shutil.copy2(f, out / "eo" / f.name)
        # and its services (pipes, power, phone towers, street and park bits, DAs), which the viewer shows to Ash only:
        # the files js/services.js reads, not the scripts that build them
        svc = logan / "services"
        (out / "services").mkdir(parents=True, exist_ok=True)
        for name in ("index.json", "overview.json", "energy.json", "towers.json", "facilities.json", "da.json", "site.json"):
            if (svc / name).exists():
                shutil.copy2(svc / name, out / "services" / name)
        # (the lots and easements, l/, for the site check and What's here)
        for theme in [*json.loads((svc / "index.json").read_text(encoding="utf-8"))["tiles"], "l"]:
            shutil.copytree(svc / theme, out / "services" / theme, dirs_exist_ok=True)
    if base:
        if not (Path(base) / "index.json").exists():
            raise SystemExit(f"{base} has no index.json: bake it first (tools/logan/lidar_bake.py)")
        shutil.copytree(base, dst / "base", ignore=shutil.ignore_patterns("*.none"))
    (dst / "version.json").write_text(json.dumps({"build": build, "commit": short}), encoding="utf-8")
    print(f"Built {dst} (commit {short}, build {build}{', PC app' if desktop else ''}{', squares from ' + str(base) if base else ''})")
    return build, short


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--out", required=True)
    ap.add_argument("--commit")
    ap.add_argument("--url", default="https://ashley-pettit.github.io/3dModels/logan-lidar/")
    ap.add_argument("--desktop", action="store_true")
    ap.add_argument("--base", help="a baked set of squares to use in place of logan-lidar/base")
    a = ap.parse_args()
    stage(a.out, a.commit, a.url, a.desktop, a.base)
