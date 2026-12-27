// Cuadra de Arturo Prat frente a la playa.
import { autoSuelto } from '../../ciudad/lejania.js';
import { altura } from '../../ciudad/relieve.js';
import { azar, THREE } from '../../nucleo/motor3d.js';
import { solido } from '../../nucleo/solidos.js';
import { PI } from '../../nucleo/utilidades.js';
import { detenido } from '../../vehiculos/carroceria.js';
import { color, elegir } from '../../vehiculos/catalogo.js';
import { marco } from '../baquedano/marco.js';
import { VERDE } from '../plaza-prat/jardines.js';
import {
  aspas,
  AZV,
  B,
  base,
  caj,
  en,
  huella,
  mata,
  mete,
  P,
  perim,
  prisma,
  Q,
  rect,
  vidrio,
} from './base.js';

const red = (p, r, m = 3) =>
  p.flatMap((c, i) => {
    const n = p.length;
    const A = p[(i + n - 1) % n];
    const E = p[(i + 1) % n];
    const R = Array.isArray(r) ? r[i] : r;
    if (!R) {
      return [c];
    }

    const f = o => {
      const l = Math.hypot(o[0] - c[0], o[1] - c[1]);
      const k = Math.min(R, l * 0.49) / l;
      return [c[0] + (o[0] - c[0]) * k, c[1] + (o[1] - c[1]) * k];
    };

    const a = f(A);
    const b = f(E);
    return Array.from({ length: m + 1 }, (_, j) => {
      const t = j / m;
      const s = 1 - t;
      return [0, 1].map(e => a[e] * s * s + 2 * c[e] * s * t + b[e] * t * t);
    });
  });

const reja = (q, p, y, h, paso, k, e = 0.05, hs = [0.06, 1]) =>
  perim(
    p,
    3,
    (u, w, l, r) => {
      for (const t of hs) {
        q.caja(l + 0.04, 0.06, 0.06, u, y + h * t - 0.03, w, k, r);
      }

      const n = Math.max(1, Math.round(l / paso));
      for (let i = 0; i < n; i++) {
        const o = -l / 2 + ((i + 0.5) * l) / n;
        q.caja(e, h, e, u + Math.cos(r) * o, y, w - Math.sin(r) * o, k, r);
      }
    },
    1,
  );

const sol = (q, p, top) =>
  solido(
    huella(
      p.map(u => en(q, ...u)),
      100,
    ),
    top,
  );

const S = (s, d) => [583 + 0.571 * s + 0.821 * d, 1648 + 0.821 * s - 0.571 * d];
const R = -0.963;
const F = (s, d) => Q(...S(s, d), R);

function lado(q, u, w, r) {
  const [x, z] = en(q, u, w);
  return Object.assign(marco(P(q.x, q.z), x, z, q.r + r), { x, z, r: q.r + r, y: q.y });
}

