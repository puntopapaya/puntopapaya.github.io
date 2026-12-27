// Museo, liceo, sede y Palacio Astoreca.
import { THREE } from '../../nucleo/motor3d.js';
import { PI } from '../../nucleo/utilidades.js';
import { A, arco, B, baranda, puerta, V, ventana } from './base.js';
import { casa } from './casona.js';
import { marco } from './marco.js';

export function museo(m, p, W) {
  const alto_ = // Museo Regional: 1892, turquesa con pilastras blancas, frontón y pretil de balaustres
    casa(m, p, W, {
      c: '#7cc4bf',
      t: B,
      k: B,
      b: 'vAvvvvvAvvvvvAv',
      s: 'vavvvvvavvvvvav',
      alto: 'ven',
      pil: 15,
      pre: 'bal',
      reja: '#e8e8e2',
      z: '#5f9c98',
      ped: [0, 9.6, 1.9],
      pend: [
        [-.24, '#33464a'], [-.17, '#4a3a30'], [.1, '#2f4a3d'], [.18, '#3c352f'], [.25, '#5a6a5c'],
        [.37, '#7e9a76'],
      ],
    });

  const q = marco(p, 0, 0, 0);
  [-0.62, -0.3, 0.02, 0.34].forEach((x, i) => {
    const s = '1892'[i];

    const L = {
      1: [[0.15, 0, 0.07, 0.6]],
      8: [
        [0, 0, .07, .6], [.2, 0, .07, .6], [0, 0, .27, .07], [0, .27, .27, .07], [0, .53, .27, .07],
      ],
      9: [
        [0, .27, .07, .33], [.2, 0, .07, .6], [0, 0, .27, .07], [0, .27, .27, .07], [0, .53, .27, .07],
      ],
      2: [
        [0, 0, .07, .3], [.2, .27, .07, .33], [0, 0, .27, .07], [0, .27, .27, .07], [0, .53, .27, .07],
      ],
    }[s];

    for (const [a, b, w, h] of L) {
      q.caja(w, h, 0.05, x + a + w / 2, 9.05 + b, 0.3, '#2b3b44');
    }
  });
  for (const s of [-1, 1]) {
    q.caja(0.04, 5, 0.04, s * 2.1, 9.8, -1, '#6b6b66');
  }

  return alto_;
}

