// Autos en la escena: se crean, se apoyan en el terreno y cambian de detalle con la distancia.
import { deNoche, faros } from '../ambiente/noche.js';
import { altura } from '../ciudad/relieve.js';
import { LIVIANO } from '../nucleo/aparato.js';
import { cam, escena } from '../nucleo/escena.js';
import { pinturaConLuz } from '../nucleo/luces.js';
import { THREE } from '../nucleo/motor3d.js';
import { ritmo } from '../nucleo/ritmo.js';
import { carroceria, ruedaDe } from './carroceria.js';
import { color, ficha, elegir } from './catalogo.js';
import { insignia } from './insignias.js';

// hasta dónde se dibuja el auto con todos sus detalles
const CERCA = LIVIANO ? 22 : 45;

const pintura = pinturaConLuz({ barniz: true });
const goma = new THREE.MeshLambertMaterial({ vertexColors: true });
const vivos = new Set();

export function unAuto(r1 = Math.random(), r2 = Math.random()) {
  const i = elegir(r1);
  return crearAuto(i, color(i, r2));
}

export function crearAuto(mod, tinta) {
  const f = ficha(mod);
  const o = new THREE.Group();
  const cuerpo = new THREE.Group();
  const caja = new THREE.Mesh(carroceria(mod, tinta), pintura);
  caja.castShadow = true;
  const placa = insignia(mod);
  cuerpo.add(caja, placa);
  const ruedas = new THREE.InstancedMesh(ruedaDe(mod), goma, 4);
  ruedas.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, f.rr, 0), f.l / 2);
  const faro = faros(f.l);
  o.add(cuerpo, ruedas, faro);
  escena.add(o);
  const c = { faro, o, cuerpo, caja, placa, ruedas, x: 0, z: 0, a: 0, v: 0, dir: 0, giro: 0, mod, tinta, ...f };
  girarRuedas(c);
  vivos.add(c);
  return c;
}

export function quitarAuto(c) {
  escena.remove(c.o);
  c.ruedas.dispose();
  vivos.delete(c);
}

/** Cambia cada auto entre su versión completa y la de media distancia, que es una sola malla. */
export function detalleAutos() {
  const r = CERCA * ritmo.lejos;
  for (const c of vivos) {
    if (!c.o.visible) {
      continue;
    }

    const cerca = Math.hypot(c.x - cam.position.x, c.z - cam.position.z) < r + (c.ruedas.visible ? 3 : 0);
    if (cerca !== c.ruedas.visible) {
      c.ruedas.visible = c.placa.visible = cerca;
      c.caja.geometry = carroceria(c.mod, c.tinta, cerca ? 0 : 1);
    }
  }
}

const nA = new THREE.Vector3();
const nB = new THREE.Vector3();
const nC = new THREE.Vector3();
const mz = new THREE.Matrix4();
const rueda = new THREE.Object3D();
rueda.rotation.order = 'YXZ';

function girarRuedas(c) {
  for (let i = 0; i < 4; i++) {
    rueda.position.set((i % 2 ? 1 : -1) * (c.w / 2 - 0.1), c.rr, c.ejes[i >> 1]);
    rueda.rotation.set(c.giro, i < 2 ? c.dir * 0.5 : 0, 0);
    rueda.scale.setScalar(c.rr);
    rueda.updateMatrix();
    c.ruedas.setMatrixAt(i, rueda.matrix);
  }

  c.ruedas.instanceMatrix.needsUpdate = true;
}

export function posar(c, dt) {
  const s = Math.sin(c.a);
  const k = Math.cos(c.a);
  const f = Math.max(0.1, altura(c.x + s * 1.4, c.z + k * 1.4));
  const b = Math.max(0.1, altura(c.x - s * 1.4, c.z - k * 1.4));
  const l = altura(c.x + k * 0.8, c.z - s * 0.8);
  const r = altura(c.x - k * 0.8, c.z + s * 0.8);
  nC.set(s * 2.8, f - b, k * 2.8).normalize();
  nA.set(k * 1.6, l - r, -s * 1.6).normalize();
  nB.crossVectors(nC, nA).normalize();
  nA.crossVectors(nB, nC);
  mz.makeBasis(nA, nB, nC);
  c.o.quaternion.setFromRotationMatrix(mz);
  c.y = (f + b) / 2;
  c.o.position.set(c.x, c.y, c.z);
  if (c.faro) {
    c.faro.visible = deNoche() && Math.abs(c.v) > 0.4;
  }

  c.giro += (c.v * dt) / c.rr;
  if (c.ruedas?.visible) {
    girarRuedas(c);
  }
}
