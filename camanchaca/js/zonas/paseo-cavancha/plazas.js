// Plazas, juegos, anfiteatro y corral.
import { v } from '../../ciudad/ajuste-avenida.js';
import { altura } from '../../ciudad/relieve.js';
import { azar, THREE } from '../../nucleo/motor3d.js';
import { solido } from '../../nucleo/solidos.js';
import { PI } from '../../nucleo/utilidades.js';
import { banca, G, MAD, MAO, P, Q, rect } from './base.js';
import { ANFI, cada, CICLO, COSTA, enA, GI, HEX, lejos, LOBULOS, SLAVA, VEREDA } from './trazado.js';

const B = '#f3f1ea';

const poste = (x, z, r, h) =>
  solido(
    Array.from({ length: 6 }, (_, i) => [x + Math.cos((i * PI) / 3) * r, z + Math.sin((i * PI) / 3) * r]),
    altura(x, z) + h,
  );

// Parque de Calistenia: barras altas, paralelas, escaleras y máquinas
const VB = '#2f5a45';

function barras(x, z, r, tipo) {
  const q = Q(x, z, r);
  const y = q.y;
  if (tipo === 0) {
    for (const u of [-3, -1, 1, 3]) {
      for (const w of [-0.9, 0.9]) {
        q.cil(0.06, 0.06, 2.7, u, y, w, VB, 7);
      }
    }

    for (const w of [-0.9, 0.9]) {
      q.caja(6.1, 0.06, 0.06, 0, y + 2.6, w, '#d8dcd8');
    }

    for (let i = 0; i < 13; i++) {
      q.caja(0.045, 0.045, 1.8, -3 + i * 0.5, y + 2.6, 0, '#c8ccc8');
    }
  } else if (tipo === 1) {
    for (const [u, h] of [
      [-2.2, 2.7], [-0.7, 2.7], [0.7, 2.2], [2.2, 1.7],
    ]) {
      q.cil(0.06, 0.06, h, u, y, 0, VB, 7);
    }

    q.caja(1.5, 0.05, 0.05, -1.45, y + 2.55, 0, '#d8dcd8');
    q.caja(1.4, 0.05, 0.05, 0, y + 2.1, 0, '#d8dcd8');
    q.caja(1.5, 0.05, 0.05, 1.45, y + 1.6, 0, '#d8dcd8');
    for (const w of [1.6, 2.15]) {
      q.caja(2.2, 0.05, 0.05, 0, y + 1.25, w, '#d8dcd8');
      for (const u of [-1, 1]) {
        q.cil(0.05, 0.05, 1.25, u, y, w, VB, 6);
      }
    }
  } else {
    q.cil(0.09, 0.11, 1.5, 0, y, 0, '#2d6fae', 8);
    for (const s of [-1, 1]) {
      q.caja(0.1, 0.08, 1, s * 0.4, y + 0.35, 0, '#f0b830');
      q.caja(0.5, 0.06, 0.4, s * 0.75, y + 0.5, 0, '#2d6fae');
      q.caja(0.06, 0.8, 0.06, s * 0.75, y + 0.5, -0.2, '#2d6fae');
    }

    q.caja(1.2, 0.05, 0.05, 0, y + 1.45, 0.1, '#f0b830');
  }
}

