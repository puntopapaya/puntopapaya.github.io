// Tramo norte: tenis, restaurante, obra y universidad.
import { ciudad } from '../../ciudad/datos.js';
import { porDistancia } from '../../ciudad/lejania.js';
import { altura } from '../../ciudad/relieve.js';
import { azar, THREE } from '../../nucleo/motor3d.js';
import { Pieza } from '../../nucleo/pieza.js';
import { solido } from '../../nucleo/solidos.js';
import { mezclar, PI } from '../../nucleo/utilidades.js';
import { marco } from '../baquedano/marco.js';
import { B, G, P, Q, rectP } from './base.js';
import { AREAS, orillaArena, sendaPlaya, puntoEn, ESTAC, punto, OBRA, TENIS } from './trazado.js';

function caja(q, u, w, a, b, h) {
  const c = Math.cos(q.r);
  const n = Math.sin(q.r);
  solido(
    [
      [-a, -b],
      [a, -b],
      [a, b],
      [-a, b],
    ].map(([i, j]) => [q.x + (u + i) * c + (w + j) * n, q.z - (u + i) * n + (w + j) * c]),
    q.y + h,
  );
}

// zócalos de las torres frente a la avenida
function zoc(x, z, w, d, r, h, c, v) {
  const y = altura(x, z);
  const q = marco(P(x, z), x, z, r);
  q.caja(w, h + 1.5, d, 0, y - 1.5, 0, c);
  q.caja(w + 0.8, 0.4, d + 0.8, 0, y + h, 0, B);
  for (let i = 0; i < Math.floor(w / 4); i++) {
    for (const e of [-1, 1]) {
      q.caja(3.1, h * 0.5, 0.1, -w / 2 + 2.4 + i * 4, y + h * 0.25, e * (d / 2 + 0.04), v);
    }
  }

  solido(rectP(x, z, w, d, r), y + h);
}

/** Estacionamiento con casas rodantes. */
export function casasRodantes() {
  for (let s = 694, i = 0; s < 764; s += 3.4, i++) {
    const [, , nx, nz] = puntoEn(s);
    const a = Math.atan2(nx, nz);
    if (azar(i * 3.3) < 0.8) {
      ESTAC.push([...punto(s, 18), a]);
    }

    if (i % 2 === 0 && azar(i) < 0.85) {
      const q = Q(s, 27.6);
      q.caja(2.1, 2.1, 5.4, 0, q.y + 0.5, 0, i % 4 ? '#f1f0eb' : '#e3e2db');
      q.caja(2.1, 0.75, 1.6, 0, q.y + 2.3, -2.2, '#f6f5f1');
      q.caja(1.8, 0.8, 0.06, 0, q.y + 1.5, -2.72, '#33424a');
      q.caja(2.14, 0.22, 5.42, 0, q.y + 1.1, 0, ['#b8683a', '#4a7fa8', '#7a8f4a'][i % 3]);
      for (const u of [-1.07, 1.07]) {
        q.caja(0.05, 0.7, 1.4, u, q.y + 1.55, 0.8, '#33424a');
        for (const w of [-1.8, 1.7]) {
          q.add(
            new THREE.CylinderGeometry(0.36, 0.36, 0.24, 12).rotateZ(PI / 2),
            '#17181a',
            u * 0.94,
            q.y + 0.36,
            w,
          );
        }
      }
    }
  }
}

