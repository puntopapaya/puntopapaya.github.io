// Consultas sobre la red de calles y su demarcación.
import { SM } from './datos.js';

export function calleCerca(x, z, f = () => true, R = 1) {
  let best = null;
  let bd = 1e9;
  const ci = Math.floor(x / 100);
  const cj = Math.floor(z / 100);
  for (let i = ci - R; i <= ci + R; i++) {
    for (let j = cj - R; j <= cj + R; j++) {
      for (const c of SM.get(i + j * 10000) || []) {
        if (!f(c)) {
          continue;
        }

        for (let k = 1; k < c.p.length; k++) {
          const a = c.p[k - 1];
          const b = c.p[k];
          const dx = b[0] - a[0];
          const dz = b[1] - a[1];
          const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1)));
          const qx = a[0] + dx * t;
          const qz = a[1] + dz * t;
          const d = Math.hypot(x - qx, z - qz);
          if (d < bd) {
            bd = d;
            best = {
              c,
              x: qx,
              z: qz,
              d,
              ang: Math.atan2(dx, dz),
              s: c.ac[k - 1] + t * (c.ac[k] - c.ac[k - 1]),
            };
          }
        }
      }
    }
  }

  return best;
}

export function enCalle(c, s) {
  let k = 1;
  while (k < c.p.length - 1 && c.ac[k] < s) {
    k++;
  }

  const t = (s - c.ac[k - 1]) / (c.ac[k] - c.ac[k - 1] || 1);
  const a = c.p[k - 1];
  const b = c.p[k];
  return {
    x: a[0] + (b[0] - a[0]) * t,
    z: a[1] + (b[1] - a[1]) * t,
    ang: Math.atan2(b[0] - a[0], b[1] - a[1]),
  };
}

export const callesEn = (i, j) => SM.get(i + j * 10000) || [];

export function camino(g, p, ox, oz, s, cierra) {
  g.beginPath();
  p.forEach((q, i) => g[i ? 'lineTo' : 'moveTo']((q[0] - ox) * s, (q[1] - oz) * s));
  if (cierra) {
    g.closePath();
  }
}

function alEje(x, z, c) {
  let D = 1e9;
  for (let i = 1; i < c.p.length; i++) {
    const a = c.p[i - 1];
    const b = c.p[i];
    const dx = b[0] - a[0];
    const dz = b[1] - a[1];
    const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1)));
    D = Math.min(D, Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t));
  }

  return D;
}

export const rodada = c => !c.ped && c.hw >= 2.7;

function sobre(x, z, no, m = 0.25) {
  for (const q of callesEn(Math.floor(x / 100), Math.floor(z / 100))) {
    if (rodada(q) && !no.includes(q) && alEje(x, z, q) < q.hw + m) {
      return true;
    }
  }

  return false;
}

/** Pare, ceda el paso y pasos peatonales. */
function marcasDeCruce(c, R, ini, pasos, util, cont) {
  for (const e of [0, 1]) {
    if (!pasos[e] || util < 17) {
      continue;
    }

    const d = ini[e] + 3;
    const p = enCalle(c, e ? c.L - d : d);
    const k = Math.cos(p.ang);
    const m = -Math.sin(p.ang);
    const h = c.hw - 0.35;
    if (
      sobre(p.x, p.z, cont, 0.6) ||
      sobre(p.x + k * h, p.z + m * h, cont, 0.2) ||
      sobre(p.x - k * h, p.z - m * h, cont, 0.2)
    ) {
      continue;
    }

    R.push([p.x - k * h, p.z - m * h, p.x + k * h, p.z + m * h, 3, 1]);
    ini[e] += 5.4;
    if (!c.dual) {
      const q = enCalle(c, e ? c.L - ini[e] - 0.4 : ini[e] + 0.4);
      const l = e ? -1 : 1;
      R.push([q.x + k * l * 0.25, q.z + m * l * 0.25, q.x + k * l * h, q.z + m * l * h, 0.4]);
    }

    ini[e] += 2;
  }
}

