// Las Antillas, Hotel Militar y parque de las palmas.
import { E, enZ } from '../../ciudad/ajuste-avenida.js';
import { altura } from '../../ciudad/relieve.js';
import { azar, THREE } from '../../nucleo/motor3d.js';
import { PI } from '../../nucleo/utilidades.js';
import { marco } from '../baquedano/marco.js';
import { VERDE } from '../plaza-prat/jardines.js';
import { aire, caj, en, mata, P, pasto, pinta, Q, rot, tramo, V } from './base.js';

const K = (z, d) => [enZ(E, z) + 3.6 + d, z];

function faja(z0, z1, d0, d1, paso = 6) {
  const a = [];
  const b = [];
  for (let z = z0; ; z = Math.min(z1, z + paso)) {
    a.push(K(z, d0));
    b.unshift(K(z, d1));
    if (z >= z1) {
      break;
    }
  }

  return [...a, ...b];
}

function linea(z0, z1, d, paso = 6) {
  const a = [];
  for (let z = z0; ; z = Math.min(z1, z + paso)) {
    a.push(K(z, d));
    if (z >= z1) {
      break;
    }
  }

  return a;
}

function cordon(p, k = '#d6ab35') {
  for (let i = 1; i < p.length; i++) {
    const a = p[i - 1];
    const b = p[i];
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n = Math.max(1, Math.ceil(L / 1.3));
    const r = Math.atan2(b[0] - a[0], b[1] - a[1]);
    for (let j = 0; j < n; j++) {
      const t = (j + 0.5) / n;
      const x = a[0] + (b[0] - a[0]) * t;
      const z = a[1] + (b[1] - a[1]) * t;
      aire.caja(0.2, 0.2, L / n - 0.04, x, altura(x, z) - 0.03, z, k, r);
    }
  }
}

const asfalto = (q, k = '#6b6964') => pinta(q, k);
const hormigon = (q, k = '#aca79c') => pinta(q, k);

function globo(q, u, y, w) {
  q.cil(0.1, 0.14, 0.15, u, y, w, '#d9d6cc', 8);
  q.add(new THREE.SphereGeometry(0.27, 10, 8), '#fbfaf0', u, y + 0.4, w);
}

function tope(x, z, h = 0.8) {
  const y = altura(x, z);
  for (let i = 0; i < 4; i++) {
    aire.cil(0.13, 0.13, h / 4, x, y + (i * h) / 4, z, i % 2 ? '#1f2123' : '#e2b32e', 8);
  }
}

const canaria = (x, z, k = 1) => VERDE.push([x, z, 'palma', 1.55 * k]);

