// Mundo: relieve, suelo, edificios, mar y vegetación a partir de datos reales.
import * as T0 from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';
import { LIV, RADIO, alivianar, soltarCopia } from './aparato.js';
const T = alivianar(T0);
export { T };
export const rnd = s => { let x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const dec = (s, A) => new A(Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer);
const img = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
export const M = { calles: [], manzanas: [], edif: [], nodos: new Map(), arboles: [], antes: [] };
const TILE = 200, SUP = 600, BLD = 400;

export async function cargar(progreso) {
  progreso(.05, 'Leyendo relieve y satélite');
  const [r, hi, sat] = await Promise.all([fetch('datos/city.json').then(r => r.json()), img('datos/height.png'), img('datos/sat.jpg')]);
  progreso(.45, 'Levantando los cerros');
  [M.x0, M.x1, M.z0, M.z1, M.c] = r.ext; M.w = (M.x1 - M.x0) / M.c; M.h = (M.z1 - M.z0) / M.c; M.sat = sat;
  const c = document.createElement('canvas'); c.width = M.w; c.height = M.h;
  const g = c.getContext('2d', { willReadFrequently: true, colorSpace: 'srgb' }); g.drawImage(hi, 0, 0);
  const d = g.getImageData(0, 0, M.w, M.h).data; M.H = new Float32Array(M.w * M.h);
  for (let i = 0; i < M.H.length; i++) M.H[i] = (d[i * 4] * 256 + d[i * 4 + 1]) / 50 - 20;
  if (r.cav) { r.cav.agua.unshift([376.3, 1441.9], [392.3, 1490], [406, 1522], [422, 1558.9], [432.8, 1590], [453.4, 1645], [471.8, 1695.6]); nivelarPlaya(r.cav.agua); subirPaseo(); } // la playa parte en el sector norte
  { const w = M.w + 1, h = M.h + 1, H = M.H; M.V = new Float32Array(w * h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const a = Math.max(0, i - 1), b = Math.min(M.w - 1, i), c = Math.max(0, j - 1), d = Math.min(M.h - 1, j); M.V[j * w + i] = (H[c * M.w + a] + H[c * M.w + b] + H[d * M.w + a] + H[d * M.w + b]) / 4; } }
  // calles
  const s = dec(r.s, Int32Array); let i = 0; M.nombres = r.names; M.paseo = r.paseo; M.cav = r.cav;
  while (i < s.length) {
    const n = s[i + 3], p = []; for (let k = 0; k < n; k++) p.push([s[i + 4 + k * 2] / 4, s[i + 5 + k * 2] / 4]);
    const nom = r.names[s[i]]; let L = 0; const ac = [0];
    for (let k = 1; k < n; k++) ac.push(L += Math.hypot(p[k][0] - p[k - 1][0], p[k][1] - p[k - 1][1]));
    M.calles.push({ id: M.calles.length, nom, hw: s[i + 1] === 28 && !(s[i + 2] & 2) ? 3.4 : s[i + 1] / 10, dual: s[i + 2] & 1, p, L, ac, ped: !!(s[i + 2] & 2) });
    i += 4 + n * 2;
  }
  enderezar();
  const kn = p => Math.round(p[0] / 3) + ',' + Math.round(p[1] / 3);
  for (const q of M.calles) for (const e of [0, 1]) {
    const p = e ? q.p[q.p.length - 1] : q.p[0], k = kn(p); if (!M.nodos.has(k)) M.nodos.set(k, { k, p, a: [] });
    M.nodos.get(k).a.push([q, e]); q[e ? 'n1' : 'n0'] = M.nodos.get(k);
  }
  const b = dec(r.k, Int32Array); i = 0;
  while (i < b.length) {
    const p = [], n = b[i + 2]; let a = 0; for (let k = 0; k < n; k++) p.push([b[i] + b[i + 3 + k * 2] / 4, b[i + 1] + b[i + 4 + k * 2] / 4]);
    for (let k = 0; k < n; k++) { const u = p[k], v = p[(k + 1) % n]; a += u[0] * v[1] - v[0] * u[1]; }
    M.manzanas.push({ p, a: Math.abs(a / 2) }); i += 3 + n * 2;
  }
  const e = dec(r.b, Int16Array); i = 0;
  while (i < e.length) {
    const n = e[i + 5], p = []; for (let k = 0; k < n; k++) p.push([e[i] + e[i + 6 + k * 2] / 10, e[i + 1] + e[i + 7 + k * 2] / 10]);
    M.edif.push({ x: e[i], z: e[i + 1], h: e[i + 2] / 10, t: e[i + 3], c: e[i + 4] & 0xffff, p }); i += 6 + n * 2;
  }
  const t = dec(r.t, Int32Array); for (i = 0; i < t.length; i += 2) { const h = Math.sin(t[i] * 12.9898 + t[i + 1] * 78.233) * 43758.5453; if (h - Math.floor(h) < .1) M.arboles.push([t[i] / 4, t[i + 1] / 4]); } // ciudad del desierto: solo uno de cada diez
  for (const f of M.antes) f(); indexar(); progreso(.7, 'Trazando las calles');
}
// las calles que cruzan el Paseo Baquedano pasan en una sola línea recta, sin quiebres dentro del paseo
function enderezar() {
  const XO = 18, XE = 68, igual = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < .3, medir = c => { c.ac = [0]; c.L = 0; for (let k = 1; k < c.p.length; k++) c.ac.push(c.L += Math.hypot(c.p[k][0] - c.p[k - 1][0], c.p[k][1] - c.p[k - 1][1])); };
  const corte = (c, x) => { for (let k = 1; k < c.p.length; k++) { const a = c.p[k - 1], b = c.p[k]; if (a[0] !== b[0] && (a[0] - x) * (b[0] - x) <= 0) return [x, a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0])]; } return null; };
  const punta = c => [c.p[0], c.p[c.p.length - 1]].find(q => q[0] > 35 && q[0] < 55 && q[1] > 100 && q[1] < 880), V = M.calles.filter(c => !c.ped && c.hw > 2.5 && punta(c));
  for (const o of V) { const n = punta(o), A = corte(o, XO); if (!A) continue; const e = V.find(q => q !== o && igual(punta(q), n) && corte(q, XE)); if (!e) continue;
    const B = corte(e, XE), viejo = [...n], N = [viejo[0], A[1] + (B[1] - A[1]) * (viejo[0] - XO) / (XE - XO)];
    for (const [c, X] of [[o, A], [e, B]]) { const alFinal = igual(c.p[c.p.length - 1], viejo), q = c.p.filter(u => u[0] <= XO || u[0] >= XE); c.p = alFinal ? [...q, X, [...N]] : [[...N], X, ...q]; medir(c); }
    for (const c of M.calles) if (c.ped) { let t = 0; for (const k of [0, c.p.length - 1]) if (igual(c.p[k], viejo)) { c.p[k] = [...N]; t = 1; } if (t) medir(c); } }
}
// la orilla de Cavancha se traza con su línea de agua real: pendiente pareja en vez de los escalones del modelo de relieve
function nivelarPlaya(q) {
  const xs = q.map(u => u[0]), zs = q.map(u => u[1]), i0 = Math.floor((Math.min(...xs) - 110 - M.x0) / M.c), i1 = Math.ceil((Math.max(...xs) + 110 - M.x0) / M.c), j0 = Math.floor((zs[0] - M.z0) / M.c), j1 = Math.ceil((Math.max(...zs) + 90 - M.z0) / M.c);
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
    const x = M.x0 + (i + .5) * M.c, z = M.z0 + (j + .5) * M.c; let D = 1e9, lado = 0, punta = 0;
    for (let k = 0; k < q.length - 1; k++) { const [ax, az] = q[k], dx = q[k + 1][0] - ax, dz = q[k + 1][1] - az, L = Math.hypot(dx, dz), u = ((x - ax) * dx + (z - az) * dz) / (L * L), t = Math.max(0, Math.min(1, u)), d = Math.hypot(x - ax - dx * t, z - az - dz * t); if (d < D) { D = d; lado = (x - ax) * dz - (z - az) * dx > 0 ? 1 : -1; punta = k === 0 && u < 0 ? -u * L : k === q.length - 2 && u > 1 ? (u - 1) * L : 0; } }
    const f = Math.max(0, Math.min(1, (90 - D) / 40)) * Math.max(0, 1 - punta / 30), k = j * M.w + i; if (f > 0) M.H[k] += (lado * D * (lado > 0 ? .05 : .045) - M.H[k]) * f;
  }
}
// el paseo del norte de Cavancha queda en alto sobre la arena y baja de a poco hacia el sur
function subirPaseo() { const q = [[410, 1428], [416.5, 1439], [422.3, 1450], [429, 1463], [439, 1479], [452, 1500]]; for (let j = Math.floor((1425 - M.z0) / M.c); j <= (1505 - M.z0) / M.c; j++) for (let i = Math.floor((400 - M.x0) / M.c); i <= (490 - M.x0) / M.c; i++) { const x = M.x0 + (i + .5) * M.c, z = M.z0 + (j + .5) * M.c, k = j * M.w + i; let n = 1; while (n < 5 && q[n][1] < z) n++; const a = q[n - 1], b = q[n], g = a[0] + (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]), w = Math.max(0, Math.min(1, ((x - g) * .86 + 1) / 6)), o = 6.4 - Math.max(0, z - 1432) * .048; if (w > 0 && M.H[k] < o) M.H[k] += (o - M.H[k]) * w; } }
export function alt(x, z) { // misma triangulación que la malla del suelo
  const u = Math.max(0, Math.min(M.w - .001, (x - M.x0) / M.c)), v = Math.max(0, Math.min(M.h - .001, (z - M.z0) / M.c)), i = u | 0, j = v | 0, a = u - i, b = v - j, w = M.w + 1, k = j * w + i, V = M.V;
  return a + b < 1 ? V[k] + a * (V[k + 1] - V[k]) + b * (V[k + w] - V[k]) : V[k + w + 1] + (1 - a) * (V[k + w] - V[k + w + 1]) + (1 - b) * (V[k + 1] - V[k + w + 1]);
}
// ---------- índices espaciales
const cel = (m, x, z, v) => { const k = x + z * 10000; let a = m.get(k); if (!a) m.set(k, a = []); a.push(v); };
const EG = 20, EM = new Map(), SM = new Map(), TS = new Map(), TB = new Map();
export function muro(a, b, top) { // arista sólida; el exterior queda a la izquierda
  const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz); if (l < .05) return;
  const e = { ax: a[0], az: a[1], dx, dz, l2: l * l, nx: -dz / l, nz: dx / l, top };
  const x0 = Math.floor(Math.min(a[0], b[0]) / EG), x1 = Math.floor(Math.max(a[0], b[0]) / EG), z0 = Math.floor(Math.min(a[1], b[1]) / EG), z1 = Math.floor(Math.max(a[1], b[1]) / EG);
  for (let i = x0; i <= x1; i++) for (let j = z0; j <= z1; j++) cel(EM, i, j, e);
}
const PM = new Map(); export function pisable(p, top) { const r = rango(p, EG, 0), q = { p, top }; for (let i = r[0]; i <= r[1]; i++) for (let j = r[2]; j <= r[3]; j++) cel(PM, i, j, q); }
export function techo(x, z, lim = 1e9) { // techo más alto bajo ese punto sin pasar de lim
  let m = -1e9; for (const { p, top } of PM.get(Math.floor(x / EG) + Math.floor(z / EG) * 10000) || []) { if (top > lim || top <= m) continue; let d = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const a = p[i], b = p[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) d = !d; } if (d) m = top; } return m;
}
export function pared(x, z, nx, nz, y, l = 1.3) { // muro que se tiene al frente, mirando contra la normal
  let best = null, D = l; const X = x - nx * l, Z = z - nz * l, dx = X - x, dz = Z - z;
  for (const [cx, cz] of [[x, z], [X, Z]]) for (const e of EM.get(Math.floor(cx / EG) + Math.floor(cz / EG) * 10000) || []) { if (e.top <= y + .35 || e.nx * nx + e.nz * nz < .2) continue; const den = dx * e.dz - dz * e.dx; if (Math.abs(den) < 1e-6) continue; const t = ((e.ax - x) * e.dz - (e.az - z) * e.dx) / den, u = ((e.ax - x) * dz - (e.az - z) * dx) / den; if (t > -.3 && t * l < D && u >= 0 && u <= 1) { D = t * l; best = { d: D, nx: e.nx, nz: e.nz, top: e.top, e, u }; } }
  return best;
}
export function solido(p, top) { pisable(p, top); let a = 0; p.forEach((u, i) => { const v = p[(i + 1) % p.length]; a += u[0] * v[1] - v[0] * u[1]; }); if (a > 0) p = [...p].reverse(); p.forEach((u, i) => muro(u, p[(i + 1) % p.length], top)); }
function rango(p, s, m) { let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (const q of p) { a = Math.min(a, q[0]); b = Math.max(b, q[0]); c = Math.min(c, q[1]); d = Math.max(d, q[1]); } return [Math.floor((a - m) / s), Math.floor((b + m) / s), Math.floor((c - m) / s), Math.floor((d + m) / s)]; }
function indexar() {
  for (const b of M.edif) { b.y = alt(b.x, b.z); b.top = b.y + b.h; pisable(b.p, b.top); b.p.forEach((u, i) => muro(u, b.p[(i + 1) % b.p.length], b.top)); }
  for (const c of M.calles) {
    let r = rango(c.p, TILE, 12); for (let i = r[0]; i <= r[1]; i++) for (let j = r[2]; j <= r[3]; j++) cel(TS, i, j, c);
    r = rango(c.p, 100, 5); for (let i = r[0]; i <= r[1]; i++) for (let j = r[2]; j <= r[3]; j++) cel(SM, i, j, c);
  }
  for (const b of M.manzanas) { const r = rango(b.p, TILE, 3); for (let i = r[0]; i <= r[1]; i++) for (let j = r[2]; j <= r[3]; j++) cel(TB, i, j, b); }
}
export function chocar(o, r, y = -1e9) { // empuja un círculo fuera de los muros; devuelve la normal del golpe
  let hit = null; const ci = Math.floor(o.x / EG), cj = Math.floor(o.z / EG);
  for (let i = ci - 1; i <= ci + 1; i++) for (let j = cj - 1; j <= cj + 1; j++) for (const e of EM.get(i + j * 10000) || []) {
    if (e.top <= y + .35) continue; const px = o.x - e.ax, pz = o.z - e.az, t = Math.max(0, Math.min(1, (px * e.dx + pz * e.dz) / e.l2));
    const qx = px - e.dx * t, qz = pz - e.dz * t, d = Math.hypot(qx, qz); if (d >= r) continue;
    const s = px * e.nx + pz * e.nz; if (s < -r) continue;
    let nx, nz, m; if (s >= 0 && d > .001) { nx = qx / d; nz = qz / d; m = r - d; } else if (t > 0 && t < 1) { nx = e.nx; nz = e.nz; m = r - s; } else continue;
    o.x += nx * m; o.z += nz * m; hit = { nx, nz, top: e.top };
  }
  return hit;
}
export function visible(x, y, z, X, Y, Z) { // fracción del rayo libre de edificios (cámara)
  let best = 1; const dx = X - x, dz = Z - z, seen = new Set();
  for (let s = 0; s <= 1; s += .2) for (const e of EM.get(Math.floor((x + dx * s) / EG) + Math.floor((z + dz * s) / EG) * 10000) || []) {
    if (seen.has(e)) continue; seen.add(e); const den = dx * e.dz - dz * e.dx; if (Math.abs(den) < 1e-6) continue;
    const t = ((e.ax - x) * e.dz - (e.az - z) * e.dx) / den, u = ((e.ax - x) * dz - (e.az - z) * dx) / den;
    if (t > 0 && t < best && u >= 0 && u <= 1 && y + (Y - y) * t < e.top) best = t;
  }
  return best;
}
export function calleCerca(x, z, f = () => true, R = 1) {
  let best = null, bd = 1e9; const ci = Math.floor(x / 100), cj = Math.floor(z / 100);
  for (let i = ci - R; i <= ci + R; i++) for (let j = cj - R; j <= cj + R; j++) for (const c of SM.get(i + j * 10000) || []) {
    if (!f(c)) continue;
    for (let k = 1; k < c.p.length; k++) {
      const a = c.p[k - 1], b = c.p[k], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1)));
      const qx = a[0] + dx * t, qz = a[1] + dz * t, d = Math.hypot(x - qx, z - qz); if (d < bd) { bd = d; best = { c, x: qx, z: qz, d, ang: Math.atan2(dx, dz), s: c.ac[k - 1] + t * (c.ac[k] - c.ac[k - 1]) }; }
    }
  }
  return best;
}
export function enCalle(c, s) { let k = 1; while (k < c.p.length - 1 && c.ac[k] < s) k++; const t = (s - c.ac[k - 1]) / (c.ac[k] - c.ac[k - 1] || 1), a = c.p[k - 1], b = c.p[k]; return { x: a[0] + (b[0] - a[0]) * t, z: a[1] + (b[1] - a[1]) * t, ang: Math.atan2(b[0] - a[0], b[1] - a[1]) }; }
export const callesEn = (i, j) => SM.get(i + j * 10000) || [];

