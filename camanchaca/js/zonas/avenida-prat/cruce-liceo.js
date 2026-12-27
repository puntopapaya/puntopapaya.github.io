// Cruce del Liceo.
import { enZ, W } from '../../ciudad/ajuste-avenida.js';
import { cebraCerca } from '../../ciudad/calles.js';
import { altura } from '../../ciudad/relieve.js';
import { azar, THREE } from '../../nucleo/motor3d.js';
import { PI } from '../../nucleo/utilidades.js';
import { marco } from '../baquedano/marco.js';
import { VERDE } from '../plaza-prat/jardines.js';
import { AZV, base, caj, en, lad, mata, P, pinta, puerta, Q, rot, tramo, V } from './base.js';
import { farolCuatro } from './faroles.js';

/** Casa azul de dos pisos con mansarda de tejuelas. */
function casaAzulMansarda(S, R) {
  const AZ = '#7283b5';
  const MD = '#332a26';
  const TJ = ['#6b635c', '#7a7068', '#5f5852'];
  const q = Q(...S(3, 17), R);
  const y = base(q, -8, 8, -6, 6) + 0.05;
  q.caja(15, 6.4, 11, 0, y - 0.8, -0.4, AZ);
  caj(q, -7.5, 7.5, -5.9, 5.1, y + 8.4);
  q.caja(16.4, 0.3, 12.6, 0, y + 2.9, 0, MD);
  q.caja(16.4, 0.3, 12.6, 0, y + 5.5, 0, MD);
  for (let i = 0; i < 7; i++) {
    for (const w of [-6.1, 6.1]) {
      q.caja(0.24, 6, 0.24, -8 + (i * 16) / 6, y - 0.3, w, MD);
    }
  }

  for (let i = 1; i < 5; i++) {
    for (const u of [-8, 8]) {
      q.caja(0.24, 6, 0.24, u, y - 0.3, -6.1 + (i * 12.2) / 5, MD);
    }
  }

  const frente = (m, n, a, w) => {
    for (let i = 0; i < n; i++) {
      const u = (i - (n - 1) / 2) * a;
      m.caja(a * 0.74, 1.8, 0.1, u, y + 3.45, w, V);
      for (const s of [-1, 1]) {
        m.caja(a * 0.2, 1.7, 0.06, u + s * a * 0.23, y + 3.5, w + 0.07, i % 3 ? '#b9552f' : '#e6d9b8');
      }

      m.caja(a * 0.8, 0.12, 0.16, u, y + 3.35, w + 0.04, MD);
      if (i % 2) {
        m.caja(a * 0.6, 1.4, 0.1, u, y + 1, w, V);
      }
    }
  };

  frente(q, 6, 2.5, 5.14);
  frente(lad(q, PI / 2), 4, 2.6, 7.54);
  frente(lad(q, -PI / 2), 4, 2.6, 7.54);
  puerta(q, -1.2, y, '#2b2320', 5.12, 1.2);
  for (let i = 0; i < 6; i++) {
    q.add(
      new THREE.CylinderGeometry((1.06 - (i + 1) * 0.032) * 0.7071, (1.09 - i * 0.032) * 0.7071, 0.46, 4, 1)
        .rotateY(PI / 4)
        .scale(17.4, 1, 13.4)
        .toNonIndexed(),
      TJ[i % 3],
      0,
      y + 6 + i * 0.42,
      0,
    );
  }

  q.caja(15.4, 0.3, 11.6, 0, y + 8.3, 0, '#57504a');
  for (let i = 0; i < 5; i++) {
    const u = -6.4 + i * 3.2;
    q.add(
      new THREE.CylinderGeometry(1.15, 1.15, 0.5, 12, 1, false, PI / 2, PI).rotateX(-PI / 2),
      TJ[2],
      u,
      y + 5.75,
      7.1,
    );
    q.add(
      new THREE.CylinderGeometry(0.62, 0.62, 0.54, 12, 1, false, PI / 2, PI).rotateX(-PI / 2),
      '#e4dcc6',
      u,
      y + 5.75,
      7.12,
    );
  }

  for (const [a, b] of [
    [S(-5, 9.3), S(11.8, 9.3)],
    [S(11.8, 9.3), S(11.8, 23)],
  ]) {
    tramo(
      a,
      b,
      2.4,
      (m, l) => {
        m.caja(l + 0.03, 1.1, 0.22, 0, m.y - 0.3, 0, AZ);
        for (let k = 0; k < 12; k++) {
          m.caja(0.06, 1.5, 0.06, -l / 2 + ((k + 0.5) * l) / 12, m.y + 0.75, 0, '#17191b');
        }

        for (const h of [0.9, 2.15]) {
          m.caja(l, 0.07, 0.07, 0, m.y + h, 0, '#17191b');
        }
      },
      2.2,
    );
  }
}

