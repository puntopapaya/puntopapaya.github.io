// Autos en la escena: se crean y se apoyan en el terreno.
import { deNoche, faros } from '../ambiente/noche.js';
import { altura } from '../ciudad/relieve.js';
import { escena } from '../nucleo/escena.js';
import { THREE } from '../nucleo/motor3d.js';
import { carroceria, ruedaDe } from './carroceria.js';
import { color, ficha as datosAuto, elegir, MODELOS } from './catalogo.js';
import { insignia } from './insignias.js';
import { silueta } from './siluetas.js';

export const luces = [];
const mv = new THREE.MeshLambertMaterial({ vertexColors: true });
const mL = new THREE.MeshLambertMaterial({ color: '#fff3d0', emissive: '#ffe2a0' });
const mR = new THREE.MeshLambertMaterial({ color: '#a11', emissive: '#ff2a1a' });

luces.push(mL, mR);

const GA = {};

export function unAuto(r1 = Math.random(), r2 = Math.random()) {
  const i = elegir(r1);
  return crearAuto(i, color(i, r2));
}

// la sombra la da una silueta simple, que no se dibuja
const GS = {};
const mSb = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });

export function crearAuto(mod, tinta) {
  const f = datosAuto(mod);
  const k = mod + tinta;
  const o = new THREE.Group();
  const [gc, gl, gt] = (GA[k] = GA[k] || carroceria(mod, tinta));
  const c = new THREE.Mesh(gc, mv);
  const sb = new THREE.Mesh((GS[MODELOS[mod][1]] ||= silueta(MODELOS[mod][1])), mSb);
  sb.castShadow = true;
  const cuerpo = new THREE.Group();
  cuerpo.add(c, sb, new THREE.Mesh(gl, mL), new THREE.Mesh(gt, mR), insignia(mod));
  o.add(cuerpo);
  const r = [];
  for (const z of f.ejes) {
    for (const x of [-1, 1]) {
      const g = new THREE.Group();
      const m = new THREE.Mesh(ruedaDe(mod), mv);
      m.scale.setScalar(f.rr);
      g.position.set(x * (f.w / 2 - 0.05), f.rr, z);
      g.add(m);
      o.add(g);
      r.push(g);
    }
  }

  const faro = faros(f.l);
  o.add(faro);
  escena.add(o);
  return { faro, o, cuerpo, r, x: 0, z: 0, a: 0, v: 0, dir: 0, giro: 0, mod, tinta, ...f };
}

const nA = new THREE.Vector3();
const nB = new THREE.Vector3();
const nC = new THREE.Vector3();
const mz = new THREE.Matrix4();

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
  c.r.forEach((g, i) => {
    g.rotation.y = i < 2 ? c.dir * 0.5 : 0;
    g.children[0].rotation.x = c.giro;
  });
}
