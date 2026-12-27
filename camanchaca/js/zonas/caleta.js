// Caleta: botes, redes y cajones.
import { altura } from '../ciudad/relieve.js';
import { THREE } from '../nucleo/motor3d.js';
import { Pieza } from '../nucleo/pieza.js';
import { mezclar, PI } from '../nucleo/utilidades.js';

const mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });

const BOTES = [
  [334, 2331, .25, '#2f6fa8', '#f2e8d2'], [354.5, 2331, -.2, '#d9a02e', '#2b6b4f'],
  [364, 2333.5, -.38, '#3a8a6a', '#f2e8d2'], [373, 2336, .1, '#c8452d', '#f0c04a'],
];

let llenos;

function pega(P, q, x, y, z, ry = 0, rx = 0, rz = 0, e = 1) {
  const g = q
    .geo()
    .applyMatrix4(
      new THREE.Matrix4().compose(
        new THREE.Vector3(x, y, z),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')),
        new THREE.Vector3(e, e, e),
      ),
    );

  for (const [k, n] of [
    ['P', 'position'],
    ['N', 'normal'],
    ['C', 'color'],
  ]) {
    for (const v of g.attributes[n].array) {
      P[k].push(v);
    }
  }
}

export function bote(c1, c2, L = 5.4, W = 1) {
  const p = new Pieza();
  const N = 14;
  const w = u => W * (0.8 + 0.2 * Math.sin(PI * Math.min(1, u * 1.25))) * Math.max(0.02, 1 - u ** 3.4);
  const hi = u => 0.86 + 0.42 * u * u;
  const lo = u => 0.02 + 0.5 * u ** 4;

  const F = [
    [0, 0], [0.55, 0.1], [0.86, 0.38], [0.96, 0.72], [0.985, 0.8], [1, 1],
  ];

  const pt = (u, k, s) => {
    const [a, b] = F[k];
    return [s * w(u) * a, mezclar(lo(u), hi(u), b), -L / 2 + u * L];
  };

  for (let k = 0; k < 5; k++) {
    const v = [];
    for (let i = 0; i < N; i++) {
      for (const s of [-1, 1]) {
        const a = pt(i / N, k, s);
        const b = pt((i + 1) / N, k, s);
        const c = pt((i + 1) / N, k + 1, s);
        const d = pt(i / N, k + 1, s);
        if (s > 0) {
          v.push(...a, ...d, ...b, ...b, ...d, ...c);
        } else {
          v.push(...a, ...b, ...d, ...b, ...c, ...d);
        }
      }
    }

    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
    p.add(g, ['#9c3427', '#9c3427', c1, c2, c1][k]);
  }

  {
    const v = [];
    for (let k = 0; k < 5; k++) {
      const a = pt(0, k, -1);
      const b = pt(0, k, 1);
      const c = pt(0, k + 1, 1);
      const d = pt(0, k + 1, -1);
      v.push(...a, ...d, ...b, ...b, ...d, ...c);
    }

    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
    p.add(g, c1);
  }

  for (let i = 0; i < 8; i++) {
    const u = 0.04 + i * 0.105;
    p.caja(w(u) * 1.72, 0.05, L * 0.098, 0, 0.24, -L / 2 + (u + 0.05) * L, i % 2 ? '#a9835a' : '#9a7650');
  }

  for (const u of [0.2, 0.48, 0.74]) {
    p.caja(w(u) * 1.94, 0.06, 0.3, 0, 0.56, -L / 2 + u * L, '#b98d5f');
  }

  for (let i = 0; i < N; i++) {
    for (const s of [-1, 1]) {
      const a = pt(i / N, 5, s);
      const b = pt((i + 1) / N, 5, s);
      p.caja(
        0.08,
        0.07,
        Math.hypot(b[0] - a[0], b[2] - a[2]) + 0.03,
        (a[0] + b[0]) / 2,
        (a[1] + b[1]) / 2 - 0.03,
        (a[2] + b[2]) / 2,
        '#6f4c31',
        Math.atan2(b[0] - a[0], b[2] - a[2]),
      );
    }
  }

  return p;
}

// va antes de anotar los sólidos: botes, cajones y redes
const P = new Pieza();
const LL = new Pieza();