/** Muro con pintura abstracta, paño azul marino y galpones por Eleuterio Ramírez. */
function muroPintado(S) {
  tramo(
    S(-14.6, 9.6),
    S(-5, 9.6),
    2.4,
    (m, l, i) => {
      m.caja(l + 0.04, 3, 0.25, 0, m.y - 0.3, 0, '#c4a596');
      m.caja(l + 0.04, 0.16, 0.34, 0, m.y + 2.7, 0, '#8d8378');
      m.caja(l + 0.04, 1.5, 0.2, 0, m.y + 2.8, -0.6, '#4a5785');
      for (let k = 0; k < 11; k++) {
        const g = 0.24 + azar(k * 3 + i) * 0.36;
        m.add(
          new THREE.CylinderGeometry(g, g, 0.05, 11).rotateX(PI / 2).scale(1.35, 1, 1),
          ['#f4f0ea', '#f4f0ea', '#d9604a', '#e8a0a8', '#4d5f9e', '#e9b34a'][Math.floor(azar(k + i * 5) * 6)],
          (azar(k + i * 2.3) - 0.5) * (l - 0.9),
          m.y + 0.6 + azar(k * 1.7 + i) * 1.5,
          0.13 + k * 0.006,
        );
      }
    },
    3.4,
  );
  const GA = ['#4a4644', '#8b857b', '#3a4152', '#b9b0a0', '#55504b', '#77706a'];
  tramo(
    S(-14.6, 9.6),
    [293.4, 1177],
    5.6,
    (m, l, i) => {
      const h = 3 + azar(i * 3.1) * 1.3;
      m.caja(l + 0.03, h + 0.4, 0.3, 0, m.y - 0.4, 0, GA[i % 6]);
      m.caja(l + 0.1, 0.16, 0.5, 0, m.y + h, 0, '#2e2a28');
      if (i % 2) {
        m.caja(2.6, 2.4, 0.08, 0, m.y, -0.18, '#6b665f');
        m.caja(2.6, 2.4, 0.08, 0, m.y, 0.18, '#6b665f');
      }

      m.caja(l, 0.14, 4, 0, m.y + h - 0.2, i % 2 ? 2 : -2, '#7b756c');
    },
    3.4,
  );
}

