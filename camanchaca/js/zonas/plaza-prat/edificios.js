// Edificios que rodean la plaza.
import { THREE } from '../../nucleo/motor3d.js';
import { PI } from '../../nucleo/utilidades.js';
import { bandera, baranda, medio } from './base.js';
import { B, V } from './medidas.js';

function herradura(p, w, h, x, y, z, c, borde) {
  medio(p, w + 0.36, h + 0.2, x, y, z, borde, 0.1);
  medio(p, w, h, x, y, z + 0.06, c, 0.1);
}

// ventanas de costado, para que ningún lado quede ciego
function lados(p, w, d, n, filas, c = V, marco = B, vw = 1.1, vh = 1.8) {
  for (const s of [-1, 1]) {
    for (let i = 0; i < n; i++) {
      for (const y of filas) {
        const z = -d + ((i + 0.5) * d) / n;
        p.caja(0.1, vh + 0.3, vw + 0.3, s * (w / 2 + 0.02), y - 0.15, z, marco);
        p.caja(0.14, vh, vw, s * (w / 2 + 0.03), y, z, c);
      }
    }
  }
}

export function glorieta(p) {
  // tarima elevada con techo de campana
  const R = 4.3;
  for (let i = 0; i < 8; i++) {
    const a = (i * PI) / 4 + PI / 8;
    const x = Math.cos(a) * R;
    const z = Math.sin(a) * R;
    p.cil(0.09, 0.11, 6.4, x, 0, z, B, 8);
    const b = a + PI / 8;
    const L = 2 * R * Math.sin(PI / 8);
    const q = R * Math.cos(PI / 8);
    const X = Math.cos(b) * q;
    const Z = Math.sin(b) * q;
    const r = -b + PI / 2;
    if (i !== 1) {
      baranda(p, L, X, 2.95, Z, B, r, 1);
    }

    p.caja(L, 0.3, 0.12, X, 6.05, Z, B, r);
    p.caja(L + 0.3, 0.18, 0.14, X, 2.6, Z, '#e4e2dc', r);
  }

  p.add(new THREE.CylinderGeometry(R, R, 0.2, 8).rotateY(PI / 8), '#a79f92', 0, 2.8, 0);
  p.add(new THREE.CylinderGeometry(1.7, R + 0.75, 0.95, 8).rotateY(PI / 8), '#d9d8d2', 0, 6.85, 0);
  p.add(
    new THREE.LatheGeometry(
      [
        [1.75, 0], [1.2, 0.35], [0.8, 1], [0.5, 1.7], [0.12, 2.2], [0.04, 3.9],
      ].map(q => new THREE.Vector2(...q)),
      12,
    ),
    '#e3e2dc',
    0,
    7.3,
    0,
  );
  for (let i = 0; i < 9; i++) {
    p.caja(1.1, 0.08, 0.34, 0, 0.25 + i * 0.3, R + 2.6 - i * 0.3, '#dcdad3');
  }

  for (const s of [-1, 1]) {
    p.caja(0.07, 3.9, 0.1, s * 0.58, 0.4, R + 1.3, B, 0, -0.79);
  }
}

