// Teatro Municipal y sus gradas.
import { THREE } from '../../nucleo/motor3d.js';
import { PI } from '../../nucleo/utilidades.js';
import { baranda, medio } from './base.js';
import { GRADAS } from './medidas.js';

// Teatro Municipal: celeste con molduras blancas, cuerpo central con frontón y lira, dos alas con estatuas, puertas de pino y gradas anchas
const K = '#91a8c6';
const K2 = '#7f97b8';
const W = '#f6f7f8';
const MA = '#9c5428';
const MB = '#7d3f1c';
const VI = '#2f3b46';
const y1 = 6.2;
const y2 = 11.1;

/** Volúmenes: sala, caja escénica y techos de zinc. */
function volumenesTeatro(p) {
  const G = '#c3c6c8';
  p.caja(27, y2, 34, 0, 0, -18, K);
  p.caja(30.4, y1 + 0.1, 5.4, 0, 0, -3.1, K);
  p.caja(27.6, 0.28, 34.4, 0, y2, -18, G);
  p.dos(24, 3.1, 30, 0, y2 + 0.2, -19.6, '#cfd3d6');
  p.dos(10.6, 3.4, 9, 0, y2 + 0.9, -4, '#c5cacd');
  p.caja(20, 13.6, 13, 0, 0, -39.6, '#aebccb');
  p.dos(20.6, 3, 13.4, 0, 13.6, -39.6, '#c9d0d5');
}

/** Terraza honda delante de las puertas (ahí tocan las bandas) y gradas de tres lados. */
function terrazaTeatro(p) {
  const HO = '#c9c8c3';
  p.caja(GRADAS[0][0], 0.6, GRADAS[0][1] + 3, 0, -0.6, (GRADAS[0][1] - 3) / 2, HO);
  GRADAS.forEach(([w, f], i) => {
    p.caja(w, 0.16, f + 3, 0, i * 0.16, (f - 3) / 2, i % 2 ? '#b9bab7' : HO);
    p.caja(w - 0.1, 0.012, 0.06, 0, i * 0.16 + 0.156, f - 0.05, '#8f908c');
  });
  for (let i = 0; i < 6; i++) {
    p.caja(28.4, 0.006, 0.03, 0, 0.958, 2.6 + i * 1.5, '#a3a39e');
  }

  for (let i = 0; i < 15; i++) {
    p.caja(0.03, 0.006, 9.2, -13.3 + i * 1.9, 0.958, 5.8, '#a3a39e');
  }
}

