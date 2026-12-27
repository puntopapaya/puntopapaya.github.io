// Herramientas de la Plaza Prat.
import { THREE } from '../../nucleo/motor3d.js';
import { PI } from '../../nucleo/utilidades.js';

export function baranda(p, w, x, y, z, c, ry = 0, h = 0.95) {
  p.caja(w, 0.12, 0.16, x, y + h - 0.1, z, c, ry);
  p.caja(w, 0.1, 0.16, x, y, z, c, ry);
  const n = Math.max(1, Math.round(w / 0.42));
  for (let i = 0; i <= n; i++) {
    const o = -w / 2 + (i * w) / n;
    p.caja(0.09, h, 0.09, x + Math.cos(ry) * o, y, z - Math.sin(ry) * o, c);
  }
}

export function medio(p, w, h, x, y, z, c, d = 0.12) {
  const r = w / 2;
  const s = new THREE.Shape();
  s.moveTo(-r, 0);
  s.lineTo(-r, h - r);
  s.absarc(0, h - r, r, PI, 0, true);
  s.lineTo(r, 0);
  p.add(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 8 }), c, x, y, z);
}

export function bandera(p, x, y, z, h = 3, a = 0) {
  p.cil(0.05, 0.07, h, x, y, z, '#e8e8e8', 6);
  const s = Math.sin(a);
  const c = Math.cos(a);
  const q = (w, hh, o, oy, k) => p.caja(w, hh, 0.04, x + c * o, y + h - 1.2 + oy, z - s * o, k, a);
  q(1.7, 0.55, 0.9, 0, '#d52b1e');
  q(1.15, 0.55, 1.18, 0.55, '#ffffff');
  q(0.58, 0.55, 0.33, 0.55, '#0039a6');
}
