// Terraza de los yacarés.
import { altura } from '../../ciudad/relieve.js';
import { azar, THREE } from '../../nucleo/motor3d.js';
import { solido } from '../../nucleo/solidos.js';
import { PI } from '../../nucleo/utilidades.js';
import { marco } from '../baquedano/marco.js';
import { VERDE } from '../plaza-prat/jardines.js';
import { P, Q, rect } from './base.js';
import { dentro, DESC, TERR } from './trazado.js';

const BUR = '#6a2c30';
const LOG = '#64403a';
const POS = '#2c2422';
const AMA = '#e3a51f';
const CEM = '#b3aca2';
const AZ = '#8c9cb5';
const CR = '#c3b5a4';
const OSC = '#3d3d48';
const piso = z => 7 + 0.9 * Math.max(0, Math.min(1, (z - 2230) / 20));
const lerp = (a, b, t) => a.map((u, i) => u + (b[i] - u) * t);

function cerco(a, b, y0, y1) {
  const r = -Math.atan2(b[1] - a[1], b[0] - a[0]);
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const x = (a[0] + b[0]) / 2;
  const z = (a[1] + b[1]) / 2;
  rect(x, z, r, L / 2, 0.07, Math.max(y0, y1) + 1.05 - altura(x, z));
}

const V = [];
const U = [];

function losa(q) {
  const [a, b, d, e] = q;
  for (const w of [a, d, b, a, e, d]) {
    V.push(...w);
    U.push(w[0] / 5, w[2] / 5);
  }
}

function corte(z) {
  const X = [];
  TERR.forEach((a, i) => {
    const b = TERR[(i + 1) % TERR.length];
    if (a[1] > z !== b[1] > z) {
      X.push(a[0] + ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]));
    }
  });
  return [Math.min(...X), Math.max(...X)];
}

const nf = 28;
const din = z => corte(z)[1] + 0.1;

function aRampa(q) {
  if (q[2] < 2242 && q[2] > 2227.2) {
    const b = corte(q[2])[1];
    if (q[0] > b - 0.4 && q[0] < b + 3.4) {
      q[0] = b - 0.5;
    }
  }
}

const suelo = (x, z) => (dentro(TERR, x, z) ? piso(z) : altura(x, z));
const agua = [];
const mA = new THREE.MeshLambertMaterial({ color: '#4f7f73', transparent: true, opacity: 0.72 });

// plantas: matas largas al pie del muro, plataneras, tuliperos de flor roja y palmeras gruesas
const VD = ['#3f6b2c', '#5b8a35', '#79a242', '#4c7a30'];

/** Piso de laja, por franjas que suben hacia el sur. */
function texturaLaja(nitidez) {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#7d746b';
  g.fillRect(0, 0, 512, 512);
  const n = 9;
  const w = 512 / n;

  const J = (i, j) => {
    const a = (i + n) % n;
    const b = (j + n) % n;
    return [
      (i + (azar(a * 7.3 + b * 1.9) - 0.5) * 0.75) * w,
      (j + (azar(a * 3.1 + b * 9.7 + 0.4) - 0.5) * 0.75) * w,
    ];
  };

  for (let i = 0; i <= n; i++) {
    for (let j = 0; j <= n; j++) {
      const q = [J(i, j), J(i + 1, j), J(i + 1, j + 1), J(i, j + 1)];
      const m = [0, 1].map(k => (q[0][k] + q[1][k] + q[2][k] + q[3][k]) / 4);
      const f = azar((i % n) * 5 + (j % n) * 11.3);
      g.fillStyle = ['#a99d92', '#b5a9a0', '#9d9086', '#b0a08f', '#a3989a'][Math.floor(f * 5)];
      g.beginPath();
      q.forEach(u => g.lineTo(m[0] + (u[0] - m[0]) * 0.93, m[1] + (u[1] - m[1]) * 0.93));
      g.fill();
    }
  }

  const tx = new THREE.CanvasTexture(c);
  tx.colorSpace = THREE.SRGBColorSpace;
  tx.wrapS = tx.wrapT = THREE.RepeatWrapping;
  tx.anisotropy = nitidez;
  return tx;
}

