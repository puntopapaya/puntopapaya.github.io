// Autos del juego. Carrocerías dibujadas a mano con medidas parecidas a las de cada modelo; las insignias están redibujadas, no son los logos originales.
import { T } from './mundo.js';
import { Pieza } from './monumentos.js';
import { GEN, carroceriaDemio, ruedaDemio } from './demio.js';
const PI = Math.PI, N = '#17242a', G = '#1b1e20';
export const COLORES = ['#eceae4', '#b9bdc0', '#3a3f45', '#17191b', '#a5262a', '#24528a', '#7e97ab', '#b9a98a'];
// azul profundo, gris, violeta, celeste y azul de los avisos, más los colores que se ven en la calle
const DEMIO = ['#1a2c55', '#46525b', '#4d3570', '#8dbbd3', '#2a5cad', '#a8141f', '#eceae4', '#b9bdc0', '#1b1d20', '#7cab3c'];
const CUBO = ['#a9c4d8', '#eceae4', '#17191b', '#b9bdc0', '#6b3f2c', '#7f8f5a', '#24528a', '#c9b48a'];
const HILUX = ['#eceae4', '#2b3137', '#b9bdc0', '#17191b', '#8f1d22', '#c07a35', '#24406e', '#8b8779'];
const gen = i => MODELOS[i][0] === 'Toyota Hilux' ? 'hx' : MODELOS[i][0] === 'Nissan Cube' ? 'cu' : MODELOS[i][0] !== 'Mazda Demio' ? null : i ? 'de' : 'dj';
// formas: cap largo del capó, par largo del parabrisas, fin dónde termina el techo (desde atrás), luna base del vidrio trasero, belt línea de cintura, nar altura de la nariz
const F = {
  hatch: { cap: .92, par: .92, fin: .42, luna: .1, belt: .9, sub: .12, nar: .7, max: 38, ac: 1 }, alto: { cap: .62, par: .42, fin: .14, luna: .05, belt: .94, sub: .03, nar: .8, max: 33, ac: .9 },
  sedan: { cap: 1.2, par: .85, fin: 1.3, luna: .62, belt: .9, sub: .06, nar: .7, mal: 1, max: 43, ac: 1.12 }, wagon: { cap: 1.05, par: .85, fin: .5, luna: .14, belt: .91, sub: .07, nar: .72, max: 40, ac: 1.03 },
  van: { cap: .78, par: 1.05, fin: .32, luna: .08, belt: .98, sub: .04, nar: .78, max: 35, ac: .92 }, suv: { cap: 1.15, par: .68, fin: .42, luna: .16, belt: 1.1, sub: .04, nar: .96, max: 38, ac: .98 },
  furgon: { cap: .8, par: .8, fin: .14, luna: .05, belt: 1.1, sub: 0, nar: .92, max: 32, ac: .85 }, muscle: { cap: 1.72, par: .72, fin: 1.4, luna: .5, belt: .95, sub: .03, nar: .8, mal: 1.02, max: 54, ac: 1.55 },
  coupe: { cap: 1.45, par: .85, fin: 1.35, luna: .45, belt: .88, sub: .08, nar: .68, mal: .98, max: 50, ac: 1.4 }, pick: { cap: 1.25, par: .68, fin: 2.35, luna: 2.2, belt: 1.12, sub: 0, nar: 1, mal: 1.12, max: 38, ac: 1 } };
