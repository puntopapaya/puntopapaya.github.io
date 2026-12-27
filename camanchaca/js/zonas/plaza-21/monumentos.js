// Monumento a Prat, boya, araucarias y mástiles.
import { calleCerca, cebraCerca } from '../../ciudad/calles.js';
import { altura } from '../../ciudad/relieve.js';
import { THREE } from '../../nucleo/motor3d.js';
import { PI } from '../../nucleo/utilidades.js';

export function sombrillas(p, y) {
  for (let i = 0; i < 5; i++) {
    const z = 932 + i * 7;
    p.cil(0.09, 0.09, 4, 197, y, z, '#ddd', 6);
    for (let k = 0; k < 8; k++) {
      p.add(
        new THREE.ConeGeometry(3, 1.1, 3, 1, true, (k * PI) / 4, PI / 4),
        k % 2 ? '#e8b93a' : ['#d9432f', '#3b8f5a'][i % 2],
        197,
        y + 4.3,
        z,
      );
    }
  }
}

export function prat(p) {
  // plinto blanco en tres cuerpos, figura de bronce con la bandera
  const W = '#f1efe9';
  const Z = '#4f6a58';
  p.cil(5.6, 5.8, 0.3, 0, 0, 0, '#d8d4ca', 4);
  p.caja(5, 0.45, 5, 0, 0.1, 0, W);
  p.caja(4, 1.4, 4, 0, 0.5, 0, W);
  p.add(new THREE.CylinderGeometry(1.5, 2.4, 1.3, 4).rotateY(PI / 4), W, 0, 2.5, 0);
  p.add(new THREE.CylinderGeometry(1.25, 1.6, 3.4, 4).rotateY(PI / 4), W, 0, 4.8, 0);
  p.caja(2.3, 0.3, 2.3, 0, 6.5, 0, W);
  p.caja(1.7, 0.35, 1.7, 0, 6.8, 0, '#e4e1d8');
  p.caja(0.9, 1.1, 0.06, 0, 4.2, 1.02, '#a78a4a');
  p.caja(1.3, 0.8, 0.08, 0, 0.85, 2.02, '#a78a4a');
  const y = 7.15;
  for (const s of [-1, 1]) {
    p.add(new THREE.CylinderGeometry(0.2, 0.15, 1.5, 8).rotateX(s * 0.14), Z, s * 0.2, y + 0.75, s * 0.12);
    p.caja(0.24, 0.14, 0.46, s * 0.2, y, s * 0.15 + 0.08, Z);
  }

  p.add(new THREE.CylinderGeometry(0.4, 0.34, 1.15, 10), Z, 0, y + 2, 0);
  p.add(new THREE.CylinderGeometry(0.36, 0.55, 0.75, 10), Z, 0, y + 1.3, 0);
  p.esf(0.22, 0, y + 2.85, 0.04, Z, 1.2);
  p.caja(0.52, 0.08, 0.42, 0, y + 3.03, 0.06, Z);
  p.add(new THREE.CylinderGeometry(0.11, 0.1, 1.3, 7).rotateZ(-0.5), Z, 0.62, y + 2.85, 0.05);
  p.add(new THREE.CylinderGeometry(0.11, 0.1, 1.2, 7).rotateZ(-0.35), Z, -0.5, y + 1.95, 0.1);
  p.cil(0.05, 0.05, 3.6, 0.92, y + 1, 0.05, Z, 6);
  for (let i = 0; i < 6; i++) {
    p.add(
      new THREE.PlaneGeometry(0.35, 2.1).rotateY((i % 2 ? 0.5 : -0.5) + 0.3),
      Z,
      0.7 - i * 0.22,
      y + 2.4 - i * 0.16,
      -0.35 - i * 0.05,
    );
  }

  p.add(new THREE.CylinderGeometry(0.03, 0.03, 1.3, 5).rotateX(0.9).rotateY(0.4), Z, -0.75, y + 1.1, 0.4);
  for (let i = 0; i < 4; i++) {
    for (const o of [-1, 0, 1]) {
      const a = (i * PI) / 2;
      const x = Math.sin(a) * 6.4 + Math.cos(a) * o * 6.2;
      const z = Math.cos(a) * 6.4 - Math.sin(a) * o * 6.2;
      p.cil(0.14, 0.18, 0.8, x, 0, z, '#2a2d30', 8);
    }
  }

  for (let i = 0; i < 4; i++) {
    const a = (i * PI) / 2;
    p.caja(12.4, 0.05, 0.05, Math.sin(a) * 6.4, 0.5, Math.cos(a) * 6.4, '#3a3d40', a);
  }

  return 7.1;
}

