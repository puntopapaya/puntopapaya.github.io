// Crea una persona lista para moverse.
import { cam } from '../nucleo/escena.js';
import { azar, THREE } from '../nucleo/motor3d.js';
import { PI } from '../nucleo/utilidades.js';
import { ekeko } from './ekeko.js';
import { mC, mP } from './materiales.js';
import { INDICE_HUESO, HUESOS } from './modelo.js';
import { gente } from './vecinos.js';

const OCULTA = 31; // capa que ninguna cámara mira
const gS = new THREE.CircleGeometry(1, 20).rotateX(-PI / 2);

const mS = (() => {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const x = c.getContext('2d');
  const r = x.createRadialGradient(32, 32, 2, 32, 32, 32);
  r.addColorStop(0, 'rgba(0,0,0,.42)');
  r.addColorStop(0.62, 'rgba(0,0,0,.42)');
  r.addColorStop(0.74, 'rgba(0,0,0,.12)');
  r.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = r;
  x.fillRect(0, 0, 64, 64);
  return new THREE.MeshBasicMaterial({
    map: new THREE.CanvasTexture(c),
    transparent: false,
    blending: THREE.CustomBlending,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -12,
    polygonOffsetUnits: -60,
  });
})();

const todas = [];

/** En el teléfono, la gente lejana va sin contorno y la muy lejana no se dibuja. */
export function genteLejana(k) {
  for (const { piel, borde } of todas) {
    const m = piel.matrixWorld.elements;
    const d = Math.hypot(m[12] - cam.position.x, m[14] - cam.position.z);
    piel.layers.set(d < 130 * k ? 0 : OCULTA);
    borde.layers.set(d < 16 * k ? 0 : OCULTA);
  }
}

export function crearPersona(escena, id, prota, o) {
  const { p, esc, ancho = 1, cabeza = 1.04 } = o?.malla ? { p: null, esc: 1, cabeza: 1.1 } : o?.ekeko ? ekeko() : gente(id, o);
  const h = HUESOS.map(() => new THREE.Bone());
  const g = new THREE.Group();
  HUESOS.forEach(([, f, x, y, z], i) => {
    const q = f < 0 ? [0, 0, 0] : HUESOS[f].slice(2);
    h[i].position.set(x - q[0], y - q[1], z - q[2]);
    if (f >= 0) {
      h[f].add(h[i]);
    }
  });
  g.rotation.order = 'YXZ';
  const geo = o?.malla || p.geo();
  const rig = new THREE.Group();
  rig.add(h[0]);
  rig.scale.set(esc * ancho, esc, esc * ancho);
  rig.position.y = 0.02;
  g.add(rig);
  const s = new THREE.Mesh(gS, mS);
  s.position.y = 0.03;
  s.renderOrder = 1;
  s.scale.setScalar(o?.ekeko ? 0.42 : 0.32);
  s.renderOrder = 1;
  g.add(s);

  rig.updateMatrixWorld(true);

  const sk = new THREE.Skeleton(
    h,
    HUESOS.map(([, , x, y, z]) => new THREE.Matrix4().makeTranslation(-x, -y, -z)),
  );

  const piezas = [mP, mC].map((m, i) => {
    const q = new THREE.SkinnedMesh(geo, m);
    q.bind(sk, new THREE.Matrix4());
    q.castShadow = !i;
    q.renderOrder = 2;
    q.receiveShadow = false;
    q.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1, 0), 1.7);
    rig.add(q);
    return q;
  });

  h[INDICE_HUESO.cabeza].scale.setScalar(cabeza);
  escena.add(g);
  todas.push({ piel: piezas[0], borde: piezas[1] });
  const b = n => h[INDICE_HUESO[n]];
  return {
    g,
    rig,
    h,
    esc,
    borde: piezas[1],
    raiz: h[0],
    tr: b('torso'),
    cab: b('cabeza'),
    carga: b('carga'),
    frente: b('frente'),
    L: [b('cadI'), b('cadD'), b('homI'), b('homD')],
    R: [b('rodI'), b('rodD'), b('codI'), b('codD')],
    pie: [b('pieI'), b('pieD')],
    x: 0,
    z: 0,
    a: 0,
    f: azar(id) * 6,
    v: 0,
    vv: 0,
    id,
    prota: !!o?.ekeko,
  };
}
