// Juan Martínez, su plazoleta y la capilla.
import { altura } from '../../ciudad/relieve.js';
import { azar, THREE } from '../../nucleo/motor3d.js';
import { solido } from '../../nucleo/solidos.js';
import { PI } from '../../nucleo/utilidades.js';
import { VERDE } from '../plaza-prat/jardines.js';
import { aspas, B, base, caj, en, G, MAD, MAO, mata, P, pasto, pinta, Q, rot, V, VE, vent } from './base.js';

/** Torres y cuartel, con su pasto. */
export function torresYCuartel() {
  for (const [x, z, n] of [
    [715.6, 1985, 24],
    [715.4, 2043, 24],
  ]) {
    const y = altura(x, z) + 3.4;
    P(x, z).caja(1.5, n * 2.7, 5, x + 0.3, y, z, '#5c4a3e');
    for (let h = 0; h < n; h++) {
      P(x, z).caja(0.1, 1.5, 3.9, x - 0.48, y + h * 2.7 + 0.7, z, '#33393c');
      P(x, z).caja(0.3, 0.18, 5.3, x - 0.5, y + h * 2.7, z, '#d6c8a0');
    }
  }

  for (const q of [
    [[686, 1827], [705, 1827], [705, 1862], [694, 1862], [686, 1828]],
    [[694, 1862], [706, 1862], [706, 1918], [694, 1918]],
    [[685, 1933], [712, 1933], [712, 1962], [685, 1962]],
    [[692, 1974], [711.5, 1974], [711.5, 2018], [692, 2018]],
    [[690, 2030], [711.5, 2030], [711.5, 2067], [690, 2067]],
  ]) {
    pasto(q, q[0][1]);
  }
}

/** Capilla blanca con espadaña y puertas en arco. */
export function capilla() {
  // capilla blanca con espadaña y puertas en arco
  const q = Q(706, 1806, -PI / 2 - 0.12);
  const y = base(q, -4, 4, -12, 0);
  q.caja(8, 5.6, 12, 0, y - 1, -6, '#f6f5f0');
  q.dos(8.8, 2.4, 12.4, 0, y + 4.6, -6, '#8f4a38');
  q.dos(8, 2.2, 0.3, 0, y + 4.55, 0.1, '#f6f5f0');
  q.caja(3, 7.6, 2.6, 0, y - 0.6, 0.5, '#f6f5f0');
  q.caja(3.4, 0.25, 3, 0, y + 7, 0.5, '#dfe3e8');
  q.caja(2.3, 2.4, 2.1, 0, y + 7.2, 0.5, '#f6f5f0');
  for (let i = 0; i < 4; i++) {
    const a = (i * PI) / 2;
    const s = new THREE.Shape();
    s.moveTo(-0.55, 0);
    s.lineTo(-0.55, 1.1);
    s.absarc(0, 1.1, 0.55, PI, 0, true);
    s.lineTo(0.55, 0);
    q.add(
      new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: false })
        .translate(0, 0, i % 2 ? 1.1 : 1)
        .rotateY(a),
      '#3f78b4',
      0,
      y + 7.5,
      0.5,
    );
  }

  q.add(new THREE.ConeGeometry(1.9, 1.2, 4).rotateY(PI / 4), '#8f4a38', 0, y + 10.2, 0.5);
  q.caja(0.12, 1.3, 0.12, 0, y + 10.7, 0.5, G);
  q.caja(0.7, 0.12, 0.12, 0, y + 11.45, 0.5, G);
  {
    const s = new THREE.Shape();
    s.moveTo(-0.95, 0);
    s.lineTo(-0.95, 2.1);
    s.absarc(0, 2.1, 0.95, PI, 0, true);
    s.lineTo(0.95, 0);
    q.add(new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: false }), '#7a3426', 0, y, 1.78);
    q.caja(0.05, 2.9, 0.05, 0, y, 1.92, '#4a1e16');
  }

  for (const s of [-1, 1]) {
    vent(q, s * 2.8, y + 1.3, 0.8, 1.9, 0, '#8fa7c6');
    for (let i = 0; i < 3; i++) {
      q.caja(0.1, 1.8, 0.9, s * 4.02, y + 1.3, -2.5 - i * 3.5, V);
    }
  }

  caj(q, -4, 4, -12, 0, y + 5);
  caj(q, -1.5, 1.5, 0, 1.8, y + 7);
  pasto([
    [688, 1792], [716, 1790], [722, 1818], [698, 1826], [690, 1818],
  ], 2);
  pinta(
    [
      [688, 1803],
      [703, 1804.5],
      [703, 1808],
      [688.5, 1807],
    ],
    '#cfc8b8',
  );
}