export function liceo(m, p, W, o) {
  // Liceo: muro blanco con zócalo ocre, ventanales altos de madera, portal en voladizo
  const w = marco(m, 0, 0, 0);
  const q = marco(p, 0, 0, 0);
  const H = 10.2;
  const D = o.f || 16;
  const C = '#53222c';
  const n = o.n;
  w.caja(W, H, D, 0, 0, -D / 2, '#ecebe4');
  q.caja(W + 0.04, 2.5, D + 0.04, 0, 0, -D / 2, '#6b2236');
  for (const [y, e] of [
    [6.9, 0.35],
    [7.2, 0.25],
    [10, 0.45],
  ]) {
    q.caja(W + e, 0.26, D + e, 0, y, -D / 2, y > 9 ? '#d9d2c2' : C);
  }

  q.caja(W + 0.6, 0.15, D + 0.6, 0, H + 0.25, -D / 2, '#9a9488');

  const vent = (Q, x) => {
    for (const [y, h] of [
      [1.9, 4.5],
      [7.65, 1.8],
    ]) {
      Q.caja(1.5, h + 0.3, 0.14, x, y - 0.15, 0, C);
      for (const a of [-1, 1]) {
        for (let j = 0; j < Math.round(h / 0.75); j++) {
          Q.caja(0.54, 0.6, 0.1, x + a * 0.32, y + 0.06 + (j * h) / Math.round(h / 0.75), 0.05, '#566a72');
        }
      }

      Q.caja(1.8, 0.14, 0.35, x, y - 0.2, 0.08, C);
    }
  };

  for (let i = 0; i < n; i++) {
    const x = -W / 2 + ((i + 0.5) * W) / n;
    if (o.portal && Math.abs(x - o.portal) < 6.4) {
      continue;
    }

    vent(q, x);
  }

  for (const s of [-1, 1]) {
    const Q = marco(p, (s * W) / 2, -D / 2, (s * PI) / 2);
    for (const x of [-5, -1.7, 1.7, 5]) {
      vent(Q, x);
    }
  }

  if (o.portal) {
    const x = o.portal;
    q.caja(12.4, 0.7, 3.2, x, 6.6, 1.2, '#efeee8');
    q.caja(12.6, 0.16, 3.4, x, 6.55, 1.2, C);
    q.caja(12.2, 3, 1.4, x, 7.3, 0.3, '#ecebe4');
    for (const a of [-5.2, -1.8, 1.8, 5.2]) {
      p.cil(0.3, 0.32, 6.4, x + a, 0, 1.9, '#efeee8', 12);
      q.caja(0.7, 1.2, 0.7, x + a, 0, 1.9, '#6b2236');
    }

    q.caja(11, 5.6, 0.2, x, 0.2, 0.05, '#4a5a60');
    for (let i = 0; i < 7; i++) {
      q.caja(0.12, 5.6, 0.12, x - 5.4 + i * 1.8, 0.2, 0.17, C);
    }

    q.caja(11, 0.12, 0.12, x, 3.4, 0.17, C);
    for (let i = 0; i < 3; i++) {
      vent(marco(p, x - 3.6 + i * 3.6, 1.02, 0), 0);
    }
  }

  if (o.galSur) {
    const Q = marco(p, -W / 2, -D / 2, -PI / 2);
    for (const y of [0, 7]) {
      for (let i = 0; i <= 5; i++) {
        Q.caja(0.2, y ? 2.9 : 6.9, 0.2, -D / 2 + (i * D) / 5, y, 1.8, C);
      }
    }

    Q.caja(D, 0.25, 2.1, 0, 6.8, 1, C);
    Q.caja(D, 0.2, 2.4, 0, 9.9, 1.1, '#8a5a38');
    baranda(Q, D, 0, 7.05, 1.8, C);
  }

  return 10.4;
}

export function sede(m, p, W) {
  // esquina de J. J. Pérez: celeste grisáceo, galerías corridas de dos pisos con pies derechos cuadrados y hastiales
  const C = '#c3cfd8';
  const G = '#e9edf0';
  const H = 8.8;
  const D = 26;
  const w = marco(m, 0, 0, 0);
  const q = marco(p, 0, 0, 0);
  w.caja(W - A, H, D, A / 2, 0.15, -D / 2 - A, C);
  q.caja(W, 0.3, D + A, 0, 0, -(D + A) / 2, '#8d8a84');

  const cara = (Q, L, n) => {
    for (let i = 0; i <= n; i++) {
      Q.caja(0.24, H - 0.1, 0.24, -L / 2 + 0.12 + (i * (L - 0.24)) / n, 0.2, -0.15, G);
    }

    baranda(Q, L, 0, 0.35, -0.15, G);
    baranda(Q, L, 0, 4.75, -0.15, G);
    Q.caja(L, 0.32, A, 0, 4.3, -A / 2, G);
    Q.caja(L + 0.3, 0.55, A + 0.6, 0, H, -A / 2 + 0.2, G);
    for (let i = 0; i < n; i++) {
      const x = -L / 2 + ((i + 0.5) * L) / n;
      for (const y of [0.35, 4.85]) {
        Q.caja(1.9, 2.9, 0.1, x, y, -A + 0.03, G);
        Q.caja(1.65, 2.7, 0.1, x, y + 0.08, -A + 0.06, '#5a4a40');
      }
    }
  };

  const hast = (Q, x) => {
    const s = a =>
      new THREE.Shape(
        [
          [-a, 0],
          [a, 0],
          [0, a * 0.72],
        ].map(e => new THREE.Vector2(...e)),
      );

    Q.caja(5.4, H, 0.5, x, 0.2, -0.1, C);
    for (const a of [-1, 1]) {
      Q.caja(0.3, H, 0.7, x + a * 2.6, 0.2, 0, G);
    }

    Q.caja(2, 3.1, 0.1, x, 0.35, 0.18, '#8a5a34');
    Q.caja(3.6, 2.8, 0.1, x, 4.9, 0.18, '#4b5a62');
    baranda(Q, 4.8, x, 4.75, 0.5, G);
    Q.caja(4.9, 0.2, 0.8, x, 4.5, 0.3, G);
    Q.add(new THREE.ExtrudeGeometry(s(3.5), { depth: 5, bevelEnabled: false }), G, x, H + 0.3, -4.6);
    Q.add(
      new THREE.ExtrudeGeometry(s(2.9), { depth: 0.1, bevelEnabled: false }),
      '#b99a72',
      x,
      H + 0.45,
      0.42,
    );
  };

  cara(q, W, 14);
  const S = marco(p, -W / 2, -(D + A) / 2, -PI / 2);
  cara(S, D + A, 9);
  hast(q, -W / 2 + 13.5);
  hast(S, 3);
  const g = new THREE.CylinderGeometry(0.55, 0.71, 1.6, 4).rotateY(PI / 4);
  g.scale(W, 1, D + A);
  p.add(g, '#a9a49a', 0, H + 1.3, -(D + A) / 2);
  for (const x of [-W / 2 + 6, -W / 2 + 8.5]) {
    q.caja(0.05, 3.2, 0.05, x, H + 0.5, 0.4, '#888');
  }

  return 10.6;
}