/** Antena de telecomunicaciones roja y blanca. */
function antena() {
  const [x, z] = [299.4, 1204];
  const q = Q(x, z, 0.4);
  const y = q.y;
  const H = 29;
  const n = 14;
  const an = h => 0.85 - (0.5 * h) / H;
  for (let i = 0; i < n; i++) {
    const h = (i * H) / n;
    const a = an(h);
    const b = an(h + H / n);
    const k = Math.floor(i / 2) % 2 ? '#f3f1ec' : '#cf3a26';
    for (let j = 0; j < 3; j++) {
      const t = (j * PI * 2) / 3;
      const t2 = t + (PI * 2) / 3;
      const p0 = [Math.cos(t) * a, Math.sin(t) * a];
      const p1 = [Math.cos(t2) * a, Math.sin(t2) * a];
      q.cil(
        0.075,
        0.075,
        H / n + 0.02,
        (Math.cos(t) * (a + b)) / 2,
        y + h,
        (Math.sin(t) * (a + b)) / 2,
        k,
        6,
      );
      const dx = p1[0] - p0[0];
      const dz = p1[1] - p0[1];
      const l = Math.hypot(dx, dz);
      const r = Math.atan2(-dz, dx);
      q.add(
        new THREE.BoxGeometry(l, 0.05, 0.05).rotateY(r),
        k,
        (p0[0] + p1[0]) / 2,
        y + h,
        (p0[1] + p1[1]) / 2,
      );
      q.add(
        new THREE.BoxGeometry(Math.hypot(l, H / n), 0.045, 0.045)
          .rotateZ((i % 2 ? 1 : -1) * Math.atan2(H / n, l))
          .rotateY(r),
        k,
        (p0[0] + p1[0]) / 2,
        y + h + H / n / 2,
        (p0[1] + p1[1]) / 2,
      );
    }
  }

  for (const h of [H - 1.5, H - 6]) {
    q.cil(1.3, 1.3, 0.08, 0, y + h - 0.6, 0, '#c9c9c4', 12);
    for (let j = 0; j < 6; j++) {
      const t = (j * PI) / 3;
      q.caja(0.26, 1.9, 0.16, Math.cos(t) * 1.35, y + h - 0.4, Math.sin(t) * 1.35, '#eceae4', -t + PI / 2);
    }
  }

  q.cil(0.03, 0.05, 3, 0, y + H, 0, '#cf3a26', 5);
  q.caja(1.9, 0.8, 1.9, 0, y - 0.5, 0, '#9a958b');
  caj(q, -0.9, 0.9, -0.9, 0.9, y + H);
}

