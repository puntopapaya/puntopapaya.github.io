// Calle Baquedano, casa por casa, de Thompson a José Joaquín Pérez. Posición, pisos, colores, galerías y vanos observados en vistas de calle (2026 donde existen; el resto, 2013).
import { T, M, alt, solido } from './mundo.js';
import { Pieza } from './monumentos.js';
const PI = Math.PI, B = '#f5f3ec', V = '#33424a', MA = '#6b4128', FON = 14, A = 1.9;
// marco local: dibuja sobre p con el origen y giro dados
export const marco = (p, x0, z0, r) => { const s = Math.sin(r), c = Math.cos(r); return { p, caja: (w, h, d, x, y, z, k, q = 0) => p.caja(w, h, d, x0 + c * x + s * z, y, z0 - s * x + c * z, k, r + q), add: (g, k, x, y, z) => p.add(g, k, x0 + c * x + s * z, y, z0 - s * x + c * z, r), cil(a, b, h, x, y, z, k, n = 12) { this.add(new T.CylinderGeometry(a, b, h, n), k, x, y + h / 2, z); }, dos(w, h, d, x, y, z, k) { const t = new T.Shape([[-w / 2, 0], [w / 2, 0], [0, h]].map(u => new T.Vector2(...u))); this.add(new T.ExtrudeGeometry(t, { depth: d, bevelEnabled: false }).translate(0, 0, -d / 2), k, x, y, z); } }; };
export const arco = (q, w, h, x, y, z, k, d) => { const r = w / 2, s = new T.Shape(); s.moveTo(-r, 0); s.lineTo(-r, h - r); s.absarc(0, h - r, r, PI, 0, true); s.lineTo(r, 0); q.add(new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 7 }), k, x, y, z); };
export const baranda = (q, w, x, y, z, k, h = .92) => { q.caja(w, .11, .15, x, y + h - .1, z, k); q.caja(w, .09, .15, x, y, z, k); const n = Math.max(1, Math.round(w / .36)); for (let i = 0; i <= n; i++) q.caja(.09, h - .1, .09, x - w / 2 + i * w / n, y + .05, z, k); };
export const ventana = (q, x, y, z, w, h, m, o = {}) => {
  if (o.arco) { arco(q, w + .34, h + .17, x, y, z, m, .07); arco(q, w, h, x, y, z + .03, V, .07); } else { q.caja(w + .32, h + .16, .1, x, y, z + .02, m); q.caja(w, h, .1, x, y, z + .05, V); }
  q.caja(.06, h, .05, x, y, z + .11, m); q.caja(w, .06, .05, x, y + h * .52, z + .11, m); q.caja(w + .5, .13, .26, x, y - .1, z + .1, m); if (!o.arco) q.caja(w + .6, .16, .3, x, y + h + .16, z + .1, m); if (o.dos) { const s = new T.Shape([[-w / 2 - .35, 0], [w / 2 + .35, 0], [0, .38]].map(a => new T.Vector2(...a))); q.add(new T.ExtrudeGeometry(s, { depth: .22, bevelEnabled: false }), m, x, y + h + .3, z); }
  if (o.reja) for (let i = 1; i < 6; i++) q.caja(.03, h, .03, x - w / 2 + i * w / 6, y, z + .17, o.reja);
};
export const puerta = (q, x, y, z, w, h, m, k, o = {}) => {
  if (o.arco) { arco(q, w + .36, h + .2, x, y, z, m, .07); arco(q, w, h, x, y, z + .03, V, .07); } else q.caja(w + .36, h + .18, .1, x, y, z + .02, m);
  const H = h - .62; q.caja(w, H, .12, x, y, z + .06, k); if (!o.arco) q.caja(w - .1, .42, .08, x, y + H + .1, z + .06, V); q.caja(.04, H, .04, x, y, z + .13, m); for (const s of [-1, 1]) for (const [a, b] of [[.15, .8], [1.1, H - 1.3]]) q.caja(w * .32, b, .03, x + s * w * .25, y + a, z + .135, m); if (!o.arco) q.caja(w + .7, .18, .34, x, y + h + .16, z + .1, m);
};
// fila de vanos: v ventana, a en arco, V ancha, P puerta, A puerta en arco, S cortina metálica, G vitrina, . vacío
function vanos(q, fila, W, y, z, o) {
  const n = fila.length, u = W / n; for (let i = 0; i < n; i++) { const x = -W / 2 + (i + .5) * u, t = fila[i], m = o.m, w = Math.min(1.15, u * .5), h = o.h;
    if (t === 'v') ventana(q, x, y + o.a, z, w, h - o.a, m, o); else if (t === 'a') ventana(q, x, y + o.a, z, w, h - o.a, m, { ...o, arco: 1 }); else if (t === 'V') ventana(q, x, y + o.a, z, Math.min(2.2, u * .72), h - o.a, m, o);
    else if (t === 'P') puerta(q, x, y, z, Math.min(1.5, u * .62), h + .15, m, o.k); else if (t === 'A') puerta(q, x, y, z, Math.min(1.7, u * .62), h + .35, m, o.k, { arco: 1 });
    else if (t === 'S') { q.caja(u * .8, h, .1, x, y, z + .02, o.k); for (let j = 1; j < 9; j++) q.caja(u * .8, .03, .04, x, y + j * h / 9, z + .08, m); } else if (t === 'G') { q.caja(u * .86, h, .1, x, y, z + .02, m); q.caja(u * .78, h - .3, .1, x, y + .15, z + .05, '#3a4d55'); }
    if (o.balcon && 'vaV'.includes(t)) { const L = Math.min(u * .92, w + .9); q.caja(L, .14, .62, x, y - .02, z + .3, m); baranda(q, L, x, y + .1, z + .56, o.balcon, .85); for (const s of [-1, 1]) q.caja(.06, .85, .55, x + s * L / 2, y + .1, z + .3, o.balcon); }
  }
}
/* Casa: c color bajo, d color alto, t molduras, m marcos, k puerta, g postes y baranda, b vanos bajos, s vanos altos,
   bajo: 'por' portal con baranda | 'por0' sin baranda | plano; alto: 'gal' galería | 'azo' azotea techada | 'bal' balcones | 'ven' ventanas | nada
   azo2 segunda techumbre sobre el último piso; ped frontón; mir mirador; pre pretil: 'liso' | 'bal'; lado: 'i' | 'd' esquina con fachada lateral; lg galería lateral */
