// Árboles, palmeras, faroles y autos estacionados alrededor del jugador.
import { LIVIANO, tactil } from '../nucleo/aparato.js';
import { cabe, circulo, tapado, vaciar } from '../nucleo/cuerpos.js';
import { cam, escena } from '../nucleo/escena.js';
import { jugador } from '../nucleo/estado.js';
import { azar, THREE } from '../nucleo/motor3d.js';
import { Pieza } from '../nucleo/pieza.js';
import { techo } from '../nucleo/solidos.js';
import { PI } from '../nucleo/utilidades.js';
import { zi } from '../principal.js';
import { trafico } from '../transito/autos.js';
import { color, elegir, MODELOS } from '../vehiculos/catalogo.js';
import { crearAuto, luces, posar } from '../vehiculos/escena.js';
import { FORMAS, silueta } from '../vehiculos/siluetas.js';
import { borde } from '../zonas/baquedano/piso.js';
import { FAROLES, VERDE } from '../zonas/plaza-prat/jardines.js';
import { calleCerca, callesEn, cebraCerca, enCalle } from './calles.js';
import { ciudad } from './datos.js';
import { altura } from './relieve.js';

// hasta dónde se ponen los árboles y los faroles
const VERDOR = LIVIANO ? 270 : 480;
const LUZ = LIVIANO ? 230 : 420;
export let estac = [];
const inst = {};

export function crearAdornos() {
  const palma = new Pieza();
  const arb = new Pieza();
  const poste = new Pieza();
  const lum = new Pieza();
  palma.cil(0.16, 0.26, 6.5, 0, 0, 0, '#7d7264', 9);
  palma.cil(0.25, 0.3, 1.3, 0, 0, 0, '#d6d2c8', 9);
  for (let i = 0; i < 9; i++) {
    palma.cil(0.25 - i * 0.008, 0.22 - i * 0.008, 0.16, 0, 1.55 + i * 0.52, 0, '#6a5f52', 9);
  }

  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * 2 * PI;
    const g = new THREE.PlaneGeometry(0.75, 3, 1, 4).translate(0, 1.5, 0);
    const q = g.attributes.position;
    for (let k = 0; k < q.count; k++) {
      const y = q.getY(k);
      const t = y / 3;
      q.setXYZ(k, q.getX(k) * (1.15 - t), Math.sin(t * 2.5) * 0.9 - t * t * 1.4, y);
    }

    g.computeVertexNormals();
    palma.add(g, i % 2 ? '#5d7a3c' : '#6f8a45', 0, 6.5, 0, a);
  }

  palma.esf(0.38, 0, 6.4, 0, '#6b5b3a');
  arb.cil(0.1, 0.17, 2.2, 0, 0, 0, '#6e563f', 6);
  for (const [x, y, z, r] of [
    [0, 3, 0, 1.35], [.8, 2.7, .3, .95], [-.7, 2.8, .4, 1], [.1, 3.8, -.4, .95], [-.2, 2.6, -.8, .9],
  ]) {
    arb.add(
      new THREE.IcosahedronGeometry(r, 1),
      ['#6b7247', '#7a7d52', '#61683f'][Math.round(r * 9) % 3],
      x,
      y,
      z,
    );
  }

  poste.cil(0.1, 0.15, 8.6, 0, 0, 0, '#8f8b84', 7);
  poste.caja(1.7, 0.1, 0.1, 0, 8, 0, '#6a5a48');
  for (const x of [-0.7, 0, 0.7]) {
    poste.caja(0.06, 0.16, 0.06, x, 8.1, 0, '#3c4a4a');
  }

  poste.caja(0.08, 0.08, 1.9, 0, 7, 0.95, '#77787a');
  lum.caja(0.24, 0.1, 0.55, 0, 6.92, 1.9, '#fff');
  const farol = new Pieza();
  const globo = new Pieza();
  const farol2 = new Pieza();
  const globo2 = new Pieza(); // farol del paseo y farola doble de la plaza
  farol.cil(0.2, 0.26, 0.9, 0, 0, 0, '#6a3f28', 8);
  farol.cil(0.07, 0.1, 3.2, 0, 0.9, 0, '#6a3f28', 8);
  farol.cil(0.12, 0.12, 0.16, 0, 3.02, 0, '#1f4a3a', 8);
  farol.caja(0.9, 0.05, 0.05, 0, 3.5, 0, '#1f4a3a');
  farol.add(new THREE.ConeGeometry(0.3, 0.3, 6), '#1f4a3a', 0, 4.95, 0);
  farol.cil(0.2, 0.1, 0.1, 0, 4.06, 0, '#1f4a3a', 6);
  globo.add(new THREE.CylinderGeometry(0.24, 0.15, 0.6, 6), '#fff', 0, 4.45, 0);
  farol2.cil(0.2, 0.28, 1, 0, 0, 0, '#3f5a4c', 8);
  farol2.cil(0.07, 0.11, 3.6, 0, 1, 0, '#3f5a4c', 8);
  farol2.caja(1.5, 0.07, 0.07, 0, 4.2, 0, '#3f5a4c');
  for (const x of [-0.72, 0, 0.72]) {
    globo2.esf(0.24, x, x ? 4.5 : 4.85, 0, '#fff', 1, 10);
  }

  const ml = new THREE.MeshLambertMaterial({ color: '#ffe9b8', emissive: '#ffcf80', emissiveIntensity: 0.1 });
  luces.push(ml);
  const m2 = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  for (const [k, p, m, n] of [
    ['palma', palma, m2, 700],
    ['arb', arb, m2, 900],
    ['poste', poste, m2, 700],
    ['lum', lum, ml, 700],
    ['farol', farol, m2, 220],
    ['globo', globo, ml, 220],
    ['farol2', farol2, m2, 90],
    ['globo2', globo2, ml, 90],
  ]) {
    const q = new THREE.InstancedMesh(p.geo(), m, n);
    q.castShadow = !/lum|globo/.test(k);
    q.frustumCulled = false;
    q.count = 0;
    escena.add(q);
    inst[k] = q;
  }
}

