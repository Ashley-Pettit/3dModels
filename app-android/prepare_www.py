"""Make the Android app's web folder (app-android/www) from the built site. Run after build.py:

    python3 build.py _site
    python3 app-android/prepare_www.py _site app-android/www [build label]

It's the iPhone app's folder, made by app-ios/prepare_www.py (that says what goes in and what's left out), with two changes:
- window.EXPLORE_APP is "android", not "ios". app.html leaves the same things out for both, and says Android app beside the version in Settings.
- web/phone.js goes in after it: the share sheet, saving photos and the Back button.
"""
import os, subprocess, sys

here = os.path.dirname(os.path.abspath(__file__))
site, out = sys.argv[1], sys.argv[2]
label = sys.argv[3] if len(sys.argv) > 3 else "dev"
subprocess.run([sys.executable, os.path.join(here, "..", "app-ios", "prepare_www.py"), site, out, label], check=True)

index = os.path.join(out, "index.html")
page = open(index, encoding="utf-8").read()
IOS = '<script>window.EXPLORE_APP = "ios";'
assert page.count(IOS) == 1, "app-ios/prepare_www.py marks the app some other way now"
phone = open(os.path.join(here, "web", "phone.js"), encoding="utf-8").read()
assert "</script" not in phone
page = page.replace(IOS, '<script>window.EXPLORE_APP = "android";', 1)
end = page.index("</style>\n", page.index('<style id="exApp">')) + len("</style>\n")
page = page[:end] + "<script>\n" + phone + "</script>\n" + page[end:]
open(index, "w", encoding="utf-8").write(page)
print("...and that's the Android app's")