/* nombre, forma, largo, ancho, alto, peso en el tráfico */
export const MODELOS = [
  ['Mazda Demio', 'hatch', 4.06, 1.695, 1.5, 28],
  ['Toyota Vitz', 'hatch', 3.79, 1.7, 1.52, 9], ['Toyota Ist', 'hatch', 3.86, 1.69, 1.53, 4], ['Toyota Ractis', 'van', 3.96, 1.7, 1.66, 3], ['Toyota Passo', 'alto', 3.6, 1.67, 1.54, 4], ['Toyota Mark X', 'sedan', 4.73, 1.78, 1.44, 3], ['Toyota Crown', 'sedan', 4.84, 1.78, 1.47, 2], ['Toyota Allion', 'sedan', 4.57, 1.7, 1.48, 3], ['Toyota Premio', 'sedan', 4.6, 1.7, 1.48, 2], ['Toyota Ipsum', 'van', 4.69, 1.76, 1.66, 2], ['Toyota Wish', 'wagon', 4.56, 1.7, 1.59, 4], ['Toyota Noah', 'furgon', 4.6, 1.7, 1.85, 3], ['Toyota Voxy', 'furgon', 4.6, 1.7, 1.85, 2],
  ['Nissan Dualis', 'suv', 4.3, 1.78, 1.61, 3], ['Nissan Cube', 'alto', 3.73, 1.67, 1.64, 5], ['Nissan Note', 'hatch', 4.02, 1.69, 1.54, 5],
  ['Honda Fit', 'hatch', 3.9, 1.7, 1.53, 7], ['Honda Freed', 'van', 4.22, 1.7, 1.72, 2], ['Honda Stream', 'wagon', 4.57, 1.7, 1.55, 2], ['Honda Airwave', 'wagon', 4.35, 1.7, 1.52, 2],
  ['Mazda Axela', 'hatch', 4.46, 1.76, 1.47, 4], ['Mazda Atenza', 'sedan', 4.74, 1.8, 1.45, 3], ['Mazda MPV', 'van', 4.87, 1.85, 1.69, 2], ['Suzuki Solio', 'alto', 3.71, 1.62, 1.77, 3], ['Suzuki Wagon R', 'alto', 3.39, 1.48, 1.64, 3],
  ['Kia Mohave', 'suv', 4.88, 1.92, 1.81, 2], ['Kia K3', 'sedan', 4.56, 1.78, 1.44, 2], ['Kia K5', 'sedan', 4.85, 1.84, 1.46, 3], ['Kia K7', 'sedan', 4.97, 1.85, 1.48, 1], ['Hyundai Avante', 'sedan', 4.53, 1.78, 1.44, 4], ['Hyundai Grandeur', 'sedan', 4.91, 1.86, 1.47, 2], ['Hyundai Starex', 'furgon', 5, 1.92, 1.94, 4], ['Renault Samsung SM3', 'sedan', 4.62, 1.81, 1.48, 2], ['Renault Samsung SM5', 'sedan', 4.89, 1.86, 1.49, 2], ['Renault Samsung QM5', 'suv', 4.52, 1.86, 1.7, 2],
  ['Dodge Charger', 'muscle', 5.04, 1.9, 1.48, 1.5], ['Dodge Challenger', 'muscle', 5.02, 1.92, 1.45, 1.5], ['Chevrolet Camaro', 'muscle', 4.84, 1.92, 1.36, 1.5], ['Ford Mustang', 'muscle', 4.78, 1.88, 1.38, 1.5], ['Infiniti G37', 'coupe', 4.65, 1.82, 1.39, 1], ['Infiniti G35', 'sedan', 4.75, 1.77, 1.45, 1], ['Acura TSX', 'sedan', 4.72, 1.84, 1.44, 1], ['Scion xB', 'alto', 4.25, 1.76, 1.64, 1], ['Scion tC', 'coupe', 4.42, 1.76, 1.41, 1],
  ['Toyota Hilux', 'pick', 5.33, 1.855, 1.815, 10], ['Mazda Demio', 'hatch', 3.9, 1.695, 1.475, 16]];
