// Casino de Iquique y su entrada.
import { autosLejos } from '../../ciudad/lejania.js';
import { altura } from '../../ciudad/relieve.js';
import { azar, THREE } from '../../nucleo/motor3d.js';
import { PI } from '../../nucleo/utilidades.js';
import { detenido } from '../../vehiculos/carroceria.js';
import { color, elegir } from '../../vehiculos/catalogo.js';
import { marco } from '../baquedano/marco.js';
import { FAROLES, VERDE } from '../plaza-prat/jardines.js';
import { B, bocaEnt, caja, cr, dentro, enCas, ES, RT, V } from './base.js';

const G = '#2b2f33';

// letras corpóreas mayúsculas para CASINO, centradas en su base media
function letra(l, h, d) {
  const tira = (P, w) => {
    const a = [];
    const b = [];
    P.forEach((p, i) => {
      const o = P[Math.max(0, i - 1)];
      const e = P[Math.min(P.length - 1, i + 1)];
      const L = Math.hypot(e[0] - o[0], e[1] - o[1]);
      const nx = ((-(e[1] - o[1]) / L) * w) / 2;
      const ny = (((e[0] - o[0]) / L) * w) / 2;
      a.push([p[0] + nx, p[1] + ny]);
      b.unshift([p[0] - nx, p[1] - ny]);
    });
    return new THREE.Shape([...a, ...b].map(u => new THREE.Vector2(...u)));
  };

  const arcoP = (x, y, rx, ry, a, b, n = 14) =>
    Array.from({ length: n + 1 }, (_, i) => {
      const t = ((a + ((b - a) * i) / n) * PI) / 180;
      return [x + Math.cos(t) * rx, y + Math.sin(t) * ry];
    });

  const pol = L => new THREE.Shape(L.map(u => new THREE.Vector2(...u)));
  let s;
  const an = 0.8;
  if (l === 'C') {
    s = tira(arcoP(0.4, 0.5, 0.3, 0.39, 48, 312, 20), 0.22);
  } else if (l === 'S') {
    s = tira(
      [...arcoP(0.38, 0.71, 0.26, 0.19, 20, 250, 12), ...arcoP(0.38, 0.3, 0.27, 0.2, 70, -160, 12)],
      0.2,
    );
  } else if (l === 'O') {
    s = new THREE.Shape();
    s.absellipse(0.4, 0.5, 0.41, 0.5, 0, 2 * PI);
    const o = new THREE.Path();
    o.absellipse(0.4, 0.5, 0.18, 0.28, 0, 2 * PI, true);
    s.holes.push(o);
  } else if (l === 'I') {
    s = pol([
      [0.28, 0],
      [0.52, 0],
      [0.52, 1],
      [0.28, 1],
    ]);
  } else if (l === 'N') {
    s = pol([
      [0, 0], [.23, 0], [.23, .6], [.55, 0], [.78, 0], [.78, 1], [.55, 1], [.55, .4], [.23, 1], [0, 1],
    ]);
  } else {
    s = pol([
      [0, 0], [.24, 0], [.3, .2], [.52, .2], [.58, 0], [.82, 0], [.53, 1], [.29, 1],
    ]);
    s.holes.push(
      new THREE.Path(
        [
          [0.35, 0.38],
          [0.41, 0.64],
          [0.47, 0.38],
        ].map(u => new THREE.Vector2(...u)),
      ),
    );
  }

  return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 14 })
    .translate(-an / 2, -0.5, 0)
    .scale(h, h, 1);
}

const CR = '#ebe4d1';
const GR = '#a8a398';