/** Las Antillas: vereda separadora con solera amarilla, calle de servicio con autos y vereda angosta. */
function lasAntillas(autoFijo) {
  hormigon(faja(1974, 2066, 0, 2.6));
  asfalto(faja(1965.5, 2067.5, 2.6, 11.2));
  asfalto(faja(1965.5, 1973.6, -0.2, 11.2));
  asfalto(faja(2066, 2069, 0, 11.2));
  hormigon(faja(1982, 2067, 11.2, 13.3), '#b9b4a8');
  for (let z = 1974; z < 2066; z += 3) {
    pinta([K(z, 0), K(z, 2.6)], '#918c82', 0.05);
    pinta([K(z + 9, 11.2), K(z + 9, 13.3)], '#9a958a', 0.05);
  }

  for (let i = 0; i < 26; i++) {
    const z = 1975 + i * 3.5;
    pinta(
      [K(z, 4 + azar(i) * 5), K(z + 2 + azar(i + 0.3) * 3, 4 + azar(i) * 5)],
      i % 2 ? 'rgba(60,58,54,.25)' : 'rgba(160,155,145,.2)',
      0.7,
    );
  }

  cordon([K(1974.2, 1.2), ...linea(1974.6, 2065.4, 0.1), K(2066, 1.2)]);
  cordon([K(1974.2, 1.2), ...linea(1974.6, 2065.4, 2.5), K(2066, 1.2)]);
  cordon(linea(1982, 2067, 11.3), '#cfc9bb');
  pinta(faja(2055, 2065, 0.3, 2.4), '#a08e72');
  {
    const [x, z] = K(2060, 1.3);
    VERDE.push([x, z, 'palma', 0.75]);
    mata(P(x, z), x, altura(x, z) + 0.3, z - 2, '#5d8a3c', 0.5);
  }

  for (let i = 0; i < 6; i++) {
    pinta([K(2067.2, 3.1 + i * 1.4), K(2069.6, 3.1 + i * 1.4)], '#e6e3da', 0.6);
  }

  pinta([K(2064.6, 7), K(2064.6, 11)], '#e6e3da', 0.3);
  for (const z of [1975, 2016, 2031, 2065]) {
    tope(...K(z, 1.3));
  }

  {
    let n = 0;
    for (let i = 0; i < 15; i++) {
      for (const s of [0, 1]) {
        const z = 1984 + i * 5.55;
        if (azar(i * 3 + s * 7) < 0.2 || (s && Math.abs(z - 2024) < 5)) {
          continue;
        }

        const [x] = K(z, s ? 10.2 : 3.9);
        autoFijo(x, z, (s ? PI : 0) - 0.04, 70 + n++);
      }
    }
  }

  // muro blanco con jardinera amarilla, reja verde claro, pilares con globo y setos detrás
  const VC = '#a9bd97';

  const cerco = (z0, z1) => {
    const p = linea(z0, z1, 13.5, 11);
    for (let i = 1; i < p.length; i++) {
      tramo(
        p[i - 1],
        p[i],
        5.5,
        (q, l, j) => {
          q.caja(l + 0.04, 1.5, 0.26, 0, q.y - 0.5, 0, '#f4f2ec');
          for (let k = 0; k < 18; k++) {
            q.caja(0.05, 1.55, 0.05, -l / 2 + ((k + 0.5) * l) / 18, q.y + 1, 0, VC);
          }

          for (const h of [1.12, 2.45]) {
            q.caja(l, 0.07, 0.07, 0, q.y + h, 0, VC);
          }

          q.caja(0.5, 3, 0.5, -l / 2, q.y - 0.3, 0, '#f4f2ec');
          q.caja(0.62, 0.12, 0.62, -l / 2, q.y + 2.7, 0, '#e2dfd5');
          globo(q, -l / 2, q.y + 2.8, 0);
          q.caja(l, 0.62, 0.7, 0, q.y - 0.2, 0.5, '#ead79a');
          for (let k = 0; k < 7; k++) {
            mata(
              q,
              -l / 2 + ((k + 0.5) * l) / 7,
              q.y + 0.55,
              0.5,
              ['#5d8a3c', '#6d9a48', '#4f7a34'][k % 3],
              0.3,
            );
          }

          const f = azar(i * 3 + j);
          if (f < 0.7) {
            q.caja(l, 1.9, 0.9, 0, q.y - 0.1, -0.9, f < 0.35 ? '#476b2d' : '#527a36');
            for (let k = 0; k < 9; k++) {
              mata(
                q,
                (azar(k + i + j) - 0.5) * l,
                q.y + 1.5 + azar(k) * 0.8,
                -0.75,
                f < 0.35 ? ['#c2307a', '#d8557f', '#4d7433'][k % 3] : ['#5d8a3c', '#4d7433'][k % 2],
                0.42,
              );
            }
          }
        },
        2.6,
        0.3,
      );
    }
  };

  cerco(1982, 2016.5);
  cerco(2031.5, 2066);
  {
    // pórtico: banda blanca con el nombre, gradas, reja y pérgola de vigas curvas
    const q = Q(...K(2024, 13.6), -PI / 2 + 0.04);
    const y0 = q.y;
    const y = Math.max(y0 + 0.9, altura(...en(q, 0, -10)) + 0.1);
    const n = Math.max(5, Math.ceil((y - y0) / 0.17));
    for (let i = 0; i < n; i++) {
      q.caja(
        9,
        0.6,
        0.36,
        0,
        y0 + ((y - y0) * (i + 1)) / n - 0.6,
        1 - i * 0.34,
        i % 2 ? '#d6cfba' : '#c9c1aa',
      );
      caj(q, -4.5, 4.5, 0.82 - i * 0.34, 1.18 - i * 0.34, y0 + ((y - y0) * (i + 1)) / n);
    }

    const w1 = 1.1 - n * 0.34;
    q.caja(15, y - y0 + 1.6, 13, 0, y0 - 1.6, w1 - 6.5, '#d8d0bc');
    caj(q, -7.5, 7.5, w1 - 13, w1, y);
    for (const s of [-1, 1]) {
      q.caja(0.9, 1.6 + y - y0, 2.6, s * 5, y0 - 0.6, 0, '#a65f45');
      caj(q, s * 5 - 0.45, s * 5 + 0.45, -1.3, 1.3, y + 0.9);
      for (let k = 0; k < 5; k++) {
        mata(q, s * 5, y + 1.1, -1 + k * 0.5, k % 2 ? '#5d8a3c' : '#c2307a', 0.4);
      }

      q.caja(4, 3.2, 0.4, s * 7.4, y0 - 0.4, 0.1, '#f6f4ee');
      caj(q, s * 7.4 - 2, s * 7.4 + 2, -0.1, 0.3, y0 + 2.8);
    }

    const yb = y + 2.9;
    for (let i = 0; i < 14; i++) {
      const u = -9.1 + i * 1.4;
      const f = u / 9.8;
      q.caja(1.44, 1.15, 0.55, u, yb + 0.5 - f * f * 0.5, -0.6 + f * f * 0.5, '#f7f5ef', -f * 0.1);
    }

    for (const u of [-8.8, -5, 5, 8.8]) {
      q.cil(0.27, 0.3, yb - y0 + 0.6, u, y0, -0.6, '#f4f2ec', 12);
      caj(q, u - 0.27, u + 0.27, -0.87, -0.33, yb);
    }

    rot(q, 0, 0.05, yb + 0.72, {
      w: 9.6,
      h: 0.62,
      caja: 0.06,
      t: 'ARCHIPIÉLAGO LAS ANTILLAS',
      f: '#f7f5ef',
      c: '#8f918f',
      k: 's',
    });
    rot(q, -7.4, 0.34, y0 + 1.5, {
      w: 1.5,
      h: 0.6,
      caja: 0.04,
      t: '2272',
      f: '#f6f4ee',
      c: '#9a9b98',
      k: 's',
    });
    for (const s of [-1, 1]) {
      for (let k = 0; k < 16; k++) {
        q.caja(0.05, 2.2, 0.05, s * (0.8 + k * 0.26), y, w1 - 0.4, VC);
      }

      for (const h of [0.15, 1.1, 2.15]) {
        q.caja(4.1, 0.07, 0.07, s * 2.8, y + h, w1 - 0.4, VC);
      }

      caj(q, Math.min(s * 0.8, s * 4.9), Math.max(s * 0.8, s * 4.9), w1 - 0.5, w1 - 0.3, y + 2.2);
    }

    for (const u of [-6.6, -2.4, 2.4, 6.6]) {
      for (const w of [-3, -7, -11]) {
        q.cil(0.22, 0.26, 4.6, u, y, w1 + w, '#f4f2ec', 10);
        q.caja(0.7, 0.5, 0.7, u, y + 4.6, w1 + w, '#8f9294');
        caj(q, u - 0.24, u + 0.24, w1 + w - 0.24, w1 + w + 0.24, y + 4.6);
      }
    }

    for (const w of [-3, -7, -11]) {
      for (let k = 0; k < 8; k++) {
        const f = (k - 3.5) / 3.5;
        q.add(
          new THREE.BoxGeometry(2.15, 0.4, 0.5).rotateZ(-f * 0.1),
          '#f4f2ec',
          -7.2 + k * 2.06,
          y + 5.35 - f * f * 0.4,
          w1 + w,
        );
      }
    }

    for (let k = 0; k < 13; k++) {
      q.caja(0.16, 0.3, 10.6, -7.2 + k * 1.2, y + 5.35, w1 - 7, '#ffffff');
    }
  }

  // extremo norte: isla con dos palmas canarias, bajada al subterráneo y muro largo
  const I = [K(1974.2, 8), K(1970.6, 9), K(1969.8, 18), K(1972, 23), K(1977, 21), K(1978.2, 12)];
  asfalto([K(1965.5, 11), K(1965.5, 34), K(1983, 34), K(1983, 11)], '#7a7771');
  pasto(I, 61);
  cordon([...I, I[0]]);
  pinta([K(1964, 3), K(1964, 33), K(1966.6, 33), K(1967.2, 5)], '#688a3f');
  cordon([K(1967.2, 5), K(1966.6, 33)]);
  for (const d of [12, 18.5]) {
    canaria(...K(1973.8, d), d < 14 ? 1.1 : 1.25);
  }

  for (let i = 0; i < 90; i++) {
    const [x, z] = K(1971.2 + azar(i) * 5.6, 9.6 + azar(i + 0.5) * 11.6);
    mata(P(x, z), x, altura(x, z) + 0.22, z, ['#5d8a3c', '#4d7433', '#6d9a48'][i % 3], 0.55);
  }

  for (const [z, d] of [
    [1973.6, 7.2], [1970.4, 8.2], [1979.2, 12.6], [1980.5, 15],
  ]) {
    tope(...K(z, d), 0.75);
  }

  for (const [a, b] of [
    [
      [1974.6, 8.6],
      [1977, 10.4],
    ],
    [
      [1970.2, 11],
      [1969.7, 14],
    ],
  ]) {
    const A = K(...a);
    const D = K(...b);
    const m = Q((A[0] + D[0]) / 2, (A[1] + D[1]) / 2, Math.atan2(-(D[1] - A[1]), D[0] - A[0]));
    m.caja(3, 0.14, 0.14, 0, m.y + 0.5, 0, '#e0b030');
    for (const u of [-1.3, 1.3]) {
      m.caja(0.12, 0.55, 0.12, u, m.y, 0, '#e0b030');
    }

    caj(m, -1.5, 1.5, -0.1, 0.1, m.y + 0.65);
  }

  tramo(
    K(1963.4, 4),
    K(1963.4, 36),
    4,
    (q, l) => {
      q.caja(l + 0.05, 3.5, 0.3, 0, q.y - 0.7, 0, '#a99c85');
      q.caja(l + 0.05, 0.12, 0.4, 0, q.y + 2.8, 0, '#8f836e');
    },
    2.8,
  );
}