/** Edificio blanco: pilotes, entrepiso y cuatro pisos vidriados por el frente y los costados. */
function edificioBlancoVidriado() {
  const q = F(25.5, 6.2);
  const W2 = 8;
  const D2 = 6.5;
  const y = base(q, -W2, W2, -D2, D2);
  const BL = '#f1f0ec';
  const VI = ['#7f98a2', '#a9bcc2', '#5f7884', '#c3cfd1', '#8fa7af', '#6d8791'];
  q.caja(W2 * 2, 1.2, D2 * 2, 0, y - 1.15, 0, '#b8b3a8');
  for (const u of [-7.6, -3.8, 0, 3.8, 7.6]) {
    q.caja(0.45, 3.5, 0.45, u, y, 6.1, BL);
  }

  for (const u of [-7.6, 7.6]) {
    for (const w of [-6, -2, 2]) {
      q.caja(0.45, 3.5, 0.45, u, y, w, BL);
    }
  }

  q.caja(9, 3.4, 7, -3, y, -2.7, '#e6e4de');
  q.caja(3.2, 2.5, 0.1, -1.6, y + 0.05, 0.85, '#2f3f47');
  for (const u of [-3.1, -1.6, -0.1]) {
    q.caja(0.1, 2.6, 0.14, u, y + 0.05, 0.9, B);
  }

  q.caja(15.6, 0.3, 12.6, 0, y + 3.3, 0, BL);
  q.caja(15.2, 1.7, 12.2, 0, y + 3.5, 0, BL);
  q.caja(1.6, 0.34, 0.08, -1.6, y + 3.55, 6.16, '#8a5a34');
  const e = y + 5;
  for (const [m, L] of [
    [lado(q, 0, 0, 0), W2],
    [lado(q, 0, 0, PI / 2), D2],
  ]) {
    const w = L === W2 ? D2 : W2;
    const n = L === W2 ? 8 : 6;
    const p = (L * 2) / n;
    for (let i = 0; i < n; i++) {
      if (i % 3 !== 1) {
        m.caja(p - 0.5, 0.85, 0.06, -L + (i + 0.5) * p, y + 3.95, w - 0.38, '#46565e');
      }
    }

    for (let h = 0; h < 4; h++) {
      const Y = e + h * 2.75;
      for (let i = 0; i < n; i++) {
        const c =
          h === 3 && L === W2 && i < 4
            ? ['#8d4a52', '#9b5660'][i % 2]
            : VI[Math.floor(azar(i * 3.1 + h * 7.7 + L) * 6)];

        m.caja(p - 0.1, 2.25, 0.08, -L + (i + 0.5) * p, Y + 0.42, w - 0.1, c);
        m.caja(0.1, 2.3, 0.16, -L + i * p + 0.05, Y + 0.4, w - 0.06, B);
        if (i % 2) {
          m.caja(p - 0.1, 0.07, 0.12, -L + (i + 0.5) * p, Y + 1.75, w - 0.05, B);
        }
      }

      m.caja(L * 2 + 0.3, 0.45, 0.4, 0, Y, w, BL);
      aspas(m, -L + 0.1, L - 0.1, 0, Y + 0.42, w + 0.1, '#e3e2dd', 0.85);
    }

    m.caja(L * 2 + 0.3, 0.7, 0.4, 0, e + 11, w, BL);
  }

  q.caja(W2 * 2 - 0.5, 11.4, D2 * 2 - 0.5, 0, e, 0, '#53646c');
  q.caja(W2 * 2, 11.5, 0.3, 0, e, -D2 + 0.1, BL);
  q.caja(W2 * 2, 0.3, D2 * 2, 0, e + 11.2, 0, '#cfccc4');
  const t = e + 11.5;
  for (const u of [-5.5, 0, 5.5]) {
    for (const w of [-4.5, 2.5]) {
      q.caja(0.16, 2.6, 0.16, u, t, w, '#4a3432');
    }
  }

  q.caja(9, 2.3, 4.5, -0.8, t, -3, '#d8d5cd');
  for (let i = 0; i < 12; i++) {
    q.caja(0.12, 0.18, 9, -6.05 + i * 1.1, t + 2.6, -1, '#3b2f30');
  }

  for (const w of [-5.4, -3.2, -1, 1.2, 3.4]) {
    q.caja(12.6, 0.14, 0.14, 0, t + 2.75, w, '#6b3a34');
  }

  q.add(new THREE.BoxGeometry(12.6, 0.1, 1.6).rotateX(0.6), '#4b4346', 0, t + 3.1, 4);

  {
    const m = lado(q, 0, 0, -PI / 2);
    m.caja(13, 13.2, 0.3, 0, y + 3.5, 7.95, '#dcdad4');
    for (let h = 0; h < 4; h++) {
      m.caja(1.1, 1.7, 0.1, 3.6, e + 0.7 + h * 2.75, 8.12, '#5f7884');
      m.caja(1.6, 0.16, 0.7, 3.6, e + 0.3 + h * 2.75, 8.4, BL);
      aspas(m, -0.75, 0.75, 3.6, e + 0.45 + h * 2.75, 8.72, B, 0.8);
      m.caja(0.7, 1, 0.1, -2.5, e + 1.1 + h * 2.75, 8.12, '#46565e');
    }
  }

  caj(q, -W2, W2, -D2, D2, e + 11.7);
}

