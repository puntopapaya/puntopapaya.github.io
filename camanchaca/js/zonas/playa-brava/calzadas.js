// Avenida de doble calzada, retornos y rotonda.
import { ciudad } from '../../ciudad/datos.js';
import { mezclar, PI } from '../../nucleo/utilidades.js';
import { inv, punto, REV, SEP } from './trazado.js';

const PR = /ARTURO PRAT/;

function mide(c) {
  c.ac = [0];
  c.L = 0;
  for (let k = 1; k < c.p.length; k++) {
    c.ac.push((c.L += Math.hypot(c.p[k][0] - c.p[k - 1][0], c.p[k][1] - c.p[k - 1][1])));
  }
}

function nodo(x, z) {
  let D = 1e9;
  let m;
  for (const c of ciudad.calles) {
    for (const n of [c.n0, c.n1]) {
      const d = Math.hypot(n.p[0] - x, n.p[1] - z);
      if (d < D && !c.ped) {
        D = d;
        m = n;
      }
    }
  }

  return m;
}

const fuera = new Set();

// calles que llegaban a esos nudos: ahora parten del borde de la calzada oriente
let V = [];
const av = 'AVENIDA ARTURO PRAT CHACON';

// rotonda: círculo perfecto que se recorre contra los punteros del reloj
const C = [1940.5, 4589];
const RR = 21;

/** Saca los nudos viejos y ordena las parejas de calzadas. */
function limpiarNudos(wS, wN, eS, eN) {
  const dd = c => c.p.map(q => inv(q[0], q[1]));
  const zona = c => c.p.every(q => q[1] > 2736 && q[1] < 4498 && q[0] > 560 && q[0] < 1905);
  const nudos = new Set();
  for (const c of ciudad.calles) {
    if (c.ped || !zona(c)) {
      continue;
    }

    const D = dd(c);
    if (PR.test(c.nom)) {
      if (D.every(u => u[1] < -20) && c.L > 60) {
        c.dual = 0;
        c.costa = 0;
      } else {
        fuera.add(c);
      }
    } else if (c.L < 20 && D.every(u => u[1] > -19)) {
      fuera.add(c);
    }
  }

  for (const c of fuera) {
    for (const n of [c.n0, c.n1]) {
      nudos.add(n);
    }
  }

  for (const n of [wS, wN, eS, eN]) {
    nudos.delete(n);
  }

  for (const n of nudos) {
    for (const [c, e] of n.a) {
      if (fuera.has(c) || c.ped) {
        continue;
      }

      const q = e ? [...c.p].reverse() : c.p;
      const D = q.map(u => inv(...u));
      const i = D.findIndex(u => u[1] < -(SEP + 9));
      if (i < 0) {
        fuera.add(c);
        continue;
      }

      const a = i ? D[i - 1] : D[0];
      const b = D[i];
      const t = i && a[1] > -SEP ? (a[1] + SEP) / (a[1] - b[1]) : 0;
      V.push({ c, e, s: i ? mezclar(a[0], b[0], t) : b[0], resto: q.slice(i), fin: e ? c.n0 : c.n1 });
    }
  }

  V = V.filter((v, i) => {
    const o = V.findIndex(w => w.fin === v.fin && Math.abs(w.s - v.s) < 25);
    if (o < i) {
      fuera.add(v.c);
      return false;
    }

    return true;
  }).sort((a, b) => a.s - b.s);
  // parejas de una misma avenida de doble calzada: separadas once metros, la del sur sale y la del norte llega
  for (let i = 1; i < V.length; i++) {
    const a = V[i - 1];
    const b = V[i];
    if (a.par || a.c.nom !== b.c.nom || b.s - a.s > 34) {
      continue;
    }

    a.par = 1;
    b.par = -1;
    if (b.s - a.s < 11) {
      const m = (a.s + b.s) / 2;
      a.s = m - 5.5;
      b.s = m + 5.5;
    }
  }
}