/** Restaurante azul. */
export function restauranteAzul() {
  const q = Q(784, 28);
  const y = q.y;
  q.caja(20, 4, 10, 0, y - 0.3, 0, '#2f63ad');
  for (const e of [-1, 1]) {
    q.add(new THREE.BoxGeometry(21.4, 0.22, 6.4).rotateX(e * 0.36), '#a4583c', 0, y + 4.6, e * 2.9);
    for (let i = 0; i < 26; i++) {
      q.add(
        new THREE.BoxGeometry(0.12, 0.1, 6.4).rotateX(e * 0.36),
        '#8d4730',
        -10.4 + i * 0.83,
        y + 4.75,
        e * 2.9,
      );
    }
  }

  q.dos(9.8, 1.9, 0.3, 0, 0, 0, '#2f63ad');
  for (const w of [-5.04, 5.04]) {
    for (let i = 0; i < 9; i++) {
      q.add(
        new THREE.TorusGeometry(1.05, 0.12, 5, 10, PI),
        i % 2 ? '#c96fa0' : '#7fc3dc',
        -8.6 + i * 2.15,
        y + 0.5,
        w,
      );
    }

    for (const u of [-6, -2, 2, 6]) {
      q.caja(2.1, 1.3, 0.1, u, y + 1.9, w * 1.004, '#26343c');
    }
  }

  for (const u of [-10, -5, 0, 5, 10]) {
    for (const w of [8.6]) {
      q.cil(0.12, 0.12, 3.4, u, y - 0.2, w, '#5a4030', 7);
    }
  }

  q.caja(21, 0.16, 4.4, 0, y + 3.3, 7, '#8d6a48');
  for (let i = 0; i < 5; i++) {
    q.cil(0.5, 0.5, 0.06, -8 + i * 4, y + 0.75, 7, '#d8b46a', 12);
    q.cil(0.05, 0.05, 0.75, -8 + i * 4, y, 7, G, 5);
  }

  caja(q, 0, 0, 10, 5, 4.4);
}

/** Multicancha enrejada. */
export function multicancha() {
  const q = Q(842, 31);
  const y = q.y;
  for (const w of [-10.4, 10.4]) {
    q.caja(41, 1.15, 0.12, 0, y, w, '#2450a8');
    for (let i = 0; i < 6; i++) {
      q.caja(3.4, 0.5, 0.14, -17 + i * 6.8, y + 0.35, w, '#dfe6f2');
    }
  }

  for (const u of [-20.4, 20.4]) {
    q.caja(0.12, 1.15, 20.8, u, y, 0, u < 0 ? '#e07a2f' : '#2450a8');
    for (const w of [-1.6, 1.6]) {
      q.cil(0.05, 0.05, 2.1, u * 0.885, y, w, B, 6);
    }

    q.caja(0.08, 0.08, 3.3, u * 0.885, y + 2.05, 0, B);
    for (const w of [-10, -5, 0, 5, 10]) {
      q.cil(0.05, 0.05, 4.6, u, y, w, '#c9cccb', 6);
    }

    q.caja(0.05, 0.05, 20.6, u, y + 4.6, 0, '#c9cccb');
  }

  for (let i = 0; i < 3; i++) {
    q.caja(26, 0.42 * (i + 1), 0.85, 0, y - 0.05, 11.7 + i * 0.85, i % 2 ? '#d8d5cb' : '#e6e3da');
  }

  for (let i = 0; i < 26; i++) {
    q.caja(1, 1.9, 0.16, -12.5 + i, y, 14.5, i % 2 ? '#e8c63a' : '#4f9a45');
  }

  for (const u of [-13, -4.4, 4.4, 13]) {
    q.cil(0.09, 0.09, 4.4, u, y, 14.6, '#e8eae9', 7);
  }

  q.add(new THREE.BoxGeometry(27.4, 0.14, 5.4).rotateX(0.09), '#eceae2', 0, y + 4.3, 12.8);
}

/** Pérgola de costillas rojizas en el extremo norte. */
export function pergolaNorte() {
  const s0 = 1019;
  for (let i = 0; i < 13; i++) {
    const s = s0 + i * 1.25;
    const q = Q(s, sendaPlaya(s));
    q.add(
      new THREE.TorusGeometry(3.75, 0.14, 6, 16, PI).rotateY(PI / 2),
      i % 3 ? '#8a4330' : '#6d2f22',
      0,
      q.y - 0.1,
      0,
    );
    for (let j = 1; j < 9; j++) {
      if (i < 12) {
        const t = PI * (0.2 + j * 0.075);
        q.caja(1.25, 0.07, 0.1, 0.6, q.y - 0.1 + Math.sin(t) * 3.85, Math.cos(t) * 3.85, '#8a5a3c');
      }
    }
  }
}

