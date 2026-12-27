// Esquina de Obispo Labbé.
import { azar, THREE } from '../../nucleo/motor3d.js';
import { B, base, caj, puerta, Q, rot, vent } from './base.js';

const t = [0.659, 0.752];
const b0 = [166, 1060];
const pt = (s, f = 0) => [b0[0] + t[0] * s - t[1] * f, b0[1] + t[1] * s + t[0] * f];
const r = -0.851;

/** Casona gris del gimnasio. */
function casonaDelGimnasio() {
  const q = Q(...pt(8), r);
  const y = base(q, -8, 8, -10, 0);
  q.caja(16, 6, 11, 0, y - 1, -5.5, '#3c4046');
  q.add(new THREE.BoxGeometry(16.5, 0.2, 11.6).rotateX(-0.06), '#6b6158', 0, y + 5.1, -5.5);
  q.caja(16.2, 0.25, 0.3, 0, y + 4.6, 0.1, '#2b2e33');
  for (let i = 0; i < 9; i++) {
    q.caja(16, 0.02, 0.02, 0, y + 0.5 + i * 0.45, 0.01, '#31353a');
  }

  puerta(q, -1, y, '#2a4a9a');
  for (const u of [1.6, 4, 6.6]) {
    vent(q, u, y + 1.1, 1, 2.1);
    for (let k = 0; k < 5; k++) {
      q.caja(0.03, 2.1, 0.04, u - 0.4 + k * 0.2, y + 1.1, 0.15, B);
    }
  }

  puerta(q, -6.4, y, '#2b2e33');
  q.add(new THREE.BoxGeometry(2, 0.08, 1.2).rotateX(0.3), '#1f2226', -6.4, y + 2.9, 0.6);
  rot(q, -4, 0.12, y + 1.7, {
    w: 2,
    h: 1,
    caja: 0.1,
    t: 'Café',
    ic: 'taza',
    f: '#2b2e33',
    c: '#fff',
    k: 's',
  });
  rot(q, 2.8, 0.12, y + 3.55, {
    w: 3,
    h: 0.8,
    caja: 0.1,
    t: 'Gimnasio',
    ic: 'pesa',
    f: '#1f2226',
    c: '#fff',
    k: 's',
  });
  caj(q, -8, 8, -11, 0, y + 5.2);
}

/** Edificio de vidrio. */
function edificioDeVidrio() {
  const q = Q(...pt(24), r);
  const y = base(q, -8, 8, -10, 0);
  q.caja(15.8, 5, 12, 0, y - 1, -6, '#d9d6ce');
  for (let i = 0; i < 9; i++) {
    q.caja(15.8, 0.02, 0.02, 0, y + 0.4 + i * 0.42, 0.01, '#bdb9b0');
  }

  for (let i = 0; i < 5; i++) {
    q.caja(1.2, 2.2, 0.1, -6 + i * 3, y + 0.9, 0.04, '#5a4236');
    for (let k = 0; k < 6; k++) {
      q.caja(1.2, 0.03, 0.04, -6 + i * 3, y + 1.1 + k * 0.35, 0.1, '#46332a');
    }
  }

  q.caja(16, 0.2, 12.2, 0, y + 4, -6, '#4a3f3a');
  q.caja(15.4, 4.6, 11.4, 0, y + 4.2, -6, '#9fb9c4');
  for (let i = 0; i <= 8; i++) {
    q.caja(0.1, 4.4, 0.1, -0.5 + i * 1.03, y + 4.2, -0.2, B);
  }

  for (const h of [5.6, 7, 8.4]) {
    q.caja(8.4, 0.09, 0.1, 3.7, y + h, -0.2, B);
  }

  const s = new THREE.Shape(
    [
      [-8, 0], [-1.6, 0], [1.4, 4.6], [8, 4.4], [8, 4.8], [-8, 5.4],
    ].map(u => new THREE.Vector2(...u)),
  );

  q.add(new THREE.ExtrudeGeometry(s, { depth: 0.3, bevelEnabled: false }), '#5f534d', 0, y + 4.2, -0.25);
  q.caja(0.3, 5.2, 11.6, -7.9, y + 4.2, -6, '#5f534d');
  q.add(new THREE.BoxGeometry(16.4, 0.25, 12.2).rotateZ(-0.035), '#4a3f3a', 0, y + 9.3, -6);
  caj(q, -7.9, 7.9, -12, 0, y + 9.3);
}

/** Colegio amarillo. */
function colegioAmarillo() {
  const u = [0.63, 0.777];
  const q = Q(214 + u[0] * 14, 1114 + u[1] * 14, Math.atan2(-u[1], u[0]));
  const y = base(q, -14, 14, -13, 0);
  const A = '#eeb04a';
  const Z = '#2f5aa8';
  q.caja(28, 7.4, 13, 0, y - 1, -6.5, A);
  q.caja(28.1, 1.3, 13.1, 0, y - 1, -6.5, '#9b9588');
  q.caja(28.3, 0.5, 13.3, 0, y + 3.1, -6.5, Z);
  q.caja(28.3, 0.4, 13.4, 0, y + 6.3, -6.5, '#8a5a34');
  q.caja(12, 4, 11, 8, y + 6.6, -7, A);
  q.caja(12.4, 0.7, 11.4, 8, y + 10.5, -7, Z);
  q.caja(5, 1.8, 5, 10, y + 11.2, -8, Z);
  for (let i = 0; i < 8; i++) {
    const x = -12 + i * 3.4;
    vent(q, x, y + 1.2, 2, 1.3);
    vent(q, x, y + 4.2, 2, 1.3);
    if (x > 2.5) {
      vent(q, x, y + 7.7, 1.9, 1.3, -1.5);
    }
  }

  for (let i = 0; i < 40; i++) {
    q.caja(
      0.5 + azar(i) * 0.5,
      0.3,
      0.04,
      -13.4 + azar(i + 0.3) * 4,
      y + azar(i + 0.6) * 2.7,
      0.02,
      ['#8f887a', '#b3ab9b', '#7d766a'][i % 3],
    );
  }

  puerta(q, -5.3, y, '#7a3d28', 0.02, 1.6);
  caj(q, -14, 14, -13, 0, y + 6.7);
  caj(q, 2, 14, -12.5, -1.5, y + 11);
}

/** Esquina de Obispo Labbé: casona gris del gimnasio, edificio de vidrio y colegio amarillo. */
export function esquinaObispoLabbe() {
  casonaDelGimnasio();
  edificioDeVidrio();
  colegioAmarillo();
}
