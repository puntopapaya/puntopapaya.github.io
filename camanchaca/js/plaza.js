// Plaza Arturo Prat y su contorno, modelados a partir de fotos y vista aérea actuales. Cada edificio mira hacia +z en su eje, con la fachada en z=0.
import { T, M, alt, rnd, pisable } from './mundo.js';
import { rielX, pisoPaseo, hilerasPaseo, mueblesPaseo } from './piso.js';
import { LIV } from './aparato.js';
import { Pieza } from './monumentos.js';
const B = '#f6f4ee', V = '#2b3b44', PI = Math.PI;
const caja4 = (f) => { for (let i = 0; i < 4; i++) { const a = i * PI / 2; f(a, Math.sin(a), Math.cos(a)); } };
const baranda = (p, w, x, y, z, c, ry = 0, h = .95) => { p.caja(w, .12, .16, x, y + h - .1, z, c, ry); p.caja(w, .1, .16, x, y, z, c, ry); const n = Math.max(1, Math.round(w / .42)); for (let i = 0; i <= n; i++) { const o = -w / 2 + i * w / n; p.caja(.09, h, .09, x + Math.cos(ry) * o, y, z - Math.sin(ry) * o, c); } };
// muro con vanos ojivales o de medio punto realmente calados
function calado(p, w, h, d, vanos, c, x, y, z, ry = 0) {
  const s = new T.Shape([[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]].map(q => new T.Vector2(...q)));
  for (const [cx, y0, aw, ah, ojiva] of vanos) { const k = new T.Path(), r = aw / 2, t = y0 + ah - (ojiva ? r * 1.5 : r); k.moveTo(cx - r, y0 + .001); k.lineTo(cx - r, t); if (ojiva) { k.quadraticCurveTo(cx - r * .95, t + r, cx, y0 + ah); k.quadraticCurveTo(cx + r * .95, t + r, cx + r, t); } else k.absarc(cx, t, r, PI, 0, true); k.lineTo(cx + r, y0 + .001); k.closePath(); s.holes.push(k); }
  return p.add(new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 7 }).translate(0, 0, -d / 2), c, x, y, z, ry);
}
const medio = (p, w, h, x, y, z, c, d = .12) => { const r = w / 2, s = new T.Shape(); s.moveTo(-r, 0); s.lineTo(-r, h - r); s.absarc(0, h - r, r, PI, 0, true); s.lineTo(r, 0); p.add(new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 8 }), c, x, y, z); };
const herradura = (p, w, h, x, y, z, c, borde) => { medio(p, w + .36, h + .2, x, y, z, borde, .1); medio(p, w, h, x, y, z + .06, c, .1); };
const bandera = (p, x, y, z, h = 3, a = 0) => { p.cil(.05, .07, h, x, y, z, '#e8e8e8', 6); const s = Math.sin(a), c = Math.cos(a), q = (w, hh, o, oy, k) => p.caja(w, hh, .04, x + c * o, y + h - 1.2 + oy, z - s * o, k, a); q(1.7, .55, .9, 0, '#d52b1e'); q(1.15, .55, 1.18, .55, '#ffffff'); q(.58, .55, .33, .55, '#0039a6'); };
// ventanas de costado, para que ningún lado quede ciego
const lados = (p, w, d, n, filas, c = V, marco = B, vw = 1.1, vh = 1.8) => { for (const s of [-1, 1]) for (let i = 0; i < n; i++) for (const y of filas) { const z = -d + (i + .5) * d / n; p.caja(.1, vh + .3, vw + .3, s * (w / 2 + .02), y - .15, z, marco); p.caja(.14, vh, vw, s * (w / 2 + .03), y, z, c); } };

