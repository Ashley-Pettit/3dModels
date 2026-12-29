# Logan LiDAR Viewer: the PC app

The Windows app of the [Logan LiDAR Viewer](../../logan-lidar/README.md). Download:
[Logan-LiDAR-Viewer-Setup.exe](https://prime3d.au/logan-lidar/app/Logan-LiDAR-Viewer-Setup.exe).

- **Installs for one person, no admin needed** (a per-user installer), with a Start menu and desktop shortcut. Windows may say it
  doesn't know the publisher, as the app isn't code-signed: choose More info, then Run anyway. A council PC may block unsigned
  apps altogether; code-signing it would need a certificate.
- **Big on purpose.** It carries the city's ready-made squares, levels 12 to 15 (about 2,900 squares, about 110 MB), so it opens
  instantly and shows all of Logan offline down to about 4 m. Close up it streams Queensland's 1 m LiDAR like the website, keeps up
  to 9,000 pieces on the PC, and draws sharper photos further out.
- **Explore Logan's layers inside it** (satellite, heat, moisture, ground change and the floods, about 43 MB), so they work
  offline too.
- **Updates itself.** A few seconds after it opens, then every three hours (or Help > Check for updates), it checks
  <https://prime3d.au/logan-lidar/app/latest.yml> (the logan-lidar-latest release on GitHub until 29 December 2026). A newer version
  downloads in the background and the viewer offers "Restart to update"; otherwise it goes in the next time the app is closed.

## How it's built

`.github/workflows/logan-lidar-desktop.yml`, on Windows, whenever the viewer, this folder or their tools change on `main` (or by
hand from the Actions tab):

1. Bakes the squares with `tools/logan/lidar_bake.py` (only those not already in the Actions cache: the first build asks
   Queensland for them, a few at a time, and later builds reuse them).
2. Copies the viewer in with `tools/logan/lidar_viewer.py --desktop --base desktop/logan-lidar/pack` (into `web/`).
3. Builds the installer with electron-builder as version `1.0.<run number>`.
4. Uploads `Logan-LiDAR-Viewer-Setup.exe`, its `.blockmap` and `latest.yml` to the `logan-lidar-latest` release, replacing the
   last ones, then puts all three on prime3d.au (`tools/logan/app_to_prime.sh`). Installed apps read `latest.yml` to see there's an update.

| File | What it is |
| --- | --- |
| `main.js` | the app: its window, serving the viewer from `app://lidar/`, links out to the browser, updates |
| `preload.js` | what the page may use (`window.desktopApp`: version, updates, copy) |
| `package.json` | versions of Electron, electron-builder and electron-updater, and the installer settings |
| `build/icon.png` | the icon |

To run it from source on a PC: stage the viewer (`python tools/logan/lidar_viewer.py --out desktop/logan-lidar/web --desktop`),
then `npm ci` and `npm start` in this folder.
