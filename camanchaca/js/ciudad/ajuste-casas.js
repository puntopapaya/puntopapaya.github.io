// Saca de la calzada las casas que la pisan y completa los frentes vacíos.
import { linea } from '../zonas/baquedano/trazado.js';
import { ciudad } from './datos.js';

const orden = { movidas: 0, fuera: 0 };
const G = 40;
const R = new Map();
const K = (i, j) => i + j * 10000;

function cerca(x, z, m) {
  let best = null;
  let D = 0;
  for (const s of R.get(K(Math.floor(x / G), Math.floor(z / G))) || []) {
    const t = Math.max(0, Math.min(1, ((x - s.a[0]) * s.dx + (z - s.a[1]) * s.dz) / s.l2));
    const qx = s.a[0] + s.dx * t;
    const qz = s.a[1] + s.dz * t;
    const d = Math.hypot(x - qx, z - qz);
    const p = s.w + m - d;
    if (p > D) {
      D = p;
      best = { s, qx, qz, p };
    }
  }

  return best;
}

function area(q) {
  let a = 0;
  q.forEach((u, i) => {
    const w = q[(i + 1) % q.length];
    a += u[0] * w[1] - w[0] * u[1];
  });
  return Math.abs(a / 2);
}

function pisa(q, m) {
  for (let i = 0; i < q.length; i++) {
    const a = q[i];
    const b = q[(i + 1) % q.length];
    const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.5));
    for (let j = 0; j < n; j++) {
      if (cerca(a[0] + ((b[0] - a[0]) * j) / n, a[1] + ((b[1] - a[1]) * j) / n, m)) {
        return true;
      }
    }
  }

  return false;
}

function dentro(x, z, q) {
  let r = false;
  for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
    if (
      q[i][1] > z !== q[j][1] > z &&
      x < ((q[j][0] - q[i][0]) * (z - q[i][1])) / (q[j][1] - q[i][1]) + q[i][0]
    ) {
      r = !r;
    }
  }

  return r;
}

let gp = 0;
const giro0 = gp > 0;

// el frente de cada casa queda recto sobre la línea de la vereda, y los huecos angostos entre vecinas se cierran con la misma casa
let ancho = null; // entre qué x cabe todo el paseo: descarta casi todas las consultas sin medir la línea

function casonas(x, z) {
  ancho ||= [
    Math.min(33, ...ciudad.paseo.map(q => q[1])) - 14.4,
    Math.max(54, ...ciudad.paseo.map(q => q[2])) + 14.4,
  ];
  return (
    z > 62 && z < 898 && x > ancho[0] && x < ancho[1] && x > linea(z, -1) - 14.4 && x < linea(z, 1) + 14.4
  );
}

const cajas = new WeakMap();

/** Si el punto está en la planta de una casa; primero mira su caja, que es mucho más rápido. */
function enCasa(x, z, { p }) {
  let c = cajas.get(p);
  if (!c) {
    const X = p.map(u => u[0]);
    const Z = p.map(u => u[1]);
    cajas.set(p, (c = [Math.min(...X), Math.max(...X), Math.min(...Z), Math.max(...Z)]));
  }

  return x >= c[0] && x <= c[1] && z >= c[2] && z <= c[3] && dentro(x, z, p);
}

const extra = [];

// todas las plantas con el mismo sentido de giro que las originales; si no, los muros se dibujan hacia adentro
const giro = q =>
  q.reduce((s, u, k) => {
    const w = q[(k + 1) % q.length];
    return s + u[0] * w[1] - w[0] * u[1];
  }, 0) > 0;

const SENT = giro0;

/** Corre o saca las casas que pisan la calzada. */
function apartarCasas() {
  ciudad.edif = ciudad.edif.filter(e => !(Math.hypot(e.x - 27, e.z - 92) < 4 && e.p.length === 4));
  ciudad.edif = ciudad.edif.filter(e => {
    if (e.torre || !pisa(e.p, -0.15)) {
      return true;
    }

    const q = e.p.map(u => [...u]);
    const a0 = area(q);
    const cx = q.reduce((a, u) => a + u[0], 0) / q.length;
    const cz = q.reduce((a, u) => a + u[1], 0) / q.length;
    for (let k = 0; k < 4; k++) {
      for (let i = 0; i < q.length; i++) {
        const u = q[i];
        const h = cerca(u[0], u[1], 1);
        if (!h) {
          continue;
        }

        const L = Math.sqrt(h.s.l2);
        let nx = -h.s.dz / L;
        let nz = h.s.dx / L;
        if ((cx - h.qx) * nx + (cz - h.qz) * nz < 0) {
          nx = -nx;
          nz = -nz;
        }

        u[0] = h.qx + nx * (h.s.w + 1.05);
        u[1] = h.qz + nz * (h.s.w + 1.05);
      }
    }

    if (area(q) < Math.max(9, a0 * 0.3) || pisa(q, -0.3)) {
      orden.fuera++;
      return false;
    }

    e.p = q;
    orden.movidas++;
    return true;
  });
}