/** Cuerpo bajo de las alas y cornisas. */
function alasTeatro(p, copa, portal, ventanal, nicho, col, sillar) {
  p.caja(30.8, 0.3, 0.7, 0, y1 - 0.35, -0.25, W);
  p.caja(27.3, 0.22, 0.5, 0, y1 + 0.12, -0.8, W);
  p.caja(27.2, 0.32, 0.5, 0, 10.05, -0.85, W);
  p.caja(27.7, 0.3, 0.95, 0, y2 - 0.3, -0.75, W);
  for (const s of [-1, 1]) {
    const z = -0.95;
    const zb = -0.4;
    p.caja(8.2, 1, 0.4, s * 9.4, y2 + 0.1, -0.9, K);
    p.caja(8.4, 0.2, 0.6, s * 9.4, y2 + 1.1, -0.9, W);
    p.caja(8.3, 0.14, 0.5, s * 9.4, y2 + 0.12, -0.85, W);
    for (let i = 0; i < 9; i++) {
      p.add(new THREE.TorusGeometry(0.24, 0.06, 5, 12), W, s * (5.9 + i * 0.86), y2 + 0.64, -0.68);
    }

    for (const x of [7.6, 11.4]) {
      copa(s * x, y2 + 1.25, -0.9);
    }

    for (let i = 0; i < 11; i++) {
      p.add(
        new THREE.CylinderGeometry(0.13, 0.13, 0.08, 10).rotateX(PI / 2),
        W,
        s * (5.9 + i * 0.73),
        10.58,
        z + 0.05,
      );
    }

    portal(s * 9.5, zb, 1.75, 3.7);
    for (const o of [-1.4, 1.4]) {
      col(s * 9.5 + o, 0.95, zb + 0.25, 4.35);
    }

    p.caja(3.6, 0.42, 0.75, s * 9.5, 5.3, zb + 0.2, W);
    portal(s * 14, zb, 1.35, 3.35, 0);
    ventanal(s * 9.5, y1 + 0.75, z, 1.55, 3);
    baranda(p, 2, s * 9.5, y1 + 0.3, z + 0.4, W, 0, 0.75);
    p.caja(2.3, 0.16, 0.7, s * 9.5, y1 + 0.2, z + 0.25, W);
    for (const o of [-1.35, 1.35]) {
      col(s * 9.5 + o, y1 + 0.3, z + 0.2, 3.55, 0.17);
    }

    for (const o of [-2.7, 2.7]) {
      nicho(s * 9.5 + o, y1 + 1.05, z);
    }

    sillar(s * 13.2, y1 + 0.3, z + 0.04, 3.6, 0.55);
    sillar(s * 12.35, 0.95, zb, 4.8, 0.3);
    p.caja(0.3, 4.8, 0.14, s * 15.05, 0.95, zb, W);
    // roleo que baja del ala al cuerpo lateral
    p.caja(1.8, 0.2, 0.4, s * 14.4, y1 + 0.1, -0.8, W);
    p.add(
      new THREE.TorusGeometry(0.42, 0.11, 6, 14, PI * 1.6),
      W,
      s * 14.75,
      y1 + 0.6,
      -0.8,
      0,
      0,
      s > 0 ? PI : 0,
    );
    p.add(
      new THREE.TorusGeometry(1.15, 0.11, 6, 12, PI / 2),
      W,
      s * 14.75,
      y1 + 1.95,
      -0.8,
      0,
      0,
      s > 0 ? PI : -PI / 2,
    );
    // costado: ventanas altas y cornisas
    p.caja(0.3, 0.3, 33, s * 13.6, y1 - 0.3, -18.5, W);
    p.caja(0.5, 0.3, 34, s * 13.6, y2 - 0.25, -18, W);
    for (let i = 0; i < 8; i++) {
      const zz = -5 - i * 3.7;
      for (const [y, h] of [
        [1.4, 2.4],
        [6.9, 2.7],
      ]) {
        if (y < 2 && i % 3 === 2) {
          continue;
        }

        p.caja(0.14, h + 0.4, 1.5, s * 13.5, y - 0.2, zz, W);
        p.caja(0.2, h, 1.1, s * 13.52, y, zz, VI);
        p.caja(0.26, h, 0.08, s * 13.52, y, zz, W);
      }
    }
  }
}

