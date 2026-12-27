// Casas y edificios comunes, armados por sectores a medida que uno se acerca.
import { LIVIANO, RADIO, soltarCopia } from '../nucleo/aparato.js';
import { azar, THREE } from '../nucleo/motor3d.js';
import { cel } from '../nucleo/solidos.js';
import { ciudad } from './datos.js';
import { materialEdificios } from './fachadas.js';
import { altura } from './relieve.js';
import { escena } from './suelo.js';
import { conGrano } from './texturas.js';

const BLD = 400;

const PAL = {
  0: [
    '#d9c6a4',
    '#c98f6b',
    '#e6d9bd',
    '#b9c4b6',
    '#d8a78a',
    '#c9b48f',
    '#e2cfa0',
    '#a9b9c4',
    '#cdb7a0',
    '#d9d4c8',
    '#b87f63',
    '#e0b27a',
  ],
  1: [
    '#f3ecd8',
    '#8fc7bd',
    '#e6c57a',
    '#8fb0d6',
    '#f2e6ae',
    '#eeeeea',
    '#a9d3cf',
    '#d9a184',
    '#c9cfcf',
    '#b7cfa9',
  ],
  2: ['#e7e2d8', '#d8c6ab', '#cfd4d4', '#d2a583', '#e9dcc0', '#bfc9cc'],
  3: ['#d5d4cd', '#b9c2c4', '#cdbfa2', '#9fb0b5', '#d9cbb0'],
  4: ['#dcc9a6', '#cf9d78', '#e5dcc8', '#c0c9bd', '#d9b596', '#b7c0c6', '#d9cda9', '#c4886a'],
};

for (const k in PAL) {
  PAL[k] = PAL[k].map(c => new THREE.Color(c));
}

function geoEdificios(L) {
  const P = [];
  const Q = [];
  const K = [];
  const U = [];

  const v = (x, y, z, nx, ny, nz, c, a, b, l) => {
    P.push(x, y, z);
    Q.push(nx, ny, nz);
    K.push(c.r, c.g, c.b);
    U.push(a, b, l);
  };

  const quad = (a, b, y0, y1, nx, nz, c, u, v0, v1, l) => {
    v(a[0], y0, a[1], nx, 0, nz, c, 0, v0, l);
    v(b[0], y0, b[1], nx, 0, nz, c, u, v0, l);
    v(b[0], y1, b[1], nx, 0, nz, c, u, v1, l);
    v(a[0], y0, a[1], nx, 0, nz, c, 0, v0, l);
    v(b[0], y1, b[1], nx, 0, nz, c, u, v1, l);
    v(a[0], y1, a[1], nx, 0, nz, c, 0, v1, l);
  };

  const techo = new THREE.Color();
  for (const b of L) {
    if (b.torre) {
      continue;
    } // las torres de Cavancha van en cavancha2.js

    const id = b.x * 3.1 + b.z * 7.7;
    const q = azar(id);
    const pal = PAL[b.t];
    const c = pal[Math.floor(q * pal.length)].clone().multiplyScalar(0.86 + azar(id + 1) * 0.2);
    const top = b.top;
    const se = SENAS[b.x + ',' + b.z];
    if (se) {
      c.set(se[0]);
    }

    if (b.col) {
      c.set(b.col);
    }

    const G = b.t === 1 ? 5 : b.t === 2 ? (q < 0.5 ? 7 : 0) : b.t === 3 ? 9 : 0;
    const S = se ? se[1] : b.t === 1 ? 6 : b.t === 2 ? (q < 0.55 ? 3 : q < 0.87 ? 4 : 10) : b.t === 3 ? 8 : 2;
    const lis = b.t === 1 ? 13 : b.t === 3 ? 8 : 11;
    const fh = b.t === 3 ? 4.2 : b.t === 1 ? 3.6 : 2.8;
    b.p.forEach((a, i) => {
      const e = b.p[(i + 1) % b.p.length];
      const dx = e[0] - a[0];
      const dz = e[1] - a[1];
      const l = Math.hypot(dx, dz);
      if (l < 0.05) {
        return;
      }

      const nx = -dz / l;
      const nz = dx / l;
      const y0 = Math.min(altura(a[0], a[1]), altura(e[0], e[1])) - 0.15;
      const gh = Math.min(fh, Math.max(2.2, top - y0));
      const w = b.t === 3 ? 7 : b.t === 1 ? 4.2 : 4;
      const n = Math.max(1, Math.round(l / w));
      const ch = l < 2.4;
      let g = G;
      if (b.t === 0 || b.t === 4) {
        g = azar(id + i * 3) < 0.3 ? 1 : 0;
      }

      if (b.t === 4 && azar(id + 5) < 0.16) {
        g = 7;
      }

      if (b.t === 3 && i % 3) {
        g = 8;
      }

      quad(a, e, y0, y0 + gh, nx, nz, c, ch ? l / 4 : n, 0, 1, ch ? lis : g);
      const r = top - y0 - gh;
      if (r > 0.1) {
        const f = Math.max(1, Math.round(r / fh));
        const corto = r < 1.6;
        quad(
          a,
          e,
          y0 + gh,
          top,
          nx,
          nz,
          c,
          ch ? l / 4 : n,
          corto ? 0.02 : 1,
          corto ? 0.2 : 1 + f,
          ch || corto ? lis : S,
        );
      }
    });
    const s = b.c;
    techo
      .setRGB(((s >> 10) & 31) / 31, ((s >> 5) & 31) / 31, (s & 31) / 31, THREE.SRGBColorSpace)
      .lerp(new THREE.Color(q < 0.4 ? '#b9ab98' : q < 0.7 ? '#9d948a' : '#c9c1b3'), 0.6);
    const R = b.t === 3 ? 14 : 12;
    const ct = b.p.map(p => new THREE.Vector2(p[0], p[1]));
    let tri = [];
    try {
      tri = THREE.ShapeUtils.triangulateShape(ct, []);
    } catch {}

    for (const [i, j, k] of tri) {
      const A = ct[i];
      let B = ct[j];
      let C = ct[k];
      if ((B.y - A.y) * (C.x - A.x) - (B.x - A.x) * (C.y - A.y) < 0) {
        [B, C] = [C, B];
      }

      for (const p of [A, B, C]) {
        v(p.x, top, p.y, 0, 1, 0, techo, p.x / 9, p.y / 9, R);
      }
    }

    const caja = (x, z, w, d, h, col, l) => {
      const p = [
        [x - w, z - d],
        [x - w, z + d],
        [x + w, z + d],
        [x + w, z - d],
      ].reverse();

      p.forEach((a, i) => {
        const e = p[(i + 1) % 4];
        const ex = e[0] - a[0];
        const ez = e[1] - a[1];
        const m = Math.hypot(ex, ez);
        quad(a, e, top, top + h, ez === 0 && ex === 0 ? 0 : -ez / m, ex / m, col, m / 4, 0, h / 3, l);
      });
      for (const j of [
        [0, 1, 2],
        [0, 2, 3],
      ]) {
        let [A, B, C] = j.map(k => p[k]);
        if ((B[1] - A[1]) * (C[0] - A[0]) - (B[0] - A[0]) * (C[1] - A[1]) < 0) {
          [B, C] = [C, B];
        }

        for (const o of [A, B, C]) {
          v(o[0], top + h, o[1], 0, 1, 0, col, 0, 0, 12);
        }
      }
    };

    if (b.t === 2) {
      caja(b.x, b.z, 3, 2.4, 3, c, 11);
    } else if ((b.t === 0 || b.t === 4) && q > 0.62) {
      caja(b.x, b.z, 0.6, 0.6, 1.3, new THREE.Color(q > 0.85 ? '#3f6fa0' : '#2f3336'), 11);
    } // estanque de agua
  }

  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(Q, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3));
  g.setAttribute('fu', new THREE.Float32BufferAttribute(U, 3));
  g.computeBoundingSphere();
  return g;
}