export function torre(p) { // Torre del Reloj: base gótica calada, balcón, cuerpo de los relojes y linterna
  const W = 7.4; p.caja(9.6, .35, 9.6, 0, 0, 0, '#cfcac0'); p.caja(8.6, .3, 8.6, 0, .35, 0, '#dcd8cf');
  caja4((a, s, c) => {
    calado(p, W, 10.2, .7, [[0, 0, 3.5, 6.7, 1]], B, s * (W / 2 - .35), .65, c * (W / 2 - .35), a);
    const o = (u, w) => [c * u + s * w, -s * u + c * w];
    for (const u of [-1, 1]) { const [x, z] = o(u * (W / 2 - .55), W / 2 + .02); p.caja(1.1, 10.2, .35, x, .65, z, '#fbfaf6', a); p.caja(1.3, .5, .5, x, .65, z, '#e2ded4', a); p.caja(1.3, .35, .5, x, 7.2, z, B, a); const [x2, z2] = o(u * 2.02, W / 2 + .12); p.caja(.22, 4.2, .22, x2, .65, z2, '#ece8de', a); }
    for (let i = -2; i <= 2; i++) { const [x, z] = o(i * .98, W / 2 + .03); p.arco(.5, 1.7, .06, x, 8.3, z, '#8e9695', .5, a); const [u, w] = o(i * .98, W / 2 + .1); p.caja(.14, 2, .14, u + c * .49, 8.1, w - s * .49, B, a); }
    { const [x, z] = o(0, W / 2 + .06); p.caja(W + .2, .22, .4, x, 7.75, z, '#fff', a); }
    { const [x, z] = o(0, W / 2 + .25); p.caja(W + .9, .35, .9, x, 10.85, z, '#fff', a); baranda(p, W + .6, x, 11.2, z, B, a, 1); }
    // segundo cuerpo
    calado(p, 4.9, 3.6, .4, [[-1.25, .3, 1, 2.8, 1], [0, .3, 1, 2.8, 1], [1.25, .3, 1, 2.8, 1]], B, s * 2.25, 11.2, c * 2.25, a);
    { const [x, z] = o(0, 2.5); p.caja(5.1, .25, .3, x, 14.8, z, '#fff', a); baranda(p, 4.9, x, 11.35, z, B, a, .8); }
    { const [x, z] = o(0, 2.17); p.add(new T.CylinderGeometry(1.28, 1.28, .14, 32).rotateX(PI / 2), '#33373a', x, 17.4, z, a); }
    { const [x, z] = o(0, 2.25); p.add(new T.CylinderGeometry(.98, .98, .1, 32).rotateX(PI / 2), '#f3f0e4', x, 17.4, z, a); }
    for (let h = 0; h < 12; h++) { const t = h * PI / 6, [x, z] = o(Math.sin(t) * 1.12, 2.26); p.caja(.1, .22, .04, x, 17.29 + Math.cos(t) * 1.12, z, '#f3f0e4', a); }
    { const [x, z] = o(0, 2.32); p.caja(.09, .8, .04, x, 17.4, z, '#111', a); const [u, w] = o(.27, 2.32); p.caja(.55, .09, .04, u, 17.36, w, '#111', a); }
    for (const u of [-1, 1]) { const [x, z] = o(u * 1.95, 2.18); p.caja(.42, 4.6, .3, x, 15, z, '#fbfaf6', a); }
    { const [x, z] = o(0, 2.35); p.caja(5, .35, .6, x, 19.7, z, '#fff', a); baranda(p, 4.7, x, 20.05, z, B, a, .7); }
    calado(p, 2.9, 3.1, .3, [[-.62, .5, .8, 2.1, 1], [.62, .5, .8, 2.1, 1]], B, s * 1.3, 20.05, c * 1.3, a);
  });
  p.caja(6.6, .3, 6.6, 0, 10.6, 0, '#c9c2b4'); p.caja(4.2, 4.6, 4.2, 0, 15.05, 0, B); p.caja(4.6, .2, 4.6, 0, 14.8, 0, B); p.caja(3.3, .3, 3.3, 0, 23.15, 0, '#fff'); p.add(new T.ConeGeometry(2.3, 1.2, 4).rotateY(PI / 4), '#e9e6dd', 0, 24.05, 0); bandera(p, 0, 24.5, 0, 4, .5);
}
export function glorieta(p) { // tarima elevada con techo de campana
  const R = 4.3; for (let i = 0; i < 8; i++) { const a = i * PI / 4 + PI / 8, x = Math.cos(a) * R, z = Math.sin(a) * R; p.cil(.09, .11, 6.4, x, 0, z, B, 8); const b = a + PI / 8, L = 2 * R * Math.sin(PI / 8), q = R * Math.cos(PI / 8), X = Math.cos(b) * q, Z = Math.sin(b) * q, r = -b + PI / 2; if (i !== 1) baranda(p, L, X, 2.95, Z, B, r, 1); p.caja(L, .3, .12, X, 6.05, Z, B, r); p.caja(L + .3, .18, .14, X, 2.6, Z, '#e4e2dc', r); }
  p.add(new T.CylinderGeometry(R, R, .2, 8).rotateY(PI / 8), '#a79f92', 0, 2.8, 0); p.add(new T.CylinderGeometry(1.7, R + .75, .95, 8).rotateY(PI / 8), '#d9d8d2', 0, 6.85, 0); p.add(new T.LatheGeometry([[1.75, 0], [1.2, .35], [.8, 1], [.5, 1.7], [.12, 2.2], [.04, 3.9]].map(q => new T.Vector2(...q)), 12), '#e3e2dc', 0, 7.3, 0);
  for (let i = 0; i < 9; i++) p.caja(1.1, .08, .34, 0, .25 + i * .3, R + 2.6 - i * .3, '#dcdad3'); for (const s of [-1, 1]) p.caja(.07, 3.9, .1, s * .58, .4, R + 1.3, B, 0, -.79);
}
// ancho y frente de cada grada, de abajo hacia arriba, en metros desde la fachada
export const GRADAS = [0, 1, 2, 3, 4, 5].map(i => [33.4 - i * .9, 13.2 - i * .54]);
export const TEATRO = [7, 67, PI - .17];
export function teatro(p) { // Teatro Municipal: celeste con molduras blancas, cuerpo central con frontón y lira, dos alas con estatuas, puertas de pino y gradas anchas
  const K = '#91a8c6', K2 = '#7f97b8', W = '#f6f7f8', G = '#c3c6c8', MA = '#9c5428', MB = '#7d3f1c', VI = '#2f3b46', HO = '#c9c8c3', y1 = 6.2, y2 = 11.1;
  const lira = (x, y, z, e) => { p.cil(.3 * e, .5 * e, .45 * e, x, y, z, W, 10); for (const u of [-1, 1]) { p.caja(.12 * e, 1.1 * e, .12 * e, x + u * .36 * e, y + .5 * e, z, W, 0, 0, u * .22); p.esf(.13 * e, x + u * .52 * e, y + 1.6 * e, z, W, 1, 6); } p.caja(.95 * e, .1 * e, .1 * e, x, y + 1.42 * e, z, W); for (const u of [-.15, 0, .15]) p.caja(.035 * e, 1 * e, .035 * e, x + u * e, y + .45 * e, z, W); };
  const copa = (x, y, z) => { p.caja(.42, .35, .42, x, y, z, W); p.cil(.27, .1, .42, x, y + .35, z, W, 8); p.esf(.2, x, y + .85, z, W, .8, 8); };
  const portal = (x, z, w, h, b = 1) => { const r = w / 2, e = h - r; medio(p, w + .56, h + .28, x, .95, z, W, .1); medio(p, w, h, x, .95, z + .04, VI, .1); p.caja(w - .06, e - .1, .1, x, .95, z + .13, MA); p.caja(.07, e - .1, .05, x, .95, z + .18, MB); for (const u of [-1, 1]) for (const [a, c] of [[.18, e * .28], [e * .4, e * .5]]) p.caja(w * .33, c, .03, x + u * w * .24, .95 + a, z + .185, MB); p.caja(w + .1, .14, .16, x, .95 + e - .12, z + .12, W); for (const u of [-.55, 0, .55]) p.caja(.06, r * .9, .05, x + Math.sin(u) * r * .45, .95 + e, z + .13, W, 0, 0, -u); if (b) p.caja(.34, .5, .2, x, .95 + h - .1, z + .08, W); };
  const ventanal = (x, y, z, w, h) => { medio(p, w + .5, h + .25, x, y, z, W, .1); medio(p, w, h, x, y, z + .04, VI, .1); p.caja(.1, h - .1, .06, x, y, z + .14, W); p.caja(w, .12, .06, x, y + h - w / 2 - .1, z + .14, W); for (const u of [-1, 1]) p.caja(.06, h - w / 2, .06, x + u * (w / 2 - .06), y, z + .13, W); p.caja(.3, .42, .2, x, y + h, z + .08, W); };
  const nicho = (x, y, z) => { p.caja(1.35, 2.5, .1, x, y, z, W); medio(p, .85, 2.2, x, y + .15, z + .03, K2, .1); p.cil(.2, .28, .3, x, y + .15, z + .24, W, 10); p.cil(.13, .23, 1.05, x, y + .45, z + .24, W, 10); p.esf(.21, x, y + 1.42, z + .24, W, .8, 8); p.esf(.13, x, y + 1.72, z + .24, W, 1.15, 8); p.caja(1.7, .16, .36, x, y + 2.5, z + .1, W); p.dos(1.75, .5, .34, x, y + 2.66, z + .1, W); p.caja(1.6, .16, .4, x, y - .12, z + .1, W); p.dos(.9, .01, .2, x, y - .5, z + .1, W); for (const u of [-.55, .55]) p.caja(.16, .4, .22, x + u, y - .5, z + .08, W); };
  const col = (x, y, z, h, r = .2) => { p.caja(r * 3, .4, r * 3, x, y, z, W); p.cil(r * .88, r, h - .9, x, y + .4, z, W, 10); p.cil(r * 1.5, r * .95, .4, x, y + h - .5, z, W, 8); p.caja(r * 3.1, .14, r * 3.1, x, y + h - .12, z, W); };
  const sillar = (x, y, z, h, w = .7) => { const n = Math.round(h / .42); for (let i = 0; i < n; i++) p.caja(w, h / n - .05, .16, x, y + i * h / n, z, W); };
  // volúmenes: sala, caja escénica y techos de zinc
  p.caja(27, y2, 34, 0, 0, -18, K); p.caja(30.4, y1 + .1, 5.4, 0, 0, -3.1, K); p.caja(27.6, .28, 34.4, 0, y2, -18, G); p.dos(24, 3.1, 30, 0, y2 + .2, -19.6, '#cfd3d6'); p.dos(10.6, 3.4, 9, 0, y2 + .9, -4, '#c5cacd'); p.caja(20, 13.6, 13, 0, 0, -39.6, '#aebccb'); p.dos(20.6, 3, 13.4, 0, 13.6, -39.6, '#c9d0d5');
  // terraza honda delante de las puertas (ahí tocan las bandas) y gradas de tres lados
  p.caja(GRADAS[0][0], .6, GRADAS[0][1] + 3, 0, -.6, (GRADAS[0][1] - 3) / 2, HO); GRADAS.forEach(([w, f], i) => { p.caja(w, .16, f + 3, 0, i * .16, (f - 3) / 2, i % 2 ? '#b9bab7' : HO); p.caja(w - .1, .012, .06, 0, i * .16 + .156, f - .05, '#8f908c'); });
  for (let i = 0; i < 6; i++) p.caja(28.4, .006, .03, 0, .958, 2.6 + i * 1.5, '#a3a39e'); for (let i = 0; i < 15; i++) p.caja(.03, .006, 9.2, -13.3 + i * 1.9, .958, 5.8, '#a3a39e');
  // cuerpo bajo de las alas y cornisas
  p.caja(30.8, .3, .7, 0, y1 - .35, -.25, W); p.caja(27.3, .22, .5, 0, y1 + .12, -.8, W); p.caja(27.2, .32, .5, 0, 10.05, -.85, W); p.caja(27.7, .3, .95, 0, y2 - .3, -.75, W);
  for (const s of [-1, 1]) { const z = -.95, zb = -.4;
    p.caja(8.2, 1, .4, s * 9.4, y2 + .1, -.9, K); p.caja(8.4, .2, .6, s * 9.4, y2 + 1.1, -.9, W); p.caja(8.3, .14, .5, s * 9.4, y2 + .12, -.85, W); for (let i = 0; i < 9; i++) p.add(new T.TorusGeometry(.24, .06, 5, 12), W, s * (5.9 + i * .86), y2 + .64, -.68); for (const x of [7.6, 11.4]) copa(s * x, y2 + 1.25, -.9);
    for (let i = 0; i < 11; i++) p.add(new T.CylinderGeometry(.13, .13, .08, 10).rotateX(PI / 2), W, s * (5.9 + i * .73), 10.58, z + .05);
    portal(s * 9.5, zb, 1.75, 3.7); for (const o of [-1.4, 1.4]) col(s * 9.5 + o, .95, zb + .25, 4.35); p.caja(3.6, .42, .75, s * 9.5, 5.3, zb + .2, W); portal(s * 14, zb, 1.35, 3.35, 0);
    ventanal(s * 9.5, y1 + .75, z, 1.55, 3); baranda(p, 2, s * 9.5, y1 + .3, z + .4, W, 0, .75); p.caja(2.3, .16, .7, s * 9.5, y1 + .2, z + .25, W); for (const o of [-1.35, 1.35]) col(s * 9.5 + o, y1 + .3, z + .2, 3.55, .17); for (const o of [-2.7, 2.7]) nicho(s * 9.5 + o, y1 + 1.05, z);
    sillar(s * 13.2, y1 + .3, z + .04, 3.6, .55); sillar(s * 12.35, .95, zb, 4.8, .3); p.caja(.3, 4.8, .14, s * 15.05, .95, zb, W);
    // roleo que baja del ala al cuerpo lateral
    p.caja(1.8, .2, .4, s * 14.4, y1 + .1, -.8, W); p.add(new T.TorusGeometry(.42, .11, 6, 14, PI * 1.6), W, s * 14.75, y1 + .6, -.8, 0, 0, s > 0 ? PI : 0); p.add(new T.TorusGeometry(1.15, .11, 6, 12, PI / 2), W, s * 14.75, y1 + 1.95, -.8, 0, 0, s > 0 ? PI : -PI / 2);
    // costado: ventanas altas y cornisas
    p.caja(.3, .3, 33, s * 13.6, y1 - .3, -18.5, W); p.caja(.5, .3, 34, s * 13.6, y2 - .25, -18, W); for (let i = 0; i < 8; i++) { const zz = -5 - i * 3.7; for (const [y, h] of [[1.4, 2.4], [6.9, 2.7]]) { if (y < 2 && i % 3 === 2) continue; p.caja(.14, h + .4, 1.5, s * 13.5, y - .2, zz, W); p.caja(.2, h, 1.1, s * 13.52, y, zz, VI); p.caja(.26, h, .08, s * 13.52, y, zz, W); } }
  }
  // pabellón central
  p.caja(10.6, y1, 2.6, 0, 0, -.35, K); p.caja(10.3, 5.6, 2, 0, y1, -.35, K); for (const s of [-1, 1]) sillar(s * 4.95, .95, .98, 4.7, .75); p.caja(11.2, .38, 3.2, 0, y1 - .4, -.3, W);
  for (const x of [-3.1, 0, 3.1]) { portal(x, .95, 2.15, 3.9); ventanal(x, y1 + .7, .66, 1.6, 3); baranda(p, 1.9, x, y1 + .05, 1.05, W, 0, .75); p.caja(1.1, .85, .08, x, y1 + 4.15, .68, K2); p.add(new T.TorusGeometry(.3, .09, 6, 12), W, x, y1 + 4.55, .74); for (const u of [-1, 1]) p.caja(.36, .12, .08, x + u * .5, y1 + 4.5, .74, W, 0, 0, u * .5); }
  for (const x of [-4.6, -1.55, 1.55, 4.6]) p.add(new T.TorusGeometry(.26, .07, 6, 12), W, x, 5.05, 1.02); for (const x of [-1.55, 1.55]) p.caja(.62, 3, .2, x, .95, 1, W);
  for (const x of [-4.85, -4.25, -1.55, 1.55, 4.25, 4.85]) col(x, y1, .98, 4.95, .22);
  p.caja(10.9, .5, 2.8, 0, y1 + 4.95, -.05, W); p.caja(10.6, .5, 2.4, 0, y1 + 5.4, -.05, K); p.caja(11.5, .3, 3.2, 0, y1 + 5.9, -.05, W);
  p.dos(11.5, 2.35, 3, 0, y1 + 6.2, -.05, W); p.dos(9.1, 1.72, 3.06, 0, y1 + 6.36, -.05, K); { const z = 1.52, y = y1 + 6.62; p.esf(.34, 0, y + .42, z, W, 1, 8); for (const u of [-1, 1]) { for (let i = 0; i < 3; i++) p.add(new T.TorusGeometry(.26 - i * .05, .06, 5, 10), W, u * (.75 + i * .68), y + .24 - i * .05, z); p.caja(2.4, .06, .05, u * 1.9, y, z, W); } }
  const L = Math.hypot(5.75, 2.35), a = Math.atan2(2.35, 5.75); for (const s of [-1, 1]) p.caja(L + .3, .24, 3.3, s * 2.88, y1 + 7.32, -.05, W, 0, 0, -s * a);
  lira(0, y1 + 8.45, .7, 1.15); for (const s of [-1, 1]) { p.cil(.2, .3, .3, s * 5.4, y1 + 6.3, .9, W, 8); for (const u of [-.5, -.25, 0, .25, .5]) p.caja(.13, .75, .1, s * 5.4 + u * .45, y1 + 6.5, .9, W, 0, 0, -u); }
}
export function protectora(p) { // Sociedad Protectora de Empleados de Tarapacá: ocre, blanca en molduras, mansarda con óculos
  const Y = '#dcb85f', C = '#f1e4bd', w = 15, d = 23; p.caja(w, 10.6, d, 0, .3, -d / 2, Y); p.caja(w + .6, .6, d + .6, 0, 0, -d / 2, '#a59c8c'); p.caja(w + .8, .4, d + .8, 0, 5.3, -d / 2, C); p.caja(w + 1.2, .6, d + 1.2, 0, 10.3, -d / 2, C); baranda(p, w, 0, 10.9, .3, C);
  const g = new T.CylinderGeometry(.62, .7, 3.2, 4, 1).rotateY(PI / 4); g.scale(w * 1.02, 1, d * 1.02); p.add(g, '#8d5a4d', 0, 12.5, -d / 2); p.caja(w * .88, .15, d * .88, 0, 14.05, -d / 2, '#6f4a40');
  const bay = (n, W, f) => { for (let i = 0; i < n; i++) f(-W / 2 + (i + .5) * W / n, i); };
  bay(5, w, (x, i) => { p.caja(1.5, 3.4, .12, x, .6, .02, i === 2 ? '#5a3a24' : V); p.caja(1.9, .3, .3, x, 4.1, .08, C); p.caja(1.3, 2.9, .12, x, 6.5, .02, V); p.caja(1.75, .3, .35, x, 9.45, .08, C); baranda(p, 1.7, x, 5.75, .4, C, 0, .8); });
  for (let i = 0; i <= 5; i++) { const x = -w / 2 + i * w / 5; p.caja(.5, 4.6, .3, x, .6, .08, C); p.cil(.2, .22, 4.4, x, 5.8, .16, C, 8); }
  for (const x of [-4.6, 0, 4.6]) { p.add(new T.TorusGeometry(.75, .2, 8, 18), C, x, 12.5, -.55); p.add(new T.CircleGeometry(.7, 18), V, x, 12.5, -.5); }
  for (const s of [-1, 1]) { bay(6, d, z => { const Z = z - d / 2; p.caja(.12, 3.2, 1.4, s * w / 2, .7, Z, V); p.caja(.12, 2.9, 1.2, s * w / 2, 6.4, Z, V); p.caja(.3, .3, 1.7, s * w / 2, 9.4, Z, C); p.caja(.3, 9.6, .45, s * w / 2, .6, Z + 1.9, C); p.add(new T.TorusGeometry(.6, .16, 8, 16), C, s * (w / 2 - .5), 12.5, Z, PI / 2); }); } bandera(p, 0, 10.8, .8, 4);
}
export function casino(p) { // Casino Español: dos pisos de arcos de herradura, blanco con molduras oscuras y pretil
  const w = 12, d = 24, O = '#5b4a42'; p.caja(w, 9.6, d, 0, 0, -d / 2, '#efece2'); p.caja(w - 1, 1, d - 4, 0, 9.6, -d / 2 - 1, '#6f7f96'); p.add(new T.CylinderGeometry(2.2, 3, 1.6, 10), '#5d6066', 0, 11.3, -13);
  for (let i = 0; i < 5; i++) { const x = -4.7 + i * 2.35; herradura(p, i === 4 ? 1.7 : 1.5, i === 4 ? 3.6 : 3.1, x, .5, .02, i === 4 ? '#8a5a30' : '#26302f', O); herradura(p, 1.6, 3.2, x, 5.5, .02, '#26302f', O); p.cil(.12, .14, 2, x + 1.17, 5.5, .3, B, 8); p.cil(.12, .14, 2, x + 1.17, .5, .3, B, 8); }
  p.caja(w + .3, .35, .9, 0, 4.4, .3, B); baranda(p, w, 0, 4.75, .65, B, 0, .85); p.caja(w + .2, .25, .5, 0, 9.1, .15, B); for (let i = 0; i < 9; i++) { const x = -5.3 + i * 1.32; p.caja(.85, .75, .35, x, 9.9, .05, B); p.add(new T.TorusGeometry(.33, .06, 5, 12), O, x, 9.4, .3); } for (const s of [-1, 1]) { p.caja(.9, 11, .9, s * (w / 2 - .2), 0, -.1, B); p.dos(1, .8, 1, s * (w / 2 - .2), 11, -.1, B); }
  lados(p, w, d, 6, [1, 5.6], '#26302f'); p.cil(.05, .07, 4.5, -1.2, 10.4, 0, '#eee', 6); p.caja(1.9, .3, .04, -.2, 14.4, 0, '#c60b1e'); p.caja(1.9, .5, .04, -.2, 13.9, 0, '#ffc400'); p.caja(1.9, .3, .04, -.2, 13.6, 0, '#c60b1e'); bandera(p, 3, 10.4, 0, 4.5);
}
const mirador = (p, x, y, z, c = B) => { for (const a of [-1, 1]) for (const b of [-1, 1]) p.caja(.2, 2, .2, x + a * .9, y, z + b * .9, c); p.caja(2.4, .5, 2.4, x, y, z, c); p.add(new T.ConeGeometry(2, 1.1, 4).rotateY(PI / 4), '#8c8f8c', x, y + 2.5, z); p.cil(.03, .05, 1.2, x, y + 3, z, '#888', 5); };
export function croata(p) { // Club Croata
  const w = 13, d = 15, O = '#5b4a42'; p.caja(w, 9, d, 0, 0, -d / 2, B); for (let i = 0; i < 5; i++) { const x = -5 + i * 2.5; herradura(p, 1.7, 3.2, x, .4, .02, '#2a2523', O); medio(p, 2.15, 3.1, x, 5, .03, '#26302f'); p.add(new T.TorusGeometry(1.12, .1, 6, 14, PI), O, x, 7, .12); p.cil(.1, .12, 2.2, x + 1.25, 5, .25, B, 8); }
  p.caja(w + .3, .3, .7, 0, 4.2, .2, B); baranda(p, w, 0, 4.5, .5, '#7d6a5c', 0, .8); p.caja(w + .4, .3, .6, 0, 8.8, .1, B); p.caja(6, .7, .2, 0, 9.2, 0, B); p.dos(4, .9, .3, 0, 9.9, 0, B); mirador(p, 4.6, 9.2, -2); lados(p, w, d, 4, [1, 5.4]);
}
export function esquina(p) { // esquina de Luis Uribe: dos pisos, terraza con balaustre y miradores
  const w = 12, d = 22; p.caja(w, 9, d, 0, 0, -d / 2, B); p.caja(w + .4, .3, d + .4, 0, 4.3, -d / 2, '#e2ded3'); p.caja(w + .6, .4, d + .6, 0, 8.8, -d / 2, '#fff'); for (const x of [-3.6, 0, 3.6]) { p.caja(2.2, 3, .1, x, .5, .03, V); p.caja(2.4, .5, .4, x, 3.6, .15, '#c0392b'); medio(p, 1.1, 2.6, x - .65, 5.4, .03, V); medio(p, 1.1, 2.6, x + .65, 5.4, .03, V); }
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { const z = -2 - i * 3.6; p.caja(.12, 3, 1.8, s * w / 2, .5, z, V); p.caja(.12, 2.3, .8, s * w / 2, 5.5, z - .6, V); p.caja(.12, 2.3, .8, s * w / 2, 5.5, z + .6, V); } baranda(p, w, 0, 9.2, 0, B); for (const s of [-1, 1]) baranda(p, d, s * w / 2, 9.2, -d / 2, B, PI / 2); mirador(p, -4.4, 9.2, -2); mirador(p, 4.4, 9.2, -19);
}
export function vidriado(p) { // cuerpo moderno retranqueado entre el Club Croata y el Casino
  const w = 10, d = 14; p.caja(w, 8.4, d, 0, 0, -d / 2, '#c9c5ba'); for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) p.caja(2.2, 3.4, .1, -3.6 + i * 2.4, .4 + j * 4.1, .02, '#3c5560'); p.caja(w, .4, .5, 0, 8.4, 0, '#8f8b82');
}
export function banco(p) { // esquina Tarapacá: caja de vidrio y perfiles grises
  const w = 14, d = 19; p.caja(w, 7.2, d, 0, 0, -d / 2, '#4a5a60'); for (const y of [0, 3.5, 7]) p.caja(w + .5, .35, d + .5, 0, y, -d / 2, '#a8a49a'); for (let i = 0; i <= 7; i++) { p.caja(.18, 7.2, .25, -w / 2 + i * w / 7, 0, .1, '#b9b5ab'); } for (let i = 0; i <= 9; i++) for (const s of [-1, 1]) p.caja(.25, 7.2, .18, s * (w / 2 + .1), 0, -i * d / 9, '#b9b5ab'); for (let i = 0; i < 6; i++) p.caja(w, .06, .1, 0, 4.2 + i * .45, .22, '#c9c5bb'); p.caja(w * .6, 3.4, d * .6, 0, 7.3, -d * .6, '#b7a789');
}
export function verde(p) { // edificio verde con techo de cobre
  const w = 28, d = 17, G = '#a9c9b5', C = '#5f9a86'; p.caja(w, 11, d, 0, 0, -d / 2, G); p.caja(w - .6, .2, d - .6, 0, 11, -d / 2, C); { const s = new T.Shape([[-w / 2, 0], [w / 2, 0], [w / 2 - .6, 2.7], [-w / 2 + .6, 2.7]].map(q => new T.Vector2(...q))); p.add(new T.ExtrudeGeometry(s, { depth: d - 3, bevelEnabled: false }), C, 0, 11, -d + 1); } for (let i = 0; i < 27; i++) p.caja(.06, 2.6, .06, -13.2 + i, 11.05, -1.92, '#4d8472');
  for (const [x, W] of [[-11.8, 4.4], [6.3, 4]]) { p.caja(W, 12.4, 1.2, x, 0, .2, G); p.dos(W + .7, 2, 2.4, x, 12.4, -.2, B); p.dos(W - .6, 1.4, 2.5, x, 12.5, -.18, G); p.add(new T.TorusGeometry(.45, .1, 6, 16), B, x, 12.3, .85); p.add(new T.CircleGeometry(.42, 16), V, x, 12.3, .84); for (const s of [-1, 1]) p.caja(.3, 12.4, .2, x + s * W / 2, 0, .85, B); for (const y of [4.6, 8.2]) { p.caja(1.6, 2.6, .1, x, y, .85, B); p.caja(1.1, 2.2, .1, x, y + .1, .92, V); } p.caja(2.2, 2.9, .1, x, .3, .85, V); }
  for (let i = 0; i < 6; i++) { const x = -8.3 + i * 2.35; p.cil(.13, .13, 11, x + 1.1, 0, 1.5, B, 8); for (const y of [4.3, 7.9]) { p.caja(1.5, 2.7, .1, x, y, .03, B); p.caja(1, 2.3, .1, x, y + .1, .08, V); p.dos(1.6, .4, .25, x, y + 2.75, .08, B); } p.caja(1.9, 3, .1, x, .2, .03, V); }
  for (const y of [3.6, 7.2]) { p.caja(14.4, .25, 1.8, -2.4, y, .8, B); baranda(p, 14.4, -2.4, y + .25, 1.6, '#3f5f55', 0, .9); } for (const x of [10.2, 12.6]) for (const y of [4, 7.6]) p.caja(2, 2.9, .12, x, y, .03, '#3f7480'); for (const x of [10.2, 12.6]) p.caja(2, 2.7, .12, x, .3, .03, V); p.caja(w + .4, .4, .6, 0, 10.8, .1, B); p.caja(6, .5, .1, 5, 3.1, .9, '#c0392b'); lados(p, w, d, 5, [.8, 4.5, 8]);
}
export function bajo(p) { // locales de un piso y altillo, blancos
  const w = 16, d = 15; p.caja(w, 5.4, d, 0, 0, -d / 2, '#eceae3'); p.caja(w + .3, .35, 1.4, 0, 3.3, .5, '#dcd9d0'); for (let i = 0; i < 5; i++) { p.caja(2.4, 2.9, .1, -6.2 + i * 3.1, .2, .03, V); p.caja(.4, 3.4, .4, -7.8 + i * 3.1, 0, .9, B); } p.caja(w, .7, .12, 0, 3.8, .04, '#1c4f8f'); p.caja(w + .2, .3, .4, 0, 5.3, .1, B);
}
export function azul(p) { // blanco con cinta azul en lo alto
  const w = 11, d = 15; p.caja(w, 10.8, d, 0, 0, -d / 2, '#e9e8e3'); p.caja(w + .3, 1.2, d + .3, 0, 9.8, -d / 2, '#23478c'); for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) { p.caja(1.9, 1.9, .1, -4 + i * 2.65, .7 + j * 3.2, .03, V); p.caja(.4, 9.8, .5, -5.3 + i * 2.65, 0, .1, '#f7f6f2'); }
}
export function hotel(p) { // Hotel Arturo Prat: frente largo sobre portal, tres pisos y remate vidriado
  const w = 60, d = 12, G = '#d8d6cf', n = 20; p.caja(w, 13.4, d, 0, 0, -d / 2 - 2, G); p.caja(w, 10, 2.2, 0, 3.6, -1.1, G); p.caja(w + .6, .4, d + 3, 0, 13.4, -d / 2, '#f0eee8'); p.caja(w, .4, .5, 0, 10.4, .1, '#efede6'); p.caja(w - .6, 2.4, .2, 0, 10.9, -.02, '#33434b');
  for (let i = 0; i <= n; i++) { const x = -w / 2 + i * w / n; p.caja(.55, 3.6, .55, x, 0, -.4, G); p.caja(.16, 2.5, .3, x, 10.9, .05, '#f0eee8'); if (i === n) break; const c = x + w / n / 2; p.caja(2.3, 2.7, .1, c, .2, -1.98, V); for (const y of [4.3, 7.5]) { p.caja(1.5, 1.9, .1, c, y, .02, '#f3f1ec'); p.caja(1.1, 1.5, .1, c, y + .2, .07, V); if (i % 2) p.caja(1.6, .7, .5, c, y - .1, .25, '#c9c6bd'); } } p.caja(16, .9, .1, 6, 13.8, 0, '#6b6f70');
}
export function clubUnion(p) { // Club de la Unión: blanco, columnas y vanos altos
  const w = 18, d = 22; p.caja(w, 11.4, d, 0, 0, -d / 2, '#eceae4'); p.caja(w + .6, .4, 1.6, 0, 11.2, .2, '#fff'); p.caja(w + .4, .4, 1.4, 0, 5.4, .3, '#fff'); p.caja(w * .8, .8, .1, 0, 4.4, .6, '#c22f2f'); for (let i = 0; i < 6; i++) { const x = -7.4 + i * 2.96; p.caja(2, i ? 4 : 0.1, .1, x, .2, .03, V); if (!i) medio(p, 2, 4.6, x, .2, .05, '#17191a'); p.caja(2, 4, .1, x, 6.3, .03, '#1f262a'); p.cil(.2, .22, 5, x + 1.48, 6, .7, B, 10); p.cil(.22, .25, 5.2, x + 1.48, 0, .7, B, 10); } baranda(p, w, 0, 11.6, .5, B); lados(p, w, d, 6, [1.2, 6.8], V, B, 1.2, 2.4);
}
export function corredor(p) { // casona blanca con dos pisos de corredores de madera a la vista
  const w = 27, d = 23, O = '#8a5631', a = 2.4; p.caja(w - a * 2, 8, d - a * 2, 0, 0, -d / 2, '#efece4'); p.caja(w, .35, d, 0, .1, -d / 2, '#8f8a80'); p.caja(w, .3, d, 0, 4, -d / 2, O); { const g = new T.CylinderGeometry(.42, .74, 1.5, 4).rotateY(PI / 4); g.scale(w, 1, d); p.add(g, '#9a7450', 0, 8.8, -d / 2); } p.caja(w + .3, .3, d + .3, 0, 7.8, -d / 2, O);
  const lado = (L, X, Z, ry) => { const s = Math.sin(ry), c = Math.cos(ry), n = Math.round(L / 2.9); baranda(p, L, X, .45, Z, O, ry); baranda(p, L, X, 4.3, Z, O, ry); for (let i = 0; i <= n; i++) { const o = -L / 2 + i * L / n; p.caja(.26, 7.6, .26, X + c * o, .3, Z - s * o, O, ry); if (i < n) { const u = o + L / n / 2, x = X + c * u - s * (a + .02), z = Z - s * u - c * (a + .02); for (const y of [.5, 4.5]) { p.caja(1.6, 2.7, .1, x, y, z, O, ry); p.caja(1.1, 2.3, .16, x, y + .1, z, V, ry); } } } };
  lado(w - .4, 0, -.2, 0); lado(w - .4, 0, -d + .2, PI); lado(d - .4, w / 2 - .2, -d / 2, PI / 2); lado(d - .4, -w / 2 + .2, -d / 2, -PI / 2);
}
const S = (w, d) => [[w, d, 0, -d / 2]];
export const CONTORNO = [ // nombre, modelo, x, z, giro, planta sólida
  ['torre', torre, 5, -4, 0, [[1.5, 1.5, 3, 3], [1.5, 1.5, -3, 3], [1.5, 1.5, 3, -3], [1.5, 1.5, -3, -3]]], ['glorieta', glorieta, 3.8, -35, 0, []],
  ['teatro', teatro, ...TEATRO, [[30.4, 46, 0, -23]]], ['protectora', protectora, -16.2, 63.1, PI - .17, S(15, 23)],
  ['casino', casino, 57.5, -48.5, -PI / 2, S(12, 24)], ['croata', croata, 51.6, -67, 0, S(13, 15)], ['esquina', esquina, 39, -67, 0, S(12, 22)], ['vidriado', vidriado, 59.5, -60, -PI / 2, S(10, 14)], ['banco', banco, 54.5, -34.8, -PI / 2, S(14, 19)],
  ['verde', verde, 57, -2, -PI / 2, S(28, 17)], ['bajo', bajo, 56.5, 20.5, -PI / 2, S(16, 15)], ['azul', azul, 56, 34.5, -PI / 2, S(11, 15)],
  ['hotel', hotel, -46.5, 5, PI / 2, S(60, 14)], ['clubUnion', clubUnion, 6, -69, 0, S(18, 22)], ['corredor', corredor, -18.5, -69, 0, S(27, 23)]];

