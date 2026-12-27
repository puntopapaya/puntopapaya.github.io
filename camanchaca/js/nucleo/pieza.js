// Pieza: junta volúmenes simples de colores en una sola malla.
import { LIVIANO } from './aparato.js';
import { THREE } from './motor3d.js';

// en el teléfono, las formas redondas llevan menos lados
const lados = n => (LIVIANO && n > 7 ? Math.max(7, Math.round(n * 0.65)) : n);

export class Pieza {
  constructor() {
    this.P = [];
    this.N = [];
    this.C = [];
  }
  add(g, c, x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0) {
    g = g.index ? g.toNonIndexed() : g;
    g.applyMatrix4(
      new THREE.Matrix4().compose(
        new THREE.Vector3(x, y, z),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)),
        new THREE.Vector3(1, 1, 1),
      ),
    );
    if (!g.attributes.normal) {
      g.computeVertexNormals();
    }

    const k = new THREE.Color(c);
    this.P.push(...g.attributes.position.array);
    this.N.push(...g.attributes.normal.array);
    for (let i = 0; i < g.attributes.position.count; i++) {
      this.C.push(k.r, k.g, k.b);
    }

    return this;
  }
  caja(w, h, d, x, y, z, c, ry = 0, rx = 0, rz = 0) {
    return this.add(new THREE.BoxGeometry(w, h, d), c, x, y + h / 2, z, ry, rx, rz);
  }
  cil(a, b, h, x, y, z, c, s = 12) {
    return this.add(new THREE.CylinderGeometry(a, b, h, lados(s)), c, x, y + h / 2, z);
  }
  esf(r, x, y, z, c, sy = 1, s = 14) {
    return this.add(new THREE.SphereGeometry(r, lados(s), lados(10)).scale(1, sy, 1), c, x, y, z);
  }
  dos(w, h, d, x, y, z, c) {
    const s = new THREE.Shape([
      new THREE.Vector2(-w / 2, 0),
      new THREE.Vector2(w / 2, 0),
      new THREE.Vector2(0, h),
    ]);
    return this.add(
      new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }).translate(0, 0, -d / 2),
      c,
      x,
      y,
      z,
    );
  }
  arco(w, h, d, x, y, z, c, punta = 0.5, ry = 0) {
    const s = new THREE.Shape();
    const r = w / 2;
    const k = h - r * (1 + punta * 0.6);
    s.moveTo(-r, 0);
    s.lineTo(-r, k);
    s.quadraticCurveTo(-r * 0.95, k + (h - k) * 0.7, 0, h);
    s.quadraticCurveTo(r * 0.95, k + (h - k) * 0.7, r, k);
    s.lineTo(r, 0);
    return this.add(
      new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 6 }),
      c,
      x,
      y,
      z,
      ry,
    );
  }
  geo() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.P, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.N, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.C, 3));
    return g;
  }
}