/** Plaza Slava: muretes blancos, setos, arcos de bancas y jardinera con palmera. */
export function plazaSlava() {
  for (const [a, b, r] of LOBULOS.slice(0, 4)) {
    const an = Math.atan2(b - SLAVA[1], a - SLAVA[0]);
    for (let i = -5; i <= 5; i++) {
      const t = an + i * 0.22;
      const x = a + Math.cos(t) * r;
      const z = b + Math.sin(t) * r;
      const q = Q(x, z, -t + PI / 2);
      if (lejos(VEREDA, x, z) < 3.7 || lejos(CICLO, x, z) < 2.4 || lejos(COSTA, x, z) < 3.6) {
        continue;
      }

      q.caja(r * 0.24, 0.55, 0.4, 0, q.y - 0.1, 0, B);
      if (lejos(VEREDA, x + Math.cos(t) * 1.1, z + Math.sin(t) * 1.1) > 3.6) {
        q.caja(r * 0.24, 0.7, 0.8, 0, q.y - 0.1, 0.8, '#4a6e35');
      }
    }

    if (r > 7) {
      for (const t of [an - 0.7, an + 0.7]) {
        if (lejos(VEREDA, a + Math.cos(t) * (r - 1.6), b + Math.sin(t) * (r - 1.6)) > 3.6) {
          banca(a + Math.cos(t) * (r - 1.6), b + Math.sin(t) * (r - 1.6), -t - PI / 2);
        }
      }
    }
  }

  {
    const [x, z] = SLAVA;
    const q = Q(x, z);
    for (let i = 0; i < 16; i++) {
      const t = (i * PI) / 8;
      q.caja(2.4, 0.5, 0.35, Math.cos(t) * 6.1, q.y - 0.1, Math.sin(t) * 6.1, B, -t + PI / 2);
    }

    for (let i = 0; i < 26; i++) {
      const t = i * 2.4;
      const r = 2 + azar(i) * 3.2;
      q.add(
        new THREE.IcosahedronGeometry(0.4, 0),
        ['#5d7f3a', '#c25b6b', '#e3b94c', '#48702f'][i % 4],
        Math.cos(t) * r,
        q.y + 0.3,
        Math.sin(t) * r,
      );
    }

    poste(x, z, 5.9, 0.5);
  }
}

/** Plaza Cristóbal Colón: busto sobre pedestal, bancas y mesas de juego. */
export function plazaColon() {
  const [x, z] = v(0, [842, 672])[0];
  const q = Q(x, z, -0.7);
  for (let i = 0; i < 3; i++) {
    q.caja(4.2 - i, 0.22, 4.2 - i, 0, q.y + i * 0.22, 0, '#d8d2c5');
  }

  for (const [a, b] of [
    [-0.62, -0.62],
    [0.62, -0.62],
    [0.62, 0.62],
    [-0.62, 0.62],
  ]) {
    q.cil(0.17, 0.2, 1.9, a, q.y + 0.66, b, '#f4f2ec', 12);
    q.caja(0.46, 0.14, 0.46, a, q.y + 2.5, b, '#f4f2ec');
  }

  q.caja(1.8, 0.34, 1.8, 0, q.y + 2.62, 0, '#f4f2ec');
  q.caja(1.6, 0.2, 1.6, 0, q.y + 2.96, 0, '#d8d2c5');
  q.caja(0.8, 0.5, 0.45, 0, q.y + 3.16, 0, '#5a4a38');
  q.add(new THREE.SphereGeometry(0.3, 12, 10).scale(0.9, 1.15, 1), '#5a4a38', 0, q.y + 3.95, 0);
  q.caja(0.7, 0.1, 0.6, 0, q.y + 4.18, 0, '#4a3c2d');
  rect(x, z, -0.7, 2, 2, 0.66);
  rect(x, z, -0.7, 0.7, 0.7, 3.4);
  for (const [a, b] of v(0, [782, 580], [812, 615], [905, 700], [935, 735], [880, 712])) {
    const m = Q(a, b, 0.7);
    m.cil(0.12, 0.2, 0.7, 0, m.y, 0, '#bdb8ac', 8);
    m.cil(0.5, 0.5, 0.09, 0, m.y + 0.7, 0, '#d3cec2', 14);
    for (let i = 0; i < 4; i++) {
      m.cil(0.2, 0.17, 0.45, Math.cos((i * PI) / 2) * 0.95, m.y, Math.sin((i * PI) / 2) * 0.95, '#bdb8ac', 9);
    }

    m.caja(0.5, 0.012, 0.5, 0, m.y + 0.79, 0, '#6b655c');
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) {
        if ((i + j) % 2) {
          m.caja(0.12, 0.006, 0.12, -0.19 + i * 0.125, m.y + 0.8, -0.19 + j * 0.125, B);
        }
      }
    }

    poste(a, b, 0.5, 0.8);
  }

  for (const [a, b, r] of v(0, [800, 640, -0.7], [830, 700, 2.4], [880, 660, 2.4], [920, 695, 2.4])) {
    banca(a, b, r);
  }
}