/** Edificio y muros de la esquina. */
function edificioJuanMartinez() {
  const muro = (a, b, h, k, malla_, seto) => {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n = Math.ceil(L / 4);
    const r = -Math.atan2(b[1] - a[1], b[0] - a[0]);
    for (let i = 0; i < n; i++) {
      const x = a[0] + ((b[0] - a[0]) * (i + 0.5)) / n;
      const z = a[1] + ((b[1] - a[1]) * (i + 0.5)) / n;
      const q = Q(x, z, r);
      const l = L / n;
      q.caja(l + 0.03, h + 0.6, 0.22, 0, q.y - 0.6, 0, k);
      q.caja(l + 0.03, 0.1, 0.3, 0, q.y + h, 0, '#cfc9bd');
      if (malla_) {
        for (let e = 0; e < 5; e++) {
          q.caja(0.04, 1, 0.04, -l / 2 + (e * l) / 4, q.y + h, 0, '#8a5236');
        }

        for (const e of [0.35, 0.7, 0.98]) {
          q.caja(l, 0.03, 0.03, 0, q.y + h + e, 0, '#8a5236');
        }
      }

      if (seto) {
        q.caja(l + 0.03, h + 0.9, 1.1, 0, q.y - 0.1, seto, i % 2 ? '#48702f' : '#527a36');
        for (let e = 0; e < 5; e++) {
          mata(
            q,
            -l / 2 + azar(i + e) * l,
            q.y + h * 0.6 + azar(i * 3 + e) * 1.2,
            seto + (seto > 0 ? -0.35 : 0.35),
            ['#d8557f', '#5d8a3c', '#c2307a', '#5d8a3c', '#e07a9a'][e],
            0.42,
          );
        }
      }
    }

    solido(
      [
        [a[0] - 0.15, a[1]],
        [a[0] + 0.15, a[1]],
        [b[0] + 0.15, b[1]],
        [b[0] - 0.15, b[1]],
      ],
      altura(...a) + h + 0.8,
    );
  };

  muro([681.8, 1710], [683.9, 1741], 1.9, '#ecebe5', 1, 1);
  muro([680.4, 1684], [681.7, 1708], 2.5, '#9c4634', 1, 0);
  {
    const q = Q(686.6, 1700, -PI / 2);
    const y = q.y;
    q.caja(6, 4, 5, 0, y - 0.5, -2.5, '#f0efe9');
    q.dos(6.6, 1.8, 5.4, 0, y + 3.5, -2.5, '#8b8e8a');
    vent(q, 0, y + 1.6, 1.3, 1.1);
    caj(q, -3, 3, -5, 0, y + 3.6);
    const c = Q(686.5, 1746, -PI / 2);
    c.caja(2, 2.5, 2, 0, c.y - 0.2, 0, '#a5603f');
    c.caja(2.5, 0.16, 2.5, 0, c.y + 2.3, 0, '#5a5248');
    c.caja(1.1, 0.8, 0.1, 0, c.y + 1.1, 1.02, V);
    caj(c, -1, 1, -1, 1, c.y + 2.4);
  }

  pasto(
    [
      [641, 1702],
      [664, 1681],
      [667.6, 1708],
      [670, 1738],
    ],
    5,
  );
  pasto([
    [629, 1707.5], [639, 1704], [648, 1720], [669, 1743], [672, 1769], [661, 1764], [645, 1732],
  ], 9);
}

