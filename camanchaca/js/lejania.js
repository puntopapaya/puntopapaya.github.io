// Lo repetido (autos estacionados, bañistas, plantas) se dibuja completo solo cerca; más allá va una versión simple y, muy lejos, nada.
import { LIV } from './aparato.js';
import { T } from './mundo.js';
import { silueta, MODELOS } from './autos.js';
const G = [], m4 = new T.Matrix4(), sil = new Map(), matS = new T.MeshLambertMaterial({ vertexColors: true }); let ux = 1e9, uz = 1e9;
const formaDe = i => { const f = MODELOS[i][1]; if (!sil.has(f)) sil.set(f, silueta(f)); return sil.get(f); };
// I: malla de instancias ya armada; simple: geometría lejana; r1: hasta dónde va completa; r2: hasta dónde se ve
export function porDistancia(I, { simple, matS: mS = I.material, color, r1 = 45, r2 = 420 }) {
  const n = I.count, A = I.instanceMatrix.array.slice(0, n * 16), F = new T.InstancedMesh(simple, mS, n); F.name = I.name; F.receiveShadow = I.receiveShadow; F.castShadow = false;
  if (color) { const c = new T.Color(color); for (let i = 0; i < n; i++) F.setColorAt(i, c); } I.parent.add(F);
  G.push({ I, F, A, n, r1: LIV ? r1 * .7 : r1, r2: LIV ? r2 * .7 : r2 }); I.count = F.count = 0; I.visible = F.visible = false;
}
export const autosLejos = (I, mod, color) => porDistancia(I, { simple: formaDe(mod), matS, color, r1: 38, r2: 460 });
// un auto suelto usa el mismo recurso con una sola instancia
export function autoSuelto(o, mod, color) { o.updateMatrix(); const I = new T.InstancedMesh(o.geometry, o.material, 1); I.setMatrixAt(0, o.matrix); I.castShadow = true; I.name = o.name; o.parent.add(I); o.parent.remove(o); autosLejos(I, mod, color); return I; }
const pon = (M, L, A) => { L.forEach((i, k) => { for (let j = 0; j < 16; j++) M.instanceMatrix.array[k * 16 + j] = A[i * 16 + j]; }); M.count = L.length; M.visible = L.length > 0; if (L.length) { M.instanceMatrix.needsUpdate = true; M.boundingSphere = null; M.computeBoundingSphere(); } };
// Los detalles de una zona (bancos, faroles, locales) se ocultan cuando quedarían de unos pocos píxeles; lo alto se ve desde más lejos.
const ZONAS = /^(parque|paseo3d|cavancha2v?|cavancha3d|brava3d|frente3d|plaza21|liceo|baquedano.*)$/, Z = [];
export function prepararZonas(sc) { for (const o of sc.children) if (o.isMesh && !o.isInstancedMesh && o.visible && ZONAS.test(o.name)) { const g = o.geometry; g.boundingBox || g.computeBoundingBox(); g.boundingSphere || g.computeBoundingSphere(); const h = g.boundingBox.max.y - g.boundingBox.min.y, c = g.boundingSphere.center.clone().applyMatrix4((o.updateMatrixWorld(), o.matrixWorld)); Z.push({ o, x: c.x, z: c.z, r: g.boundingSphere.radius, l: Math.max(450, h * 70) * (LIV ? .7 : 1) }); } }
export function actualizarLejania(x, z) {
  if (Math.hypot(x - ux, z - uz) < 6) return; ux = x; uz = z;
  for (const q of Z) q.o.visible = Math.hypot(q.x - x, q.z - z) - q.r < q.l;
  for (const g of G) { const c = [], l = []; for (let i = 0; i < g.n; i++) { const d = Math.hypot(g.A[i * 16 + 12] - x, g.A[i * 16 + 14] - z); if (d < g.r1) c.push(i); else if (d < g.r2) l.push(i); } const k = c.join() + '|' + l.join(); if (k === g.k) continue; g.k = k; pon(g.I, c, g.A); pon(g.F, l, g.A); }
}