export function protectora(p) {
  // Sociedad Protectora de Empleados de Tarapacá: ocre, blanca en molduras, mansarda con óculos
  const Y = '#dcb85f';
  const C = '#f1e4bd';
  const w = 15;
  const d = 23;
  p.caja(w, 10.6, d, 0, 0.3, -d / 2, Y);
  p.caja(w + 0.6, 0.6, d + 0.6, 0, 0, -d / 2, '#a59c8c');
  p.caja(w + 0.8, 0.4, d + 0.8, 0, 5.3, -d / 2, C);
  p.caja(w + 1.2, 0.6, d + 1.2, 0, 10.3, -d / 2, C);
  baranda(p, w, 0, 10.9, 0.3, C);
  const g = new THREE.CylinderGeometry(0.62, 0.7, 3.2, 4, 1).rotateY(PI / 4);
  g.scale(w * 1.02, 1, d * 1.02);
  p.add(g, '#8d5a4d', 0, 12.5, -d / 2);
  p.caja(w * 0.88, 0.15, d * 0.88, 0, 14.05, -d / 2, '#6f4a40');

  const bay = (n, W, f) => {
    for (let i = 0; i < n; i++) {
      f(-W / 2 + ((i + 0.5) * W) / n, i);
    }
  };

  bay(5, w, (x, i) => {
    p.caja(1.5, 3.4, 0.12, x, 0.6, 0.02, i === 2 ? '#5a3a24' : V);
    p.caja(1.9, 0.3, 0.3, x, 4.1, 0.08, C);
    p.caja(1.3, 2.9, 0.12, x, 6.5, 0.02, V);
    p.caja(1.75, 0.3, 0.35, x, 9.45, 0.08, C);
    baranda(p, 1.7, x, 5.75, 0.4, C, 0, 0.8);
  });
  for (let i = 0; i <= 5; i++) {
    const x = -w / 2 + (i * w) / 5;
    p.caja(0.5, 4.6, 0.3, x, 0.6, 0.08, C);
    p.cil(0.2, 0.22, 4.4, x, 5.8, 0.16, C, 8);
  }

  for (const x of [-4.6, 0, 4.6]) {
    p.add(new THREE.TorusGeometry(0.75, 0.2, 8, 18), C, x, 12.5, -0.55);
    p.add(new THREE.CircleGeometry(0.7, 18), V, x, 12.5, -0.5);
  }

  for (const s of [-1, 1]) {
    bay(6, d, z => {
      const Z = z - d / 2;
      p.caja(0.12, 3.2, 1.4, (s * w) / 2, 0.7, Z, V);
      p.caja(0.12, 2.9, 1.2, (s * w) / 2, 6.4, Z, V);
      p.caja(0.3, 0.3, 1.7, (s * w) / 2, 9.4, Z, C);
      p.caja(0.3, 9.6, 0.45, (s * w) / 2, 0.6, Z + 1.9, C);
      p.add(new THREE.TorusGeometry(0.6, 0.16, 8, 16), C, s * (w / 2 - 0.5), 12.5, Z, PI / 2);
    });
  }

  bandera(p, 0, 10.8, 0.8, 4);
}

export function casino(p) {
  // Casino Español: dos pisos de arcos de herradura, blanco con molduras oscuras y pretil
  const w = 12;
  const d = 24;
  const O = '#5b4a42';
  p.caja(w, 9.6, d, 0, 0, -d / 2, '#efece2');
  p.caja(w - 1, 1, d - 4, 0, 9.6, -d / 2 - 1, '#6f7f96');
  p.add(new THREE.CylinderGeometry(2.2, 3, 1.6, 10), '#5d6066', 0, 11.3, -13);
  for (let i = 0; i < 5; i++) {
    const x = -4.7 + i * 2.35;
    herradura(p, i === 4 ? 1.7 : 1.5, i === 4 ? 3.6 : 3.1, x, 0.5, 0.02, i === 4 ? '#8a5a30' : '#26302f', O);
    herradura(p, 1.6, 3.2, x, 5.5, 0.02, '#26302f', O);
    p.cil(0.12, 0.14, 2, x + 1.17, 5.5, 0.3, B, 8);
    p.cil(0.12, 0.14, 2, x + 1.17, 0.5, 0.3, B, 8);
  }

  p.caja(w + 0.3, 0.35, 0.9, 0, 4.4, 0.3, B);
  baranda(p, w, 0, 4.75, 0.65, B, 0, 0.85);
  p.caja(w + 0.2, 0.25, 0.5, 0, 9.1, 0.15, B);
  for (let i = 0; i < 9; i++) {
    const x = -5.3 + i * 1.32;
    p.caja(0.85, 0.75, 0.35, x, 9.9, 0.05, B);
    p.add(new THREE.TorusGeometry(0.33, 0.06, 5, 12), O, x, 9.4, 0.3);
  }

  for (const s of [-1, 1]) {
    p.caja(0.9, 11, 0.9, s * (w / 2 - 0.2), 0, -0.1, B);
    p.dos(1, 0.8, 1, s * (w / 2 - 0.2), 11, -0.1, B);
  }

  lados(p, w, d, 6, [1, 5.6], '#26302f');
  p.cil(0.05, 0.07, 4.5, -1.2, 10.4, 0, '#eee', 6);
  p.caja(1.9, 0.3, 0.04, -0.2, 14.4, 0, '#c60b1e');
  p.caja(1.9, 0.5, 0.04, -0.2, 13.9, 0, '#ffc400');
  p.caja(1.9, 0.3, 0.04, -0.2, 13.6, 0, '#c60b1e');
  bandera(p, 3, 10.4, 0, 4.5);
}

