// Edificios patrimoniales modelados a mano. Cada uno mira hacia +z en su propio eje.
import { T, M, alt, solido, pisable } from './mundo.js';
import { CONTORNO, mobiliario, GRADAS } from './plaza.js';
import { focos } from './noche.js';
export class Pieza {
  constructor() { this.P = []; this.N = []; this.C = []; }
  add(g, c, x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0) {
    g = g.index ? g.toNonIndexed() : g; g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(1, 1, 1)));
    if (!g.attributes.normal) g.computeVertexNormals(); const k = new T.Color(c); this.P.push(...g.attributes.position.array); this.N.push(...g.attributes.normal.array); for (let i = 0; i < g.attributes.position.count; i++) this.C.push(k.r, k.g, k.b); return this;
  }
  caja(w, h, d, x, y, z, c, ry = 0, rx = 0, rz = 0) { return this.add(new T.BoxGeometry(w, h, d), c, x, y + h / 2, z, ry, rx, rz); }
  cil(a, b, h, x, y, z, c, s = 12) { return this.add(new T.CylinderGeometry(a, b, h, s), c, x, y + h / 2, z); }
  esf(r, x, y, z, c, sy = 1, s = 14) { return this.add(new T.SphereGeometry(r, s, 10).scale(1, sy, 1), c, x, y, z); }
  dos(w, h, d, x, y, z, c) { const s = new T.Shape([new T.Vector2(-w / 2, 0), new T.Vector2(w / 2, 0), new T.Vector2(0, h)]); return this.add(new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }).translate(0, 0, -d / 2), c, x, y, z); }
  arco(w, h, d, x, y, z, c, punta = .5, ry = 0) { const s = new T.Shape(), r = w / 2, k = h - r * (1 + punta * .6); s.moveTo(-r, 0); s.lineTo(-r, k); s.quadraticCurveTo(-r * .95, k + (h - k) * .7, 0, h); s.quadraticCurveTo(r * .95, k + (h - k) * .7, r, k); s.lineTo(r, 0); return this.add(new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 6 }), c, x, y, z, ry); }
  geo() { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(this.C, 3)); return g; }
}
const B = '#f4f0e6', V = '#24343c', MAD = '#6a4a34';
const balaustrada = (p, w, x, y, z, c, ry = 0) => { p.caja(w, .12, .14, x, y + .95, z, c, ry); p.caja(w, .1, .14, x, y + .08, z, c, ry); const n = Math.round(w / .45); for (let i = 0; i <= n; i++) { const o = -w / 2 + i * w / n; p.caja(.09, .85, .09, x + Math.cos(ry) * o, y + .12, z - Math.sin(ry) * o, c); } };