/** Edificio de balcones: frente gris beige, costado café con ventanas redondas, banderas. */
function edificioDeBalcones() {
  const q = Q(267, 1146, -0.25);
  const y = base(q, -10.5, 10.5, -8.5, 8.5);
  const f = 2.72;
  const n = 12;
  const y1 = y + 3.8;
  const H = n * f;
  const FR = '#c3bbae';
  const CO = '#96877b';
  const m = lad(q, PI / 2);
  const t = lad(q, -PI / 2);
  q.caja(21, H + 5, 17, 0, y - 1, 0, FR);
  m.caja(17.1, H + 1.1, 0.14, 0, y1, 10.5, CO);
  q.caja(21.3, 0.9, 17.3, 0, y1 + H, 0, '#b3aa9d');
  q.caja(6, 2.6, 6, 2, y1 + H + 0.8, -2, '#a69c90');
  caj(q, -10.5, 10.5, -8.5, 8.5, y1 + H + 0.9);
  for (let i = 0; i < n; i++) {
    const h = y1 + i * f;
    for (const [u, a, w] of [
      [-7.1, 6.6, 2.1],
      [-0.6, 5.6, 1.5],
      [8.3, 3.8, 1.1],
    ]) {
      q.caja(a - 0.5, 2.05, 0.1, u, h + 0.1, 8.54, AZV[(i * 3 + Math.round(u + 9)) % 6]);
      q.caja(0.09, 2.05, 0.14, u, h + 0.1, 8.56, '#e4dfd4');
      q.caja(a, 0.26, w, u, h - 0.16, 8.5 + w / 2, '#d2cabd');
      q.caja(a, 0.95, 0.06, u, h + 0.1, 8.5 + w - 0.05, i % 3 ? '#8fa3a8' : '#a5b3b5');
      q.caja(a, 0.07, 0.1, u, h + 1.05, 8.5 + w - 0.05, '#e9e5dc');
      q.caja(0.2, f, w - 0.1, u - a / 2 + 0.1, h, 8.5 + w / 2, FR);
      q.caja(0.2, f, w - 0.1, u + a / 2 - 0.1, h, 8.5 + w / 2, FR);
    }

    q.caja(2, 1.25, 0.1, 4.3, h + 0.8, 8.55, '#2e3438');
    q.caja(2.4, 0.12, 0.2, 4.3, h + 0.68, 8.55, '#e4dfd4');
    for (const u of [-5, 1.5, 5.6]) {
      m.add(new THREE.CylinderGeometry(0.42, 0.42, 0.12, 12).rotateX(PI / 2), '#2b3034', u, h + 1.4, 10.6);
      m.add(new THREE.TorusGeometry(0.44, 0.07, 5, 12), '#c9c0b4', u, h + 1.4, 10.64);
    }

    for (const u of [-5.5, 0, 5.5]) {
      t.caja(4, 2, 0.1, u, h + 0.1, 10.55, AZV[(i + Math.round(u + 6)) % 6]);
      t.caja(4.6, 0.24, 1.1, u, h - 0.15, 11, '#d2cabd');
      t.caja(4.6, 0.95, 0.06, u, h + 0.1, 11.5, '#8fa3a8');
    }
  }

  for (const [u, w, k] of [
    [-10, 8, '#e2622a'], [-6, 8.2, '#3b63b8'], [6, 8, '#3b63b8'], [8, 8.2, '#e9b34a'], [10, 7, '#e2622a'],
  ]) {
    q.cil(0.05, 0.05, 3.4, u, y1 + H + 0.8, w, '#e9e7e1', 5);
    q.caja(1.3, 0.8, 0.04, u + 0.68, y1 + H + 3.2, w, k);
  }

  q.caja(20, 4.2, 11, 0, y - 0.8, 13.6, '#d8d4ca');
  caj(q, -10, 10, 8.5, 19.1, y + 3.4);
  for (let i = 0; i < 6; i++) {
    t.caja(1.7, 2.3, 0.1, 10 + i * 1.6, y + 0.3, 10.04, V);
  }

  const e = Q(270.7, 1173, 0.63);
  const yb = base(e, -6.8, 6.8, -9, 9);
  e.caja(13.6, 4.4, 18, 0, yb - 0.8, 0, '#e4e1d9');
  caj(e, -6.8, 6.8, -9, 9, yb + 3.6);
  for (const [g, a, w, c] of [
    [e, 6, 9, 2.2],
    [lad(e, -PI / 2), 8, 6.8, 2.2],
    [lad(e, PI / 2), 8, 6.8, 2.2],
  ]) {
    for (let i = 0; i < c * 2 + 1; i++) {
      g.caja(
        (a * 2) / 5 - 0.14,
        2.5,
        0.1,
        -a + ((i + 0.5) * a * 2) / (Math.floor(c * 2) + 1),
        yb + 0.2,
        w + 0.04,
        AZV[i % 6],
      );
    }

    g.caja(a * 2 + 1, 0.28, 1.4, 0, yb + 2.9, w + 0.6, '#8d8a84');
  }

  e.caja(10.4, 5.6, 0.5, 0.6, yb + 4.4, 7.8, '#14171b');
  e.caja(10.8, 0.2, 0.6, 0.6, yb + 4.25, 7.8, '#3a3e42');
  for (const u of [-4, 5]) {
    e.caja(0.2, 5, 0.2, u, yb + 3.4, 7.2, '#55595c');
  }

  e.caja(1.6, 0.5, 0.04, 1, yb + 7, 8.07, '#7d868c');
}

