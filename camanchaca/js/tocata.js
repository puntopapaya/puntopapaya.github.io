// La tocata: Lokos de Aka en la terraza de las gradas del Teatro Municipal, delante de las puertas, solo con su equipo de audio. El público mira desde la plaza y las familias pasean por la Plaza Prat.
import { T, alt, solido } from './mundo.js';
import { Pieza } from './monumentos.js';
import { TEATRO } from './plaza.js';
const PI = Math.PI, mix = (a, b, t) => a + (b - a) * t;
const [TX, TZ, TA] = TEATRO, GIRO = TA - PI, FONDO = 6.3; // la banda queda alineada con la fachada, a FONDO metros de las puertas
export const ESC = { x: TX + Math.sin(TA) * FONDO, z: TZ + Math.cos(TA) * FONDO }, PUB = { x: 7, z: 53 }; // centro de la banda y del público
export const piso = () => Math.max(.6, alt(TX, TZ)) + .96;
const lugar = (x, z) => [ESC.x + x * Math.cos(GIRO) + z * Math.sin(GIRO), ESC.z - x * Math.sin(GIRO) + z * Math.cos(GIRO)];
const mat = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide });
const malla = (p, sc, n) => { const m = new T.Mesh(p.geo(), mat); m.name = n; m.castShadow = m.receiveShadow = true; sc.add(m); return m; };

