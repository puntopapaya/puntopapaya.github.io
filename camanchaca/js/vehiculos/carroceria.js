// Carrocería, ruedas y versión estacionada de cada auto.
import { THREE } from '../nucleo/motor3d.js';
import { Pieza } from '../nucleo/pieza.js';
import { PI } from '../nucleo/utilidades.js';
import { F, ficha, gen } from './catalogo.js';
import { carroceriaDemio, ruedaDemio } from './demio.js';

const N = '#17242a';
const G = '#1b1e20';
export const ruedaDe = i => (gen(i) ? ruedaDemio[gen(i)] : rueda);
const g = 0.09;

/** Pasos de rueda, estribo y juntas de puerta. */
function costadosAuto(m, w, p, l, col, D, mus, bt, zA, zm) {
  for (const z of m.ejes) {
    for (const k of [-1, 1]) {
      p.add(
        new THREE.CylinderGeometry(m.rr + 0.07, m.rr + 0.07, 0.06, 18).rotateZ(PI / 2),
        G,
        k * (w / 2 - 0.014),
        m.rr + 0.01,
        z,
      );
    }
  }

  p.caja(w - 0.1, 0.16, l - 0.7, 0, 0.2, 0, G);
  for (const k of [-1, 1]) {
    const X = k * (w / 2 + 0.002);
    for (const z of m.f === 'coupe' || mus
      ? [zA - 0.15, zA - 1.35]
      : [zA - 0.12, zm - 0.04, m.ejes[1] + 0.42]) {
      p.caja(0.012, bt - 0.5, 0.016, X, 0.46, z, G);
    }

    for (const z of m.f === 'coupe' || mus ? [zA - 1.2] : [zm + 0.12, m.ejes[1] + 0.56]) {
      p.caja(0.03, 0.035, 0.17, X, bt - 0.13, z, col);
    }

    p.caja(0.02, 0.05, l * 0.42, X, 0.36, 0, D ? col : G);
    p.caja(0.19, 0.13, 0.11, k * (w / 2 + 0.06), bt + 0.05, zA - 0.28, col);
    p.caja(0.05, 0.06, 0.06, k * (w / 2 - 0.06), bt + 0.03, zA - 0.28, G);
  }
}

/** Frente: focos, parrilla y patente. */
function frenteAuto(s, cuad, a, m, w, D, p, dl, mus, col, bt, zA) {
  const fy = s.nar - (cuad ? 0.16 : 0.13);
  const fw = cuad ? 0.3 : 0.38;
  const zf = a + 0.03;
  for (const k of [-1, 1]) {
    const X = k * (w / 2 - fw / 2 - 0.05);
    if (D || m.f === 'hatch') {
      dl.add(
        new THREE.SphereGeometry(0.17, 10, 8).scale(1.05, 0.72, 0.75).rotateY(k * 0.45),
        '#fff',
        k * (w / 2 - 0.22),
        fy + 0.02,
        a - 0.16,
      );
    } else if (mus) {
      for (const u of [-0.1, 0.1]) {
        dl.add(new THREE.CylinderGeometry(0.085, 0.085, 0.05, 12).rotateX(PI / 2), '#fff', X + u, fy, zf);
      }
    } else {
      dl.caja(fw, cuad ? 0.2 : 0.13, 0.09, X, fy - 0.07, zf - 0.03, '#fff');
    }

    p.add(
      new THREE.CylinderGeometry(0.06, 0.06, 0.04, 10).rotateX(PI / 2),
      '#cfd3d2',
      k * (w / 2 - 0.26),
      0.42,
      a + 0.01,
    );
  }

  if (mus) {
    p.caja(w - 0.3, 0.24, 0.05, 0, fy - 0.12, zf - 0.03, G);
    p.caja(w * 0.6, 0.07, 0.8, 0, bt - 0.1, zA + 0.75, col);
  } else if (D) {
    p.add(
      new THREE.CylinderGeometry(0.36, 0.3, 0.05, 18, 1).rotateX(PI / 2).scale(1, 0.34, 1),
      G,
      0,
      0.43,
      zf,
    );
    p.caja(0.5, 0.05, 0.05, 0, fy, zf - 0.02, G);
  } else {
    p.caja(
      w - fw * 2 - 0.3,
      m.f === 'suv' || m.f === 'pick' ? 0.24 : 0.13,
      0.05,
      0,
      fy - 0.08,
      zf - 0.02,
      m.f === 'sedan' ? '#8f9496' : G,
    );
  }

  p.caja(w * 0.55, 0.12, 0.05, 0, 0.36, a, G);
  p.caja(0.4, 0.12, 0.03, 0, 0.37, a + 0.05, '#ecebe4');
}