export function casa(m, p, W, o) {
  const t = o.t || B, mm = o.m || t, g = o.g || t, por = (o.bajo || '').startsWith('por'), h1 = o.h1 || (o.alto ? 4.5 : 4.9), h2 = o.h2 || 3.9, k = o.k || t, n = o.n || Math.max(2, Math.round(W / 2.9)), gb = por ? -A : 0, alt2 = o.alto && o.alto !== 'azo', ga = o.alto === 'gal' ? -A : 0, q = marco(p, 0, 0, 0), w = marco(m, 0, 0, 0), L = W - .04, H = h1 + (alt2 ? h2 : 0), D = o.f || FON;
  const vb = { m: mm, k, h: 2.95, a: .75, arco: 0, reja: o.reja, dos: o.dos }, va = { m: mm, k, h: 2.6, a: o.alto === 'gal' || o.alto === 'bal' ? .15 : .7, balcon: o.alto === 'bal' ? g : 0, dos: o.dos };
  q.caja(L + .02, .35, D + .1, 0, 0, -D / 2 + .05, o.z || '#8f8a80');
  w.caja(L, h1 - .2, D + gb, 0, .2, (gb - D) / 2, o.c); vanos(q, o.b, L - (por ? .5 : .3), .3, gb, vb);
  if (o.zoc) q.caja(L, .8, .08, 0, .3, gb + .03, o.zoc);
  const poste = (x, y, z, h, r = .11) => { q.caja(r * 2.6, .3, r * 2.6, x, y, z, g); q.caja(r * 2, h, r * 2, x, y, z, g); q.caja(r * 3.2, .22, r * 3.2, x, y + h - .3, z, g); };
  if (por) { q.caja(L, .3, .06, 0, h1 - .5, -.08, t); for (let i = 0; i <= n; i++) poste(-L / 2 + .2 + i * (L - .4) / n, .3, -.22, h1 - .4, .14); const pi = [...o.b].map((c, i) => 'PA'.includes(c) ? (i + .5) / o.b.length : -1).filter(x => x >= 0); if (o.bajo === 'por') for (let i = 0; i < n; i++) if (!pi.some(x => x * n >= i && x * n < i + 1)) baranda(q, (L - .4) / n - .3, -L / 2 + .2 + (i + .5) * (L - .4) / n, .35, -.22, o.gb || g); for (const s of [-1, 1]) w.caja(.12, h1 - .3, A, s * (L / 2 - .06), .3, -A / 2, o.c); }
  // cornisa entre pisos
  if (o.alto) { q.caja(L + (o.lado ? .1 : 0), .32, D + .3, 0, h1 - .1, -D / 2 + .12, o.f1 || t); q.caja(L, .14, .5, 0, h1 + .1, .12, o.f1 || t); }
  if (alt2) {
    w.caja(L, h2 - .2, D + ga, 0, h1 + .2, (ga - D) / 2, o.d || o.c); vanos(q, o.s, L - .4, h1 + .25, ga, va);
    if (o.alto === 'gal') { for (let i = 0; i <= n; i++) poste(-L / 2 + .15 + i * (L - .3) / n, h1 + .2, -.16, h2 - .3, .09); baranda(q, L - .3, 0, h1 + .25, -.16, g); q.caja(L, .32, .14, 0, H - .42, -.1, t); if (o.enc) for (let i = 0; i < L / .5; i++) q.caja(.24, .24, .08, -L / 2 + .25 + i * .5, H - .62, -.1, t, 0); for (const s of [-1, 1]) w.caja(.12, h2 - .3, A, s * (L / 2 - .06), h1 + .2, -A / 2, o.d || o.c); }
  }
  if (o.pil) for (let i = 0; i <= o.pil; i++) { const x = -L / 2 + .22 + i * (L - .44) / o.pil; q.caja(.36, H - .4, .14, x, .3, .06, t); q.caja(.5, .3, .22, x, H - .5, .08, t); }
  const techo = (y, D2, z, c = '#8a7f73') => { q.caja(L + .3, .16, D2, 0, y, z, c); q.caja(L + .34, .24, .12, 0, y - .08, z + D2 / 2, o.tt || t); };
  const azotea = (y) => { const f = o.fa || 8.5, h = 3; for (const z of [-.18, -f / 2, -f]) for (let i = 0; i <= n; i++) if (z === -.18 || i === 0 || i === n) q.caja(.15, h, .15, -L / 2 + .15 + i * (L - .3) / n, y, z, g); baranda(q, L - .2, 0, y, -.18, o.ga || g); for (const s of [-1, 1]) if (o.lado || o.lat) { const Q = marco(p, s * (L / 2 - .1), -f / 2, s * PI / 2); baranda(Q, f, 0, y, 0, o.ga || g); } techo(y + h, f + .9, -f / 2 + .1, o.ct || '#7d6c5c'); if (o.fondo !== 0) w.caja(L * .7, h - .1, 3, 0, y, -f - 1, o.d || o.c); };
  if (o.alto === 'azo') azotea(h1 + .2); else if (o.azo2) { q.caja(L + .2, .3, D + .3, 0, H - .1, -D / 2 + .1, t); azotea(H + .2); }
  else if (o.pre === 'bal') { q.caja(L + .3, .3, D + .4, 0, H - .1, -D / 2 + .18, t); baranda(q, L, 0, H + .2, 0, t, .9); }
  else if (o.pre) { q.caja(L + .3, .3, .6, 0, H - .3, .1, t); w.caja(L, 1, .3, 0, H - .1, -.15, o.cp || o.d || o.c); q.caja(L + .16, .16, .5, 0, H + .85, -.12, t); q.caja(L, .18, D, 0, H - .1, -D / 2, '#8a7f73'); }
  else { techo(H, D + .7, -D / 2 + .32, o.ct); q.caja(L + .1, .2, .3, 0, H - .22, .12, t); }
  if (o.mans) { const s = new T.CylinderGeometry(.56, .7, 1.7, 4, 1).rotateY(PI / 4); s.scale(L, 1, D * .96); q.add(s, o.mans, 0, H + 1, -D / 2); }
  if (o.ped) { const [x, a, h] = o.ped, s = new T.Shape([[-a / 2, 0], [a / 2, 0], [0, h]].map(e => new T.Vector2(...e))), G = e => new T.ExtrudeGeometry(s, { depth: e, bevelEnabled: false }); q.add(G(.5), t, x, H + .1, -.3); const s2 = new T.Shape([[-a / 2 + .6, 0], [a / 2 - .6, 0], [0, h - .38]].map(e => new T.Vector2(...e))); q.add(new T.ExtrudeGeometry(s2, { depth: .3, bevelEnabled: false }), o.cp || o.d || o.c, x, H + .24, -.04); }
  if (o.mir) { const x = o.mir * L / 2, z = -5, y = H + .2; for (const a of [-1, 1]) for (const b of [-1, 1]) q.caja(.14, 3.2, .14, x + a * 1.2, y, z + b * 1.2, t); q.caja(2.9, .2, 2.9, x, y + 2, z, t); for (const r of [0, PI / 2, PI, -PI / 2]) baranda(marco(p, x + Math.sin(r) * 1.35, z + Math.cos(r) * 1.35, r), 2.7, 0, y + 2.2, 0, t, .8); q.add(new T.ConeGeometry(2.3, .9, 4).rotateY(PI / 4), '#6f6a60', x, y + 4.7, z); for (const a of [-1, 1]) for (const b of [-1, 1]) q.caja(.12, 2, .12, x + a * 1.2, y + 2.2, z + b * 1.2, t); }
  if (o.pab) { const c = '#d9d3c4', L2 = L * .9; for (let i = 0; i <= 3; i++) q.caja(.07, 2.7, .07, -L2 / 2 + i * L2 / 3, 0, 3.2, '#6a5a4a'); const s = new T.Shape([[0, 0], [3.4, -.8], [3.4, -.7], [0, .12]].map(e => new T.Vector2(...e))); q.add(new T.ExtrudeGeometry(s, { depth: L2, bevelEnabled: false }).translate(0, 0, -L2 / 2).rotateY(-PI / 2), o.pab === 1 ? c : o.pab, 0, 3.5, 0); for (let i = 0; i < 3; i++) { const x = -L2 / 3 + i * L2 / 3; q.caja(.8, .06, .8, x, .74, 1.9, '#7a5536'); q.caja(.08, .74, .08, x, 0, 1.9, '#444'); for (const s of [-1, 1]) { q.caja(.42, .06, .42, x + s * .75, .45, 1.9, '#8a6440'); q.caja(.06, .5, .42, x + s * .95, .45, 1.9, '#8a6440'); } } }
  if (o.pend) o.pend.forEach(([x, c]) => q.caja(1, 5.2, .06, x * L, 2.3, .3, c));
  for (const S of (o.lado || '')) { const s = S === 'i' ? -1 : 1, X = s * L / 2, Q = marco(p, X, -D / 2, s * PI / 2), nn = Math.round(D / 2.9); vanos(Q, 'v'.repeat(nn), D - (por ? 3 : 1), .3, .0, vb); if (alt2) vanos(Q, 'v'.repeat(nn), D - (ga ? 3 : 1), h1 + .25, 0, { ...va, balcon: 0, a: .7 }); if (o.f1) Q.caja(D, .32, .3, 0, h1 - .1, .1, o.f1);
    if (o.lg) { for (const y of [.3, h1 + .2]) { if (y > 1 && !alt2) break; const h = y > 1 ? h2 - .3 : h1 - .4; for (let i = 0; i <= 5; i++) Q.caja(.22, h, .22, -D / 2 + i * D / 5, y, A - .2, g); baranda(Q, D, 0, y + .05, A - .2, g); Q.caja(D + .2, .3, A, 0, y + h - .1, A / 2, t); Q.caja(D, .3, A, 0, y - .3, A / 2, t); } } }
  if (o.torre) { const x = L / 2 - 2.4, z = -2.4, c = o.d; p.add(new T.CylinderGeometry(2.5, 2.5, H + .5, 8).rotateY(PI / 8), c, x, (H + .5) / 2 + .2, z); p.add(new T.CylinderGeometry(2.75, 2.75, .4, 8).rotateY(PI / 8), t, x, h1 + .1, z); p.add(new T.CylinderGeometry(2.85, 2.85, .4, 8).rotateY(PI / 8), t, x, H + .6, z); p.add(new T.CylinderGeometry(.9, 2.6, 2.1, 8).rotateY(PI / 8), '#5d6450', x, H + 1.8, z); p.add(new T.CylinderGeometry(.15, 1.1, 1.3, 8), '#5d6450', x, H + 3.4, z); for (const a of [PI / 4, 0, PI / 2]) { const Q = marco(p, x + Math.sin(a) * 2.32, z + Math.cos(a) * 2.32, a); ventana(Q, 0, 1, 0, 1, 2.4, t); ventana(Q, 0, h1 + 1, 0, 1, 2, t); } }
  return o.alto === 'azo' ? h1 + 3.3 : H + (o.azo2 ? 3.3 : o.mans ? 1.85 : .1);
}
// ---- casos únicos
function museo(m, p, W) { const alto_ = // Museo Regional: 1892, turquesa con pilastras blancas, frontón y pretil de balaustres
  casa(m, p, W, { c: '#7cc4bf', t: B, k: B, b: 'vAvvvvvAvvvvvAv', s: 'vavvvvvavvvvvav', alto: 'ven', pil: 15, pre: 'bal', reja: '#e8e8e2', z: '#5f9c98', ped: [0, 9.6, 1.9], pend: [[-.24, '#33464a'], [-.17, '#4a3a30'], [.1, '#2f4a3d'], [.18, '#3c352f'], [.25, '#5a6a5c'], [.37, '#7e9a76']] });
  const q = marco(p, 0, 0, 0); [-.62, -.3, .02, .34].forEach((x, i) => { const s = '1892'[i]; const L = { 1: [[.15, 0, .07, .6]], 8: [[0, 0, .07, .6], [.2, 0, .07, .6], [0, 0, .27, .07], [0, .27, .27, .07], [0, .53, .27, .07]], 9: [[0, .27, .07, .33], [.2, 0, .07, .6], [0, 0, .27, .07], [0, .27, .27, .07], [0, .53, .27, .07]], 2: [[0, 0, .07, .3], [.2, .27, .07, .33], [0, 0, .27, .07], [0, .27, .27, .07], [0, .53, .27, .07]] }[s]; for (const [a, b, w, h] of L) q.caja(w, h, .05, x + a + w / 2, 9.05 + b, .3, '#2b3b44'); });
  for (const s of [-1, 1]) { q.caja(.04, 5, .04, s * 2.1, 9.8, -1, '#6b6b66'); }
  return alto_;
}
function liceo(m, p, W, o) { // Liceo: muro blanco con zócalo ocre, ventanales altos de madera, portal en voladizo
  const w = marco(m, 0, 0, 0), q = marco(p, 0, 0, 0), H = 10.2, D = o.f || 16, C = '#53222c', n = o.n; w.caja(W, H, D, 0, 0, -D / 2, '#ecebe4'); q.caja(W + .04, 2.5, D + .04, 0, 0, -D / 2, '#6b2236'); for (const [y, e] of [[6.9, .35], [7.2, .25], [10, .45]]) q.caja(W + e, .26, D + e, 0, y, -D / 2, y > 9 ? '#d9d2c2' : C); q.caja(W + .6, .15, D + .6, 0, H + .25, -D / 2, '#9a9488');
  const vent = (Q, x) => { for (const [y, h] of [[1.9, 4.5], [7.65, 1.8]]) { Q.caja(1.5, h + .3, .14, x, y - .15, 0, C); for (const a of [-1, 1]) for (let j = 0; j < Math.round(h / .75); j++) Q.caja(.54, .6, .1, x + a * .32, y + .06 + j * h / Math.round(h / .75), .05, '#566a72'); Q.caja(1.8, .14, .35, x, y - .2, .08, C); } };
  for (let i = 0; i < n; i++) { const x = -W / 2 + (i + .5) * W / n; if (o.portal && Math.abs(x - o.portal) < 6.4) continue; vent(q, x); }
  for (const s of [-1, 1]) { const Q = marco(p, s * W / 2, -D / 2, s * PI / 2); for (const x of [-5, -1.7, 1.7, 5]) vent(Q, x); }
  if (o.portal) { const x = o.portal; q.caja(12.4, .7, 3.2, x, 6.6, 1.2, '#efeee8'); q.caja(12.6, .16, 3.4, x, 6.55, 1.2, C); q.caja(12.2, 3, 1.4, x, 7.3, .3, '#ecebe4'); for (const a of [-5.2, -1.8, 1.8, 5.2]) { p.cil(.3, .32, 6.4, x + a, 0, 1.9, '#efeee8', 12); q.caja(.7, 1.2, .7, x + a, 0, 1.9, '#6b2236'); } q.caja(11, 5.6, .2, x, .2, .05, '#4a5a60'); for (let i = 0; i < 7; i++) q.caja(.12, 5.6, .12, x - 5.4 + i * 1.8, .2, .17, C); q.caja(11, .12, .12, x, 3.4, .17, C); for (let i = 0; i < 3; i++) vent(marco(p, x - 3.6 + i * 3.6, 1.02, 0), 0); }
  if (o.galSur) { const Q = marco(p, -W / 2, -D / 2, -PI / 2); for (const y of [0, 7]) for (let i = 0; i <= 5; i++) Q.caja(.2, y ? 2.9 : 6.9, .2, -D / 2 + i * D / 5, y, 1.8, C); Q.caja(D, .25, 2.1, 0, 6.8, 1, C); Q.caja(D, .2, 2.4, 0, 9.9, 1.1, '#8a5a38'); baranda(Q, D, 0, 7.05, 1.8, C); }
  return 10.4;
}
function sede(m, p, W) { // esquina de J. J. Pérez: celeste grisáceo, galerías corridas de dos pisos con pies derechos cuadrados y hastiales
  const C = '#c3cfd8', G = '#e9edf0', H = 8.8, D = 26, w = marco(m, 0, 0, 0), q = marco(p, 0, 0, 0); w.caja(W - A, H, D, A / 2, .15, -D / 2 - A, C); q.caja(W, .3, D + A, 0, 0, -(D + A) / 2, '#8d8a84');
  const cara = (Q, L, n) => { for (let i = 0; i <= n; i++) Q.caja(.24, H - .1, .24, -L / 2 + .12 + i * (L - .24) / n, .2, -.15, G); baranda(Q, L, 0, .35, -.15, G); baranda(Q, L, 0, 4.75, -.15, G); Q.caja(L, .32, A, 0, 4.3, -A / 2, G); Q.caja(L + .3, .55, A + .6, 0, H, -A / 2 + .2, G); for (let i = 0; i < n; i++) { const x = -L / 2 + (i + .5) * L / n; for (const y of [.35, 4.85]) { Q.caja(1.9, 2.9, .1, x, y, -A + .03, G); Q.caja(1.65, 2.7, .1, x, y + .08, -A + .06, '#5a4a40'); } } };
  const hast = (Q, x) => { const s = a => new T.Shape([[-a, 0], [a, 0], [0, a * .72]].map(e => new T.Vector2(...e))); Q.caja(5.4, H, .5, x, .2, -.1, C); for (const a of [-1, 1]) Q.caja(.3, H, .7, x + a * 2.6, .2, 0, G); Q.caja(2, 3.1, .1, x, .35, .18, '#8a5a34'); Q.caja(3.6, 2.8, .1, x, 4.9, .18, '#4b5a62'); baranda(Q, 4.8, x, 4.75, .5, G); Q.caja(4.9, .2, .8, x, 4.5, .3, G); Q.add(new T.ExtrudeGeometry(s(3.5), { depth: 5, bevelEnabled: false }), G, x, H + .3, -4.6); Q.add(new T.ExtrudeGeometry(s(2.9), { depth: .1, bevelEnabled: false }), '#b99a72', x, H + .45, .42); };
  cara(q, W, 14); const S = marco(p, -W / 2, -(D + A) / 2, -PI / 2); cara(S, D + A, 9); hast(q, -W / 2 + 13.5); hast(S, 3); const g = new T.CylinderGeometry(.55, .71, 1.6, 4).rotateY(PI / 4); g.scale(W, 1, D + A); p.add(g, '#a9a49a', 0, H + 1.3, -(D + A) / 2); for (const x of [-W / 2 + 6, -W / 2 + 8.5]) q.caja(.05, 3.2, .05, x, H + .5, .4, '#888');
  return 10.6;
}
export function astoreca(m, p) { // Palacio Astoreca: frente a O'Higgins (z=0), hastial calado al centro, galerías en las esquinas, mansarda
  const W = 31, D = 22.6, C1 = '#f3efe4', C2 = '#f1dcae', G = '#fbf8ef', h1 = 4.6, H = 8.9, r = 2.2, w = marco(m, 0, 0, 0), q = marco(p, 0, 0, 0);
  w.caja(W - 2 * r, h1, D - 2 * r, 0, .3, -D / 2, C1); w.caja(W - 2 * r, H - h1, D - 2 * r, 0, h1 + .1, -D / 2, C2); q.caja(W, .4, D, 0, 0, -D / 2, '#a59d8e');
  { const g = new T.CylinderGeometry(.5, .7, 2.2, 4).rotateY(PI / 4); g.scale(W - 4, 1, D - 4); p.add(g, '#7c5b40', 0, H + 1.4, -D / 2); q.caja(W + .6, .35, D + .6, 0, H, -D / 2, G); q.caja((W - 4) * .72, .2, (D - 4) * .72, 0, H + 2.45, -D / 2, '#5f4531'); }
  const col = (x, y, z, h) => { p.cil(.12, .16, h, x, y, z, G, 10); p.caja(.42, .5, .42, x, y, z, G); p.caja(.42, .18, .42, x, y + h - .18, z, G); };
  // galería alta de esquina, con frente curvo
  const esq = (sx, sz, a, b) => { const X = sx * W / 2, Z = sz > 0 ? 0 : -D, s = new T.Shape(); s.moveTo(0, 0); s.lineTo(a - 1, 0); s.quadraticCurveTo(a, 0, a, 1); s.lineTo(a, r); s.lineTo(r, r); s.lineTo(r, b); s.lineTo(1, b); s.quadraticCurveTo(0, b, 0, b - 1); s.closePath(); for (const y of [h1 - .1]) { const g = new T.ExtrudeGeometry(s, { depth: .32, bevelEnabled: false }).rotateX(PI / 2); g.scale(-sx, 1, -sz); p.add(g, G, X, y + .4, Z); } const R = [[.25, .25], [a * .5, .25], [a - .3, .35], [.25, b * .5], [.35, b - .3]]; for (const [u, v] of R) { col(X - sx * u, .4, Z - sz * v, h1 - .3); col(X - sx * u, h1 + .3, Z - sz * v, H - h1 - .3); } const Q = marco(p, X - sx * a / 2, Z - sz * .25, sz > 0 ? 0 : PI), P2 = marco(p, X - sx * .25, Z - sz * b / 2, sx * PI / 2); baranda(Q, a - .6, 0, h1 + .35, 0, G); baranda(P2, b - .6, 0, h1 + .35, 0, G); };
  for (const sx of [-1, 1]) { esq(sx, 1, 7.6, 8.2); esq(sx, -1, 4, 6.4); }
  // baranda del corredor bajo
  for (const s of [-1, 1]) { baranda(q, W / 2 - 1.9, s * (W / 4 + .85), .4, -.25, G); baranda(marco(p, s * (W / 2 - .25), -D / 2, s * PI / 2), D - .6, 0, .4, 0, G); }
  const F = -r; for (const x of [-11.2, -7, 7, 11.2]) { ventana(q, x, 1.1, F, 1.3, 2.4, G, {}); ventana(q, x, h1 + 1, F, 1.3, 2.2, G, {}); } ventana(q, -3.4, 1.1, F, 2, 2.2, G, {}); puerta(q, 0, .4, F, 2, 3.2, G, B); for (const x of [-3.2, 0, 3.2]) ventana(q, x, h1 + .5, F, 1.4, 2.7, G, {});
  for (const s of [-1, 1]) { const Q = marco(p, s * (W / 2 - r), -D / 2, s * PI / 2); for (const x of [-8, -4.7, -1.4, 2.4, 6, 8.2]) { ventana(Q, x, 1.1, 0, 1.2, 2.4, G); ventana(Q, x, h1 + .9, 0, 1.2, 2.3, G); } }
  // cuerpo central: balcón, columnas y hastial con encaje
  q.caja(8.6, .32, 2.9, 0, h1, -.9, G); baranda(q, 8.4, 0, h1 + .35, .4, G); for (const x of [-4, 4]) { col(x, .4, .3, h1 - .3); col(x, h1 + .3, .3, H - h1); } for (let i = 0; i < 3; i++) q.caja(3.4 - i * .3, .14, 1.6 - i * .45, 0, i * .14, .8 - i * .2, '#8f887a');
  const tri = (a, h, d, c, y, z) => { const s = new T.Shape([[-a, 0], [a, 0], [0, h]].map(e => new T.Vector2(...e))); p.add(new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }), c, 0, y, z); };
  tri(5.4, 4, 8, '#8a6a4c', H + .2, -8.4); { const s = new T.Shape([[-5.4, 0], [5.4, 0], [0, 4]].map(e => new T.Vector2(...e))), k = new T.Path(); k.moveTo(-2, .2); k.absarc(0, .6, 2, PI, 0, true); k.lineTo(2, .2); k.closePath(); s.holes.push(k); p.add(new T.ExtrudeGeometry(s, { depth: .3, bevelEnabled: false, curveSegments: 12 }), G, 0, H + .2, .3); } arco(q, 1.2, 2, 0, H + .5, -.35, V, .08); q.caja(4.2, 2.6, .1, 0, H + .3, -.45, C2);
  for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const t = (i + .5) / 7; p.add(new T.TorusGeometry(.22, .05, 5, 10), '#c9b98f', s * (2.5 + t * 2.2), H + .55 + (1 - t) * 1.1, .64); } p.cil(.04, .1, 1.6, 0, H + 4.1, .3, G, 6); p.cil(.05, .05, 4.6, 1.2, H + 1, .75, '#ddd', 6);
  return 11.4;
}
// ---- la calle. O: poniente, mira al este. E: oriente, mira al oeste. Letras de izquierda a derecha para quien mira la fachada
const G4 = { bajo: 'por', alto: 'gal' }, R = '#a8453a', N = '#5b3522';
export const CASAS = [
  ['E', 64, 70.5, { c: '#efe9df', d: '#e9ded0', t: R, m: R, b: 'vP', s: 'vv', alto: 'gal' }],
  ['E', 70.5, 77, { c: '#f0ede6', t: B, b: 'GG', s: 'vv', alto: 'gal', k: '#d9d9d5' }],
  ['E', 77, 90, { c: '#f3d3a4', d: '#f0bd62', t: B, b: 'vvPSP', s: 'vvvv', alto: 'gal', lado: 'd', enc: 1, k: B }],
  ['E', 104.5, 117, { c: '#e4ddcb', d: '#e6dfcd', t: '#c9c0ab', g: '#d8d0bd', b: 'GPGG', s: 'vvvv', alto: 'bal', lado: 'i', pab: '#5f7f68' }],
  ['E', 117, 124, { c: '#f1f0ea', b: 'GPG', s: 'vv', alto: 'bal', pab: '#e6e2d8' }],
  ['E', 124, 133, { c: '#e2cda4', t: '#efe6d2', b: 'vPvv', pre: 'liso', pab: '#e6e2d8' }],
  ['E', 133, 144, { c: '#c4694a', t: '#efe0d0', b: 'vPvPv', pre: 'liso', pab: '#efece4' }],
  ['E', 144, 154, { c: '#d98d58', t: '#f0e4d2', b: 'vPvPv', pre: 'liso', pab: '#efece4' }],
  ['E', 154, 161, { c: '#d98550', d: '#f3f1ec', t: B, b: 'GP', s: 'VV', alto: 'ven', ped: [0, 6, 1.6], lado: 'd', pab: 1 }],
  ['E', 176, 186, { c: '#9fc8b2', t: B, b: 'vPv', s: 'vvv', alto: 'ven', atras: 7, pab: 1, pre: 'liso' }],
  ['E', 186, 203, { c: '#eeebe2', t: B, b: 'GPGGPG', pre: 'liso', pab: '#f2f0ea', h1: 4.2 }],
  ['E', 203, 212.5, { c: '#efebdf', t: B, b: 'VPP', s: 'vVv', alto: 'bal', ped: [0, 4, 1.1], pil: 3, pre: 'bal' }],
  ['E', 212.5, 217.5, { c: '#3fae8d', t: B, b: 'Pv', s: 'V', alto: 'bal', pre: 'liso' }],
  ['E', 217.5, 223, { c: '#efeee8', b: 'Pvv', pre: 'bal' }],
  ['E', 223, 234.5, { c: '#eceae2', t: '#dcd8cc', g: '#d6d1c4', b: 'vvPvv', s: 'vvvvv', alto: 'bal', ped: [0, 4.4, 1.2], azo2: 1, lado: 'd', tt: '#6a5b4b', fa: 10 }],
  ['E', 255, 271.6, { c: '#e9e7e2', t: B, g: '#3a3c40', b: 'aaAa', s: 'aaaa', alto: 'bal', ped: [2.2, 9, 2.2], mans: '#7c8087', lado: 'i', k: B, h2: 4.2, och: 2.2 }],
  ['E', 271.6, 287, { ...G4, c: '#cfe4d1', t: B, b: 'aaAaa', s: 'aaaaa', n: 5, h2: 4.2 }],
  ['E', 287, 297.5, { bajo: 'por', c: '#f0dfa2', t: B, b: 'vPv', n: 2, pre: 'liso', cp: B, h1: 5.2 }],
  ['E', 297.5, 313, { ...G4, c: '#e6a75f', t: B, b: 'aaaAa', s: 'vvvvv', azo2: 1, fa: 5, n: 5 }],
  ['E', 313, 323, { c: '#a8545a', d: '#b3aa9c', t: '#bcd6d6', m: '#c9dcdc', b: 'vPvPv', s: 'vvvv', alto: 'ven', k: N }],
  ['E', 323, 334, { c: '#e6c3b8', d: '#b3aa9c', t: '#bcd6d6', m: '#c9dcdc', b: 'PvPv', s: 'vvvv', alto: 'ven', k: '#3f6e68' }],
  ['E', 334, 343, { c: '#e2b768', d: '#b3aa9c', t: '#bcd6d6', m: '#8a5a3a', b: 'PSV', s: 'vv', alto: 'ven', k: N, lado: 'd' }],
  ['E', 376, 388.7, { ...G4, c: '#2f75c0', t: '#3b82cc', m: '#e9eef2', g: '#4a8fd6', b: 'vvPvv', s: 'v...v', k: '#2a5f9c' }],
  ['E', 388.7, 399.5, { bajo: 'por0', alto: 'azo', c: '#f2d184', d: '#f3dc9c', t: B, b: 'vvPv' }],
  ['E', 399.5, 410, { ...G4, c: '#e9964a', t: B, b: 'vPvv', s: 'vvvv' }],
  ['E', 410, 420.4, { bajo: 'por', alto: 'azo', c: '#efeae0', t: '#7a4a3a', m: '#8a5b45', g: '#6e4335', b: 'vPv', n: 3, k: N, tt: '#6e4335' }],
  ['E', 420.4, 429.5, { ...G4, c: '#c3bccb', t: '#eceaf0', b: 'vPv', s: 'vvv', n: 3 }],
  ['E', 476, 490.7, { c: '#efefea', t: '#d5e3df', m: '#a9c9c2', b: 'vvPvv', lado: 'i', k: '#5f8f88' }],
  ['E', 490.7, 498.4, { c: '#3272b4', t: '#8fb4d6', m: B, b: 'Pvv', k: '#8a4a34' }],
  ['E', 498.4, 503.3, { bajo: 'por0', c: '#a8d6bf', t: '#dcefe3', b: 'vvP', n: 3, pre: 'liso', h1: 5.4 }],
  ['E', 503.3, 511.2, { c: '#7f86cf', t: '#a4a9e0', m: B, b: 'vVP', k: '#8a4a34' }],
  ['E', 511.2, 531.7, { ...G4, c: '#eef1f3', t: B, b: 'PvPvvvv', s: 'PvvPvvv', n: 7 }],
  ['E', 531.7, 542.5, { ...G4, c: '#a9cfe6', t: B, b: 'vvP', s: 'vvv', n: 4 }],
  ['E', 542.5, 557.6, { ...G4, c: '#ebe3cd', t: '#8a4a34', m: '#7a4d2e', g: '#6e4330', b: 'vPvvv', s: 'vPvvv', torre: 1, lado: '', k: N, mans: '#5d6450' }],
  ['E', 577.3, 589, { c: '#f3f1ed', t: '#6b2236', m: '#6b2236', g: B, b: 'PVV', s: 'vVV', alto: 'ven', pre: 'liso', lado: 'i', k: N, zoc: '#6b2236' }],
  ['E', 589, 601.2, { c: '#2f86cf', t: '#e8e4d8', b: 'V.P.V', pre: 'liso', k: '#8fa0a4' }],
  ['E', 601.2, 609, { c: '#5aa84c', d: '#6cb85c', t: '#e8e4d8', m: B, g: B, b: 'vvP', s: 'vvv', alto: 'gal', k: '#8f2f2b' }],
  ['E', 609, 618.7, { ...G4, c: '#f3f2ee', b: 'vvPv', s: 'vvvv', enc: 1, n: 5, pre: 'bal' }],
  ['E', 618.7, 630.5, { c: '#c2dfc8', t: '#5f8f6b', m: '#4f8a60', b: 'PvPv', k: '#4f8a60' }],
  ['E', 630.5, 639.7, { c: '#79c0b4', t: '#a9dbd1', m: B, b: 'PvvP', pre: 'liso', k: B }],
  ['E', 639.7, 649, { alto: 'azo', c: '#b9bfae', t: '#e4e6dc', b: 'vPvP', k: '#5a4a40', ct: '#5f5b50' }],
  ['E', 649, 660.3, { alto: 'azo', c: '#ecc3ab', t: B, b: 'vPv', ct: '#5f5b50', k: '#5a4a40' }],
  ['E', 660.3, 669.4, { c: '#f0bd3c', d: '#f0cf78', t: '#e9dcc0', m: '#a83a30', g: '#d9d3c2', b: 'vPv', s: 'vvv', alto: 'gal', k: '#7e2f2b', pab: '#efe8d8' }],
  ['E', 669.4, 676, { c: '#d98f62', d: '#f0cf78', t: '#c47a50', m: '#a8694a', g: '#d9d3c2', b: 'vS', s: 'vv', alto: 'gal', lado: 'd', k: '#9a5a3e' }],
  ['E', 697, 705.2, { c: '#c5e0b4', t: B, m: B, b: 'vP', lado: 'i', k: '#3c454c' }],
  ['E', 705.2, 716.8, { c: '#e0c078', t: '#efe6d0', m: B, b: 'vvPvv', k: B }],
  ['E', 716.8, 727, { ...G4, c: '#dcdae4', t: '#f0eff4', b: 'vvPvv', s: 'vPv', n: 3 }],
  ['E', 727, 738, { bajo: 'por', alto: 'azo', c: '#f3f2ee', t: B, g: '#6fa5a0', gb: B, b: 'vPv', n: 3, fondo: 0 }],
  ['E', 738, 743.6, { c: '#efe6cf', t: '#7a4d36', m: '#7a4d36', b: 'vP', k: N }],
  ['E', 743.6, 753.3, { c: '#efc05a', t: B, b: 'vvP', k: '#d9d5ca' }],
  ['E', 753.3, 770.7, { ...G4, c: '#8f86b8', t: B, b: 'vvPvvv', s: 'vvvvvv', n: 6, mir: -.35 }],
  ['E', 770.7, 787, { bajo: 'por', alto: 'azo', c: '#f1dcb9', t: B, g: '#ded8c8', b: 'vvPvv', n: 6, lado: 'd', ct: '#8a4f3a', fa: 11 }],
  ['E', 808.4, 822.1, { alto: 'azo', c: '#f0c23c', t: B, m: '#8a5a34', g: '#6e4a30', b: 'vPvvPv', lado: 'i', k: N, pab: '#d98a94', fondo: 0 }],
  ['E', 822.1, 827.7, { c: '#a6d49a', t: B, b: 'vv', k: B }],
  ['E', 827.7, 838.3, { c: '#c3bfe0', t: B, b: 'PvvP', k: B }],
  ['E', 838.3, 844.3, { c: '#eab292', t: '#f1d9c6', m: '#a86a4a', b: 'PV', k: N }],
  ['E', 844.3, 851.3, { c: '#f3f2ee', t: '#d9d6cc', m: '#3f9fb0', b: 'vP', k: '#a8652f' }],
  ['E', 851.3, 862, { c: '#5fd0cf', t: B, b: 'vvP', k: '#d3f0f0', pre: 0 }],
  ['E', 862, 873, { alto: 'gal', c: '#c3d08c', d: '#a9c4b4', t: '#e8906c', m: '#e8906c', g: '#efb08e', b: 'vvPv', s: 'vPvv', k: '#8f8f8a', reja: '#6e4a30' }],
  ['E', 873, 896, { alto: 'azo', c: '#f1efe9', t: '#5a3524', m: '#4a2c1e', g: '#5a3524', b: '.SPvv', s: '', lado: 'd', k: '#4a2c1e', n: 6, fa: 12, ct: '#5a4334' }],
  // poniente
  ['O', 108.5, 125, { c: '#d6d2c6', d: '#e4d6b0', t: '#a08f80', m: '#8a7668', g: '#8a7668', b: 'vvPvPv', s: 'vvvvv', alto: 'gal', zoc: '#9a8c86', k: '#a8a49a', reja: '#5a4a40' }],
  ['O', 133, 146.5, { c: '#f0c392', t: B, b: 'PvPvP', s: 'vvvvv', alto: 'gal', azo2: 1, lado: 'i', enc: 1, fa: 10, k: B }],
  ['O', 165, 178.6, { c: '#414e68', d: '#4a5874', t: B, g: B, b: 'PvPv', s: 'vvvv', alto: 'gal', lado: 'd', enc: 1, k: B, reja: B }],
  ['O', 178.6, 190, { c: '#e0c98c', d: '#e8d59e', t: '#d9a066', m: '#a8703e', b: 'vvvP', s: 'VVV', alto: 'ven', k: '#a8652f', reja: '#7a5a40' }],
  ['O', 190, 202.5, { c: '#3a94dc', t: B, b: 'PvPvv', k: B, pre: 'liso', cp: '#2f86cf', reja: '#444' }],
  ['O', 202.5, 222.5, { c: '#575f6e', t: B, m: B, g: B, b: 'vPvvPvvP', s: 'vvvvvvv', alto: 'bal', pil: 1, lado: 'i', k: B, reja: '#5a3a30', d: '#69717f', pab: '#efeeea' }],
  ['O', 250, 260.7, { c: '#6d9880', t: '#cfc6a6', m: '#a88a55', g: '#5f5a48', b: 'PvPv', s: 'vvv', alto: 'bal', lado: 'd', k: '#a8652f', pre: 'liso' }],
  ['O', 260.7, 272.2, { c: '#e6d0d6', t: B, g: '#4a4a4a', b: 'PvPv', s: 'v.v', alto: 'bal', k: B, pre: 'liso' }],
  ['O', 273.4, 318, museo],
  ['O', 318, 320.4, { c: '#7cc4bf', b: 'P', k: B, h1: 4.2, pre: 'liso' }],
  ['O', 320.4, 332, { bajo: 'por0', c: '#62b6cb', t: '#a9dbe4', b: 'V.P', n: 2, pre: 'liso', h1: 5, k: '#2f6f9c' }],
  ['O', 332, 345, { c: '#eccb7a', t: '#7a4d2e', m: '#7a4d2e', g: '#6b4128', b: 'vPvP', s: 'vvv', alto: 'bal', azo2: 1, lado: 'i', dos: 1, k: '#4a2c1e', fa: 11, tt: '#5a3a26' }],
  ['O', 371, 379.5, { bajo: 'por0', c: '#d3bb86', t: '#8f7358', m: '#8f7358', g: '#8a6f55', b: 'vPv', n: 2, pre: 'bal' }],
  ['O', 379.5, 395, { bajo: 'por', alto: 'azo', c: '#cfe9df', t: B, gb: B, ga: B, g: '#e9efe2', b: 'vvPvv', n: 5, tt: '#8fae6c', dos: 1 }],
  ['O', 395, 402, { bajo: 'por', alto: 'azo', c: '#dfb3b8', t: B, b: 'vPv', n: 3 }],
  ['O', 402, 406.4, { bajo: 'por0', c: '#e6b548', t: B, b: 'P', n: 1, h1: 4.8 }],
  ['O', 406.4, 409.5, { bajo: 'por0', c: '#f1f0ec', t: B, b: 'v', n: 1, h1: 4.8 }],
  ['O', 409.5, 417.3, { bajo: 'por', c: '#2c62b4', t: '#5f8fd0', g: B, m: '#a8c0de', b: 'Pvv', n: 3, h1: 4.8 }],
  ['O', 417.3, 431, { ...G4, c: '#7a2036', t: B, b: 'aaAaa', s: 'aaaaa', n: 5, enc: 1, k: '#7a4d2e' }],
  ['O', 431, 440, { ...G4, c: '#eed98a', t: B, b: 'vPv', s: 'vPv', n: 3, dos: 1 }],
  ['O', 440, 454.6, { bajo: 'por', alto: 'azo', c: '#7c4a2c', t: '#6a3a22', m: '#5a3420', g: '#5f3822', b: 'vPv', n: 4, f1: '#a0402f', tt: '#a0402f', lado: 'i', dos: 1, k: '#8a5a34', fa: 11 }],
  ['O', 475, 482.3, { c: '#86d0b4', t: '#bfe6d6', b: 'Pv', lado: 'd', k: '#a9dcc8', pre: 'liso', m: B }],
  ['O', 482.3, 492, { c: '#cf6238', t: '#efdcc2', m: '#f0e4d0', b: 'PvP', k: '#b9553a', alto: 'azo', fa: 6, fondo: 0 }],
  ['O', 492, 501.5, { bajo: 'por', c: '#a9cb3f', t: B, gb: B, g: B, b: 'vPv', n: 3, k: '#a8652f', pre: 'liso', cp: B, reja: '#222' }],
  ['O', 501.5, 510, { bajo: 'por', c: '#eef0f0', t: '#3f77a8', m: '#3f77a8', g: B, b: 'Pvv', n: 2, pre: 'liso', cp: '#dfe6ea' }],
  ['O', 510, 515, { bajo: 'por', alto: 'azo', c: '#ead2a4', t: B, b: 'vv', n: 2, fondo: 0 }],
  ['O', 515, 530, { c: '#f3f3f0', t: B, b: 'v.A.v', pil: 5, pre: 'liso' }],
  ['O', 530, 543, { c: '#7fd3ac', t: '#a5e3c6', m: B, b: 'vPvv', pre: 'bal', zoc: '#6b3a2c', k: N, reja: '#d9f2e6' }],
  ['O', 543, 557, { bajo: 'por', alto: 'azo', c: '#f0f0ee', t: B, b: 'aaAaa', n: 5, lado: 'i', k: '#8a939a' }],
  ['O', 576, 593.5, (m, p, W) => liceo(m, p, W, { n: 5 })],
  ['O', 598, 674, (m, p, W) => liceo(m, p, W, { n: 22, portal: 13, galSur: 1 })],
  ['O', 696.7, 707, { c: '#efd993', t: '#7a5236', m: '#7a5236', b: 'P.V', lado: 'd', k: N, pre: 0 }],
  ['O', 707, 718.2, { bajo: 'por', alto: 'gal', c: '#efeeea', t: '#7e2f2b', m: B, g: '#8a3a34', gb: '#a86a48', b: 'vPv', s: 'vPv', n: 3, k: '#4a4f54' }],
  ['O', 718.2, 728.7, { bajo: 'por', c: '#f1f0ec', d: '#5f94bf', t: B, b: 'vvP', s: 'VV', n: 2, alto: 'ven', h2: 3.4 }],
  ['O', 728.7, 735.3, { bajo: 'por', c: '#f3f2ee', t: B, b: 'Aa', n: 2, ct: '#a39c90' }],
  ['O', 735.3, 751.5, { ...G4, c: '#f3f3f0', t: B, b: 'vvPvv', s: 'v.v.v', n: 5 }],
  ['O', 751.5, 763.5, { ...G4, c: '#79bfa9', t: B, b: 'vPvv', s: 'VVV', n: 4, dos: 1 }],
  ['O', 763.5, 776.8, { bajo: 'por', alto: 'azo', c: '#8a5530', t: B, b: 'aAa', n: 4, pab: '#4f7f68' }],
  ['O', 776.8, 788, { alto: 'azo', c: '#c04a48', d: '#c04a48', t: B, b: 'vv', n: 4, lado: 'i', dos: 1 }],
  ['O', 807, 820, { c: '#e6df9c', t: B, b: 'vPvv', s: 'vvvv', alto: 'bal', lado: 'd', pre: 'liso', reja: '#333', pil: 2 }],
  ['O', 820, 837, { alto: 'azo', c: '#efe4e6', t: B, b: 'PvPvPv', k: '#5a3a28', fa: 9 }],
  ['O', 837, 842.5, { c: '#8f9bb8', t: B, b: 'Pv', k: B }],
  ['O', 842.5, 850.5, { c: '#f1f0ec', b: '.vP', k: B }],
  ['O', 850.5, 893, sede]];
