# Puts lab/index.html on a simulated iPhone's Home Screen, once for each way of opening it, as Add to Home Screen does (a .webclip folder each).
# python3 webclips.py <the simulator's data folder> <any icon.png> <way,way>
import os, plistlib, shutil, sys, uuid
data, icon, ways = sys.argv[1], sys.argv[2], sys.argv[3].split(",")
base = os.path.join(data, "Library", "WebClips")
os.makedirs(base, exist_ok=True)
for way in ways:
    kind, _, claim = way.partition("+")
    d = os.path.join(base, uuid.uuid4().hex.upper() + ".webclip")
    os.makedirs(d)
    shutil.copy(icon, os.path.join(d, "icon.png"))
    with open(os.path.join(d, "Info.plist"), "wb") as f:
        plistlib.dump({"Title": "Lab " + way, "URL": f"http://localhost:8765/lab/?h={kind}" + ("&claim=1" if claim else ""), "FullScreen": True, "ClassicMode": False,
                       "IconIsPrecomposed": False, "IconIsScreenShotBased": False, "IgnoreManifestScope": False, "IsAppClip": False, "RemovalDisallowed": False,
                       "ConfigurationIsManaged": False, "ContentMode": "UIWebClipContentModeRecommended", "Orientations": 0, "StatusBarStyle": "UIStatusBarStyleDefault"}, f)
    print(way, d)