/** Trasera: luces y patente. */
function traseraAuto(a, m, s, w, D, tr, mus, bk, p) {
  const zt = -a - 0.045;
  for (const k of [-1, 1]) {
    const X = k * (w / 2 - 0.13);
    if (s.mal && m.f !== 'pick') {
      tr.caja(
        mus ? w * 0.4 : 0.36,
        0.15,
        0.08,
        k * (w / 2 - (mus ? w * 0.22 : 0.23)),
        bk - 0.28,
        zt + 0.02,
        '#f00',
      );
    } else if (D) {
      tr.add(
        new THREE.SphereGeometry(0.15, 10, 8).scale(0.8, 1.25, 0.5),
        '#f00',
        k * (w / 2 - 0.17),
        bk - 0.17,
        zt + 0.1,
      );
    } else {
      tr.caja(0.15, m.f === 'pick' ? 0.28 : 0.36, 0.08, X, bk - 0.28, zt + 0.04, '#f00');
    }
  }

  p.caja(0.4, 0.12, 0.03, 0, s.mal ? 0.5 : 0.68, zt - 0.005, '#ecebe4');
  p.caja(w - 0.16, 0.1, 0.06, 0, 0.36, zt + 0.02, m.f === 'pick' ? '#8f9496' : G);
  return zt;
}

export function carroceria(i, col) {
  // [carrocería, faros, luces traseras]
  if (gen(i)) {
    return carroceriaDemio(gen(i), col);
  }

  const m = ficha(i);
  const s = F[m.f];
  const { l, w, h } = m;
  const a = l / 2;
  const D = i === 0;
  const p = new Pieza();
  const dl = new Pieza();
  const tr = new Pieza();
  const cuad = m.f === 'alto' || m.f === 'furgon';
  const mus = m.f === 'muscle';
  const b0 = mus || m.f === 'suv' || m.f === 'pick' ? 0.4 : 0.28;

  const per = (pts, W, c, x = 0, bis = 0.06) => {
    const S = new THREE.Shape(pts.map(q => new THREE.Vector2(...q)));
    p.add(
      new THREE.ExtrudeGeometry(S, {
        depth: Math.max(0.01, W - bis * 2),
        bevelEnabled: bis > 0,
        bevelSize: bis,
        bevelThickness: bis,
        bevelSegments: 2,
        steps: 1,
      })
        .translate(0, 0, -(W - bis * 2) / 2)
        .rotateY(-PI / 2),
      c,
      x,
      0,
      0,
    );
  };

  const bt = s.belt;
  const bk = s.mal || bt + s.sub;
  const zA = a - s.cap;
  const zB = zA - s.par;
  const zC = -a + s.fin;
  const zD = -a + s.luna;
  const W2 = w * (cuad ? 0.93 : 0.87);
  // cuerpo inferior
  per(
    [
      [-a + 0.1, b0],
      [-a + 0.02, 0.52],
      [-a + 0.04, bk - 0.14],
      [-a + 0.12, bk - 0.02],
      [zA, bt],
      [zA + s.cap * 0.55, bt - (bt - s.nar) * 0.32],
      [a - 0.2, s.nar + 0.02],
      [a - 0.07, s.nar - 0.12],
      [a - 0.04, 0.5],
      [a - 0.12, b0],
    ],
    w,
    col,
  );
  // cabina oscura, techo y parantes del color de la carrocería
  per(
    [
      [zD, bk - 0.06],
      [zC, h - 0.05],
      [zB, h - 0.04],
      [zA + 0.04, bt - 0.05],
    ],
    W2,
    N,
    0,
    0.05,
  );
  per(
    [
      [zC - 0.02, h - 0.06],
      [zC + 0.1, h],
      [zB - 0.12, h],
      [zB + 0.05, h - 0.07],
    ],
    W2 - 0.03,
    col,
    0,
    0.05,
  );
  const x = W2 / 2 + 0.004;

  const par = q => {
    for (const k of [-1, 1]) {
      per(q, 0.03, col, k * x, 0);
    }
  };

  par([
    [zA + 0.1, bt - 0.02],
    [zA + 0.1 - g * 1.4, bt - 0.02],
    [zB - g, h - 0.08],
    [zB + 0.02, h - 0.06],
  ]);
  par([
    [zD - 0.02, bk - 0.04],
    [zC - 0.02, h - 0.06],
    [zC + (mus ? 0.5 : 0.2), h - 0.07],
    [zD + (s.mal ? 0.24 : 0.2) + (mus ? 0.5 : 0), bk - 0.04],
  ]);

  const zm =
    m.f === 'pick' ? (zB + zC) / 2 - 0.1 : zB - (zB - zC) * (mus || m.f === 'coupe' ? 0.9 : 0.42) + 0.12;

  if (!mus && m.f !== 'coupe') {
    par([
      [zm, bt],
      [zm - 0.08, bt],
      [zm - 0.1, h - 0.07],
      [zm - 0.02, h - 0.07],
    ]);
  }

  if (['van', 'furgon', 'wagon', 'suv'].includes(m.f)) {
    const z = zD + (zm - zD) * 0.42;
    par([
      [z, bt],
      [z - 0.08, bt],
      [z - 0.06, h - 0.07],
      [z + 0.02, h - 0.07],
    ]);
  }

  costadosAuto(m, w, p, l, col, D, mus, bt, zA, zm);
  frenteAuto(s, cuad, a, m, w, D, p, dl, mus, col, bt, zA);
  const zt = traseraAuto(a, m, s, w, D, tr, mus, bk, p);
  if (D || m.f === 'hatch') {
    p.caja(W2 - 0.14, 0.04, 0.2, 0, h - 0.05, zC - 0.05, col);
  }

  if (mus || m.f === 'coupe') {
    p.caja(w * 0.7, 0.04, 0.2, 0, bk + 0.08, zt + 0.2, col);
  }

  p.cil(0.03, 0.03, 0.1, w * 0.28, 0.26, zt - 0.02, '#8f9496', 8);
  if (m.f === 'suv') {
    for (const k of [-1, 1]) {
      p.caja(0.04, 0.05, -zC + zB - 0.3, k * (W2 / 2 - 0.1), h + 0.01, (zC + zB) / 2, '#9aa0a2');
    }
  }

  if (m.f === 'pick') {
    p.caja(w - 0.24, 0.04, 1.86, 0, bk + 0.005, zt + 1.08, '#1e2123');
    for (const k of [-1, 1]) {
      p.caja(0.1, 0.16, 2, k * (w / 2 - 0.06), bk - 0.02, zt + 1.08, col);
    }

    p.caja(w - 0.02, 0.16, 0.1, 0, bk - 0.02, zt + 0.08, col);
    p.caja(w - 0.3, 0.5, 0.06, 0, bk, zt + 2, '#26292b');
  }

  return [p.geo(), dl.geo(), tr.geo()];
}

