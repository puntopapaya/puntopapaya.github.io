// Torre de departamentos según su planta.
import { THREE } from '../../nucleo/motor3d.js';
import { adentro, B, faja, horario, limpio, pano_, redondo, tapa } from './base.js';

/** Muros con ventanas. */
function murosDeTorre(P, W, q, y0, s, f, y1, top, w, vid, N, largo, bal) {
  q.forEach((a, i) => {
    if (bal[i]) {
      return;
    }

    const b = q[(i + 1) % N];
    const l = largo(i);
    pano_(P, a, b, s.muro ? y0 - 1 : y1, top, s.cuerpo?.(i) || w);
    if (l < 2.2) {
      return;
    }

    const m = Math.max(1, Math.round(l / (s.u || 3.5)));
    const an = s.an || 1.5;
    const al = s.al || 1.3;
    const dx = (b[0] - a[0]) / l;
    const dz = (b[1] - a[1]) / l;
    for (let j = 0; j < m; j++) {
      const t = ((j + 0.5) * l) / m;
      const o = [a[0] + dx * (t - an / 2), a[1] + dz * (t - an / 2)];
      const e = [a[0] + dx * (t + an / 2), a[1] + dz * (t + an / 2)];
      for (let h = 0; h < s.n; h++) {
        const y = y1 + h * f + (s.alf || 0.85);
        pano_(W, o, e, y, y + al, vid, 0.05);
        if (s.tinte) {
          pano_(P, o, e, y - 0.75, y, s.tinte(h, j + i * 5), 0.05);
        } else if (s.alero) {
          P.caja(
            an + 0.3,
            0.22,
            0.5,
            (o[0] + e[0]) / 2 + dz * 0.25,
            y + al,
            (o[1] + e[1]) / 2 - dx * 0.25,
            B,
            -Math.atan2(dz, dx),
          );
        }
      }
    }
  });
}

/** Losas y antepechos. */
function losasDeTorre(P, W, q, s, f, y1, p, k, N, bal) {
  if (!s.muro) {
    for (let h = 0; h <= s.n; h++) {
      const y = y1 + h * f;
      tapa(P, q, y, k);
      q.forEach((a, i) => {
        if (!bal[i]) {
          return;
        }

        const b = q[(i + 1) % N];
        pano_(P, a, b, y - 0.28, y + (s.cr ? 0.06 : 0.92), h % 2 && s.p2 ? s.p2 : p);
        if (s.cr && h < s.n) {
          pano_(W, a, b, y + 0.06, y + 0.98, s.cr);
        }
      });
    }
  }
}

/** Muros divisorios de balcón. */
function divisionesDeTorre(P, q, s, y1, H, top, w, c, N, largo, bal) {
  if (!s.muro) {
    let ac = 0;
    q.forEach((a, i) => {
      const l = largo(i);
      const b = q[(i + 1) % N];
      if (bal[i]) {
        if (s.curva) {
          if ((ac += l) < 6) {
            return;
          }

          ac = 0;
          pano_(P, a, c[i], y1, top, w);
          pano_(P, c[i], a, y1, top, w);
        } else {
          const m = Math.max(1, Math.round(l / 6.5));
          for (let j = 0; j <= m; j++) {
            const t = j / m;
            const A = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
            const nx = (-(b[1] - a[1]) / l) * 1.4;
            const nz = ((b[0] - a[0]) / l) * 1.4;
            const g = new THREE.BoxGeometry(0.25, H - 3.4, 1.4);
            P.add(g, w, A[0] + nx / 2, (y1 + top) / 2, A[1] + nz / 2, Math.atan2(nx, nz));
          }
        }
      }
    });
  }
}

/** Azotea. */
function azoteaDeTorre(q, N, P, top, s, p, w, H) {
  const x = q.reduce((r, u) => r + u[0], 0) / N;
  const z = q.reduce((r, u) => r + u[1], 0) / N;
  tapa(P, q, top, '#a9a49a');
  faja(P, q, top - 0.2, top + 1, s.muro ? w : p);
  if (!s.lisa) {
    P.caja(7, 3.2, 5.5, x, top, z, w, 0.3);
    P.caja(2.6, 1.6, 2.6, x + 1, top + 3.2, z, '#c9c6be', 0.3);
    P.cil(0.05, 0.05, 5, x - 2, top + 3, z, '#c94a3a', 5);
  }

  return H;
}

// torres de departamentos sobre su planta real.
// n pisos, w muro, p antepecho, k canto de losa, curva 0-2, cr baranda de vidrio, d direcciones con balcón, muro = sin balcones, tinte(i,j) = panel de color bajo la ventana
export function torre(P, W, q, y0, s) {
  const f = s.f || 2.7;
  const y1 = y0 + 3.4;
  const H = 3.4 + s.n * f;
  const top = y0 + H;
  const p = s.p || B;
  const w = s.w || '#d9d4c8';
  const k = s.k || p;

  const D = s.d || [
    [-1, 0],
    [1, 0],
  ];

  const vid = s.v || '#3b4f5a';
  q = horario(limpio(q, s.t || 0.9));
  if (s.curva) {
    q = redondo(q, s.curva);
  }

  const c = adentro(q, s.muro ? 0.02 : 1.3);
  const N = q.length;

  const largo = i => {
    const a = q[i];
    const b = q[(i + 1) % N];
    return Math.hypot(b[0] - a[0], b[1] - a[1]);
  };

  const bal = q.map((a, i) => {
    if (s.muro) {
      return 0;
    }

    if (s.curva) {
      return 1;
    }

    const b = q[(i + 1) % N];
    const l = largo(i);
    const nx = (b[1] - a[1]) / l;
    const nz = -(b[0] - a[0]) / l;
    return D.some(d => d[0] * nx + d[1] * nz > 0.55);
  });

  // primer piso retranqueado, con pilares
  const b0 = adentro(q, 1.6);
  faja(W, b0, y0 - 1, y1, '#2d3c44');
  q.forEach((a, i) => {
    if (!s.curva || i % 3 === 0) {
      P.caja(0.7, 4.4, 0.7, ...[adentro(q, 0.5)[i]].flatMap(u => [u[0], y0 - 1, u[1]]), w);
    }
  });
  if (!s.muro) {
    faja(W, c, y1, top, vid);
  }

  tapa(P, q, y1, k);
  murosDeTorre(P, W, q, y0, s, f, y1, top, w, vid, N, largo, bal);
  losasDeTorre(P, W, q, s, f, y1, p, k, N, bal);
  divisionesDeTorre(P, q, s, y1, H, top, w, c, N, largo, bal);
  return azoteaDeTorre(q, N, P, top, s, p, w, H);
}