// ---------- jardines, pileta y mobiliario
export const JARDIN = [-19, 28.5, -42, 30]; // x0, x1, z0, z1
const JARDINERAS = [[-10.7, -26.2, 1], [-8, -19, .9], [14.8, -26.4, 1], [2.4, -21.4, .8], [-15.6, -13, 1.3], [-10.4, -8.4, 1.3], [-14.8, 6.5, 1.3], [-18, -.6, 1.8], [-3, -13.6, 1.4], [28, -.7, 1.8], [23.5, 6.5, 1.3], [22.5, -11, 1.2], [18.5, -8, 1.1], [12, -24, .9]];
export const FAROLES = []; for (const z of [-60, -51, -42.5, -33.5, -23.5, -10.5, 7, 22, 33, 43, 52]) FAROLES.push([-23.5, z, 1]); for (const z of [-51, -32, -23, -10, 6.5, 21, 33, 45, 56]) FAROLES.push([32.5, z, 1]); for (const x of [-8, 16]) FAROLES.push([x, -43, 1], [x, 42, 1]);
export const VERDE = []; // [x, z, tipo, escala]
for (const [x, z] of [[-13, -36], [-6, -38], [20, -37], [-15, -31], [23, -32], [17, -14], [-8, -28], [-16, 2], [-15, -4], [24, 12], [19, 20], [-13, 22]]) VERDE.push([x, z, 'arb', .55 + rnd(x + z) * .3]); for (const [x, z] of [[24, -20], [-16, 26], [25.5, 26], [36, 8], [36, -14], [36, 28], [-28, 14], [-28, -20]]) VERDE.push([x, z, 'palma', .55 + rnd(x * z) * .25]);
export function mobiliario() {
  const p = new Pieza(), y0 = (x, z) => alt(x, z), piedra = '#6f6c67', mad = '#8b7762';
  const borde = (a, b, h = .42, w = .35, c = piedra) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(L / 5); for (let i = 0; i < n; i++) { const t = (i + .5) / n, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t; p.caja(L / n + .1, h + .3, w, x, y0(x, z) - .3, z, c, -Math.atan2(b[1] - a[1], b[0] - a[0])); } };
  for (const g of PRADOS) g.forEach((q, i) => borde(q, g[(i + 1) % g.length]));
  // toldos azules al costado oriente del teatro
  for (let i = 0; i < 4; i++) { const x = 27.2 - i * .55, z = 76 + i * 4.6, y = y0(x, z); for (const u of [-1.5, 1.5]) for (const w of [-1.6, 1.6]) p.cil(.045, .045, 2.3, x + u, y, z + w, '#d9dcde', 6); { const g = new T.CylinderGeometry(.12, 2.55, .85, 4).rotateY(PI / 4); p.add(g, i % 2 ? '#2f74c4' : '#3f8bd6', x, y + 2.7, z); } p.caja(3.4, .22, 3.5, x, y + 2.1, z, i % 2 ? '#2a68b0' : '#387fc4'); p.caja(.8, .8, 2.6, x + .9, y, z, '#e9e6df'); for (let k = 0; k < 4; k++) p.caja(.4, .22, .4, x + .9, y + .8, z - .95 + k * .62, ['#c8452f', '#e2b23c', '#3f7f5a', '#7a4d8a'][(k + i) % 4]); }
  for (const [x, z, r] of JARDINERAS) { const y = y0(x, z); p.add(new T.TorusGeometry(r, .16, 6, 18).rotateX(PI / 2), '#d9d4c8', x, y + .35, z); p.cil(r, r, .4, x, y, z, '#77716a', 18); p.esf(r * .8, x, y + .5, z, rnd(x) < .5 ? '#5c7a3f' : '#486631', .75, 9); }
  const pergola = (x, z, a = 0) => { const y = y0(x, z), s = Math.sin(a), c = Math.cos(a), q = (u, w) => [x + c * u + s * w, z - s * u + c * w]; for (const u of [-1.1, 1.1]) for (const w of [-2.8, 0, 2.8]) { const [X, Z] = q(u, w); p.caja(.14, 2.5, .14, X, y, Z, '#4c4a47', a); } for (let i = 0; i < 12; i++) { const [X, Z] = q(0, -3.1 + i * .56); p.caja(2.9, .08, .22, X, y + 2.5, Z, mad, a); } for (const u of [-.65, .65]) { const [X, Z] = q(u, 0); p.caja(.55, .1, 5, X, y + .45, Z, mad, a); p.caja(.4, .45, .3, X, y, Z, '#4c4a47', a); } };
  for (const z of [-51, -36, -22, -7, 25, 41]) pergola(-29.5, z); for (const z of [-20, -2, 14, 40]) pergola(37.5, z); for (const x of [-10.5, 11]) pergola(x, -61.5, PI / 2);
  // arbusto de flores rojas del costado oriente
  for (let i = 0; i < 84; i++) { const x = 26.1 + rnd(i) * 1.7, z = 2.8 + i / 84 * 8, k = rnd(i + 4); p.esf(.2 + k * .22, x, y0(x, z) + .22 + rnd(i + 9) * .5, z, i % 4 === 0 ? '#4c5f34' : i % 3 ? '#a3222f' : '#7e1a26', .85, 6); }
  // pileta: dos espejos que se abren hacia el sur, con pasarela de tablas
  const nivel = Math.max(y0(5, 10), y0(5, 28)) + .12; for (const s of [-1, 1]) { const Q = [[1.6, 9.5], [3.6, 9.5], [5.8, 28.3], [1.6, 28.3]].map(([u, z]) => [5 + s * u, z]); Q.forEach((a, i) => { const b = Q[(i + 1) % 4], L = Math.hypot(b[0] - a[0], b[1] - a[1]); p.caja(L + .3, .55, .3, (a[0] + b[0]) / 2, nivel - .3, (a[1] + b[1]) / 2, '#2f62ad', -Math.atan2(b[1] - a[1], b[0] - a[0])); }); }
  p.caja(3, .3, 19.4, 5, nivel - .14, 19, '#8d8272'); for (let i = 0; i < 48; i++) p.caja(3.02, .012, .05, 5, nivel + .155, 9.5 + i * .4, '#5f564b'); p.caja(3, .3, .5, 5, nivel - .33, 9.08, '#7d7263');
  { const caja = (x0, x1, z0, z1, t) => pisable([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], t); caja(3.5, 6.5, 9.3, 28.7, nivel + .165); caja(3.5, 6.5, 8.83, 9.33, nivel - .03); for (const s of [-1, 1]) pisable([[5 + s * 1.5, 9.5], [5 + s * 3.7, 9.5], [5 + s * 5.9, 28.3], [5 + s * 1.5, 28.3]], nivel + .02); } // se camina sobre las tablas, y en el agua hasta los tobillos
  // bancas del Paseo Baquedano y contorno de sus palmeras
  mueblesPaseo(p, y0, mad);
  // tranvía turístico
  if (M.paseo) { const x = rielX(132), z = 132, y = y0(x, z), R = '#8c2f23', K = '#a87a45'; p.caja(2, .3, 7.4, x, y + .55, z, '#2b2b2b'); p.caja(2.1, .9, 7, x, y + .85, z, R); for (let i = 0; i < 7; i++) for (const s of [-1, 1]) p.caja(.1, 1.5, .1, x + s * .98, y + 1.7, z - 3 + i, K); p.caja(2.3, .18, 7.8, x, y + 3.2, z, K); p.caja(1.5, .35, 6.4, x, y + 3.35, z, K); for (const u of [-2.2, 2.2]) for (const s of [-1, 1]) p.add(new T.CylinderGeometry(.38, .38, .14, 14).rotateZ(PI / 2), '#222', x + s * .75, y + .38, z + u); for (let i = 0; i < 6; i++) p.caja(1.8, .1, .4, x, y + 1.6, z - 2.6 + i * 1.05, K); }
  const agua = new T.BufferGeometry(), P = []; for (const s of [-1, 1]) { const q = [[1.7, 9.7], [3.5, 9.7], [5.65, 28.1], [1.7, 28.1]].map(([u, z]) => [5 + s * u, nivel + .12, z]); P.push(...q[0], ...q[1], ...q[2], ...q[0], ...q[2], ...q[3]); } agua.setAttribute('position', new T.Float32BufferAttribute(P, 3)); agua.computeVertexNormals();
  const ma = new T.MeshPhongMaterial({ color: '#3f86cf', specular: '#ffffff', shininess: 120, transparent: true, opacity: .88, side: T.DoubleSide }), ch = []; for (const s of [-1, 1]) for (let i = 0; i < 16; i++) { const t = i / 15, z = 10.5 + t * 16.8, a = 5 + s * (3.3 + t * 2), g = new T.TorusGeometry(1 + t * .5, .035, 4, 10, PI); g.applyMatrix4(new T.Matrix4().makeTranslation((a + 5 + s * 1.9) / 2, nivel + .1, z)); ch.push(g); }
  const cg = new Pieza(); ch.forEach(g => cg.add(g, '#eef6fb')); const chorros = new T.Mesh(cg.geo(), new T.MeshBasicMaterial({ color: '#eaf4fb', transparent: true, opacity: .55 }));
  return { fijo: p.geo(), agua: new T.Mesh(agua, ma), chorros };
}
const [X0, X1, Z0, Z1] = JARDIN; // los ocho prados entre las diagonales
export const PRADOS = [
  [[X0, Z0], [-5, Z0], [-5, -33], [-2.5, -28], [3.8, -25.6], [10, -28], [12.6, -33], [12.6, Z0], [X1, Z0], [X1, -30], [11.5, -14.5], [-1.5, -14.5], [X0, -31]],
  [[X0, -24], [-6.5, -11], [-6.5, 3.5], [X0, 15]], [[X1, -23], [16.5, -11], [16.5, 3.5], [X1, 15]],
  [[X0, 22], [-1.8, 7.8], [1.4, 9.2], [-.9, 29], [-.9, Z1], [X0, Z1]], [[X1, 22], [11.8, 7.8], [8.6, 9.2], [10.9, 29], [10.9, Z1], [X1, Z1]]];
{ const en = (x, z) => PRADOS.some(p => { let d = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const a = p[i], b = p[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) d = !d; } return d; }); for (let i = VERDE.length; i--;) { const [x, z] = VERDE[i]; if (x > X0 - 1 && x < X1 + 1 && z > Z0 - 1 && z < Z1 + 1 && ![[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].every(([a, b]) => en(x + a, z + b))) VERDE.splice(i, 1); } } // los pasillos van despejados: solo hay árboles en el pasto

