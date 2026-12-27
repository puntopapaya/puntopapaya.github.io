// Marco: dibuja una pieza en las coordenadas de su fachada.
import { THREE } from '../../nucleo/motor3d.js';

// marco local: dibuja sobre p con el origen y giro dados
export const marco = (p, x0, z0, r) => {
  const s = Math.sin(r);
  const c = Math.cos(r);
  return {
    p,
    caja: (w, h, d, x, y, z, k, q = 0) =>
      p.caja(w, h, d, x0 + c * x + s * z, y, z0 - s * x + c * z, k, r + q),
    add: (g, k, x, y, z) => p.add(g, k, x0 + c * x + s * z, y, z0 - s * x + c * z, r),
    cil(a, b, h, x, y, z, k, n = 12) {
      this.add(new THREE.CylinderGeometry(a, b, h, n), k, x, y + h / 2, z);
    },
    dos(w, h, d, x, y, z, k) {
      const t = new THREE.Shape(
        [
          [-w / 2, 0],
          [w / 2, 0],
          [0, h],
        ].map(u => new THREE.Vector2(...u)),
      );

      this.add(
        new THREE.ExtrudeGeometry(t, { depth: d, bevelEnabled: false }).translate(0, 0, -d / 2),
        k,
        x,
        y,
        z,
      );
    },
  };
};