/** Strelitzias gigantes, el sello del tramo norte. */
export function strelitzias(escena) {
  const mata = (s1, s2) => {
    const p = new Pieza();
    for (let i = 0; i < 5; i++) {
      const a = i * 1.26;
      const x = Math.cos(a) * 0.55;
      const z = Math.sin(a) * 0.55;
      const h = 1.5 + azar(i) * 1.5;
      p.cil(0.13, 0.2, h, x, -0.1, z, '#7a6a4c', 6);
      for (let j = 0; j < 7; j++) {
        const t = (j - 3) * 0.33;

        const g = new THREE.SphereGeometry(1, s1, s2)
          .scale(0.3, 1.15, 0.05)
          .translate(0, 1.5, 0)
          .rotateZ(t)
          .rotateY(a + 0.4);

        p.add(g, ['#3f6a35', '#56803f', '#6d9148'][j % 3], x, h - 0.3, z);
        if (s1 > 4) {
          p.add(
            new THREE.CylinderGeometry(0.03, 0.04, 1, 4)
              .translate(0, 0.5, 0)
              .rotateZ(t)
              .rotateY(a + 0.4),
            '#7d9350',
            x,
            h - 0.3,
            z,
          );
        }
      }
    }

    return p.geo();
  };

  const pos = [];
  for (let i = 0; i < 74; i++) {
    const s = mezclar(498, 684, azar(i * 1.73));
    const d = 24 + azar(i * 2.9 + 0.2) * 11;
    if (d < orillaArena(s) - 4) {
      pos.push([s, d]);
    }
  }

  for (const [s, d] of [
    [300, 26], [308, 33], [346, 28], [354, 40], [948, 21.5], [961, 22], [986, 34],
  ]) {
    pos.push([s, d]);
  }

  const I = new THREE.InstancedMesh(
    mata(6, 5),
    new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }),
    pos.length,
  );

  pos.forEach(([s, d], i) => {
    const [x, z] = punto(s, d);
    const e = 0.8 + azar(i) * 0.55;
    I.setMatrixAt(
      i,
      new THREE.Matrix4()
        .makeRotationY(i * 1.9)
        .scale(new THREE.Vector3(e, e, e))
        .setPosition(x, altura(x, z), z),
    );
  });
  I.castShadow = true;
  escena.add(I);
  porDistancia(I, { simple: mata(4, 3), r1: 50, r2: 500 });
}

/** Club de tenis: rejas, mallas y techo de paja. */
export function clubDeTenis() {
  const p = P(1725, 4120);
  TENIS.forEach((a, i) => {
    const b = TENIS[(i + 1) % TENIS.length];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const r = -Math.atan2(b[1] - a[1], b[0] - a[0]);
    const n = Math.ceil(l / 4);
    for (let j = 0; j < n; j++) {
      const x = mezclar(a[0], b[0], (j + 0.5) / n);
      const z = mezclar(a[1], b[1], (j + 0.5) / n);
      const y = altura(x, z);
      p.caja(l / n, 1.3, 0.16, x, y - 0.2, z, '#7d2f28', r);
      p.caja(l / n, 0.05, 0.05, x, y + 3.2, z, '#3f5f4a', r);
      p.caja(0.07, 3.4, 0.07, mezclar(a[0], b[0], j / n), y - 0.1, mezclar(a[1], b[1], j / n), '#3f5f4a', r);
      for (let k = 1; k < 5; k++) {
        p.caja(l / n, 0.02, 0.02, x, y + 1.1 + k * 0.42, z, '#5d7a66', r);
      }
    }
  });
  for (const [x, z] of AREAS.tenis) {
    const y = altura(x, z);
    p.caja(12.8, 0.95, 0.04, x, y, z, '#e9e7df', 0.294);
    p.caja(12.8, 0.07, 0.07, x, y + 0.95, z, '#fff', 0.294);
  }

  const x = 1736;
  const z = 4186;
  const y = altura(x, z);
  p.caja(9, 3, 5, x, y - 0.2, z, '#8a5a3c', 0.3);
  p.add(new THREE.ConeGeometry(7.4, 2.6, 4).rotateY(PI / 4).scale(1, 1, 0.62), '#6f5a45', x, y + 4, z, 0.3);
}