export function armarSonido(sc) { // parlantes, monitores, amplificadores y consola; va antes de anotar los sólidos
  const p = new Pieza(), N = '#23272a', R = '#3f464b', G = '#8f979b', en = (x, z) => [x, 0, z];
  const cono = (r, x, y, z) => { p.add(new T.CylinderGeometry(r, r, .02, 18).rotateX(PI / 2), '#15181a', x, y, z); p.add(new T.CylinderGeometry(r * .35, r * .35, .03, 12).rotateX(PI / 2), '#59626a', x, y, z - .004); };
  for (const s of [-1, 1]) { const [x, y, z] = en(s * 6.3, -1.7); // cada lado: dos subwoofers y dos cajas arriba
    for (const k of [0, 1]) { p.caja(1.1, .62, .8, x, y + .02 + k * .64, z, N); p.caja(1, .52, .02, x, y + .07 + k * .64, z - .41, R); cono(.22, x - .24, y + .33 + k * .64, z - .425); cono(.22, x + .24, y + .33 + k * .64, z - .425); }
    for (const k of [0, 1]) { p.caja(.68, .78, .55, x, y + 1.31 + k * .8, z, N); p.caja(.6, .7, .02, x, y + 1.35 + k * .8, z - .285, R); cono(.2, x, y + 1.6 + k * .8, z - .3); p.caja(.34, .12, .02, x, y + 1.88 + k * .8, z - .3, '#15181a'); }
    solido([[x - .55, z - .4], [x + .55, z - .4], [x + .55, z + .4], [x - .55, z + .4]].map(q => lugar(...q)), piso() + 2.9); }
  for (const X of [-3.1, -.8, 1.1, 3.4]) { const [x, y, z] = en(X, X < -3 ? -2 : -3.1); p.caja(.62, .3, .42, x, y, z, N, -.5); p.caja(.54, .24, .02, x, y + .08, z + .2, R, -.5); } // monitores de piso
  for (const [X, w, h] of [[3.7, .72, 1.05], [2.1, .7, .62]]) { const [x, y, z] = en(X, 1.3); p.caja(w, h, .38, x, y + .04, z, N); p.caja(w - .08, h * .72, .02, x, y + .08, z - .2, R); p.caja(w - .08, h * .14, .02, x, y + h * .84, z - .2, '#c9a24c'); } // amplificadores
  for (const X of [-2.3, -3.2, -4.1]) { const [x, y, z] = en(X, X < -4 ? -1.35 : -1.1); p.cil(.15, .17, .03, x, y, z, N, 12); p.cil(.012, .012, 1.32, x, y, z, G, 6); p.add(new T.SphereGeometry(.042, 10, 8), R, x, y + 1.34, z + .02); } // micrófonos de los bronces
  { const [x, y, z] = en(-7.6, 1.2); p.caja(1.5, .05, .75, x, y + .8, z, '#5b4a3c'); for (const a of [-.65, .65]) for (const b of [-.3, .3]) p.caja(.05, .8, .05, x + a, y, z + b, G); p.caja(1.15, .12, .6, x, y + .85, z, N, .08); for (let i = 0; i < 12; i++) p.caja(.03, .03, .09, x - .5 + i * .09, y + .97, z - .12 + (i * 5 % 4) * .06, i % 4 ? '#e8e6df' : '#e0563a'); } // consola
  { const [x, y, z] = en(0, 1.2); p.caja(2.7, .03, 2.3, x, y + .01, z, '#6d3a30'); } // alfombra de la batería
  for (const [a, b, c, d] of [[-6.3, -1.2, -6.3, 1.2], [6.3, -1.2, 6.3, 1.9], [-.8, -2.8, -.8, -.3], [1.1, -2.8, 1.1, -.3]]) { const [x, y, z] = en((a + c) / 2, (b + d) / 2), l = Math.hypot(c - a, d - b); p.caja(a === c ? .035 : l, .02, a === c ? l : .035, x, y + .02, z, '#1b1e20'); } // cables
  const m = malla(p, sc, 'sonido'); m.position.set(ESC.x, piso(), ESC.z); m.rotation.y = GIRO;
}
function guitarra(col, bajo, correa) { const p = new Pieza(), L = bajo ? .95 : .78; p.add(new T.SphereGeometry(.17, 14, 10).scale(1, 1.05, .22), col, 0, 0, 0); p.add(new T.SphereGeometry(.13, 14, 10).scale(1, 1, .22), col, .17, .02, 0); if (!bajo) p.add(new T.SphereGeometry(.12, 12, 8).scale(1.15, .8, .2), '#e6e4dc', .06, -.02, .018); p.caja(L, .045, .035, .2 + L / 2, 0, .02, '#5b3a22'); p.caja(.15, .08, .03, .2 + L, -.02, .015, '#2a1c12'); p.caja(.1, .09, .015, -.02, -.045, .045, '#17181a'); return p; }
function bateria() { const p = new Pieza(), R = '#c8641e', B = '#f1ede2', M = '#d9b14a'; p.add(new T.CylinderGeometry(.34, .34, .42, 22).rotateX(PI / 2), R, 0, .36, -.55); p.add(new T.CylinderGeometry(.33, .33, .43, 22).rotateX(PI / 2), B, 0, .36, -.555); for (const [x, y, z, r, h] of [[-.27, .74, -.5, .17, .2], [.2, .74, -.5, .18, .22], [.62, .22, -.1, .24, .4], [-.52, .52, -.12, .2, .14]]) { p.cil(r, r, h, x, y, z, R, 18); p.cil(r * .97, r * .97, .012, x, y + h, z, B, 18); } for (const [x, y, z, r] of [[-.85, 1.18, -.45, .25], [.82, 1.25, -.4, .28], [-.82, .86, -.02, .18]]) { p.cil(.012, .012, y, x, 0, z, '#b9bfc2', 6); p.cil(r, .03, .03, x, y, z, M, 20); } p.cil(.17, .17, .06, 0, .5, .35, '#1b1d1f', 14); p.cil(.03, .03, .5, 0, 0, .35, '#8f979b', 8); return p; }
const BOCA = [.12, .17]; // alto y profundidad de la boca desde el hueso de la cabeza
const micro = () => { const p = new Pieza(); p.cil(.16, .18, .03, 0, 0, 0, '#23272a', 14); p.cil(.013, .013, 1.45, 0, 0, 0, '#8f979b', 6); p.add(new T.SphereGeometry(.045, 10, 8), '#3a4045', 0, 1.47, .02); return p; };
const trompeta = M => { const p = new Pieza(); p.add(new T.CylinderGeometry(.014, .014, .5, 8).rotateX(PI / 2), M, 0, 0, .22); p.add(new T.CylinderGeometry(.085, .015, .16, 16).rotateX(PI / 2), M, 0, 0, .52); p.caja(.03, .1, .16, 0, -.05, .22, M); return p; };
const trombon = () => { const p = new Pieza(), M = '#e2b84a'; for (const y of [0, -.13]) p.add(new T.CylinderGeometry(.012, .012, .95, 8).rotateX(PI / 2), M, .03, y, .48); p.caja(.024, .15, .024, .03, -.14, .95, M); p.add(new T.CylinderGeometry(.015, .015, .5, 8).rotateX(PI / 2), M, -.07, .07, .12); p.add(new T.CylinderGeometry(.13, .02, .24, 18).rotateX(PI / 2), M, -.07, .07, .46); p.caja(.11, .02, .02, -.02, .035, .1, M); return p; };

