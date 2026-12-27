// Arma el Paseo Baquedano.
import { altura } from '../../ciudad/relieve.js';
import { THREE } from '../../nucleo/motor3d.js';
import { Pieza } from '../../nucleo/pieza.js';
import { solido } from '../../nucleo/solidos.js';
import { PI } from '../../nucleo/utilidades.js';
import { B, baranda, CUADRA, FON, puerta, ventana } from './base.js';
import { astoreca, sede } from './casas-notables.js';
import { CASAS } from './casas.js';
import { casa } from './casona.js';
import { marco } from './marco.js';
import { cuadra, linea, sesgo, tabla } from './trazado.js';

// esquina en ochavo: puerta abajo, balcón arriba y ventanas por el costado norte
function ochavo(m, p, W, o) {
  const a = o.och;
  const D = FON;
  const h1 = 4.5;
  const H = h1 + (o.h2 || 3.9);
  const X = -W / 2;

  const pl = (e, h, y, c, P) => {
    const s = new THREE.Shape(
      [
        [X + 0.05, e],
        [X - e * 0.4, e],
        [X - a - e, -a + e * 0.4],
        [X - a - e, -D],
        [X + 0.05, -D],
      ].map(([x, z]) => new THREE.Vector2(x, z)),
    );

    P.add(
      new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false })
        .rotateX(-PI / 2)
        .scale(1, 1, -1)
        .toNonIndexed(),
      c,
      0,
      y,
      0,
    );
  };

  pl(0.02, 0.35, 0, '#8f8a80', p);
  pl(0, H, 0.1, o.c, p);
  pl(0.2, 0.32, h1 - 0.1, o.t, p);
  pl(0.3, 0.4, H, o.t, p);
  pl(-0.3, 0.25, H + 0.3, o.mans || o.c, p);
  const k = marco(p, X - a / 2, -a / 2, -PI / 4);
  const v = { arco: 1 };
  puerta(k, 0, 0.3, 0, 1.4, 3.1, o.t, B, v);
  ventana(k, 0, h1 + 0.4, 0, 1.3, 2.7, o.t, v);
  k.caja(2.7, 0.16, 0.8, 0, h1 + 0.1, 0.4, o.t);
  baranda(k, 2.7, 0, h1 + 0.24, 0.74, o.g, 0.85);
  const l = marco(p, X - a, -(D + a) / 2, -PI / 2);
  for (const x of [-4.4, -1.5, 1.5, 4.4]) {
    ventana(l, x, 1.05, 0, 1.1, 2.3, o.t, v);
    ventana(l, x, h1 + 0.6, 0, 1.1, 2.4, o.t, v);
  }
}

const grupos = new Map();

function suma(k, a, b, x, y, z, r, l, xf) {
  let g = grupos.get(k);
  if (!g) {
    grupos.set(k, (g = [new Pieza(), new Pieza()]));
  }

  const mx = new THREE.Matrix4().makeRotationY(r).setPosition(x, y, z);
  [a, b].forEach((P, i) => {
    if (!P.P.length) {
      return;
    }

    const e = P.geo().applyMatrix4(mx);
    const G = g[i];
    const v = e.attributes;
    if (l) {
      const p = v.position.array;
      const n = v.normal.array;
      const s = l === 'O' ? -1 : 1;
      for (let j = 0; j < p.length; j += 3) {
        const d = p[j] - xf;
        if (d * s <= 0) {
          continue;
        }

        const m = sesgo(l, p[j + 2]);
        p[j + 2] += m * d;
        const nx = n[j] - m * n[j + 2];
        const h = Math.hypot(nx, n[j + 1], n[j + 2]) || 1;
        n[j] = nx / h;
        n[j + 1] /= h;
        n[j + 2] /= h;
      }
    }

    for (const [d, s] of [
      [G.P, v.position.array],
      [G.N, v.normal.array],
      [G.C, v.color.array],
    ]) {
      for (let j = 0; j < s.length; j++) {
        d.push(s[j]);
      }
    }
  });
}

const alza = (x, z) => Math.max(0.6, altura(x, z));

const planta = (x, z, r, W, D, y, l, xf) =>
  solido(
    [
      [-W / 2, -D],
      [W / 2, -D],
      [W / 2, 0],
      [-W / 2, 0],
    ]
      .map(([a, b]) => [x + a * Math.cos(r) + b * Math.sin(r), z - a * Math.sin(r) + b * Math.cos(r)])
      .map(([u, w]) => (l && (u - xf) * (l === 'O' ? -1 : 1) > 0 ? [u, w + sesgo(l, w) * (u - xf)] : [u, w])),
    y,
  );