/** Hotel Militar: reja celeste sobre murete, setos de hibisco, muros curvos, pilares 2270, autos y bandera. */
function hotelMilitar(autoFijo, lado) {
  const CE_ = '#7fa3bd';

  const reja_ = (a, b) =>
    tramo(
      a,
      b,
      3,
      (q, l) => {
        q.caja(l + 0.04, 0.95, 0.26, 0, q.y - 0.4, 0, '#cfc9ba');
        for (let k = 0; k < 13; k++) {
          q.caja(0.06, 1.9, 0.05, -l / 2 + ((k + 0.5) * l) / 13, q.y + 0.55, 0, CE_);
        }

        for (const h of [0.72, 2.15]) {
          q.caja(l, 0.07, 0.07, 0, q.y + h, 0, CE_);
        }

        q.cil(0.09, 0.09, 2.2, -l / 2, q.y + 0.45, 0, CE_, 8);
        q.add(new THREE.SphereGeometry(0.13, 8, 6), CE_, -l / 2, q.y + 2.75, 0);
      },
      2.4,
    );

  hormigon(faja(1919, 1964, 0.2, 3.2, 4), '#b3aea2');
  pasto(faja(1933, 1962.6, 3.4, 9), 63);
  cordon(linea(1931, 1963.6, 0.1));
  cordon([K(1931, 0.1), K(1929.4, 3), K(1929.6, 9)]);
  cordon([K(1917, 0.1), K(1920.4, 3), K(1920.4, 9)]);
  asfalto([K(1920.6, -0.2), K(1929.2, -0.2), K(1929.2, 34), K(1920.6, 34)], '#7c7973');
  asfalto(
    [
      [697, 1929],
      [716, 1929],
      [716, 1961],
      [697, 1961],
    ],
    '#7c7973',
  );
  pasto(
    [
      [697, 1930],
      [703, 1930],
      [703, 1961],
      [697, 1961],
    ],
    64,
  );
  reja_(K(1934, 3.3), K(1963.2, 3.3));
  for (let i = 0; i < 80; i++) {
    const z = 1946 + azar(i) * 17;
    const [x] = K(z, 4.4 + azar(i + 0.6) * 1.3);
    mata(
      P(x, z),
      x,
      altura(x, z) + 0.5 + azar(i + 0.2) * 2.5,
      z,
      ['#3f6630', '#4d7433', '#476b2d', '#5d8a3c'][i % 4],
      0.75,
    );
    if (i % 3 === 0) {
      mata(P(x, z), K(z, 4)[0], altura(x, z) + 0.9 + azar(i + 0.4) * 2, z, '#d33a3a', 0.15);
    }
  }

  const curvo = p => {
    for (let i = 1; i < p.length; i++) {
      tramo(
        p[i - 1],
        p[i],
        3,
        (q, l) => {
          q.caja(l + 0.08, 3.1, 0.28, 0, q.y - 0.6, 0, '#d8ccb0');
          q.caja(l + 0.1, 0.12, 0.38, 0, q.y + 2.45, 0, '#c4b797');
        },
        2.5,
      );
    }
  };

  curvo([K(1934, 3.3), K(1931.6, 4.2), K(1930.2, 6.4), K(1930, 9)]);
  curvo([K(1916, 11), K(1917, 6.4), K(1918.6, 6.4), K(1920, 9)]);
  for (const [z, s] of [
    [1930, 1],
    [1920, -1],
  ]) {
    const [x] = K(z, 9.3);
    const q = Q(x, z, -PI / 2);
    const y = q.y;
    q.caja(1, 3.4, 1, 0, y - 0.3, 0, '#ddd2b8');
    q.caja(1.2, 0.16, 1.2, 0, y + 3.1, 0, '#c4b797');
    globo(q, 0, y + 3.25, 0);
    caj(q, -0.5, 0.5, -0.5, 0.5, y + 3.1);
    if (s > 0) {
      rot(q, 0, 0.53, y + 1.9, {
        w: 0.85,
        h: 0.45,
        caja: 0.03,
        t: '2270',
        f: '#ddd2b8',
        c: '#5a5a58',
        k: 's',
      });
    }

    const g = lado(q, s * 0.2, -2.4, PI / 2);
    for (let k = 0; k < 14; k++) {
      g.caja(0.06, 2.1, 0.05, -2 + k * 0.3, y + 0.1, 0, CE_);
    }

    for (const h of [0.2, 2.1]) {
      g.caja(4.2, 0.07, 0.07, 0, y + h, 0, CE_);
    }

    caj(g, -2.1, 2.1, -0.1, 0.1, y + 2.2);
  }

  for (let i = 0; i < 7; i++) {
    if (i !== 3) {
      autoFijo(709.5, 1934 + i * 4, PI / 2 + 0.1, 120 + i);
    }
  }

  {
    const q = Q(700, 1941);
    const y = q.y;
    q.cil(0.05, 0.07, 8, 0, y, 0, '#eceded', 7);
    q.caja(0.04, 0.7, 2.2, 0, y + 6.4, 1.15, '#d0342c');
    q.caja(0.04, 0.7, 2.2, 0, y + 7.1, 1.15, '#f7f7f4');
    q.caja(0.05, 0.7, 0.75, 0, y + 7.1, 0.42, '#24489a');
    caj(q, -0.1, 0.1, -0.1, 0.1, y + 7);
  }

  for (const [z, d, k] of [
    [1938, 6.5, 1.15], [1944, 9, 1.25], [1951, 7.6, 1.1], [1958, 9.6, 1.2],
  ]) {
    canaria(...K(z, d), k);
  }
}

