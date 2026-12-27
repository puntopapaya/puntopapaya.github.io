// Lancha varada, molo y flota.
import { altura } from '../../ciudad/relieve.js';
import { LIVIANO } from '../../nucleo/aparato.js';
import { azar, THREE } from '../../nucleo/motor3d.js';
import { techo } from '../../nucleo/solidos.js';
import { mezclar, PI } from '../../nucleo/utilidades.js';
import { bote } from '../caleta.js';
import { B, bloque, G, P, palo, plancha, Q, TAB, VIE2 } from './base.js';

/** Lancha roja varada en la arena. */
function lanchaRoja() {
  let L = null;
  const N = 16;
  const w = t => 1.9 * Math.min(1, 0.72 + t * 0.9) * Math.pow(Math.max(0, 1 - Math.pow(t, 3.2)), 0.8);

  const R = [
    [0, .1, '#7f1d16'], [.7, .75, '#8f231a'], [.95, 1.45, '#c8261c'], [1, 1.75, '#f1efe8'],
    [1.03, 2.5, '#d22a1f'],
  ];

  for (const c of [
    [318, 2338], [396, 2322], [404, 2318], [412, 2312], [420, 2306],
  ]) {
    if (techo(...c) < altura(...c) + 0.3 && altura(...c) > 0.7 && !L) {
      L = c;
    }
  }

  L ??= [412, 2312];
  const q = Q(L[0], L[1], -0.55);
  const y = q.y + 1;

  const pt = (i, k, s) => {
    const t = i / N;
    const sube = t > 0.5 ? (t - 0.5) ** 2 * 3.2 : 0;
    return [
      s * w(t) * (k ? R[k][0] : 0.06),
      y + R[k][1] + (k > 1 ? sube * (k / 4) : sube * 0.25),
      -4.6 + t * 9.6,
    ];
  };

  for (let k = 0; k < 4; k++) {
    for (let i = 0; i < N; i++) {
      for (const s of [-1, 1]) {
        plancha(q, [pt(i, k, s), pt(i + 1, k, s), pt(i + 1, k + 1, s), pt(i, k + 1, s)], R[k + 1][2]);
      }
    }
  }

  for (let i = 0; i < N; i++) {
    plancha(q, [pt(i, 3, -1), pt(i + 1, 3, -1), pt(i + 1, 3, 1), pt(i, 3, 1)], '#9a7a55');
  }

  for (let k = 0; k < 4; k++) {
    plancha(q, [pt(0, k, -1), pt(0, k, 1), pt(0, k + 1, 1), pt(0, k + 1, -1)], R[k + 1][2]);
  }

  for (const e of [-3, 0, 2.6]) {
    q.caja(3, 0.3, 0.4, 0, y - 0.95, e, '#5b4632');
    q.caja(0.7, 0.8, 0.4, 0, y - 0.7, e, '#6d543b');
    for (const s of [-1, 1]) {
      palo(q, [s * 2.3, y - 1, e], [s * 1.6, y + 1.3, e], 0.08, VIE2);
    }
  }

  q.caja(2.2, 1.9, 2.4, 0, y + 1.7, -2.4, B);
  q.caja(2.3, 0.14, 2.7, 0, y + 3.6, -2.4, '#c8261c');
  q.caja(2.24, 0.55, 1.9, 0, y + 2.7, -2.4, '#2c3a42');
  for (let i = 0; i < 8; i++) {
    plancha(
      q,
      [
        [-1.7 + i * 0.425, y + 3.5, -0.9],
        [-1.7 + (i + 1) * 0.425, y + 3.5, -0.9],
        [-1.7 + (i + 1) * 0.425, y + 3.15, 2.2],
        [-1.7 + i * 0.425, y + 3.15, 2.2],
      ],
      i % 2 ? '#f1efe8' : '#3f9a94',
    );
  }

  for (const s of [-1.65, 1.65]) {
    palo(q, [s, y + 1.8, 2.1], [s, y + 3.2, 2.1], 0.04, B);
    palo(q, [s * 0.95, y + 2.5, -4.4], [s, y + 3.3, 1], 0.035, '#c8261c');
  }

  q.cil(0.07, 0.1, 4, 0, y + 3.7, -2.4, '#c8261c', 7);
  palo(q, [-1.2, y + 6.2, -2.4], [1.2, y + 6.2, -2.4], 0.05, '#c8261c');
  palo(q, [0, y + 7.4, -2.4], [0, y + 3, 4.4], 0.015, G, 4);
  for (const [sg] of [
    [1, 0],
    [-1, PI],
  ]) {
    const F = {
      I: [[0.12, 0.5, 0, 0]],
      Q: [
        [.1, .5, -.16, 0], [.1, .5, .16, 0], [.4, .1, 0, 0], [.4, .1, 0, .4], [.12, .2, .2, -.08],
      ],
      U: [
        [0.1, 0.5, -0.16, 0],
        [0.1, 0.5, 0.16, 0],
        [0.4, 0.1, 0, 0],
      ],
      E: [
        [.1, .5, -.15, 0], [.38, .1, 0, 0], [.32, .1, -.02, .2], [.38, .1, 0, .4],
      ],
    };

    [...'IQUIQUE'].forEach((l, i) => {
      for (const [a, h, u, e] of F[l]) {
        q.caja(0.05, h, a, sg * 1.93, y + 2 + e, 0.4 - sg * ((i - 3) * 0.52 + u), B);
      }
    });
  }

  bloque(q, 1.9, 4.6, y + 2.6);
  for (let i = 0; i < 8; i++) {
    q.caja(1, 0.07, 0.3, 3.1, y - 0.8 + i * 0.33, -3 + i * 0.34, TAB);
  }

  for (const s of [2.6, 3.6]) {
    palo(q, [s, y - 1, -3.2], [s, y + 1.9, -0.3], 0.05, G);
  }
}