/** Losas, pilares y mallas de cada piso. */
function pisosDeObra(w, d, n, f, y, q) {
  for (let h = 0; h <= n; h++) {
    const Y = y + 4 + h * f;
    q.caja(w, 0.28, d, 0, Y, 0, '#8d8a85');
    if (h === n) {
      break;
    }

    for (let i = 0; i <= 6; i++) {
      for (let j = 0; j <= 4; j++) {
        if (i % 6 === 0 || j % 4 === 0) {
          q.caja(
            0.55,
            f,
            0.55,
            -w / 2 + 0.4 + (i * (w - 0.8)) / 6,
            Y,
            -d / 2 + 0.4 + (j * (d - 0.8)) / 4,
            '#7c7974',
          );
        }
      }
    }

    if (h < n - 1) {
      for (let i = 0; i < 6; i++) {
        for (const e of [-1, 1]) {
          if (azar(h * 3.1 + i + e) < 0.72) {
            q.caja(
              (w - 4) / 6 - 0.5,
              f - 0.9,
              0.16,
              -w / 2 + 2.9 + (i * (w - 0.8)) / 6,
              Y + 0.25,
              e * (d / 2 - 1.6),
              azar(h + i * 2.7) < 0.6 ? '#8f3b33' : '#a9584a',
            );
          }
        }
      }

      for (let j = 0; j < 4; j++) {
        for (const e of [-1, 1]) {
          if (azar(h * 2.3 + j * 5 + e) < 0.7) {
            q.caja(
              0.16,
              f - 0.9,
              d / 4 - 1.2,
              e * (w / 2 - 1.6),
              Y + 0.25,
              -d / 2 + 3 + (j * (d - 0.8)) / 4,
              '#8f3b33',
            );
          }
        }
      }
    }
  }
}

/** Grúas torre. */
function gruasDeObra(x, z, w, r, y, p, q) {
  for (const [u, v_, H, g] of [
    [w / 2 + 3, -6, 72, 0.5],
    [-w / 2 - 3, 7, 62, 2.6],
  ]) {
    for (const [a, b] of [
      [-0.7, -0.7], [0.7, -0.7], [0.7, 0.7], [-0.7, 0.7],
    ]) {
      q.caja(0.16, H, 0.16, u + a, y, v_ + b, '#c23b2e');
    }

    for (let k = 0; k < H; k += 2.2) {
      for (const e of [-0.7, 0.7]) {
        q.add(
          new THREE.BoxGeometry(2.3, 0.1, 0.1).rotateZ(k % 4.4 < 1 ? 0.9 : -0.9),
          '#c23b2e',
          u,
          y + k + 1.1,
          v_ + e,
        );
        q.caja(0.1, 0.1, 1.4, u + e, y + k, v_, '#c23b2e');
      }
    }

    const t = marco(p, x + u * Math.cos(r) + v_ * Math.sin(r), z - u * Math.sin(r) + v_ * Math.cos(r), g);
    t.caja(1.8, 2, 1.8, 0, y + H, 0, '#e9e6de');
    for (const [a, b] of [
      [-0.6, 0],
      [0.6, 0],
      [0, 1.1],
    ]) {
      t.caja(0.14, 0.14, 46, a, y + H + 1.6 + b, 13, '#c23b2e');
    }

    for (let k = -9; k < 35; k += 1.8) {
      t.add(
        new THREE.BoxGeometry(0.08, 0.08, 2.1).rotateX(k % 3.6 < 1.8 ? 0.6 : -0.6),
        '#c23b2e',
        0,
        y + H + 2.1,
        k,
      );
    }

    t.caja(2.2, 2.2, 3, 0, y + H - 0.2, -8.5, '#8d8a85');
    t.caja(0.05, 16, 0.05, 0, y + H - 14, 24, G);
    t.cil(0.05, 0.05, 6, 0, y + H + 2, 0, '#c23b2e', 5);
  }
}

