// Letreros de los locales, agrupados en pocas texturas.
import { LIVIANO } from '../nucleo/aparato.js';
import { THREE } from '../nucleo/motor3d.js';
import { pared } from '../nucleo/solidos.js';
import { PI } from '../nucleo/utilidades.js';
import { lista } from './letreros-lista.js';
import { LOGOS } from './logos.js';
import { enRecorrido } from './recorrido.js';
import { altura } from './relieve.js';

const A = 2048;

const F = {
  s: '"Barlow",sans-serif',
  t: 'Georgia,"Times New Roman",serif',
  b: '"Bowlby One",Impact,sans-serif',
  g: '"UnifrakturCook","Old English Text MT",serif',
};

export const cola = []; // {x,y,z,r,w,h,t,s,ic,f,c,k,sin}

// letrero en el mundo: texto t, subtítulo s, símbolo ic, fondo f, tinta c, letra k, alto true = símbolo arriba
export const letrero = o => cola.push(o);

// busca el muro que se tiene al frente desde la calle y cuelga ahí el letrero
export function enMuro(x, z, dx, dz, o) {
  if (!enRecorrido(x, z)) {
    return 0;
  }

  const L = Math.hypot(dx, dz);
  const nx = -dx / L;
  const nz = -dz / L;
  const y = Math.max(0.1, altura(x, z));
  for (const l of [10, 18, 27]) {
    const w = pared(x, z, nx, nz, y + 2.5, l);
    if (w) {
      const s = 0.22 + (o.sep || 0);
      const Y = Math.min(y + (o.y || 3.3), w.top - (o.h || 0.9) - 0.1);
      const lw = Math.sqrt(w.e.l2);
      if (lw < 2.2 && !o.giro) {
        continue;
      }

      const a0 = Math.min(o.w || 3.4, lw - 0.3);
      const k = a0 / (o.w || 3.4);
      const u = Math.max((a0 / 2 + 0.1) / lw, Math.min(1 - (a0 / 2 + 0.1) / lw, w.u));
      return cola.push({
        ...o,
        w: a0,
        h: (o.h || 0.9) * Math.max(k, 0.8),
        x: w.e.ax + w.e.dx * u + w.nx * s,
        z: w.e.az + w.e.dz * u + w.nz * s,
        y: Y,
        r: Math.atan2(w.nx, w.nz),
        caja: s,
      });
    }
  }

  if (!o.giro) {
    for (let i = 1; i < 8; i++) {
      const a = Math.atan2(dz, dx) + ((i % 2 ? 1 : -1) * Math.ceil(i / 2) * PI) / 8;
      if (enMuro(x, z, Math.cos(a), Math.sin(a), { ...o, giro: 1 })) {
        return 1;
      }
    }
  }

  if (!o.giro) {
    console.warn('letrero sin muro', o.t);
  }

  return 0;
}

export const extra = []; // otros módulos agregan funciones que cuelgan sus letreros