export function astoreca(m, p) {
  // Palacio Astoreca: frente a O'Higgins (z=0), hastial calado al centro, galerías en las esquinas, mansarda
  const W = 31;
  const D = 22.6;
  const C1 = '#f3efe4';
  const C2 = '#f1dcae';
  const G = '#fbf8ef';
  const h1 = 4.6;
  const H = 8.9;
  const r = 2.2;
  const w = marco(m, 0, 0, 0);
  const q = marco(p, 0, 0, 0);
  w.caja(W - 2 * r, h1, D - 2 * r, 0, 0.3, -D / 2, C1);
  w.caja(W - 2 * r, H - h1, D - 2 * r, 0, h1 + 0.1, -D / 2, C2);
  q.caja(W, 0.4, D, 0, 0, -D / 2, '#a59d8e');
  {
    const g = new THREE.CylinderGeometry(0.5, 0.7, 2.2, 4).rotateY(PI / 4);
    g.scale(W - 4, 1, D - 4);
    p.add(g, '#7c5b40', 0, H + 1.4, -D / 2);
    q.caja(W + 0.6, 0.35, D + 0.6, 0, H, -D / 2, G);
    q.caja((W - 4) * 0.72, 0.2, (D - 4) * 0.72, 0, H + 2.45, -D / 2, '#5f4531');
  }

  const col = (x, y, z, h) => {
    p.cil(0.12, 0.16, h, x, y, z, G, 10);
    p.caja(0.42, 0.5, 0.42, x, y, z, G);
    p.caja(0.42, 0.18, 0.42, x, y + h - 0.18, z, G);
  };

  // galería alta de esquina, con frente curvo
  const esq = (sx, sz, a, b) => {
    const X = (sx * W) / 2;
    const Z = sz > 0 ? 0 : -D;
    const s = new THREE.Shape();
    s.moveTo(0, 0);
    s.lineTo(a - 1, 0);
    s.quadraticCurveTo(a, 0, a, 1);
    s.lineTo(a, r);
    s.lineTo(r, r);
    s.lineTo(r, b);
    s.lineTo(1, b);
    s.quadraticCurveTo(0, b, 0, b - 1);
    s.closePath();
    for (const y of [h1 - 0.1]) {
      const g = new THREE.ExtrudeGeometry(s, { depth: 0.32, bevelEnabled: false }).rotateX(PI / 2);
      g.scale(-sx, 1, -sz);
      p.add(g, G, X, y + 0.4, Z);
    }

    const R = [
      [0.25, 0.25],
      [a * 0.5, 0.25],
      [a - 0.3, 0.35],
      [0.25, b * 0.5],
      [0.35, b - 0.3],
    ];

    for (const [u, v] of R) {
      col(X - sx * u, 0.4, Z - sz * v, h1 - 0.3);
      col(X - sx * u, h1 + 0.3, Z - sz * v, H - h1 - 0.3);
    }

    const Q = marco(p, X - (sx * a) / 2, Z - sz * 0.25, sz > 0 ? 0 : PI);
    const P2 = marco(p, X - sx * 0.25, Z - (sz * b) / 2, (sx * PI) / 2);
    baranda(Q, a - 0.6, 0, h1 + 0.35, 0, G);
    baranda(P2, b - 0.6, 0, h1 + 0.35, 0, G);
  };

  for (const sx of [-1, 1]) {
    esq(sx, 1, 7.6, 8.2);
    esq(sx, -1, 4, 6.4);
  }

  // baranda del corredor bajo
  for (const s of [-1, 1]) {
    baranda(q, W / 2 - 1.9, s * (W / 4 + 0.85), 0.4, -0.25, G);
    baranda(marco(p, s * (W / 2 - 0.25), -D / 2, (s * PI) / 2), D - 0.6, 0, 0.4, 0, G);
  }

  const F = -r;
  for (const x of [-11.2, -7, 7, 11.2]) {
    ventana(q, x, 1.1, F, 1.3, 2.4, G, {});
    ventana(q, x, h1 + 1, F, 1.3, 2.2, G, {});
  }

  ventana(q, -3.4, 1.1, F, 2, 2.2, G, {});
  puerta(q, 0, 0.4, F, 2, 3.2, G, B);
  for (const x of [-3.2, 0, 3.2]) {
    ventana(q, x, h1 + 0.5, F, 1.4, 2.7, G, {});
  }

  for (const s of [-1, 1]) {
    const Q = marco(p, s * (W / 2 - r), -D / 2, (s * PI) / 2);
    for (const x of [-8, -4.7, -1.4, 2.4, 6, 8.2]) {
      ventana(Q, x, 1.1, 0, 1.2, 2.4, G);
      ventana(Q, x, h1 + 0.9, 0, 1.2, 2.3, G);
    }
  }

  // cuerpo central: balcón, columnas y hastial con encaje
  q.caja(8.6, 0.32, 2.9, 0, h1, -0.9, G);
  baranda(q, 8.4, 0, h1 + 0.35, 0.4, G);
  for (const x of [-4, 4]) {
    col(x, 0.4, 0.3, h1 - 0.3);
    col(x, h1 + 0.3, 0.3, H - h1);
  }

  for (let i = 0; i < 3; i++) {
    q.caja(3.4 - i * 0.3, 0.14, 1.6 - i * 0.45, 0, i * 0.14, 0.8 - i * 0.2, '#8f887a');
  }

  const tri = (a, h, d, c, y, z) => {
    const s = new THREE.Shape(
      [
        [-a, 0],
        [a, 0],
        [0, h],
      ].map(e => new THREE.Vector2(...e)),
    );

    p.add(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }), c, 0, y, z);
  };

  tri(5.4, 4, 8, '#8a6a4c', H + 0.2, -8.4);
  {
    const s = new THREE.Shape(
      [
        [-5.4, 0],
        [5.4, 0],
        [0, 4],
      ].map(e => new THREE.Vector2(...e)),
    );

    const k = new THREE.Path();
    k.moveTo(-2, 0.2);
    k.absarc(0, 0.6, 2, PI, 0, true);
    k.lineTo(2, 0.2);
    k.closePath();
    s.holes.push(k);
    p.add(
      new THREE.ExtrudeGeometry(s, { depth: 0.3, bevelEnabled: false, curveSegments: 12 }),
      G,
      0,
      H + 0.2,
      0.3,
    );
  }

  arco(q, 1.2, 2, 0, H + 0.5, -0.35, V, 0.08);
  q.caja(4.2, 2.6, 0.1, 0, H + 0.3, -0.45, C2);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 7; i++) {
      const t = (i + 0.5) / 7;
      p.add(
        new THREE.TorusGeometry(0.22, 0.05, 5, 10),
        '#c9b98f',
        s * (2.5 + t * 2.2),
        H + 0.55 + (1 - t) * 1.1,
        0.64,
      );
    }
  }

  p.cil(0.04, 0.1, 1.6, 0, H + 4.1, 0.3, G, 6);
  p.cil(0.05, 0.05, 4.6, 1.2, H + 1, 0.75, '#ddd', 6);
  return 11.4;
}