/** Parque de las palmas: solera de piedra, adelfas, árboles torcidos, troncos y reja negra al fondo. */
function parqueDeLasPalmas() {
  const p = linea(2077, 2145, 4.4, 5);
  hormigon(faja(2073, 2146, 0.1, 4.3), '#b5b0a5');
  cordon(linea(2075.4, 2145, 0.1));
  cordon([K(2075.4, 0.1), K(2074.6, 2), [684, 2075], [746, 2075.4]]);
  for (let i = 1; i < p.length; i++) {
    const a = p[i - 1];
    const b = p[i];
    for (let j = 0; j < 7; j++) {
      const t = (j + 0.5) / 7;
      const x = a[0] + (b[0] - a[0]) * t;
      const z = a[1] + (b[1] - a[1]) * t;
      P(x, z).add(
        new THREE.DodecahedronGeometry(0.36, 0).scale(1, 0.62, 1.15).rotateY(j * 2 + i),
        ['#8f8779', '#7d766a', '#a0988a'][(i + j) % 3],
        x,
        altura(x, z) + 0.06,
        z,
      );
    }
  }

  const ta = (a, b) =>
    tramo(
      a,
      b,
      3,
      (q, l) => {
        q.caja(l, 0.5, 0.22, 0, q.y - 0.2, 0, '#8d8a84');
        for (let k = 0; k < 13; k++) {
          q.caja(0.04, 1.7, 0.04, -l / 2 + ((k + 0.5) * l) / 13, q.y + 0.25, 0, '#1d1f21');
        }

        for (const h of [0.4, 1.8]) {
          q.caja(l, 0.06, 0.06, 0, q.y + h, 0, '#1d1f21');
        }

        q.caja(0.12, 2.1, 0.12, -l / 2, q.y, 0, '#1d1f21');
      },
      2,
    );

  ta([722, 2077], [722, 2144.5]);
  for (const [x, z, k] of [
    [694, 2090, 1.25], [701, 2101, 1.45], [712, 2094, 1.05], [708, 2118, 1.2], [716, 2132, 1.1],
  ]) {
    canaria(x, z, k);
  }

  const adelfa = (x, z, r, k) => {
    for (let i = 0; i < 34; i++) {
      const a = azar(i + x) * 6.28;
      const e = Math.sqrt(azar(i * 2 + z)) * r;
      const X = x + Math.cos(a) * e;
      const Zz = z + Math.sin(a) * e;
      mata(
        P(x, z),
        X,
        altura(x, z) + 0.7 + azar(i + 0.3) * r * 1.05 * (1.1 - (e / r) * 0.6),
        Zz,
        i % 3 ? ['#5d7f45', '#4d6f38'][i % 2] : k,
        0.5,
      );
    }
  };

  adelfa(687, 2082, 1.9, '#d8708c');
  adelfa(703, 2084, 2.3, '#c2476c');
  adelfa(717, 2106, 2, '#e08aa0');
  adelfa(692, 2134, 1.8, '#d8557f');

  const torcido = (x, z, h, s, k) => {
    const q = Q(x, z, s);
    const y = q.y;
    q.add(
      new THREE.CylinderGeometry(0.16, 0.26, h * 0.5, 7).rotateZ(0.4),
      '#6b5642',
      -0.2 * h * 0.5,
      y + h * 0.22,
      0,
    );
    for (const [a, b] of [
      [0.9, 1],
      [-0.5, 0.8],
      [0.2, 1.1],
    ]) {
      q.add(
        new THREE.CylinderGeometry(0.07, 0.14, h * 0.55 * b, 6).rotateZ(a),
        '#6b5642',
        -0.2 * h - Math.sin(a) * h * 0.22,
        y + h * 0.55,
        a,
      );
      for (let i = 0; i < 7; i++) {
        mata(
          q,
          -0.2 * h - Math.sin(a) * h * 0.45 + (azar(i + x) - 0.5) * h * 0.5,
          y + h * 0.85 + azar(i) * 0.7,
          a + (azar(i + 0.5) - 0.5) * h * 0.45,
          k[i % 2],
          h * 0.16,
        );
      }
    }

    caj(q, -0.6, 0.3, -0.3, 0.3, y + h * 0.5);
  };

  torcido(706, 2125, 5, 0.6, ['#5a7a3c', '#6b8a48']);
  torcido(712, 2138, 5.4, 2, ['#8fa838', '#a0b545']);
  torcido(698, 2113, 4.4, 4, ['#5a7a3c', '#4d6f38']);
  pinta([K(2077, 4.5), [690, 2077], [688, 2084], K(2088, 4.6)], '#b39c78');
  for (const [x, z, a, l] of [
    [682.6, 2080, 0.5, 2.6],
    [685.4, 2078.6, 2.1, 2.2],
    [681.8, 2084.6, 1.2, 1.8],
  ]) {
    const y = altura(x, z);
    P(x, z).add(
      new THREE.CylinderGeometry(0.28, 0.4, l, 7).rotateZ(PI / 2).rotateY(a),
      '#9a7d5a',
      x,
      y + 0.3,
      z,
    );
    for (let i = 0; i < 3; i++) {
      P(x, z).add(
        new THREE.CylinderGeometry(0.06, 0.14, 0.9, 5).rotateZ(0.7 - i * 0.7).rotateY(a),
        '#8a6d4a',
        x + (i - 1) * 0.4,
        y + 0.7,
        z,
      );
    }
  }

  for (const d of [1.6, 3.4, 5.4]) {
    tope(...K(2076.4, d));
  }

  for (let z = 2078; z < 2145; z += 3) {
    pinta([K(z, 0.2), K(z, 4.2)], '#96918a', 0.05);
  }

  const v0 = Q(748, 2100, -PI / 2);
  const yv = v0.y;
  v0.caja(26, 4.6, 9, 0, yv - 0.8, -5, '#f1f1ee');
  v0.caja(10, 3, 8, -6, yv + 3.8, -5.5, '#e9eae8');
  for (let i = 0; i < 8; i++) {
    v0.caja(2, 1.4, 0.1, -11 + i * 3.1, yv + 1, -0.46, V);
  }

  caj(v0, -13, 13, -9.5, -0.5, yv + 3.8);
  {
    const q = Q(690, 2142, -PI / 2 + 0.3);
    const y = q.y;
    for (const u of [-1.8, 1.8]) {
      q.cil(0.08, 0.1, 4.4, u, y - 0.2, 0, '#3a3f45', 7);
    }

    q.caja(4.4, 2.5, 0.16, 0, y + 1.7, 0, '#1b2b55');
    q.caja(3.6, 0.14, 0.05, 0, y + 3.5, 0.1, '#e9eef4');
    q.caja(2.4, 0.1, 0.05, 0, y + 2.4, 0.1, '#7fa3d0');
    caj(q, -2, 2, -0.15, 0.15, y + 4.2);
  }

  cordon(linea(2146.5, 2147.4, 0.1));
}

