// Colegio Inglés.
import { THREE } from '../../nucleo/motor3d.js';
import { PI } from '../../nucleo/utilidades.js';
import { marco } from '../baquedano/marco.js';
import { CR, MAD, ROJO, V } from './base.js';

// baranda de aspas
function aspas(q, w, x, y, z, k) {
  q.caja(w, 0.08, 0.08, x, y + 0.9, z, k);
  q.caja(w, 0.08, 0.08, x, y, z, k);
  const n = Math.max(1, Math.round(w / 1.1));
  const u = w / n;
  const a = Math.atan2(0.85, u);
  const L = Math.hypot(u, 0.85);
  for (let i = 0; i < n; i++) {
    for (const s of [-1, 1]) {
      const g = new THREE.BoxGeometry(L, 0.06, 0.05).rotateZ(s * a);
      q.add(g, k, x - w / 2 + (i + 0.5) * u, y + 0.47, z);
    }
  }
}

// Colegio Inglés: ladrillo pintado rojo, columnas y arcos crema, balcones con aspas.
const HP = 3.9;

function vanoC(q, x, y, w = 1.5, h = 2.2, z = 0) {
  q.caja(w + 0.36, h + 0.36, 0.12, x, y - 0.18, z + 0.02, CR);
  q.caja(w, h, 0.1, x, y, z + 0.06, V);
  for (const s of [-1, 0, 1]) {
    q.caja(0.07, h, 0.05, x + ((s * w) / 2) * (s ? 0.96 : 1), y, z + 0.12, CR);
  }

  q.caja(w, 0.06, 0.05, x, y + h * 0.62, z + 0.12, CR);
  q.caja(0.24, 0.3, 0.16, x, y + h + 0.08, z + 0.06, CR);
  q.caja(w + 0.5, 0.12, 0.3, x, y - 0.28, z + 0.1, CR);
}