/** Torre de ladrillo de la esquina: antepechos color ladrillo, barandas verdes y zócalo con rampa blanca. */
function torreDeLadrillo() {
  const q = F(-36.4, 7.4);
  const a = 8.7;
  const d = 8.6;
  const c = rect(-a, a, -d, d);
  const y = base(q, -a, a, -d, d);
  const LA = '#86483b';
  const L2 = '#955445';
  const n = 12;
  const f = 2.8;
  const y1 = y + 3.5;
  const borde = red(c, [2, 2, 3.4, 4.6], 4);
  const den = mete(borde, 1.1);
  prisma(q, mete(borde, 1.6), y - 1, 4.6, '#74402f');
  for (let h = 0; h <= n; h++) {
    const Y = y1 + h * f;
    prisma(q, borde, Y - 0.25, h === n ? 1.5 : 1.15, h % 2 ? LA : L2);
    if (h === n) {
      break;
    }

    perim(borde, 2.4, (u, w, l, r) => {
      q.caja(l + 0.04, 0.05, 0.05, u, Y + 1.12, w, '#2f5a46', r);
      q.caja(l + 0.04, 0.05, 0.05, u, Y + 1.26, w, '#2f5a46', r);
      q.caja(0.05, 0.4, 0.05, u, Y + 0.9, w, '#2f5a46', r);
    });
    vidrio(q, h % 3 === 1 ? den : mete(borde, 0.25), Y + 0.9, 1.68, 1.5, AZV, '#23282c', h * 11);
    if (h % 3 !== 1) {
      for (const u of [-3.5, 4.2]) {
        q.caja(2, 1.65, 0.4, u, Y + 0.9, d - 0.1, '#7a3a2e');
      }
    }
  }

  prisma(q, mete(borde, 0.3), y1 + n * f - 0.2, 0.5, '#bdb7ab');
  q.caja(6, 2.8, 6, 0, y1 + n * f + 0.3, -2, LA);
  q.caja(6.4, 0.3, 6.4, 0, y1 + n * f + 3.1, -2, '#74402f');
  q.caja(3, 2.7, 0.12, -3.4, y, d - 1.55, '#b98a4a');
  for (const u of [-4.2, -3.4, -2.6]) {
    q.caja(0.62, 2.2, 0.1, u, y + 0.2, d - 1.48, '#33434c');
  }

  q.caja(3.6, 0.25, 1.6, -3.4, y + 2.8, d - 1, B);
  q.caja(3.4, 2.5, 0.12, 2.4, y, d - 1.52, '#1d2023');
  for (let i = 0; i < 12; i++) {
    q.caja(0.05, 2.5, 0.08, 0.85 + i * 0.28, y, d - 1.42, '#3c4246');
  }

  q.caja(3.2, 1.3, 0.1, -6.4, y + 1, d - 3, AZV[1]);
  q.add(new THREE.BoxGeometry(3, 0.14, 3.2).rotateX(0.09), '#e9e7e1', -3.4, y + 0.06, d + 0.2);
  q.caja(3.2, 0.9, 0.25, 6.2, y - 0.3, d - 0.5, '#b7b1a5');
  reja(
    q,
    [
      [4.5, d - 0.5],
      [8, d - 0.5],
    ],
    y + 0.6,
    1.1,
    0.16,
    '#3b4a40',
  );
  sol(q, mete(borde, 1.5), y1 + n * f + 1.2);
  caj(q, 4.5, 8.2, d - 0.7, d - 0.3, y + 1.6);
  for (let i = 0; i < 9; i++) {
    mata(q, -8.4 + (i % 5) * 0.8, y + 0.3, d - 0.3 + (i > 4) * 0.7, ['#48702f', '#5d8a3c'][i % 2], 0.45);
  }

  for (const [u, w] of [
    [-9.6, 9.4],
    [-11.6, 5],
    [0.2, 9.6],
  ]) {
    VERDE.push([...en(q, u, w), 'palma', 0.85]);
  }
}