/** Cajones, redes y boyas. */
function cajonesYRedes() {
  const red = (x, z, c, r = 1.1) => {
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4;
      const d = r * 0.1 * i ** 0.9;
      P.add(
        new THREE.SphereGeometry(0.42, 8, 6).scale(1.2, 0.42, 1),
        c[i % 2],
        x + Math.sin(a) * d,
        altura(x, z) + 0.1,
        z + Math.cos(a) * d,
        a,
      );
    }

    for (let i = 0; i < 6; i++) {
      P.add(
        new THREE.SphereGeometry(0.1, 8, 6),
        '#e8702a',
        x + Math.sin(i * 1.9) * r * 0.75,
        altura(x, z) + 0.25,
        z + Math.cos(i * 1.9) * r * 0.7,
      );
    }
  };

  const cajon = (x, z, a, n = 1) => {
    const y = altura(x, z);
    for (let i = 0; i < n; i++) {
      const q = new Pieza();
      q.caja(0.9, 0.06, 0.6, 0, 0, 0, '#a5774a');
      for (const s of [-1, 1]) {
        for (const h of [0.06, 0.22]) {
          q.caja(0.9, 0.12, 0.04, 0, h, s * 0.29, '#bd8a55');
          q.caja(0.04, 0.12, 0.6, s * 0.44, h, 0, '#b07f4c');
        }
      }

      pega(P, q, x, y + i * 0.36, z, a + i * 0.2);
    }

    const f = new Pieza();
    for (let i = 0; i < 9; i++) {
      f.add(
        new THREE.SphereGeometry(0.13, 8, 6).scale(0.55, 0.5, 2),
        i % 3 ? '#b9cdd6' : '#8fb0c0',
        -0.3 + (i % 3) * 0.3,
        0.26 + ((i / 3) | 0) * 0.06,
        -0.14 + (i % 2) * 0.26,
        0.3 * i,
      );
    }

    pega(LL, f, x, y + (n - 1) * 0.36, z, a);
  };

  BOTES.forEach(([x, z, a, c1, c2], i) => {
    const y = Math.min(altura(x, z), altura(x + Math.sin(a) * 2, z + Math.cos(a) * 2));
    pega(P, bote(c1, c2), x, y - 0.06, z, a + PI, 0, i % 2 ? 0.1 : -0.12);
    const f = new Pieza();
    for (let k = 0; k < 16; k++) {
      f.add(
        new THREE.SphereGeometry(0.17, 8, 6).scale(0.55, 0.5, 2),
        k % 3 ? '#b9cdd6' : '#8fb0c0',
        Math.sin(k * 2.4) * 0.5,
        0.4 + (k % 4) * 0.06,
        -0.9 + (k % 5) * 0.28,
        k,
      );
    }

    pega(LL, f, x, y, z, a + PI);
  });
  red(368.5, 2341, ['#2f7f6d', '#3c9480'], 1.5);
  red(340.5, 2340.5, ['#b4683a', '#c57a48']);
  red(329, 2339.5, ['#2f7f6d', '#3c9480']);
  cajon(350.5, 2340.5, 0.3, 2);
  cajon(351.8, 2339.6, -0.3);
  cajon(359.5, 2339, 0.1, 2);
  cajon(331.5, 2337, 0.8);
  cajon(376, 2341, 0.5, 2);
}

/** Botes en tierra y malla de la caleta. */
function botesEnTierra(escena) {
  const x = 292.6;
  const z = 2312.6;
  const y = altura(x, z);
  for (const [a, b, r] of [
    [0, 1.6, 0.8], [1.6, 1.2, 0.6], [-1.4, 1.5, 0.55], [0.7, 2.7, 0.7],
  ]) {
    P.add(
      new THREE.DodecahedronGeometry(r, 0).scale(1.2, 0.75, 1),
      a > 1 ? '#6b5a4c' : '#7d6a59',
      x + a,
      y + r * 0.3,
      z + b,
      a,
    );
  }

  const o = new THREE.Mesh(P.geo(), mat);
  o.name = 'caleta';
  o.castShadow = o.receiveShadow = true;
  escena.add(o);
  llenos = new THREE.Mesh(LL.geo(), mat);
  llenos.name = 'paseo';
  llenos.visible = false;
  escena.add(llenos); // la pesca aparece al terminar la misión
}

export function caleta(escena) {
  cajonesYRedes();
  botesEnTierra(escena);
}