/* los siete, según las fotos de la banda: dónde van respecto del escenario, qué tocan y cómo se visten (dibujos, no retratos).
   Desde el público: bajista a la izquierda, baterista al fondo, vocalista y guitarrista de pelo largo adelante y los tres bronces a la derecha */
const FORMACION = [
  [-.8, -2.05, 'voz', { ropa: '#1b1d20', pant: '#23272b', pelo: '#8f8d8a', corte: 0, piel: '#e0a982', gorro: 'gafas' }],
  [.95, -1.75, 'guitarra', { ropa: '#27476e', pant: '#25395a', pelo: '#3f2a1f', corte: 1, barba: 2, piel: '#e6b592' }, () => guitarra('#17191b', 0, '#2a2d30')],
  [3.3, -.5, 'bajo', { ropa: '#1d2740', pant: '#1f2226', pelo: '#241a16', corte: 0, entradas: 1, barba: 1, lentes: 1, piel: '#d79a70' }, () => guitarra('#1f6690', 1, '#1f6a4a')],
  [0, 1.15, 'bateria', { ropa: '#1c1f24', pant: '#1c1f22', larga: 1, franja: '#c99a4e', pelo: '#4a4846', corte: 0, barba: 1, piel: '#b87b55' }],
  [-2.3, .1, 'trombon', { ropa: '#1b1d20', pant: '#1c1f22', gorro: 'jockey', cap: '#17191b', lentes: 1, pelo: '#1e1613', piel: '#b87b55' }, trombon],
  [-3.2, -.2, 'viento', { ropa: '#59653a', pant: '#2b3036', pelo: '#1e1613', corte: 0, piel: '#c08057' }, () => trompeta('#cfd6da')],
  [-4.1, -.5, 'viento', { ropa: '#1b1d20', pant: '#2b3036', pelo: '#1e1613', corte: 4, piel: '#cf946c' }, () => trompeta('#e2b84a')]];
// brazos: dobla el codo para que la mano llegue justo al punto (en el espacio del torso)
const v1 = new T.Vector3(), v2 = new T.Vector3(), v3 = new T.Vector3(), q1 = new T.Quaternion(), q2 = new T.Quaternion(), m1 = new T.Matrix4();
function mano(p, i, x, y, z) {
  const s = i === 2 ? -1 : 1, A = p.L[i], C = p.R[i], a = C.position.length(), b = .27; v1.set(x, y, z).sub(A.position); const d = Math.min(v1.length(), (a + b) * .995); v1.normalize(); const c = Math.max(-1, Math.min(1, (a * a + d * d - b * b) / (2 * a * d)));
  v2.set(s * .75, -.75, -.35); v2.addScaledVector(v1, -v2.dot(v1)).normalize(); v3.copy(v1).multiplyScalar(c * a).addScaledVector(v2, Math.sqrt(1 - c * c) * a); // codo
  v2.copy(v1).multiplyScalar(d).sub(v3).normalize(); q1.setFromUnitVectors(v1.copy(C.position).normalize(), v3.normalize()); A.quaternion.copy(q1); q2.setFromUnitVectors(v1.set(s * .1, -.995, .04).normalize(), v2.applyQuaternion(q1.invert())); C.quaternion.copy(q2);
}
const enTorso = (p, o, x, y, z) => { p.tr.updateWorldMatrix(true, false); o.updateWorldMatrix(true, false); return v3.set(x, y, z).applyMatrix4(m1.copy(p.tr.matrixWorld).invert().multiply(o.matrixWorld)); };
const agarra = (p, i, o, x, y, z) => { const v = enTorso(p, o, x, y, z); mano(p, i, v.x, v.y, v.z); };