const suma = MODELOS.reduce((a, m) => a + m[5], 0);
export const elegir = r => { r *= suma; for (let i = 0; i < MODELOS.length; i++) if ((r -= MODELOS[i][5]) <= 0) return i; return 0; };
export const color = (i, r) => { const L = !gen(i) ? COLORES : { cu: CUBO, hx: HILUX }[gen(i)] || DEMIO; return L[r * L.length | 0]; };
export function ficha(i) { const [n, f, l, w, h] = MODELOS[i], F_ = F[f], g = gen(i); if (g) return { n, f, l, w, h, max: F_.max, ac: F_.ac, rr: GEN[g].rr, ejes: GEN[g].ejes }; return { n, f, l, w, h, max: F_.max, ac: F_.ac, rr: f === 'suv' || f === 'pick' ? .37 : f === 'muscle' || f === 'coupe' ? .35 : l < 3.8 ? .29 : .32, ejes: [l / 2 - (f === 'muscle' || f === 'pick' || f === 'suv' ? .9 : .74), -l / 2 + (f === 'hatch' || f === 'alto' ? .62 : f === 'pick' ? 1.15 : .92)] }; }
export const ruedaDe = i => gen(i) ? ruedaDemio[gen(i)] : rueda;
export function carroceria(i, col) { // [carrocería, faros, luces traseras]
  if (gen(i)) return carroceriaDemio(gen(i), col);
  const m = ficha(i), s = F[m.f], { l, w, h } = m, a = l / 2, D = i === 0, p = new Pieza(), dl = new Pieza(), tr = new Pieza(), cuad = m.f === 'alto' || m.f === 'furgon', mus = m.f === 'muscle', b0 = mus || m.f === 'suv' || m.f === 'pick' ? .4 : .28;
  const per = (pts, W, c, x = 0, bis = .06) => { const S = new T.Shape(pts.map(q => new T.Vector2(...q))); p.add(new T.ExtrudeGeometry(S, { depth: Math.max(.01, W - bis * 2), bevelEnabled: bis > 0, bevelSize: bis, bevelThickness: bis, bevelSegments: 2, steps: 1 }).translate(0, 0, -(W - bis * 2) / 2).rotateY(-PI / 2), c, x, 0, 0); };
  const bt = s.belt, bk = s.mal || bt + s.sub, zA = a - s.cap, zB = zA - s.par, zC = -a + s.fin, zD = -a + s.luna, W2 = w * (cuad ? .93 : .87);
  // cuerpo inferior
  per([[-a + .1, b0], [-a + .02, .52], [-a + .04, bk - .14], [-a + .12, bk - .02], [zA, bt], [zA + s.cap * .55, bt - (bt - s.nar) * .32], [a - .2, s.nar + .02], [a - .07, s.nar - .12], [a - .04, .5], [a - .12, b0]], w, col);
  // cabina oscura, techo y parantes del color de la carrocería
  per([[zD, bk - .06], [zC, h - .05], [zB, h - .04], [zA + .04, bt - .05]], W2, N, 0, .05); per([[zC - .02, h - .06], [zC + .1, h], [zB - .12, h], [zB + .05, h - .07]], W2 - .03, col, 0, .05);
  const x = W2 / 2 + .004, par = (q) => { for (const k of [-1, 1]) per(q, .03, col, k * x, 0); }, g = .09;
  par([[zA + .1, bt - .02], [zA + .1 - g * 1.4, bt - .02], [zB - g, h - .08], [zB + .02, h - .06]]); par([[zD - .02, bk - .04], [zC - .02, h - .06], [zC + (mus ? .5 : .2), h - .07], [zD + (s.mal ? .24 : .2) + (mus ? .5 : 0), bk - .04]]);
  const zm = m.f === 'pick' ? (zB + zC) / 2 - .1 : zB - (zB - zC) * (mus || m.f === 'coupe' ? .9 : .42) + .12; if (!mus && m.f !== 'coupe') par([[zm, bt], [zm - .08, bt], [zm - .1, h - .07], [zm - .02, h - .07]]); if (['van', 'furgon', 'wagon', 'suv'].includes(m.f)) { const z = zD + (zm - zD) * .42; par([[z, bt], [z - .08, bt], [z - .06, h - .07], [z + .02, h - .07]]); }
  // pasos de rueda, estribo y juntas de puerta
  for (const z of m.ejes) for (const k of [-1, 1]) p.add(new T.CylinderGeometry(m.rr + .07, m.rr + .07, .06, 18).rotateZ(PI / 2), G, k * (w / 2 - .014), m.rr + .01, z); p.caja(w - .1, .16, l - .7, 0, .2, 0, G);
  for (const k of [-1, 1]) { const X = k * (w / 2 + .002); for (const z of m.f === 'coupe' || mus ? [zA - .15, zA - 1.35] : [zA - .12, zm - .04, m.ejes[1] + .42]) p.caja(.012, bt - .5, .016, X, .46, z, G); for (const z of m.f === 'coupe' || mus ? [zA - 1.2] : [zm + .12, m.ejes[1] + .56]) p.caja(.03, .035, .17, X, bt - .13, z, col); p.caja(.02, .05, l * .42, X, .36, 0, D ? col : G); p.caja(.19, .13, .11, k * (w / 2 + .06), bt + .05, zA - .28, col); p.caja(.05, .06, .06, k * (w / 2 - .06), bt + .03, zA - .28, G); }
  // frente
  const fy = s.nar - (cuad ? .16 : .13), fw = cuad ? .3 : .38, zf = a + .03; for (const k of [-1, 1]) { const X = k * (w / 2 - fw / 2 - .05); if (D || m.f === 'hatch') { dl.add(new T.SphereGeometry(.17, 10, 8).scale(1.05, .72, .75).rotateY(k * .45), '#fff', k * (w / 2 - .22), fy + .02, a - .16); } else if (mus) { for (const u of [-.1, .1]) dl.add(new T.CylinderGeometry(.085, .085, .05, 12).rotateX(PI / 2), '#fff', X + u, fy, zf); } else dl.caja(fw, cuad ? .2 : .13, .09, X, fy - .07, zf - .03, '#fff'); p.add(new T.CylinderGeometry(.06, .06, .04, 10).rotateX(PI / 2), '#cfd3d2', k * (w / 2 - .26), .42, a + .01); }
  if (mus) { p.caja(w - .3, .24, .05, 0, fy - .12, zf - .03, G); p.caja(w * .6, .07, .8, 0, bt - .1, zA + .75, col); } else if (D) { p.add(new T.CylinderGeometry(.36, .3, .05, 18, 1).rotateX(PI / 2).scale(1, .34, 1), G, 0, .43, zf); p.caja(.5, .05, .05, 0, fy, zf - .02, G); } else p.caja(w - fw * 2 - .3, m.f === 'suv' || m.f === 'pick' ? .24 : .13, .05, 0, fy - .08, zf - .02, m.f === 'sedan' ? '#8f9496' : G); p.caja(w * .55, .12, .05, 0, .36, a, G); p.caja(.4, .12, .03, 0, .37, a + .05, '#ecebe4');
  // atrás
  const zt = -a - .045; for (const k of [-1, 1]) { const X = k * (w / 2 - .13); if (s.mal && m.f !== 'pick') tr.caja(mus ? w * .4 : .36, .15, .08, k * (w / 2 - (mus ? w * .22 : .23)), bk - .28, zt + .02, '#f00'); else if (D) tr.add(new T.SphereGeometry(.15, 10, 8).scale(.8, 1.25, .5), '#f00', k * (w / 2 - .17), bk - .17, zt + .1); else tr.caja(.15, m.f === 'pick' ? .28 : .36, .08, X, bk - .28, zt + .04, '#f00'); }
  p.caja(.4, .12, .03, 0, s.mal ? .5 : .68, zt - .005, '#ecebe4'); p.caja(w - .16, .1, .06, 0, .36, zt + .02, m.f === 'pick' ? '#8f9496' : G); if (D || m.f === 'hatch') p.caja(W2 - .14, .04, .2, 0, h - .05, zC - .05, col); if (mus || m.f === 'coupe') p.caja(w * .7, .04, .2, 0, bk + .08, zt + .2, col); p.cil(.03, .03, .1, w * .28, .26, zt - .02, '#8f9496', 8);
  if (m.f === 'suv') for (const k of [-1, 1]) p.caja(.04, .05, -zC + zB - .3, k * (W2 / 2 - .1), h + .01, (zC + zB) / 2, '#9aa0a2'); if (m.f === 'pick') { p.caja(w - .24, .04, 1.86, 0, bk + .005, zt + 1.08, '#1e2123'); for (const k of [-1, 1]) p.caja(.1, .16, 2, k * (w / 2 - .06), bk - .02, zt + 1.08, col); p.caja(w - .02, .16, .1, 0, bk - .02, zt + .08, col); p.caja(w - .3, .5, .06, 0, bk, zt + 2, '#26292b'); }
  return [p.geo(), dl.geo(), tr.geo()];
}
// auto estacionado: carrocería, luces y ruedas en una sola malla
export function detenido(i, col) {
  const m = ficha(i), R = new Pieza(), L = carroceria(i, col);
  for (const z of m.ejes) for (const k of [-1, 1]) { const x = k * (m.w / 2 - .03); if (gen(i)) { const q = ruedaDe(i).clone().scale(m.rr, m.rr, m.rr).translate(k * (m.w / 2 - .1), m.rr, z); for (const [a, b] of [['P', 'position'], ['N', 'normal'], ['C', 'color']]) for (const v of q.attributes[b].array) R[a].push(v); continue; } R.add(new T.CylinderGeometry(m.rr, m.rr, .2, 14).rotateZ(PI / 2), '#17181a', x, m.rr, z); R.add(new T.CylinderGeometry(m.rr * .66, m.rr * .66, .23, 12).rotateZ(PI / 2), '#50555a', x, m.rr, z); for (let e = 0; e < 5; e++) R.add(new T.BoxGeometry(.25, m.rr * 1.2, m.rr * .2).rotateX(e * PI / 5), '#c9cdce', x, m.rr, z); }
  const G = [L[0], L[1], L[2], R.geo()].map(g => g.index ? g.toNonIndexed() : g), o = new T.BufferGeometry(); for (const k of ['position', 'normal', 'color']) { const n = G.reduce((a, g) => a + g.attributes[k].array.length, 0), A = new Float32Array(n); let j = 0; for (const g of G) { A.set(g.attributes[k].array, j); j += g.attributes[k].array.length; } o.setAttribute(k, new T.BufferAttribute(A, 3)); } return o;
}
export const rueda = (() => { const p = new Pieza(); p.add(new T.CylinderGeometry(1, 1, .62, 22).rotateZ(PI / 2), '#17181a'); p.add(new T.CylinderGeometry(.66, .66, .65, 18).rotateZ(PI / 2), '#50555a'); for (let i = 0; i < 5; i++) p.add(new T.BoxGeometry(.68, 1.2, .2).translate(0, 0, 0).rotateX(i * PI / 5), '#c9cdce'); p.add(new T.CylinderGeometry(.16, .16, .72, 10).rotateZ(PI / 2), '#8d9294'); return p.geo(); })();

