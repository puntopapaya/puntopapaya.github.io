// Datos reales de Iquique: relieve, satélite, calles y manzanas.
import { cel, muro, pisable, rango } from '../nucleo/solidos.js';
import { altura } from './relieve.js';

const dec = (s, A) => new A(Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer);

const img = src =>
  new Promise((ok, no) => {
    const i = new Image();
    i.onload = () => ok(i);
    i.onerror = no;
    i.src = src;
  });

export const ciudad = { calles: [], manzanas: [], edif: [], nodos: new Map(), arboles: [] };
export const TILE = 200;

export async function cargar(progreso, ajustes) {
  progreso(0.05, 'Leyendo relieve y satélite');

  const [r, hi, sat] = await Promise.all([
    fetch('datos/city.json').then(r => r.json()),
    img('datos/height.png'),
    img('datos/sat.jpg'),
  ]);

  progreso(0.45, 'Levantando los cerros');
  [ciudad.x0, ciudad.x1, ciudad.z0, ciudad.z1, ciudad.c] = r.ext;
  ciudad.w = (ciudad.x1 - ciudad.x0) / ciudad.c;
  ciudad.h = (ciudad.z1 - ciudad.z0) / ciudad.c;
  ciudad.sat = sat;
  const c = document.createElement('canvas');
  c.width = ciudad.w;
  c.height = ciudad.h;
  const g = c.getContext('2d', { willReadFrequently: true, colorSpace: 'srgb' });
  g.drawImage(hi, 0, 0);
  const d = g.getImageData(0, 0, ciudad.w, ciudad.h).data;
  ciudad.H = new Float32Array(ciudad.w * ciudad.h);
  for (let i = 0; i < ciudad.H.length; i++) {
    ciudad.H[i] = (d[i * 4] * 256 + d[i * 4 + 1]) / 50 - 20;
  }

  if (r.cav) {
    r.cav.agua.unshift(
      [376.3, 1441.9],
      [392.3, 1490],
      [406, 1522],
      [422, 1558.9],
      [432.8, 1590],
      [453.4, 1645],
      [471.8, 1695.6],
    );
    nivelarPlaya(r.cav.agua);
    subirPaseo();
  } // la playa parte en el sector norte

  {
    const w = ciudad.w + 1;
    const h = ciudad.h + 1;
    const H = ciudad.H;
    ciudad.V = new Float32Array(w * h);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const a = Math.max(0, i - 1);
        const b = Math.min(ciudad.w - 1, i);
        const c = Math.max(0, j - 1);
        const d = Math.min(ciudad.h - 1, j);
        ciudad.V[j * w + i] =
          (H[c * ciudad.w + a] + H[c * ciudad.w + b] + H[d * ciudad.w + a] + H[d * ciudad.w + b]) / 4;
      }
    }
  }

  // calles
  const s = dec(r.s, Int32Array);
  let i = 0;
  ciudad.nombres = r.names;
  ciudad.paseo = r.paseo;
  ciudad.cav = r.cav;
  while (i < s.length) {
    const n = s[i + 3];
    const p = [];
    for (let k = 0; k < n; k++) {
      p.push([s[i + 4 + k * 2] / 4, s[i + 5 + k * 2] / 4]);
    }

    const nom = r.names[s[i]];
    let L = 0;
    const ac = [0];
    for (let k = 1; k < n; k++) {
      ac.push((L += Math.hypot(p[k][0] - p[k - 1][0], p[k][1] - p[k - 1][1])));
    }

    ciudad.calles.push({
      id: ciudad.calles.length,
      nom,
      hw: s[i + 1] === 28 && !(s[i + 2] & 2) ? 3.4 : s[i + 1] / 10,
      dual: s[i + 2] & 1,
      p,
      L,
      ac,
      ped: !!(s[i + 2] & 2),
    });
    i += 4 + n * 2;
  }

  enderezar();
  const kn = p => Math.round(p[0] / 3) + ',' + Math.round(p[1] / 3);
  for (const q of ciudad.calles) {
    for (const e of [0, 1]) {
      const p = e ? q.p[q.p.length - 1] : q.p[0];
      const k = kn(p);
      if (!ciudad.nodos.has(k)) {
        ciudad.nodos.set(k, { k, p, a: [] });
      }

      ciudad.nodos.get(k).a.push([q, e]);
      q[e ? 'n1' : 'n0'] = ciudad.nodos.get(k);
    }
  }

  const b = dec(r.k, Int32Array);
  i = 0;
  while (i < b.length) {
    const p = [];
    const n = b[i + 2];
    let a = 0;
    for (let k = 0; k < n; k++) {
      p.push([b[i] + b[i + 3 + k * 2] / 4, b[i + 1] + b[i + 4 + k * 2] / 4]);
    }

    for (let k = 0; k < n; k++) {
      const u = p[k];
      const v = p[(k + 1) % n];
      a += u[0] * v[1] - v[0] * u[1];
    }

    ciudad.manzanas.push({ p, a: Math.abs(a / 2) });
    i += 3 + n * 2;
  }

  const e = dec(r.b, Int16Array);
  i = 0;
  while (i < e.length) {
    const n = e[i + 5];
    const p = [];
    for (let k = 0; k < n; k++) {
      p.push([e[i] + e[i + 6 + k * 2] / 10, e[i + 1] + e[i + 7 + k * 2] / 10]);
    }

    ciudad.edif.push({ x: e[i], z: e[i + 1], h: e[i + 2] / 10, t: e[i + 3], c: e[i + 4] & 0xffff, p });
    i += 6 + n * 2;
  }

  const t = dec(r.t, Int32Array);
  for (i = 0; i < t.length; i += 2) {
    const h = Math.sin(t[i] * 12.9898 + t[i + 1] * 78.233) * 43758.5453;
    if (h - Math.floor(h) < 0.1) {
      ciudad.arboles.push([t[i] / 4, t[i + 1] / 4]);
    }
  } // ciudad del desierto: solo uno de cada diez

  for (const f of ajustes) {
    f();
  }

  indexar();
  progreso(0.7, 'Trazando las calles');
}