/** Plataforma de tablas y sus soportes. */
function plataformaYacares(nitidez) {
  const tx = texturaLaja(nitidez);
  const zs = TERR.map(q => q[1]);
  const z0 = Math.min(...zs) + 0.01;
  const z1 = Math.max(...zs) - 0.01;
  for (let i = 0; i < nf; i++) {
    const a = z0 + ((z1 - z0) * i) / nf;
    const b = z0 + ((z1 - z0) * (i + 1)) / nf;
    const [l, r] = corte(a);
    const [L, R] = corte(b);
    losa([
      [l, piso(a), a],
      [r, piso(a), a],
      [R, piso(b), b],
      [L, piso(b), b],
    ]);
    solido(
      [
        [l, a],
        [r, a],
        [R, b],
        [L, b],
      ],
      piso(b),
    );
  }

  losa([
    [612.4, 7, 2228.4], [623.2, 7, 2227.4], [622.8, 7, 2224.6], [612.8, 7, 2225.6],
  ]);
  solido(DESC, 7);
  return tx;
}

/** Muro del borde, baranda de troncos, rampa y gradas. */
function muroYRampaYacares(cuad, barra, p, troncos, amarilla) {
  const pared = (a, b, ya, yb, col = BUR) => {
    const k = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2);
    for (let i = 0; i < k; i++) {
      const u = lerp([...a, ya], [...b, yb], i / k);
      const w = lerp([...a, ya], [...b, yb], (i + 1) / k);
      cuad(
        [u[0], altura(u[0], u[1]) - 0.3, u[1]],
        [w[0], altura(w[0], w[1]) - 0.3, w[1]],
        [w[0], w[2] - 0.06, w[1]],
        [u[0], u[2] - 0.06, u[1]],
        i % 3 ? col : '#632a2d',
      );
      barra([u[0], u[2] - 0.02, u[1]], [w[0], w[2] - 0.02, w[1]], 0.09, CEM, 5);
    }
  };

  TERR.forEach((a, i) => {
    const b = TERR[(i + 1) % TERR.length];
    const ya = piso(a[1]);
    const yb = piso(b[1]);
    pared(a, b, ya, yb);
    if (i === 1) {
      const u = lerp(a, b, 0.3);
      const w = lerp(a, b, 0.6);
      troncos(a, u, 7, 7);
      troncos(w, b, 7, 7);
      const r = -Math.atan2(b[1] - a[1], b[0] - a[0]);

      const hoja = (x, z, r, L) => {
        for (let k = 0; k < 9; k++) {
          const o = ((k + 0.5) * L) / 9;
          p.caja(
            0.09,
            1.25,
            0.04,
            x + Math.cos(r) * o,
            7.08,
            z - Math.sin(r) * o,
            k % 2 ? '#5b3230' : '#63383a',
          );
        }

        for (const h of [0.3, 1]) {
          p.caja(L, 0.09, 0.06, x + (Math.cos(r) * L) / 2, 7 + h, z - (Math.sin(r) * L) / 2, '#4a2826');
        }
      };

      hoja(...u, r - 1.75, 1.3);
      hoja(...w, r - 1.4, 1.3);
    } else {
      troncos(a, b, ya, yb);
    }
  });
  pared(DESC[4], DESC[3], 7, 7);
  pared(DESC[3], DESC[2], 7, 7);
  pared(DESC[0], DESC[4], 7, 7);

  // rampa que baja hacia el sur entre el muro y el pasto, y dos gradas de piedra al norte
  const RP = [
    [2227.3, 623.2], [2231, 622], [2234.5, 620.9], [2238, 619.6], [2241, 618.5],
  ].map(([z, x], i) => [
    x,
    z,
    7 + ((altura(x, z) + 0.06 - 7) * i) / 4,
  ]);

  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 3; j++) {
      const u = lerp(RP[i], RP[i + 1], j / 3);
      const w = lerp(RP[i], RP[i + 1], (j + 1) / 3);
      const a = [din(u[1]), u[1]];
      const b = [din(w[1]), w[1]];
      cuad([a[0], u[2], a[1]], [b[0], w[2], b[1]], [w[0], w[2], w[1]], [u[0], u[2], u[1]], '#c2b9ac');
      solido([a, [u[0], u[1]], [w[0], w[1]], b], (u[2] + w[2]) / 2);
      if (u[2] - altura(u[0], u[1]) > 0.1) {
        pared([u[0], u[1]], [w[0], w[1]], u[2], w[2]);
      }
    }
  }

  amarilla([
    ...RP.slice(1).reverse(),
    [623.1, 2227.4, 7],
    [622.7, 2224.8, 7],
    [620, 2225.05, 7],
    [617.4, 2225.3, 7],
  ]);
  amarilla([
    [612.9, 2228.2, 7],
    [613, 2225.7, 7],
  ]);
  [
    [6.72, 2224.7],
    [6.42, 2223.8],
  ].forEach(([y, z]) => {
    p.caja(3.6, y - 5.8, 1, 615.2, 5.8, z, '#a39a90', 0.1);
    solido(
      [
        [613.4, z - 0.4],
        [617, z - 0.7],
        [617, z + 0.5],
        [613.4, z + 0.7],
      ],
      y,
    );
  });
}