/** Muro color ladrillo largo, con zócalo y alambre. */
function muroLadrillo() {
  const q = F(-22.2, -1.3);
  const y = q.y;
  const L = 5.6;
  q.caja(L * 2, 4.4, 0.3, 0, y - 1, 0, '#80463b');
  q.caja(L * 2, 0.12, 0.42, 0, y + 3.4, 0, '#74342b');
  for (let i = 0; i < 6; i++) {
    q.add(new THREE.BoxGeometry(0.06, 1, 0.06).rotateX(-0.5), '#4a3a36', -L + 0.5 + i * 2.1, y + 3.8, -0.2);
  }

  caj(q, -L, L, -0.2, 0.2, y + 3.6);
  const m = lado(q, L, -8, PI / 2);
  m.caja(16, 4, 0.25, 0, y - 1, 0, '#80463b');
  caj(m, -8, 8, -0.15, 0.15, y + 3);
  // barandas amarillas sobre la solera
  for (const [s0, s1] of [
    [-41, -35],
    [-31, -28],
    [-26, -16.5],
    [-15.6, -11],
  ]) {
    const k = F(s0, -3.65);
    reja(
      k,
      [
        [0, 0],
        [s1 - s0, 0],
      ],
      k.y,
      1.05,
      0.17,
      '#d3a435',
      0.045,
      [0.12, 0.8, 1],
    );
    caj(k, 0, s1 - s0, -0.06, 0.06, k.y + 1.05);
  }
}