// las calles que cruzan el Paseo Baquedano pasan en una sola línea recta, sin quiebres dentro del paseo
function enderezar() {
  const XO = 18;
  const XE = 68;
  const igual = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.3;

  const medir = c => {
    c.ac = [0];
    c.L = 0;
    for (let k = 1; k < c.p.length; k++) {
      c.ac.push((c.L += Math.hypot(c.p[k][0] - c.p[k - 1][0], c.p[k][1] - c.p[k - 1][1])));
    }
  };

  const corte = (c, x) => {
    for (let k = 1; k < c.p.length; k++) {
      const a = c.p[k - 1];
      const b = c.p[k];
      if (a[0] !== b[0] && (a[0] - x) * (b[0] - x) <= 0) {
        return [x, a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0])];
      }
    }

    return null;
  };

  const punta = c =>
    [c.p[0], c.p[c.p.length - 1]].find(q => q[0] > 35 && q[0] < 55 && q[1] > 100 && q[1] < 880);

  const V = ciudad.calles.filter(c => !c.ped && c.hw > 2.5 && punta(c));
  for (const o of V) {
    const n = punta(o);
    const A = corte(o, XO);
    if (!A) {
      continue;
    }

    const e = V.find(q => q !== o && igual(punta(q), n) && corte(q, XE));
    if (!e) {
      continue;
    }

    const B = corte(e, XE);
    const viejo = [...n];
    const N = [viejo[0], A[1] + ((B[1] - A[1]) * (viejo[0] - XO)) / (XE - XO)];
    for (const [c, X] of [
      [o, A],
      [e, B],
    ]) {
      const alFinal = igual(c.p[c.p.length - 1], viejo);
      const q = c.p.filter(u => u[0] <= XO || u[0] >= XE);
      c.p = alFinal ? [...q, X, [...N]] : [[...N], X, ...q];
      medir(c);
    }

    for (const c of ciudad.calles) {
      if (c.ped) {
        let t = 0;
        for (const k of [0, c.p.length - 1]) {
          if (igual(c.p[k], viejo)) {
            c.p[k] = [...N];
            t = 1;
          }
        }

        if (t) {
          medir(c);
        }
      }
    }
  }
}