function alasCasino(q, g) {
  for (const s of [-1, 1]) {
    const x = s * 18.4;
    q.caja(24, 0.5, 11.5, x, 5, -5.2, GR);
    q.caja(24.4, 0.7, 0.3, x, 4.9, 0.5, '#d9d3c4');
    g.caja(23, 3.4, 0.1, x, 1.3, -9.95, V);
    for (let i = 0; i <= 8; i++) {
      q.caja(0.22, 4.2, 0.22, x - 11.6 + i * 2.9, 0.8, -0.2, '#e9e4d6');
      if (i < 8) {
        q.caja(0.12, 3.4, 0.16, x - 10.2 + i * 2.9, 1.3, -9.9, CR);
      }
    }

    for (let i = 0; i < 40; i++) {
      q.caja(0.2, 1.5, 0.12, x - 11.7 + i * 0.6, 0.7, 0.3, B);
    }

    q.caja(24, 0.14, 0.16, x, 1.9, 0.3, B);
    for (let i = 0; i < 6; i++) {
      q.cil(0.5, 0.5, 0.08, x - 10 + i * 4, 1.6, -4.5, '#7a5a3a', 10);
      q.cil(0.05, 0.05, 0.8, x - 10 + i * 4, 0.8, -4.5, G, 5);
    }
  }
}

/** Costado que da a la avenida (izquierda del que mira la entrada) y costado de la playa. */
function costadosCasino(p, W) {
  for (const s of [-1, 1]) {
    const Q = marco(p, s * 27, -28, (s * PI) / 2);
    const R = marco(W, s * 27, -28, (s * PI) / 2);
    Q.caja(44, 0.5, 6, 0, 5, 3, GR);
    Q.caja(44, 0.6, 0.3, 0, 4.95, 6, '#d9d3c4');
    R.caja(42, 3.2, 0.1, 0, 1.4, 0.06, V);
    for (let i = 0; i <= 14; i++) {
      Q.caja(0.22, 4.2, 0.22, -21.6 + i * 3.08, 0.8, 5.7, '#e9e4d6');
      Q.caja(0.14, 3.2, 0.14, -21 + i * 3, 1.4, 0.12, CR);
    }

    for (let i = 0; i < 72; i++) {
      Q.caja(0.18, 1.4, 0.12, -21.6 + i * 0.6, 0.7, 6.1, B);
    }
  }
}