// ala(): un tramo de fachada de largo W, pisos n. t: 'l' Lynch, 'j' J. J. Pérez, 'm' Manuel Rodríguez
export function ala(p, W, t, f = 10) {
  const n = t === 'm' ? 4 : 3;
  const H = n * HP + 1.1;
  const q = marco(p, 0, 0, 0);
  q.caja(W, H, f, 0, 0, -f / 2, ROJO);
  q.caja(W, 3, f, 0, -3, -f / 2, '#7a3a2e');
  q.caja(W + 0.1, 0.5, f + 0.4, 0, H, -f / 2, CR);
  q.caja(W, 0.7, 0.12, 0, 0, 0.04, '#8a3325');
  if (t === 'l') {
    // Patricio Lynch, de derecha (norte... izquierda del que mira) a sur
    const X = u => -W / 2 + u;
    q.caja(0.12, 3.4, 0.1, X(5), 7.6, 0.06, '#c9685a');
    for (const s of [-1, 1]) {
      q.add(new THREE.BoxGeometry(0.12, 3.4, 0.1).rotateZ(s * 0.32), '#c9685a', X(5) + s * 0.8, 9.2, 0.1);
    }

    for (const u of [12.4, 15.8]) {
      for (let i = 0; i < 3; i++) {
        vanoC(q, X(u), i * HP + 1);
        aspas(q, 1.8, X(u), i * HP + 0.75, 0.3, '#6b3a2c');
      }
    }

    const p0 = 36.5;
    const pw = 14.5;

    const tramo = (a, b) => {
      const m = Math.round((b - a) / 3);
      const u = (b - a) / m;
      for (let i = 0; i <= m; i++) {
        const x = X(a + i * u);
        q.caja(0.38, H - 0.9, 0.38, x, 0, 1.05, CR);
        q.caja(0.62, 1.1, 0.62, x, 0, 1.05, CR);
        for (let k = 1; k < 4; k++) {
          q.caja(0.62, 0.3, 0.62, x, k * HP - 0.55, 1.05, CR);
        }

        q.caja(0.3, 0.3, 1, x, H - 1.2, 0.5, CR);
      }

      for (let i = 0; i < m; i++) {
        const x = X(a + (i + 0.5) * u);
        for (let k = 0; k < 3; k++) {
          vanoC(q, x, k * HP + 1, 1.45, 2.2);
          if (k) {
            q.caja(u, 0.28, 1.3, x, k * HP - 0.2, 0.65, CR);
            aspas(q, u - 0.4, x, k * HP + 0.1, 1.1, '#6b3a2c');
          }
        }

        for (const s of [-1, 1]) {
          q.add(
            new THREE.BoxGeometry(u * 0.42, 0.34, 0.3).rotateZ(-s * 0.5),
            CR,
            x + s * u * 0.33,
            H - 0.85,
            1.05,
          );
        }

        q.caja(u * 0.36, 0.34, 0.3, x, H - 0.75, 1.05, CR);
      }

      q.caja(b - a + 0.4, 0.5, 1.6, X((a + b) / 2), H - 0.45, 0.65, ROJO);
    };

    tramo(18.4, p0);
    tramo(p0 + pw, W - 0.6);
    // pórtico de cinco columnas y frontón con escudo
    const x = X(p0 + pw / 2);
    q.caja(pw, 2 * HP - 0.3, 0.14, x, 0.1, 0.02, ROJO);
    for (let i = 0; i < 4; i++) {
      const a = x - pw / 2 + ((i + 0.5) * pw) / 4;
      q.caja(1.7, 2.7, 0.14, a, 0.1, 0.1, CR);
      q.caja(1.4, 2.5, 0.12, a, 0.1, 0.16, MAD);
      vanoC(q, a, HP + 0.9, 1.4, 2, 0.06);
      vanoC(q, a, 2 * HP + 1.2, 1.5, 2, 0.06);
    }

    for (let i = 0; i <= 4; i++) {
      const a = x - pw / 2 + (i * pw) / 4;
      q.caja(0.45, 3 * HP + 0.5, 0.45, a, 0, 2.4, CR);
      q.caja(0.75, 1.3, 0.75, a, 0, 2.4, CR);
      q.caja(0.75, 0.35, 0.75, a, 2 * HP - 0.6, 2.4, CR);
      q.caja(0.75, 0.35, 0.75, a, 3 * HP + 0.2, 2.4, CR);
    }

    for (const s of [-1, 1]) {
      q.caja(0.2, 2 * HP - 0.3, 2.3, x + (s * pw) / 2, 0, 1.2, '#efe3b4');
    }

    q.caja(pw + 0.6, 0.35, 2.7, x, 2 * HP - 0.2, 1.3, CR);
    q.caja(pw + 0.5, 1.3, 0.2, x, 2 * HP - 0.1, 2.72, '#5b6f8a');
    aspas(q, pw, x, 2 * HP + 1.25, 2.4, '#6b3a2c');
    q.caja(pw + 0.8, 0.9, 2.8, x, 3 * HP + 0.5, 1.3, ROJO);
    {
      const s = new THREE.Shape(
        [
          [-pw / 2 - 0.6, 0],
          [pw / 2 + 0.6, 0],
          [pw / 2 - 1, 1.2],
          [0, 2.7],
          [-pw / 2 + 1, 1.2],
        ].map(a => new THREE.Vector2(...a)),
      );

      q.add(new THREE.ExtrudeGeometry(s, { depth: 2.2, bevelEnabled: false }), ROJO, x, H + 0.3, 0.4);
      q.add(
        new THREE.ExtrudeGeometry(
          new THREE.Shape(
            [
              [-pw / 2 - 0.6, 0],
              [0, 2.6],
              [pw / 2 + 0.6, 0],
              [pw / 2, 0],
              [0, 2.2],
              [-pw / 2, 0],
            ].map(a => new THREE.Vector2(...a)),
          ),
          { depth: 0.2, bevelEnabled: false },
        ),
        CR,
        x,
        H + 0.4,
        2.65,
      );
    }

    for (let i = 0; i < pw / 0.3; i++) {
      if (Math.abs(i * 0.3 - pw * 0.5) > 1.4) {
        q.caja(0.05, 2.1, 0.05, x - pw / 2 + i * 0.3, 0.1, 2.5, '#7a4a3a');
      }
    }

    for (let i = 0; i < 3; i++) {
      q.caja(pw - i * 0.4, 0.12, 0.9 - i * 0.25, x, i * 0.1, 2.9, '#c9c4b8');
    }
  } else if (t === 'j') {
    const m = Math.round(W / 9.2);
    const u = W / m;
    for (let i = 0; i <= m; i++) {
      q.caja(0.5, H - 3.6, 0.4, -W / 2 + i * u, 3.7, 0.15, CR);
    }

    for (let i = 0; i < m; i++) {
      const x = -W / 2 + (i + 0.5) * u;
      for (const s of [-1, 1]) {
        for (const y of [HP + 1, 2 * HP + 1]) {
          vanoC(q, x + s * u * 0.24, y, 1.5, 1.9);
          aspas(q, 1.9, x + s * u * 0.24, y - 0.35, 0.3, '#6b3a2c');
        }

        q.caja(u * 0.42, 1.2, 0.1, x + s * u * 0.235, 2.5, 0.05, '#4a5f78');
        for (let k = -1; k < 2; k++) {
          q.caja(0.08, 1.2, 0.08, x + s * u * 0.235 + k * u * 0.13, 2.5, 0.1, CR);
        }

        q.add(
          new THREE.BoxGeometry(u * 0.5, 0.5, 0.35).rotateZ(-s * 0.13),
          CR,
          x + s * u * 0.25,
          H - 0.55,
          0.15,
        );
      }
    }

    q.caja(W, 0.6, 0.4, 0, H - 0.5, 0.12, CR);
  } else {
    const m = Math.round(W / 4.1);
    const u = W / m;
    for (let i = 0; i <= m; i++) {
      q.caja(0.45, H, 0.4, -W / 2 + i * u, 0, 0.15, CR);
    }

    for (let k = 1; k <= n; k++) {
      q.caja(W, 0.32, 0.35, 0, k * HP - 0.1, 0.12, CR);
    }

    for (let i = 0; i < m; i++) {
      const x = -W / 2 + (i + 0.5) * u;
      for (let k = 0; k < n; k++) {
        if (!k && i > m - 4 && W > 30) {
          q.caja(2, 2.7, 0.1, x, 0.1, 0.05, '#b3402f');
          q.caja(2.4, 0.3, 0.2, x, 2.8, 0.05, CR);
          continue;
        }

        vanoC(q, x, k * HP + 0.9, 1.7, 2.2);
        if (k) {
          aspas(q, 2.3, x, k * HP + 0.5, 0.3, '#6b3a2c');
        }
      }
    }
  }

  return H + 0.5;
}

export function interiorColegio(p) {
  // gimnasio, canchas y quitasoles; origen en (178, 957)
  p.caja(32, 9, 40, 0, 0, 0, '#8d8a86');

  const g = new THREE.CylinderGeometry(18.4, 18.4, 40.6, 14, 1, false, -PI / 3, (2 * PI) / 3)
    .rotateX(PI / 2)
    .rotateZ(0);

  g.translate(0, -9.2, 0);
  p.add(g, '#7c7b78', 0, 9, 0);
}