// la orilla de Cavancha se traza con su línea de agua real: pendiente pareja en vez de los escalones del modelo de relieve
function nivelarPlaya(q) {
  const xs = q.map(u => u[0]);
  const zs = q.map(u => u[1]);
  const i0 = Math.floor((Math.min(...xs) - 110 - ciudad.x0) / ciudad.c);
  const i1 = Math.ceil((Math.max(...xs) + 110 - ciudad.x0) / ciudad.c);
  const j0 = Math.floor((zs[0] - ciudad.z0) / ciudad.c);
  const j1 = Math.ceil((Math.max(...zs) + 90 - ciudad.z0) / ciudad.c);
  for (let j = j0; j <= j1; j++) {
    for (let i = i0; i <= i1; i++) {
      const x = ciudad.x0 + (i + 0.5) * ciudad.c;
      const z = ciudad.z0 + (j + 0.5) * ciudad.c;
      let D = 1e9;
      let lado = 0;
      let punta = 0;
      for (let k = 0; k < q.length - 1; k++) {
        const [ax, az] = q[k];
        const dx = q[k + 1][0] - ax;
        const dz = q[k + 1][1] - az;
        const L = Math.hypot(dx, dz);
        const u = ((x - ax) * dx + (z - az) * dz) / (L * L);
        const t = Math.max(0, Math.min(1, u));
        const d = Math.hypot(x - ax - dx * t, z - az - dz * t);
        if (d < D) {
          D = d;
          lado = (x - ax) * dz - (z - az) * dx > 0 ? 1 : -1;
          punta = k === 0 && u < 0 ? -u * L : k === q.length - 2 && u > 1 ? (u - 1) * L : 0;
        }
      }

      const f = Math.max(0, Math.min(1, (90 - D) / 40)) * Math.max(0, 1 - punta / 30);
      const k = j * ciudad.w + i;
      if (f > 0) {
        ciudad.H[k] += (lado * D * (lado > 0 ? 0.05 : 0.045) - ciudad.H[k]) * f;
      }
    }
  }
}

// el paseo del norte de Cavancha queda en alto sobre la arena y baja de a poco hacia el sur
function subirPaseo() {
  const q = [
    [410, 1428], [416.5, 1439], [422.3, 1450], [429, 1463], [439, 1479], [452, 1500],
  ];

  for (let j = Math.floor((1425 - ciudad.z0) / ciudad.c); j <= (1505 - ciudad.z0) / ciudad.c; j++) {
    for (let i = Math.floor((400 - ciudad.x0) / ciudad.c); i <= (490 - ciudad.x0) / ciudad.c; i++) {
      const x = ciudad.x0 + (i + 0.5) * ciudad.c;
      const z = ciudad.z0 + (j + 0.5) * ciudad.c;
      const k = j * ciudad.w + i;
      let n = 1;
      while (n < 5 && q[n][1] < z) {
        n++;
      }

      const a = q[n - 1];
      const b = q[n];
      const g = a[0] + ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]);
      const w = Math.max(0, Math.min(1, ((x - g) * 0.86 + 1) / 6));
      const o = 6.4 - Math.max(0, z - 1432) * 0.048;
      if (w > 0 && ciudad.H[k] < o) {
        ciudad.H[k] += (o - ciudad.H[k]) * w;
      }
    }
  }
}

export const SM = new Map();
export const TS = new Map();
export const TB = new Map();

function indexar() {
  for (const b of ciudad.edif) {
    b.y = altura(b.x, b.z);
    b.top = b.y + b.h;
    pisable(b.p, b.top);
    b.p.forEach((u, i) => muro(u, b.p[(i + 1) % b.p.length], b.top));
  }

  for (const c of ciudad.calles) {
    let r = rango(c.p, TILE, 12);
    for (let i = r[0]; i <= r[1]; i++) {
      for (let j = r[2]; j <= r[3]; j++) {
        cel(TS, i, j, c);
      }
    }

    r = rango(c.p, 100, 5);
    for (let i = r[0]; i <= r[1]; i++) {
      for (let j = r[2]; j <= r[3]; j++) {
        cel(SM, i, j, c);
      }
    }
  }

  for (const b of ciudad.manzanas) {
    const r = rango(b.p, TILE, 3);
    for (let i = r[0]; i <= r[1]; i++) {
      for (let j = r[2]; j <= r[3]; j++) {
        cel(TB, i, j, b);
      }
    }
  }
}

export const cola = [];