function catedral(p) { // clásica italiana, dos torres
  p.caja(20, 12, 56, 0, 0, -5, '#e5c98d'); p.dos(21, 4.5, 56, 0, 12, -5, '#8c8d8a'); p.caja(28, 11, 14, 0, 0, -18, '#e5c98d');
  p.caja(22, 13, 4, 0, 0, 25, '#efd9a5'); p.caja(23, .8, 5, 0, 12.6, 25.2, B); p.dos(13, 4, 4.4, 0, 13.4, 25.2, '#efd9a5'); p.caja(26, .7, 8, 0, 0, 29, '#b9b0a0');
  for (const x of [-4.6, -1.8, 1.8, 4.6]) { p.cil(.5, .58, 9.5, x, .7, 29.6, B); p.caja(1.4, .5, 1.4, x, 10.2, 29.6, B); } p.caja(12.4, 1.2, 4.6, 0, 10.7, 28.4, B);
  for (const x of [-8.2, 8.2]) { p.caja(6, 16, 6, x, 0, 25, '#efd9a5'); p.caja(6.8, .6, 6.8, x, 16, 25, B); p.caja(4.6, 5, 4.6, x, 16.6, 25, '#efd9a5'); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; p.caja(1.9, 3.4, .1, x + Math.sin(a) * 2.3, 17.2, 25 + Math.cos(a) * 2.3, V, a); } p.caja(5.4, .5, 5.4, x, 21.6, 25, B); p.esf(2.3, x, 22, 25, '#9aa09c', .95); p.caja(.14, 1.8, .14, x, 24, 25, '#444'); p.caja(.9, .14, .14, x, 25, 25, '#444'); }
  p.arco(3, 6, .2, 0, .7, 27.05, MAD, 0); for (const x of [-8.2, 8.2]) p.arco(2, 4.6, .2, x, .7, 28.05, MAD, 0); for (const s of [-1, 1]) for (let i = 0; i < 8; i++) p.caja(.15, 3.6, 1.6, s * 10.05, 5, -28 + i * 6.4, V);
}
function aduana(p) { // casona de dos pisos con corredores
  p.caja(38, 9, 24, 0, 0, 0, '#e9d3a2'); p.caja(44, .4, 30, 0, 9, 0, '#c9bda5'); p.caja(44, .3, 30, 0, 4.4, 0, '#d8c69f'); p.caja(44, .4, 30, 0, 0, 0, '#b3a894'); p.caja(12, 3, 8, 0, 9.4, 0, '#e9d3a2'); p.dos(13, 2, 9, 0, 12.4, 0, '#8f8f8a');
  const post = (x, z) => { p.caja(.34, 4.2, .34, x, .3, z, B); p.caja(.28, 4.4, .28, x, 4.7, z, B); }; for (let i = 0; i <= 10; i++) { post(-21.6 + i * 4.32, 14.6); post(-21.6 + i * 4.32, -14.6); } for (let i = 1; i < 7; i++) { post(-21.6, -14.6 + i * 4.17); post(21.6, -14.6 + i * 4.17); }
  balaustrada(p, 43, 0, 4.7, 14.6, B); balaustrada(p, 43, 0, 4.7, -14.6, B); balaustrada(p, 29, 21.6, 4.7, 0, B, Math.PI / 2); balaustrada(p, 29, -21.6, 4.7, 0, B, Math.PI / 2);
  for (let i = 0; i < 8; i++) for (const s of [-1, 1]) { p.caja(1.5, 3, .15, -16.8 + i * 4.8, .4, s * 12.05, MAD); p.caja(1.5, 2.8, .15, -16.8 + i * 4.8, 5, s * 12.05, V); }
}
function faro(p) { p.cil(4.2, 4.6, 1.2, 0, 0, 0, '#c9c2b4', 20); for (let i = 0; i < 6; i++) p.cil(1.15, 1.2, 3.05, 0, 1.2 + i * 3.05, 0, i % 2 ? '#c8372d' : '#f4f1ea', 18); p.cil(2.1, 1.7, .4, 0, 19.4, 0, '#f4f1ea', 18); p.cil(1.05, 1.05, 1.9, 0, 19.8, 0, '#b9dbe0', 12); p.add(new T.ConeGeometry(1.4, 1.1, 14), '#c8372d', 0, 22.2, 0); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .78, L = Math.hypot(6.5, 17.5); const g = new T.CylinderGeometry(.05, .05, L, 5); const q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(-Math.cos(a) * 6.5, 17.5, -Math.sin(a) * 6.5).normalize()); g.applyQuaternion(q); p.add(g, '#3b3b3b', Math.cos(a) * 4.4, 9.4, Math.sin(a) * 4.4); } }
function molo(p) { p.cil(3, 3.3, 1, 0, 0, 0, '#bdb6a8', 18); p.cil(.95, 1.6, 9, 0, 1, 0, '#c8372d', 18); p.cil(1.7, 1.2, .5, 0, 10, 0, '#c8372d', 18); p.cil(.7, .7, 1.3, 0, 10.5, 0, '#d98f86', 10); p.add(new T.ConeGeometry(.95, .8, 12), '#a92c24', 0, 12.2, 0); }
function corbeta(p) { // casco con proa a +z
  const n = 26, L = 58, sec = []; for (let i = 0; i <= n; i++) { const t = i / n, f = Math.pow(Math.sin(Math.PI * Math.min(1, .17 + t * .83)), .55) * (t > .7 ? 1 - ((t - .7) / .3) ** 2 * .98 : 1), w = 4.9 * Math.max(.06, f), z = -L / 2 + t * L, s = 5.2 + 1.3 * (2 * t - 1) ** 2; sec.push([[-w * .3, .2, z], [-w * .85, 1.6, z], [-w, 3.4, z], [-w * .96, s, z], [w * .96, s, z], [w, 3.4, z], [w * .85, 1.6, z], [w * .3, .2, z]]); }
  const tira = (a, b, c) => { const P = []; for (let i = 0; i < n; i++) { const u = sec[i][a], v = sec[i][b], x = sec[i + 1][a], y = sec[i + 1][b]; P.push(...u, ...x, ...y, ...u, ...y, ...v); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); p.add(g, c); };
  tira(0, 1, '#7a3a2c'); tira(1, 2, '#1c1d20'); tira(2, 3, '#1c1d20'); tira(3, 4, '#a5835a'); tira(4, 5, '#1c1d20'); tira(5, 6, '#1c1d20'); tira(6, 7, '#7a3a2c'); { const s = sec[0], P = []; for (let i = 1; i < 7; i++) P.push(...s[0], ...s[i], ...s[i + 1]); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); p.add(g, '#1c1d20'); }
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) p.caja(.12, .8, 1, s * 4.86, 3.6, -15 + i * 3.7, '#f1ead8'); p.caja(2, 1.5, 6, 0, 5.2, -6, '#d9cbb0'); p.cil(.85, .95, 5.5, 0, 5, 1.5, '#23252a', 14); p.caja(3, 1.4, 3.5, 0, 5.4, -22, '#7b5637');
  for (const [z, h] of [[16, 27], [-2.5, 31], [-18, 23]]) { p.cil(.16, .36, h, 0, 5, z, '#8a6238', 8); [.42, .64, .82].forEach((k, i) => { const w = 15 - i * 3.8 - (h < 25 ? 3 : 0); p.add(new T.CylinderGeometry(.12, .12, w, 6).rotateZ(Math.PI / 2), '#8a6238', 0, 5 + h * k, z + .3); p.add(new T.CylinderGeometry(.24, .24, w * .86, 7).rotateZ(Math.PI / 2), '#efe8d8', 0, 5.32 + h * k, z + .3); }); p.cil(.9, .8, .25, 0, 5 + h * .4, z, '#5b4028', 10); for (const s of [-1, 1]) for (const o of [-1.6, 0, 1.6]) { const a = new T.Vector3(s * 4.6, 5.4, z + o * 1.3), b = new T.Vector3(0, 5 + h * .62, z), d = b.clone().sub(a), g = new T.CylinderGeometry(.035, .035, d.length(), 4).applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.clone().normalize())); a.add(b).multiplyScalar(.5); p.add(g, '#33302c', a.x, a.y, a.z); } }
  p.add(new T.CylinderGeometry(.12, .3, 13, 8).rotateX(Math.PI / 2 - .3), '#8a6238', 0, 8.6, 33.5); p.caja(9, 1.2, 46, 0, -.9, -1, '#a9a498'); p.caja(.06, 1.7, 2.6, 0, 11.6, -29.5, '#d33a30'); p.caja(.07, .85, 2.6, 0, 12.45, -29.5, '#f7f5ef'); p.caja(.08, .85, .9, 0, 12.45, -28.65, '#27529a'); p.cil(.05, .05, 8, 0, 5.6, -28.1, '#8a6238', 6);
}
export const MODELOS = [ // x, z, giro, planta sólida [ancho, fondo]
  ...CONTORNO,
  ['catedral', catedral, 283, -249.2, -.03, [[22, 60, 0, -4]]], ['aduana', aduana, -14, -300, .24, [[38, 24]]],
  ['faro', faro, -818, -725, 0, [[8, 8]]], ['molo', molo, -519, -1516, 0, [[5, 5]]], ['corbeta', corbeta, 94, -534, Math.PI - .23, [[10, 58]]]];
