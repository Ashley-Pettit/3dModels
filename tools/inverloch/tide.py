#!/usr/bin/env python3
"""How strong each pull on Inverloch's tide is, and how late: works out the numbers in town3d/inverloch-tide.mjs (MEAN and PULLS).

    python3 tools/inverloch/tide.py

From high and low waters published for Inverloch for December 2026, local daylight time, in metres (just the times and heights: facts, not anyone's table
as it stands): a month from tides4fishing.com (A), then nine days from WillyWeather and fishingreminder.com (W), which agree with each other and count for
more. Five pulls are fitted; three more follow them at the shares they have everywhere. It prints how far out it is on the days it was given, and on days
kept back from it. A guide for a game, not for going out on the water. Needs numpy. ("lam": how hard it holds on to the month's answer.)
"""
import re, math, numpy as np, datetime as D

A = """1 5:36am2.9 11:29am0.8 5:23pm2.6 11:40pm0.1
2 6:19am2.9 12:21pm0.7 6:17pm2.6
3 12:29am0.3 7:03am2.8 1:16pm0.6 7:15pm2.5
4 1:22am0.5 7:49am2.8 2:15pm0.6 8:17pm2.4
5 2:20am0.7 8:37am2.7 3:17pm0.5 9:24pm2.3
6 3:24am0.9 9:28am2.6 4:19pm0.5 10:38pm2.3
7 4:34am1.1 10:23am2.5 5:20pm0.5 11:56pm2.3
8 5:43am1.2 11:23am2.4 6:17pm0.5
9 1:09am2.4 6:49am1.2 12:25pm2.4 7:10pm0.4
10 2:09am2.5 7:48am1.3 1:24pm2.4 7:59pm0.4
11 2:59am2.6 8:40am1.2 2:17pm2.4 8:44pm0.4
12 3:42am2.7 9:27am1.2 3:04pm2.4 9:25pm0.4
13 4:21am2.7 10:09am1.1 3:48pm2.4 10:04pm0.4
14 4:57am2.7 10:49am1.1 4:29pm2.3 10:42pm0.4
15 5:31am2.7 11:28am1.0 5:10pm2.3 11:19pm0.4
16 6:05am2.7 12:07pm0.9 5:51pm2.3 11:56pm0.5
17 6:37am2.6 12:46pm0.9 6:34pm2.3
18 12:34am0.6 7:09am2.6 1:26pm0.8 7:19pm2.2
19 1:14am0.7 7:42am2.5 2:07pm0.8 8:07pm2.2
20 1:56am0.9 8:14am2.5 2:51pm0.7 8:59pm2.2
21 2:44am1.1 8:48am2.5 3:38pm0.6 9:57pm2.2
22 3:38am1.2 9:26am2.4 4:27pm0.6 10:59pm2.2
23 4:38am1.4 10:09am2.4 5:20pm0.5
24 12:06am2.3 5:41am1.4 11:01am2.4 6:15pm0.4
25 1:12am2.4 6:42am1.4 12:01pm2.5 7:09pm0.3
26 2:10am2.5 7:41am1.4 1:07pm2.5 8:02pm0.2
27 3:02am2.6 8:37am1.2 2:14pm2.5 8:55pm0.2
28 3:49am2.7 9:31am1.1 3:18pm2.6 9:46pm0.1
29 4:34am2.8 10:25am0.9 4:20pm2.6 10:37pm0.2
30 5:18am2.9 11:19am0.7 5:18pm2.6 11:28pm0.2
31 6:01am2.9 12:12pm0.5 6:15pm2.6"""
W = """22 3:23am1.24 9:15am2.11 3:46pm0.36 11:06pm2.41
23 4:37am1.27 10:22am2.09 4:53pm0.29
24 12:09am2.52 5:53am1.24 11:32am2.11 5:59pm0.21
25 1:09am2.62 6:59am1.15 12:40pm2.17 7:01pm0.14
26 2:08am2.72 7:59am1.03 1:46pm2.26 8:00pm0.12
27 3:01am2.79 8:55am0.89 2:48pm2.35 8:57pm0.14
28 3:51am2.82 9:48am0.75 3:46pm2.42 9:51pm0.22
29 4:36am2.82 10:39am0.60 4:42pm2.46 10:44pm0.34
10 1:46am2.33 7:25am1.15 1:01pm2.15 7:36pm0.32"""  # (the 10th: a third site, in feet, close to the second)
def ev(T):
    out = []
    for l in T.splitlines():
        d, *q = l.split()
        for e in q:
            m = re.match(r"(\d+):(\d+)(am|pm)([\d.]+)", e); h = int(m[1]) % 12 + (12 if m[3] == "pm" else 0)
            out.append((D.datetime(2026, 12, int(d), h, int(m[2])) - D.timedelta(hours=11), float(m[4])))
    return out
