// The working part of straight_edges.py: one window of Moorooka's ground pictures, its edges found, drawn smooth and measured again.
//
// A window is H x W dots, three bytes each: how far the dot is inside lawn, asphalt and concrete, 128 + 80 a metre (none over 128 is bare earth). The game reads between the dots.
// The edges came off a picture of dots 20 cm apart, so a straight one that isn't square to the picture went along it in steps, a step every metre or two.
//   1  what each dot is, without the slivers of earth that are thinner than a dot, or specks
//   2  the edges between them as the game draws them: a line through each square of four dots, joined into long ones that end where three kinds meet
//   3  where two of the three go straight on through a meeting (a road's edge, past a driveway) they're one line
//   4  each line drawn smooth, never more than TOL from where it was, with its corners and bends left in
//   5  how far every dot is from those lines
// Lengths in here are in dots.
#include <math.h>
#include <stdint.h>
#include <stdlib.h>
#include <string.h>

typedef struct { float x, y; } P;
typedef struct { int from, n, a, b; int8_t pos, neg; } Chain;   // points from..from+n-1; a, b: the meetings at its ends (-1: none); pos: what's on the side the line's normal points to
enum { LAWN, ASPH, CONC, EARTH };
#define REACH 8.4f

static float clampf(float v, float a, float b) { return v < a ? a : v > b ? b : v; }

// ---- growable lists
typedef struct { P *p; int n, cap; } Pts;
static void put(Pts *q, P v) { if (q->n == q->cap) { q->cap = q->cap ? q->cap * 2 : 4096; q->p = realloc(q->p, q->cap * sizeof(P)); } q->p[q->n++] = v; }

// a chain's points as another list, a steady `step` apart, its ends kept
static int even(const P *p, int n, float step, P *out, int cap) {
  double L = 0; for (int i = 1; i < n; i++) L += hypotf(p[i].x - p[i - 1].x, p[i].y - p[i - 1].y);
  int m = (int)ceil(L / step); if (m < 1) m = 1; if (m + 1 > cap) return -1;
  double s = L / m, at = 0; int k = 1; out[0] = p[0]; double seg = n > 1 ? hypotf(p[1].x - p[0].x, p[1].y - p[0].y) : 0;
  for (int i = 1; i < m; i++) { double want = i * s; while (k < n - 1 && at + seg < want) { at += seg; k++; seg = hypotf(p[k].x - p[k - 1].x, p[k].y - p[k - 1].y); }
    double t = seg > 1e-9 ? (want - at) / seg : 0; if (t < 0) t = 0; if (t > 1) t = 1; out[i].x = p[k - 1].x + (p[k].x - p[k - 1].x) * t; out[i].y = p[k - 1].y + (p[k].y - p[k - 1].y) * t; }
  out[m] = p[n - 1]; return m + 1;
}

// one pass of a bell curve along a line. shut: it's a ring (its last point is its first). Otherwise it carries on past each end the way it came, turned about the end, so the ends stay put
static void bell(const P *x, int n, float sigma, int shut, P *y) {
  int r = (int)ceilf(sigma * 3); float w[256]; if (r > 255) r = 255; double t = 0; for (int k = 0; k <= r; k++) { w[k] = expf(-.5f * k * k / (sigma * sigma)); t += k ? 2 * w[k] : w[k]; } for (int k = 0; k <= r; k++) w[k] /= t;
  int m = n - 1;
  for (int i = 0; i < n; i++) { double sx = 0, sy = 0;
    for (int k = -r; k <= r; k++) { int j = i + k; float q = w[k < 0 ? -k : k];
      if (shut) { j %= m; if (j < 0) j += m; sx += q * x[j].x; sy += q * x[j].y; continue; }
      double ox = 0, oy = 0, g = 1; for (int hop = 0; hop < 8 && (j < 0 || j > m); hop++) { int e = j < 0 ? 0 : m; ox += g * 2 * x[e].x; oy += g * 2 * x[e].y; g = -g; j = 2 * e - j; } if (j < 0) j = 0; if (j > m) j = m;
      sx += q * (ox + g * x[j].x); sy += q * (oy + g * x[j].y); }
    y[i].x = sx; y[i].y = sy; }
}