// ---------- pavimentos (losa de piedra gris y tablas), en paños finos sobre el suelo
const traza = (g, q, F) => { g.beginPath(); q.forEach((u, i) => g[i ? 'lineTo' : 'moveTo'](...F(u))); g.closePath(); };
function losa(g, x0, z0, w, d, s, F, paso = 1.1) { g.fillStyle = '#93918d'; const [a, b] = F([x0, z0]); g.fillRect(a, b, w * s, d * s); for (let z = Math.floor(z0 / paso); z * paso < z0 + d; z++) for (let x = Math.floor(x0 / paso) - 1; x * paso < x0 + w; x++) { const r = rnd(x * 13.7 + z * 71.3), v = 130 + r * 34, o = (z & 1) * paso * .5; g.fillStyle = `rgb(${v | 0},${v - 2 | 0},${v - 5 | 0})`; const [X, Y] = F([x * paso + o, z * paso]); g.fillRect(X + .5, Y + .5, paso * s - 1, paso * s - 1); } }
function tablas(g, q, F, s, a = 0) { g.save(); traza(g, q, F); g.clip(); g.fillStyle = '#85796c'; g.fill(); let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const [x, z] of q) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); } const [cx, cy] = F([(x0 + x1) / 2, (z0 + z1) / 2]), R = Math.hypot(x1 - x0, z1 - z0) / 2 * s; g.translate(cx, cy); g.rotate(a); for (let y = -R, i = 0; y < R; y += .24 * s, i++) { const v = rnd(i * 3.3 + cx); g.fillStyle = `rgba(${v < .5 ? '50,40,32' : '180,165,148'},${.06 + v * .16})`; g.fillRect(-R, y, 2 * R, .2 * s); g.fillStyle = 'rgba(35,28,22,.45)'; g.fillRect(-R, y, 2 * R, Math.max(1, .035 * s)); } g.restore(); }
export function pavimentos(sc, malla, aniso) {
  const pano = (x, z, tam, n, f) => { const c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'), s = n / tam; f(g, s, ([u, w]) => [(u - x) * s, (w - z) * s]); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = aniso; const m = new T.Mesh(malla(x, z, tam, 10, false), new T.MeshLambertMaterial({ map: t, alphaTest: .5, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 })); m.position.y = .035; m.receiveShadow = true; sc.add(m); };
  const rieles = (g, F, s, pts) => { for (const o of [-.55, .55]) { g.strokeStyle = '#3c3a38'; g.lineWidth = .11 * s; g.beginPath(); pts.forEach(([x, z], i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; g[i ? 'lineTo' : 'moveTo'](...F([x + (b[1] - a[1]) / L * o, z - (b[0] - a[0]) / L * o])); }); g.stroke(); } };
  const via = [[24.5, -110], [24.5, -78], [26, -68], [31, -58], [37, -47], [41, -34], [42.6, -20], [42.6, 62]];
  pano(-60, -110, 180, 2048, (g, s, F) => {
    const zona = [[-34.5, -68.8], [15, -68.8], [15, -99], [33, -99], [33, -66.8], [58, -66.8], [58, -28], [118, -28], [118, -17], [57, -17], [57, 50], [112, 57], [112, 69], [56, 66], [56, 70], [35.4, 70], [35.4, 74], [24, 72], [-8, 66], [-34.5, 63]];
    g.save(); traza(g, zona, F); g.clip(); losa(g, -60, -110, 180, 180, s, F);
    // jardines: piedra de borde, tablas en las diagonales, césped
    traza(g, [[X0 - .3, Z0 - .3], [X1 + .3, Z0 - .3], [X1 + .3, Z1 + .3], [X0 - .3, Z1 + .3]], F); g.save(); g.clip(); tablas(g, [[X0 - 1, Z0 - 1], [X1 + 1, Z0 - 1], [X1 + 1, Z1 + 1], [X0 - 1, Z1 + 1]], F, s, 0); g.restore();
    g.save(); traza(g, [[X0, -31], [-1.5, -14.5], [11.5, -14.5], [X1, -30], [X1, -23], [16.5, -11], [16.5, 3.5], [X1, 15], [X1, 22], [11.8, 7.8], [-1.8, 7.8], [X0, 22], [X0, 15], [-6.5, 3.5], [-6.5, -11], [X0, -24]], F); g.clip(); tablas(g, [[X0, -31], [X1, -31], [X1, 22], [X0, 22]], F, s, 0); g.restore();
    { const [a, b] = F([3.8, -34]); g.save(); g.beginPath(); g.arc(a, b, 9 * s, 0, 7); g.rect(...F([-5, -43]), 17.6 * s, 9 * s); g.clip(); losa(g, -8, -44, 24, 24, s, F, .8); g.restore(); g.strokeStyle = '#6d4d42'; g.lineWidth = .35 * s; for (const r of [5.4, 8.4]) { g.beginPath(); g.arc(a, b, r * s, 0, 7); g.stroke(); } }
    for (const q of PRADOS) { g.save(); traza(g, q, F); g.fillStyle = '#64803f'; g.fill(); g.clip(); for (let i = 0; i < 2600; i++) { const [a, b] = F([X0 + rnd(i + q[1][0]) * 48, Z0 + rnd(i * 1.7 + q[1][1]) * 73]); g.fillStyle = ['rgba(120,150,75,.5)', 'rgba(70,96,45,.5)', 'rgba(125,100,65,.35)'][i % 3]; g.fillRect(a, b, 2 + i % 7, 2 + i % 4); } g.restore(); }
    { const [a, b] = F([-1, -10]); g.save(); g.beginPath(); g.rect(a, b, 12 * s, 12 * s); g.clip(); losa(g, -1, -10, 12, 12, s, F, .6); g.fillStyle = 'rgba(240,236,226,.45)'; g.fillRect(a, b, 12 * s, 12 * s); g.restore(); }
    rieles(g, F, s, via); // tablas de la terraza nororiente
    tablas(g, [[34, -66.5], [47, -66.5], [57, -44], [57, -36], [52, -40]], F, s, 1); g.restore();
  });
  pano(14, 68, 44, 640, (g, s, F) => { g.save(); traza(g, [[16, 69.6], [36.7, 69.6], [36.7, 72], [33.2, 75.5], [33.2, 107.6], [17, 112]], F); g.clip(); losa(g, 14, 68, 44, 46, s, F); g.restore(); }); // costado oriente del teatro
  if (M.paseo) pisoPaseo(pano, rieles, LIV ? 512 : 1024);
}
// faroles y palmeras a lo largo del paseo
export const hileras = () => hilerasPaseo(FAROLES, VERDE);