// suaviza la línea de fachada medida por el corredor
export const linea = (z, s) => { let a = 0, n = 0; for (const q of M.paseo) if (Math.abs(q[0] - z) < 26) { a += q[s < 0 ? 1 : 2]; n++; } return n ? a / n : s < 0 ? 33 : 54; };
// tabla horizontal en los muros, sin texturas ajenas
export function tabla() { const m = new T.MeshLambertMaterial({ vertexColors: true }); m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vTy; varying float vTn;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvTy=position.y; vTn=abs(normal.y);'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vTy; varying float vTn;').replace('#include <color_fragment>', '#include <color_fragment>\nfloat fy=vTy/.19, aw=fwidth(fy); float lin=smoothstep(.0,.16,fract(fy)); diffuseColor.rgb*=mix(1.,mix(.8,1.,lin),(1.-step(.5,vTn))*clamp(1.2-aw*2.2,0.,1.));'); }; return m; }
// las esquinas quedan a unos seis metros del eje de cada calle: [medida en vista de calle, posición final]
const CUADRA = { O: [[108.5, 108.5], [146.5, 151.3], [165, 163.5], [222.5, 231], [250, 243.2], [345, 351], [371, 364.8], [454.6, 461.5], [475, 474], [557, 563], [576, 575.5], [674, 681.1], [696.7, 695], [788, 792], [807, 804.5], [893, 893]], E: [[64, 64], [90, 87.5], [104.5, 99.7], [161, 159.8], [176, 172.15], [234.5, 241.6], [255, 254.55], [343, 351.5], [367, 364.5], [429.5, 437], [476, 475], [557.6, 563.5], [577.3, 576], [676, 683.5], [697, 696], [787, 793.5], [808.4, 806], [896, 896]] };
// inclinación de la calle en cada esquina: la cuadra se va sesgando para que los costados queden paralelos a su calle
const SESGO = { O: [[108.5, 0], [151.3, .44], [163.5, .44], [231, .497], [243.2, .497], [351, .045]], E: [[64, 0], [87.5, .45], [99.7, .45], [159.8, .443], [172.15, .443], [241.6, .5], [254.55, .5], [351.5, .045]] };
const sesgo = (l, z) => { const q = SESGO[l]; if (z <= q[0][0]) return 0; if (z >= q.at(-1)[0]) return .045; let i = 1; while (z > q[i][0]) i++; const [a, b] = q[i - 1], [c, d] = q[i]; return b + (z - a) * (d - b) / (c - a); };
export const cuadra = (l, z) => { const q = CUADRA[l]; if (z <= q[0][0] || z >= q.at(-1)[0]) return z; let i = 1; while (z > q[i][0]) i++; const [a, b] = q[i - 1], [c, d] = q[i]; return b + (z - a) * (d - b) / (c - a); };
// esquina en ochavo: puerta abajo, balcón arriba y ventanas por el costado norte
function ochavo(m, p, W, o) { const a = o.och, D = FON, h1 = 4.5, H = h1 + (o.h2 || 3.9), X = -W / 2, pl = (e, h, y, c, P) => { const s = new T.Shape([[X + .05, e], [X - e * .4, e], [X - a - e, -a + e * .4], [X - a - e, -D], [X + .05, -D]].map(([x, z]) => new T.Vector2(x, z))); P.add(new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: false }).rotateX(-PI / 2).scale(1, 1, -1).toNonIndexed(), c, 0, y, 0); };
  pl(.02, .35, 0, '#8f8a80', p); pl(0, H, .1, o.c, p); pl(.2, .32, h1 - .1, o.t, p); pl(.3, .4, H, o.t, p); pl(-.3, .25, H + .3, o.mans || o.c, p);
  const k = marco(p, X - a / 2, -a / 2, -PI / 4), v = { arco: 1 }; puerta(k, 0, .3, 0, 1.4, 3.1, o.t, B, v); ventana(k, 0, h1 + .4, 0, 1.3, 2.7, o.t, v); k.caja(2.7, .16, .8, 0, h1 + .1, .4, o.t); baranda(k, 2.7, 0, h1 + .24, .74, o.g, .85);
  const l = marco(p, X - a, -(D + a) / 2, -PI / 2); for (const x of [-4.4, -1.5, 1.5, 4.4]) { ventana(l, x, 1.05, 0, 1.1, 2.3, o.t, v); ventana(l, x, h1 + .6, 0, 1.1, 2.4, o.t, v); } }