export async function ponerLetreros(escena) {
  lista();
  for (const f of extra) {
    f(letrero, enMuro);
  }

  try {
    const l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=UnifrakturCook:wght@700&display=swap';
    document.head.append(l);
    await Promise.race([
      new Promise(r => {
        l.onload = l.onerror = r;
      }),
      new Promise(r => setTimeout(r, 4000)),
    ]);
    await Promise.race([
      Promise.all(
        ['700 40px "UnifrakturCook"', '700 40px "Barlow"', '400 40px "Bowlby One"'].map(f =>
          document.fonts.load(f, 'Colegio Inglés'),
        ),
      ),
      new Promise(r => setTimeout(r, 4000)),
    ]);
  } catch {}

  const hojas = [];
  let X = 0;
  let Y = 0;
  let fila = 0;
  let g;

  const nueva = () => {
    const c = document.createElement('canvas');
    c.width = c.height = LIVIANO ? A / 2 : A;
    c.nitido = 1;
    g = c.getContext('2d');
    if (LIVIANO) {
      g.scale(0.5, 0.5);
    }

    hojas.push({ c, P: [], U: [], N: [] });
    X = Y = fila = 0;
  };

  nueva();
  for (const o of cola.sort((a, b) => b.h - a.h)) {
    const e = Math.min(200, 1000 / o.w);
    const W = Math.round(o.w * e);
    const H = Math.round(o.h * e);
    if (X + W + 4 > A) {
      X = 0;
      Y += fila + 4;
      fila = 0;
    }

    if (Y + H + 4 > A) {
      nueva();
    }

    fila = Math.max(fila, H);
    const h = hojas.at(-1);
    g.save();
    g.translate(X, Y);
    g.beginPath();
    g.rect(0, 0, W, H);
    g.clip();
    g.fillStyle = o.f;
    g.fillRect(0, 0, W, H);
    g.fillStyle = g.strokeStyle = o.c;
    if (!o.alto && o.k !== 'g' && o.t) {
      g.lineWidth = Math.max(2, H * 0.03);
      g.strokeRect(H * 0.05, H * 0.05, W - H * 0.1, H - H * 0.1);
    }

    const ico = (x, y, l) => {
      g.save();
      g.translate(x, y);
      g.scale(l / 100, l / 100);
      g.fillStyle = g.strokeStyle = o.c;
      LOGOS[o.ic](g);
      g.restore();
    };

    const tx = (t, x, y, w, px, k) => {
      g.font = `${k === 'b' ? 400 : 700} ${px}px ${F[k || 's']}`;
      const m = g.measureText(t).width;
      if (m > w) {
        g.font = g.font.replace(/[\d.]+px/, (px * w) / m + 'px');
      }

      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(t, x, y);
    };

    if (o.alto) {
      const l = Math.min(W * 0.72, H * 0.56);
      ico((W - l) / 2, H * 0.05, l);

      tx(o.t, W / 2, H * 0.7, W * 0.88, H * 0.15, o.k);
      if (o.s) {
        tx(o.s, W / 2, H * 0.84, W * 0.5, H * 0.06, o.k);
      }
    } else if (!o.t) {
      ico((W - H * 0.86) / 2, H * 0.07, H * 0.86);
    } else {
      const i = o.ic ? H * 0.84 : H * 0.1;
      if (o.ic) {
        ico(H * 0.16, H * 0.16, H * 0.68);
      }

      const c = i + (W - i - H * 0.12) / 2;
      const w = W - i - H * 0.16;
      if (o.s) {
        tx(o.t, c, H * 0.39, w, H * 0.56, o.k);
        tx(o.s, c, H * 0.79, w, H * 0.25, 's');
      } else {
        tx(o.t, c, H * 0.53, w, H * (o.k === 'g' ? 0.86 : 0.66), o.k);
      }
    }

    g.restore();
    const s = Math.sin(o.r);
    const c = Math.cos(o.r);
    const a = o.w / 2;
    const p = (u, v) => [o.x + c * u, o.y + v, o.z - s * u];
    const u0 = X / A;
    const u1 = (X + W) / A;
    const v0 = 1 - (Y + H) / A;
    const v1 = 1 - Y / A;
    h.P.push(...p(-a, 0), ...p(a, 0), ...p(a, o.h), ...p(-a, 0), ...p(a, o.h), ...p(-a, o.h));
    h.U.push(u0, v0, u1, v0, u1, v1, u0, v0, u1, v1, u0, v1);
    for (let i = 0; i < 6; i++) {
      h.N.push(s, 0, c);
    }

    X += W + 4;
  }

  // cajón: costados, tapa y base hasta el muro, con un canto claro alrededor
  {
    const P = [];
    const N = [];
    const C = [];
    const c1 = new THREE.Color();

    const q4 = (a, b, c, d, n, k) => {
      for (const v of [a, b, c, a, c, d]) {
        P.push(...v);
        N.push(...n);
        C.push(k.r, k.g, k.b);
      }
    };

    cola.forEach((o, j) => {
      if (
        o.alto ||
        cola.some(
          (b, i) =>
            i !== j && Math.abs(b.x - o.x) < 0.5 && Math.abs(b.z - o.z) < 0.5 && Math.abs(b.y - o.y) < 0.5,
        )
      ) {
        return;
      }

      const D = o.caja || 0.24;
      const s = Math.sin(o.r);
      const k = Math.cos(o.r);
      const m = 0.07;
      const a = o.w / 2 + m;
      const y0 = o.y - m;
      const y1 = o.y + o.h + m;
      const p = (u, y, z) => [o.x + k * u + s * z, y, o.z - s * u + k * z];
      const L = c1.set(o.f).getHSL({}).l;
      const col = new THREE.Color(o.f).multiplyScalar(0.55);
      const mar = new THREE.Color(L > 0.6 ? '#4a4038' : '#e9e2d2');
      const F = [s, 0, k];
      const S1 = [k, 0, -s];
      const S0 = [-k, 0, s];
      q4(p(-a, y0, -0.05), p(a, y0, -0.05), p(a, y1, -0.05), p(-a, y1, -0.05), F, mar);
      q4(p(a, y0, -0.05), p(a, y0, -D), p(a, y1, -D), p(a, y1, -0.05), S1, col);
      q4(p(-a, y0, -D), p(-a, y0, -0.05), p(-a, y1, -0.05), p(-a, y1, -D), S0, col);
      q4(p(-a, y1, -0.05), p(a, y1, -0.05), p(a, y1, -D), p(-a, y1, -D), [0, 1, 0], col);
      q4(p(-a, y0, -D), p(a, y0, -D), p(a, y0, -0.05), p(-a, y0, -0.05), [0, -1, 0], col);
    });
    const b = new THREE.BufferGeometry();
    for (const [n, v] of [
      ['position', P],
      ['normal', N],
      ['color', C],
    ]) {
      b.setAttribute(n, new THREE.Float32BufferAttribute(v, 3));
    }

    const m = new THREE.Mesh(b, new THREE.MeshLambertMaterial({ vertexColors: true }));
    m.name = 'letreros';
    m.castShadow = true;
    escena.add(m);
  }

  for (const h of hojas) {
    const b = new THREE.BufferGeometry();
    for (const [k, v, n] of [
      ['position', h.P, 3],
      ['uv', h.U, 2],
      ['normal', h.N, 3],
    ]) {
      b.setAttribute(k, new THREE.Float32BufferAttribute(v, n));
    }

    const t = new THREE.CanvasTexture(h.c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;

    const m = new THREE.Mesh(
      b,
      new THREE.MeshLambertMaterial({
        map: t,
        emissiveMap: t,
        emissive: '#ffffff',
        emissiveIntensity: 0.22,
        side: THREE.FrontSide,
      }),
    );

    m.name = 'letreros';
    m.receiveShadow = true;
    escena.add(m);
  }
}