/** Carpas con mástil al centro. */
function velasYacares(p, vela) {
  const mastil = (x, z, y) => {
    const s = suelo(x, z);
    p.cil(0.17, 0.19, Math.min(3, y - s), x, s - 0.1, z, '#dcd9d2', 9);
    if (y - s > 3) {
      p.cil(0.09, 0.1, y - s - 2.8, x, s + 2.8, z, '#c9c6bf', 8);
    }
  };

  for (const [x, z, R, r, col] of [
    [596.5, 2244, 5.2, 0.5, AZ],
    [603.8, 2250, 5, 0.35, CR],
    [604.8, 2240, 5.4, 0.3, AZ],
    [612.2, 2243.4, 4.6, 0.35, CR],
  ]) {
    const y = piso(z) + 3.1;

    const q = [0, 1, 2, 3].map(k => {
      const a = r + (k * PI) / 2 + PI / 4;
      return [x + Math.cos(a) * R * 1.2, y, z + Math.sin(a) * R * 1.2];
    });

    q.forEach(aRampa);
    vela(q, 3, col);
    mastil(x, z, y + 3.3);
    q.forEach(u => mastil(u[0], u[2], y + 0.15));
  }

  for (const [x, z, R, r, col, h] of [
    [612, 2234.6, 4.4, 0.9, CR, 5.4],
    [598, 2237.4, 3.8, 0, OSC, 5],
    [606.8, 2231.6, 3.6, 0.3, AZ, 5.2],
    [617.2, 2231.4, 3.3, 0.6, OSC, 5.4],
  ]) {
    const s = piso(z);

    const q = [0, 1, 2, 3].map(k => {
      const a = r + (k * PI) / 2;
      return [x + Math.cos(a) * R * 1.1, s + (k === 0 ? h : k === 2 ? 3.5 : 2.9), z + Math.sin(a) * R * 1.1];
    });

    q.forEach(aRampa);
    vela(q, 0, col);
    q.forEach(u => mastil(u[0], u[2], u[1] + 0.1));
  }
}