function moloDeRocas() {
  // molo con dos postes
  const M0 = [276, 2288];
  const M1 = [252, 2246];
  for (let i = 0; i < (LIVIANO ? 90 : 200); i++) {
    const t = azar(i * 1.7);
    const o = (azar(i * 2.9) - 0.5) * 2;
    const x = mezclar(M0[0], M1[0], t) + o * 5;
    const z = mezclar(M0[1], M1[1], t) - o * 2.6;
    const r = 1 + azar(i * 4.1) * 1.3;
    const h = 1.7 * (1 - Math.abs(o) ** 1.6);
    P(x, z).add(
      new THREE.DodecahedronGeometry(r, 0).scale(1.2, 0.8, 1).rotateY(i),
      ['#4b4742', '#5c5750', '#3d3a37', '#6a635a'][i % 4],
      x,
      h - 0.5,
      z,
    );
  }

  for (const t of [0.45, 0.92]) {
    const x = mezclar(M0[0], M1[0], t);
    const z = mezclar(M0[1], M1[1], t);
    P(x, z).cil(0.06, 0.1, 6, x, 1, z, '#c9cbc8', 7);
    P(x, z).caja(0.9, 0.14, 0.3, x + 0.3, 6.9, z, '#e6e6df');
  }
}

/** Flota fondeada, en instancias. */
function flotaFondeada(escena) {
  const CO = [
    ['#c8452d', '#f2e8d2'], ['#2f6fa8', '#f0c04a'], ['#e07b2a', '#2b5f8f'], ['#3a8a6a', '#f2e8d2'],
    ['#f2e8d2', '#c8452d'],
  ];

  const F = [];
  const mb = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  const m4 = new THREE.Matrix4();
  const e4 = new THREE.Euler();
  const q4 = new THREE.Quaternion();
  const p4 = new THREE.Vector3();
  const s4 = new THREE.Vector3();
  for (let i = 0; i < 400 && F.length < (LIVIANO ? 18 : 42); i++) {
    const [x, z] =
      i % 3
        ? [mezclar(130, 248, azar(i * 1.9)), mezclar(2110, 2262, azar(i * 2.7 + 0.3))]
        : [mezclar(330, 415, azar(i * 1.9)), mezclar(2040, 2100, azar(i * 2.7 + 0.3))];

    if (altura(x, z) > -2 || F.some(f => Math.hypot(f[0] - x, f[1] - z) < 11)) {
      continue;
    }

    F.push([x, z, 2.6 + azar(i) * 0.7, 0.9 + azar(i * 3.3) * 0.7]);
  }

  CO.forEach(([a, b], k) => {
    const A2 = F.filter((_, i) => i % 5 === k);
    if (!A2.length) {
      return;
    }

    const c = bote(a, b);
    c.caja(0.9, 0.8, 1.1, 0, 0.6, -1.1, '#efece2');
    c.caja(0.96, 0.28, 0.8, 0, 1, -1.1, '#33424a');
    c.caja(1.05, 0.07, 1.3, 0, 1.4, -1.1, b);
    c.cil(0.025, 0.035, 1.6, 0, 1.4, -1.1, '#d9d9d2', 5);
    const I = new THREE.InstancedMesh(c.geo(), mb, A2.length);

    const pon = t =>
      A2.forEach(([x, z, r, s], i) =>
        I.setMatrixAt(
          i,
          m4.compose(
            p4.set(x, -0.2 + Math.sin(t * 0.9 + x) * 0.09, z),
            q4.setFromEuler(
              e4.set(Math.sin(t * 0.7 + z) * 0.03, r + Math.sin(t * 0.13) * 0.12, Math.sin(t + x) * 0.05),
            ),
            s4.setScalar(s),
          ),
        ),
      );

    pon(0);
    I.computeBoundingSphere();
    I.boundingSphere.radius += 4;
    let ant = -1;
    I.onBeforeRender = () => {
      const t = performance.now() / 1000;
      if (t - ant < 0.05) {
        return;
      }

      ant = t;
      pon(t);
      I.instanceMatrix.needsUpdate = true;
    };

    escena.add(I);
  });
}

/** Caleta: lancha roja varada, botes en tierra, molo de rocas y la flota fondeada. */
export function lanchasYFlota(escena) {
  lanchaRoja();
  moloDeRocas();
  flotaFondeada(escena);
}