/* ---- insignias: una lámina con el símbolo de cada marca y el nombre de cada modelo */
const MARCAS = ['Mazda', 'Toyota', 'Nissan', 'Honda', 'Suzuki', 'Kia', 'Hyundai', 'Renault Samsung', 'Dodge', 'Chevrolet', 'Ford', 'Infiniti', 'Acura', 'Scion'];
const marca = n => MARCAS.findIndex(m => n.startsWith(m));
export const modelo = n => n.slice(MARCAS[marca(n)].length + 1); // la marca ya va en el símbolo
const SIM = [ // símbolos simples en un cuadro de 100 x 100
  g => { g.beginPath(); g.ellipse(50, 50, 44, 36, 0, 0, 7); g.stroke(); g.beginPath(); g.moveTo(8, 42); g.quadraticCurveTo(38, 40, 50, 66); g.quadraticCurveTo(62, 40, 92, 42); g.stroke(); },
  g => { for (const [x, y, a, b] of [[50, 50, 45, 32], [50, 38, 28, 13], [50, 50, 12, 31]]) { g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 7); g.stroke(); } },
  g => { g.beginPath(); g.arc(50, 50, 38, 0, 7); g.stroke(); g.fillRect(2, 39, 96, 22); g.fillStyle = '#20262a'; g.font = '700 18px Montserrat,Arial'; g.textAlign = 'center'; g.fillText('NISSAN', 50, 57); },
  g => { g.beginPath(); g.roundRect(10, 14, 80, 72, 14); g.stroke(); g.beginPath(); g.moveTo(28, 24); g.lineTo(34, 76); g.moveTo(72, 24); g.lineTo(66, 76); g.moveTo(31, 50); g.lineTo(69, 50); g.lineWidth = 11; g.stroke(); },
  g => { g.beginPath(); g.moveTo(88, 34); g.lineTo(50, 8); g.lineTo(14, 34); g.lineTo(66, 66); g.lineTo(50, 78); g.lineTo(28, 62); g.lineTo(12, 68); g.lineTo(50, 94); g.lineTo(88, 66); g.lineTo(36, 34); g.lineTo(50, 24); g.lineTo(72, 40); g.closePath(); g.fill(); },
  g => { g.beginPath(); g.ellipse(50, 50, 47, 28, 0, 0, 7); g.stroke(); g.font = '900 34px Arial'; g.textAlign = 'center'; g.fillText('KIA', 50, 62); },
  g => { g.beginPath(); g.ellipse(50, 50, 46, 30, 0, 0, 7); g.stroke(); g.lineWidth = 10; g.beginPath(); g.moveTo(38, 26); g.quadraticCurveTo(36, 56, 26, 72); g.moveTo(74, 28); g.quadraticCurveTo(64, 46, 62, 74); g.moveTo(33, 54); g.quadraticCurveTo(50, 40, 67, 48); g.stroke(); },
  g => { g.beginPath(); g.ellipse(50, 50, 46, 30, 0, 0, 7); g.stroke(); g.beginPath(); g.moveTo(6, 54); g.bezierCurveTo(34, 24, 62, 78, 94, 46); g.stroke(); },
  g => { g.font = '900 28px Arial'; g.fillText('DODGE', 0, 60, 74); g.fillStyle = '#c9252b'; for (const x of [78, 89]) { g.beginPath(); g.moveTo(x + 5, 38); g.lineTo(x + 12, 38); g.lineTo(x + 5, 62); g.lineTo(x - 2, 62); g.fill(); } },
  g => { g.fillStyle = '#d9a92f'; g.beginPath(); for (const q of [[2, 62], [10, 38], [36, 38], [36, 28], [70, 28], [68, 38], [98, 38], [90, 62], [64, 62], [64, 72], [30, 72], [32, 62]]) g.lineTo(...q); g.closePath(); g.fill(); g.lineWidth = 4; g.stroke(); },
  g => { g.fillStyle = '#1d4a9c'; g.beginPath(); g.ellipse(50, 50, 47, 25, 0, 0, 7); g.fill(); g.lineWidth = 4; g.stroke(); g.fillStyle = '#fff'; g.font = 'italic 700 32px Georgia'; g.textAlign = 'center'; g.fillText('Ford', 50, 60); },
  g => { g.beginPath(); g.ellipse(50, 50, 45, 27, 0, 1.9, 7.5); g.stroke(); g.beginPath(); g.moveTo(34, 78); g.lineTo(50, 34); g.lineTo(66, 78); g.stroke(); },
  g => { g.beginPath(); g.ellipse(50, 50, 40, 38, 0, 0, 7); g.stroke(); g.beginPath(); g.moveTo(32, 80); g.lineTo(46, 20); g.moveTo(68, 80); g.lineTo(54, 20); g.moveTo(38, 60); g.lineTo(62, 60); g.stroke(); },
  g => { g.beginPath(); g.ellipse(50, 50, 47, 26, 0, 0, 7); g.stroke(); g.font = '900 24px Arial'; g.textAlign = 'center'; g.fillText('SCION', 50, 59); }];
