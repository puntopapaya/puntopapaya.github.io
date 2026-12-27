// Árboles, palmeras, faroles y autos estacionados alrededor del jugador.
import { LIVIANO, tactil } from '../nucleo/aparato.js';
import { cabe, circulo, tapado, vaciar } from '../nucleo/cuerpos.js';
import { cam, escena } from '../nucleo/escena.js';
import { jugador } from '../nucleo/estado.js';
import { azar, THREE } from '../nucleo/motor3d.js';
import { techo } from '../nucleo/solidos.js';
import { PI } from '../nucleo/utilidades.js';
import { zi } from '../principal.js';
import { trafico } from '../transito/autos.js';
import { carroceria } from '../vehiculos/carroceria.js';
import { color, elegir, MODELOS } from '../vehiculos/catalogo.js';
import { crearAuto, detalleAutos, posar, quitarAuto } from '../vehiculos/escena.js';
import { borde } from '../zonas/baquedano/piso.js';
import { FAROLES, VERDE } from '../zonas/plaza-prat/jardines.js';
import { calleCerca, callesEn, cebraCerca, enCalle } from './calles.js';
import { ciudad } from './datos.js';
import { altura } from './relieve.js';
import { plantar, repartirVerdor, vaciarVerdor } from './verdor.js';

// hasta dónde se ponen los árboles y los faroles
const VERDOR = LIVIANO ? 270 : 480;
const LUZ = LIVIANO ? 230 : 420;
export let estac = [];

const dm = new THREE.Object3D();

export function adornos() {
  if (Math.hypot(jugador.x - zi.x, jugador.z - zi.z) < 60) {
    return;
  }

  zi.x = jugador.x;
  zi.z = jugador.z;

  const pon = (k, x, z, a, s = 1) => {
    dm.position.set(x, altura(x, z) - 0.05, z);
    dm.rotation.set(0, a, 0);
    dm.scale.setScalar(s);
    dm.updateMatrix();
    plantar(k, x, z, dm.matrix);
  };

  vaciarVerdor();
  vaciar();
  const RC = { palma: 0.26, arb: 0.2, poste: 0.18, farol: 0.26, farol2: 0.28 };

  const ponC = (k, x, z, a, s = 1) => {
    pon(k, x, z, a, s);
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
}

// Autos estacionados: de lejos son una versión simple; al acercarse, la reemplaza el auto completo en el mismo lugar.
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
  repartirVerdor(jugador.x, jugador.z);
  if (!lod) {
    const mt = new THREE.MeshLambertMaterial({ vertexColors: true });
    lod = {};
    for (let i = 0; i < MODELOS.length; i++) {
      const q = new THREE.InstancedMesh(carroceria(i, '#fff', 2), mt, 260);
      q.frustumCulled = false;
      q.count = 0;
      q.setColorAt(0, lc);
      q.name = 'lejos';
      escena.add(q);
      lod[i] = q;
    }
  }

  const cerca = tactil ? 55 : 95;
  estac = estac.filter(c => {
    if (c.fijo && !c.usado && Math.hypot(c.x - jugador.x, c.z - jugador.z) > cerca + 12) {
      quitarAuto(c);
      return false;
    }

    return true;
  });
  for (const f in lod) {
    lod[f].count = 0;
  }

  const pon = (mod, tinta, x, y, z, a) => {
    const q = lod[mod];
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

  detalleAutos();
}
