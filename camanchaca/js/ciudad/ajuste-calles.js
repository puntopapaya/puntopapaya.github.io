// Consistencia de la red: un mismo ancho a lo largo de cada calle y extremos que llegan de verdad a la calle vecina.
import { ciudad } from './datos.js';

const arreglo = { anchos: 0, unidas: 0 };

export function unificarAnchos() {
  const G = new Map();
  for (const c of ciudad.calles) {
    if (c.ped) {
      continue;
    }

    const k = c.nom + (c.dual ? '|2' : '|1') + (c.hw < 2.7 ? 'p' : '');
    if (!G.has(k)) {
      G.set(k, []);
    }

    G.get(k).push(c);
  }

  for (const [k, L] of G) {
    if (/SIN NOMBRE/.test(k)) {
      continue;
    }

    const S = [...L].sort((a, b) => a.hw - b.hw);
    const t = S.reduce((a, c) => a + c.L, 0);
    let u = 0;
    let m = S[0].hw;
    for (const c of S) {
      u += c.L;
      m = c.hw;
      if (u >= t / 2) {
        break;
      }
    }

    for (const c of L) {
      if (Math.abs(c.hw - m) > 0.05) {
        c.hw = m;
        arreglo.anchos++;
      }
    }
  }

  const E = 60;
  const R = new Map();
  for (const c of ciudad.calles) {
    if (c.ped) {
      continue;
    }

    for (let i = 1; i < c.p.length; i++) {
      const a = c.p[i - 1];
      const b = c.p[i];
      for (
        let u = Math.floor((Math.min(a[0], b[0]) - 15) / E);
        u <= Math.floor((Math.max(a[0], b[0]) + 15) / E);
        u++
      ) {
        for (
          let v = Math.floor((Math.min(a[1], b[1]) - 15) / E);
          v <= Math.floor((Math.max(a[1], b[1]) + 15) / E);
          v++
        ) {
          const k = u + v * 10000;
          if (!R.has(k)) {
            R.set(k, []);
          }

          R.get(k).push([c, a, b]);
        }
      }
    }
  }

  for (const c of ciudad.calles) {
    for (const e of [0, 1]) {
      const n = e ? c.n1 : c.n0;
      if (c.ped || n.a.length > 1) {
        continue;
      }

      const p = e ? c.p.at(-1) : c.p[0];
      let D = 14;
      let best = null;
      for (const [q, a, b] of R.get(Math.floor(p[0] / E) + Math.floor(p[1] / E) * 10000) || []) {
        if (q === c) {
          continue;
        }

        const dx = b[0] - a[0];
        const dz = b[1] - a[1];

        const t = Math.max(
          0,
          Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / (dx * dx + dz * dz || 1)),
        );

        const x = a[0] + dx * t;
        const z = a[1] + dz * t;
        const d = Math.hypot(p[0] - x, p[1] - z);
        if (d < D) {
          D = d;
          best = [q, x, z];
        }
      }

      if (!best || D < 0.3) {
        continue;
      }

      const [q, x, z] = best;
      const m = [q.n0, q.n1].find(m => Math.hypot(m.p[0] - x, m.p[1] - z) < 10);
      const f = m && m !== (e ? c.n0 : c.n1) ? m.p : [x, z];
      c.p = e ? [...c.p, [...f]] : [[...f], ...c.p];
      let L = 0;
      c.ac = [0];
      for (let k = 1; k < c.p.length; k++) {
        c.ac.push((L += Math.hypot(c.p[k][0] - c.p[k - 1][0], c.p[k][1] - c.p[k - 1][1])));
      }

      c.L = L;
      if (f === m?.p) {
        m.a.push([c, e]);
        c[e ? 'n1' : 'n0'] = m;
      }

      arreglo.unidas++;
    }
  }
}