export function ponerBaquedano(sc) {
  const mt = tabla(), md = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }), grupos = new Map();
  const suma = (k, a, b, x, y, z, r, l, xf) => { let g = grupos.get(k); if (!g) grupos.set(k, g = [new Pieza(), new Pieza()]); const mx = new T.Matrix4().makeRotationY(r).setPosition(x, y, z); [a, b].forEach((P, i) => { if (!P.P.length) return; const e = P.geo().applyMatrix4(mx), G = g[i], v = e.attributes; if (l) { const p = v.position.array, n = v.normal.array, s = l === 'O' ? -1 : 1; for (let j = 0; j < p.length; j += 3) { const d = p[j] - xf; if (d * s <= 0) continue; const m = sesgo(l, p[j + 2]); p[j + 2] += m * d; const nx = n[j] - m * n[j + 2], h = Math.hypot(nx, n[j + 1], n[j + 2]) || 1; n[j] = nx / h; n[j + 1] /= h; n[j + 2] /= h; } } for (const [d, s] of [[G.P, v.position.array], [G.N, v.normal.array], [G.C, v.color.array]]) for (let j = 0; j < s.length; j++) d.push(s[j]); }); };
  const alza = (x, z) => Math.max(.6, alt(x, z)), planta = (x, z, r, W, D, y, l, xf) => solido([[-W / 2, -D], [W / 2, -D], [W / 2, 0], [-W / 2, 0]].map(([a, b]) => [x + a * Math.cos(r) + b * Math.sin(r), z - a * Math.sin(r) + b * Math.cos(r)]).map(([u, w]) => l && (u - xf) * (l === 'O' ? -1 : 1) > 0 ? [u, w + sesgo(l, w) * (u - xf)] : [u, w]), y);
  for (const [l, a0, a1, f] of CASAS) {
    const z0 = cuadra(l, a0), z1 = cuadra(l, a1), s = l === 'O' ? -1 : 1, oc = f.och || 0, z = (z0 + z1 + oc) / 2, W = z1 - z0 - oc, r = -s * PI / 2, x = linea(z, s) + s * ((f.atras || 0) + .15), y = alza(x + s * 3, z), a = new Pieza(), b = new Pieza(), xf = linea(z, s) + s * .15, costado = typeof f === 'function' ? '' : (f.lado || '') + [[a0, s < 0 ? 'd' : 'i'], [a1, s < 0 ? 'i' : 'd']].filter(([k, c]) => CUADRA[l].some((q, i) => i && i < CUADRA[l].length - 1 && q[0] === k) && !(f.lado || '').includes(c)).map(q => q[1]).join(''); const hh = typeof f === 'function' ? f(a, b, W) : casa(a, b, W, { ...f, lado: oc ? '' : costado }); if (oc) ochavo(a, b, W, f);
    suma(Math.floor(z / 115), a, b, x, y - .15, z, r, l, xf); const D = f === sede ? 26 : f.f || (typeof f === 'function' ? 16 : FON); planta(x, z, r, W, D, y - .15 + hh, l, xf); if (oc) planta(x + s * oc, z - W / 2 - oc / 2, r, oc, D - oc, y - .15 + hh, l, xf);
  }
  { const x = linea(441, 1) + 15.6, z = 460.6, y = alza(x, z), a = new Pieza(), b = new Pieza(); const hh = astoreca(a, b); suma(3, a, b, x, y - .15, z, 0); planta(x, z, 0, 31, 22.6, y - .15 + hh); }
  // cierres bajos: sitio en la esquina de Zegers y reja del liceo
  const c = new Pieza(), v = new Pieza(), muro = (l, a0, a1, k, h, reja) => { const z0 = cuadra(l, a0), z1 = cuadra(l, a1), s = l === 'O' ? -1 : 1, z = (z0 + z1) / 2, x = linea(z, s) + s * .3, y = alza(x, z) - .2; if (reja) for (let i = 0; i <= (z1 - z0) / .22; i++) v.caja(.08, h, .1, x, y, z0 + i * .22, k); else c.caja(.2, h, z1 - z0, x, y, z, k); planta(x + s * .3, z, -s * PI / 2, z1 - z0, .5, y + h); };
  muro('E', 367, 376, '#3f86c0', 2.4); muro('O', 367, 371, '#5f7a90', 2.4); muro('O', 593.5, 598, '#a88a68', 2.6, 1); suma(3, c, v, 0, 0, 0, 0);
  // patio de artesanos al poniente, frente a calle Latorre
  { const q = new Pieza(), e = new Pieza(), z = 131.6, x = linea(z, -1), y = alza(x, z) - .1; for (let i = 0; i < 2; i++) { const Z = 129.6 + i * 4; q.caja(4, 1, 3, x - 4, y, Z, '#c4552f'); q.caja(4.4, .18, 3.6, x - 4, y + 2.8, Z, '#7a4d2e'); for (const a of [-1, 1]) for (const b of [-1, 1]) q.caja(.12, 2.8, .12, x - 4 + a * 1.9, y, Z + b * 1.4, '#6b4128'); } planta(x - 2, z, PI / 2, 7.4, 4, y + 3); suma(1, e, q, 0, 0, 0, 0); }
  for (const [k, [a, b]] of grupos) for (const [P, m] of [[a, mt], [b, md]]) if (P.P.length) { const g = P.geo(); g.computeBoundingSphere(); const h = new T.Mesh(g, m); h.castShadow = h.receiveShadow = true; h.name = 'baquedano' + k; sc.add(h); }
}