/** Obra en construcción frente a Santiago Polanco, con sus grúas. */
export function obraSantiagoPolanco() {
  const { x, z, w, d, r, n, f } = OBRA;
  const y = altura(x, z);
  const p = P(x, z);
  const q = marco(p, x, z, r);
  const a = w + 1.6;
  const b = d + 1.6;
  q.caja(a, 4.4, b, 0, y - 1, 0, '#c9ccca');
  for (const e of [-1, 1]) {
    for (let u = -a / 2; u <= a / 2 + 0.01; u += a / 14) {
      q.caja(0.14, 3.9, 0.1, u, y - 0.5, e * (b / 2 + 0.04), '#8d9492');
    }

    for (let v = -b / 2; v <= b / 2 + 0.01; v += b / 11) {
      q.caja(0.1, 3.9, 0.14, e * (a / 2 + 0.04), y - 0.5, v, '#8d9492');
    }

    q.caja(a + 0.2, 0.16, 0.16, 0, y + 3.36, (e * b) / 2, '#6f7674');
    q.caja(0.16, 0.16, b + 0.2, (e * a) / 2, y + 3.36, 0, '#6f7674');
  }

  pisosDeObra(w, d, n, f, y, q);
  q.caja(8, n * f + 3, 7, 0, y + 4, 0, '#85827d');
  solido(rectP(x, z, w + 1.6, d + 1.6, r), y + 4 + n * f);
  gruasDeObra(x, z, w, r, y, p, q);
}

/** Zócalos de las torres. */
export function zocalosTorres() {
  zoc(1531, 3752, 37, 26, -1.1, 6.6, '#3aa38c', '#23584d');
  zoc(1498, 3691, 39, 25, -1.0, 6.6, '#33937f', '#23584d');
  zoc(1437, 3498, 82, 34, -0.99, 9, '#cbbd9f', '#8f8672');
  zoc(1558, 3815, 40, 32, -1.05, 6, '#eceae4', '#3f5058');
}

/** Universidad: marcos de hormigón pintado y torres cilíndricas azules. */
export function universidad() {
  let n = 0;
  for (const e of ciudad.edif) {
    if (e.unap && e.h > 5 && !e.torre) {
      const y = altura(e.x, e.z);
      const c = n++ % 2 ? '#45639f' : '#c25a44';
      e.p.forEach((a, i) => {
        const b = e.p[(i + 1) % e.p.length];
        const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (l < 5) {
          return;
        }

        const r = -Math.atan2(b[1] - a[1], b[0] - a[0]);
        const m = Math.round(l / 5);
        const p = P(e.x, e.z);
        for (let j = 0; j <= m; j++) {
          p.caja(0.5, e.h + 0.4, 0.7, mezclar(a[0], b[0], j / m), y, mezclar(a[1], b[1], j / m), c, r);
        }

        p.caja(l, 0.7, 0.8, (a[0] + b[0]) / 2, y + e.h, (a[1] + b[1]) / 2, c, r);
      });
    }
  }

  for (const [x, z] of [
    [1170, 3212],
    [1164, 3219],
    [1184, 3229],
  ]) {
    const y = altura(x, z);
    P(x, z).cil(3.1, 3.1, 25, x, y - 1, z, '#4a6cae', 20);
    P(x, z).cil(3.3, 3.3, 0.6, x, y + 23.6, z, '#23407e', 20);
    solido(
      Array.from({ length: 8 }, (_, i) => [x + Math.cos((i * PI) / 4) * 3, z + Math.sin((i * PI) / 4) * 3]),
      y + 24,
    );
  }
}