function mirador(p, x, y, z, c = B) {
  for (const a of [-1, 1]) {
    for (const b of [-1, 1]) {
      p.caja(0.2, 2, 0.2, x + a * 0.9, y, z + b * 0.9, c);
    }
  }

  p.caja(2.4, 0.5, 2.4, x, y, z, c);
  p.add(new THREE.ConeGeometry(2, 1.1, 4).rotateY(PI / 4), '#8c8f8c', x, y + 2.5, z);
  p.cil(0.03, 0.05, 1.2, x, y + 3, z, '#888', 5);
}

export function croata(p) {
  // Club Croata
  const w = 13;
  const d = 15;
  const O = '#5b4a42';
  p.caja(w, 9, d, 0, 0, -d / 2, B);
  for (let i = 0; i < 5; i++) {
    const x = -5 + i * 2.5;
    herradura(p, 1.7, 3.2, x, 0.4, 0.02, '#2a2523', O);
    medio(p, 2.15, 3.1, x, 5, 0.03, '#26302f');
    p.add(new THREE.TorusGeometry(1.12, 0.1, 6, 14, PI), O, x, 7, 0.12);
    p.cil(0.1, 0.12, 2.2, x + 1.25, 5, 0.25, B, 8);
  }

  p.caja(w + 0.3, 0.3, 0.7, 0, 4.2, 0.2, B);
  baranda(p, w, 0, 4.5, 0.5, '#7d6a5c', 0, 0.8);
  p.caja(w + 0.4, 0.3, 0.6, 0, 8.8, 0.1, B);
  p.caja(6, 0.7, 0.2, 0, 9.2, 0, B);
  p.dos(4, 0.9, 0.3, 0, 9.9, 0, B);
  mirador(p, 4.6, 9.2, -2);
  lados(p, w, d, 4, [1, 5.4]);
}

export function esquina(p) {
  // esquina de Luis Uribe: dos pisos, terraza con balaustre y miradores
  const w = 12;
  const d = 22;
  p.caja(w, 9, d, 0, 0, -d / 2, B);
  p.caja(w + 0.4, 0.3, d + 0.4, 0, 4.3, -d / 2, '#e2ded3');
  p.caja(w + 0.6, 0.4, d + 0.6, 0, 8.8, -d / 2, '#fff');
  for (const x of [-3.6, 0, 3.6]) {
    p.caja(2.2, 3, 0.1, x, 0.5, 0.03, V);
    p.caja(2.4, 0.5, 0.4, x, 3.6, 0.15, '#c0392b');
    medio(p, 1.1, 2.6, x - 0.65, 5.4, 0.03, V);
    medio(p, 1.1, 2.6, x + 0.65, 5.4, 0.03, V);
  }

  for (let i = 0; i < 6; i++) {
    for (const s of [-1, 1]) {
      const z = -2 - i * 3.6;
      p.caja(0.12, 3, 1.8, (s * w) / 2, 0.5, z, V);
      p.caja(0.12, 2.3, 0.8, (s * w) / 2, 5.5, z - 0.6, V);
      p.caja(0.12, 2.3, 0.8, (s * w) / 2, 5.5, z + 0.6, V);
    }
  }

  baranda(p, w, 0, 9.2, 0, B);
  for (const s of [-1, 1]) {
    baranda(p, d, (s * w) / 2, 9.2, -d / 2, B, PI / 2);
  }

  mirador(p, -4.4, 9.2, -2);
  mirador(p, 4.4, 9.2, -19);
}