/** Casa azul de dos pisos: zócalo con rejas, friso de piedra, balcón oscuro, techo a dos aguas con cercha blanca y portón rojo. */
function casaAzulDeReja() {
  const q = F(-10.2, 3.6);
  const y = base(q, -6.5, 6.7, -7, 5);
  const AZ = '#45577a';
  const A2 = '#394a69';
  const NE = '#15181d';
  q.caja(13.2, 4.6, 12, 0, y - 1, -1, AZ);
  q.caja(13.3, 0.95, 0.16, 0, y + 2.75, 5.02, '#8b9099');
  for (let i = 0; i < 40; i++) {
    q.caja(
      0.6,
      0.28,
      0.06,
      -6.3 + (i % 20) * 0.66 + (i > 19) * 0.3,
      y + 2.85 + (i > 19) * 0.42,
      5.12,
      ['#a3a7ae', '#767b85', '#9298a1'][i % 3],
    );
  }

  q.caja(13.4, 0.1, 0.4, 0, y + 2.68, 5.1, '#e6e8ea');
  for (const [u, a] of [
    [-4.9, 1.6],
    [2.6, 2.7],
    [5.4, 1.3],
  ]) {
    q.caja(a, 1.5, 0.08, u, y + 0.9, 5.03, '#c9b98f');
    for (let i = 0; i <= a / 0.19; i++) {
      q.caja(0.04, 1.6, 0.06, u - a / 2 + i * 0.19, y + 0.85, 5.1, NE);
    }
  }

  q.caja(1.7, 2.35, 0.1, -1.7, y, 5.04, '#20242b');
  for (let i = 0; i < 9; i++) {
    q.caja(0.04, 2.35, 0.06, -2.5 + i * 0.2, y, 5.12, NE);
  }

  q.caja(7.2, 3.6, 10, 3, y + 3.6, -2, A2);
  q.caja(6, 2.9, 10, -3.6, y + 3.6, -2, AZ);
  q.add(new THREE.BoxGeometry(6.6, 0.14, 11.4).rotateZ(0.1), '#6f7680', -3.6, y + 6.75, -1.7);
  const t = y + 7.2;
  for (const s of [-1, 1]) {
    q.add(new THREE.BoxGeometry(4.2, 0.12, 11.6).rotateZ(-s * 0.3), '#59616c', 3 + s * 1.95, t + 0.62, -1.7);
  }

  q.dos(7.2, 1.15, 10, 3, t - 0.02, -2, A2);
  for (const s of [-1, 1]) {
    q.add(new THREE.BoxGeometry(4.1, 0.13, 0.13).rotateZ(-s * 0.3), '#e9ecef', 3 + s * 1.95, t + 0.56, 4.05);
  }

  q.caja(7.6, 0.13, 0.13, 3, t - 0.1, 4.05, '#e9ecef');
  for (let i = -2; i <= 2; i++) {
    q.caja(0.1, 1.15 - Math.abs(i) * 0.38, 0.1, 3 + i * 1.3, t, 4.05, '#e9ecef');
  }

  for (const s of [-1, 1]) {
    for (const o of [0.65, 1.95]) {
      q.add(new THREE.BoxGeometry(1.5, 0.09, 0.09).rotateZ(s * 0.5), '#e9ecef', 3 + s * o, t + 0.32, 4.05);
    }
  }

  for (const [u, a] of [
    [1.7, 2.8],
    [5, 1.5],
    [-3.6, 3.4],
  ]) {
    q.caja(a + 0.2, 2.5, 0.08, u, y + 3.75, 3.03, '#e3e6e8');
    q.caja(a, 2.3, 0.08, u, y + 3.85, 3.07, '#8fb0c0');
    q.caja(0.08, 2.3, 0.1, u, y + 3.85, 3.1, '#e3e6e8');
  }

  reja(
    q,
    [
      [-6.5, 4.9],
      [6.6, 4.9],
    ],
    y + 3.7,
    0.95,
    0.5,
    NE,
    0.05,
    [0.12, 0.4, 0.7, 1],
  );
  caj(q, -6.6, 6.7, -7, 5, y + 3.7);
  caj(q, -6.6, 6.6, -7, 3, y + 6.9);
  const p = F(-1.4, -1.1);
  const Y = p.y;
  for (let i = 0; i < 20; i++) {
    p.caja(0.19, 2.4, 0.07, -2 + i * 0.212, Y, 0, i % 3 ? '#7c2f27' : '#8d3a30');
  }

  for (const h of [0.3, 1.3, 2.2]) {
    p.caja(4.3, 0.1, 0.1, 0, Y + h, 0.04, NE);
  }

  for (const u of [-2.1, 0, 2.1]) {
    p.caja(0.12, 3.5, 0.12, u, Y, 0, NE);
  }

  p.caja(4.3, 0.12, 0.12, 0, Y + 3.4, 0, NE);
  p.caja(4.2, 0.1, 6, 0, Y + 3.45, -3.6, '#b7bcc0');
  caj(p, -2.15, 2.15, -0.1, 0.1, Y + 2.5);
  const o = F(-6, -3.2);
  o.cil(0.13, 0.19, 9.5, 0, o.y - 0.2, 0, '#a9a39a', 7);
  o.caja(1.6, 0.1, 0.1, 0, o.y + 8.6, 0, '#5a4632');
  for (const [r] of [
    [0, 1],
    [PI, 1],
  ]) {
    for (const h of [8.7, 7.9, 7.4]) {
      const g = F(-6 + (r ? -12 : 12), -3.2);
      g.add(new THREE.BoxGeometry(24, 0.03, 0.03), '#1c1f22', 0, o.y + h, 0);
    }
  }

  caj(o, -0.18, 0.18, -0.18, 0.18, o.y + 9);
}