export function boya(p) {
  // Boya Esmeralda: cono tricolor dentro de una jaula de costillas rojas y blancas, sobre base circular
  p.cil(8, 8, 0.16, 0, 0, 0, '#a9a49a', 32);
  p.cil(5.4, 5.6, 0.75, 0, 0, 0, '#cdc8bd', 32);
  p.cil(5, 5, 0.1, 0, 0.75, 0, '#dcd8cf', 32);
  const R = '#c23b2c';
  const W = '#f2f1ec';
  const y = 0.8;
  for (let i = 0; i < 4; i++) {
    const a = (i * PI) / 2 + 0.5;
    p.add(new THREE.CylinderGeometry(0.09, 0.12, 2, 6), R, Math.sin(a) * 1.3, y + 1, Math.cos(a) * 1.3);
  }

  p.cil(0.35, 0.35, 1.9, 0, y, 0, R, 10);
  p.cil(1.75, 1.85, 0.7, 0, y + 1.9, 0, R, 18);
  p.cil(1.25, 1.75, 1.7, 0, y + 2.6, 0, W, 18);
  p.cil(1.05, 1.25, 0.7, 0, y + 4.3, 0, '#26488f', 18);
  for (let i = 0; i < 4; i++) {
    const a = (i * PI) / 2;
    p.add(
      new THREE.CylinderGeometry(0.05, 0.05, 1, 5),
      '#2b2b2b',
      Math.sin(a) * 0.6,
      y + 5.5,
      Math.cos(a) * 0.6,
    );
  }

  p.cil(0.7, 0.7, 0.1, 0, y + 6, 0, '#2b2b2b', 12);
  p.cil(0.12, 0.12, 0.9, 0, y + 6, 0, '#2b2b2b', 6);
  p.add(new THREE.TorusGeometry(0.42, 0.07, 6, 14), '#2b2b2b', 0, y + 7.3, 0);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 9; i++) {
      const u = 0.75 + i * 0.29;
      const h = Math.sqrt(Math.max(0, 3.1 ** 2 - u * u)) * 2;
      p.caja(0.09, h * 0.52, 0.09, s * u, y + 3.3, 0, W);
      p.caja(0.09, h * 0.48, 0.09, s * u, y + 3.3 - h * 0.48, 0, R);
    }

    p.add(new THREE.TorusGeometry(3.15, 0.09, 6, 20, PI).rotateZ(s > 0 ? -PI / 2 : PI / 2), R, 0, y + 3.3, 0);
  }

  p.cil(0.04, 0.04, 2.2, 0.75, y + 5.6, 0.2, '#999', 5);
  p.caja(1.5, 0.5, 0.04, 1.5, y + 7.25, 0.2, '#f4f3ee');
  p.caja(1.5, 0.5, 0.04, 1.5, y + 6.75, 0.2, '#cf3527');
  p.caja(0.5, 0.5, 0.05, 1, y + 7.25, 0.2, '#26488f');
}

export function araucaria(p, x, y, z, h) {
  p.cil(0.1, 0.2, h, x, y, z, '#6a5a48', 6);
  const n = Math.round(h / 0.5);
  for (let i = 1; i < n; i++) {
    const r = (1 - i / n) * h * 0.3 + 0.25;
    for (let k = 0; k < 7; k++) {
      const a = (k * PI) / 3.5 + i * 0.5;

      const g = new THREE.ConeGeometry(0.09, r, 4)
        .rotateZ(-PI / 2 + 0.18)
        .translate(r / 2, 0, 0)
        .rotateY(a);

      p.add(g, i % 2 ? '#3f5a3b' : '#4b6843', x, y + 1.2 + (i * (h - 1.2)) / n, z);
    }
  }
}

export function mastil(p, x, y, z, h, c) {
  p.cil(0.06, 0.09, h, x, y, z, '#e8e8e4', 7);
  if (c) {
    p.caja(1.9, 0.62, 0.05, x + 1, y + h - 0.7, z, '#f4f3ee');
    p.caja(1.9, 0.62, 0.05, x + 1, y + h - 1.3, z, '#cf3527');
    p.caja(0.64, 0.62, 0.06, x + 0.35, y + h - 0.7, z, '#26488f');
  }
}

// bolardo en el borde de la plaza: si el punto cae en la calzada o en un cruce, va a la orilla de la vereda
export function bolardo(p, x, z) {
  for (let k = 0; k < 3; k++) {
    const h = calleCerca(x, z, c => !c.ped);
    if (!h || h.d > h.c.hw + 0.6) {
      break;
    }

    const dx = 66 - h.x;
    const dz = 930 - h.z;
    const nx = Math.cos(h.ang);
    const nz = -Math.sin(h.ang);
    const l = dx * nx + dz * nz > 0 ? 1 : -1;
    x = h.x + nx * l * (h.c.hw + 0.75);
    z = h.z + nz * l * (h.c.hw + 0.75);
  }

  const h = calleCerca(x, z, c => !c.ped);
  if ((h && h.d < h.c.hw + 0.4) || cebraCerca(x, z, 3, 2)) {
    return;
  }

  p.cil(0.09, 0.11, 0.85, x, altura(x, z), z, '#23282b', 7);
}