/** Estanques con yacarés, rocas y totora. */
function estanquesYacares(p, troncos, mata, yacare, escena) {
  [
    [600.2, 2246.6, 6.4, 4.2, .5], [606.6, 2236.4, 7, 3.6, .42], [609.4, 2246.6, 4.2, 4.6, .3],
    [597.6, 2239.6, 4, 3, .5],
  ].forEach(([x, z, w, d, r], n) => {
    const q = marco(p, x, z, r);
    const y = piso(z);
    const E = (u, k) => [x + u * Math.cos(r) + k * Math.sin(r), z - u * Math.sin(r) + k * Math.cos(r)];
    for (const [a, b, u, k] of [
      [w, 0.2, 0, d / 2],
      [w, 0.2, 0, -d / 2],
      [0.2, d, w / 2, 0],
      [0.2, d, -w / 2, 0],
    ]) {
      q.caja(a + 0.1, 0.62, b + 0.1, u, y - 0.2, k, BUR);
      q.caja(a + 0.16, 0.06, b + 0.16, u, y + 0.42, k, CEM);
    }

    q.caja(w, 0.16, d, 0, y - 0.05, 0, '#4f6a4a');
    agua.push([x, y + 0.2, z, w - 0.2, d - 0.2, r]);
    const e = [E(-w / 2, -d / 2), E(w / 2, -d / 2), E(w / 2, d / 2), E(-w / 2, d / 2)];
    e.forEach((a, i) => troncos(a, e[(i + 1) % 4], y + 0.42, y + 0.42, 2, 0.6));
    rect(x, z, r, w / 2, d / 2, y + 0.5 - altura(x, z));
    q.caja(w * 0.36, 0.4, d * 0.7, -w * 0.27, y - 0.06, 0, '#a08a66');
    for (let i = 0; i < 4; i++) {
      q.add(
        new THREE.DodecahedronGeometry(0.3 + azar(i + n) * 0.25, 0),
        ['#8b8278', '#9a9086'][i % 2],
        w * (0.32 + azar(i * 3 + n) * 0.1),
        y + 0.2,
        (azar(i * 7 + n) - 0.5) * d * 0.8,
      );
    }

    const t = E(w * 0.36, -d * 0.32);
    mata(t[0], y + 0.2, t[1], 22, 2, 0.55, ['#6f8a45', '#87994f', '#a39a58']);
    const Y1 = E(-w * 0.25, d * 0.08);
    const Y2 = E(w * 0.08, -d * 0.12);
    yacare(Y1[0], y + 0.35, Y1[1], r + 0.5 + n);
    yacare(Y2[0], y + 0.1, Y2[1], r + 2.2 + n * 1.3);
  });
  for (const [x, y, z, w, d, r] of agua) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-PI / 2), mA);
    m.position.set(x, y, z);
    m.rotation.y = r;
    m.name = 'paseo';
    escena.add(m);
  }
}

