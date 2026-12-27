// Mazda Demio, por generación.
import { THREE } from '../nucleo/motor3d.js';
import { Pieza } from '../nucleo/pieza.js';
import { acotar, PI } from '../nucleo/utilidades.js';
import { calcosDeportivos } from './demio-calcos.js';
import { GENERACIONES } from './demio-generaciones.js';

const N = '#141f26';
const G = '#17191b';

function sua(a, b, v) {
  const t = acotar((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
}

// curva suave por puntos [z, valor], de adelante hacia atrás
const cur = L => z => {
  if (z >= L[0][0]) {
    return L[0][1];
  }

  const n = L.length;
  if (z <= L[n - 1][0]) {
    return L[n - 1][1];
  }

  let i = 0;
  while (L[i + 1][0] > z) {
    i++;
  }

  const a = L[Math.max(0, i - 1)];
  const b = L[i];
  const c = L[i + 1];
  const d = L[Math.min(n - 1, i + 2)];
  const h = c[0] - b[0];
  const t = (z - b[0]) / h;
  const k0 = i ? (c[1] - a[1]) / (c[0] - a[0]) : (c[1] - b[1]) / h;
  const k1 = i + 2 < n ? (d[1] - b[1]) / (d[0] - b[0]) : (c[1] - b[1]) / h;
  const t2 = t * t;
  const t3 = t2 * t;
  return (
    (2 * t3 - 3 * t2 + 1) * b[1] + (t3 - 2 * t2 + t) * h * k0 + (-2 * t3 + 3 * t2) * c[1] + (t3 - t2) * h * k1
  );
};

const cache = {};

const SEC = [
  [0, 0], [.9, 0], [.965, .1], [.99, .26], [1, .45], [.995, .66], [.975, .82], [.935, .925], [.86, .985],
  [.6, 1.012], [.3, 1.022], [0, 1.026],
];

/** Parachoques y faldones. */
function parachoques(g, S, pol) {
  pol(
    0,
    [
      [-0.17, 0.4], [0.17, 0.4], [0.17, 0.5], [-0.17, 0.5],
    ].map(([x, y]) => [
      x,
      y - (g === 'dj' ? 0.0 : g === 'de' ? 0.05 : -(S.py || 0.04)),
    ]),
    3,
    1,
    '#eceae2',
    0,
    0.048,
  );
  pol(
    PI,
    [
      [-0.17, 0.53], [0.17, 0.53], [0.17, 0.63], [-0.17, 0.63],
    ].map(([x, y]) => [x, y + (S.caja ? 0.3 : 0)]),
    3,
    1,
    '#eceae2',
    0,
    0.02,
  );
}

/** Pasos de rueda. */
function pasosDeRueda(S, Ra, malla, pega) {
  for (const s of [-1, 1]) {
    for (const w of S.ejes) {
      malla(
        18,
        1,
        (i, j) => {
          const an = -0.28 + i * (PI + 0.56);
          const r = Ra - 0.006 + j * 0.034;

          const q = pega(
            (s * PI) / 2,
            -s * (w + Math.cos(an) * (Ra + 0.05)),
            S.rr + Math.sin(an) * (Ra + 0.05),
            0.006,
          );

          return [q[0] - (j ? 0 : s * 0.03), S.rr + Math.sin(an) * r, w + Math.cos(an) * r];
        },
        'col',
        0,
        s < 0,
      );
    }
  }
}

/** Focos delanteros y traseros. */
function faros(g, S, banda) {
  for (const s of [-1, 1]) {
    const A = (s * PI) / 2;
    const F = L => L.map(([z, y]) => [-s * z, y + (S.dy || 0)]);
    const [zf, zm, zr] = S.zd || [g === 'dj' ? 0.72 : 0.74, -0.42, -1.02];
    banda(
      A,
      F([
        [zf, 0.95],
        [zf + 0.02, 0.6],
        [zf - 0.06, 0.3],
      ]),
      0.005,
      '#0b0c0d',
      0,
      0.004,
    );
    banda(
      A,
      F([
        [zm, 0.97],
        [zm, 0.6],
        [zm + 0.02, 0.3],
      ]),
      0.005,
      '#0b0c0d',
      0,
      0.004,
    );
    banda(
      A,
      F([
        [zr - 0.16, 1.02],
        [zr - 0.02, 0.76],
        [zr + 0.12, 0.55],
        [zr + 0.2, 0.3],
      ]),
      0.005,
      '#0b0c0d',
      0,
      0.004,
    );
    banda(
      A,
      F([
        [zf - 0.06, 0.3],
        [zm, 0.295],
        [zr + 0.2, 0.3],
      ]),
      0.012,
      '#101213',
      0,
      0.006,
    );
  }
}

/** Ejes y piso. */
function bajos(g, S, anc, Ra, P) {
  const p = new Pieza();
  for (const w of S.ejes) {
    for (const s of [-1, 1]) {
      p.add(
        new THREE.CylinderGeometry(Ra + 0.01, Ra + 0.01, 0.26, 16).rotateZ(PI / 2),
        '#0c0d0e',
        s * (anc(w) - 0.3),
        S.rr + 0.005,
        w,
      );
    }
  }

  p.caja(S.by ? 1.1 : 1.3, 0.14, S.l - 0.9, 0, S.by || 0.2, 0, G);
  for (const s of [-1, 1]) {
    for (const z of [zmango(g, 0), zmango(g, 1)]) {
      const x = anc(z) * 0.985;
      p.add(
        new THREE.SphereGeometry(0.05, 9, 6).scale(0.35, 0.42, 1.9),
        'white',
        s * (x + 0.012),
        0.87 + (S.dy || 0) + (z < -0.6 ? 0.03 : 0),
        z,
      );
    }
  }

  P.push({ q: p.geo(), col: 'suyo', tipo: 0 });
}

/** Techo, antena y alerón. */
function techo(g, S, a, tec, P, bel, wb) {
  const y = tec(S.zC) - 0.005;
  const s = new Pieza();
  s.add(new THREE.BoxGeometry(1.02, 0.03, 0.2), '#fff', 0, y + 0.012, S.zC - 0.08, 0, -0.12);
  if (g[0] === 'd') {
    P.push({ q: s.geo(), col: 'col', tipo: 0 });
  }

  const r = new Pieza();
  r.add(new THREE.BoxGeometry(0.24, 0.024, 0.02), '#f00', 0, y - 0.012, S.zC - 0.19);
  if (g[0] === 'd') {
    P.push({ q: r.geo(), col: '#d3121a', tipo: 2 });
  }

  const n = new Pieza();
  n.add(
    new THREE.CylinderGeometry(0.006, 0.01, 0.24, 6),
    G,
    0,
    tec(S.za || -1.15) + 0.13,
    S.za || (g === 'cu' ? 0.1 : -1.2),
    0,
    -0.7,
  );
  if (g !== 'hx') {
    n.add(new THREE.BoxGeometry(0.34, 0.014, 0.018), G, 0.1, tec(-1.72) + 0.02, -1.8, 0, 0, 0.16);
  }

  if (g === 'dj') {
    n.add(
      new THREE.CylinderGeometry(0.034, 0.034, 0.14, 12).rotateX(PI / 2),
      '#a9afb2',
      0.44,
      0.27,
      -a + 0.14,
    );
  }

  P.push({ q: n.geo(), col: 'suyo', tipo: 0 });
  for (const k of [-1, 1]) {
    const e = new Pieza();
    e.add(
      new THREE.SphereGeometry(0.1, 10, 7).scale(1.12, 0.74, 0.72),
      '#fff',
      k * (wb(S.ze || 0.62) + 0.17),
      bel(S.ze || 0.62) + 0.1,
      S.ze || 0.62,
      k * 0.18,
    );
    P.push({ q: e.geo(), col: 'col', tipo: 0 });
    const b = new Pieza();
    b.caja(
      0.12,
      0.035,
      0.07,
      k * (wb(S.ze || 0.62) + 0.05),
      bel(S.ze || 0.62) + 0.035,
      (S.ze || 0.62) + 0.01,
      G,
    );
    b.add(
      new THREE.CircleGeometry(0.075, 14).scale(1.25, 0.8, 1).rotateY(PI),
      '#7e9099',
      k * (wb(S.ze || 0.62) + 0.17),
      bel(S.ze || 0.62) + 0.1,
      (S.ze || 0.62) - 0.075,
      k * 0.1,
    );
    P.push({ q: b.geo(), col: 'suyo', tipo: 0 });
  }
}

function base(g) {
  // casco, cabina y calcos; la pintura se marca aparte para poder cambiarla
  if (cache[g]) {
    return cache[g];
  }

  const S = GENERACIONES[g];
  const a = S.l / 2;
  const sup = cur(S.sup);
  const inf = cur(S.inf);
  const anc = cur(S.anc);
  const tec = cur(S.techo);
  const aT = cur(S.ancT);
  const Ra = S.rr + 0.065;
  const P = []; // P: { geo, col, tipo }

  const pon = (v, I, col, tipo = 0, liso = 1) => {
    let q = new THREE.BufferGeometry();
    q.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
    q.setIndex(I);
    if (liso) {
      q.computeVertexNormals();
    }

    q = q.toNonIndexed();
    if (!liso) {
      q.computeVertexNormals();
    }

    P.push({ q, col, tipo });
    return q;
  };

  const malla = (n, m, f, col, tipo, inv) => {
    const v = [];
    const I = [];
    for (let i = 0; i <= n; i++) {
      for (let j = 0; j <= m; j++) {
        v.push(...f(i / n, j / m));
      }
    }

    for (let i = 0; i < n; i++) {
      for (let j = 0; j < m; j++) {
        const A = i * (m + 1) + j;
        const B = A + 1;
        const C = A + m + 1;
        const D = C + 1;
        if (inv) {
          I.push(A, C, B, B, C, D);
        } else {
          I.push(A, B, C, B, D, C);
        }
      }
    }

    return pon(v, I, col, tipo);
  };

  // casco: secciones a lo largo con hombros, panza y pasos de rueda recortados
  const Z = [];
  for (let i = 0; i <= 26; i++) {
    const u = i / 26;

    const e =
      u < 0.1
        ? 0.1 * Math.sin(((u / 0.1) * PI) / 2 - PI / 2) + 0.1
        : u > 0.9
          ? 0.9 + 0.1 * Math.sin((((u - 0.9) / 0.1) * PI) / 2)
          : u;

    Z.push(a - e * S.l);
  }

  for (const w of S.ejes) {
    for (const c of [1.06, 1, 0.93, 0.8, 0.6, 0.35, 0.1, -0.15, -0.4, -0.65, -0.83, -0.94, -1, -1.06]) {
      Z.push(w + c * Ra);
    }
  }

  if (S.caja) {
    Z.push(S.caja[0], S.caja[0] - 0.02, S.caja[1], S.caja[1] + 0.02, -2.6, -2.632);
  }

  Z.sort((p, q) => q - p);
  for (let i = Z.length - 2; i > 0; i--) {
    if (Z[i] - Z[i + 1] < 0.012 || Z[i - 1] - Z[i] < 0.004) {
      Z.splice(i, 1);
    }
  }

  const M = SEC.length - 1;
  const v = [];
  const I = [];
  for (const z of Z) {
    const y0 = inf(z);
    const y1 = sup(z);
    const W = anc(z);
    for (let j = -M; j <= M; j++) {
      let [e, h] = SEC[Math.abs(j)];
      const s = Math.sign(j) || 1;
      const K = Math.abs(j);
      const cj = S.caja && z < S.caja[0] && z > S.caja[1] && K > 7;
      if (cj) {
        [e, h] = K === 8 ? [0.88, 1.0] : [[0.85, 0.42, 0][K - 9], 1];
      }

      const x = e * W * s;
      let y = cj && K > 8 ? S.caja[2] : y0 + (y1 - y0) * h;
      let zz = z;
      const kf = sua(S.kz || (S.kn ? 1.5 : 1.15), a, z);
      const kt = sua(-1.2, -a, z);
      zz -= kf * (S.kn || 0.34) * Math.abs(e) ** 2.6 - kt * (S.kt || 0.2) * Math.abs(e) ** 3;
      for (const w of S.ejes) {
        const dz = zz - w;
        const dy = y - S.rr;
        const d = Math.hypot(dz, dy);
        if (d < Ra && Math.abs(e) > 0.55 && !cj) {
          if (dy < 0) {
            zz = w + (Math.sign(dz) || 1) * Math.sqrt(Ra * Ra - dy * dy);
          } else {
            const an = Math.atan2(dy, dz);
            zz = w + Math.cos(an) * Ra;
            y = S.rr + Math.sin(an) * Ra;
          }
        }
      }

      v.push(x, y, zz);
    }
  }

  const m = 2 * M + 1;
  for (let i = 0; i < Z.length - 1; i++) {
    for (let j = 0; j < m - 1; j++) {
      const A = i * m + j;
      const B = A + 1;
      const C = A + m;
      const D = C + 1;
      I.push(A, C, B, B, C, D);
    }
  }

  const c0 = v.length / 3;
  v.push(0, 0.48, a, 0, 0.56, -a);
  for (let j = 0; j < m - 1; j++) {
    I.push(c0, j, j + 1);
    const k = (Z.length - 1) * m;
    I.push(c0 + 1, k + j + 1, k + j);
  }

  const casco = pon(v, I, 'col');
  // cabina
  const bel = z => sup(z) - 0.012;
  const wb = z => anc(acotar(z, -1.55, 1.1)) * (S.kb || 0.925);
  const z0 = S.zA;
  const z1 = S.techo.at(-1)[0];

  const lado = (z, t, s, o = 0) => {
    const y1 = tec(z);
    const y0 = Math.min(bel(z), y1);
    const w0 = aT(z);
    const w1 = wb(z);
    const k = acotar((y1 - y0) / 0.42, 0, 1);
    const x = w1 + (w0 - w1) * (1 - t) ** 1.15 * k;
    return [s * (x + o), y0 + (y1 - y0) * (1 - t) + o * 0.3, z + mete(z, x)];
  };

  const mete = (z, x) => sua(-1.2, -a, z) * (S.kt ? 0.12 : 0.24) * (x / 0.82) ** 3;

  const arriba = (za, zb, n, col, o = 0, m0 = 1) =>
    malla(
      n,
      7,
      (i, j) => {
        const z = za + (zb - za) * i;
        const u = m0.length ? m0[0] + (m0[1] - m0[0]) * j : (j * 2 - 1) * m0;
        const [x, y] = lado(z, 0, 1);
        return [
          x * u,
          y + (1 - u * u) * 0.035 + o,
          z -
            o * 1.6 +
            mete(z, Math.abs(x * u)) +
            (1 - u * u) *
              (z > S.zB ? 0.09 : z < S.zC ? -0.05 : 0) *
              sua(0, 0.15, Math.abs(z - (z > S.zB ? S.zB : S.zC))),
        ];
      },
      col,
      0,
      0,
    );

  const ZS = [
    [z0, S.zB, 8],
    [S.zB, S.zC, 7],
    [S.zC, z1, 8],
  ]
    .flatMap(([p, q, n]) => Array.from({ length: n }, (_, i) => p + ((q - p) * i) / n))
    .concat(z1);

  arriba(z0, S.zB, 8, N);
  arriba(S.zB, S.zC, 7, 'col');
  arriba(S.zC, z1, 8, 'col');
  arriba(
    S.zC - 0.035,
    z1 + (g === 'cu' ? 0.012 : 0.06),
    8,
    N,
    g === 'cu' ? 0.022 : 0.007,
    g === 'cu' ? [-0.74, 1] : 0.84,
  );
  if (g === 'cu') {
    malla(8, 5, (i, j) => lado(-1.4 + (z1 + 0.06 + 1.4) * i, 0.15 + j * 0.77, 1, 0.008), N, 0, 0);
  }

  for (const s of [-1, 1]) {
    malla(ZS.length - 1, 4, (i, j) => lado(ZS[Math.round(i * (ZS.length - 1))], j, s), 'col', 0, s < 0);

    const vent = (q, col, o, e = 0) =>
      malla(
        9,
        4,
        (i, j) => {
          const t = q[0][2] - e + ((S.vb || 0.98) + e * 0.6 - q[0][2] + e) * j;
          const t2 = q[1][2] - e * 0.5 + ((S.vb || 0.98) + e * 0.6 - q[1][2] + e * 0.5) * j;
          const zf = q[0][0] + e + (q[0][1] - q[0][0]) * (1 - j);
          const zr = q[1][0] - e + (q[1][1] - q[1][0]) * (g ? (j < 0.5 ? 0 : 0) : 0);
          const z = zf + (zr - zf) * i;
          return lado(z, t + (t2 - t) * i, s, o);
        },
        col,
        0,
        s < 0,
      );

    vent(
      [
        [S.v1[0][0] + 0.1, S.v1[0][1] - 0.12, 0.12],
        [S.v2[1][0] - 0.03, 0, 0.15],
      ],
      '#0c0e0f',
      0.004,
    );
    vent(
      [
        [S.v1[0][0] + 0.02, S.v1[0][1] - 0.22, 0.19],
        [S.v1[1][0], 0, 0.17],
      ],
      N,
      0.008,
    );
    vent(
      [
        [S.v2[0][0], S.v2[0][1], 0.19],
        [S.v2[1][0], 0, 0.23],
      ],
      N,
      0.008,
    );
  }

  // calcos pegados a la carrocería: se proyectan desde afuera
  const cp = casco.attributes.position.array;
  const cubo = Array.from({ length: 80 }, () => []);
  for (let i = 0; i < cp.length; i += 9) {
    const A = Math.min(cp[i + 1], cp[i + 4], cp[i + 7]);
    const B = Math.max(cp[i + 1], cp[i + 4], cp[i + 7]);
    for (let k = Math.max(0, Math.floor(A * 40)); k <= Math.min(79, Math.floor(B * 40)); k++) {
      cubo[k].push(i);
    }
  }

  // rayo horizontal contra el casco: a la altura y, cada triángulo se corta en un segmento
  const toca = (ox, oz, dx, dz, y) => {
    let t = 1e9;
    for (const i of cubo[acotar(Math.floor(y * 40), 0, 79)]) {
      const s = [];
      for (let e = 0; e < 3; e++) {
        const a = i + e * 3;
        const b = i + ((e + 1) % 3) * 3;
        const ya = cp[a + 1] - y;
        const yb = cp[b + 1] - y;
        if (ya * yb < 0 || (ya === 0) !== (yb === 0)) {
          const k = ya / (ya - yb);
          s.push([cp[a] + (cp[b] - cp[a]) * k, cp[a + 2] + (cp[b + 2] - cp[a + 2]) * k]);
        }
      }

      if (s.length < 2) {
        continue;
      }

      const [p, q] = s;
      const ex = q[0] - p[0];
      const ez = q[1] - p[1];
      const D = dx * ez - dz * ex;
      if (Math.abs(D) < 1e-9) {
        continue;
      }

      const wx = p[0] - ox;
      const wz = p[1] - oz;
      const k = (wx * ez - wz * ex) / D;
      const u = (wx * dz - wz * dx) / D;
      if (k > 0 && u >= -0.001 && u <= 1.001 && k < t) {
        t = k;
      }
    }

    return t < 1e9 ? t : null;
  };

  const pega = (an, h, y, o) => {
    const s = Math.sin(an);
    const c = Math.cos(an);
    const esq = Math.abs(s * c) > 0.1;
    const px = esq ? Math.sign(s) * 0.6 : 0;
    const pz = esq ? Math.sign(c) * (a - 0.28) : 0;
    const ox = px + s * 5 + c * h;
    const oz = pz + c * 5 - s * h;
    const k = toca(ox, oz, -s, -c, y) ?? 4.2;
    return [ox - s * (k - o), y, oz - c * (k - o)];
  };

  const calco = (an, f, n, k, col, tipo = 0, o = 0.008) =>
    malla(n, k, (i, j) => pega(an, ...f(i, j), o), col, tipo, 1);

  const pol = (an, q, n, k, col, tipo, o) =>
    calco(
      an,
      (i, j) =>
        [0, 1].map(e => (q[0][e] * (1 - i) + q[1][e] * i) * (1 - j) + (q[3][e] * (1 - i) + q[2][e] * i) * j),
      n,
      k,
      col,
      tipo,
      o,
    );

  const banda = (an, L, r, col, tipo, o = 0.012) => {
    for (let i = 1; i < L.length; i++) {
      const [p, q] = [L[i - 1], L[i]];
      const d = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const nx = (-(q[1] - p[1]) / d) * r;
      const ny = ((q[0] - p[0]) / d) * r;
      pol(
        an,
        [
          [p[0] - nx, p[1] - ny],
          [q[0] - nx, q[1] - ny],
          [q[0] + nx, q[1] + ny],
          [p[0] + nx, p[1] + ny],
        ],
        3,
        1,
        col,
        tipo,
        o,
      );
    }
  };

  calcosDeportivos(g, a, P, pega, calco, pol, banda);
  parachoques(g, S, pol);
  pasosDeRueda(S, Ra, malla, pega);
  faros(g, S, banda);
  bajos(g, S, anc, Ra, P);
  techo(g, S, a, tec, P, bel, wb);
  return (cache[g] = P);
}

const zmango = (g, i) => (GENERACIONES[g].zm || [-0.22, -0.86])[i];

export function carroceriaDemio(g, col) {
  const L = [0, 1, 2].map(() => ({ P: [], N: [], C: [] }));
  const k = new THREE.Color();
  const osc = new THREE.Color(col).multiplyScalar(0.72);
  for (const { q, col: c, tipo } of base(g)) {
    const o = L[tipo];
    const n = q.attributes.position.count;
    for (const v of q.attributes.position.array) {
      o.P.push(v);
    }

    for (const v of q.attributes.normal.array) {
      o.N.push(v);
    }

    if (c === 'suyo') {
      const w = new THREE.Color('white');
      const A = q.attributes.color.array;
      const m = new THREE.Color(col);
      for (let i = 0; i < n; i++) {
        const b = A[i * 3] === w.r && A[i * 3 + 1] === w.g;
        o.C.push(...(b ? [m.r, m.g, m.b] : [A[i * 3], A[i * 3 + 1], A[i * 3 + 2]]));
      }
    } else {
      if (c === 'col') {
        k.set(col);
      } else if (c === 'osc') {
        k.copy(osc);
      } else {
        k.set(c);
      }

      for (let i = 0; i < n; i++) {
        o.C.push(k.r, k.g, k.b);
      }
    }
  }

  return L.map(o => {
    const b = new THREE.BufferGeometry();
    for (const [n, a] of [
      ['position', o.P],
      ['normal', o.N],
      ['color', o.C],
    ]) {
      b.setAttribute(n, new THREE.Float32BufferAttribute(a, 3));
    }

    return b;
  });
}

// llantas: cinco pares de rayos de dos tonos (Sport) y cinco aspas anchas (la anterior)
export const ruedaDemio = Object.fromEntries(
  ['dj', 'de', 'cu', 'hx'].map(g => {
    const p = new Pieza();
    const pl = '#d6dadc';
    p.add(new THREE.CylinderGeometry(1, 1, 0.62, 26).rotateZ(PI / 2), '#17181a');
    p.add(new THREE.CylinderGeometry(0.74, 0.74, 0.645, 26).rotateZ(PI / 2), g === 'dj' ? '#c5cacc' : pl);
    if (g === 'hx') {
      for (let i = 0; i < 6; i++) {
        for (const s of [-1, 1]) {
          p.add(
            new THREE.BoxGeometry(0.69, 0.58, 0.1).translate(0, 0.4, 0).rotateX(s * 0.15 + (i * PI) / 3),
            pl,
          );
        }
      }
    }

    if (g === 'cu') {
      for (let i = 0; i < 8; i++) {
        p.add(new THREE.BoxGeometry(0.69, 0.6, 0.13).translate(0, 0.4, 0).rotateX((i * PI) / 4), pl);
      }
    }

    p.add(new THREE.CylinderGeometry(0.69, 0.69, 0.655, 26).rotateZ(PI / 2), '#0f1112');
    for (let i = 0; i < 5; i++) {
      const a = (i * 2 * PI) / 5;
      if (g === 'dj') {
        for (const s of [-1, 1]) {
          p.add(
            new THREE.BoxGeometry(0.69, 0.56, 0.085)
              .translate(0, 0.42, 0)
              .rotateX(s * 0.16)
              .translate(0, 0, s * 0.05)
              .rotateX(a),
            pl,
          );
          p.add(
            new THREE.BoxGeometry(0.675, 0.5, 0.1)
              .translate(0, 0.4, 0)
              .rotateX(s * 0.16)
              .translate(0, 0, s * 0.0)
              .rotateX(a),
            '#24282a',
          );
        }
      } else if (g === 'de') {
        p.add(new THREE.BoxGeometry(0.69, 0.6, 0.24).translate(0, 0.4, 0).rotateX(a), pl);
      }
    }

    p.add(new THREE.CylinderGeometry(0.17, 0.17, 0.72, 14).rotateZ(PI / 2), g === 'dj' ? '#24282a' : pl);
    p.add(new THREE.CylinderGeometry(0.09, 0.09, 0.74, 12).rotateZ(PI / 2), '#8d9294');
    return [g, p.geo()];
  }),
);