/** Primera fila de casas en las calles que cruzan el Paseo Baquedano. */
function completarBaquedano() {
  const cruza = ciudad.calles.filter(
    c =>
      !c.ped &&
      c.hw < 4 &&
      /LATORRE|ZEGERS|HIGGINS|BULNES|ORELLA|RIQUELME|WILSON|GOROSTIAGA/i.test(c.nom) &&
      c.p.every(p => p[0] > -62 && p[0] < 235 && p[1] > 90 && p[1] < 900),
  );

  const zona = ciudad.edif.filter(e => !e.torre && e.x > -75 && e.x < 245 && e.z > 70 && e.z < 900);
  for (const e of zona) {
    gp += Math.sign(
      e.p.reduce((s, u, k) => {
        const w = e.p[(k + 1) % e.p.length];
        return s + u[0] * w[1] - w[0] * u[1];
      }, 0),
    );
  }

  orden.giro = [gp, zona.length];

  const ocupa = (x, z, e) =>
    casonas(x, z) || zona.some(o => o !== e && enCasa(x, z, o)) || !!cerca(x, z, 0.8);

  for (const c of cruza) {
    for (let i = 1; i < c.p.length; i++) {
      const a = c.p[i - 1];
      const dx = c.p[i][0] - a[0];
      const dz = c.p[i][1] - a[1];
      const L = Math.hypot(dx, dz);
      if (L < 12 || Math.abs(dz) > Math.abs(dx)) {
        continue;
      }

      const ux = dx / L;
      const uz = dz / L;
      const F = c.hw + 2.2;
      for (const lado of [-1, 1]) {
        const W = (t, h) => [a[0] + ux * t - uz * h * lado, a[1] + uz * t + ux * h * lado];
        const fila = [];
        for (const e of zona) {
          const q = e.p.map(u => [
            (u[0] - a[0]) * ux + (u[1] - a[1]) * uz,
            ((u[1] - a[1]) * ux - (u[0] - a[0]) * uz) * lado,
          ]);

          if (q.some(u => u[1] < 1)) {
            continue;
          }

          const d = Math.min(...q.map(u => u[1]));
          if (d > F + 11) {
            continue;
          }

          const n = q.length;
          const lo = q.reduce((m, u, k) => (u[0] < q[m][0] ? k : m), 0);
          const hi = q.reduce((m, u, k) => (u[0] > q[m][0] ? k : m), 0);
          const t0 = q[lo][0];
          const t1 = q[hi][0];
          const tm = (t0 + t1) / 2;
          if (tm < 0 || tm > L || t1 - t0 < 3) {
            continue;
          }

          // de las dos cadenas entre los extremos se conserva la de atrás
          const cad = (x, y) => {
            const r = [q[x]];
            for (let k = x; k !== y; ) {
              k = (k + 1) % n;
              r.push(q[k]);
            }

            return r;
          };

          const A = cad(lo, hi);
          const B = cad(hi, lo).reverse();
          const hm = r => r.reduce((s, u) => s + u[1], 0) / r.length;
          const atras = hm(A) > hm(B) ? A : B;

          const libre = (x0, x1) => {
            for (let t = x0 + 0.4; t < x1; t += 0.9) {
              const h1 = Math.min(...q.filter(u => Math.abs(u[0] - t) < 4).map(u => u[1]), F + 11);
              for (let h = F + 0.3; h < h1; h += 1.1) {
                const [x, z] = W(t, h);
                if (!dentro(x, z, e.p) && ocupa(x, z, e)) {
                  return false;
                }
              }
            }

            return true;
          };

          if (!libre(t0, t1)) {
            continue;
          }

          const r = atras.map(u => [u[0], Math.max(u[1], F + 2.5)]);
          e.p = [[t0, F], ...r, [t1, F]].map(u => W(...u));
          orden.juntas = (orden.juntas || 0) + 1;
          fila.push([e, t0, t1]);
        }

        for (const [e, t0, t1] of fila) {
          for (const s of [-1, 1]) {
            const b = s < 0 ? t0 : t1;
            let g = 0;
            let tope = false;
            for (; g < 20 && !tope; g += 0.4) {
              for (const h of [F + 0.4, F + 3, F + 6, F + 8.6]) {
                const [x, z] = W(b + s * (g + 0.3), h);
                if (
                  casonas(x, z) ||
                  zona.some(o => enCasa(x, z, o)) ||
                  extra.some(o => enCasa(x, z, o))
                ) {
                  tope = true;
                } else if (cerca(x, z, 0.8)) {
                  g = 99;
                }
              }
            }

            if (!tope || g < 0.8 || g > 20.5) {
              continue;
            }

            const p = [W(b, F), W(b + s * g, F), W(b + s * g, F + 8.6), W(b, F + 8.6)];
            const m = p.reduce((q, u) => [q[0] + u[0] / 4, q[1] + u[1] / 4], [0, 0]);
            extra.push({ ...e, x: m[0], z: m[1], p, ...(e.h > 9 ? { h: 5.6, t: 1 } : {}) });
          }
        }
      }
    }
  }

  return { cruza, zona };
}