export function vidriado(p) {
  // cuerpo moderno retranqueado entre el Club Croata y el Casino
  const w = 10;
  const d = 14;
  p.caja(w, 8.4, d, 0, 0, -d / 2, '#c9c5ba');
  for (let j = 0; j < 2; j++) {
    for (let i = 0; i < 4; i++) {
      p.caja(2.2, 3.4, 0.1, -3.6 + i * 2.4, 0.4 + j * 4.1, 0.02, '#3c5560');
    }
  }

  p.caja(w, 0.4, 0.5, 0, 8.4, 0, '#8f8b82');
}

export function banco(p) {
  // esquina Tarapacá: caja de vidrio y perfiles grises
  const w = 14;
  const d = 19;
  p.caja(w, 7.2, d, 0, 0, -d / 2, '#4a5a60');
  for (const y of [0, 3.5, 7]) {
    p.caja(w + 0.5, 0.35, d + 0.5, 0, y, -d / 2, '#a8a49a');
  }

  for (let i = 0; i <= 7; i++) {
    p.caja(0.18, 7.2, 0.25, -w / 2 + (i * w) / 7, 0, 0.1, '#b9b5ab');
  }

  for (let i = 0; i <= 9; i++) {
    for (const s of [-1, 1]) {
      p.caja(0.25, 7.2, 0.18, s * (w / 2 + 0.1), 0, (-i * d) / 9, '#b9b5ab');
    }
  }

  for (let i = 0; i < 6; i++) {
    p.caja(w, 0.06, 0.1, 0, 4.2 + i * 0.45, 0.22, '#c9c5bb');
  }

  p.caja(w * 0.6, 3.4, d * 0.6, 0, 7.3, -d * 0.6, '#b7a789');
}

export function verde(p) {
  // edificio verde con techo de cobre
  const w = 28;
  const d = 17;
  const G = '#a9c9b5';
  const C = '#5f9a86';
  p.caja(w, 11, d, 0, 0, -d / 2, G);
  p.caja(w - 0.6, 0.2, d - 0.6, 0, 11, -d / 2, C);
  {
    const s = new THREE.Shape(
      [
        [-w / 2, 0],
        [w / 2, 0],
        [w / 2 - 0.6, 2.7],
        [-w / 2 + 0.6, 2.7],
      ].map(q => new THREE.Vector2(...q)),
    );

    p.add(new THREE.ExtrudeGeometry(s, { depth: d - 3, bevelEnabled: false }), C, 0, 11, -d + 1);
  }

  for (let i = 0; i < 27; i++) {
    p.caja(0.06, 2.6, 0.06, -13.2 + i, 11.05, -1.92, '#4d8472');
  }

  for (const [x, W] of [
    [-11.8, 4.4],
    [6.3, 4],
  ]) {
    p.caja(W, 12.4, 1.2, x, 0, 0.2, G);
    p.dos(W + 0.7, 2, 2.4, x, 12.4, -0.2, B);
    p.dos(W - 0.6, 1.4, 2.5, x, 12.5, -0.18, G);
    p.add(new THREE.TorusGeometry(0.45, 0.1, 6, 16), B, x, 12.3, 0.85);
    p.add(new THREE.CircleGeometry(0.42, 16), V, x, 12.3, 0.84);
    for (const s of [-1, 1]) {
      p.caja(0.3, 12.4, 0.2, x + (s * W) / 2, 0, 0.85, B);
    }

    for (const y of [4.6, 8.2]) {
      p.caja(1.6, 2.6, 0.1, x, y, 0.85, B);
      p.caja(1.1, 2.2, 0.1, x, y + 0.1, 0.92, V);
    }

    p.caja(2.2, 2.9, 0.1, x, 0.3, 0.85, V);
  }

  for (let i = 0; i < 6; i++) {
    const x = -8.3 + i * 2.35;
    p.cil(0.13, 0.13, 11, x + 1.1, 0, 1.5, B, 8);
    for (const y of [4.3, 7.9]) {
      p.caja(1.5, 2.7, 0.1, x, y, 0.03, B);
      p.caja(1, 2.3, 0.1, x, y + 0.1, 0.08, V);
      p.dos(1.6, 0.4, 0.25, x, y + 2.75, 0.08, B);
    }

    p.caja(1.9, 3, 0.1, x, 0.2, 0.03, V);
  }

  for (const y of [3.6, 7.2]) {
    p.caja(14.4, 0.25, 1.8, -2.4, y, 0.8, B);
    baranda(p, 14.4, -2.4, y + 0.25, 1.6, '#3f5f55', 0, 0.9);
  }

  for (const x of [10.2, 12.6]) {
    for (const y of [4, 7.6]) {
      p.caja(2, 2.9, 0.12, x, y, 0.03, '#3f7480');
    }
  }

  for (const x of [10.2, 12.6]) {
    p.caja(2, 2.7, 0.12, x, 0.3, 0.03, V);
  }

  p.caja(w + 0.4, 0.4, 0.6, 0, 10.8, 0.1, B);
  p.caja(6, 0.5, 0.1, 5, 3.1, 0.9, '#c0392b');
  lados(p, w, d, 5, [0.8, 4.5, 8]);
}

