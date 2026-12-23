"""The wider Inverloch: how far the model reaches past the first one, and how to get from the map to its metres.

The first model (town3d/town.json, height.png, ground.webp) is left alone: 800 x 690 ground cells, centred on 0, 0. This adds
256 columns to the west and 104 rows to the south, on the same grid, so every point of the town stays where it was.
"""
MX, MY, LON0, LAT0 = 87072.0, 111008.5, 145.73, -38.637
OLD_W, OLD_H, OLD_SX, OLD_SZ = 800, 690, 8010.62, 6882.53  # (town.json's meta)
COLS, ROWS = 256, 104                                       # more cells: west, south
CX, CZ = OLD_SX / OLD_W, OLD_SZ / OLD_H                     # a cell, metres
GW, GH = OLD_W + COLS, OLD_H + ROWS
X0, X1, Z0, Z1 = -OLD_SX / 2 - COLS * CX, OLD_SX / 2, -OLD_SZ / 2, OLD_SZ / 2 + ROWS * CZ
SX, SZ = GW * CX, GH * CZ
SHIFT = ((X0 + X1) / 2, (Z0 + Z1) / 2)
LON = lambda x: LON0 + x / MX
LAT = lambda z: LAT0 - z / MY
# the survey pictures were asked for by these corners (the first model's, moved out by whole cells)
W, S, E, N = 145.684 - COLS * 0.092 / OLD_W, -38.668 - ROWS * 0.062 / OLD_H, 145.776, -38.606
BREAK_COL, BREAK_ROW = COLS, 688  # where the ground's tiles change from the new pictures to the first one (rows and columns of the grid)
xz = lambda lat, lon: ((lon - LON0) * MX, -(lat - LAT0) * MY)