/** Techo de paja, mamparas y letrero de madera. */
function techoYLetreroYacares(p, escena, mata) {
  {
    const x = 602.4;
    const z = 2241.8;
    const y = piso(z);
    const q = marco(p, x, z, 0.45);
    for (const u of [-1.7, 1.7]) {
      for (const k of [-1, 1]) {
        q.cil(0.07, 0.08, 2.3, u, y - 0.05, k, '#4a352a', 6);
      }
    }

    q.caja(4.2, 0.16, 2.8, 0, y + 2.2, 0, '#6b5636');
    q.caja(4.5, 0.12, 3.1, 0, y + 2.34, 0, '#93804f');
  }

  const L = [
    [591.4, 2242.4],
    [595.4, 2236],
    [600.6, 2234.2],
  ];

  const mv = new THREE.MeshLambertMaterial({
    color: '#bfe0dc',
    transparent: true,
    opacity: 0.34,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  for (let i = 0; i < 2; i++) {
    const a = L[i];
    const b = L[i + 1];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n = Math.round(l / 1.5);
    const r = -Math.atan2(b[1] - a[1], b[0] - a[0]);
    for (let k = 0; k < n; k++) {
      const [x, z] = lerp(a, b, (k + 0.5) / n);
      const y = piso(z);
      const [ex, ez] = lerp(a, b, k / n);
      p.caja(0.08, 2.2, 0.08, ex, y, ez, '#f1f1ee', r);
      p.caja(l / n, 0.07, 0.07, x, y + 2.15, z, '#f1f1ee', r);
      if (k === 1) {
        p.caja(l / n, 2.1, 0.05, x, y, z, '#e9e7e1', r);
      } else {
        const m = new THREE.Mesh(new THREE.PlaneGeometry(l / n - 0.08, 2.05), mv);
        m.position.set(x, y + 1.08, z);
        m.rotation.y = r;
        m.name = 'paseo';
        escena.add(m);
      }

      rect(x, z, r, l / n / 2, 0.06, y + 2.2 - altura(x, z));
    }
  }

  {
    const x = 609.2;
    const z = 2251.6;
    const y = piso(z);
    const q = marco(p, x, z, -0.35);
    q.caja(2, 2.3, 1.7, 0, y - 0.1, 0, '#c9c3b6');
    q.caja(2.2, 0.12, 1.9, 0, y + 2.2, 0, '#b5ae9f');
    q.caja(1.7, 0.35, 1.4, 0, y + 2.3, 0, '#c9c3b6');
    for (const s of [-0.45, 0.45]) {
      q.caja(0.8, 1.7, 0.06, s, y + 0.1, -0.88, '#dedad0');
    }
  }

  [
    [619.9, 2239.8], [618.4, 2243.2], [617.4, 2246], [616, 2249.4], [615.4, 2251], [624.6, 2229.6],
    [624.2, 2231.6], [610.8, 2226.8], [608.6, 2227.6], [606, 2229], [603, 2230.4], [612.6, 2255.4],
  ].forEach(([x, z], i) => {
    mata(x, altura(x, z), z, 26, 1.05 + azar(i) * 0.35, 0.75, VD);
  });
}

/** Plataneras y tuliperos. */
function matasYacares(bananera, p, barra) {
  bananera(613.6, 2257.2, 0.6, 1.15);
  bananera(622.6, 2219.6, 1, 1.2);

  const tulipero = (x, z, r) => {
    const y = altura(x, z);
    const f = [x + Math.cos(r) * 1, y + 3, z - Math.sin(r) * 1];
    barra([x, y - 0.1, z], f, 0.1, '#a89c8a', 7);
    for (const [u, h, k, s] of [
      [.6, 1.2, .5, 1.25], [-.8, 1, -.3, 1.1], [.2, 1.5, -.9, 1.1], [1.4, .8, -.4, .95], [-.1, 1.9, .3, 1],
    ]) {
      barra(f, [f[0] + u, f[1] + h, f[2] + k], 0.05, '#a89c8a', 5);
      p.add(
        new THREE.IcosahedronGeometry(s, 1).scale(1.15, 0.62, 1.15),
        ['#5d8a35', '#6d9a3c', '#4f7b30'][Math.floor(s * 20) % 3],
        f[0] + u,
        f[1] + h,
        f[2] + k,
      );
      for (let i = 0; i < 3; i++) {
        p.add(
          new THREE.SphereGeometry(0.15, 6, 5).scale(1, 0.7, 1),
          '#e2492b',
          f[0] + u + (azar(i + s) - 0.5) * s * 1.6,
          f[1] + h + s * 0.52,
          f[2] + k + (azar(i * 3 + s) - 0.5) * s * 1.6,
        );
      }
    }
  };

  tulipero(618.9, 2244.9, 0.5);
  tulipero(616.9, 2219.9, 2.4);
  tulipero(624.9, 2234, 1.2);
}

/** Palmeras gruesas. */
function palmerasYacares(canaria) {
  canaria(603.6, 2226.6 + 1.2, 0.95);
  canaria(625.5, 2217, 1);
  for (const [x, z, k] of [
    [588.5, 2246, 1.2],
    [592.6, 2253, 1],
    [600.4, 2257.4, 1.25],
    [590, 2238, 0.95],
    [628 - 1.5, 2212, 1.3],
  ]) {
    VERDE.push([x, z, 'palma', k]);
  }

  {
    const x = 611;
    const z = 2224.4;
    const q = Q(x, z);
    q.cil(0.03, 0.03, 1.2, 0, q.y - 0.1, 0, POS, 6);
    q.cil(0.24, 0.18, 0.62, 0, q.y + 0.55, -0.2, '#b02a2a', 12);
  }

  {
    const x = 619;
    const z = 2252.6;
    const q = Q(x, z, 0.48);
    q.caja(0.75, 1, 0.8, 0, q.y + 0.1, 0, '#2f9a4a');
    q.caja(0.82, 0.12, 0.9, 0, q.y + 1.1, 0, '#237a3a');
  }
}

/** Yacarés: terraza elevada de muro burdeo con baranda de troncos, rampa amarilla, velas y estanques. */
export function yacares(escena, nitidez) {
  const p = P(606, 2240);

  const tri = (L, c) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(L.flat(), 3));
    p.add(g, c);
  };

  const cuad = (a, b, c, d, col) => tri([a, b, c, a, c, d], col);

  const barra = (a, b, r, c, s = 6) => {
    const A = new THREE.Vector3(...a);
    const D = new THREE.Vector3(...b).sub(A);
    const L = D.length();

    const g = new THREE.CylinderGeometry(r, r, L, s)
      .translate(0, L / 2, 0)
      .applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), D.normalize()))
      .translate(...a);

    p.add(g, c);
  };

  const troncos = (a, b, ya, yb, n = 4, H = 1.12) => {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const k = Math.max(1, Math.round(L / 1.9));
    for (let i = 0; i <= k; i++) {
      const [x, z, y] = lerp([...a, ya], [...b, yb], i / k);
      p.cil(0.075, 0.085, H + 0.22, x, y - 0.1, z, POS, 6);
      if (i === k) {
        break;
      }

      const c = lerp([...a, ya], [...b, yb], (i + 1) / k);
      for (let j = 0; j < n; j++) {
        const h = H - 0.06 - (j * (H - 0.2)) / n;
        barra([x, y + h, z], [c[0], c[2] + h, c[1]], 0.052, j % 2 ? '#5a3833' : LOG);
        p.add(
          new THREE.TorusGeometry(0.085, 0.028, 4, 7),
          '#3a2623',
          x,
          y + h,
          z,
          -Math.atan2(b[1] - a[1], b[0] - a[0]) + PI / 2,
        );
      }
    }

    cerco(a, b, ya, yb);
  };

  const amarilla = L => {
    L.forEach((a, i) => {
      barra([a[0], a[2] - 0.25, a[1]], [a[0], a[2] + 0.98, a[1]], 0.045, AMA);
      const b = L[i + 1];
      if (!b) {
        return;
      }

      for (const h of [0.98, 0.6]) {
        barra([a[0], a[2] + h, a[1]], [b[0], b[2] + h, b[1]], h > 0.9 ? 0.045 : 0.03, AMA);
      }

      cerco(a, b, a[2] - 0.1, b[2] - 0.1);
    });
  };

  const tx = plataformaYacares(nitidez);
  muroYRampaYacares(cuad, barra, p, troncos, amarilla);
  const mp = new THREE.Mesh(
    new THREE.BufferGeometry(),
    new THREE.MeshLambertMaterial({ map: tx, side: THREE.DoubleSide }),
  );
  mp.geometry.setAttribute('position', new THREE.Float32BufferAttribute(V, 3));
  mp.geometry.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
  mp.geometry.computeVertexNormals();
  mp.receiveShadow = true;
  mp.name = 'paseo';
  escena.add(mp);

  // velas: carpas con mástil al centro y triángulos tensados
  const vela = (Q4, cima, col) => {
    const n = 8;
    const C0 = [0, 1, 2].map(k => Q4.reduce((s, q) => s + q[k], 0) / 4);

    const pt = (i, j) => {
      const u = i / n;
      const w = j / n;
      const q = lerp(lerp(Q4[0], Q4[1], u), lerp(Q4[3], Q4[2], u), w);
      const e = 0.2 * (Math.sin(PI * u) * (2 * w - 1) ** 2 + Math.sin(PI * w) * (2 * u - 1) ** 2);
      const m = lerp(q, C0, e);
      if (cima) {
        m[1] += cima * Math.max(0, 1 - Math.max(Math.abs(2 * u - 1), Math.abs(2 * w - 1))) ** 1.7;
      }

      return m;
    };

    const L = [];
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        const a = pt(i, j);
        const b = pt(i + 1, j);
        const d = pt(i + 1, j + 1);
        const e = pt(i, j + 1);
        L.push(a, b, d, a, d, e);
      }
    }

    tri(L, col);
  };

  velasYacares(p, vela);

  // estanques con yacarés, rocas y totora
  const mata = (x, y, z, n, h, a, col) => {
    for (let i = 0; i < n; i++) {
      const t = i * 2.4 + x;
      const k = h * (0.7 + azar(i + z) * 0.5);
      const e = a * (0.5 + azar(i * 3 + x));
      const dx = Math.cos(t);
      const dz = Math.sin(t);
      const w = 0.03 + h * 0.035;
      const m = [x + dx * e * 0.45, y + k * 0.72, z + dz * e * 0.45];
      const f = [x + dx * e * 1.1, y + k * (a > 0.5 ? 0.8 : 1), z + dz * e * 1.1];
      const o = [x + dx * 0.06, y - 0.1, z + dz * 0.06];
      tri(
        [
          [o[0] - dz * w, o[1], o[2] + dx * w],
          [o[0] + dz * w, o[1], o[2] - dx * w],
          [m[0] + dz * w, m[1], m[2] - dx * w],
          [o[0] - dz * w, o[1], o[2] + dx * w],
          [m[0] + dz * w, m[1], m[2] - dx * w],
          [m[0] - dz * w, m[1], m[2] + dx * w],
          [m[0] - dz * w, m[1], m[2] + dx * w],
          [m[0] + dz * w, m[1], m[2] - dx * w],
          f,
        ],
        col[i % col.length],
      );
    }
  };

  const yacare = (x, y, z, r) => {
    const q = marco(p, x, z, r);
    const O = '#56603a';
    const O2 = '#454d2e';
    q.add(new THREE.SphereGeometry(0.2, 9, 7).scale(2.9, 0.62, 1), O, 0, y + 0.15, 0);
    q.caja(0.42, 0.12, 0.24, 0.68, y + 0.08, 0, O);
    q.caja(0.46, 0.07, 0.15, 1.02, y + 0.08, 0, O);
    q.caja(0.44, 0.04, 0.13, 1.01, y + 0.04, 0, '#c9bf94');
    for (const s of [-1, 1]) {
      q.add(new THREE.SphereGeometry(0.045, 6, 5), '#d9b23a', 0.66, y + 0.22, s * 0.08);
      for (const u of [-0.3, 0.34]) {
        q.caja(0.12, 0.07, 0.26, u, y, s * 0.24, O2);
        q.caja(0.16, 0.04, 0.08, u + 0.06, y, s * 0.37, O2);
      }
    }

    [
      [-0.72, 0.2, 0.16], [-1, 0.15, 0.12], [-1.27, 0.1, 0.08], [-1.5, 0.06, 0.05],
    ].forEach(([u, d, h], i) =>
      q.caja(0.32, h, d, u, y + 0.04, Math.sin(i * 0.9 + x) * 0.06 * i, O),
    );
    for (let i = 0; i < 13; i++) {
      q.caja(0.07, 0.05, 0.05, 0.42 - i * 0.13, y + (i < 7 ? 0.26 : 0.2 - (i - 7) * 0.02), 0, O2);
    }
  };

  estanquesYacares(p, troncos, mata, yacare, escena);
  techoYLetreroYacares(p, escena, mata);

  const bananera = (x, z, r, k = 1) => {
    const y = altura(x, z);
    p.cil(0.16, 0.24, 0.9, x, y - 0.1, z, '#7a6a48', 8);
    for (let i = 0; i < 9; i++) {
      const t = (i - 4) * 0.26;
      const ux = Math.cos(r) * Math.sin(t);
      const uz = -Math.sin(r) * Math.sin(t);
      const up = Math.cos(t);
      const at = l => [x + ux * l, y + 0.7 + up * l, z + uz * l + 0.05 * (i % 3)];
      const a = 1.7 * k;
      const b = (3.5 + (i % 3) * 0.25) * k;
      barra([x, y + 0.6, z], at(a), 0.05, '#9db05a', 5);
      const px = Math.cos(r) * Math.cos(t);
      const pz = -Math.sin(r) * Math.cos(t);
      const py = -Math.sin(t);
      const W = 0.34 * k;

      const o = (l, w) => {
        const q = at(l);
        return [q[0] + px * w, q[1] + py * w, q[2] + pz * w];
      };

      const m = (a + b) / 2;
      const col = ['#6f9a3a', '#5f8c34', '#8aa845', '#a88a45'][i === 0 || i === 8 ? 3 : i % 3];
      tri([o(a, 0), o(m, W), o(m, 0), o(m, W), o(b, 0), o(m, 0)], col);
      tri([o(a, 0), o(m, 0), o(m, -W), o(m, -W), o(m, 0), o(b, 0)], '#557f30');
    }
  };

  matasYacares(bananera, p, barra);

  const canaria = (x, z, k = 1) => {
    const y = altura(x, z);
    const h = 3.6 * k;
    p.cil(0.5 * k, 0.62 * k, h, x, y - 0.1, z, '#8b765c', 10);
    for (let j = 0; j < 9; j++) {
      p.add(
        new THREE.TorusGeometry(0.56 * k, 0.06, 4, 9).rotateX(PI / 2),
        j % 2 ? '#6f5c47' : '#9d876b',
        x,
        y + 0.3 + j * 0.4 * k,
        z,
      );
    }

    p.add(new THREE.SphereGeometry(0.72 * k, 9, 7), '#7a6a45', x, y + h, z);
    for (let i = 0; i < 34; i++) {
      const t = i * 2.4;
      const e = 0.95 - (i % 5) * 0.32;
      const L = 3.7 * k;
      const dx = Math.cos(t);
      const dz = Math.sin(t);
      let a = null;
      for (let s = 0; s <= 5; s++) {
        const f = s / 5;
        const l = L * f * Math.cos(e * (1 - f * 0.4));
        const hh = L * Math.sin(e) * f - 1.9 * k * f * f;
        const w = 0.42 * k * Math.sin(PI * (0.12 + f * 0.86));
        const m = [x + dx * l, y + h + hh, z + dz * l];

        const b = [
          [m[0] - dz * w, m[1] - w * 0.45, m[2] + dx * w],
          m,
          [m[0] + dz * w, m[1] - w * 0.45, m[2] - dx * w],
        ];

        if (a) {
          const col = i % 5 === 4 ? '#7d7a45' : ['#3f6a35', '#4d7a3c'][i % 2];
          cuad(a[0], b[0], b[1], a[1], col);
          cuad(a[1], b[1], b[2], a[2], col);
        }

        a = b;
      }
    }
  };

  palmerasYacares(canaria);
}