/** Acceso: frontis blanco a dos aguas, arco con CASINO en letras doradas, pilastras pareadas. */
function accesoCasino(q, g) {
  q.caja(15, 7.4, 8.4, 0, 0.8, -5, '#f5f3ec');
  q.caja(16.4, 0.5, 4.6, 0, 8.1, -0.6, '#fbfaf6');
  q.caja(16, 0.35, 4.2, 0, 7.75, -0.6, '#e3dfd3');

  const s = new THREE.Shape(
    [
      [-8, 0],
      [8, 0],
      [8, 1.5],
      [0, 5.6],
      [-8, 1.5],
    ].map(u => new THREE.Vector2(...u)),
  );

  q.add(new THREE.ExtrudeGeometry(s, { depth: 3.4, bevelEnabled: false }), '#f7f5ef', 0, 8.6, -2.4);
  const an = Math.atan2(4.1, 8);
  const L = Math.hypot(8, 4.1);
  for (const k of [-1, 1]) {
    for (const [d, h, c] of [
      [4, 0.34, '#ffffff'],
      [3.8, 0.2, '#d9d4c6'],
    ]) {
      q.add(
        new THREE.BoxGeometry(L + 0.5, h, d).rotateZ(-k * an),
        c,
        k * 4.05,
        12.35 + (h > 0.3 ? 0.16 : -0.1),
        -0.55,
      );
    }

    q.caja(0.4, 1.7, 3.9, k * 8.1, 8.6, -0.6, '#ffffff');
  }

  q.cil(0.32, 0.4, 0.6, 0, 14.2, -0.6, '#ffffff', 8);
  q.add(new THREE.ConeGeometry(0.24, 1.9, 8), '#ffffff', 0, 15.7, -0.6);
  const m = new THREE.Shape();
  m.absarc(0, 0, 1.75, 0, PI, false);
  q.add(
    new THREE.ExtrudeGeometry(m, { depth: 0.14, bevelEnabled: false, curveSegments: 20 }),
    '#e6e0d0',
    0,
    8.95,
    1,
  );
  for (const [r0, r1, c] of [
    [1.75, 1.95, '#ffffff'],
    [3.5, 3.68, '#ffffff'],
  ]) {
    const a = new THREE.Shape();
    a.absarc(0, 0, r1, 0, PI, false);
    a.absarc(0, 0, r0, PI, 0, true);
    q.add(
      new THREE.ExtrudeGeometry(a, { depth: 0.26, bevelEnabled: false, curveSegments: 26 }),
      c,
      0,
      8.95,
      1,
    );
  }

  for (let i = 1; i < 6; i++) {
    q.add(
      new THREE.BoxGeometry(0.09, 1.6, 0.1).translate(0, 0.85, 0).rotateZ(PI / 2 - (i * PI) / 6),
      '#c9a94e',
      0,
      8.95,
      1.18,
    );
  }

  [...'CASINO'].forEach((l, i) => {
    const t = PI * (0.885 - i * 0.154);
    const g = letra(l, 1.22, 0.36).rotateZ(t - PI / 2);
    q.add(g, '#e0ab22', Math.cos(t) * 2.72, 8.95 + Math.sin(t) * 2.72, 1.02);
  });
  for (const x of [-6.9, -5.7, -3.3, -2.1, 2.1, 3.3, 5.7, 6.9]) {
    q.caja(0.62, 6.6, 0.62, x, 0.9, 0.9, '#fbfaf6');
    q.caja(0.86, 0.8, 0.86, x, 0.8, 0.9, '#ece8dc');
    q.caja(0.86, 0.3, 0.86, x, 7.2, 0.9, '#ffffff');
  }

  for (const x of [-4.5, 4.5]) {
    g.caja(1.7, 4.2, 0.1, x, 1.6, -0.74, V);
    q.caja(1.9, 0.2, 0.2, x, 5.8, -0.72, B);
  }

  g.caja(3.4, 3.5, 0.1, 0, 0.9, -0.74, '#26323a');
  q.caja(0.12, 3.5, 0.16, 0, 0.9, -0.7, '#c9a94e');
  for (const x of [-0.35, 0.35]) {
    q.caja(0.06, 1.2, 0.08, x, 1.6, -0.64, '#c9a94e');
  }

  for (let i = 0; i < 5; i++) {
    q.caja(17 - i * 0.3, 0.17, 5.6 - i * 0.55, 0, i * 0.17 - 0.05, 1.8, '#b9b3a6');
    q.caja(17 - i * 0.3, 0.05, 0.08, 0, i * 0.17 + 0.1, 4.62 - i * 0.275, '#3a3733');
  }

  for (const x of [-6.2, -2, 2, 6.2]) {
    for (const z of [2.2, 4.3]) {
      q.cil(0.035, 0.035, 0.95, x, z > 3 ? 0.1 : 0.7, z, '#c3c8cb', 6);
    }

    q.caja(0.06, 0.06, 2.2, x, 1.32, 3.2, '#c3c8cb', 0, 0.25);
  }
}

/** Alas: paneles calados blancos entre pilares y pérgola de acceso. */
function pergolasCasino(q, g) {
  for (const s of [-1, 1]) {
    for (let i = 1; i < 8; i += 2) {
      const x = s * 18.4 - 11.6 + (i + 0.5) * 2.9;
      q.caja(2.3, 2.7, 0.1, x, 1.5, 0.12, '#f7f6f1');
      for (let a = 0; a < 6; a++) {
        for (let b = 0; b < 7; b++) {
          g.caja(0.2, 0.2, 0.03, x - 0.9 + a * 0.36, 1.7 + b * 0.35, 0.18, '#39464d');
        }
      }
    }
  }

  for (const x of [-4.4, 4.4]) {
    for (const z of [9, 12]) {
      q.caja(0.34, 3.6, 0.34, x, -0.4, z, '#ffffff');
    }
  }

  for (const z of [9, 12]) {
    q.caja(10, 0.34, 0.3, 0, 3.2, z, '#ffffff');
  }

  for (let i = 0; i < 12; i++) {
    q.caja(0.12, 0.2, 4.4, -4.8 + i * 0.87, 3.54, 10.5, '#ffffff');
  }
}