/** Dos calzadas limpias, de norte a sur. */
function trazarDobleCalzada(wS, wN, eS, eN) {
  const suaviza = t => {
    t = Math.max(0, Math.min(1, t));
    return t * t * (3 - 2 * t);
  };

  const linea = (d, sa, na, sb, nb) => {
    const A = punto(sa, d);
    const Z = punto(sb, d);
    const oa = [na.p[0] - A[0], na.p[1] - A[1]];
    const ob = [nb.p[0] - Z[0], nb.p[1] - Z[1]];
    return s => {
      const q = punto(s, d);
      const u = 1 - suaviza((s - sa) / 70);
      const w = 1 - suaviza((sb - s) / 70);
      return [q[0] + oa[0] * u + ob[0] * w, q[1] + oa[1] * u + ob[1] * w];
    };
  };

  for (const c of fuera) {
    for (const n of [c.n0, c.n1]) {
      n.a = n.a.filter(u => u[0] !== c);
    }
  }

  ciudad.calles = ciudad.calles.filter(c => !fuera.has(c));
  REV.fuera = fuera.size;
  const sWS = inv(...wS.p)[0];
  const sWN = inv(...wN.p)[0];
  const sES = inv(...eS.p)[0];
  const sEN = inv(...eN.p)[0];
  const LW = linea(0, sWS, wS, sWN, wN);
  const LE = linea(-SEP, sES, eS, sEN, eN);
  let id = Math.max(...ciudad.calles.map(c => c.id)) + 1;

  const crea = (nom, p, n0, n1, o) => {
    const c = { id: id++, nom, hw: 3.5, dual: 1, p, ped: false, n0, n1, ...o };
    mide(c);
    n0.a.push([c, 0]);
    n1.a.push([c, 1]);
    ciudad.calles.push(c);
    return c;
  };

  const nuevo = p => {
    const n = { k: 'pb' + id + ',' + p[0].toFixed(1), p, a: [] };
    ciudad.nodos.set(n.k, n);
    return n;
  };

  return { sWS, sWN, sES, sEN, LW, LE, crea, nuevo };
}

/** Cruces y retornos entre calzadas. */
function cruzarYRetornar(crea, nomAv, LW, nuevo, LE, wS, wN, sWS, sWN, eS, eN, sES, sEN) {
  const NW = [];
  const NE = [];

  const cadena = (Ln, sa, na, sb, nb, N, s1, costa) => {
    const T_ = [
      [sa, na],
      ...N.filter(u => u[0] > sa + 12 && u[0] < sb - 12).sort((a, b) => a[0] - b[0]),
      [sb, nb],
    ];

    for (let i = 1; i < T_.length; i++) {
      const [a, n0] = T_[i - 1];
      const [b, n1] = T_[i];
      const n = Math.max(1, Math.round((b - a) / 7));

      const p = Array.from({ length: n + 1 }, (_, k) =>
        k === 0 ? [...n0.p] : k === n ? [...n1.p] : Ln(mezclar(a, b, k / n)),
      );

      crea(nomAv, p, n0, n1, { s1, costa, flechas: 1 });
    }
  };

  const cruza = (s, nom, hw, s1, nE) => {
    const nW = nuevo(LW(s));
    NW.push([s, nW]);
    crea(nom, [[...nW.p], [...nE.p]], nW, nE, { hw, dual: s1 ? 1 : 0, s1: s1 || undefined, cruce: 1 });
    REV.cruces.push([nom, Math.round(s), s1 || 0]);
  };

  for (const v of V) {
    const n = nuevo(LE(v.s));
    const c = v.c;
    NE.push([v.s, n]);
    const q = [[...n.p], ...v.resto];
    c.p = v.e ? q.reverse() : q;
    for (const m of [c.n0, c.n1]) {
      m.a = m.a.filter(u => u[0] !== c);
    }

    c[v.e ? 'n1' : 'n0'] = n;
    c.n0.a.push([c, 0]);
    c.n1.a.push([c, 1]);
    mide(c);
    if (v.par) {
      c.dual = 1;
      c.s1 = v.par * (v.e ? -1 : 1);
    }

    if (v.par || !c.dual) {
      cruza(v.s, c.nom, c.hw, v.par || 0, n);
    }
  }

  // retornos entre calzadas, lejos de los cruces
  for (const s of [-960, -520, 193, 560]) {
    if (NE.some(u => Math.abs(u[0] - s) < 60)) {
      continue;
    }

    const n = nuevo(LE(s));
    NE.push([s, n]);
    cruza(s, 'RETORNO PLAYA BRAVA', 3.2, 0, n);
  }

  cadena(LW, sWS, wS, sWN, wN, NW, -1, 1);
  cadena(LE, sES, eS, sEN, eN, NE, 1, 2);
}