/** Plazoleta con sus pilares. */
function plazoletaJuanMartinez() {
  const q = Q(646.5, 1703.5);
  const y = q.y;
  for (const [w, h, k] of [
    [4.6, 0.3, '#7a2f28'],
    [3.6, 0.6, '#8a3a30'],
    [2.8, 0.95, '#7a2f28'],
  ]) {
    q.caja(w, h + 0.3, w, 0, y - 0.3, 0, k);
  }

  q.cil(0.62, 1.05, 2.5, 0, y + 0.95, 0, B, 20);
  q.cil(0.8, 0.62, 0.18, 0, y + 3.45, 0, '#dcd8ce', 20);
  q.cil(3.1, 3.2, 0.35, 0, y - 0.22, 0, '#b9b2a4', 26);
  caj(q, -2.3, 2.3, -2.3, 2.3, y + 0.3);
  caj(q, -1.4, 1.4, -1.4, 1.4, y + 0.95);
  caj(q, -0.8, 0.8, -0.8, 0.8, y + 3.6);
  for (let i = 0; i < 14; i++) {
    const a = (i * PI) / 7;
    mata(q, Math.cos(a) * 2.9, y + 0.3, Math.sin(a) * 2.9, i % 3 ? '#4d7433' : '#d8557f', 0.32);
  }

  const c = Q(662, 1700, 0.1);
  for (const [w, d, u, e] of [
    [6, 0.3, 0, 3], [6, 0.3, 0, -3], [0.3, 6, 3, 0], [0.3, 6, -3, 0],
  ]) {
    c.caja(w + 0.3, 1, d + (d > 1 ? 0.3 : 0), u, c.y - 0.35, e, '#8a3a30');
  }

  c.caja(5.8, 0.75, 5.8, 0, c.y - 0.3, 0, '#5a4632');
  for (let i = 0; i < 16; i++) {
    mata(
      c,
      (azar(i) - 0.5) * 5,
      c.y + 0.7,
      (azar(i + 0.5) - 0.5) * 5,
      ['#48702f', '#5d8a3c', '#7a9a45'][i % 3],
      0.55,
    );
  }

  caj(c, -3.1, 3.1, -3.1, 3.1, c.y + 0.65);
  VERDE.push([662, 1700, 'palma', 1.35], [668, 1728, 'palma', 1.2], [656, 1693, 'palma', 1.1]);
  const l = Q(655, 1706);
  l.cil(0.1, 0.16, 11, 0, l.y, 0, '#e8eaea', 8);
  for (const s of [-1, 1]) {
    l.caja(1.5, 0.08, 0.1, s * 0.75, l.y + 10.9, 0, '#e8eaea');
    l.caja(0.7, 0.12, 0.3, s * 1.6, l.y + 10.8, 0, '#cfd3d3');
  }

  caj(l, -0.2, 0.2, -0.2, 0.2, l.y + 11);
  for (let i = 0; i < 10; i++) {
    const x = 645 + i * 2.3;
    const z = 1708 + i * 2.6;
    for (let k = 0; k < 6; k++) {
      P(x, z).add(
        new THREE.ConeGeometry(0.08, 0.9, 4).translate(0, 0.45, 0).rotateX(0.8).rotateY(k),
        '#5d8a3c',
        x,
        altura(x, z),
        z,
      );
    }
  }
}

/** Juan Martínez y su plazoleta. */
export function juanMartinez() {
  edificioJuanMartinez();
  plazoletaJuanMartinez();
  const q = Q(608.6, 1711.6, PI - 0.5);
  const y = q.y;
  q.caja(6.4, 0.5, 3, 0, y - 0.25, 0, '#a9a69e');
  q.caja(5.2, 0.25, 2.2, 0, y + 0.25, 0, '#bdbab2');
  for (const s of [-1, 1]) {
    q.caja(0.85, 2.2, 0.8, s * 1.5, y + 0.5, 0, '#6e2a24');
    q.caja(1, 0.12, 0.95, s * 1.5, y + 2.7, 0, '#8a3a30');
    q.add(new THREE.SphereGeometry(0.36, 10, 8).scale(1.05, 0.7, 0.65), '#6b5a34', s * 1.5, y + 3, 0);
    q.cil(0.1, 0.12, 0.2, s * 1.5, y + 3.15, 0, '#6b5a34', 8);
    q.add(new THREE.SphereGeometry(0.21, 10, 9).scale(0.9, 1.15, 1), '#74623a', s * 1.5, y + 3.5, 0);
    q.caja(0.5, 0.32, 0.03, s * 1.5, y + 1.7, 0.42, '#b89b52');
  }

  caj(q, -3.2, 3.2, -1.5, 1.5, y + 0.25);
  caj(q, -2, -1, -0.4, 0.4, y + 3.4);
  caj(q, 1, 2, -0.4, 0.4, y + 3.4);
}