def args(t):  # days from 2000-01-01 12:00 UTC
    d = (t - D.datetime(2000, 1, 1, 12)).total_seconds() / 86400; r = math.radians
    s, h, p, N = 218.3164477 + 13.17639648 * d, 280.4664567 + .98564736 * d, 83.3532465 + .11140353 * d, 125.0445479 - .05295377 * d
    T = 360 * (d % 1) ; c, sn = math.cos(r(N)), math.sin(r(N))  # (from noon)
    return {"M2": (2*T-2*s+2*h - 2.1*sn, 1-.037*c, 28.9841042), "S2": (2*T, 1, 30.), "N2": (2*T-3*s+2*h+p - 2.1*sn, 1-.037*c, 28.4397295), "K2": (2*T+2*h - 17.7*sn, 1.024+.286*c, 30.0821373),
            "K1": (T+h+90 - 8.9*sn, 1.006+.115*c, 15.0410686), "O1": (T-2*s+h-90 + 10.8*sn, 1.009+.187*c, 13.9430356), "P1": (T-h-90, 1, 14.9589314), "Q1": (T-3*s+h+p-90 + 10.8*sn, 1.009+.187*c, 13.3986609)}
LEAD = ["M2", "S2", "N2", "K1", "O1"]; TIED = {"K2": ("S2", .272), "P1": ("K1", .331), "Q1": ("O1", .191)}
def rows(t):
    a = args(t); H, G = [1.], [0.]
    for k in LEAD:
        c = s = dc = ds = 0
        for n, w in [(k, 1)] + [(n, w) for n, (o, w) in TIED.items() if o == k]:
            v, f, sp = a[n]; v = math.radians(v); sp = math.radians(sp); c += w*f*math.cos(v); s += w*f*math.sin(v); dc += -w*f*sp*math.sin(v); ds += w*f*sp*math.cos(v)
        H += [c, s]; G += [dc, ds]
    return np.array(H), np.array(G)
def solve(E, prior=None, lam=0, kt=2.):
    M, y = [], []
    for t, h in E: H, G = rows(t); M += [H, G*kt]; y += [h, 0]
    M, y = np.array(M), np.array(y)
    if prior is not None: L = np.eye(len(prior))*lam; L[0,0] = 0; M = np.vstack([M, L]); y = np.r_[y, L@prior]
    return np.linalg.lstsq(M, y, rcond=None)[0]
def check(x, E, name):
    dt, dh = [], []
    for t, h in E:
        # its own turn nearest the published time
        best = None
        for m in range(-150, 151, 2): q = t + D.timedelta(minutes=m); g = rows(q)[1]@x; best = (abs(g), m, rows(q)[0]@x) if (best is None or abs(g) < best[0]) else best
        dt.append(best[1]); dh.append(best[2]-h)
    dt, dh = np.array(dt), np.array(dh); print(f"{name}: time mean {dt.mean():.0f}, typical {np.abs(dt).mean():.0f}, worst {np.abs(dt).max()} min; height typical {np.abs(dh).mean():.2f}, worst {np.abs(dh).max():.2f} m ({len(E)})")
amp = lambda x: {k: (round(float(math.hypot(x[1+2*i], x[2+2*i])), 3), round(math.degrees(math.atan2(x[2+2*i], x[1+2*i])) % 360)) for i, k in enumerate(LEAD)}


if __name__ == "__main__":
    a, w = ev(A), ev(W); month = solve(a); early = [e for e in w if e[0] < D.datetime(2026, 12, 26)]; late = [e for e in w if e[0] >= D.datetime(2026, 12, 26)]
    x = solve(early, month, 2); check(x, early, "days it was given"); check(x, late, "days kept back")
    x = solve(w, month, 2); check(x, w, "the numbers in use, the nine days"); check(x, a, "the numbers in use, the month"); print("MEAN", round(x[0], 2), "PULLS", amp(x))