/** Edificio azul y edificio verde: seto alto, antejardín, isla con solera amarilla, postes con cables y muro ocre. */
function edificiosAzulYVerde() {
  const poste = (x, z, tr) => {
    const q = Q(x, z);
    q.cil(0.14, 0.2, 10, 0, q.y - 0.2, 0, '#a29c92', 7);
    for (const h of [9.2, 8.4]) {
      q.caja(2, 0.12, 0.12, 0, q.y + h, 0, '#6d5a45');
    }

    if (tr) {
      q.cil(0.34, 0.34, 1.1, 0.55, q.y + 6.8, 0, '#9aa3a6', 10);
      q.caja(0.7, 1, 0.5, -0.5, q.y + 6.2, 0, '#b3babb');
    }

    caj(q, -0.2, 0.2, -0.2, 0.2, q.y + 9);
    return [x, q.y, z];
  };

  const cables = L => {
    for (let i = 1; i < L.length; i++) {
      const a = L[i - 1];
      const b = L[i];
      const dx = b[0] - a[0];
      const dz = b[2] - a[2];
      const l = Math.hypot(dx, dz);

      const m = marco(
        P((a[0] + b[0]) / 2, (a[2] + b[2]) / 2),
        (a[0] + b[0]) / 2,
        (a[2] + b[2]) / 2,
        Math.atan2(-dz, dx),
      );

      for (const [w, h] of [
        [-.8, 9.35], [0, 9.35], [.8, 9.35], [-.6, 8.5], [.5, 8.5], [0, 7.4], [.1, 7.1], [-.1, 6.8],
      ]) {
        for (const s of [-1, 1]) {
          m.add(
            new THREE.BoxGeometry(Math.hypot(l / 2, 0.5), 0.035, 0.035).rotateZ(
              Math.atan2(b[1] - a[1], l) + s * Math.atan2(0.5, l / 2),
            ),
            '#17191b',
            (s * l) / 4,
            (a[1] + b[1]) / 2 + (s * (b[1] - a[1])) / 4 + h - 0.25,
            w,
          );
        }
      }
    }
  };

  const sg = (a, b) =>
    tramo(
      a,
      b,
      2.4,
      (q, l, i) => {
        q.caja(l + 0.06, 2.3, 1.3, 0, q.y - 0.15, -0.8, ['#3f6630', '#476f33', '#3a5f2c'][i % 3]);
        for (let k = 0; k < 9; k++) {
          mata(
            q,
            (azar(i * 7 + k) - 0.5) * l,
            q.y + 0.4 + azar(k + i) * 1.8,
            -0.2,
            ['#557f3b', '#3f6630', '#4d7433'][k % 3],
            0.3,
          );
        }

        q.caja(l + 0.04, 0.6, 0.2, 0, q.y - 0.15, 0, '#c9c4b6');
        for (let k = 0; k < 8; k++) {
          q.caja(0.04, 0.9, 0.04, -l / 2 + ((k + 0.5) * l) / 8, q.y + 0.4, 0, '#3f8a4a');
        }

        q.caja(l, 0.05, 0.05, 0, q.y + 1.28, 0, '#3f8a4a');
      },
      2.2,
      0.5,
    );

  sg([683.4, 2157], [691.4, 2172.6]);
  sg([691.4, 2172.6], [687.4, 2189]);
  asfalto([
    [679, 2160], [683, 2158.6], [690.4, 2172], [679, 2174],
  ], '#62625f');
  asfalto([
    [686.6, 2190.4], [699, 2191.4], [698.6, 2196.4], [684.6, 2196],
  ], '#8b8780');
  for (const [x, z, k] of [
    [688, 2163, 1],
    [693.4, 2178, 1.1],
    [691, 2187.4, 0.95],
  ]) {
    VERDE.push([x, z, 'palma', 1.35 * k]);
  }

  const J = [
    [683.2, 2198], [696.5, 2198.4], [690.4, 2216], [688.6, 2226], [675.6, 2221],
  ];

  pasto(J, 71);
  cordon([...J, J[0]], '#4f9a56');
  hormigon([
    [681, 2198], [683, 2198], [675.4, 2221.4], [673.4, 2221],
  ], '#b9b4a8');
  for (let i = 0; i < 6; i++) {
    const x = 684 - i * 1.5 + 6;
    const z = 2200 + i * 4;
    mata(P(x, z), x, altura(x, z) + 0.4, z, ['#5d8a3c', '#c2307a', '#4d7433'][i % 3], 0.55);
  }

  {
    const q = Q(680.6, 2212.5, -1.88);
    const y = q.y;
    for (const u of [-1.4, 1.4]) {
      q.caja(0.14, 1.5, 0.14, u, y - 0.1, 0, '#5f6d33');
    }

    q.caja(3.2, 0.95, 0.16, 0, y + 0.7, 0, '#6d7a38');
    rot(q, 0, 0.1, y + 0.76, {
      w: 3,
      h: 0.82,
      caja: 0.04,
      t: 'Edificio Panorama',
      f: '#6d7a38',
      c: '#fff',
      k: 's',
    });
    caj(q, -1.6, 1.6, -0.1, 0.1, y + 1.6);
  }

  for (const [a, b] of [
    [2158, 2189],
    [2199, 2233],
  ]) {
    hormigon(faja(a, b, 0.1, 2.2), '#a9a49a');
    cordon([K(a, 1.1), ...linea(a + 0.6, b - 0.6, 0.15), K(b, 1.1)]);
    cordon([K(a, 1.1), ...linea(a + 0.6, b - 0.6, 2.1), K(b, 1.1)]);
  }

  const L = [
    [2134, 0], [2160, 1], [2186, 0], [2208, 1], [2231, 0],
  ].map(([z, t]) => poste(...K(z, 1.1), t));

  cables(L);
  {
    const [x, z] = K(2186, 1.1);
    const y = altura(x, z);
    for (let i = 0; i < 5; i++) {
      P(x, z).cil(0.42, 0.42, 0.24, x, y + i * 0.24, z, i % 2 ? '#1f2123' : '#e2b32e', 14);
    }
  }

  for (const [z, d] of [
    [2191, 2.4],
    [2193, 3.2],
    [2195, 4.2],
    [2197, 2.4],
  ]) {
    const [x] = K(z, d);
    const y = altura(x, z);
    aire.caja(0.36, 0.05, 0.36, x, y, z, '#26282a');
    aire.cil(0.03, 0.14, 0.6, x, y + 0.05, z, '#e2622a', 9);
    aire.cil(0.075, 0.1, 0.12, x, y + 0.32, z, '#f3f1ea', 9);
  }

  tramo(
    K(2237, 5),
    [684, 2242.6],
    3.2,
    (q, l, i) => {
      q.caja(l + 0.04, 3.3, 0.3, 0, q.y - 0.6, 0, i % 2 ? '#c2a062' : '#b89558');
      for (let k = 0; k < 6; k++) {
        q.caja(
          0.4 + azar(k + i) * 0.8,
          0.25 + azar(k) * 0.3,
          0.32,
          (azar(k * 2 + i) - 0.5) * l * 0.8,
          q.y + azar(k + 0.4 + i) * 2,
          0,
          ['#d8c9a5', '#a5855a', '#cbb78c'][k % 3],
        );
      }
    },
    2.6,
  );
  {
    const q = Q(...K(2237, 4.6));
    const y = q.y;
    q.caja(1.1, 3, 1.1, 0, y - 0.2, 0, '#7d5a48');
    q.add(new THREE.ConeGeometry(2.1, 1.1, 4).rotateY(PI / 4), '#6b4a3a', 0, y + 3.35, 0);
    for (let i = 0; i < 9; i++) {
      q.caja(0.45, 0.3, 1.14, (azar(i) - 0.5) * 0.6, y + i * 0.3, 0, i % 2 ? '#8f6b56' : '#6b4a3a');
    }

    caj(q, -0.55, 0.55, -0.55, 0.55, y + 3);
  }
}

/** Las Antillas, Hotel Militar, parque de las palmas y edificios azul y verde. */
export function antillasYHoteles(autoFijo) {
  const lado = (q, u, w, r) => {
    const [x, z] = en(q, u, w);
    return Object.assign(marco(P(q.x, q.z), x, z, q.r + r), { x, z, r: q.r + r, y: q.y });
  };

  lasAntillas(autoFijo);
  hotelMilitar(autoFijo, lado);
  parqueDeLasPalmas();
  edificiosAzulYVerde();
}