const dm = new THREE.Object3D();

export function adornos() {
  if (Math.hypot(jugador.x - zi.x, jugador.z - zi.z) < 60) {
    return;
  }

  zi.x = jugador.x;
  zi.z = jugador.z;

  const pon = (k, x, z, a, s = 1) => {
    const q = inst[k];
    if (q.count >= q.instanceMatrix.count) {
      return;
    }

    dm.position.set(x, altura(x, z) - 0.05, z);
    dm.rotation.set(0, a, 0);
    dm.scale.setScalar(s);
    dm.updateMatrix();
    q.setMatrixAt(q.count++, dm.matrix);
  };

  for (const k in inst) {
    inst[k].count = 0;
  }

  vaciar();
  const RC = { palma: 0.26, arb: 0.2, poste: 0.18, farol: 0.26, farol2: 0.28 };
  const pon0 = pon;

  const ponC = (k, x, z, a, s = 1) => {
    pon0(k, x, z, a, s);
    if (RC[k] && Math.abs(x - jugador.x) < 190 && Math.abs(z - jugador.z) < 190) {
      circulo(x, z, RC[k] * (k === 'poste' ? 1 : Math.max(0.7, s)), altura(x, z) + 2.6);
    }
  };

  for (const [x, z] of ciudad.arboles) {
    if (Math.abs(x - jugador.x) < VERDOR && Math.abs(z - jugador.z) < VERDOR) {
      const r = azar(x + z * 3);
      ponC(r < 0.6 ? 'palma' : 'arb', x, z, r * 6, r < 0.6 ? 0.7 + r * 0.6 : r * 0.8);
    }
  }

  for (const [x, z, k, e] of VERDE) {
    if (Math.abs(x - jugador.x) < VERDOR && Math.abs(z - jugador.z) < VERDOR) {
      ponC(k, x, z, azar(x) * 6, e);
    }
  }

  for (const [x, z, k] of FAROLES) {
    if (Math.abs(x - jugador.x) < LUZ && Math.abs(z - jugador.z) < LUZ) {
      ponC(k ? 'farol2' : 'farol', x, z, 0);
      ponC(k ? 'globo2' : 'globo', x, z, 0);
    }
  }

  quietos = [];
  const vis = new Set();
  const ci = Math.floor(jugador.x / 100);
  const cj = Math.floor(jugador.z / 100);
  for (let i = ci - 4; i <= ci + 4; i++) {
    for (let j = cj - 4; j <= cj + 4; j++) {
      for (const c of callesEn(i, j)) {
        if (vis.has(c)) {
          continue;
        }

        vis.add(c);
        if (c.hw < 2.7 || c.ped) {
          continue;
        }

        let l = c.id % 2 ? 1 : -1;
        if (c.costa === 1) {
          continue;
        }

        if (c.costa === 2) {
          l = Math.sign(Math.cos(enCalle(c, c.L / 2).ang)) || 1;
        }

        for (let s = 14; s < c.L - 8; s += 34) {
          const e = enCalle(c, s);
          const o = c.hw + 0.7;
          const x = e.x + Math.cos(e.ang) * o * l;
          const z = e.z - Math.sin(e.ang) * o * l;
          const cr = calleCerca(x, z, q => q !== c && !q.ped);
          if (
            (cr && cr.d < cr.c.hw + 0.5) ||
            (z > 62 && z < 900 && x > borde(z)[0] - 6 && x < borde(z)[1] + 6) ||
            cebraCerca(x, z, 3) ||
            tapado(x, z, Math.max(0, altura(x, z)), 0.3)
          ) {
            continue;
          }

          const a = e.ang + (l > 0 ? -PI / 2 : PI / 2);
          ponC('poste', x, z, a);
          ponC('lum', x, z, a);
        }

        if (c.ped || c.nom.startsWith('AV') || c.hw < 3) {
          continue;
        }

        for (let s = 16; s < c.L - 14; s += 6.4) {
          const id = c.id * 37 + s;
          if (azar(id) > 0.26) {
            continue;
          }

          const e = enCalle(c, s);
          const o = Math.max(c.hw - 0.95, 3.35);
          const x = e.x - Math.cos(e.ang) * o * l;
          const z = e.z + Math.sin(e.ang) * o * l;
          const d = Math.hypot(x - jugador.x, z - jugador.z);
          if (
            d > (tactil ? 230 : 340) ||
            subidos.has(id) ||
            !cabe(x, z, Math.max(0, altura(x, z)), 0.9, 0.3) ||
            techo(x, z) > altura(x, z) + 0.5
          ) {
            continue;
          }

          const m = elegir(azar(id + 1));
          quietos.push({ id, x, z, a: e.ang + (l > 0 ? 0 : PI), mod: m, tinta: color(m, azar(id + 2)) });
        }
      }
    }
  }

  for (const k in inst) {
    inst[k].instanceMatrix.needsUpdate = true;
  }
}

