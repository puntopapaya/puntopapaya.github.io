// Crea una persona lista para moverse.
import { LIVIANO } from '../nucleo/aparato.js';
import { cam } from '../nucleo/escena.js';
import { azar, THREE } from '../nucleo/motor3d.js';
import { PI } from '../nucleo/utilidades.js';
import { armar } from './armar.js';
import { HUESOS, INDICE_HUESO } from './esqueleto.js';
import { mP } from './materiales.js';
import { FIJOS, gente } from './vecinos.js';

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

// los que no son vecinos: una sola pieza del kit con sus proporciones
const ENTEROS = {
  ladron: { esc: 1, cabeza: 1.1, sombra: 0.32 },
  ekeko: { esc: 0.97, ancho: 1.13, cabeza: 1.13, sombra: 0.42, tonos: { piel: '#d9936a', ceja: '#3a2a20', iris: '#4a2c1a' } },
};

const todas = [];

/** De lejos se usa la malla liviana; la muy lejana no se dibuja. */
export function genteLejana(k) {
  for (const { piel, sombra, mallas } of todas) {
    const m = piel.matrixWorld.elements;
    const d = Math.hypot(m[12] - cam.position.x, m[14] - cam.position.z);
    const cerca = LIVIANO ? 9 : 20;
    // al volver de lejos espera un poco, para no saltar de una malla a otra en el límite
    piel.geometry = mallas[d < cerca * k * (piel.geometry === mallas[0] ? 1.1 : 1) ? 0 : 1];
    piel.layers.set(d < (LIVIANO ? 130 : 260) * k ? 0 : OCULTA);
    sombra.layers.set(d < 70 * k ? 0 : OCULTA);
  }
}

export function crearPersona(escena, id, o) {
  const entero = ENTEROS[o?.entero];
  const v = entero ? { piezas: [o.entero], colores: { ...FIJOS, ...entero.tonos } } : gente(id, o);
  const { esc, ancho = 1, cabeza = 1.04, sombra = 0.32 } = entero || { esc: v.esc };
  const mallas = [0, 1].map(n => armar(v.piezas, v.colores, v.ancho, n));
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
  const rig = new THREE.Group();
  rig.add(h[0]);
  rig.scale.set(esc * ancho, esc, esc * ancho);
  rig.position.y = 0.02;
  g.add(rig);
  const s = new THREE.Mesh(gS, mS);
  s.position.y = 0.03;
  s.renderOrder = 1;
  s.scale.setScalar(sombra);
  g.add(s);

  rig.updateMatrixWorld(true);

  const sk = new THREE.Skeleton(
    h,
    HUESOS.map(([, , x, y, z]) => new THREE.Matrix4().makeTranslation(-x, -y, -z)),
  );

  const piel = new THREE.SkinnedMesh(mallas[0], mP);
  piel.bind(sk, new THREE.Matrix4());
  piel.castShadow = true;
  piel.renderOrder = 2;
  piel.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1, 0), 1.7);
  rig.add(piel);

  h[INDICE_HUESO.cabeza].scale.setScalar(cabeza);
  escena.add(g);
  todas.push({ piel, sombra: s, mallas });
  const b = n => h[INDICE_HUESO[n]];
  return {
    g,
    rig,
    h,
    esc,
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
    prota: o?.entero === 'ekeko',
  };
}