// edificios altos del borde de Cavancha: color y fachada según fotos (posición: color, capa de fachada)
const SENAS = {
  '721,1868': ['#f1f3f4', 6],
  '728,1985': ['#cdbb92', 3],
  '782,1988': ['#cdbb92', 3],
  '727,2043': ['#cdbb92', 3],
  '783,2045': ['#cdbb92', 3],
  '735,2181': ['#4a78b4', 4],
  '704,2217': ['#c4ab72', 3],
  '615,2452': ['#4c9a80', 10],
  '582,2543': ['#5c686c', 10],
  '867,1965': ['#c39a6d', 4],
  '771,1656': ['#c9b083', 3],
  '635,1656': ['#c9b083', 3],
};

const bl = [];
let matE;
let revisa = 0;

export function prepararEdificios() {
  matE = conGrano(materialEdificios(), 'float(abs(vF.z - 5.5) < 1. || abs(vF.z - 13.) < .5)');
  const m = new Map();
  for (const b of ciudad.edif) {
    cel(m, Math.floor(b.x / BLD), Math.floor(b.z / BLD), b);
  }

  for (const L of m.values()) {
    bl.push({ L, x: (Math.floor(L[0].x / BLD) + 0.5) * BLD, z: (Math.floor(L[0].z / BLD) + 0.5) * BLD });
  }
}

export function construirEdificios(px, pz, ms) {
  // levanta las manzanas más cercanas primero
  const t = performance.now();
  while (performance.now() - t < ms) {
    let b = null;
    let d = 1e12;
    for (const q of bl) {
      if (!q.m) {
        const e = (q.x - px) ** 2 + (q.z - pz) ** 2;
        if (e < d) {
          d = e;
          b = q;
        }
      }
    }

    if (LIVIANO && t > revisa) {
      revisa = t + 2000;
      for (const q of bl) {
        if (q.m && Math.hypot(q.x - px, q.z - pz) > RADIO + 450) {
          escena.remove(q.m);
          q.m.geometry.dispose();
          q.m = null;
        }
      }
    }

    if (!b || d > RADIO * RADIO) {
      return false;
    }

    b.m = new THREE.Mesh(soltarCopia(geoEdificios(b.L)), matE);
    b.m.castShadow = b.m.receiveShadow = true;
    escena.add(b.m);
  }

  return true;
}

export function sombrasCerca(px, pz) {
  for (const b of bl) {
    if (b.m) {
      b.m.castShadow = Math.hypot(b.x - px, b.z - pz) < 520;
    }
  }
}