export function ponerMonumentos(sc) {
  const mat = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide });
  for (const [k, f, x, z, r, sol] of MODELOS) {
    const p = new Pieza(); f(p); const m = new T.Mesh(p.geo(), k === 'teatro' ? focos(mat.clone()) : mat), y = Math.max(.6, alt(x, z)); m.position.set(x, y, z); m.rotation.y = r; m.castShadow = m.receiveShadow = true; m.name = k; sc.add(m);
    const enPlanta = (a, b) => [x + a * Math.cos(r) + b * Math.sin(r), z - a * Math.sin(r) + b * Math.cos(r)]; if (k === 'teatro') GRADAS.forEach(([w, f], i) => pisable([[-w / 2, 0], [w / 2, 0], [w / 2, f], [-w / 2, f]].map(q => enPlanta(...q)), y + (i + 1) * .16)); // se sube caminando por las gradas
    m.updateMatrixWorld(); // altura del techo: mediana de lo que hay sobre la planta
    const cima = (w, d, ox, oz) => { const L = []; for (const i of [-.33, 0, .33]) for (const j of [-.33, 0, .33]) { const a = ox + i * w, b = oz + j * d, c = new T.Raycaster(new T.Vector3(x + a * Math.cos(r) + b * Math.sin(r), y + 150, z - a * Math.sin(r) + b * Math.cos(r)), new T.Vector3(0, -1, 0)).intersectObject(m)[0]; if (c && c.point.y > y + .5) L.push(c.point.y); } L.sort((a, b) => a - b); return L.length ? L[L.length >> 1] : y + 3; };
    for (const [w, d, ox = 0, oz = 0] of sol) solido([[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]].map(([a, b]) => { a += ox; b += oz; return [x + a * Math.cos(r) + b * Math.sin(r), z - a * Math.sin(r) + b * Math.cos(r)]; }), cima(w, d, ox, oz));
  }
  const q = mobiliario(), m = new T.Mesh(q.fijo, mat); m.castShadow = m.receiveShadow = true; sc.add(m, q.agua, q.chorros);
}