/** Pabellón central. */
function pabellonCentral(p, sillar, portal, ventanal, col) {
  p.caja(10.6, y1, 2.6, 0, 0, -0.35, K);
  p.caja(10.3, 5.6, 2, 0, y1, -0.35, K);
  for (const s of [-1, 1]) {
    sillar(s * 4.95, 0.95, 0.98, 4.7, 0.75);
  }

  p.caja(11.2, 0.38, 3.2, 0, y1 - 0.4, -0.3, W);
  for (const x of [-3.1, 0, 3.1]) {
    portal(x, 0.95, 2.15, 3.9);
    ventanal(x, y1 + 0.7, 0.66, 1.6, 3);
    baranda(p, 1.9, x, y1 + 0.05, 1.05, W, 0, 0.75);
    p.caja(1.1, 0.85, 0.08, x, y1 + 4.15, 0.68, K2);
    p.add(new THREE.TorusGeometry(0.3, 0.09, 6, 12), W, x, y1 + 4.55, 0.74);
    for (const u of [-1, 1]) {
      p.caja(0.36, 0.12, 0.08, x + u * 0.5, y1 + 4.5, 0.74, W, 0, 0, u * 0.5);
    }
  }

  for (const x of [-4.6, -1.55, 1.55, 4.6]) {
    p.add(new THREE.TorusGeometry(0.26, 0.07, 6, 12), W, x, 5.05, 1.02);
  }

  for (const x of [-1.55, 1.55]) {
    p.caja(0.62, 3, 0.2, x, 0.95, 1, W);
  }

  for (const x of [-4.85, -4.25, -1.55, 1.55, 4.25, 4.85]) {
    col(x, y1, 0.98, 4.95, 0.22);
  }

  p.caja(10.9, 0.5, 2.8, 0, y1 + 4.95, -0.05, W);
  p.caja(10.6, 0.5, 2.4, 0, y1 + 5.4, -0.05, K);
  p.caja(11.5, 0.3, 3.2, 0, y1 + 5.9, -0.05, W);
  p.dos(11.5, 2.35, 3, 0, y1 + 6.2, -0.05, W);
  p.dos(9.1, 1.72, 3.06, 0, y1 + 6.36, -0.05, K);
  const z = 1.52;
  const y = y1 + 6.62;
  p.esf(0.34, 0, y + 0.42, z, W, 1, 8);
  for (const u of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      p.add(
        new THREE.TorusGeometry(0.26 - i * 0.05, 0.06, 5, 10),
        W,
        u * (0.75 + i * 0.68),
        y + 0.24 - i * 0.05,
        z,
      );
    }

    p.caja(2.4, 0.06, 0.05, u * 1.9, y, z, W);
  }
}

/** Remate del frontón. */
function remateTeatro(p, lira) {
  const L = Math.hypot(5.75, 2.35);
  const a = Math.atan2(2.35, 5.75);
  for (const s of [-1, 1]) {
    p.caja(L + 0.3, 0.24, 3.3, s * 2.88, y1 + 7.32, -0.05, W, 0, 0, -s * a);
  }

  lira(0, y1 + 8.45, 0.7, 1.15);
  for (const s of [-1, 1]) {
    p.cil(0.2, 0.3, 0.3, s * 5.4, y1 + 6.3, 0.9, W, 8);
    for (const u of [-0.5, -0.25, 0, 0.25, 0.5]) {
      p.caja(0.13, 0.75, 0.1, s * 5.4 + u * 0.45, y1 + 6.5, 0.9, W, 0, 0, -u);
    }
  }
}