/** Rotonda que se recorre contra los punteros del reloj. */
function trazarRotonda(crea, nomAv) {
  const viejos = new Set();

  const anillo = [
    [1920, 4576], [1943, 4567], [1954, 4574], [1961, 4593], [1949, 4609], [1924, 4608],
  ].map(q => nodo(...q));

  anillo.forEach((n, i) => {
    const o = anillo[(i + 1) % 6];
    for (const [c] of n.a) {
      if (((c.n0 === n && c.n1 === o) || (c.n1 === n && c.n0 === o)) && c.L < 45) {
        viejos.add(c);
      }
    }
  });
  for (const c of viejos) {
    for (const n of [c.n0, c.n1]) {
      n.a = n.a.filter(u => u[0] !== c);
    }
  }

  ciudad.calles = ciudad.calles.filter(c => !viejos.has(c));
  const ang = anillo.map(n => Math.atan2(n.p[1] - C[1], n.p[0] - C[0]));
  anillo.forEach((n, i) => {
    n.p = [C[0] + Math.cos(ang[i]) * RR, C[1] + Math.sin(ang[i]) * RR];
    for (const [c, e] of n.a) {
      c.p = c.p.slice();
      c.p[e ? c.p.length - 1 : 0] = [...n.p];
      mide(c);
    }
  });
  anillo.forEach((n, i) => {
    const o = anillo[(i + 1) % 6];
    const a = ang[i];
    let b = ang[(i + 1) % 6];
    while (b < a) {
      b += 2 * PI;
    }

    const k = Math.max(3, Math.round(((b - a) * RR) / 3));
    crea(
      nomAv,
      Array.from({ length: k + 1 }, (_, j) => [
        C[0] + Math.cos(mezclar(a, b, j / k)) * RR,
        C[1] + Math.sin(mezclar(a, b, j / k)) * RR,
      ]),
      n,
      o,
      { hw: 4, s1: -1, costa: 0, anillo: 1 },
    );
  });
  return anillo;
}

/** Accesos a la rotonda y avenidas del sur. */
function conectarRotonda(anillo) {
  // accesos a la rotonda y avenidas del sur: [punto de inicio, punto de término, sentido respecto de ese orden]
  const fija = (a, b, s) => {
    const x = nodo(...a);
    const y = nodo(...b);
    for (const [c] of x.a) {
      if (c.n0 === x && c.n1 === y) {
        c.dual = 1;
        c.s1 = s;
        return c;
      }

      if (c.n1 === x && c.n0 === y) {
        c.dual = 1;
        c.s1 = -s;
        return c;
      }
    }

    console.warn('sin tramo', a, b);
  };

  const p = anillo.map(n => n.p);
  for (const [a, b] of [
    [[1872, 4475], p[0]],
    [
      [1872, 4475],
      [1937, 4652],
    ],
    [p[1], [1900, 4497]],
    [p[5], [1937, 4652]],
    [
      [1937, 4652],
      [2129, 5049],
    ],
    [
      [1990, 4764],
      [1948, 4648],
    ],
    [[1948, 4648], p[4]],
    [[2081, 4738], p[3]],
    [p[4], [1973, 4635]],
    [
      [1973, 4635],
      [2081, 4738],
    ],
    [p[3], [2095, 4517]],
    [
      [2095, 4517],
      [2165, 4479],
    ],
    [
      [2141, 4480],
      [2093, 4507],
    ],
    [
      [2093, 4507],
      [1966, 4572],
    ],
    [[1966, 4572], p[2]],
    [
      [1900, 4497],
      [1898, 4470],
    ],
  ]) {
    const c = fija(a, b, 1);
    if (c && PR.test(c.nom)) {
      c.hw = 3.5;
      c.flechas = c.L > 60 ? 1 : 0;
    }
  }

  const c1 = fija([574, 2738], [582, 2510], 1);
  if (c1) {
    c1.hw = 3.5;
  }

  REV.C = C;
  REV.RR = RR;
}

export function separarCalzadas() {
  const wS = nodo(1872, 4475);
  const wN = nodo(595, 2789);
  const eS = nodo(1900, 4497);
  const eN = nodo(574, 2738);
  limpiarNudos(wS, wN, eS, eN);
  const { sWS, sWN, sES, sEN, LW, LE, crea, nuevo } = trazarDobleCalzada(wS, wN, eS, eN);
  const nomAv = [...fuera].find(c => PR.test(c.nom))?.nom || av;
  cruzarYRetornar(crea, nomAv, LW, nuevo, LE, wS, wN, sWS, sWN, eS, eN, sES, sEN);
  const anillo = trazarRotonda(crea, nomAv);
  conectarRotonda(anillo);
}