/** Edificio blanco escalonado, esquina de Vivar con Libertad. */
function edificioEscalonado() {
  const q = Q(350.5, 1213, 0);
  const y = base(q, -9.5, 9.5, -10.5, 10.5);
  const BL = '#efede6';
  const f = 3;

  const vol = (a, b, c, d, i, n, k = BL) => {
    const w = b - a;
    const l = d - c;
    q.caja(w, n * f, l, (a + b) / 2, y + i * f, (c + d) / 2, k);
    caj(q, a, b, c, d, y + (i + n) * f);
  };

  q.caja(19, 1.5, 21, 0, y - 1, 0, '#d9d5ca');
  vol(-9.5, 9.5, -10.5, 10.5, 0, 4);
  vol(-6.5, 9.5, -9, 9, 4, 1);
  vol(-6.5, 1.5, -6, 7.4, 5, 1);
  vol(-5, -1, -3, 3, 6, 0.7);
  const S1 = lad(q, 0);
  const O = lad(q, -PI / 2);
  for (let i = 0; i < 5; i++) {
    const h = y + i * f + 0.9;
    const z0 = i > 3 ? 9 : 10.5;
    for (let k = 0; k < 6; k++) {
      const u = -7.7 + k * 3.1;
      if (i > 3 && u < -6) {
        continue;
      }

      S1.caja(2.1, 1.6, 0.08, u, h - 0.05, z0 + 0.03, '#d5d1c6');
      for (const s of [-1, 1]) {
        S1.caja(0.9, 1.45, 0.08, u + s * 0.5, h, z0 + 0.07, V);
      }

      S1.caja(2.4, 0.1, 0.25, u, h - 0.14, z0 + 0.1, BL);
    }

    S1.caja(i > 3 ? 16 : 19.2, 0.16, 0.2, i > 3 ? 1.5 : 0, y + (i + 1) * f - 0.1, z0 + 0.05, '#c9c5ba');
    const w0 = i > 3 ? 6.5 : 9.5;
    O.caja(i > 3 ? 14 : 8, 1.5, 0.1, i > 3 ? 0 : -5, h, w0 + 0.05, V);
    if (i && i < 4) {
      O.caja(9, 0.25, 1.4, 5, y + i * f, w0 + 0.7, BL);
      O.caja(9, 0.9, 0.12, 5, y + i * f + 0.2, w0 + 1.35, BL);
      O.caja(7.6, 2.2, 0.1, 5, y + i * f + 0.25, w0 + 0.05, '#3a464d');
    }
  }

  for (const a of [-1, 1]) {
    q.add(new THREE.BoxGeometry(5, 0.3, 7.4).rotateZ(a * 0.5), BL, -2.5 + a * 2.1, y + 6 * f + 0.8, 0.6);
  }

  q.caja(6, 2.5, 0.1, 4, y + 5.2 * f, 7.1, '#3a464d');
  puerta(q, -6, y, '#33454f', 10.56, 1.6);
  const b = Q(392.5, 1217.5, 0);
  const yb = base(b, -5, 4, -9, 8);
  b.caja(9, 11, 17, -0.5, yb - 0.6, -0.5, '#cfd6da');
  caj(b, -5, 4, -9, 8, yb + 10.4);
  for (let i = 0; i < 12; i++) {
    b.caja(0.2, 9, 0.5, -4.6 + i * 0.75, yb + 1.2, 8.2, i % 2 ? '#2f5f9a' : '#4a80b8');
  }

  for (let i = 0; i < 20; i++) {
    lad(b, -PI / 2).caja(0.2, 9, 0.4, -7.6 + i * 0.8, yb + 1.2, 5.2, i % 2 ? '#2f5f9a' : '#4a80b8');
  }
}

/** Panel publicitario de dos caras, palmas y autos en la explanada. */
function panelPublicitario(autoFijo, S, R) {
  const q = Q(...S(23, 12.4), R);
  const y = q.y;
  q.cil(0.3, 0.34, 3.2, 0, y - 0.3, 0, '#2b2e31', 10);
  caj(q, -0.35, 0.35, -0.35, 0.35, y + 9);
  for (const s of [-1, 1]) {
    const m = (() => {
      const [x, z] = en(q, s * 1.9, 0);
      const r = q.r + s * 0.5;
      return Object.assign(marco(P(q.x, q.z), x, z, r), { x, z, r, y: q.y });
    })();

    m.caja(4.2, 7, 0.3, 0, y + 2.8, 0, '#e4542c');
    m.caja(4.2, 2, 0.32, 0, y + 2.8, 0, '#f08a34');
    m.caja(4.3, 0.7, 0.34, 0, y + 2.7, 0, '#1d2126');
    m.add(new THREE.CylinderGeometry(0.42, 0.5, 2.5, 12), '#f28c1e', 0, y + 5, 0.3);
    m.add(new THREE.CylinderGeometry(0.14, 0.36, 0.8, 10), '#f28c1e', 0, y + 6.65, 0.3);
    m.cil(0.17, 0.17, 0.2, 0, y + 7.05, 0.3, '#2f6fc0', 10);
    m.cil(0.52, 0.52, 0.8, 0, y + 4.6, 0.3, '#24489a', 12);
    rot(m, 0, 0.2, y + 8.05, {
      w: 3.2,
      h: 1.1,
      caja: 0.04,
      t: 'FANTA',
      f: '#e4542c',
      c: '#ffffff',
      k: 's',
    });
  }

  for (const [s, d, k] of [
    [15.5, 11.5, 0.8],
    [29, 11.4, 1.05],
    [19, 24, 1],
  ]) {
    VERDE.push([...S(s, d), 'palma', k]);
  }

  [
    [14.5, 21, 0],
    [17.4, 21, 0],
    [20.3, 20.6, 0],
    [23.2, 20, 0],
    [26, 15.6, PI / 2],
  ].forEach(([s, d, r], i) => autoFijo(...S(s, d), R + r + PI, 210 + i));
  for (const [s] of [
    [15.5, 2.4],
    [29, 2.8],
  ]) {
    mata(P(...S(s, 11.5)), S(s, 11.5)[0], altura(...S(s, 11.5)) + 0.2, S(s, 11.5)[1], '#6b8a48', 0.5);
  }
}