/** Juegos infantiles. */
export function juegosInfantiles() {
  const [x, z] = v(1, [598, 312])[0];
  const q = Q(x, z, 0.5);
  const N_ = '#e8742a';
  const A_ = '#2f78b8';
  const Y_ = '#f0c23c';
  for (const [u, w] of [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ]) {
    for (const d of [-2.6, 2.6]) {
      q.cil(0.07, 0.07, 3.2, d + u, q.y, w, A_, 6);
    }
  }

  for (const d of [-2.6, 2.6]) {
    q.caja(2.1, 0.12, 2.1, d, q.y + 1.4, 0, Y_);
    q.add(new THREE.ConeGeometry(1.75, 1.1, 4).rotateY(PI / 4), N_, d, q.y + 3.7, 0);
  }

  q.caja(3.2, 0.1, 0.9, 0, q.y + 1.4, 0, '#8a5a35');
  for (const w of [-0.5, 0.5]) {
    q.caja(3.2, 0.06, 0.06, 0, q.y + 2.2, w, N_);
  }

  q.caja(0.9, 0.08, 3.4, -2.6, q.y + 0.65, 2.5, N_, 0, 0.46);
  for (const u of [-0.45, 0.45]) {
    q.caja(0.07, 0.3, 3.4, -2.6 + u, q.y + 0.7, 2.5, Y_, 0, 0.46);
  }

  for (let i = 0; i < 5; i++) {
    q.caja(0.8, 0.06, 0.1, 2.6, q.y + 0.25 + i * 0.27, -1.6 + i * 0.1, A_);
  }

  for (const u of [-1.6, 1.6]) {
    for (const s of [-1, 1]) {
      q.add(
        new THREE.CylinderGeometry(0.05, 0.05, 2.7, 6).rotateX(s * 0.35),
        A_,
        6.6 + u,
        q.y + 1.2,
        s * 0.45,
      );
    }
  }

  q.caja(3.3, 0.08, 0.08, 6.6, q.y + 2.45, 0, A_);
  for (const u of [-0.8, 0.8]) {
    for (const e of [-0.2, 0.2]) {
      q.caja(0.02, 1.8, 0.02, 6.6 + u + e, q.y + 0.65, 0, G);
    }

    q.caja(0.5, 0.05, 0.22, 6.6 + u, q.y + 0.62, 0, N_);
  }
}

/** Cicletero burdeo, basurero rojo y borde de piedras en la arena, junto a la cancha. */
export function cicletero() {
  // cicletero burdeo, basurero rojo y borde de piedras en la arena, junto a la cancha
  const r = Math.atan2(0.64, 0.77);
  const q = Q(333.9, 1319.4, r);
  const y = q.y;
  const R = '#6b2430';
  for (let i = 0; i < 7; i++) {
    const w = -2.4 + i * 0.8;
    for (const u of [-0.42, 0.42]) {
      q.cil(0.03, 0.03, 0.78, u, y, w, R, 6);
    }

    q.add(new THREE.TorusGeometry(0.42, 0.03, 5, 10, PI).scale(1, 0.55, 1), R, 0, y + 0.78, w);
  }

  for (const u of [-0.42, 0.42]) {
    q.caja(0.05, 0.05, 5, u, y + 0.02, 0, R);
  }

  const b = Q(337.2, 1323.5, r);
  for (const s of [-1, 1]) {
    b.cil(0.03, 0.03, 1.15, s * 0.34, b.y, 0, G, 6);
  }

  b.add(new THREE.TorusGeometry(0.34, 0.03, 5, 10, PI), G, 0, b.y + 1.15, 0);
  b.cil(0.29, 0.24, 0.62, 0, b.y + 0.4, 0, '#b5342e', 12);
  b.cil(0.3, 0.3, 0.14, 0, b.y + 1, 0, '#4fae3c', 12);
  cada(
    [
      [332.5, 1315.9],
      [357.6, 1345.6],
    ],
    0.8,
    (x, z, a, i) =>
      P(x, z).add(
        new THREE.DodecahedronGeometry(0.3 + azar(i) * 0.12, 0).scale(1.1, 0.35, 1),
        ['#b3a893', '#9c917e', '#c4baa6'][i % 3],
        x - 0.35 + azar(i * 3) * 0.2,
        altura(x, z) + 0.02,
        z + 0.25,
      ),
  );
}