/** Torre ocre y café: balcones octogonales a la avenida, costillas de hormigón, muro norte de paños de color y ala baja. */
function torreOcre() {
  const q = F(12, 10.4);
  const y = base(q, -11, 5, -11, 11);
  const n = 11;
  const f = 2.72;
  const y1 = y + 3.3;
  const H = n * f;
  const OC = '#b98b3c';
  const CA = '#5a4034';
  const BL = '#e4e0d8';
  const HO = '#cfcac0';
  const NA = '#a86a4a';
  const GL = ['#39434a', '#4a555c', '#2c343a', '#5d6a70', '#8b989c'];
  const CO = [OC, CA, OC, CA, BL, OC, BL, OC, OC, BL, OC];
  for (const u of [-4.4, 0, 4.4]) {
    for (const w of [9.4, 3, -4, -10.4]) {
      q.caja(0.6, 4.4, 0.6, u, y - 1, w, HO);
    }
  }

  q.caja(9, 4.4, 12, 0, y - 1, -4.5, '#6b655c');
  q.caja(10, H + 1, 17, 0, y1, -2.5, HO);
  for (let h = 0; h < n; h++) {
    const Y = y1 + h * f;
    const g = h < 3 ? 0.5 : 0;

    const o = [
      [-1.9 - g, 5.5],
      [5 + 0.15, 5.5],
      [5.15, 9.6 + g],
      [3.9, 11 + g],
      [-0.8 - g, 11 + g],
      [-1.9 - g, 9.6 + g],
    ];

    prisma(q, o, Y - 0.12, 1.02, CO[h]);
    perim(
      o.slice(1),
      9,
      (u, w, l, r) => {
        for (const e of [1.05, 1.22]) {
          q.caja(l, 0.05, 0.05, u, Y + e, w, OC, r);
        }
      },
      1,
    );
    vidrio(
      q,
      mete(o, h % 4 === 2 ? 0.8 : 0.25),
      Y + 0.88,
      1.72,
      1.25,
      h % 4 === 3 ? ['#93a3a8', '#a9b6b9'] : GL,
      h % 4 === 3 ? BL : '#22272a',
      h * 13,
    );
    q.caja(1.6, 1.8, 0.1, -3.2, Y + 0.5, 6.04, GL[h % 5]);
    q.caja(1.7, 0.5, 0.12, -3.2, Y, 6.05, h % 2 ? OC : BL);
  }

  for (const [u, w, a, d] of [
    [-2.35, 8, 0.75, 5.4],
    [-4.75, 6.6, 0.75, 3],
  ]) {
    q.caja(a, H + 4.6, d, u, y - 0.4, w, '#d6d2c9');
  }

  {
    const m = lado(q, 0, 0, -PI / 2);
    const K = [CA, OC, NA, BL, '#8c8378', CA, OC, NA];
    for (let i = 0; i < 4; i++) {
      let t = y1;
      for (let j = 0; t < y1 + H - i * 0; j++) {
        const h = Math.min(y1 + H + 1 - t, f * (1.6 + azar(i * 7 + j) * 2.4));
        m.caja(3.6, h, 0.12, -9.2 + i * 3.65, t, 5.05, K[(i * 3 + j * 2) % 8]);
        t += h + 0.01;
      }
    }

    for (let h = 4; h < n; h++) {
      m.caja(1.6, 1.5, 0.1, 4.4, y1 + h * f + 0.8, 5.08, GL[h % 5]);
    }
  }

  {
    const m = lado(q, 0, 0, PI / 2);
    for (let h = 0; h < n; h++) {
      for (const u of [-3, 1, 5.5, 9]) {
        m.caja(1.7, 1.3, 0.1, u, y1 + h * f + 0.9, 5.05, GL[(h + u + 9) % 5 | 0]);
        m.caja(1.9, 0.1, 0.2, u, y1 + h * f + 0.8, 5.08, BL);
      }
    }
  }

  const sh = new THREE.Shape(
    [
      [-11.6, 0], [-11.6, 1.6], [-10.4, 3.6], [11, 0.6], [11, 0],
    ].map(u => new THREE.Vector2(...u)),
  );

  q.add(
    new THREE.ExtrudeGeometry(sh, { depth: 8.4, bevelEnabled: false }).translate(0, 0, -3).rotateY(PI / 2),
    '#64483a',
    0,
    y1 + H,
    0,
  );
  q.cil(0.03, 0.05, 5, 2, y1 + H + 2, 4, '#d8d4cb', 5);

  // ala baja del norte: cuatro pisos, muro ocre y balcones
  q.caja(6, 11.6, 11, -8, y1, -1.5, OC);
  for (const u of [-10.6, -5.6]) {
    q.caja(0.5, 4.4, 0.5, u, y - 1, 3.6, HO);
  }

  q.caja(5.6, 4.4, 8, -8, y - 1, -2.8, '#6b655c');
  q.add(new THREE.BoxGeometry(6.2, 0.3, 11.4), CA, -8, y1 + 11.7, -1.5);
  for (let h = 0; h < 4; h++) {
    const Y = y1 + h * 2.8;
    q.caja(5.9, 0.95, 1.6, -8, Y - 0.1, 4.6, h % 2 ? CA : OC);
    for (const e of [0.98, 1.14]) {
      q.caja(5.9, 0.05, 0.05, -8, Y + e, 5.35, OC);
    }

    for (let i = 0; i < 4; i++) {
      q.caja(1.4, 1.75, 0.08, -10.2 + i * 1.46, Y + 0.85, 5.1, GL[(h + i * 2) % 5]);
      q.caja(0.08, 1.75, 0.12, -10.94 + i * 1.46, Y + 0.85, 5.12, '#22272a');
    }
  }

  for (const [a, b] of [
    [-11, -5.3],
    [-1.8, 5],
  ]) {
    for (let i = 0; i < 7; i++) {
      q.caja(b - a, 0.17, 0.06, (a + b) / 2, y + 0.15 + i * 0.28, 9.6, i % 2 ? '#c99a35' : '#b98a2c');
    }

    for (let i = 0; i <= 4; i++) {
      q.caja(0.1, 2.1, 0.12, a + ((b - a) * i) / 4, y, 9.6, '#a87c28');
    }

    caj(q, a, b, 9.5, 9.7, y + 2.1);
  }

  caj(q, -5.1, 5.2, -11, 11, y1 + H + 1);
  caj(q, -11, -5, -7, 5.4, y1 + 11.8);
}