// ---- a line, smooth, and no further than tol from where it was. It's evened out over a long stretch where it can be: a straight road's edge over several metres, a bend over less, a corner over a few
// centimetres. How long, at each point: the longest that keeps the line within tol all round there, trying the short ones first. (The steps are never more than half a dot either side, so a line that
// needs more than that to be smooth over some length has a real bend in it, and that length is too long)
#define LEVELS 7
static const float SIG[LEVELS] = { .2f, .35f, .6f, 1.f, 1.6f, 2.5f, 4.f };  // metres
static void smooth(P *x, const P *x0, int n, int shut, float step, float tol) {
  if (n < 4) return; int m = n - 1, top = 0; float most = m / (shut ? 9.f : 4.f), *use = malloc(n * sizeof(float)), *u2 = malloc(n * sizeof(float)); P *lay[LEVELS], *t = malloc(3 * n * sizeof(P)); uint8_t *ok = malloc(n), *all = malloc(n); memset(all, 1, n); for (int i = 0; i < n; i++) use[i] = 0;
  for (int k = 0; k < LEVELS; k++) { float s = SIG[k] / .2014f / step; if (s > most) break; P *y = lay[k] = malloc(n * sizeof(P)); bell(x0, n, s, shut, t); for (int i = 0; i < n; i++) { t[n + i].x = x0[i].x - t[i].x; t[n + i].y = x0[i].y - t[i].y; } bell(t + n, n, s, shut, t + 2 * n); for (int i = 0; i < n; i++) { y[i].x = t[i].x + t[2 * n + i].x; y[i].y = t[i].y + t[2 * n + i].y; }
    int w = (int)(s + .5f), last = -1000000; for (int i = 0; i < n; i++) ok[i] = 1;
    // (too far anywhere within w of here is too far)
    for (int g = shut ? -w : 0; g < n + (shut ? w : 0); g++) { int i = shut ? ((g % m) + m) % m : g; if (hypotf(y[i].x - x0[i].x, y[i].y - x0[i].y) > tol) last = g; if (g >= 0 && g < n && g - last <= w) ok[g] = 0; } last = 1000000;
    for (int g = n - 1 + (shut ? w : 0); g >= (shut ? -w : 0); g--) { int i = shut ? ((g % m) + m) % m : g; if (hypotf(y[i].x - x0[i].x, y[i].y - x0[i].y) > tol) last = g; if (g >= 0 && g < n && last - g <= w) ok[g] = 0; }
    for (int i = 0; i < n; i++) { if (!ok[i]) all[i] = 0; if (all[i]) use[i] = k + 1; } top = k + 1; }
  if (top) { // (from one length to the next gradually, and never longer than is right for any point close by)
    for (int go = 0; go < 2; go++) { for (int i = 0; i < n; i++) { float a = use[i], b, c; int l = i - 1, r = i + 1; if (shut) { l = (l + m) % m; r %= m; } else { if (l < 0) l = 0; if (r > m) r = m; } b = use[l]; c = use[r]; u2[i] = a < b ? (a < c ? a : c) : (b < c ? b : c); } memcpy(use, u2, n * sizeof(float)); }
    // (one up in the time it takes to cover half its length)
    for (int go = 0; go < 2; go++) { for (int g = 1; g < (shut ? 2 * n : n); g++) { int i = shut ? g % m : g, l = shut ? (g - 1) % m : g - 1; int k = (int)use[l]; float up = use[l] + 1.f / (.5f * SIG[k < LEVELS ? k : LEVELS - 1] / .2014f / step + 1); if (use[i] > up) use[i] = up; } for (int g = (shut ? 2 * n : n) - 2; g >= 0; g--) { int i = shut ? g % m : g, r = shut ? (g + 1) % m : g + 1; int k = (int)use[r]; float up = use[r] + 1.f / (.5f * SIG[k < LEVELS ? k : LEVELS - 1] / .2014f / step + 1); if (use[i] > up) use[i] = up; } }
    if (shut) use[m] = use[0];
    for (int i = 0; i < n; i++) { float u = use[i]; int k = (int)u; float f = u - k; if (k >= top) { k = top; f = 0; } const P *a = k ? lay[k - 1] : x0, *b = k < top ? lay[k] : a; float X = a[i].x + (b[i].x - a[i].x) * f, Y = a[i].y + (b[i].y - a[i].y) * f, dx = X - x0[i].x, dy = Y - x0[i].y, d = hypotf(dx, dy), q = d > tol ? tol / d : 1; x[i].x = x0[i].x + dx * q; x[i].y = x0[i].y + dy * q; } }
  float s = .13f / .2014f / step; if (s < most) { bell(x, n, s, shut, t); memcpy(x, t, n * sizeof(P)); } if (!shut) { x[0] = x0[0]; x[m] = x0[m]; }
  for (int k = 0; k < top; k++) free(lay[k]); free(use); free(u2); free(t); free(ok); free(all);
}