/** Faroles de madera de cuatro focos en el prado y semáforos. */
function farolesYSemaforos(S, R) {
  const J = (z, o) => {
    const a = enZ(W, z - 4);
    const b = enZ(W, z + 4);
    const l = Math.hypot(b - a, 8);
    return [enZ(W, z) - (8 / l) * o, z + ((b - a) / l) * o, Math.atan2(b - a, 8)];
  };

  for (const z of [1166, 1187, 1206, 1242, 1262, 1284, 1306]) {
    const [x, w, a] = J(z, 5.3);
    if (cebraCerca(x, w, 6, 1.5)) {
      continue;
    }

    const q = Q(x, w, a);
    farolCuatro(q);
    caj(q, -0.3, 0.3, -0.3, 0.3, q.y + 5);
  }

  const sem = (x, z, r) => {
    const q = Q(x, z, r);
    const y = q.y;
    const G_ = '#8f9698';
    q.cil(0.08, 0.11, 5.4, 0, y - 0.1, 0, G_, 8);
    q.add(new THREE.CylinderGeometry(0.06, 0.06, 3.6, 7).rotateZ(PI / 2 - 0.12), G_, 1.7, y + 5.45, 0);
    for (const [u, h] of [
      [3.4, 4.6],
      [0, 2.6],
    ]) {
      q.caja(0.36, 1.05, 0.3, u, y + h, 0.05, '#1c1f21');
      ['#d8372a', '#e9a92a', '#39a852'].forEach((k, i) =>
        q.add(
          new THREE.CylinderGeometry(0.11, 0.11, 0.06, 10).rotateX(PI / 2),
          i === 2 ? k : i ? '#5a4a22' : '#5a2420',
          u,
          y + h + 0.85 - i * 0.32,
          0.22,
        ),
      );
    }

    caj(q, -0.12, 0.12, -0.12, 0.12, y + 5);
  };

  {
    const [x, z, a] = J(1212, 4.6);
    sem(x, z, a + PI);
  }

  sem(...S(-15.6, 7), R + PI / 2 + PI / 2);
}

/** Cruce del Liceo: edificio de balcones, casa azul, antena, muro pintado y edificio blanco escalonado. */
export function cruceDelLiceo(autoFijo) {
  const S = (s, d) => [290 + 0.633 * s + 0.774 * d, 1230 + 0.774 * s - 0.633 * d];
  const R = Math.atan2(-0.774, 0.633);
  pinta(
    [
      S(-14, 9.4),
      S(33, 9.2),
      [325.6, 1240],
      [326.8, 1232],
      [327.6, 1205],
      [300, 1205],
      [293, 1178],
      [289.6, 1205],
    ],
    '#8f8a80',
  );
  for (let i = 0; i < 30; i++) {
    pinta(
      [S(12 + azar(i) * 18, 11 + azar(i + 0.4) * 9), S(13 + azar(i) * 18, 12 + azar(i + 0.7) * 9)],
      i % 2 ? 'rgba(80,76,70,.25)' : 'rgba(190,180,160,.25)',
      1.2,
    );
  }

  casaAzulMansarda(S, R);
  muroPintado(S);
  antena();
  edificioDeBalcones();
  edificioEscalonado();
  panelPublicitario(autoFijo, S, R);
  farolesYSemaforos(S, R);
}