/** Muro rosado al pie de la torre rosada, con buganvilia. */
function muroRosado() {
  const q = F(43, 12);
  const y = q.y;
  q.caja(13, 4, 0.3, 0, y - 0.9, 0, '#d9a5ab');
  q.caja(13.1, 0.14, 0.42, 0, y + 3.1, 0, '#c78f96');
  for (let i = 0; i < 14; i++) {
    mata(
      q,
      2.5 + azar(i) * 4,
      y + 2.3 + azar(i + 0.4) * 1,
      0.2 + azar(i + 0.7) * 0.2,
      ['#4a6b34', '#b8478c', '#5d8240'][i % 3],
      0.4,
    );
  }

  caj(q, -6.5, 6.5, -0.15, 0.15, y + 3.1);
  const m = lado(q, 6.4, -6, PI / 2);
  m.caja(12, 4, 0.3, 0, y - 0.9, 0, '#d9a5ab');
  caj(m, -6, 6, -0.15, 0.15, y + 3.1);
}

function autosDeLaCuadra(escena) {
  // autos estacionados bajo los pilotes y en la esquina
  const mc = new THREE.MeshLambertMaterial({ vertexColors: true });
  [
    [19.8, 3, 0], [23.6, 3.2, 0], [31.2, 3, 0], [37.5, 2.2, 1.35],
  ].forEach(([s, d, r], i) => {
    const [x, z] = S(s, d);
    const k = elegir(azar(i * 17 + 5));
    const I = new THREE.Mesh(detenido(k, color(k, azar(i * 5 + 2))), mc);
    I.position.set(x, altura(x, z) + 0.06, z);
    I.rotation.y = R + r;
    I.castShadow = true;
    I.name = 'lejos';
    escena.add(I);
    autoSuelto(I, k, color(k, azar(i * 5 + 2)));
    marco(P(x, z), x, z, R + r);
    caj({ x, z, r: R + r }, -0.85, 0.85, -2, 2, altura(x, z) + 1.4);
  });
}

/** Cuadra de Arturo Prat frente a la playa: casa azul, torre café y ocre, edificio blanco de ventanales y muro rosado. */
export function cuadraFrenteALaPlaya(escena) {
  edificioBlancoVidriado();
  torreDeLadrillo();
  muroLadrillo();
  casaAzulDeReja();
  torreOcre();
  muroRosado();
  autosDeLaCuadra(escena);
}