/** Casa de franjas de colores junto a la playa. */
export function casaDeColores() {
  const q = Q(602.6, 1769.6, 2.29);
  const y = base(q, -6, 6, -9, 0) + 0.25;
  q.caja(12, 5, 9, 0, y - 4.2, -4.5, '#d9d2c2');
  q.caja(12, 3.1, 8.4, 0, y + 0.8, -4.6, '#f3e6c2');
  for (const [i, k] of [
    [0, '#f3e6c2'], [1, '#e9b93f'], [2, '#d8652c'], [3, '#b93426'],
  ]) {
    const s = new THREE.Shape();
    const a = 5.9 - i * 0.75;
    const b = a - 0.72;
    s.moveTo(-a, 0);
    s.absarc(0, 0, a, PI, 0, true);
    s.lineTo(b, 0);
    s.absarc(0, 0, b, 0, PI, false);
    q.add(
      new THREE.ExtrudeGeometry(s, {
        depth: 8.6 + i * 0.12,
        bevelEnabled: false,
        curveSegments: 18,
      }).translate(0, 0, -8.8),
      k,
      0,
      y + 0.8,
      0,
    );
  }

  q.caja(7, 3, 0.2, 0, y + 0.8, -0.3, '#8fb6c4');
  for (let i = -3; i <= 3; i++) {
    q.caja(0.09, 3, 0.1, i, y + 0.8, -0.15, B);
  }

  q.add(new THREE.CylinderGeometry(1.15, 1.15, 5, 18), B, 0.4, y + 6.6, -5.5);
  const R = '#c9473c';
  for (const s of [-1, 1]) {
    q.caja(0.7, 4.6, 2.4, 7.6 + s * 2, y - 0.2, -5, R);
  }

  q.add(new THREE.TorusGeometry(2, 0.36, 6, 20, PI).scale(1, 1, 3.2), R, 7.6, y + 4.4, -5);
  for (let i = 0; i < 6; i++) {
    q.add(new THREE.TorusGeometry(1.75, 0.05, 4, 14, PI), '#2f6fb0', 7.6, y + 4.4, -6 + i * 0.4);
  }

  caj(q, 5.2, 10, -6.3, -3.7, y + 6.4);
  for (const [a, b] of [
    [-17, -6.6],
    [10.4, 19],
  ]) {
    for (let u = a; u < b - 0.1; u += (b - a) / 4) {
      const [mx, mz] = en(q, u + (b - a) / 8, -6);
      const e = Q(mx, mz, q.r);
      e.caja((b - a) / 4 + 0.03, 1.3, 0.3, 0, e.y - 0.4, 0, '#a8453f');
      e.caja((b - a) / 4 + 0.03, 0.08, 0.4, 0, e.y + 0.9, 0, '#c06a60');
    }
  }

  q.caja(11, 0.2, 3, 0, y + 0.6, 1.4, MAD);
  for (const u of [-5.4, -2, 2, 5.4]) {
    q.caja(0.2, 3.6, 0.2, u, y - 2.9, 2.7, MAO);
  }

  aspas(q, -5.5, -1.2, 0, y + 0.8, 2.8, B, 0.9);
  aspas(q, 1.2, 5.5, 0, y + 0.8, 2.8, VE, 0.9);
  for (let i = 0; i < 6; i++) {
    q.caja(2.2, 0.16, 0.34, 0, y + 0.55 - i * 0.2, 3.05 + i * 0.32, MAO);
  }

  caj(q, -6, 6, -9, 0, y + 6.6);
  caj(q, -5.5, 5.5, 0, 2.9, y + 0.8);
  rot(q, 0, 0.12, y + 4, {
    w: 4.6,
    h: 0.95,
    caja: 0.15,
    t: 'Salvavidas',
    s: 'Playa Cavancha',
    ic: 'ola',
    f: '#1f5fa8',
    c: '#fff',
    k: 's',
  });
  for (const [u, k] of [
    [-5.6, '#d22f27'],
    [5.6, '#f0c23c'],
  ]) {
    q.cil(0.04, 0.05, 4, u, y + 0.8, 2.8, B, 5);
    q.caja(1.2, 0.75, 0.04, u + 0.6, y + 4, 2.8, k);
  }
}

/** Esquina del Colegio Inglés: celosía de madera sobre los dos muros. */
export function colegioIngles() {
  // esquina del Colegio Inglés: celosía de madera sobre los dos muros
  const y = altura(110, 921) + 0.6;
  for (let i = 0; i < 26; i++) {
    const k = i % 3 ? '#a8713c' : '#8f5c2e';
    const u = i * 0.3;
    if (u < 2.7) {
      P(110, 921).caja(0.16, 9.6, 0.12, 109.7, y, 921 + u, k);
    }

    if (u < 7.6) {
      P(110, 921).caja(0.12, 9.6, 0.16, 110.1 + u, y, 919.6 + u * 0.04, k);
    }
  }

  for (const h of [0, 3.1, 6.3, 9.5]) {
    P(110, 921).caja(0.2, 0.2, 2.9, 109.68, y + h, 922.2, '#b57c44');
    P(110, 921).caja(7.8, 0.2, 0.2, 113.8, y + h, 919.7, '#b57c44');
  }
}