// ---------- suelo
const camino = (g, p, ox, oz, s, cierra) => { g.beginPath(); p.forEach((q, i) => g[i ? 'lineTo' : 'moveTo']((q[0] - ox) * s, (q[1] - oz) * s)); if (cierra) g.closePath(); };
const enPaseo = c => c.enP ??= !!c.ped && /BAQUEDANO/i.test(c.nom) && c.p.every(q => q[0] < 60 && q[1] > 40 && q[1] < 908); // el Paseo Baquedano lleva su propio pavimento encima
let grano;
function hacerGrano() { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), d = g.createImageData(256, 256); for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 11; } g.putImageData(d, 0, 0); return c; }
function pintar(g, ox, oz, tam, px, det) {
  const s = px / tam; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  { // ampliar la foto base en dos pasos: el primero cuida la suavidad y el segundo es rápido (de una sola vez tardaba unos 100 ms)
    const n = 192, b = pintar.b ??= document.createElement('canvas'), k = n / (n - 8), t = tam * k, o = (t - tam) / 2; b.width = b.height = n; const f = b.getContext('2d'); f.imageSmoothingQuality = 'high'; f.fillStyle = '#8f8a80'; f.fillRect(0, 0, n, n);
    f.drawImage(M.sat, (ox - o - M.x0) / M.c, (oz - o - M.z0) / M.c, t / M.c, t / M.c, 0, 0, n, n); g.imageSmoothingQuality = 'medium'; g.drawImage(b, 4, 4, n - 8, n - 8, 0, 0, px, px); }
  if (!det) return;
  const st = [], bl = []; // la baldosa puede tocar varias celdas del índice
  for (let i = Math.floor(ox / TILE); i <= Math.floor((ox + tam - .01) / TILE); i++) for (let j = Math.floor(oz / TILE); j <= Math.floor((oz + tam - .01) / TILE); j++) { for (const c of TS.get(i + j * 10000) || []) if (!st.includes(c) && !enPaseo(c)) st.push(c); for (const b of TB.get(i + j * 10000) || []) if (!bl.includes(b)) bl.push(b); }
  g.lineJoin = g.lineCap = 'round';
  g.strokeStyle = '#8f8a80'; for (const c of st) { camino(g, c.p, ox, oz, s); g.lineWidth = (c.hw * 2 + 4.6) * s; g.stroke(); }
  for (const b of bl) { if (b.a > 60000) continue; g.save(); camino(g, b.p, ox, oz, s, 1); g.clip(); if (b.centro ??= b.p.every(u => u[0] > -110 && u[0] < 250 && u[1] > 55 && u[1] < 935)) { g.fillStyle = '#a7a297'; g.fill(); g.restore(); continue; } // centro histórico: vereda pareja hasta las fachadas
    g.globalAlpha = .55; g.fillStyle = '#a5937b'; g.fill(); g.globalAlpha = 1; g.strokeStyle = '#a7a297'; g.lineWidth = 5 * s; g.stroke(); g.restore(); }
  st.sort((a, b) => (b.ped - a.ped) || a.hw - b.hw); // primero paseos y pasajes; las calles principales quedan encima
  for (const c of st) { camino(g, c.p, ox, oz, s); g.strokeStyle = '#d3cec2'; g.lineWidth = (c.hw * 2 + .44) * s; g.stroke(); }
  const nudos = new Set(); for (const c of st) if (!c.ped) { nudos.add(c.n0); nudos.add(c.n1); }
  const esq = []; for (const n of nudos) for (const q of n.esq ??= esquinas(n)) esq.push(q);
  const curva = q => { g.beginPath(); q.forEach(([x, z], i) => { if (!i) g.moveTo((x - ox) * s, (z - oz) * s); else if (i === 1) g.quadraticCurveTo((q[3][0] - ox) * s, (q[3][1] - oz) * s, (q[1][0] - ox) * s, (q[1][1] - oz) * s); }); };
  g.strokeStyle = '#d3cec2'; g.lineWidth = .44 * s; for (const { q } of esq) { curva(q); g.stroke(); }
  for (const c of st) { camino(g, c.p, ox, oz, s); g.strokeStyle = c.ped ? '#a89a86' : c.hw < 2.7 ? '#5b5854' : '#393a3e'; g.lineWidth = c.hw * 2 * s; g.stroke(); }
  for (const c of st) if (!c.ped) { camino(g, c.p, ox, oz, s); g.strokeStyle = c.hw < 2.7 ? '#66635f' : '#45464a'; g.lineWidth = (c.hw * 2 - .5) * s; g.stroke(); } // cuneta más oscura junto a la solera
  for (const { q, f } of esq) { curva(q); g.lineTo((q[2][0] - ox) * s, (q[2][1] - oz) * s); g.closePath(); g.fillStyle = f; g.fill(); }
  g.lineCap = 'butt';
  for (const c of st) if (rodada(c)) { // huella de ruedas, parches y tapas de cámara
    for (let u = 9; u < c.L - 9; u += 4) { const a = enCalle(c, u), b = enCalle(c, Math.min(u + 4.05, c.L - 9)); if (a.x < ox - 8 || a.x > ox + tam + 8 || a.z < oz - 8 || a.z > oz + tam + 8) continue; const k = Math.cos(a.ang), m = -Math.sin(a.ang), kb = Math.cos(b.ang), mb = -Math.sin(b.ang), L = (o, w, col) => { g.strokeStyle = col; g.lineWidth = w * s; g.beginPath(); g.moveTo((a.x + k * o - ox) * s, (a.z + m * o - oz) * s); g.lineTo((b.x + kb * o - ox) * s, (b.z + mb * o - oz) * s); g.stroke(); };
      for (const l of [-1, 1]) for (const e of [-.75, .75]) L(l * c.hw / 2 + e, .55, 'rgba(24,24,28,.13)'); const f = rnd(a.x * 1.3 + a.z * 2.1); if (f < .07) L((f * 28 - 1) * (c.hw - 1.4), 1.3 + f * 8, 'rgba(38,38,42,.4)'); else if (f > .94) { g.beginPath(); g.arc((a.x + k * c.hw * .45 - ox) * s, (a.z + m * c.hw * .45 - oz) * s, .36 * s, 0, 7); g.fillStyle = '#2f3033'; g.fill(); g.strokeStyle = '#6a6863'; g.lineWidth = .08 * s; g.stroke(); } } }
  for (const c of st) {
    if (c.ped) { g.strokeStyle = '#8d7d69'; g.setLineDash([.12 * s, 1.1 * s]); camino(g, c.p, ox, oz, s); g.lineWidth = c.hw * 1.96 * s; g.stroke(); g.setLineDash([]); g.strokeStyle = '#5b5148'; for (const o of [-.6, .6]) { g.save(); const a = enCalle(c, c.L / 2).ang; g.translate(Math.cos(a) * o * s, -Math.sin(a) * o * s); camino(g, c.p, ox, oz, s); g.lineWidth = .1 * s; g.stroke(); g.restore(); } continue; }
    if (c.hw < 2.7) continue; const P = c.marcas ??= marcas(c); g.strokeStyle = 'rgba(243,241,234,.94)'; g.setLineDash([]);
    for (const [x1, z1, x2, z2, w, cebra] of P) { if (cebra) g.setLineDash([.5 * s, .5 * s]); g.lineWidth = w * s; g.beginPath(); g.moveTo((x1 - ox) * s, (z1 - oz) * s); g.lineTo((x2 - ox) * s, (z2 - oz) * s); g.stroke(); if (cebra) g.setLineDash([]); }
  }
  g.fillStyle = g.createPattern(grano, 'repeat'); g.fillRect(0, 0, px, px);
}
const alEje = (x, z, c) => { let D = 1e9; for (let i = 1; i < c.p.length; i++) { const a = c.p[i - 1], b = c.p[i], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); D = Math.min(D, Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t)); } return D; };
const rodada = c => !c.ped && c.hw >= 2.7, sobre = (x, z, no, m = .25) => { for (const q of callesEn(Math.floor(x / 100), Math.floor(z / 100))) if (rodada(q) && !no.includes(q) && alEje(x, z, q) < q.hw + m) return true; return false; };
// pintura de una calle: parte donde termina el cruce, medido contra las calles que de verdad lo cortan
function marcas(c) {
  const R = [], ini = [], pasos = [];
  for (const e of [0, 1]) { const n = e ? c.n1 : c.n0, O = n.a.map(q => q[0]).filter(q => q !== c && rodada(q)); let t = 0; if (c.anillo) { ini.push(0); pasos.push(false); continue; } if (O.length > 1) while (t < Math.min(26, c.L / 2)) { const p = enCalle(c, e ? c.L - t : t); if (O.every(q => alEje(p.x, p.z, q) > q.hw + 1)) break; t += .5; } ini.push(t); pasos.push(O.length > 1); }
  const util = c.L - ini[0] - ini[1], cont = [c]; for (const n of [c.n0, c.n1]) for (const [q] of n.a) if (n.a.filter(a => rodada(a[0])).length === 2) cont.push(q);
  for (const e of [0, 1]) { if (!pasos[e] || util < 17) continue; const d = ini[e] + 3, p = enCalle(c, e ? c.L - d : d), k = Math.cos(p.ang), m = -Math.sin(p.ang), h = c.hw - .35; if (sobre(p.x, p.z, cont, .6) || sobre(p.x + k * h, p.z + m * h, cont, .2) || sobre(p.x - k * h, p.z - m * h, cont, .2)) continue; R.push([p.x - k * h, p.z - m * h, p.x + k * h, p.z + m * h, 3, 1]); ini[e] += 5.4;
    if (!c.dual) { const q = enCalle(c, e ? c.L - ini[e] - .4 : ini[e] + .4), l = e ? -1 : 1; R.push([q.x + k * l * .25, q.z + m * l * .25, q.x + k * l * h, q.z + m * l * h, .4]); } ini[e] += 2; }
  if (c.flechas && c.s1) { // avenida de un solo sentido: líneas de borde, línea de detención y flechas en cada pista
    const pt = (u, o) => { const q = enCalle(c, u); return [q.x + Math.cos(q.ang) * o, q.z - Math.sin(q.ang) * o]; }, li = (u0, o0, u1, o1, w) => { const a = pt(u0, o0), b = pt(u1, o1); R.push([...a, ...b, w]); }, A = ini[0], Z = c.L - ini[1], d = c.s1;
    for (let u = A; u < Z - .5; u += 4) for (const o of [-1, 1]) li(u, o * (c.hw - .32), Math.min(Z, u + 4), o * (c.hw - .32), .12);
    const fin = d > 0 ? 1 : 0; if (pasos[fin] && Z - A > 20) { const u = d > 0 ? Z + .9 : A - .9; li(u, -(c.hw - .4), u, c.hw - .4, .4); }
    const flecha = (u, o) => { li(u, o, u + d * 2.6, o, .16); for (const e of [-1, 1]) for (const k of [0, .16, .32]) li(u + d * (3.7 - k), o, u + d * (2.5 - k * .4), o + e * .42, .14); };
    if (Z - A > 30) for (let k = 0, n = Math.max(1, Math.round((Z - A) / 75)); k < n; k++) for (const o of [-.49, .49]) flecha(d > 0 ? Z - 9 - k * 75 : A + 9 + k * 75, o * c.hw); }
  for (let s = ini[0] + .6; s + 2.6 < c.L - ini[1]; s += 6.6) { const a = enCalle(c, s), b = enCalle(c, s + 2.6); if (a.z > 80 && a.z < 902 && a.x > 31 && a.x < 57 || sobre(a.x, a.z, cont) || sobre(b.x, b.z, cont)) continue; R.push([a.x, a.z, b.x, b.z, .16]); }
  return R;
}
// ¿el punto cae en un paso de cebra o en la vereda que lo prolonga hasta ext metros?
export function cebraCerca(x, z, ext = 4, lado = 2.3) { for (const c of callesEn(Math.floor(x / 100), Math.floor(z / 100))) { if (!rodada(c)) continue; for (const [x1, z1, x2, z2, , cebra] of c.marcas ??= marcas(c)) { if (!cebra) continue; const L = Math.hypot(x2 - x1, z2 - z1), dx = (x2 - x1) / L, dz = (z2 - z1) / L, t = (x - x1) * dx + (z - z1) * dz; if (t > -ext && t < L + ext && Math.abs((x - x1) * dz - (z - z1) * dx) < lado) return true; } } return false; }
// esquinas redondeadas entre cada par de calles vecinas del cruce
function esquinas(n) {
  const A = n.a.filter(([c]) => !c.ped && c.L > 7).map(([c, e]) => { const p = enCalle(c, e ? c.L - Math.min(6, c.L / 2) : Math.min(6, c.L / 2)), dx = p.x - n.p[0], dz = p.z - n.p[1], l = Math.hypot(dx, dz) || 1; return { x: dx / l, z: dz / l, w: c.hw, a: Math.atan2(dz, dx) }; }).sort((a, b) => a.a - b.a), R = []; if (A.length < 2) return R;
  A.forEach((a, i) => { const b = A[(i + 1) % A.length]; let f = b.a - a.a; if (f <= 0) f += 2 * Math.PI; if (f < .6 || f > 2.7) return; const ax = n.p[0] - a.z * a.w, az = n.p[1] + a.x * a.w, bx = n.p[0] + b.z * b.w, bz = n.p[1] - b.x * b.w, den = a.x * b.z - a.z * b.x; if (Math.abs(den) < .2) return; const t = ((bx - ax) * b.z - (bz - az) * b.x) / den, X = [ax + a.x * t, az + a.z * t], pas = Math.min(a.w, b.w) < 2.7, r = Math.min(pas ? 2.5 : 7, Math.max(1.5, (pas ? 1.6 : 4) / Math.tan(f / 2))); if (Math.hypot(X[0] - n.p[0], X[1] - n.p[1]) > 24) return;
    R.push({ q: [[X[0] + a.x * r, X[1] + a.z * r], [X[0] + b.x * r, X[1] + b.z * r], X, X], f: pas && a.w < 2.7 && b.w < 2.7 ? '#66635f' : '#45464a' }); }); return R;
}
export function mapaCanvas(w, estilo) { // plano completo para minimapa y mapa grande
  const s = w / (M.x1 - M.x0), c = document.createElement('canvas'); c.width = w; c.height = Math.round((M.z1 - M.z0) * s); const g = c.getContext('2d');
  g.drawImage(M.sat, 0, 0, c.width, c.height);
  if (estilo) { const q = document.createElement('canvas'); q.width = M.w; q.height = M.h; const f = q.getContext('2d'), d = f.createImageData(M.w, M.h); for (let i = 0; i < M.H.length; i++) { const h = M.H[i], v = h < 0 ? [38, 78, 98] : h > 90 ? [84, 82, 76] : [50, 56, 61], sh = h > 0 && i % M.w ? Math.max(-12, Math.min(12, (h - M.H[i - 1]) * 3)) : 0; d.data.set([v[0] + sh, v[1] + sh, v[2] + sh, 255], i * 4); } f.putImageData(d, 0, 0); g.imageSmoothingQuality = 'high'; g.drawImage(q, 0, 0, c.width, c.height);
    // línea de costa nítida: mar, borde claro y tierra según la altura interpolada en cada punto
    const W_ = c.width, H_ = c.height, im = g.getImageData(0, 0, W_, H_), D = im.data, kx = M.w / W_, kz = M.h / H_; for (let j = 0; j < H_; j++) { const v = Math.max(0, Math.min(M.h - 1.001, j * kz - .5)), b = v | 0, tv = v - b; for (let i = 0; i < W_; i++) { const u = Math.max(0, Math.min(M.w - 1.001, i * kx - .5)), a = u | 0, tu = u - a, o = b * M.w + a, h = (M.H[o] * (1 - tu) + M.H[o + 1] * tu) * (1 - tv) + (M.H[o + M.w] * (1 - tu) + M.H[o + M.w + 1] * tu) * tv, p = (j * W_ + i) * 4; if (h < 0) { const f = Math.max(-1, h / 14); D[p] = 44 + f * 16; D[p + 1] = 92 + f * 26; D[p + 2] = 116 + f * 28; } else if (D[p + 2] > 72) { D[p] = 50; D[p + 1] = 56; D[p + 2] = 61; } } } g.putImageData(im, 0, 0); }
  g.lineCap = g.lineJoin = 'round';
  for (const k of M.calles) { camino(g, k.p, M.x0, M.z0, s); g.strokeStyle = estilo ? (k.nom.startsWith('AV') ? '#e9dcb8' : '#8f999f') : 'rgba(70,70,74,.75)'; g.lineWidth = estilo ? (k.nom.startsWith('AV') ? 4.4 : 2.4) : k.hw * 2 * s; g.stroke(); }
  return c;
}
// grano fino en coordenadas del mundo, para que el suelo no se vea borroso de cerca
let texDet; export function detalle(m) {
  if (!texDet) { const c = document.createElement('canvas'), n = 512; c.width = c.height = n; const g = c.getContext('2d'); g.fillStyle = '#808080'; g.fillRect(0, 0, n, n); const man = (x, y, a, b, r, col) => { g.fillStyle = col; for (const X of [-n, 0, n]) for (const Y of [-n, 0, n]) { g.beginPath(); g.ellipse(x + X, y + Y, a, b, r, 0, 7); g.fill(); } }; for (let i = 0; i < 46; i++) man(rnd(i) * n, rnd(i + .3) * n, 18 + rnd(i + .6) * 46, 9 + rnd(i + .8) * 20, rnd(i + .1) * 3, i % 2 ? '#8b8b8b' : '#757575'); for (let i = 0; i < 150; i++) man(rnd(i + 90) * n, rnd(i + 90.3) * n, 1.5 + rnd(i + .6) * 5, 1 + rnd(i + .7) * 1.4, rnd(i + .2) * 3, i % 3 ? '#626262' : '#a0a0a0'); /* manchas planas de pincel, como el personaje */ texDet = new T.CanvasTexture(c); texDet.wrapS = texDet.wrapT = T.RepeatWrapping; texDet.anisotropy = M.aniso; }
  m.onBeforeCompile = s => { s.uniforms.dt = { value: texDet }; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=position;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D dt; varying vec3 vW;').replace('#include <map_fragment>', `
float tinta=0.; float kD=1.-smoothstep(18.,75.,length(vViewPosition));
#ifdef USE_MAP
{ // borde vectorial: ubica el límite entre dos colores con curvas suaves (B-spline) y lo traza al ancho de un píxel de pantalla
 vec2 S=vec2(textureSize(map,0)),p=vMapUv*S-.5,dx=dFdx(p),dy=dFdy(p); float px=sqrt(max(dot(dx,dx),dot(dy,dy))),m=1.-smoothstep(.45,.8,px); vec4 t=texture2D(map,vMapUv);
 vec3 mn=t.rgb,mx=t.rgb; float ma=t.a; if(m>0.) for(int i=0;i<4;i++){ vec4 q=textureLod(map,(p+.5+vec2(i<2?-1.2:1.2,(i&1)==0?-1.2:1.2))/S,0.); mn=min(mn,q.rgb); mx=max(mx,q.rgb); ma=min(ma,q.a); } vec3 df=sqrt(mx)-sqrt(mn);
 if(m>0.&&(ma<.99||max(df.r,max(df.g,df.b))>.035)){ vec2 b=floor(p),f=p-b,g=1.-f; ivec2 I=ivec2(b),X=ivec2(S)-1;
  vec2 w[4],e[4],h[4]; w[0]=g*g*g/6.; w[1]=(3.*f*f*f-6.*f*f+4.)/6.; w[2]=(3.*g*g*g-6.*g*g+4.)/6.; w[3]=f*f*f/6.; e[0]=-g*g*.5; e[1]=1.5*f*f-2.*f; e[2]=-1.5*g*g+2.*g; e[3]=f*f*.5; h[0]=g; h[1]=3.*f-2.; h[2]=3.*g-2.; h[3]=f;
  vec4 c=vec4(0.); vec2 G=vec2(0.); vec3 H=vec3(0.); float am=1.;
  for(int y=0;y<4;y++) for(int x=0;x<4;x++){ vec4 q=texelFetch(map,clamp(I+ivec2(x-1,y-1),ivec2(0),X),0); float l=sqrt(dot(q.rgb,vec3(.4,.38,.22))); am=min(am,q.a); c+=w[x].x*w[y].y*vec4(q.rgb*q.a,q.a); G+=l*vec2(e[x].x*w[y].y,w[x].x*e[y].y); H+=l*vec3(h[x].x*w[y].y,e[x].x*e[y].y,w[x].x*h[y].y); }
  vec4 o=vec4(c.rgb/max(c.a,.001),c.a); float s=length(G);
  if(am>.98&&s>.012){ vec2 n=G/s; float d=clamp(-(n.x*n.x*H.x+2.*n.x*n.y*H.y+n.y*n.y*H.z)/s*.62,-1.5,1.5),aa=max(px*.75,.06);
   vec3 A=textureLod(map,(p+.5+n*(1.5-d))/S,0.).rgb,B=textureLod(map,(p+.5-n*(1.5+d))/S,0.).rgb; float fu=smoothstep(.012,.035,s); o.rgb=mix(o.rgb,mix(B,A,smoothstep(-aa,aa,d)),fu);
   float dif=abs(sqrt(dot(A,vec3(.4,.38,.22)))-sqrt(dot(B,vec3(.4,.38,.22)))); tinta=(1.-smoothstep(.2,.2+aa*1.6,abs(d)))*smoothstep(.07,.2,dif)*m; }
  t=mix(t,o,m); }
 diffuseColor*=t; }
#endif
{ // dibujo: tonos planos, manchas de pincel y contorno de tinta
 float k=kD; vec3 c=diffuseColor.rgb; float l=max(dot(c,vec3(.3,.59,.11)),.004),v=sqrt(l)*11.,f=fract(v),w=clamp(fwidth(v)*.8,.12,.5); float p=(floor(v)+smoothstep(.5-w,.5+w,f))/11.; c*=mix(1.,p*p/l,.35*k); c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.+.22*k);
 float d=texture2D(dt,vW.xz*.16).r; c*=1.+(d-.5)*.75*k; c=mix(c,c*vec3(.34,.27,.25),tinta*.6*k);
 diffuseColor.rgb=c; }`.replace('m=1.-smoothstep(.45,.8,px)', LIV ? 'm=0.' : 'm=1.-smoothstep(.45,.8,px)')).replace('varying vec3 vW;', 'varying vec3 vW; ' ); };
  return m;
}
const grupos = { sup: [], cerca: new Map() }; let matLejos, escena, cola = [];
export function malla(x, z, tam, paso, uvGlobal) {
  const n = Math.round(tam / paso), P = [], U = [], I = [], N = [];
  for (let j = -1; j <= n + 1; j++) for (let i = -1; i <= n + 1; i++) {
    const ci = Math.max(0, Math.min(n, i)), cj = Math.max(0, Math.min(n, j)), X = x + ci * paso, Z = z + cj * paso, f = i !== ci || j !== cj;
    P.push(X, alt(X, Z) - (f ? paso * .5 + 2 : 0), Z);
    U.push(uvGlobal ? (X - M.x0) / (M.x1 - M.x0) : ci / n, 1 - (uvGlobal ? (Z - M.z0) / (M.z1 - M.z0) : cj / n));
    const e = 6, v = new T.Vector3(alt(X - e, Z) - alt(X + e, Z), 2 * e, alt(X, Z - e) - alt(X, Z + e)).normalize(); N.push(v.x, v.y, v.z);
  }
  const w = n + 3; for (let j = 0; j < w - 1; j++) for (let i = 0; i < w - 1; i++) { const a = j * w + i; I.push(a, a + w, a + 1, a + 1, a + w, a + w + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setIndex(I); return g;
}
export function crearSuelo(sc, aniso) {
  escena = sc; grano = hacerGrano(); M.aniso = aniso;
  const cl = mapaCanvas(1950, false); cl.fijo = 1; const t = new T.CanvasTexture(cl); t.colorSpace = T.SRGBColorSpace; t.anisotropy = aniso; matLejos = new T.MeshLambertMaterial({ map: t });
  for (let x = M.x0; x < M.x1; x += SUP) for (let z = M.z0; z < M.z1; z += SUP) { const m = new T.Mesh(malla(x, z, SUP, 50, true), matLejos); m.receiveShadow = false; sc.add(m); grupos.sup.push({ m, x: x + SUP / 2, z: z + SUP / 2, X: x, Z: z, on: false, hijos: [] }); }
}
const FINO = LIV ? 1024 : 2048, MEDIO = LIV ? 512 : 1024; // resolución del suelo cercano: el doble en computador
let espera = 0; export function actualizarSuelo(px, pz) {
  for (const s of grupos.sup) {
    const d = Math.max(Math.abs(s.x - px), Math.abs(s.z - pz)) - SUP / 2, cerca = d < 380;
    if (cerca && !s.on) { s.on = true; if (!s.hijos.length) for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const m = new T.Mesh(malla(s.X + i * TILE, s.Z + j * TILE, TILE, 10, false), null); m.geometry.userData = 1; m.renderOrder = .9; /* el suelo va al final: lo que está tapado no se calcula */ const x = s.X + i * TILE, z = s.Z + j * TILE; m.material = matLejosLocal(x, z); m.receiveShadow = true; escena.add(m); s.hijos.push({ m, x, z, det: 0 }); } s.hijos.forEach(h => h.m.visible = true); s.m.visible = false; }
    if (!cerca && d > 520 && s.on) { s.on = false; s.m.visible = true; s.hijos.forEach(h => { h.m.visible = false; soltar(h); }); }
    if (s.on) for (const h of s.hijos) { const q = Math.hypot(h.x + 100 - px, h.z + 100 - pz); const n = q < 215 ? FINO : q < 420 ? MEDIO : 0; if (n && !h.q && (h.det < n || h.det > n && q > 300)) { h.q = n; cola.push(h); } else if (q > 560 && h.det) soltar(h); }
  }
  if (cola.length) { // un trozo de calle detallado a la vez; los que no están encima esperan unos cuadros para no dar tirones
    let b = 0; cola.forEach((h, i) => { if (Math.hypot(h.x + 100 - px, h.z + 100 - pz) < Math.hypot(cola[b].x + 100 - px, cola[b].z + 100 - pz)) b = i; });
    if (espera-- > 0 && Math.hypot(cola[b].x + 100 - px, cola[b].z + 100 - pz) > 150) return; espera = 8; const h = cola.splice(b, 1)[0], n = h.q; h.q = 0; if (Math.hypot(h.x + 100 - px, h.z + 100 - pz) > 480) return;
    const c = document.createElement('canvas'); c.width = c.height = n; c.nitido = 1; pintar(c.getContext('2d'), h.x, h.z, TILE, n, true);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = M.aniso; soltar(h); h.bajo = h.bajo || h.m.material; h.m.material = detalle(new T.MeshLambertMaterial({ map: t })); h.det = n;
  }
}
export const pendiente = () => cola.length;
function matLejosLocal(x, z) { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.drawImage(matLejos.map.image, (x - M.x0) / 4, (z - M.z0) / 4, TILE / 4, TILE / 4, 0, 0, 128, 128); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return new T.MeshLambertMaterial({ map: t }); }
function soltar(h) { if (!h.det) return; h.m.material.map.dispose(); h.m.material.dispose(); h.m.material = h.bajo; h.det = 0; }

// ---------- fachadas (dibujadas por código, 1 módulo = 1 vano × 1 piso)
const N = 256, CAPAS = 15;
export function texturaFachadas() {
  const buf = new Uint8Array(N * N * 4 * CAPAS), c = document.createElement('canvas'), k = document.createElement('canvas'); c.width = c.height = k.width = k.height = N;
  const g = c.getContext('2d', { willReadFrequently: true }), m = k.getContext('2d', { willReadFrequently: true });
  const R = (x, y, w, h, f) => { g.fillStyle = f; g.fillRect(x, y, w, h); }, noTint = (x, y, w, h) => { m.fillStyle = '#fff'; m.fillRect(x, y, w, h); };
  const base = f => { R(0, 0, N, N, f || '#eeeae2'); for (let i = 0; i < 260; i++) R(Math.random() * N, Math.random() * N, 2 + Math.random() * 16, 1 + Math.random() * 3, `rgba(${Math.random() < .5 ? '90,70,50' : '255,255,255'},.05)`); };
  const vidrio = (x, y, w, h) => { const q = g.createLinearGradient(0, y, 0, y + h); q.addColorStop(0, '#5d7f8e'); q.addColorStop(.5, '#2c3f4a'); q.addColorStop(1, '#1b272e'); R(x, y, w, h, q); noTint(x, y, w, h); g.fillStyle = 'rgba(255,255,255,.13)'; g.beginPath(); g.moveTo(x + w * .2, y); g.lineTo(x + w * .5, y); g.lineTo(x + w * .2, y + h); g.lineTo(x, y + h); g.fill(); };
  const vent = (x, y, w, h, marco = '#f5f3ee') => { R(x - 5, y - 5, w + 10, h + 10, marco); vidrio(x, y, w, h); R(x + w / 2 - 2, y, 4, h, marco); R(x - 8, y + h + 5, w + 16, 6, '#b9b2a5'); };
  const reja = (x, y, w, h) => { for (let i = x; i < x + w; i += 9) R(i, y, 2, h, '#26282b'); R(x, y + h * .3, w, 2, '#26282b'); R(x, y + h * .7, w, 2, '#26282b'); };
  const tabla = () => { base('#efeadf'); for (let y = 0; y < N; y += 11) { R(0, y, N, 2, 'rgba(60,45,30,.28)'); R(0, y + 2, N, 1, 'rgba(255,255,255,.5)'); } };
  const zinc = () => { base('#d9d9d6'); for (let x = 0; x < N; x += 8) { R(x, 0, 3, N, 'rgba(40,45,50,.2)'); R(x + 4, 0, 2, N, 'rgba(255,255,255,.35)'); } for (let i = 0; i < 12; i++) R(Math.random() * N, Math.random() * N, 5, 70, 'rgba(140,80,40,.10)'); };
  const D = [
    () => { base(); R(28, 78, 58, 178, '#6b4630'); R(33, 84, 48, 76, '#7d553a'); R(33, 170, 48, 76, '#7d553a'); noTint(28, 78, 58, 178); vent(126, 92, 96, 82); reja(122, 88, 104, 92); R(0, 236, N, 20, 'rgba(80,70,60,.35)'); },
    () => { base(); R(24, 62, 208, 194, '#9aa0a2'); for (let x = 24; x < 232; x += 13) R(x, 62, 3, 194, '#6d7476'); R(24, 150, 208, 4, '#5e6567'); noTint(24, 62, 208, 194); R(0, 40, N, 8, 'rgba(0,0,0,.12)'); },
    () => { base(); vent(66, 70, 124, 98); R(0, 250, N, 6, 'rgba(0,0,0,.14)'); },
    () => { base(); vidrio(22, 44, 212, 170); R(126, 44, 5, 170, '#dfe3e3'); R(22, 40, 212, 5, '#dfe3e3'); R(10, 150, 236, 5, '#eceff0'); R(10, 155, 236, 74, 'rgba(150,185,195,.75)'); noTint(10, 150, 236, 79); R(4, 229, 248, 14, '#cfcac0'); R(0, 243, N, 5, 'rgba(0,0,0,.25)'); },
    () => { base(); vent(26, 66, 84, 104, '#d8d8d4'); vent(148, 66, 84, 104, '#d8d8d4'); R(0, 246, N, 10, 'rgba(0,0,0,.13)'); },
    () => { tabla(); for (const x of [34, 148]) { R(x - 7, 26, 88, 230, '#f8f4ea'); vidrio(x, 34, 74, 34); R(x, 74, 74, 182, '#5a4232'); for (const q of [0, 38]) { R(x + 5 + q, 82, 27, 78, '#6f5340'); R(x + 5 + q, 172, 27, 76, '#6f5340'); } noTint(x, 74, 74, 182); } R(0, 0, N, 12, '#fffaf0'); },
    () => { tabla(); R(0, 0, N, N, 'rgba(40,32,26,.22)'); for (const x of [40, 150]) { R(x - 6, 36, 78, 220, '#f8f4ea'); vidrio(x, 44, 66, 150); R(x + 31, 44, 4, 206, '#f8f4ea'); } R(0, 0, N, 20, '#fffaf0'); for (const x of [0, 122, 244]) R(x, 0, 12, N, '#fffaf0'); R(0, 170, N, 8, '#fffaf0'); for (let x = 14; x < N; x += 13) R(x, 178, 5, 66, '#fffaf0'); R(0, 242, N, 14, '#efe6d6'); },
    () => { base(); R(0, 0, N, 56, '#dcd6ca'); vidrio(14, 74, 104, 182); vidrio(138, 74, 104, 182); R(64, 74, 4, 182, '#e8e8e6'); R(188, 74, 4, 182, '#e8e8e6'); R(0, 56, N, 10, 'rgba(0,0,0,.3)'); },
    zinc,
    () => { zinc(); R(52, 60, 152, 196, '#7c8890'); for (let y = 60; y < 256; y += 14) R(52, y, 152, 3, '#58636a'); noTint(52, 60, 152, 196); },
    () => { base('#cfd6d8'); for (let x = 0; x < N; x += 64) vidrio(x + 3, 8, 58, 196); R(0, 208, N, 48, '#8d9aa0'); },
    () => { base(); for (let i = 0; i < 9; i++) R(Math.random() * N, 0, 3, N, 'rgba(80,60,40,.05)'); R(0, 246, N, 10, 'rgba(60,50,40,.12)'); },
    () => { base('#e4e0d8'); for (let i = 0; i < 60; i++) R(Math.random() * N, Math.random() * N, 10 + Math.random() * 40, 6 + Math.random() * 24, `rgba(${Math.random() < .5 ? '70,60,50' : '255,250,240'},.09)`); },
    tabla,
    () => { zinc(); R(0, 0, N, N, 'rgba(150,110,80,.12)'); }];
  D.forEach((f, l) => { g.clearRect(0, 0, N, N); m.fillStyle = '#000'; m.fillRect(0, 0, N, N); f(); const a = g.getImageData(0, 0, N, N).data, b = m.getImageData(0, 0, N, N).data; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const s = ((N - 1 - y) * N + x) * 4, d = (l * N * N + y * N + x) * 4; buf[d] = a[s]; buf[d + 1] = a[s + 1]; buf[d + 2] = a[s + 2]; buf[d + 3] = b[s]; } });
  const t = new T.DataArrayTexture(buf, N, N, CAPAS); t.format = T.RGBAFormat; t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.anisotropy = M.aniso; t.needsUpdate = true; return t;
}
export const noche = { value: 0 };
export function materialEdificios() {
  const m = new T.MeshLambertMaterial({ vertexColors: true }), tex = { value: texturaFachadas() };
  m.onBeforeCompile = s => {
    s.uniforms.fac = tex; s.uniforms.noche = noche;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 fu; varying vec3 vF;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvF=fu;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform mediump sampler2DArray fac; uniform float noche; varying vec3 vF; float hz(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}')
      .replace('#include <color_fragment>', 'vec4 tx=texture(fac,vec3(vF.xy,floor(vF.z+.5))); diffuseColor.rgb*=mix(tx.rgb*vColor,tx.rgb,tx.a);')
      .replace('#include <emissivemap_fragment>', '{float L=floor(vF.z+.5); vec2 q=floor(vF.xy); float on=step(.52,hz(q+floor(vColor.rg*91.))); if(L!=1.&&L!=9.) totalEmissiveRadiance+=tx.a*on*noche*vec3(1.,.72,.38)*(.35+tx.b*1.4);}');
  };
  return m;
}
const PAL = { 0: ['#d9c6a4', '#c98f6b', '#e6d9bd', '#b9c4b6', '#d8a78a', '#c9b48f', '#e2cfa0', '#a9b9c4', '#cdb7a0', '#d9d4c8', '#b87f63', '#e0b27a'], 1: ['#f3ecd8', '#8fc7bd', '#e6c57a', '#8fb0d6', '#f2e6ae', '#eeeeea', '#a9d3cf', '#d9a184', '#c9cfcf', '#b7cfa9'], 2: ['#e7e2d8', '#d8c6ab', '#cfd4d4', '#d2a583', '#e9dcc0', '#bfc9cc'], 3: ['#d5d4cd', '#b9c2c4', '#cdbfa2', '#9fb0b5', '#d9cbb0'], 4: ['#dcc9a6', '#cf9d78', '#e5dcc8', '#c0c9bd', '#d9b596', '#b7c0c6', '#d9cda9', '#c4886a'] };
for (const k in PAL) PAL[k] = PAL[k].map(c => new T.Color(c));
function geoEdificios(L) {
  const P = [], Q = [], K = [], U = [];
  const v = (x, y, z, nx, ny, nz, c, a, b, l) => { P.push(x, y, z); Q.push(nx, ny, nz); K.push(c.r, c.g, c.b); U.push(a, b, l); };
  const quad = (a, b, y0, y1, nx, nz, c, u, v0, v1, l) => { v(a[0], y0, a[1], nx, 0, nz, c, 0, v0, l); v(b[0], y0, b[1], nx, 0, nz, c, u, v0, l); v(b[0], y1, b[1], nx, 0, nz, c, u, v1, l); v(a[0], y0, a[1], nx, 0, nz, c, 0, v0, l); v(b[0], y1, b[1], nx, 0, nz, c, u, v1, l); v(a[0], y1, a[1], nx, 0, nz, c, 0, v1, l); };
  const techo = new T.Color();
  for (const b of L) { if (b.torre) continue; // las torres de Cavancha van en cavancha2.js
    const id = b.x * 3.1 + b.z * 7.7, q = rnd(id), pal = PAL[b.t], c = pal[Math.floor(q * pal.length)].clone().multiplyScalar(.86 + rnd(id + 1) * .2), top = b.top;
    const se = SENAS[b.x + ',' + b.z]; if (se) c.set(se[0]); if (b.col) c.set(b.col);
    const G = b.t === 1 ? 5 : b.t === 2 ? (q < .5 ? 7 : 0) : b.t === 3 ? 9 : 0, S = se ? se[1] : b.t === 1 ? 6 : b.t === 2 ? (q < .55 ? 3 : q < .87 ? 4 : 10) : b.t === 3 ? 8 : 2, lis = b.t === 1 ? 13 : b.t === 3 ? 8 : 11, fh = b.t === 3 ? 4.2 : b.t === 1 ? 3.6 : 2.8;
    b.p.forEach((a, i) => {
      const e = b.p[(i + 1) % b.p.length], dx = e[0] - a[0], dz = e[1] - a[1], l = Math.hypot(dx, dz); if (l < .05) return; const nx = -dz / l, nz = dx / l;
      const y0 = Math.min(alt(a[0], a[1]), alt(e[0], e[1])) - .15, gh = Math.min(fh, Math.max(2.2, top - y0)), w = b.t === 3 ? 7 : b.t === 1 ? 4.2 : 4, n = Math.max(1, Math.round(l / w)), ch = l < 2.4;
      let g = G; if (b.t === 0 || b.t === 4) g = rnd(id + i * 3) < .3 ? 1 : 0; if (b.t === 4 && rnd(id + 5) < .16) g = 7; if (b.t === 3 && i % 3) g = 8;
      quad(a, e, y0, y0 + gh, nx, nz, c, ch ? l / 4 : n, 0, 1, ch ? lis : g);
      const r = top - y0 - gh; if (r > .1) { const f = Math.max(1, Math.round(r / fh)), corto = r < 1.6; quad(a, e, y0 + gh, top, nx, nz, c, ch ? l / 4 : n, corto ? .02 : 1, corto ? .2 : 1 + f, ch || corto ? lis : S); }
    });
    const s = b.c; techo.setRGB((s >> 10 & 31) / 31, (s >> 5 & 31) / 31, (s & 31) / 31, T.SRGBColorSpace).lerp(new T.Color(q < .4 ? '#b9ab98' : q < .7 ? '#9d948a' : '#c9c1b3'), .6);
    const R = b.t === 3 ? 14 : 12, ct = b.p.map(p => new T.Vector2(p[0], p[1])); let tri = []; try { tri = T.ShapeUtils.triangulateShape(ct, []); } catch { }
    for (const [i, j, k] of tri) { let A = ct[i], B = ct[j], C = ct[k]; if ((B.y - A.y) * (C.x - A.x) - (B.x - A.x) * (C.y - A.y) < 0) [B, C] = [C, B]; for (const p of [A, B, C]) v(p.x, top, p.y, 0, 1, 0, techo, p.x / 9, p.y / 9, R); }
    const caja = (x, z, w, d, h, col, l) => { const p = [[x - w, z - d], [x - w, z + d], [x + w, z + d], [x + w, z - d]].reverse(); p.forEach((a, i) => { const e = p[(i + 1) % 4], ex = e[0] - a[0], ez = e[1] - a[1], m = Math.hypot(ex, ez); quad(a, e, top, top + h, ez === 0 && ex === 0 ? 0 : -ez / m, ex / m, col, m / 4, 0, h / 3, l); }); for (const j of [[0, 1, 2], [0, 2, 3]]) { let [A, B, C] = j.map(k => p[k]); if ((B[1] - A[1]) * (C[0] - A[0]) - (B[0] - A[0]) * (C[1] - A[1]) < 0) [B, C] = [C, B]; for (const o of [A, B, C]) v(o[0], top + h, o[1], 0, 1, 0, col, 0, 0, 12); } };
    if (b.t === 2) caja(b.x, b.z, 3, 2.4, 3, c, 11); else if ((b.t === 0 || b.t === 4) && q > .62) caja(b.x, b.z, .6, .6, 1.3, new T.Color(q > .85 ? '#3f6fa0' : '#2f3336'), 11); // estanque de agua
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(Q, 3)); g.setAttribute('color', new T.Float32BufferAttribute(K, 3)); g.setAttribute('fu', new T.Float32BufferAttribute(U, 3)); g.computeBoundingSphere(); return g;
}
// edificios altos del borde de Cavancha: color y fachada según fotos (posición: color, capa de fachada)
const SENAS = { '721,1868': ['#f1f3f4', 6], '728,1985': ['#cdbb92', 3], '782,1988': ['#cdbb92', 3], '727,2043': ['#cdbb92', 3], '783,2045': ['#cdbb92', 3], '735,2181': ['#4a78b4', 4], '704,2217': ['#c4ab72', 3], '615,2452': ['#4c9a80', 10], '582,2543': ['#5c686c', 10], '867,1965': ['#c39a6d', 4], '771,1656': ['#c9b083', 3], '635,1656': ['#c9b083', 3] };
const bl = []; let matE, revisa = 0;
export function prepararEdificios() { matE = materialEdificios(); const m = new Map(); for (const b of M.edif) cel(m, Math.floor(b.x / BLD), Math.floor(b.z / BLD), b); for (const L of m.values()) bl.push({ L, x: (Math.floor(L[0].x / BLD) + .5) * BLD, z: (Math.floor(L[0].z / BLD) + .5) * BLD }); }
export function construirEdificios(px, pz, ms) { // levanta las manzanas más cercanas primero
  const t = performance.now(); let n = 0;
  while (performance.now() - t < ms) { let b = null, d = 1e12; for (const q of bl) if (!q.m) { const e = (q.x - px) ** 2 + (q.z - pz) ** 2; if (e < d) { d = e; b = q; } } if (LIV && t > revisa) { revisa = t + 2000; for (const q of bl) if (q.m && Math.hypot(q.x - px, q.z - pz) > RADIO + 450) { escena.remove(q.m); q.m.geometry.dispose(); q.m = null; } } if (!b || d > RADIO * RADIO) return false; b.m = new T.Mesh(soltarCopia(geoEdificios(b.L)), matE); b.m.castShadow = b.m.receiveShadow = true; escena.add(b.m); n++; }
  return true;
}
export function sombrasCerca(px, pz) { for (const b of bl) if (b.m) b.m.castShadow = Math.hypot(b.x - px, b.z - pz) < 520; }

// ---------- mar
export function crearMar(sc) {
  const d = new Uint8Array(M.w * M.h); for (let i = 0; i < d.length; i++) d[i] = Math.max(0, Math.min(255, (M.H[i] + 10) * 20));
  const t = new T.DataTexture(d, M.w, M.h, T.RedFormat); t.magFilter = t.minFilter = T.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true;
  const m = new T.ShaderMaterial({ fog: true, transparent: true, uniforms: T.UniformsUtils.merge([T.UniformsLib.fog, { t: { value: 0 }, prof: { value: null }, sol: { value: new T.Vector3(0, 1, 0) }, cielo: { value: new T.Color('#a9c8d6') }, luz: { value: 1 }, oro: { value: new T.Color(0) }, fondo: { value: new T.Vector4(0, 0, 0, 0) }, ext: { value: new T.Vector4(M.x0, M.z0, M.x1 - M.x0, M.z1 - M.z0) } }]),
    vertexShader: '#include <fog_pars_vertex>\nvarying vec3 w; void main(){ w=(modelMatrix*vec4(position,1.)).xyz; vec4 mvPosition=viewMatrix*vec4(w,1.); gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}',
    fragmentShader: `#include <common>
#include <fog_pars_fragment>
uniform float t,luz; uniform sampler2D prof; uniform vec3 sol,cielo,oro; uniform vec4 ext,fondo; varying vec3 w;
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);} float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
float ol(vec2 p){return ns(p*.05+t*.12)*1.2+ns(p*.17-t*.22)*.5+ns(p*.6+t*.5)*.16;}
void main(){ vec2 uv=(w.xz-ext.xy)/ext.zw; float in_=step(0.,uv.x)*step(uv.x,1.)*step(0.,uv.y)*step(uv.y,1.); float h=in_>.5?texture2D(prof,uv).r*12.75-10.:-9.;
 vec3 V=normalize(cameraPosition-w); float D=length(cameraPosition-w), a=clamp(1.-D/2500.,.1,1.); float e=.6; float o=ol(w.xz); vec3 n=normalize(vec3((o-ol(w.xz+vec2(e,0)))*a*1.5,1.,(o-ol(w.xz+vec2(0,e)))*a*1.5));
 float f=.03+.97*pow(1.-max(dot(n,V),0.),5.); vec3 c=mix(vec3(.012,.07,.10),vec3(.05,.27,.29),smoothstep(-6.,-.4,h)); c=mix(mix(c*luz,fondo.rgb,fondo.a),cielo,clamp(f,0.,.75)); { vec3 hs=normalize(vec3(sol.x,.0001,sol.z)), hv=normalize(vec3(-V.x,.0001,-V.z)); float cam=pow(max(dot(hs,hv),0.),70.), br=ns(w.xz*vec2(.55,1.3)+t*.7)*ns(w.xz*vec2(.16,.4)-t*.35); c+=oro*(cam*(.18+3.4*smoothstep(.22,.62,br))+pow(max(dot(reflect(-sol,n),V),0.),26.)*.35); }
 c+=pow(max(dot(reflect(-sol,n),V),0.),180.)*vec3(1.,.85,.6)*1.6*luz;
 float ola=sin((h*3.2)+t*.9+ns(w.xz*.03)*5.); float esp=smoothstep(-2.4,-.1,h)*smoothstep(.35,1.,ola+ns(w.xz*.45+t*.3)*.7)+smoothstep(-.5,.1,h)*.55; float br=smoothstep(2950.,3080.,w.z)*(1.-smoothstep(4520.,4640.,w.z)); esp+=br*smoothstep(-7.5,-3.,h)*smoothstep(.45,.95,sin(h*1.7+t*.55+ns(w.xz*.018)*6.)+ns(w.xz*.28+t*.35)*.55-.2)*.95; /* Playa Brava rompe más lejos y más fuerte */ c=mix(c,vec3(.93,.95,.94)*(.25+.75*luz),clamp(esp*(.5+ns(w.xz*1.4)*.8),0.,.92));
 gl_FragColor=vec4(c,mix(1.,.55,smoothstep(-.7,.2,h)));
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
}` });
  m.uniforms.prof.value = t; const p = new T.Mesh(new T.PlaneGeometry(40000, 40000).rotateX(-Math.PI / 2), m); p.position.set(0, .05, 3000); sc.add(p); return m;
}