/* ---- familias que pasean con niños y mascotas ---- */
const VUELTA = [[-19.4, 38], [-19.4, 27], [-18.6, 20], [-14.5, 16], [-8, 9.5], [-3, 4.5], [7, 4.6], [17, 4.5], [22, 9.5], [27, 15.5], [28.6, 21], [28.6, 30], [28, 38], [20, 38.7], [7, 38.7], [-8, 38.7]];
const curva = new T.CatmullRomCurve3(VUELTA.map(([x, z]) => new T.Vector3(x, 0, z)), true, 'centripetal'), PASOS = curva.getSpacedPoints(480), LARGO = curva.getLength();
const punto = s => { const u = ((s / LARGO) % 1 + 1) % 1 * 480, i = Math.floor(u), f = u - i, a = PASOS[i], b = PASOS[(i + 1) % 480], dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz) || 1; return { x: a.x + dx * f, z: a.z + dz * f, tx: dx / l, tz: dz / l }; };
function crearPerro(sc, c, c2, e, lana) { // e: tamaño; lana: peludo
  const g = new T.Group(), p = new Pieza(), G = lana ? 1.25 : 1; p.add(new T.SphereGeometry(.13, 12, 9).scale(G, G, 2), c, 0, .4, 0); p.add(new T.SphereGeometry(.135 * G, 12, 9), c2, 0, .43, .15); p.add(new T.SphereGeometry(.105 * G, 12, 9), c, 0, .62, .3); p.add(new T.SphereGeometry(.055, 10, 8).scale(1, .85, 1.5), c2, 0, .59, .41); p.add(new T.SphereGeometry(.022, 8, 6), '#17181a', 0, .605, .49);
  for (const s of [-1, 1]) { p.add(new T.SphereGeometry(.05, 8, 6).scale(.45, 1.35, .8), lana ? c : '#4a3223', s * .1, .63, .27); p.add(new T.SphereGeometry(.015, 6, 5), '#17181a', s * .045, .655, .39); } p.add(new T.TorusGeometry(.095 * G, .016, 6, 14).rotateX(1.1), '#c8352b', 0, .52, .22);
  const m = new T.Mesh(p.geo(), mat); m.castShadow = true; g.add(m); const q = new Pieza(); q.cil(.032 * G, .026 * G, .34, 0, -.34, 0, c, 8); q.add(new T.SphereGeometry(.036, 8, 6).scale(1, .6, 1.4), c2, 0, -.33, .015); const geo = q.geo(), patas = [[-.07, .17], [.07, .17], [-.07, -.17], [.07, -.17]].map(([x, z]) => { const k = new T.Mesh(geo, mat); k.position.set(x, .35, z); g.add(k); return k; });
  const w = new Pieza(); w.add(new T.ConeGeometry(.03 * G, .26, 8).translate(0, .13, 0), c, 0, 0, 0); const cola = new T.Mesh(w.geo(), mat); cola.position.set(0, .47, -.24); cola.rotation.x = -.7; g.add(cola); g.scale.setScalar(e); sc.add(g); return { g, patas, cola, e, f: 0 };
}
const PERROS = [['#c98f4e', '#f1e3c8', 1.05, 0], ['#f3efe6', '#ffffff', .68, 1], ['#2b2523', '#b9793f', .95, 0], ['#8a5a3a', '#e8d3b0', .62, 0]];
function crearFamilias(sc, crearPersona, animar, n) {
  const L = [], hilo = new T.LineBasicMaterial({ color: '#7a2620' });
  for (let i = 0; i < n; i++) { const adultos = i % 4 === 2 ? 1 : 2, ninos = i % 4 === 1 ? 2 : 1, m = []; // el número que termina en 5 (de a ocho) es niño
    for (let k = 0; k < adultos; k++) m.push({ p: crearPersona(404 + i * 24 + k * 3), a: 0, l: k * .85 - (adultos - 1) * .42 }); for (let k = 0; k < ninos; k++) m.push({ p: crearPersona(405 + i * 24 + k * 8), a: k ? .75 : -.1, l: k ? .1 : adultos > 1 ? 1.2 : .7, nino: 1 });
    const pe = crearPerro(sc, ...PERROS[i % 4]), g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(9), 3)); const c = new T.Line(g, hilo); c.frustumCulled = false; sc.add(c); for (const q of m) { q.ex = q.ez = 0; q.p.fase = i + q.l; }
    L.push({ m, pe, c, s: LARGO * i / n, d: i % 2 ? -1 : 1, v: .95 + i % 3 * .1, r: 0, alto: 0, sig: 6 + i * 5, gx: 0, gz: 0 }); }
  const mover = (dt, t, J) => { for (const f of L) {
    if (f.alto > 0) f.alto -= dt; else if ((f.sig -= dt) < 0) { f.sig = 18 + (f.s * 7 % 20); f.alto = 4 + f.s % 4; }
    let cerca = 0; if (J) for (const q of f.m) if (Math.hypot(q.p.x - J.x, q.p.z - J.z) < 1.5) cerca = 1; f.r = mix(f.r, f.alto > 0 || cerca ? 0 : f.v, 1 - Math.exp(-3 * dt)); f.s += f.d * f.r * dt; const mira = f.alto > 0;
    const pon = (a, l) => { const c = punto(f.s + f.d * a), k = f.d * 1.35 + 0; return [c.x - c.tz * (k + l * f.d), c.z + c.tx * (k + l * f.d), Math.atan2(c.tx * f.d, c.tz * f.d)]; };
    for (const q of f.m) { const p = q.p, [x, z, a] = pon(q.a, q.l); if (J) { const dx = x + q.ex - J.x, dz = z + q.ez - J.z, h = Math.hypot(dx, dz); if (h < .7 && h > .01) { q.ex += dx / h * (.7 - h); q.ez += dz / h * (.7 - h); } } const b = Math.exp(-1.2 * dt); q.ex *= b; q.ez *= b; p.x = x + q.ex; p.z = z + q.ez; p.y = alt(p.x, p.z); p.vv = f.r;
      const w = mira ? Math.atan2(ESC.x - p.x, ESC.z - p.z) : a, e = Math.atan2(Math.sin(w - (p.a ?? w)), Math.cos(w - (p.a ?? w))); p.a = (p.a ?? w) + e * (1 - Math.exp(-5 * dt)); animar(p, dt); if (q.nino && f.r > .4) p.g.position.y += Math.abs(Math.sin(t * 5 + f.s)) * .07; else if (q.nino && mira) p.g.position.y += Math.max(0, Math.sin(t * 7)) * .09; }
    const e = f.pe, [x, z, a] = pon(1.15, f.m[0].l - .55), g = e.g; g.position.set(x, alt(x, z), z); g.rotation.y = a + Math.sin(t * .8 + f.v * 9) * .12; e.f += f.r * dt * 9 / e.e; e.patas.forEach((k, i) => { k.rotation.x = Math.sin(e.f + (i === 0 || i === 3 ? 0 : PI)) * .6 * Math.min(1, f.r); }); e.cola.rotation.z = Math.sin(t * 11 + f.v * 7) * .5;
    const p = f.m[0].p, P = f.c.geometry.attributes.position, S = Math.sin(p.a), C = Math.cos(p.a), hx = p.x - C * .24 + S * .1, hz = p.z + S * .24 + C * .1, hy = p.y + .74, ry = g.rotation.y, kx = x + Math.sin(ry) * .2 * e.e, kz = z + Math.cos(ry) * .2 * e.e, ky = g.position.y + .56 * e.e; P.setXYZ(0, hx, hy, hz); P.setXYZ(1, (hx + kx) / 2, (hy + ky) / 2 - .1, (hz + kz) / 2); P.setXYZ(2, kx, ky, kz); P.needsUpdate = true; } };
  return { L, mover, punto: s => punto(s) };
}
export function crearTocata(sc, crearPersona, animar, nFam) {
  const familias = crearFamilias(sc, crearPersona, animar, nFam);
  const banda = FORMACION.map(([x, z, k, o, ins], i) => {
    const p = crearPersona(300 + i * 8, o), y = piso(); [p.x, p.z] = lugar(x, z); p.y = y + (k === 'bateria' ? .04 : 0); p.a = PI + GIRO + x * .045; p.k = k; p.fase = i * 1.3;
    if (ins) { const m = p.ins = new T.Mesh(ins().geo(), mat); m.castShadow = true; if (k === 'guitarra' || k === 'bajo') { m.position.set(-.05, .04, .2); m.rotation.set(.05, -.12, .4); m.scale.setScalar(.92); p.tr.add(m); } else { m.position.set(0, BOCA[0], BOCA[1]); m.rotation.x = -.06; if (k === 'trombon') m.scale.x = -1; p.cab.add(m); } }
    if (k === 'bateria' || k === 'voz') { const m = p.ins = malla(k === 'voz' ? micro() : bateria(), sc, 'paseo'); const [mx, mz] = lugar(x, z - (k === 'voz' ? .36 : 0)); m.position.set(mx, p.y, mz); m.rotation.y = GIRO; }
    if (k === 'bateria') for (const j of [2, 3]) { const q = new Pieza(); q.cil(.011, .008, .4, 0, -.66, .03, '#e2c08a', 6); const m = new T.Mesh(q.geo(), mat); p.R[j].add(m); } return p; });
  const publico = [];
  return {
    banda, publico, familias,
    juntar(L) { publico.length = 0; L.forEach((p, i) => { const n = Math.floor(i / 2), d = ((i * 7) % 5 - 2) * .2; if (i < 20) { p.x = PUB.x + (n - 4.5) * 2.15 + d; p.z = PUB.z - (i % 2 ? 7.4 : 3.6) - ((i * 3) % 4) * .12; } else { p.x = PUB.x + (i - 22.5) * 2.5 + d; p.z = PUB.z - 9.3; } p.a = Math.atan2(ESC.x - p.x, ESC.z - p.z); p.vv = 0; p.q = null; p.y = alt(p.x, p.z); p.salto = (i * 5) % 3; p.g.visible = true; p.borde.visible = true; publico.push(p); }); },
    soltar() { for (const p of publico) { p.y = undefined; p.q = null; } publico.length = 0; },
    mover(dt, t, J) {
      familias.mover(dt, t, J);
      const b = t * 2 * PI * 1.9; // pulso
      for (const p of banda) { p.vv = 0; animar(p, dt); const s = Math.sin(b + p.fase), r = Math.sin(b * 2); p.g.position.y = p.y + (p.k === 'bateria' ? -.22 : Math.max(0, s) * .05); p.g.rotation.y = p.a + Math.sin(t * .7 + p.fase) * (p.k === 'voz' || p.k === 'bateria' ? .05 : .13); p.tr.rotation.x = .08 + s * .07; p.cab.rotation.x = Math.max(0, Math.sin(b)) * .28;
        const m = p.ins;
        if (p.k === 'guitarra' || p.k === 'bajo') { agarra(p, 2, m, .03, r * .075, .1); agarra(p, 3, m, (p.k === 'bajo' ? .5 : .43) + Math.sin(t * .9 + p.fase) * .07, -.03, .05); }
        else if (p.k === 'voz') { agarra(p, 2, m, .02, 1.36, 0); const g = Math.max(0, Math.sin(t * .9)); mano(p, 3, .42 + g * .08, .12 + g * .5, .28); }
        else if (p.k === 'bateria') { p.cab.rotation.x *= .4; agarra(p, 2, m, .24, 1.12 + s * .09, -.2); agarra(p, 3, m, -.34, .98 - r * .08, -.12); p.L[0].rotation.x = p.L[1].rotation.x = -1.3; p.R[0].rotation.x = p.R[1].rotation.x = 1.3; }
        else { p.cab.rotation.set(-.05 + s * .05, 0, 0); if (p.k === 'trombon') { agarra(p, 3, m, -.05, -.03, .1); agarra(p, 2, m, .03, -.13, .27 + Math.sin(b / 2) * .06); } else { agarra(p, 2, m, -.03, -.02, .24); agarra(p, 3, m, .03, -.06, .19); } } }
      for (const p of publico) { p.vv = 0; animar(p, dt); const s = Math.abs(Math.sin(b / 2 + p.id)); if (p.salto === 0) { p.g.position.y += s * .16; for (const i of [2, 3]) { p.L[i].rotation.x = mix(p.L[i].rotation.x, -2.7 + s * .3, .3); p.R[i].rotation.x = -.35; } } else if (p.salto === 1) { p.g.position.y += s * .05; p.L[3].rotation.x = mix(p.L[3].rotation.x, -2.4 + s * .4, .3); p.R[3].rotation.x = -.3 - s * .3; } else p.g.rotation.y = p.a + Math.sin(b / 4 + p.id) * .18; }
    }
  };
}