let mI; const GI = {}, AI = 1024, celI = i => [i % 8 * 128, Math.floor(i / 8) * 128];
export function insignia(i) {
  if (!mI) { const c = document.createElement('canvas'); c.width = c.height = AI; const g = c.getContext('2d'); SIM.forEach((f, k) => { const [x, y] = celI(k); g.save(); g.translate(x + 8, y + 8); g.scale(1.12, 1.12); for (const [col, w] of [['#2a3034', 14], ['#eef1f2', 8]]) { g.fillStyle = g.strokeStyle = col; g.lineWidth = w; g.save(); f(g); g.restore(); } g.restore(); });
    MODELOS.forEach((m, k) => { const x = k % 4 * 256, y = 256 + Math.floor(k / 4) * 56; g.font = '800 42px Montserrat,Arial'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 6; g.strokeStyle = '#22282c'; const t = modelo(m[0]).toUpperCase(); g.textAlign = 'center'; g.strokeText(t, x + 128, y + 29, 238); g.fillStyle = '#f2f4f4'; g.fillText(t, x + 128, y + 29, 238); });
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; mI = new T.MeshLambertMaterial({ map: t, alphaTest: .35, transparent: true, polygonOffset: true, polygonOffsetFactor: -2 }); }
  if (!GI[i]) { const m = ficha(i), s = F[m.f], a = m.l / 2, P = [], U = [], N_ = [], quad = (x, y, z, w, h, at, u, v, uw, vh) => { const k = at ? -1 : 1, q = [[-w / 2, -h / 2, 0, 1], [w / 2, -h / 2, 1, 1], [w / 2, h / 2, 1, 0], [-w / 2, h / 2, 0, 0]]; for (const j of [0, 1, 2, 0, 2, 3]) { const [X, Y, a_, b_] = q[j]; P.push(x + X * k, y + Y, z); U.push((u + a_ * uw) / AI, 1 - (v + b_ * vh) / AI); N_.push(0, 0, k); } };
    const b = marca(m.n), bk = s.mal || s.belt + s.sub, [u, v] = celI(b), at = m.f === 'pick' ? .98 : s.mal ? bk - .22 : .98, zt = -a - .075, D = gen(i); if (D) { quad(0, D === 'dj' ? .59 : D === 'cu' ? .735 : D === 'hx' ? .85 : .715, a + (D === 'de' ? 0 : .03), .2, .2, 0, u, v, 128, 128); quad(0, D === 'hx' ? 1.0 : .8, -a - .01, .2, .2, 1, u, v, 128, 128); quad(D === 'hx' ? -.5 : -.3, D === 'cu' ? .84 : D === 'hx' ? 1.0 : .73, -a - (D === 'cu' || D === 'hx' ? .02 : .004), .22, .048, 1, i % 4 * 256, 256 + Math.floor(i / 4) * 56, 256, 56); } else { quad(0, s.nar - .1, a + .1, .31, .31, 0, u, v, 128, 128); quad(0, at, zt, .31, .31, 1, u, v, 128, 128); quad(-.49, s.mal && m.f !== 'pick' ? bk - .42 : .87, zt, .6, .131, 1, i % 4 * 256, 256 + Math.floor(i / 4) * 56, 256, 56); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setAttribute('normal', new T.Float32BufferAttribute(N_, 3)); GI[i] = g; }
  return new T.Mesh(GI[i], mI);
}
/* ---- silueta liviana para los autos lejanos; el color lo pone cada instancia */
export const FORMAS = Object.keys(F); export function silueta(f) {
  const i = MODELOS.findIndex(m => m[1] === f), m = ficha(i), s = F[f], a = m.l / 2, p = new Pieza(), zA = a - s.cap, zB = zA - s.par, zC = -a + s.fin, zD = -a + s.luna, bk = s.mal || s.belt + s.sub, per = (q, W, c) => p.add(new T.ExtrudeGeometry(new T.Shape(q.map(u => new T.Vector2(...u))), { depth: W, bevelEnabled: false }).translate(0, 0, -W / 2).rotateY(-PI / 2), c);
  per([[-a, .3], [-a, bk], [zA, s.belt], [a - .1, s.nar], [a, .3]], m.w, '#fff'); per([[zD, bk], [zC, m.h - .05], [zB, m.h - .05], [zA, s.belt]], m.w * .87, '#1b262c'); p.caja(m.w * .85, .06, Math.max(.3, zB - zC), 0, m.h - .06, (zB + zC) / 2, '#fff'); for (const z of m.ejes) p.add(new T.CylinderGeometry(m.rr, m.rr, m.w, 9).rotateZ(PI / 2), '#15181a', 0, m.rr, z); return p.geo();
}