// Autos estacionados: de lejos son una silueta; al acercarse, la reemplaza el auto completo en el mismo lugar.
let quietos = [];
let lod = null;
const subidos = new Set();
const lm = new THREE.Matrix4();
const lq = new THREE.Quaternion();
const lp = new THREE.Vector3();
const l1 = new THREE.Vector3(1, 1, 1);
const lc = new THREE.Color();
const lY = new THREE.Vector3(0, 1, 0);

export function siluetas() {
  if (!lod) {
    const mt = new THREE.MeshLambertMaterial({ vertexColors: true });
    lod = {};
    for (const f of FORMAS) {
      const q = new THREE.InstancedMesh(silueta(f), mt, 260);
      q.frustumCulled = false;
      q.count = 0;
      q.setColorAt(0, lc);
      q.name = 'lejos';
      escena.add(q);
      lod[f] = q;
    }
  }

  const cerca = tactil ? 55 : 95;
  estac = estac.filter(c => {
    if (c.fijo && !c.usado && Math.hypot(c.x - jugador.x, c.z - jugador.z) > cerca + 12) {
      escena.remove(c.o);
      return false;
    }

    return true;
  });
  for (const f in lod) {
    lod[f].count = 0;
  }

  const pon = (mod, tinta, x, y, z, a) => {
    const q = lod[MODELOS[mod][1]];
    if (q.count >= 260) {
      return;
    }

    lq.setFromAxisAngle(lY, a);
    q.setMatrixAt(q.count, lm.compose(lp.set(x, y, z), lq, l1));
    q.setColorAt(q.count++, lc.set(tinta));
  };

  const hay = new Set(estac.map(c => c.fijo));
  for (const q of quietos) {
    if (hay.has(q.id) || subidos.has(q.id)) {
      continue;
    }

    if (Math.hypot(q.x - jugador.x, q.z - jugador.z) < cerca) {
      const c = crearAuto(q.mod, q.tinta);
      c.fijo = q.id;
      c.x = q.x;
      c.z = q.z;
      c.a = q.a;
      posar(c, 0);
      estac.push(c);
    } else {
      pon(q.mod, q.tinta, q.x, Math.max(0.1, altura(q.x, q.z)), q.z, q.a);
    }
  }

  for (const c of trafico) {
    if (!c.ia) {
      continue;
    }

    const l = Math.hypot(c.x - cam.position.x, c.z - cam.position.z) > cerca + 25;
    c.o.visible = !l;
    if (l) {
      pon(c.mod, c.tinta, c.x, c.y, c.z, c.a);
    }
  }

  for (const f in lod) {
    lod[f].instanceMatrix.needsUpdate = true;
    lod[f].instanceColor.needsUpdate = true;
  }
}