export function teatro(p) {
  const lira = (x, y, z, e) => {
    p.cil(0.3 * e, 0.5 * e, 0.45 * e, x, y, z, W, 10);
    for (const u of [-1, 1]) {
      p.caja(0.12 * e, 1.1 * e, 0.12 * e, x + u * 0.36 * e, y + 0.5 * e, z, W, 0, 0, u * 0.22);
      p.esf(0.13 * e, x + u * 0.52 * e, y + 1.6 * e, z, W, 1, 6);
    }

    p.caja(0.95 * e, 0.1 * e, 0.1 * e, x, y + 1.42 * e, z, W);
    for (const u of [-0.15, 0, 0.15]) {
      p.caja(0.035 * e, 1 * e, 0.035 * e, x + u * e, y + 0.45 * e, z, W);
    }
  };

  const copa = (x, y, z) => {
    p.caja(0.42, 0.35, 0.42, x, y, z, W);
    p.cil(0.27, 0.1, 0.42, x, y + 0.35, z, W, 8);
    p.esf(0.2, x, y + 0.85, z, W, 0.8, 8);
  };

  const portal = (x, z, w, h, b = 1) => {
    const r = w / 2;
    const e = h - r;
    medio(p, w + 0.56, h + 0.28, x, 0.95, z, W, 0.1);
    medio(p, w, h, x, 0.95, z + 0.04, VI, 0.1);
    p.caja(w - 0.06, e - 0.1, 0.1, x, 0.95, z + 0.13, MA);
    p.caja(0.07, e - 0.1, 0.05, x, 0.95, z + 0.18, MB);
    for (const u of [-1, 1]) {
      for (const [a, c] of [
        [0.18, e * 0.28],
        [e * 0.4, e * 0.5],
      ]) {
        p.caja(w * 0.33, c, 0.03, x + u * w * 0.24, 0.95 + a, z + 0.185, MB);
      }
    }

    p.caja(w + 0.1, 0.14, 0.16, x, 0.95 + e - 0.12, z + 0.12, W);
    for (const u of [-0.55, 0, 0.55]) {
      p.caja(0.06, r * 0.9, 0.05, x + Math.sin(u) * r * 0.45, 0.95 + e, z + 0.13, W, 0, 0, -u);
    }

    if (b) {
      p.caja(0.34, 0.5, 0.2, x, 0.95 + h - 0.1, z + 0.08, W);
    }
  };

  const ventanal = (x, y, z, w, h) => {
    medio(p, w + 0.5, h + 0.25, x, y, z, W, 0.1);
    medio(p, w, h, x, y, z + 0.04, VI, 0.1);
    p.caja(0.1, h - 0.1, 0.06, x, y, z + 0.14, W);
    p.caja(w, 0.12, 0.06, x, y + h - w / 2 - 0.1, z + 0.14, W);
    for (const u of [-1, 1]) {
      p.caja(0.06, h - w / 2, 0.06, x + u * (w / 2 - 0.06), y, z + 0.13, W);
    }

    p.caja(0.3, 0.42, 0.2, x, y + h, z + 0.08, W);
  };

  const nicho = (x, y, z) => {
    p.caja(1.35, 2.5, 0.1, x, y, z, W);
    medio(p, 0.85, 2.2, x, y + 0.15, z + 0.03, K2, 0.1);
    p.cil(0.2, 0.28, 0.3, x, y + 0.15, z + 0.24, W, 10);
    p.cil(0.13, 0.23, 1.05, x, y + 0.45, z + 0.24, W, 10);
    p.esf(0.21, x, y + 1.42, z + 0.24, W, 0.8, 8);
    p.esf(0.13, x, y + 1.72, z + 0.24, W, 1.15, 8);
    p.caja(1.7, 0.16, 0.36, x, y + 2.5, z + 0.1, W);
    p.dos(1.75, 0.5, 0.34, x, y + 2.66, z + 0.1, W);
    p.caja(1.6, 0.16, 0.4, x, y - 0.12, z + 0.1, W);
    p.dos(0.9, 0.01, 0.2, x, y - 0.5, z + 0.1, W);
    for (const u of [-0.55, 0.55]) {
      p.caja(0.16, 0.4, 0.22, x + u, y - 0.5, z + 0.08, W);
    }
  };

  const col = (x, y, z, h, r = 0.2) => {
    p.caja(r * 3, 0.4, r * 3, x, y, z, W);
    p.cil(r * 0.88, r, h - 0.9, x, y + 0.4, z, W, 10);
    p.cil(r * 1.5, r * 0.95, 0.4, x, y + h - 0.5, z, W, 8);
    p.caja(r * 3.1, 0.14, r * 3.1, x, y + h - 0.12, z, W);
  };

  const sillar = (x, y, z, h, w = 0.7) => {
    const n = Math.round(h / 0.42);
    for (let i = 0; i < n; i++) {
      p.caja(w, h / n - 0.05, 0.16, x, y + (i * h) / n, z, W);
    }
  };

  volumenesTeatro(p);
  terrazaTeatro(p);
  alasTeatro(p, copa, portal, ventanal, nicho, col, sillar);
  pabellonCentral(p, sillar, portal, ventanal, col);
  remateTeatro(p, lira);
}
