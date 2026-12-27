// Recorrido de la fuga por la costa.
import { calleCerca } from '../ciudad/calles.js';
import { jugador } from '../nucleo/estado.js';
import { acotar } from '../nucleo/utilidades.js';
import { posar } from '../vehiculos/escena.js';
import { borde } from '../zonas/baquedano/piso.js';
import { mision } from './estado.js';
import { danar } from './persecucion.js';

// la pista: Arturo Prat hacia el sur, siempre por la calzada correcta
export function trazarPista(sentido, zFin = 8450) {
  const prat = c => /ARTURO PRAT CHACON/.test(c.nom) && !c.ped && c.hw > 2.7;

  const alSur = c => {
    const s = sentido(c);
    return prat(c) && (!s || (c.n1.p[1] > c.n0.p[1] ? s > 0 : s < 0));
  };

  const q0 = calleCerca(75, 975, alSur, 3);
  const A = q0.c.n1.p[1] > q0.c.n0.p[1] ? q0.c.n0 : q0.c.n1;
  const g = new Map([[A.k, 0]]);
  const de = new Map();
  const H = [[0, A]];
  const ok = new Set();
  let fin = null;
  while (H.length) {
    H.sort((a, b) => a[0] - b[0]);
    const [d, n] = H.shift();
    if (ok.has(n.k)) {
      continue;
    }

    ok.add(n.k);
    if (n.p[1] > zFin && n.p[0] < 2700) {
      fin = n;
      break;
    }

    for (const [c, e] of n.a) {
      if (c.ped || c.hw < 2.7) {
        continue;
      }

      const s = sentido(c);
      if (s && s !== (e ? -1 : 1)) {
        continue;
      }

      const t = e ? c.n0 : c.n1;
      const w = d + c.L * (prat(c) ? 1 : 5);
      if (w < (g.get(t.k) ?? 1e9)) {
        g.set(t.k, w);
        de.set(t.k, [n, c, e]);
        H.push([w, t]);
      }
    }
  }

  const E = [];
  for (let n = fin; n && n !== A; ) {
    const d = de.get(n.k);
    E.push({ q: d[1], d: d[2] ? -1 : 1 });
    n = d[0];
  }

  E.reverse();
  const P = [];
  let L = 0;
  for (const e of E) {
    e.s0 = L;
    const p = e.d > 0 ? e.q.p : [...e.q.p].reverse();
    for (const [x, z] of p) {
      const u = P.at(-1);
      if (u) {
        const h = Math.hypot(x - u.x, z - u.z);
        if (h < 0.05) {
          continue;
        }

        P.push({ x, z, s: u.s + h });
      } else {
        P.push({ x, z, s: 0 });
      }
    }

    L += e.q.L;
  }

  L = P.at(-1).s;

  const buscar = s => {
    let a = 0;
    let b = P.length - 1;
    while (b - a > 1) {
      const m = (a + b) >> 1;
      if (P[m].s <= s) {
        a = m;
      } else {
        b = m;
      }
    }

    return a;
  };

  const en = s => {
    s = acotar(s, 0, L - 0.01);
    const i = buscar(s);
    const a = P[i];
    const b = P[i + 1];
    const t = (s - a.s) / (b.s - a.s);
    return { x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t, a: Math.atan2(b.x - a.x, b.z - a.z) };
  };

  // proyección cerca de una posición conocida: devuelve avance y desvío lateral (positivo a la izquierda)
  const cerca = (x, z, s, r = 90) => {
    let D = 1e9;
    let o = null;
    for (let i = buscar(Math.max(0, s - r)); i < P.length - 1 && P[i].s < s + r; i++) {
      const a = P[i];
      const b = P[i + 1];
      const dx = b.x - a.x;
      const dz = b.z - a.z;
      const l = dx * dx + dz * dz;
      const t = acotar(((x - a.x) * dx + (z - a.z) * dz) / l, 0, 1);
      const X = a.x + dx * t;
      const Z = a.z + dz * t;
      const d = Math.hypot(x - X, z - Z);
      if (d < D) {
        D = d;
        o = { s: a.s + Math.sqrt(l) * t, l: ((x - X) * dz - (z - Z) * dx) / Math.sqrt(l), d };
      }
    }

    return o || { s, l: 0, d: 0 };
  };

  const lado = (s, l) => {
    const p = en(s);
    return { x: p.x + Math.cos(p.a) * l, z: p.z - Math.sin(p.a) * l, a: p.a };
  };

  return { E, L, en, cerca, lado, P };
}

export function enZ(z) {
  let b = 0;
  for (const p of mision.pista.P) {
    if (p.z <= z) {
      b = p.s;
    }
  }

  return b;
}

// volver a la pista si el auto quedó trabado
export function volverALaPista() {
  if (mision.fase !== 'fuga' || mision.pausa) {
    return;
  }

  const p = mision.pista.lado(mision.s, 0);
  mision.demio.x = p.x;
  mision.demio.z = p.z;
  mision.demio.a = p.a;
  mision.demio.v = 4;
  mision.gracia = Math.max(mision.gracia, 1.2);
  danar(0.08);
  posar(mision.demio, 0);
}

export function lineaDeRuta() {
  if (mision.fase === 'corrida') {
    return [
      [jugador.x, jugador.z],
      ...[200, 400, 600, 800, 900]
        .filter(z => z > jugador.z + 10)
        .map(z => {
          const [w, e] = borde(z);
          return [(w + e) / 2, z];
        }),
      [mision.demio.x, mision.demio.z],
    ];
  }

  if (mision.fase !== 'fuga') {
    return null;
  }

  const L = [];
  for (let s = mision.s; s < Math.min(mision.meta, mision.s + 520); s += 14) {
    const p = mision.pista.en(s);
    L.push([p.x, p.z]);
  }

  return L;
}