export function bajo(p) {
  // locales de un piso y altillo, blancos
  const w = 16;
  const d = 15;
  p.caja(w, 5.4, d, 0, 0, -d / 2, '#eceae3');
  p.caja(w + 0.3, 0.35, 1.4, 0, 3.3, 0.5, '#dcd9d0');
  for (let i = 0; i < 5; i++) {
    p.caja(2.4, 2.9, 0.1, -6.2 + i * 3.1, 0.2, 0.03, V);
    p.caja(0.4, 3.4, 0.4, -7.8 + i * 3.1, 0, 0.9, B);
  }

  p.caja(w, 0.7, 0.12, 0, 3.8, 0.04, '#1c4f8f');
  p.caja(w + 0.2, 0.3, 0.4, 0, 5.3, 0.1, B);
}

export function azul(p) {
  // blanco con cinta azul en lo alto
  const w = 11;
  const d = 15;
  p.caja(w, 10.8, d, 0, 0, -d / 2, '#e9e8e3');
  p.caja(w + 0.3, 1.2, d + 0.3, 0, 9.8, -d / 2, '#23478c');
  for (let j = 0; j < 3; j++) {
    for (let i = 0; i < 4; i++) {
      p.caja(1.9, 1.9, 0.1, -4 + i * 2.65, 0.7 + j * 3.2, 0.03, V);
      p.caja(0.4, 9.8, 0.5, -5.3 + i * 2.65, 0, 0.1, '#f7f6f2');
    }
  }
}

export function hotel(p) {
  // Hotel Arturo Prat: frente largo sobre portal, tres pisos y remate vidriado
  const w = 60;
  const d = 12;
  const G = '#d8d6cf';
  const n = 20;
  p.caja(w, 13.4, d, 0, 0, -d / 2 - 2, G);
  p.caja(w, 10, 2.2, 0, 3.6, -1.1, G);
  p.caja(w + 0.6, 0.4, d + 3, 0, 13.4, -d / 2, '#f0eee8');
  p.caja(w, 0.4, 0.5, 0, 10.4, 0.1, '#efede6');
  p.caja(w - 0.6, 2.4, 0.2, 0, 10.9, -0.02, '#33434b');
  for (let i = 0; i <= n; i++) {
    const x = -w / 2 + (i * w) / n;
    p.caja(0.55, 3.6, 0.55, x, 0, -0.4, G);
    p.caja(0.16, 2.5, 0.3, x, 10.9, 0.05, '#f0eee8');
    if (i === n) {
      break;
    }

    const c = x + w / n / 2;
    p.caja(2.3, 2.7, 0.1, c, 0.2, -1.98, V);
    for (const y of [4.3, 7.5]) {
      p.caja(1.5, 1.9, 0.1, c, y, 0.02, '#f3f1ec');
      p.caja(1.1, 1.5, 0.1, c, y + 0.2, 0.07, V);
      if (i % 2) {
        p.caja(1.6, 0.7, 0.5, c, y - 0.1, 0.25, '#c9c6bd');
      }
    }
  }

  p.caja(16, 0.9, 0.1, 6, 13.8, 0, '#6b6f70');
}