/** Barras sobre la arena, frente a la pasarela, y juegos de equilibrio. */
export function barrasEnLaArena() {
  HEX.forEach(([x, z], i) => barras(x, z, i * 0.5 - 0.8, [0, 1, 2, 1, 0, 2][i]));
  for (const [x, z, r] of v(
    1,
    [775, 520, 0.3],
    [795, 545, 1.2],
    [850, 570, 2],
    [870, 585, 0.6],
    [830, 580, 1.6],
  )) {
    barras(x, z, r, 2);
  }

  // barras sobre la arena, frente a la pasarela (y juegos de equilibrio)
  for (const [k, a, b, r, t] of [
    [2, 730, 520, .6, 0], [2, 742, 545, .6, 1], [2, 860, 745, 1.1, 1], [3, 420, 330, .4, 0],
    [3, 432, 356, .4, 1],
  ]) {
    const [x, z] = v(k, [a, b])[0];
    barras(x, z, r, t);
  }
}

/** Corral de camélidos. */
export function corralDeCamelidos() {
  const L = v(5, [700, 700], [728, 698], [732, 855], [705, 890], [690, 850]);
  for (let i = 0; i < 5; i++) {
    const a = L[i];
    const b = L[(i + 1) % 5];
    const D = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n = Math.round(D / 2.4);
    for (let j = 0; j < n; j++) {
      const t = (j + 0.5) / n;
      const x = a[0] + (b[0] - a[0]) * t;
      const z = a[1] + (b[1] - a[1]) * t;
      const q = Q(x, z, -Math.atan2(b[1] - a[1], b[0] - a[0]));
      q.cil(0.08, 0.08, 1.5, -D / n / 2, q.y, 0, MAO, 6);
      for (const y of [0.4, 0.85, 1.3]) {
        q.caja(D / n, 0.1, 0.07, 0, q.y + y, 0, MAD);
      }
    }
  }

  solido(L, altura(...L[0]) + 1.4);
  [
    [712, 730, 0.4, '#efe6d4'],
    [718, 780, 2.2, '#9a6a42'],
    [712, 830, 4, '#d9c3a0'],
  ].forEach(([a, b, r, c]) => {
    const [x, z] = v(5, [a, b])[0];
    const q = Q(x, z, r);
    for (const u of [-0.18, 0.18]) {
      for (const w of [-0.45, 0.45]) {
        q.cil(0.06, 0.05, 0.8, u, q.y, w, c, 6);
      }
    }

    q.add(new THREE.SphereGeometry(0.42, 10, 8).scale(0.85, 0.85, 1.6), c, 0, q.y + 1.02, 0);
    q.add(new THREE.CylinderGeometry(0.12, 0.18, 0.95, 8).rotateX(0.25), c, 0, q.y + 1.6, 0.68);
    q.add(new THREE.SphereGeometry(0.16, 8, 7).scale(0.8, 0.85, 1.5), c, 0, q.y + 2.1, 0.9);
    for (const u of [-0.08, 0.08]) {
      q.caja(0.05, 0.2, 0.04, u, q.y + 2.18, 0.76, c);
    }
  });
}