function cierresBajos() {
  // cierres bajos: sitio en la esquina de Zegers y reja del liceo
  const c = new Pieza();
  const v = new Pieza();

  const muro = (l, a0, a1, k, h, reja) => {
    const z0 = cuadra(l, a0);
    const z1 = cuadra(l, a1);
    const s = l === 'O' ? -1 : 1;
    const z = (z0 + z1) / 2;
    const x = linea(z, s) + s * 0.3;
    const y = alza(x, z) - 0.2;
    if (reja) {
      for (let i = 0; i <= (z1 - z0) / 0.22; i++) {
        v.caja(0.08, h, 0.1, x, y, z0 + i * 0.22, k);
      }
    } else {
      c.caja(0.2, h, z1 - z0, x, y, z, k);
    }

    planta(x + s * 0.3, z, (-s * PI) / 2, z1 - z0, 0.5, y + h);
  };

  muro('E', 367, 376, '#3f86c0', 2.4);
  muro('O', 367, 371, '#5f7a90', 2.4);
  muro('O', 593.5, 598, '#a88a68', 2.6, 1);
  suma(3, c, v, 0, 0, 0, 0);
}

/** Patio de artesanos al poniente, frente a calle Latorre. */
function patioDeArtesanos() {
  const q = new Pieza();
  const e = new Pieza();
  const z = 131.6;
  const x = linea(z, -1);
  const y = alza(x, z) - 0.1;
  for (let i = 0; i < 2; i++) {
    const Z = 129.6 + i * 4;
    q.caja(4, 1, 3, x - 4, y, Z, '#c4552f');
    q.caja(4.4, 0.18, 3.6, x - 4, y + 2.8, Z, '#7a4d2e');
    for (const a of [-1, 1]) {
      for (const b of [-1, 1]) {
        q.caja(0.12, 2.8, 0.12, x - 4 + a * 1.9, y, Z + b * 1.4, '#6b4128');
      }
    }
  }

  planta(x - 2, z, PI / 2, 7.4, 4, y + 3);
  suma(1, e, q, 0, 0, 0, 0);
}

/** Una malla por cuadra. */
function mallasPorCuadra(escena, mt) {
  const md = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  for (const [k, [a, b]] of grupos) {
    for (const [P, m] of [
      [a, mt],
      [b, md],
    ]) {
      if (P.P.length) {
        const g = P.geo();
        g.computeBoundingSphere();
        const h = new THREE.Mesh(g, m);
        h.castShadow = h.receiveShadow = true;
        h.name = 'baquedano' + k;
        escena.add(h);
      }
    }
  }
}

export function ponerBaquedano(escena) {
  const mt = tabla();
  for (const [l, a0, a1, f] of CASAS) {
    const z0 = cuadra(l, a0);
    const z1 = cuadra(l, a1);
    const s = l === 'O' ? -1 : 1;
    const oc = f.och || 0;
    const z = (z0 + z1 + oc) / 2;
    const W = z1 - z0 - oc;
    const r = (-s * PI) / 2;
    const x = linea(z, s) + s * ((f.atras || 0) + 0.15);
    const y = alza(x + s * 3, z);
    const a = new Pieza();
    const b = new Pieza();
    const xf = linea(z, s) + s * 0.15;

    const costado =
      typeof f === 'function'
        ? ''
        : (f.lado || '') +
          [
            [a0, s < 0 ? 'd' : 'i'],
            [a1, s < 0 ? 'i' : 'd'],
          ]
            .filter(
              ([k, c]) =>
                CUADRA[l].some((q, i) => i && i < CUADRA[l].length - 1 && q[0] === k) &&
                !(f.lado || '').includes(c),
            )
            .map(q => q[1])
            .join('');

    const hh = typeof f === 'function' ? f(a, b, W) : casa(a, b, W, { ...f, lado: oc ? '' : costado });
    if (oc) {
      ochavo(a, b, W, f);
    }

    suma(Math.floor(z / 115), a, b, x, y - 0.15, z, r, l, xf);
    const D = f === sede ? 26 : f.f || (typeof f === 'function' ? 16 : FON);
    planta(x, z, r, W, D, y - 0.15 + hh, l, xf);
    if (oc) {
      planta(x + s * oc, z - W / 2 - oc / 2, r, oc, D - oc, y - 0.15 + hh, l, xf);
    }
  }

  {
    const x = linea(441, 1) + 15.6;
    const z = 460.6;
    const y = alza(x, z);
    const a = new Pieza();
    const b = new Pieza();
    const hh = astoreca(a, b);
    suma(3, a, b, x, y - 0.15, z, 0);
    planta(x, z, 0, 31, 22.6, y - 0.15 + hh);
  }

  cierresBajos();
  patioDeArtesanos();
  mallasPorCuadra(escena, mt);
}