/** Última pasada: llena lo que quede vacío entre la vereda y la primera casa. */
function completarFrentes(cruza, zona) {
  for (const c of cruza) {
    for (let i = 1; i < c.p.length; i++) {
      const a = c.p[i - 1];
      const dx = c.p[i][0] - a[0];
      const dz = c.p[i][1] - a[1];
      const L = Math.hypot(dx, dz);
      if (L < 12 || Math.abs(dz) > Math.abs(dx)) {
        continue;
      }

      const ux = dx / L;
      const uz = dz / L;
      const F = c.hw + 2.2;
      for (const lado of [-1, 1]) {
        const W = (t, h) => [a[0] + ux * t - uz * h * lado, a[1] + uz * t + ux * h * lado];
        let tira = [];

        const cierra = () => {
          const r = tira;
          tira = [];
          if (r.length < 5) {
            return;
          }

          const e = (r.find(u => u[2]) || [])[2];
          if (!e) {
            return;
          }

          const p = [
            W(r[0][0], F),
            ...r.filter((u, k) => k % 3 === 0 || k === r.length - 1).map(u => W(u[0], u[1] + 0.15)),
            W(r.at(-1)[0], F),
          ];

          const m = p.reduce((q, u) => [q[0] + u[0] / p.length, q[1] + u[1] / p.length], [0, 0]);
          extra.push({ ...e, x: m[0], z: m[1], p, ...(e.h > 9 ? { h: 5.6, t: 1 } : {}) });
          orden.rellenos = (orden.rellenos || 0) + 1;
        };

        for (let t = 0; t <= L; t += 0.6) {
          let h = F + 0.2;
          let b = 0;
          let no = false;
          for (; h < F + 13 && !b && !no; h += 0.4) {
            const [x, z] = W(t, h);
            if (cerca(x, z, 0.8)) {
              no = true;
            } else if (casonas(x, z)) {
              b = 1;
            } else {
              b = zona.find(o => enCasa(x, z, o)) || extra.find(o => enCasa(x, z, o)) || 0;
            }
          }

          if (b && !no && h > F + 1.4) {
            tira.push([t, h - 0.4, b === 1 ? null : b]);
            if (tira.length > 20) {
              const u = tira.at(-1);
              cierra();
              tira.push(u);
            }
          } else {
            cierra();
          }
        }

        cierra();
      }
    }
  }

  for (const e of [...zona, ...extra]) {
    if (giro(e.p) !== SENT) {
      e.p.reverse();
    }
  }

  ciudad.edif.push(...extra);
}

export function ordenarCasas() {
  for (const c of ciudad.calles) {
    if (c.ped || c.hw < 1.5) {
      continue;
    }

    for (let i = 1; i < c.p.length; i++) {
      const a = c.p[i - 1];
      const b = c.p[i];
      const s = { a, dx: b[0] - a[0], dz: b[1] - a[1], w: c.hw };
      s.l2 = s.dx * s.dx + s.dz * s.dz;
      if (s.l2 < 0.01) {
        continue;
      }

      for (
        let u = Math.floor((Math.min(a[0], b[0]) - 8) / G);
        u <= Math.floor((Math.max(a[0], b[0]) + 8) / G);
        u++
      ) {
        for (
          let v = Math.floor((Math.min(a[1], b[1]) - 8) / G);
          v <= Math.floor((Math.max(a[1], b[1]) + 8) / G);
          v++
        ) {
          const k = K(u, v);
          if (!R.has(k)) {
            R.set(k, []);
          }

          R.get(k).push(s);
        }
      }
    }
  }

  apartarCasas();
  const { cruza, zona } = completarBaquedano();
  completarFrentes(cruza, zona);
  orden.cierres = extra.length;
}