export function clubUnion(p) {
  // Club de la Unión: blanco, columnas y vanos altos
  const w = 18;
  const d = 22;
  p.caja(w, 11.4, d, 0, 0, -d / 2, '#eceae4');
  p.caja(w + 0.6, 0.4, 1.6, 0, 11.2, 0.2, '#fff');
  p.caja(w + 0.4, 0.4, 1.4, 0, 5.4, 0.3, '#fff');
  p.caja(w * 0.8, 0.8, 0.1, 0, 4.4, 0.6, '#c22f2f');
  for (let i = 0; i < 6; i++) {
    const x = -7.4 + i * 2.96;
    p.caja(2, i ? 4 : 0.1, 0.1, x, 0.2, 0.03, V);
    if (!i) {
      medio(p, 2, 4.6, x, 0.2, 0.05, '#17191a');
    }

    p.caja(2, 4, 0.1, x, 6.3, 0.03, '#1f262a');
    p.cil(0.2, 0.22, 5, x + 1.48, 6, 0.7, B, 10);
    p.cil(0.22, 0.25, 5.2, x + 1.48, 0, 0.7, B, 10);
  }

  baranda(p, w, 0, 11.6, 0.5, B);
  lados(p, w, d, 6, [1.2, 6.8], V, B, 1.2, 2.4);
}

export function corredor(p) {
  // casona blanca con dos pisos de corredores de madera a la vista
  const w = 27;
  const d = 23;
  const O = '#8a5631';
  const a = 2.4;
  p.caja(w - a * 2, 8, d - a * 2, 0, 0, -d / 2, '#efece4');
  p.caja(w, 0.35, d, 0, 0.1, -d / 2, '#8f8a80');
  p.caja(w, 0.3, d, 0, 4, -d / 2, O);
  const g = new THREE.CylinderGeometry(0.42, 0.74, 1.5, 4).rotateY(PI / 4);
  g.scale(w, 1, d);
  p.add(g, '#9a7450', 0, 8.8, -d / 2);

  p.caja(w + 0.3, 0.3, d + 0.3, 0, 7.8, -d / 2, O);

  const lado = (L, X, Z, ry) => {
    const s = Math.sin(ry);
    const c = Math.cos(ry);
    const n = Math.round(L / 2.9);
    baranda(p, L, X, 0.45, Z, O, ry);
    baranda(p, L, X, 4.3, Z, O, ry);
    for (let i = 0; i <= n; i++) {
      const o = -L / 2 + (i * L) / n;
      p.caja(0.26, 7.6, 0.26, X + c * o, 0.3, Z - s * o, O, ry);
      if (i < n) {
        const u = o + L / n / 2;
        const x = X + c * u - s * (a + 0.02);
        const z = Z - s * u - c * (a + 0.02);
        for (const y of [0.5, 4.5]) {
          p.caja(1.6, 2.7, 0.1, x, y, z, O, ry);
          p.caja(1.1, 2.3, 0.16, x, y + 0.1, z, V, ry);
        }
      }
    }
  };

  lado(w - 0.4, 0, -0.2, 0);
  lado(w - 0.4, 0, -d + 0.2, PI);
  lado(d - 0.4, w / 2 - 0.2, -d / 2, PI / 2);
  lado(d - 0.4, -w / 2 + 0.2, -d / 2, -PI / 2);
}