/** Anfiteatro: gradería en media luna hacia el escenario y su espejo de agua. */
export function anfiteatro() {
  const [x, z] = ANFI;
  const q = Q(x, z);
  const y = q.y;
  for (let i = 0; i < 7; i++) {
    const a = 7.6 + i * 1.45;
    const b = a + 1.45;
    const h = 0.35 + i * 0.42;
    q.add(
      new THREE.RingGeometry(a, b, 34, 1, -PI * 0.62, PI * 1.24).rotateX(-PI / 2),
      i % 2 ? '#d9d1c1' : '#c6bdac',
      0,
      y + h,
      0,
    );
    q.add(
      new THREE.CylinderGeometry(a, a, h + 0.3, 34, 1, true, -PI * 0.12, PI * 1.24),
      '#aaa192',
      0,
      y + h / 2 - 0.15,
      0,
    );
  }

  const h = 3.3;
  q.add(
    new THREE.CylinderGeometry(17.75, 17.75, h, 34, 1, true, -PI * 0.12, PI * 1.24),
    '#d2cabb',
    0,
    y + h / 2 - 0.3,
    0,
  );
  q.cil(6.8, 6.8, 0.3, 0, y, 0, '#e6dfcf', 28);
  {
    const [a, b] = v(6, [600, 312])[0];
    const m = Q(a, b);
    m.add(new THREE.CylinderGeometry(5, 5, 0.3, 24, 1), '#cfc6b5', 0, y + 0.1, 0);
    m.add(new THREE.CylinderGeometry(4.5, 4.5, 0.06, 24, 1), '#3d9fae', 0, y + 0.28, 0);
  }

  {
    const [a, b] = v(6, [612, 222])[0];
    const m = Q(a, b, 0.3);
    m.caja(9, 3.4, 5.5, 0, m.y - 0.2, 0, '#d8cbb0');
    m.caja(9.8, 0.3, 6.3, 0, m.y + 3.2, 0, '#b9a98a');
    rect(a, b, 0.3, 4.5, 2.7, 3.2);
  }

  solido(
    Array.from({ length: 13 }, (_, i) => {
      const t = -PI * 0.5 + (i * PI) / 12;
      return [x + Math.cos(t) * 17, z + Math.sin(t) * 17];
    }),
    y + 2.9,
  );
}

/** Arena Cavancha: cuatro tribunas azules desarmables y su recinto blanco. */
export function arenaCavancha() {
  for (const [u, w, L, r] of [
    [-3, -26.5, 34, 0],
    [-27, 0.6, 34, PI / 2],
    [19.5, -5, 26, -PI / 2],
    [-3, 28.4, 34, PI],
  ]) {
    const [x, z] = enA(u, w);
    const a = r - GI;
    const q = Q(x, z, a);
    for (let i = 0; i < 8; i++) {
      const h = 0.45 + (7 - i) * 0.42;
      q.caja(L, 0.1, 1, 0, q.y + h, (i - 3.5) * 1.05, '#8b8f94');
      for (let k = 0; k < Math.floor(L / 2.2); k++) {
        q.caja(
          2,
          0.34,
          0.5,
          -L / 2 + 1.1 + k * 2.2,
          q.y + h + 0.1,
          (i - 3.5) * 1.05,
          (k + i) % 5 ? '#27418f' : '#3557ad',
        );
      }
    }

    for (let k = 0; k <= 8; k++) {
      q.caja(0.08, 3.6, 0.08, -L / 2 + (k * L) / 8, q.y, -4.3, '#70757a');
      q.caja(0.06, 0.06, 8, -L / 2 + (k * L) / 8, q.y + 0.3, 0, '#70757a');
    }

    q.caja(L, 0.06, 0.06, 0, q.y + 4.6, -4.3, '#70757a');
    rect(x, z, a, L / 2, 4.2, 3.4);
  }

  for (const [a, b, w, d, r = 0] of [
    [395, 436, 23, 5, PI / 2],
    [477, 427, 25, 5],
    [462, 522, 37, 6.5],
    [420, 552, 9, 8],
    [510, 580, 12, 5, PI / 2],
    [486, 470, 8, 7],
  ]) {
    const [x, z] = v(6, [a, b])[0];
    const R = -GI + r;
    const q = Q(x, z, R);
    q.caja(w, 3.1, d, 0, q.y - 0.3, 0, '#eceae4');
    q.caja(w + 0.7, 0.25, d + 0.7, 0, q.y + 2.8, 0, '#fbfaf6');
    for (let i = 0; i < Math.floor(w / 4); i++) {
      q.caja(1.3, 0.8, 0.1, -w / 2 + 2 + i * 4, q.y + 1.5, d / 2 + 0.02, '#4d5d66');
    }

    rect(x, z, R, w / 2, d / 2, 3);
  }
}
