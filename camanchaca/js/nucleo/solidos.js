// Muros y pisos invisibles: contra qué se choca y sobre qué se camina.

export function cel(m, x, z, v) {
  const k = x + z * 10000;
  let a = m.get(k);
  if (!a) {
    m.set(k, (a = []));
  }

  a.push(v);
}

const EG = 20;
const EM = new Map();

export function muro(a, b, top) {
  // arista sólida; el exterior queda a la izquierda
  const dx = b[0] - a[0];
  const dz = b[1] - a[1];
  const l = Math.hypot(dx, dz);
  if (l < 0.05) {
    return;
  }

  const e = { ax: a[0], az: a[1], dx, dz, l2: l * l, nx: -dz / l, nz: dx / l, top };
  const x0 = Math.floor(Math.min(a[0], b[0]) / EG);
  const x1 = Math.floor(Math.max(a[0], b[0]) / EG);
  const z0 = Math.floor(Math.min(a[1], b[1]) / EG);
  const z1 = Math.floor(Math.max(a[1], b[1]) / EG);
  for (let i = x0; i <= x1; i++) {
    for (let j = z0; j <= z1; j++) {
      cel(EM, i, j, e);
    }
  }
}

const PM = new Map();

export function pisable(p, top) {
  const r = rango(p, EG, 0);
  const q = { p, top };
  for (let i = r[0]; i <= r[1]; i++) {
    for (let j = r[2]; j <= r[3]; j++) {
      cel(PM, i, j, q);
    }
  }
}

export function techo(x, z, lim = 1e9) {
  // techo más alto bajo ese punto sin pasar de lim
  let m = -1e9;
  for (const { p, top } of PM.get(Math.floor(x / EG) + Math.floor(z / EG) * 10000) || []) {
    if (top > lim || top <= m) {
      continue;
    }

    let d = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i];
      const b = p[j];
      if (a[1] > z !== b[1] > z && x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0]) {
        d = !d;
      }
    }

    if (d) {
      m = top;
    }
  }

  return m;
}

export function pared(x, z, nx, nz, y, l = 1.3) {
  // muro que se tiene al frente, mirando contra la normal
  let best = null;
  let D = l;
  const X = x - nx * l;
  const Z = z - nz * l;
  const dx = X - x;
  const dz = Z - z;
  for (const [cx, cz] of [
    [x, z],
    [X, Z],
  ]) {
    for (const e of EM.get(Math.floor(cx / EG) + Math.floor(cz / EG) * 10000) || []) {
      if (e.top <= y + 0.35 || e.nx * nx + e.nz * nz < 0.2) {
        continue;
      }

      const den = dx * e.dz - dz * e.dx;
      if (Math.abs(den) < 1e-6) {
        continue;
      }

      const t = ((e.ax - x) * e.dz - (e.az - z) * e.dx) / den;
      const u = ((e.ax - x) * dz - (e.az - z) * dx) / den;
      if (t > -0.3 && t * l < D && u >= 0 && u <= 1) {
        D = t * l;
        best = { d: D, nx: e.nx, nz: e.nz, top: e.top, e, u };
      }
    }
  }

  return best;
}

export function solido(p, top) {
  pisable(p, top);
  let a = 0;
  p.forEach((u, i) => {
    const v = p[(i + 1) % p.length];
    a += u[0] * v[1] - v[0] * u[1];
  });
  if (a > 0) {
    p = [...p].reverse();
  }

  p.forEach((u, i) => muro(u, p[(i + 1) % p.length], top));
}

export function rango(p, s, m) {
  let a = 1e9;
  let b = -1e9;
  let c = 1e9;
  let d = -1e9;
  for (const q of p) {
    a = Math.min(a, q[0]);
    b = Math.max(b, q[0]);
    c = Math.min(c, q[1]);
    d = Math.max(d, q[1]);
  }

  return [Math.floor((a - m) / s), Math.floor((b + m) / s), Math.floor((c - m) / s), Math.floor((d + m) / s)];
}

export function chocar(o, r, y = -1e9) {
  // empuja un círculo fuera de los muros; devuelve la normal del golpe
  let hit = null;
  const ci = Math.floor(o.x / EG);
  const cj = Math.floor(o.z / EG);
  for (let i = ci - 1; i <= ci + 1; i++) {
    for (let j = cj - 1; j <= cj + 1; j++) {
      for (const e of EM.get(i + j * 10000) || []) {
        if (e.top <= y + 0.35) {
          continue;
        }

        const px = o.x - e.ax;
        const pz = o.z - e.az;
        const t = Math.max(0, Math.min(1, (px * e.dx + pz * e.dz) / e.l2));
        const qx = px - e.dx * t;
        const qz = pz - e.dz * t;
        const d = Math.hypot(qx, qz);
        if (d >= r) {
          continue;
        }

        const s = px * e.nx + pz * e.nz;
        if (s < -r) {
          continue;
        }

        let nx;
        let nz;
        let m;
        if (s >= 0 && d > 0.001) {
          nx = qx / d;
          nz = qz / d;
          m = r - d;
        } else if (t > 0 && t < 1) {
          nx = e.nx;
          nz = e.nz;
          m = r - s;
        } else {
          continue;
        }

        o.x += nx * m;
        o.z += nz * m;
        hit = { nx, nz, top: e.top };
      }
    }
  }

  return hit;
}

export function visible(x, y, z, X, Y, Z) {
  // fracción del rayo libre de edificios (cámara)
  let best = 1;
  const dx = X - x;
  const dz = Z - z;
  const seen = new Set();
  for (let s = 0; s <= 1; s += 0.2) {
    for (const e of EM.get(Math.floor((x + dx * s) / EG) + Math.floor((z + dz * s) / EG) * 10000) || []) {
      if (seen.has(e)) {
        continue;
      }

      seen.add(e);
      const den = dx * e.dz - dz * e.dx;
      if (Math.abs(den) < 1e-6) {
        continue;
      }

      const t = ((e.ax - x) * e.dz - (e.az - z) * e.dx) / den;
      const u = ((e.ax - x) * dz - (e.az - z) * dx) / den;
      if (t > 0 && t < best && u >= 0 && u <= 1 && y + (Y - y) * t < e.top) {
        best = t;
      }
    }
  }

  return best;
}