// V: in and out. tol in dots. stats: [chains, meetings, points, dots that changed kind, slivers' dots, specks' dots]
int straighten(uint8_t *V, int H, int W, float tol, double *stats) {
  const int N = H * W; uint8_t *L = malloc(N), *was = malloc(N); int *comp = malloc(N * sizeof(int)), *stack = malloc(N * sizeof(int));
  for (int i = 0; i < N; i++) { int top = EARTH, a = 128; for (int k = 0; k < 3; k++) if (V[i * 3 + k] > a) { a = V[i * 3 + k]; top = k; } L[i] = was[i] = top; }

  // ---- 1. earth that's thinner than a dot everywhere along it is what's on either side; and a speck of a few dots is what's round it
  double sliver = 0, speck = 0; memset(comp, -1, N * sizeof(int));
  for (int s = 0; s < N; s++) { if (L[s] != EARTH || comp[s] >= 0) continue; int n = 0, head = 0, deep = 0; stack[n++] = s; comp[s] = s;
    while (head < n) { int q = stack[head++], y = q / W, x = q % W, m = V[q * 3]; if (V[q * 3 + 1] > m) m = V[q * 3 + 1]; if (V[q * 3 + 2] > m) m = V[q * 3 + 2]; if (128 - m > deep) deep = 128 - m;
      for (int dy = -1; dy <= 1; dy++) for (int dx = -1; dx <= 1; dx++) { int Y = y + dy, X = x + dx; if (Y < 0 || X < 0 || Y >= H || X >= W) continue; int o = Y * W + X; if (L[o] == EARTH && comp[o] < 0) { comp[o] = s; stack[n++] = o; } } }
    if (deep < 10) { sliver += n; for (int i = 0; i < n; i++) { int q = stack[i], k = 0; for (int j = 1; j < 3; j++) if (V[q * 3 + j] > V[q * 3 + k]) k = j; L[q] = k; } } }
  memset(comp, -1, N * sizeof(int));
  for (int s = 0; s < N; s++) { if (comp[s] >= 0) continue; int n = 0, head = 0, k = L[s], edge = 0, votes[4] = { 0 }; stack[n++] = s; comp[s] = s;
    while (head < n) { int q = stack[head++], y = q / W, x = q % W; const int D[4][2] = { { 0, 1 }, { 1, 0 }, { 0, -1 }, { -1, 0 } }; for (int d = 0; d < 4; d++) { int Y = y + D[d][0], X = x + D[d][1]; if (Y < 0 || X < 0 || Y >= H || X >= W) { edge = 1; continue; } int o = Y * W + X; if (L[o] != k) { if (n < 64) votes[L[o]]++; } else if (comp[o] < 0) { comp[o] = s; stack[n++] = o; } } }
    if (n <= 4 && !edge) { int to = 0; for (int j = 1; j < 4; j++) if (votes[j] > votes[to]) to = j; for (int i = 0; i < n; i++) L[stack[i]] = to; speck += n; } }

  // ---- 2. where each edge crosses between two neighbours: node 2 * i is between dot i and the one to its right, 2 * i + 1 between it and the one below
  int *link = malloc(N * 4 * sizeof(int)); memset(link, -1, N * 4 * sizeof(int)); float *cut = malloc(N * 2 * sizeof(float));
  #define VAL(k, i) ((k) == EARTH ? 128.f : (float)V[(i) * 3 + (k)])
  for (int i = 0; i < N; i++) for (int d = 0; d < 2; d++) { cut[i * 2 + d] = -1; if (d ? i / W == H - 1 : i % W == W - 1) continue; int o = i + (d ? W : 1), a = L[i], b = L[o]; if (a == b) continue;
    float p = VAL(a, i) - VAL(b, i), q = VAL(a, o) - VAL(b, o), t = .5f; if (p > q && p >= 0 && q <= 0 && p - q > .5f) t = p / (p - q); cut[i * 2 + d] = clampf(t, .02f, .98f); }
  Pts J = { 0 }; int *jl = NULL, jcap = 0;  // the meetings: where, and the four nodes each joins
  #define NODE(n) ((P){ (float)(((n) >> 1) % W) + ((n) & 1 ? 0 : cut[n]), (float)(((n) >> 1) / W) + ((n) & 1 ? cut[n] : 0) })
  #define ADD(n, v) do { int *l = link + (n) * 2; if (l[0] == -1) l[0] = (v); else l[1] = (v); } while (0)
  for (int y = 0; y < H - 1; y++) for (int x = 0; x < W - 1; x++) { int i = y * W + x, E[4] = { i * 2, (i + 1) * 2 + 1, (i + W) * 2, i * 2 + 1 }, on[4], c = 0; for (int e = 0; e < 4; e++) if (cut[E[e]] >= 0) on[c++] = E[e]; if (!c) continue;  // top, right, bottom, left
    int tl = L[i], tr = L[i + 1], br = L[i + W + 1], bl = L[i + W];
    if (c == 2) { ADD(on[0], on[1]); ADD(on[1], on[0]); continue; }
    if (c == 4 && (tl == br || tr == bl)) {  // two corners that are the same across a square: joined through the middle, or not, by which is stronger there
      int same = tl == br && tr == bl ? -1 : tl == br; if (same < 0) { float m = 0; for (int q = 0; q < 4; q++) { int o = i + (q & 1) + (q >> 1) * W; m += VAL(tl, o) - VAL(tr, o); } same = m > 0; }
      int A = same ? E[0] : E[0], B = same ? E[1] : E[3], C = same ? E[3] : E[1], D = E[2]; ADD(A, B); ADD(B, A); ADD(C, D); ADD(D, C); continue; }
    P m = { 0, 0 }; for (int e = 0; e < c; e++) { P q = NODE(on[e]); m.x += q.x / c; m.y += q.y / c; } if (J.n >= jcap) { jcap = jcap ? jcap * 2 : 1024; jl = realloc(jl, jcap * 4 * sizeof(int)); }
    for (int e = 0; e < 4; e++) jl[J.n * 4 + e] = e < c ? on[e] : -1; for (int e = 0; e < c; e++) ADD(on[e], -2 - J.n); put(&J, m); }

  // the lines: from each meeting, from the window's edge, and then the rings
  Pts A = { 0 }; Chain *C = NULL; int nc = 0, cc = 0; uint8_t *done = calloc(N * 2, 1);
  #define SIDE(n, down) ((n) & 1 ? ((down) ? L[((n) >> 1) + W] : L[(n) >> 1]) : ((down) ? L[(n) >> 1] : L[((n) >> 1) + 1]))
  // (going on from node n into the next one or meeting: a level pair is crossed downwards or upwards, an upright one rightwards or leftwards, by which square the next is in)
  for (int pass = 0; pass < 3; pass++) { int all = pass == 0 ? J.n * 4 : N * 2;
    for (int s = 0; s < all; s++) { int n, from, j0 = -1; if (pass == 0) { n = jl[s]; if (n < 0 || done[n]) continue; j0 = s / 4; from = -2 - j0; } else { n = s; if (cut[n] < 0 || done[n]) continue; int *l = link + n * 2; if (pass == 1) { if (l[0] != -1 && l[1] != -1) continue; from = -1; } else from = l[1]; }
      if (nc == cc) { cc = cc ? cc * 2 : 1024; C = realloc(C, cc * sizeof(Chain)); } Chain *q = C + nc; q->from = A.n; q->a = j0; q->b = -1; q->pos = q->neg = -1; if (j0 >= 0) put(&A, J.p[j0]);
      int start = n, prev = from, ring = 0; P last = j0 >= 0 ? J.p[j0] : (P){ 0, 0 };
      for (;;) { done[n] = 1; P p = NODE(n); if (q->pos < 0 && (j0 >= 0 || A.n > q->from)) { P b = A.n > q->from ? A.p[A.n - 1] : last; int down = n & 1 ? p.x > b.x : p.y > b.y; q->pos = SIDE(n, down); q->neg = SIDE(n, !down); } put(&A, p);
        int *l = link + n * 2, next = l[0] == prev && !(l[0] == l[1] && A.n - q->from == 1) ? l[1] : l[1] == prev ? l[0] : l[0]; if (pass == 1 && A.n - q->from == 1) next = l[0] != -1 ? l[0] : l[1];
        if (next == -1) break; if (next <= -2) { q->b = -2 - next; put(&A, J.p[q->b]); break; } if (next == start) { ring = 1; put(&A, NODE(start)); break; } if (done[next]) break; prev = n; n = next; }
      q->n = A.n - q->from; if (q->n < 2) { A.n = q->from; continue; }
      if (q->pos < 0) { P a = A.p[q->from], b = A.p[q->from + 1]; int down = start & 1 ? b.x > a.x : b.y > a.y; q->pos = SIDE(start, down); q->neg = SIDE(start, !down); }
      if (ring) q->a = q->b = -3; nc++; } }

  // ---- 3. at a meeting of three, the two that carry straight on are one line
  int *thru = malloc((nc * 2 + 1) * sizeof(int)); for (int i = 0; i < nc * 2; i++) thru[i] = -1; int *at = malloc((J.n * 4 + 1) * sizeof(int)), *an = calloc(J.n + 1, sizeof(int)); uint8_t *on = calloc(J.n + 1, 1);  // on: a line goes through it
  for (int i = 0; i < nc; i++) { if (C[i].a >= 0 && an[C[i].a] < 4) at[C[i].a * 4 + an[C[i].a]++] = i * 2; if (C[i].b >= 0 && an[C[i].b] < 4) at[C[i].b * 4 + an[C[i].b]++] = i * 2 + 1; }
  for (int j = 0; j < J.n; j++) { P t[4]; for (int e = 0; e < an[j]; e++) { int id = at[j * 4 + e]; Chain *q = C + (id >> 1); const P *p = A.p + q->from; int n = q->n, i = 0; P o = p[id & 1 ? n - 1 : 0], v = o; while (++i < n) { v = p[id & 1 ? n - 1 - i : i]; if (hypotf(v.x - o.x, v.y - o.y) > 5) break; } float l = hypotf(v.x - o.x, v.y - o.y); t[e].x = l > 0 ? (v.x - o.x) / l : 0; t[e].y = l > 0 ? (v.y - o.y) / l : 0; }
    float best = -.86f; int a = -1, b = -1; for (int e = 0; e < an[j]; e++) for (int f = e + 1; f < an[j]; f++) { float d = t[e].x * t[f].x + t[e].y * t[f].y; if (d < best && (at[j * 4 + e] >> 1) != (at[j * 4 + f] >> 1)) { best = d; a = e; b = f; } }
    if (a >= 0) { thru[at[j * 4 + a]] = at[j * 4 + b]; thru[at[j * 4 + b]] = at[j * 4 + a]; on[j] = 1; } }

  // ---- 4. each long line, evenly spaced, and smooth. First with its ends where they were, which says where the lines through each meeting go; then with its ends on those
  const float step = .5f; int cap = 0; for (int i = 0; i < nc; i++) cap += C[i].n * 5 + 8; P *B = malloc((cap + 8) * sizeof(P)), *B0 = malloc((cap + 8) * sizeof(P));
  int *bf = malloc((nc + 1) * sizeof(int)), *bn = malloc((nc + 1) * sizeof(int)), used = 0; for (int i = 0; i < nc; i++) { bf[i] = used; bn[i] = even(A.p + C[i].from, C[i].n, step, B0 + used, cap + 8 - used); if (bn[i] < 0) return -1; used += bn[i]; }
  memcpy(B, B0, used * sizeof(P)); P *Jn = malloc((J.n + 1) * sizeof(P)); memcpy(Jn, J.p, J.n * sizeof(P)); int *run = malloc((nc + 1) * sizeof(int)); P *S = malloc((used + 8) * sizeof(P)), *S0 = malloc((used + 8) * sizeof(P));
  for (int pass = 0; pass < 2; pass++) { uint8_t *seen = calloc(nc + 1, 1);
    for (int s = 0; s < nc; s++) { if (seen[s]) continue;
      // back to the start of the long line this one's in, then along it. run: the chains in it, each 2 * chain + 1 if it's walked backwards
      int id = s * 2, g = 0; while (thru[id] >= 0 && g++ < nc) { id = thru[id] ^ 1; if ((id >> 1) == s) break; } int first = id, r = 0, round = 0;
      for (int k = first;;) { run[r++] = k; seen[k >> 1] = 1; int nx = thru[k ^ 1]; if (nx < 0) break; if ((nx >> 1) == (first >> 1)) { round = 1; break; } if (seen[nx >> 1]) break; k = nx; }
      int n = 0, shut = round || C[s].a == -3; for (int k = 0; k < r; k++) { int c = run[k] >> 1, m = bn[c]; for (int i = k ? 1 : 0; i < m; i++) S0[n++] = B0[bf[c] + (run[k] & 1 ? m - 1 - i : i)]; }
      if (pass) for (int e = 0; e < 2; e++) { int k = run[e ? r - 1 : 0], c = k >> 1, j = (k & 1) ^ e ? C[c].b : C[c].a; if (shut || j < 0 || !on[j]) continue; float dx = Jn[j].x - J.p[j].x, dy = Jn[j].y - J.p[j].y; for (int i = 0; i < n && i < 10; i++) { P *q = S0 + (e ? n - 1 - i : i); float w = 1 - i / 10.f; q->x += dx * w; q->y += dy * w; } }
      memcpy(S, S0, n * sizeof(P)); if (shut) { S[n - 1] = S[0]; S0[n - 1] = S0[0]; }
      smooth(S, S0, n, shut, step, tol);
      int o = 0; for (int k = 0; k < r; k++) { int c = run[k] >> 1, m = bn[c]; for (int i = 0; i < m; i++) B[bf[c] + (run[k] & 1 ? m - 1 - i : i)] = S[o + i]; o += m - 1; int j = run[k] & 1 ? C[c].a : C[c].b; if (k + 1 < r && j >= 0) Jn[j] = S[o]; if (round && k == r - 1 && j >= 0) Jn[j] = S[0]; } }
    free(seen); }
  // (the third line's end, exactly on the line it runs into)
  for (int i = 0; i < nc; i++) { if (C[i].a >= 0) B[bf[i]] = Jn[C[i].a]; if (C[i].b >= 0) B[bf[i] + bn[i] - 1] = Jn[C[i].b]; }

  // ---- 5. how far every dot is from each kind's edges, and what it is: which side it's on of the nearest
  float *best = malloc(N * 3 * sizeof(float)), *near = malloc(N * sizeof(float)); uint8_t *lab = malloc(N); for (int i = 0; i < N * 3; i++) best[i] = 1e9f; for (int i = 0; i < N; i++) { near[i] = 1e9f; lab[i] = L[i]; }
  for (int c = 0; c < nc; c++) { const P *p = B + bf[c]; int n = bn[c], ka = C[c].pos, kb = C[c].neg, ring = C[c].a == -3; if (ka < 0) continue;
    for (int i = 0; i + 1 < n; i++) { P a = p[i], b = p[i + 1]; float dx = b.x - a.x, dy = b.y - a.y, l2 = dx * dx + dy * dy; if (l2 < 1e-10f) continue; float l = sqrtf(l2);
      // the way the line faces at each end: halfway between this piece and the next
      P na = { -dy / l, dx / l }, nb = na; int ea = 0, eb = 0; if (i || ring) { P q = i ? p[i - 1] : p[n - 2]; float ux = a.x - q.x, uy = a.y - q.y, ul = hypotf(ux, uy); if (ul > 1e-6f) { na.x += -uy / ul; na.y += ux / ul; } } else ea = 1; if (i + 2 < n || ring) { P q = i + 2 < n ? p[i + 2] : p[1]; float ux = q.x - b.x, uy = q.y - b.y, ul = hypotf(ux, uy); if (ul > 1e-6f) { nb.x += -uy / ul; nb.y += ux / ul; } } else eb = 1;
      int y0 = (int)floorf(fminf(a.y, b.y) - REACH), y1 = (int)ceilf(fmaxf(a.y, b.y) + REACH), x0 = (int)floorf(fminf(a.x, b.x) - REACH), x1 = (int)ceilf(fmaxf(a.x, b.x) + REACH); if (y0 < 0) y0 = 0; if (x0 < 0) x0 = 0; if (y1 >= H) y1 = H - 1; if (x1 >= W) x1 = W - 1;
      for (int y = y0; y <= y1; y++) for (int x = x0; x <= x1; x++) { float rx = x - a.x, ry = y - a.y, t = (rx * dx + ry * dy) / l2; t = t < 0 ? 0 : t > 1 ? 1 : t; float cx = rx - t * dx, cy = ry - t * dy, d = cx * cx + cy * cy; if (d > REACH * REACH) continue; int o = y * W + x;
        if (ka < 3 && d < best[o * 3 + ka]) best[o * 3 + ka] = d; if (kb < 3 && d < best[o * 3 + kb]) best[o * 3 + kb] = d;
        if (d < near[o]) { near[o] = d; if (t <= 0 || t >= 1) { P m = t <= 0 ? na : nb; lab[o] = (t <= 0 ? ea : eb) ? L[o] : cx * m.x + cy * m.y > 0 ? ka : kb; } else lab[o] = dx * ry - dy * rx > 0 ? ka : kb; } } } }
  double moved = 0; for (int i = 0; i < N; i++) { if (lab[i] != was[i]) moved++; for (int k = 0; k < 3; k++) { float d = best[i * 3 + k]; d = d > 1e8f ? 9 : sqrtf(d) * .2014f; float v = 128 + 80 * (lab[i] == k ? d : -d); V[i * 3 + k] = (uint8_t)clampf(floorf(v + .5f), 0, 255); } }
  if (stats) { stats[0] = nc; stats[1] = J.n; stats[2] = used; stats[3] = moved; stats[4] = sliver; stats[5] = speck; }
  free(L); free(was); free(comp); free(stack); free(link); free(cut); free(J.p); free(jl); free(A.p); free(C); free(done); free(thru); free(at); free(an); free(on); free(B); free(B0); free(bf); free(bn); free(Jn); free(run); free(S); free(S0); free(best); free(near); free(lab);
  return 0;
}
