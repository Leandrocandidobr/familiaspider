// The light of President Strike, worked out once on a computer: for the maps,
// what reaches every spot of the walls and floors (luz mapa), and for the
// cover, a whole picture (luz foto). Paths of light, bounced a few times,
// between plain triangles.
//   cc -O3 -march=native -ffast-math -o luz luz.c -lm -lpthread
//   luz mapa cena.bin pontos.bin saida.bin raios saltos
//   luz foto cena.bin camera.bin saida.bin raios saltos [normais.bin]
// cena.bin:   int nt; float sol[3], solCor[3], solRaio, ceu[3], horizonte[3], chao[3];
//             nt × { float p[9], cor[9], brilho[3]; }     (a colour at each corner)
// pontos.bin: int n; n × { float p[3], nrm[3]; }          saida: n × float[4] (rgb, how much was seen from inside)
// normais.bin: nt × { float n[9], brilho[3]; }     (round shapes, and how much each corner shines)
// camera.bin: float olho[3], alvo[3], fov, foco, abertura; int w, h;  saida: w*h × float[4]
#include <math.h>
#include <pthread.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
typedef struct { float x, y, z; } V;
static inline V v(float x, float y, float z) { V r = {x, y, z}; return r; }
static inline V mais(V a, V b) { return v(a.x + b.x, a.y + b.y, a.z + b.z); }
static inline V menos(V a, V b) { return v(a.x - b.x, a.y - b.y, a.z - b.z); }
static inline V vez(V a, float k) { return v(a.x * k, a.y * k, a.z * k); }
static inline V por(V a, V b) { return v(a.x * b.x, a.y * b.y, a.z * b.z); }
static inline float ponto(V a, V b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
static inline V cruz(V a, V b) { return v(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x); }
static inline V um(V a) { float l = ponto(a, a); return l > 0 ? vez(a, 1 / sqrtf(l)) : a; }
typedef struct { V a, e1, e2, n; V cor[3], brilho; } Tri;
typedef struct { V lo, hi; int esq, n; } No;     // n > 0: a leaf, triangles esq..esq+n
static Tri *T; static int NT; static No *N; static int NN; static int *ID;
static V sol, solCor, ceu, horizonte, chaoCor; static float solRaio;
static int *LUZ; static float *LA; static int NL; static float AREA;
enum { POUCAS = 256 }; static float LS[8][POUCAS];     // of each lamp, when there are not many: middle, normal, size, size times brightness
typedef struct { uint64_t s; } R;
static inline float al(R *r) { r->s = r->s * 6364136223846793005ULL + 1442695040888963407ULL; uint32_t x = (uint32_t)(((r->s >> 18) ^ r->s) >> 27), k = r->s >> 59; x = (x >> k) | (x << ((-k) & 31)); return (x >> 8) * (1.f / 16777216.f); }
static float eixo(V a, int i) { return i == 0 ? a.x : i == 1 ? a.y : a.z; }
static V *CEN, *LO, *HI;
static void abre(V *lo, V *hi, V a, V b) { lo->x = fminf(lo->x, a.x); lo->y = fminf(lo->y, a.y); lo->z = fminf(lo->z, a.z); hi->x = fmaxf(hi->x, b.x); hi->y = fmaxf(hi->y, b.y); hi->z = fmaxf(hi->z, b.z); }
static float sup(V lo, V hi) { V d = menos(hi, lo); return d.x < 0 ? 0 : d.x * d.y + d.y * d.z + d.z * d.x; }
static void monta(int no, int de, int n) {
  V lo = v(1e9, 1e9, 1e9), hi = v(-1e9, -1e9, -1e9), cl = lo, ch = hi;
  for (int i = de; i < de + n; i++) { abre(&lo, &hi, LO[ID[i]], HI[ID[i]]); abre(&cl, &ch, CEN[ID[i]], CEN[ID[i]]); }
  N[no].lo = lo; N[no].hi = hi; N[no].esq = de; N[no].n = n;
  if (n <= 3) return;
  int melhorE = -1, melhorB = 0; float melhor = sup(lo, hi) * n;
  for (int e = 0; e < 3; e++) {
    float a = eixo(cl, e), b = eixo(ch, e); if (b - a < 1e-6f) continue;
    enum { B = 16 }; V bl[B], bh[B]; int c[B]; for (int i = 0; i < B; i++) { bl[i] = v(1e9, 1e9, 1e9); bh[i] = v(-1e9, -1e9, -1e9); c[i] = 0; }
    for (int i = de; i < de + n; i++) { int k = (int)((eixo(CEN[ID[i]], e) - a) / (b - a) * B * .9999f); c[k]++; abre(&bl[k], &bh[k], LO[ID[i]], HI[ID[i]]); }
    float d[B]; V l = v(1e9, 1e9, 1e9), h = v(-1e9, -1e9, -1e9); int q = 0;
    for (int i = B - 1; i > 0; i--) { q += c[i]; abre(&l, &h, bl[i], bh[i]); d[i] = sup(l, h) * q; }
    l = v(1e9, 1e9, 1e9); h = v(-1e9, -1e9, -1e9); q = 0;
    for (int i = 0; i < B - 1; i++) { q += c[i]; abre(&l, &h, bl[i], bh[i]); float k = sup(l, h) * q + d[i + 1]; if (q && q < n && k < melhor) { melhor = k; melhorE = e; melhorB = i; } }
  }
  if (melhorE < 0) { if (n <= 12) return; melhorE = 0; melhorB = -1; }
  int m = de; float a = eixo(cl, melhorE), b = eixo(ch, melhorE);
  if (melhorB < 0) m = de + n / 2;
  else for (int i = de; i < de + n; i++) { int k = (int)((eixo(CEN[ID[i]], melhorE) - a) / (b - a) * 16 * .9999f); if (k <= melhorB) { int t = ID[i]; ID[i] = ID[m]; ID[m++] = t; } }
  int f = NN; NN += 2; N[no].esq = f; N[no].n = 0; monta(f, de, m - de); monta(f + 1, m, de + n - m);
}
typedef struct { float t, u, v; int id; } H;
static int bate(V o, V d, float tmax, H *h, int so) {
  V inv = v(1 / d.x, 1 / d.y, 1 / d.z); int p[64], n = 0; p[n++] = 0; h->t = tmax; h->id = -1;
  while (n) {
    No *q = &N[p[--n]];
    float ax = (q->lo.x - o.x) * inv.x, bx = (q->hi.x - o.x) * inv.x, ay = (q->lo.y - o.y) * inv.y, by = (q->hi.y - o.y) * inv.y, az = (q->lo.z - o.z) * inv.z, bz = (q->hi.z - o.z) * inv.z;
    float t0 = fmaxf(fmaxf(fminf(ax, bx), fminf(ay, by)), fmaxf(fminf(az, bz), 0)), t1 = fminf(fminf(fmaxf(ax, bx), fmaxf(ay, by)), fminf(fmaxf(az, bz), h->t));
    if (t0 > t1) continue;
    if (q->n) for (int i = q->esq; i < q->esq + q->n; i++) {
      Tri *t = &T[ID[i]]; V pv = cruz(d, t->e2); float det = ponto(t->e1, pv); if (fabsf(det) < 1e-12f) continue;
      float k = 1 / det; V s = menos(o, t->a); float u = ponto(s, pv) * k; if (u < 0 || u > 1) continue;
      V qv = cruz(s, t->e1); float w = ponto(d, qv) * k; if (w < 0 || u + w > 1) continue;
      float r = ponto(t->e2, qv) * k; if (r > 1e-4f && r < h->t) { h->t = r; h->u = u; h->v = w; h->id = ID[i]; if (so) return 1; }
    } else {
      V dl = menos(vez(mais(N[q->esq].lo, N[q->esq].hi), .5f), o), dr = menos(vez(mais(N[q->esq + 1].lo, N[q->esq + 1].hi), .5f), o);
      if (ponto(dl, d) < ponto(dr, d)) { p[n++] = q->esq + 1; p[n++] = q->esq; } else { p[n++] = q->esq; p[n++] = q->esq + 1; }
    }
  }
  return h->id >= 0;
}
static V ambiente(V d) { if (d.y < 0) return chaoCor; float k = powf(d.y, .45f); return mais(vez(horizonte, 1 - k), vez(ceu, k)); }
static void base(V n, V *a, V *b) { *a = um(fabsf(n.x) > .6f ? cruz(n, v(0, 1, 0)) : cruz(n, v(1, 0, 0))); *b = cruz(n, *a); }
static V cosseno(V n, R *r) { float u = al(r), f = 6.2831853f * al(r), s = sqrtf(u); V a, b; base(n, &a, &b); return um(mais(mais(vez(a, s * cosf(f)), vez(b, s * sinf(f))), vez(n, sqrtf(1 - u)))); }
// What comes straight from the sun and from the lamps, on a white surface.
static V direta(V p, V n, R *r) {
  V s = v(0, 0, 0); H h;
  if (solCor.x + solCor.y + solCor.z > 0) {
    V a, b; base(sol, &a, &b); float f = 6.2831853f * al(r), q = solRaio * sqrtf(al(r)); V d = um(mais(sol, mais(vez(a, q * cosf(f)), vez(b, q * sinf(f))))); float c = ponto(n, d);
    if (c > 0 && !bate(p, d, 1e6, &h, 1)) s = vez(solCor, c);
  }
  if (NL) {
    int lo = 0; float peso;     // which lamp, and one over how likely it was for each unit of its size
    if (NL <= POUCAS) {         // the near ones, and those that face this way, are asked more often
      float w[POUCAS], soma = 0; int n4 = NL;
      for (int i = 0; i < n4; i++) {
        float x = LS[0][i] - p.x, y = LS[1][i] - p.y, z = LS[2][i] - p.z, l2 = x * x + y * y + z * z + 1e-6f, k = 1 / sqrtf(l2), c = (n.x * x + n.y * y + n.z * z) * k, e = -(LS[3][i] * x + LS[4][i] * y + LS[5][i] * z) * k;
        w[i] = e > 0 ? LS[7][i] * (fmaxf(c, 0) + .06f) * (e + .03f) / (l2 + LS[6][i]) : 0; soma += w[i];
      }
      if (soma <= 0) return s;
      float x = al(r) * soma; while (lo < NL - 1 && x >= w[lo]) x -= w[lo++];
      if (w[lo] <= 0) return s;
      peso = LS[6][lo] * soma / w[lo];
    } else { float x = al(r) * AREA; int hi = NL - 1; while (lo < hi) { int m = (lo + hi) / 2; if (LA[m] < x) lo = m + 1; else hi = m; } peso = AREA; }
    Tri *t = &T[LUZ[lo]]; float u = al(r), w = al(r); if (u + w > 1) { u = 1 - u; w = 1 - w; }
    V q = mais(t->a, mais(vez(t->e1, u), vez(t->e2, w))), d = menos(q, p); float l2 = ponto(d, d), l = sqrtf(l2); d = vez(d, 1 / l); float c = ponto(n, d), e = -ponto(t->n, d);
    if (c > 0 && e > 0 && l > .02f && !bate(p, d, l - .01f, &h, 1)) s = mais(s, vez(t->brilho, c * e * peso / (3.14159265f * fmaxf(l2, .02f))));
  }
  return s;
}
static float *NOR;
static V corEm(Tri *t, float u, float w) { return mais(vez(t->cor[0], 1 - u - w), mais(vez(t->cor[1], u), vez(t->cor[2], w))); }
// Light arriving along a ray, after `s` more bounces.
static V vem(V o, V d, int s, int ve, R *r, float *dentro) {
  V soma = v(0, 0, 0), k = v(1, 1, 1);
  for (int i = 0; i <= s; i++) {
    H h; if (!bate(o, d, 1e6, &h, 0)) { soma = mais(soma, por(k, ambiente(d))); break; }
    Tri *t = &T[h.id]; V n = t->n; int atras = ponto(n, d) > 0; if (i == 0 && dentro && atras) *dentro += 1; if (atras) n = vez(n, -1);
    if (ve && i == 0 && !atras) soma = mais(soma, por(k, t->brilho));
    V p = mais(mais(o, vez(d, h.t)), vez(n, 1e-3f));
    if (NOR) {
      float *q = NOR + 12L * h.id, a = 1 - h.u - h.v, g = a * q[9] + h.u * q[10] + h.v * q[11]; V m = um(v(a * q[0] + h.u * q[3] + h.v * q[6], a * q[1] + h.u * q[4] + h.v * q[7], a * q[2] + h.u * q[5] + h.v * q[8])); if (atras) m = vez(m, -1);
      if (ponto(m, n) > .1f && ponto(m, d) < -.02f) n = m;
      float c = 1 + ponto(n, d); if (c < 0) c = 0; float F = .02f + .16f * g * g + (.10f + .75f * g * g) * c * c * c * c * c;
      if (al(r) < F) { V e = menos(d, vez(n, 2 * ponto(d, n))); float ru = .04f + .42f * (1 - g); e = um(mais(e, vez(cosseno(n, r), ru))); if (ponto(e, t->n) * (atras ? -1 : 1) <= 0) break; if (i == s) { if (!bate(p, e, 1e6, &h, 1)) soma = mais(soma, por(k, ambiente(e))); break; } d = e; o = p; if (solCor.x > 0) { float z = ponto(e, sol); H y; if (z > .985f && !bate(p, sol, 1e6, &y, 1)) soma = mais(soma, por(k, vez(solCor, 2.2f * g))); } continue; }
    }
    k = por(k, corEm(t, h.u, h.v)); soma = mais(soma, por(k, direta(p, n, r)));
    if (i == s) break; d = cosseno(n, r); o = p;
  }
  return soma;
}
static float *PT, *SAI; static int NP, RAIOS, SALTOS, W, HH, modo; static V olho, F_, D_, C_; static float tanf_, foco, abertura; static int JAN[4]; // JAN: only this window of the picture, x0,y0,x1,y1
static int prox; static pthread_mutex_t M = PTHREAD_MUTEX_INITIALIZER;
static void *corre(void *x) {
  (void)x;
  for (;;) {
    pthread_mutex_lock(&M); int de = prox; prox += modo ? W : 512; pthread_mutex_unlock(&M); int tudo = modo ? W * HH : NP; if (de >= tudo) return 0;
    if (de % (modo ? W * 64 : 512 * 200) == 0) { fprintf(stderr, "\r%d%%", (int)(100.0 * de / tudo)); }
    int ate = de + (modo ? W : 512); if (ate > tudo) ate = tudo;
    for (int i = de; i < ate; i++) {
      if (modo && JAN[2] && (i % W < JAN[0] || i % W >= JAN[2] || i / W < JAN[1] || i / W >= JAN[3])) continue;
      R r = {(uint64_t)i * 7919 + 12345}; al(&r); al(&r); V s = v(0, 0, 0); float dentro = 0;
      if (!modo) {
        V p = v(PT[6 * i], PT[6 * i + 1], PT[6 * i + 2]), n = v(PT[6 * i + 3], PT[6 * i + 4], PT[6 * i + 5]); p = mais(p, vez(n, .004f));
        for (int k = 0; k < RAIOS; k++) { s = mais(s, direta(p, n, &r)); s = mais(s, vem(p, cosseno(n, &r), SALTOS - 1, 0, &r, &dentro)); }
      } else {
        for (int k = 0; k < RAIOS; k++) {
          float X = ((i % W + al(&r)) / W * 2 - 1) * tanf_ * W / HH, Y = (1 - (i / W + al(&r)) / HH * 2) * tanf_; V d = um(mais(F_, mais(vez(D_, X), vez(C_, Y)))), o = olho;
          if (abertura > 0) { V f = mais(olho, vez(d, foco / ponto(d, F_))); float a = 6.2831853f * al(&r), q = abertura * sqrtf(al(&r)); o = mais(olho, mais(vez(D_, q * cosf(a)), vez(C_, q * sinf(a)))); d = um(menos(f, o)); }
          H h; if (bate(o, d, 1e6, &h, 0)) dentro += 1; V c = vem(o, d, SALTOS, 1, &r, 0); float m = fmaxf(c.x, fmaxf(c.y, c.z)); if (m > 12) c = vez(c, 12 / m); s = mais(s, c);
        }
      }
      SAI[4 * i] = s.x / RAIOS; SAI[4 * i + 1] = s.y / RAIOS; SAI[4 * i + 2] = s.z / RAIOS; SAI[4 * i + 3] = dentro / RAIOS;
    }
  }
}
static void le(FILE *f, void *p, size_t n) { if (fread(p, 1, n, f) != n) { fprintf(stderr, "arquivo curto\n"); exit(1); } }
int main(int c, char **a) {
  if (c < 7) return 2; modo = !strcmp(a[1], "foto"); if (getenv("JANELA")) sscanf(getenv("JANELA"), "%d,%d,%d,%d", JAN, JAN + 1, JAN + 2, JAN + 3); RAIOS = atoi(a[5]); SALTOS = atoi(a[6]);
  FILE *f = fopen(a[2], "rb"); float g[16]; le(f, &NT, 4); le(f, g, 64); sol = um(v(g[0], g[1], g[2])); solCor = v(g[3], g[4], g[5]); solRaio = g[6]; ceu = v(g[7], g[8], g[9]); horizonte = v(g[10], g[11], g[12]); chaoCor = v(g[13], g[14], g[15]);
  T = malloc(sizeof(Tri) * NT); CEN = malloc(sizeof(V) * NT); LO = malloc(sizeof(V) * NT); HI = malloc(sizeof(V) * NT); ID = malloc(4 * NT); N = malloc(sizeof(No) * (2 * NT + 2)); LUZ = malloc(4 * NT); LA = malloc(4 * NT);
  for (int i = 0; i < NT; i++) {
    float q[21]; le(f, q, 84); V p = v(q[0], q[1], q[2]), b = v(q[3], q[4], q[5]), d = v(q[6], q[7], q[8]); Tri *t = &T[i]; t->a = p; t->e1 = menos(b, p); t->e2 = menos(d, p); V x = cruz(t->e1, t->e2); float ar = sqrtf(ponto(x, x)) / 2; t->n = um(x);
    for (int k = 0; k < 3; k++) t->cor[k] = v(q[9 + 3 * k], q[10 + 3 * k], q[11 + 3 * k]); t->brilho = v(q[18], q[19], q[20]);
    if (q[18] + q[19] + q[20] > 0) {
      if (NL < POUCAS) { V m = vez(mais(p, mais(b, d)), 1 / 3.f); float z[8] = {m.x, m.y, m.z, t->n.x, t->n.y, t->n.z, ar, ar * (q[18] + q[19] + q[20])}; for (int k = 0; k < 8; k++) LS[k][NL] = z[k]; }
      AREA += ar; LUZ[NL] = i; LA[NL++] = AREA;
    }
    LO[i] = v(fminf(p.x, fminf(b.x, d.x)), fminf(p.y, fminf(b.y, d.y)), fminf(p.z, fminf(b.z, d.z))); HI[i] = v(fmaxf(p.x, fmaxf(b.x, d.x)), fmaxf(p.y, fmaxf(b.y, d.y)), fmaxf(p.z, fmaxf(b.z, d.z))); CEN[i] = vez(mais(LO[i], HI[i]), .5f); ID[i] = i;
  }
  fclose(f); NN = 1; monta(0, 0, NT);
  if (modo && c > 7) { f = fopen(a[7], "rb"); NOR = malloc(48L * NT); le(f, NOR, 48L * NT); fclose(f); }
  f = fopen(a[3], "rb"); int tudo;
  if (!modo) { le(f, &NP, 4); PT = malloc(24L * NP); le(f, PT, 24L * NP); tudo = NP; }
  else { float q[9]; int w[2]; le(f, q, 36); le(f, w, 8); W = w[0]; HH = w[1]; olho = v(q[0], q[1], q[2]); F_ = um(menos(v(q[3], q[4], q[5]), olho)); D_ = um(cruz(F_, v(0, 1, 0))); C_ = cruz(D_, F_); tanf_ = tanf(q[6] * .00872665f); foco = q[7]; abertura = q[8]; tudo = W * HH; }
  fclose(f); SAI = calloc(tudo, 16); pthread_t th[8]; int nt = getenv("FIOS") ? atoi(getenv("FIOS")) : 2;
  for (int i = 0; i < nt; i++) pthread_create(&th[i], 0, corre, 0); for (int i = 0; i < nt; i++) pthread_join(th[i], 0);
  f = fopen(a[4], "wb"); fwrite(SAI, 16, tudo, f); fclose(f); fprintf(stderr, "\r%d triângulos, %d luzes, %d pontos\n", NT, NL, tudo); return 0;
}