// auto estacionado: carrocería, luces y ruedas en una sola malla
export function detenido(i, col) {
  const m = ficha(i);
  const R = new Pieza();
  const L = carroceria(i, col);
  for (const z of m.ejes) {
    for (const k of [-1, 1]) {
      const x = k * (m.w / 2 - 0.03);
      if (gen(i)) {
        const q = ruedaDe(i)
          .clone()
          .scale(m.rr, m.rr, m.rr)
          .translate(k * (m.w / 2 - 0.1), m.rr, z);

        for (const [a, b] of [
          ['P', 'position'],
          ['N', 'normal'],
          ['C', 'color'],
        ]) {
          for (const v of q.attributes[b].array) {
            R[a].push(v);
          }
        }

        continue;
      }

      R.add(new THREE.CylinderGeometry(m.rr, m.rr, 0.2, 14).rotateZ(PI / 2), '#17181a', x, m.rr, z);
      R.add(
        new THREE.CylinderGeometry(m.rr * 0.66, m.rr * 0.66, 0.23, 12).rotateZ(PI / 2),
        '#50555a',
        x,
        m.rr,
        z,
      );
      for (let e = 0; e < 5; e++) {
        R.add(
          new THREE.BoxGeometry(0.25, m.rr * 1.2, m.rr * 0.2).rotateX((e * PI) / 5),
          '#c9cdce',
          x,
          m.rr,
          z,
        );
      }
    }
  }

  const G = [L[0], L[1], L[2], R.geo()].map(g => (g.index ? g.toNonIndexed() : g));
  const o = new THREE.BufferGeometry();
  for (const k of ['position', 'normal', 'color']) {
    const n = G.reduce((a, g) => a + g.attributes[k].array.length, 0);
    const A = new Float32Array(n);
    let j = 0;
    for (const g of G) {
      A.set(g.attributes[k].array, j);
      j += g.attributes[k].array.length;
    }

    o.setAttribute(k, new THREE.BufferAttribute(A, 3));
  }

  return o;
}

const rueda = (() => {
  const p = new Pieza();
  p.add(new THREE.CylinderGeometry(1, 1, 0.62, 22).rotateZ(PI / 2), '#17181a');
  p.add(new THREE.CylinderGeometry(0.66, 0.66, 0.65, 18).rotateZ(PI / 2), '#50555a');
  for (let i = 0; i < 5; i++) {
    p.add(new THREE.BoxGeometry(0.68, 1.2, 0.2).translate(0, 0, 0).rotateX((i * PI) / 5), '#c9cdce');
  }

  p.add(new THREE.CylinderGeometry(0.16, 0.16, 0.72, 10).rotateZ(PI / 2), '#8d9294');
  return p.geo();
})();
