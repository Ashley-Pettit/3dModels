/* For coast_grass.py: which land cells see the shore without crossing a road. Reads W H, the road mask (u8), the nearest
   shore cell's index for each cell (i32), the distance to it in cells (f32) and DMAX; writes 1 where the straight line from
   the cell to its nearest shore cell crosses no road cell. */
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
int main(int argc, char **argv) {
  int W = atoi(argv[1]), H = atoi(argv[2]); float DMAX = atof(argv[3]); long N = (long)W * H;
  unsigned char *road = malloc(N), *out = calloc(N, 1); int *near = malloc(N * 4); float *dist = malloc(N * 4);
  FILE *f = fopen(argv[4], "rb"); fread(road, 1, N, f); fclose(f);
  f = fopen(argv[5], "rb"); fread(near, 4, N, f); fclose(f);
  f = fopen(argv[6], "rb"); fread(dist, 4, N, f); fclose(f);
  for (long i = 0; i < N; i++) {
    if (dist[i] <= 0 || dist[i] > DMAX) continue;
    int x = i % W, y = i / W, sx = near[i] % W, sy = near[i] / W, steps = (int)ceilf(dist[i] * 2) + 1, hit = 0;
    for (int k = 0; k <= steps && !hit; k++) { float t = (float)k / steps; int px = (int)lroundf(x + (sx - x) * t), py = (int)lroundf(y + (sy - y) * t);
      if (road[(long)py * W + px]) hit = 1; }
    out[i] = !hit;
  }
  f = fopen(argv[7], "wb"); fwrite(out, 1, N, f); fclose(f); return 0;
}
