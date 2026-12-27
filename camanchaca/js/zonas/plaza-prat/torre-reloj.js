// Torre del Reloj.
import { THREE } from '../../nucleo/motor3d.js';
import { PI } from '../../nucleo/utilidades.js';
import { bandera, baranda } from './base.js';
import { B } from './medidas.js';

function caja4(f) {
  for (let i = 0; i < 4; i++) {
    const a = (i * PI) / 2;
    f(a, Math.sin(a), Math.cos(a));
  }
}

// muro con vanos ojivales o de medio punto realmente calados
function calado(p, w, h, d, vanos, c, x, y, z, ry = 0) {
  const s = new THREE.Shape(
    [
      [-w / 2, 0],
      [w / 2, 0],
      [w / 2, h],
      [-w / 2, h],
    ].map(q => new THREE.Vector2(...q)),
  );

  for (const [cx, y0, aw, ah, ojiva] of vanos) {
    const k = new THREE.Path();
    const r = aw / 2;
    const t = y0 + ah - (ojiva ? r * 1.5 : r);
    k.moveTo(cx - r, y0 + 0.001);
    k.lineTo(cx - r, t);
    if (ojiva) {
      k.quadraticCurveTo(cx - r * 0.95, t + r, cx, y0 + ah);
      k.quadraticCurveTo(cx + r * 0.95, t + r, cx + r, t);
    } else {
      k.absarc(cx, t, r, PI, 0, true);
    }

    k.lineTo(cx + r, y0 + 0.001);
    k.closePath();
    s.holes.push(k);
  }

  return p.add(
    new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 7 }).translate(0, 0, -d / 2),
    c,
    x,
    y,
    z,
    ry,
  );
}

export function torre(p) {
  // Torre del Reloj: base gótica calada, balcón, cuerpo de los relojes y linterna
  const W = 7.4;
  p.caja(9.6, 0.35, 9.6, 0, 0, 0, '#cfcac0');
  p.caja(8.6, 0.3, 8.6, 0, 0.35, 0, '#dcd8cf');
  caja4((a, s, c) => {
    calado(p, W, 10.2, 0.7, [[0, 0, 3.5, 6.7, 1]], B, s * (W / 2 - 0.35), 0.65, c * (W / 2 - 0.35), a);
    const o = (u, w) => [c * u + s * w, -s * u + c * w];
    for (const u of [-1, 1]) {
      const [x, z] = o(u * (W / 2 - 0.55), W / 2 + 0.02);
      p.caja(1.1, 10.2, 0.35, x, 0.65, z, '#fbfaf6', a);
      p.caja(1.3, 0.5, 0.5, x, 0.65, z, '#e2ded4', a);
      p.caja(1.3, 0.35, 0.5, x, 7.2, z, B, a);
      const [x2, z2] = o(u * 2.02, W / 2 + 0.12);
      p.caja(0.22, 4.2, 0.22, x2, 0.65, z2, '#ece8de', a);
    }

    for (let i = -2; i <= 2; i++) {
      const [x, z] = o(i * 0.98, W / 2 + 0.03);
      p.arco(0.5, 1.7, 0.06, x, 8.3, z, '#8e9695', 0.5, a);
      const [u, w] = o(i * 0.98, W / 2 + 0.1);
      p.caja(0.14, 2, 0.14, u + c * 0.49, 8.1, w - s * 0.49, B, a);
    }

    {
      const [x, z] = o(0, W / 2 + 0.06);
      p.caja(W + 0.2, 0.22, 0.4, x, 7.75, z, '#fff', a);
    }

    {
      const [x, z] = o(0, W / 2 + 0.25);
      p.caja(W + 0.9, 0.35, 0.9, x, 10.85, z, '#fff', a);
      baranda(p, W + 0.6, x, 11.2, z, B, a, 1);
    }

    // segundo cuerpo
    calado(
      p,
      4.9,
      3.6,
      0.4,
      [
        [-1.25, 0.3, 1, 2.8, 1],
        [0, 0.3, 1, 2.8, 1],
        [1.25, 0.3, 1, 2.8, 1],
      ],
      B,
      s * 2.25,
      11.2,
      c * 2.25,
      a,
    );
    {
      const [x, z] = o(0, 2.5);
      p.caja(5.1, 0.25, 0.3, x, 14.8, z, '#fff', a);
      baranda(p, 4.9, x, 11.35, z, B, a, 0.8);
    }

    {
      const [x, z] = o(0, 2.17);
      p.add(new THREE.CylinderGeometry(1.28, 1.28, 0.14, 32).rotateX(PI / 2), '#33373a', x, 17.4, z, a);
    }

    {
      const [x, z] = o(0, 2.25);
      p.add(new THREE.CylinderGeometry(0.98, 0.98, 0.1, 32).rotateX(PI / 2), '#f3f0e4', x, 17.4, z, a);
    }

    for (let h = 0; h < 12; h++) {
      const t = (h * PI) / 6;
      const [x, z] = o(Math.sin(t) * 1.12, 2.26);
      p.caja(0.1, 0.22, 0.04, x, 17.29 + Math.cos(t) * 1.12, z, '#f3f0e4', a);
    }

    {
      const [x, z] = o(0, 2.32);
      p.caja(0.09, 0.8, 0.04, x, 17.4, z, '#111', a);
      const [u, w] = o(0.27, 2.32);
      p.caja(0.55, 0.09, 0.04, u, 17.36, w, '#111', a);
    }

    for (const u of [-1, 1]) {
      const [x, z] = o(u * 1.95, 2.18);
      p.caja(0.42, 4.6, 0.3, x, 15, z, '#fbfaf6', a);
    }

    {
      const [x, z] = o(0, 2.35);
      p.caja(5, 0.35, 0.6, x, 19.7, z, '#fff', a);
      baranda(p, 4.7, x, 20.05, z, B, a, 0.7);
    }

    calado(
      p,
      2.9,
      3.1,
      0.3,
      [
        [-0.62, 0.5, 0.8, 2.1, 1],
        [0.62, 0.5, 0.8, 2.1, 1],
      ],
      B,
      s * 1.3,
      20.05,
      c * 1.3,
      a,
    );
  });
  p.caja(6.6, 0.3, 6.6, 0, 10.6, 0, '#c9c2b4');
  p.caja(4.2, 4.6, 4.2, 0, 15.05, 0, B);
  p.caja(4.6, 0.2, 4.6, 0, 14.8, 0, B);
  p.caja(3.3, 0.3, 3.3, 0, 23.15, 0, '#fff');
  p.add(new THREE.ConeGeometry(2.3, 1.2, 4).rotateY(PI / 4), '#e9e6dd', 0, 24.05, 0);
  bandera(p, 0, 24.5, 0, 4, 0.5);
}