/** Avenida de un solo sentido: líneas de borde, pistas y flechas. */
function marcasDeAvenida(c, R, ini, pasos) {
  if (c.flechas && c.s1) {
    // avenida de un solo sentido: líneas de borde, línea de detención y flechas en cada pista
    const pt = (u, o) => {
      const q = enCalle(c, u);
      return [q.x + Math.cos(q.ang) * o, q.z - Math.sin(q.ang) * o];
    };

    const li = (u0, o0, u1, o1, w) => {
      const a = pt(u0, o0);
      const b = pt(u1, o1);
      R.push([...a, ...b, w]);
    };

    const A = ini[0];
    const Z = c.L - ini[1];
    const d = c.s1;
    for (let u = A; u < Z - 0.5; u += 4) {
      for (const o of [-1, 1]) {
        li(u, o * (c.hw - 0.32), Math.min(Z, u + 4), o * (c.hw - 0.32), 0.12);
      }
    }

    const fin = d > 0 ? 1 : 0;
    if (pasos[fin] && Z - A > 20) {
      const u = d > 0 ? Z + 0.9 : A - 0.9;
      li(u, -(c.hw - 0.4), u, c.hw - 0.4, 0.4);
    }

    const flecha = (u, o) => {
      li(u, o, u + d * 2.6, o, 0.16);
      for (const e of [-1, 1]) {
        for (const k of [0, 0.16, 0.32]) {
          li(u + d * (3.7 - k), o, u + d * (2.5 - k * 0.4), o + e * 0.42, 0.14);
        }
      }
    };

    if (Z - A > 30) {
      for (let k = 0, n = Math.max(1, Math.round((Z - A) / 75)); k < n; k++) {
        for (const o of [-0.49, 0.49]) {
          flecha(d > 0 ? Z - 9 - k * 75 : A + 9 + k * 75, o * c.hw);
        }
      }
    }
  }
}

// pintura de una calle: parte donde termina el cruce, medido contra las calles que de verdad lo cortan
export function marcas(c) {
  const R = [];
  const ini = [];
  const pasos = [];
  for (const e of [0, 1]) {
    const n = e ? c.n1 : c.n0;
    const O = n.a.map(q => q[0]).filter(q => q !== c && rodada(q));
    let t = 0;
    if (c.anillo) {
      ini.push(0);
      pasos.push(false);
      continue;
    }

    if (O.length > 1) {
      while (t < Math.min(26, c.L / 2)) {
        const p = enCalle(c, e ? c.L - t : t);
        if (O.every(q => alEje(p.x, p.z, q) > q.hw + 1)) {
          break;
        }

        t += 0.5;
      }
    }

    ini.push(t);
    pasos.push(O.length > 1);
  }

  const util = c.L - ini[0] - ini[1];
  const cont = [c];
  for (const n of [c.n0, c.n1]) {
    for (const [q] of n.a) {
      if (n.a.filter(a => rodada(a[0])).length === 2) {
        cont.push(q);
      }
    }
  }

  marcasDeCruce(c, R, ini, pasos, util, cont);
  marcasDeAvenida(c, R, ini, pasos);
  for (let s = ini[0] + 0.6; s + 2.6 < c.L - ini[1]; s += 6.6) {
    const a = enCalle(c, s);
    const b = enCalle(c, s + 2.6);
    if ((a.z > 80 && a.z < 902 && a.x > 31 && a.x < 57) || sobre(a.x, a.z, cont) || sobre(b.x, b.z, cont)) {
      continue;
    }

    R.push([a.x, a.z, b.x, b.z, 0.16]);
  }

  return R;
}

// ¿el punto cae en un paso de cebra o en la vereda que lo prolonga hasta ext metros?
export function cebraCerca(x, z, ext = 4, lado = 2.3) {
  for (const c of callesEn(Math.floor(x / 100), Math.floor(z / 100))) {
    if (!rodada(c)) {
      continue;
    }

    for (const [x1, z1, x2, z2, , cebra] of (c.marcas ??= marcas(c))) {
      if (!cebra) {
        continue;
      }

      const L = Math.hypot(x2 - x1, z2 - z1);
      const dx = (x2 - x1) / L;
      const dz = (z2 - z1) / L;
      const t = (x - x1) * dx + (z - z1) * dz;
      if (t > -ext && t < L + ext && Math.abs((x - x1) * dz - (z - z1) * dx) < lado) {
        return true;
      }
    }
  }

  return false;
}
