// Volúmenes sólidos tomados de las mallas: altura, apoyo y empuje.
import { altura } from '../ciudad/relieve.js';

const C = 0.25;
const N = 64;
const T_ = C * N;
const hojas = new Map();
const LL = (x, z) => Math.floor(x / T_) + Math.floor(z / T_) * 4096;

let ultima = { k: null, h: null }; // los puntos seguidos casi siempre caen en la misma hoja

function pon(x, z, y) {
  const a = Math.floor(x / T_);
  const b = Math.floor(z / T_);
  const k = a + b * 4096;
  if (ultima.k !== k) {
    let h = hojas.get(k);
    if (!h) {
      hojas.set(k, (h = new Float32Array(N * N).fill(-99)));
    }

    ultima = { k, h };
  }

  const { h } = ultima;
  const i = Math.floor((x - a * T_) / C) + Math.floor((z - b * T_) / C) * N;
  if (y > h[i]) {
    h[i] = y;
  }
}

function crudo(x, z) {
  const h = hojas.get(LL(x, z));
  return h
    ? h[Math.floor((x - Math.floor(x / T_) * T_) / C) + Math.floor((z - Math.floor(z / T_) * T_) / C) * N]
    : -99;
}

// lo que pasa sobre la cabeza guarda su altura real (sumada a 1000): así no frena a quien anda por los techos
export function alto(x, z) {
  const h = crudo(x, z);
  return h > 900 ? 99 : h;
}

// recorre cada triángulo y anota, por cuadritos de 25 cm, hasta dónde sube lo que hay entre el suelo y la cabeza
export function anotar(malla) {
  const g = malla.geometry;
  const P = g.attributes.position.array;
  const ix = g.index?.array;
  const n = ix ? ix.length : P.length / 3;
  malla.updateMatrixWorld();
  const m = malla.matrixWorld.elements;

  const V = i => {
    const k = (ix ? ix[i] : i) * 3;
    const x = P[k];
    const y = P[k + 1];
    const z = P[k + 2];
    return [
      m[0] * x + m[4] * y + m[8] * z + m[12],
      m[1] * x + m[5] * y + m[9] * z + m[13],
      m[2] * x + m[6] * y + m[10] * z + m[14],
    ];
  };

  const corta = (q, y, s) => {
    const o = [];
    for (let i = 0; i < q.length; i++) {
      const a = q[i];
      const b = q[(i + 1) % q.length];
      const da = (a[1] - y) * s;
      const db = (b[1] - y) * s;
      if (da >= 0) {
        o.push(a);
      }

      if (da * db < 0) {
        const t = da / (da - db);
        o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]);
      }
    }

    return o;
  };

  for (let i = 0; i < n; i += 3) {
    const a = V(i);
    const b = V(i + 1);
    const c = V(i + 2);
    const lo = Math.min(a[1], b[1], c[1]);
    const hi = Math.max(a[1], b[1], c[1]);
    const s = Math.max(altura((a[0] + b[0] + c[0]) / 3, (a[2] + b[2] + c[2]) / 3), 0);
    if (lo > s + 1.75 || hi < s + 0.07) {
      continue;
    }

    let q = [a, b, c];
    if (lo < s + 0.07) {
      q = corta(q, s + 0.07, 1);
    }

    if (hi > s + 2.2) {
      q = corta(q, s + 2.2, -1);
    }

    for (let k = 2; k < q.length; k++) {
      const A = q[0];
      const B = q[k - 1];
      const D = q[k];

      const L = Math.max(
        Math.hypot(B[0] - A[0], B[2] - A[2]),
        Math.hypot(D[0] - A[0], D[2] - A[2]),
        Math.hypot(D[0] - B[0], D[2] - B[2]),
      );

      const e = Math.min(400, Math.max(1, Math.ceil(L / 0.2)));
      for (let u = 0; u <= e; u++) {
        for (let w = 0; w <= e - u; w++) {
          const f = u / e;
          const h = w / e;
          const y = A[1] + (B[1] - A[1]) * f + (D[1] - A[1]) * h;
          pon(
            A[0] + (B[0] - A[0]) * f + (D[0] - A[0]) * h,
            A[2] + (B[2] - A[2]) * f + (D[2] - A[2]) * h,
            y > s + 2.12 ? 1000 + hi : y,
          );
        }
      }
    }
  }
}

// árboles y postes: círculos que se rehacen al cambiar de sector
let circ = new Map();
const G = 5;

export function vaciar() {
  circ = new Map();
}

export function circulo(x, z, r, top) {
  const k = Math.floor(x / G) + Math.floor(z / G) * 100000;
  const L = circ.get(k);
  if (L) {
    L.push([x, z, r, top]);
  } else {
    circ.set(k, [[x, z, r, top]]);
  }
}

export function empujar(o, r, y) {
  let hit = null;
  const i = Math.floor(o.x / G);
  const j = Math.floor(o.z / G);
  for (let a = i - 1; a <= i + 1; a++) {
    for (let b = j - 1; b <= j + 1; b++) {
      for (const c of circ.get(a + b * 100000) || []) {
        if (c[3] < y + 0.4) {
          continue;
        }

        const dx = o.x - c[0];
        const dz = o.z - c[1];
        const d = Math.hypot(dx, dz);
        const m = r + c[2] - d;
        if (m <= 0) {
          continue;
        }

        const nx = d > 0.001 ? dx / d : 1;
        const nz = d > 0.001 ? dz / d : 0;
        o.x += nx * m;
        o.z += nz * m;
        hit = { nx, nz, top: c[3] };
      }
    }
  }

  return hit;
}

export function tapado(x, z, y, paso = 0.5) {
  let h = crudo(x, z);
  if (h > 900) {
    if (y < Math.max(altura(x, z), 0) + 2.2) {
      return true;
    }

    h -= 1000;
  }

  return h > y + paso;
}

export const cabe = (x, z, y, r, paso = 0.5) =>
  !(
    tapado(x, z, y, paso) ||
    tapado(x + r, z, y, paso) ||
    tapado(x - r, z, y, paso) ||
    tapado(x, z + r, y, paso) ||
    tapado(x, z - r, y, paso)
  );