/** Cuerpo alto y techos verdes a cuatro aguas. */
function techosCasino(q, g) {
  const VE = '#4f8a72';
  q.caja(36, 3.8, 24, 0, 6.4, -32, CR);
  q.caja(37, 0.4, 25, 0, 10.2, -32, '#d8d0bd');
  for (let i = 0; i < 9; i++) {
    g.caja(2.4, 1.6, 0.1, -15 + i * 3.75, 7.6, -19.95, V);
  }

  q.caja(0.3, 4.4, 20, -18.2, 6.4, -33, '#23262a');

  const hip = (x, z, w, d, h, c) => {
    const o = new THREE.CylinderGeometry(w * 0.16, w * 0.7071, h, 4, 1).rotateY(PI / 4).scale(1, 1, d / w);
    q.add(o, c, x, 10.5 + h / 2, z);
  };

  hip(-11, -28, 11, 9, 2.8, VE);
  hip(11, -28, 11, 9, 2.8, VE);
  hip(0, -38, 9, 9, 3.4, '#41606a');
  hip(-20.5, -14, 7, 7, 2, VE);
  hip(20.5, -14, 7, 7, 2, VE);
  for (const [x, z] of [
    [-6, -40],
    [7, -41],
    [13, -38],
    [-14, -39],
  ]) {
    q.caja(3, 1.4, 2, x, 10.6, z, '#b9bcbb');
  }

  return 10.6;
}

// Casino: planta baja con corredores techados, acceso con frontón CASINO, segundo cuerpo y techos verdes
export function casino(p, W) {
  const q = marco(p, 0, 0, 0);
  const g = marco(W, 0, 0, 0);
  q.caja(61, 3, 55, 0, -2.2, -27, '#cfc8b8');
  q.caja(54, 5.4, 42, 0, 0.8, -31, CR);
  q.caja(55, 0.5, 43, 0, 6.2, -31, '#d8d0bd');
  alasCasino(q, g);
  costadosCasino(p, W);
  accesoCasino(q, g);
  pergolasCasino(q, g);
  return techosCasino(q, g);
}

/** Autos estacionados del casino. */
export function autosDelCasino(escena) {
  const cu = new Map();
  for (let k = 0; k < 4; k++) {
    for (let i = 0; i < 19; i++) {
      const [x, z] = enCas(-24.65 + i * 2.7, 9.4 + k * 13);
      if (
        !dentro(
          ES.map(u => [578 + (u[0] - 578) * 0.92, 2287 + (u[1] - 2287) * 0.94]),
          x,
          z,
        ) ||
        bocaEnt(x, z) ||
        azar(k * 31 + i * 7) < 0.3
      ) {
        continue;
      }

      const m = elegir(azar(k * 17 + i));
      const c = color(m, azar(i * 5 + k));
      const id = m + c;
      if (!cu.has(id)) {
        cu.set(id, [m, c, []]);
      }

      cu.get(id)[2].push([x, z, cr + (azar(i + k) < 0.5 ? PI : 0)]);
    }
  }

  const mc = new THREE.MeshLambertMaterial({ vertexColors: true });
  let n = 0;
  for (const [m, c, L] of cu.values()) {
    if (n++ > 16) {
      break;
    }

    const g = detenido(m, c);
    const I = new THREE.InstancedMesh(g, mc, L.length);
    L.forEach(([x, z, r], i) => {
      I.setMatrixAt(i, new THREE.Matrix4().makeRotationY(r).setPosition(x, altura(x, z) + 0.06, z));
      caja(x, z, r, -0.85, 0.85, -2, 2, altura(x, z) + 1.4);
    });
    I.castShadow = true;
    escena.add(I);
    autosLejos(I, m, c);
  }
}

/** Seto, palmeras y faroles del casino. */
export function jardinDelCasino() {
  for (let i = 0; i < 6; i++) {
    FAROLES.push([...enCas(-28 + i * 11, 5.2), 1]);
  }

  for (const u of [-34, 34]) {
    for (let i = 0; i < 4; i++) {
      VERDE.push([...enCas(u * 1.06, -8 - i * 11), 'palma', 0.9 + azar(i + u) * 0.4]);
    }
  }

  for (let i = 0; i < 8; i++) {
    const a = (i * PI) / 4 + 0.2;
    VERDE.push([
      RT[0] + Math.cos(a) * 17.6,
      RT[1] + Math.sin(a) * 17.6,
      i % 2 ? 'palma' : 'arb',
      i % 2 ? 0.8 : 0.5,
    ]);
  }
}
