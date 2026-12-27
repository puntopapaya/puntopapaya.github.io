// Casona de madera con corredor, mirador y baranda.
import { THREE } from '../../nucleo/motor3d.js';
import { PI } from '../../nucleo/utilidades.js';
import { A, B, baranda, FON, puerta, ventana } from './base.js';
import { marco } from './marco.js';

// fila de vanos: v ventana, a en arco, V ancha, P puerta, A puerta en arco, S cortina metálica, G vitrina, . vacío
function vanos(q, fila, W, y, z, o) {
  const n = fila.length;
  const u = W / n;
  for (let i = 0; i < n; i++) {
    const x = -W / 2 + (i + 0.5) * u;
    const t = fila[i];
    const m = o.m;
    const w = Math.min(1.15, u * 0.5);
    const h = o.h;
    if (t === 'v') {
      ventana(q, x, y + o.a, z, w, h - o.a, m, o);
    } else if (t === 'a') {
      ventana(q, x, y + o.a, z, w, h - o.a, m, { ...o, arco: 1 });
    } else if (t === 'V') {
      ventana(q, x, y + o.a, z, Math.min(2.2, u * 0.72), h - o.a, m, o);
    } else if (t === 'P') {
      puerta(q, x, y, z, Math.min(1.5, u * 0.62), h + 0.15, m, o.k);
    } else if (t === 'A') {
      puerta(q, x, y, z, Math.min(1.7, u * 0.62), h + 0.35, m, o.k, { arco: 1 });
    } else if (t === 'S') {
      q.caja(u * 0.8, h, 0.1, x, y, z + 0.02, o.k);
      for (let j = 1; j < 9; j++) {
        q.caja(u * 0.8, 0.03, 0.04, x, y + (j * h) / 9, z + 0.08, m);
      }
    } else if (t === 'G') {
      q.caja(u * 0.86, h, 0.1, x, y, z + 0.02, m);
      q.caja(u * 0.78, h - 0.3, 0.1, x, y + 0.15, z + 0.05, '#3a4d55');
    }

    if (o.balcon && 'vaV'.includes(t)) {
      const L = Math.min(u * 0.92, w + 0.9);
      q.caja(L, 0.14, 0.62, x, y - 0.02, z + 0.3, m);
      baranda(q, L, x, y + 0.1, z + 0.56, o.balcon, 0.85);
      for (const s of [-1, 1]) {
        q.caja(0.06, 0.85, 0.55, x + (s * L) / 2, y + 0.1, z + 0.3, o.balcon);
      }
    }
  }
}

/** Vanos, cornisa entre pisos y segundo piso. */
function frentePisos(o, t, g, por, h1, n, q, w, L, poste, D, h2, alt2, ga, H, va) {
  if (por) {
    q.caja(L, 0.3, 0.06, 0, h1 - 0.5, -0.08, t);
    for (let i = 0; i <= n; i++) {
      poste(-L / 2 + 0.2 + (i * (L - 0.4)) / n, 0.3, -0.22, h1 - 0.4, 0.14);
    }

    const pi = [...o.b].map((c, i) => ('PA'.includes(c) ? (i + 0.5) / o.b.length : -1)).filter(x => x >= 0);
    if (o.bajo === 'por') {
      for (let i = 0; i < n; i++) {
        if (!pi.some(x => x * n >= i && x * n < i + 1)) {
          baranda(q, (L - 0.4) / n - 0.3, -L / 2 + 0.2 + ((i + 0.5) * (L - 0.4)) / n, 0.35, -0.22, o.gb || g);
        }
      }
    }

    for (const s of [-1, 1]) {
      w.caja(0.12, h1 - 0.3, A, s * (L / 2 - 0.06), 0.3, -A / 2, o.c);
    }
  }

  // cornisa entre pisos
  if (o.alto) {
    q.caja(L + (o.lado ? 0.1 : 0), 0.32, D + 0.3, 0, h1 - 0.1, -D / 2 + 0.12, o.f1 || t);
    q.caja(L, 0.14, 0.5, 0, h1 + 0.1, 0.12, o.f1 || t);
  }

  if (alt2) {
    w.caja(L, h2 - 0.2, D + ga, 0, h1 + 0.2, (ga - D) / 2, o.d || o.c);
    vanos(q, o.s, L - 0.4, h1 + 0.25, ga, va);
    if (o.alto === 'gal') {
      for (let i = 0; i <= n; i++) {
        poste(-L / 2 + 0.15 + (i * (L - 0.3)) / n, h1 + 0.2, -0.16, h2 - 0.3, 0.09);
      }

      baranda(q, L - 0.3, 0, h1 + 0.25, -0.16, g);
      q.caja(L, 0.32, 0.14, 0, H - 0.42, -0.1, t);
      if (o.enc) {
        for (let i = 0; i < L / 0.5; i++) {
          q.caja(0.24, 0.24, 0.08, -L / 2 + 0.25 + i * 0.5, H - 0.62, -0.1, t, 0);
        }
      }

      for (const s of [-1, 1]) {
        w.caja(0.12, h2 - 0.3, A, s * (L / 2 - 0.06), h1 + 0.2, -A / 2, o.d || o.c);
      }
    }
  }
}

function frontonCasa(o, t, q, H) {
  if (o.ped) {
    const [x, a, h] = o.ped;

    const s = new THREE.Shape(
      [
        [-a / 2, 0],
        [a / 2, 0],
        [0, h],
      ].map(e => new THREE.Vector2(...e)),
    );

    const G = e => new THREE.ExtrudeGeometry(s, { depth: e, bevelEnabled: false });
    q.add(G(0.5), t, x, H + 0.1, -0.3);

    const s2 = new THREE.Shape(
      [
        [-a / 2 + 0.6, 0],
        [a / 2 - 0.6, 0],
        [0, h - 0.38],
      ].map(e => new THREE.Vector2(...e)),
    );

    q.add(
      new THREE.ExtrudeGeometry(s2, { depth: 0.3, bevelEnabled: false }),
      o.cp || o.d || o.c,
      x,
      H + 0.24,
      -0.04,
    );
  }
}

function miradorCasa(p, o, t, q, L, H) {
  if (o.mir) {
    const x = (o.mir * L) / 2;
    const z = -5;
    const y = H + 0.2;
    for (const a of [-1, 1]) {
      for (const b of [-1, 1]) {
        q.caja(0.14, 3.2, 0.14, x + a * 1.2, y, z + b * 1.2, t);
      }
    }

    q.caja(2.9, 0.2, 2.9, x, y + 2, z, t);
    for (const r of [0, PI / 2, PI, -PI / 2]) {
      baranda(marco(p, x + Math.sin(r) * 1.35, z + Math.cos(r) * 1.35, r), 2.7, 0, y + 2.2, 0, t, 0.8);
    }

    q.add(new THREE.ConeGeometry(2.3, 0.9, 4).rotateY(PI / 4), '#6f6a60', x, y + 4.7, z);
    for (const a of [-1, 1]) {
      for (const b of [-1, 1]) {
        q.caja(0.12, 2, 0.12, x + a * 1.2, y + 2.2, z + b * 1.2, t);
      }
    }
  }
}

function pabellonCasa(o, q, L) {
  if (o.pab) {
    const c = '#d9d3c4';
    const L2 = L * 0.9;
    for (let i = 0; i <= 3; i++) {
      q.caja(0.07, 2.7, 0.07, -L2 / 2 + (i * L2) / 3, 0, 3.2, '#6a5a4a');
    }

    const s = new THREE.Shape(
      [
        [0, 0],
        [3.4, -0.8],
        [3.4, -0.7],
        [0, 0.12],
      ].map(e => new THREE.Vector2(...e)),
    );

    q.add(
      new THREE.ExtrudeGeometry(s, { depth: L2, bevelEnabled: false })
        .translate(0, 0, -L2 / 2)
        .rotateY(-PI / 2),
      o.pab === 1 ? c : o.pab,
      0,
      3.5,
      0,
    );
    for (let i = 0; i < 3; i++) {
      const x = -L2 / 3 + (i * L2) / 3;
      q.caja(0.8, 0.06, 0.8, x, 0.74, 1.9, '#7a5536');
      q.caja(0.08, 0.74, 0.08, x, 0, 1.9, '#444');
      for (const s of [-1, 1]) {
        q.caja(0.42, 0.06, 0.42, x + s * 0.75, 0.45, 1.9, '#8a6440');
        q.caja(0.06, 0.5, 0.42, x + s * 0.95, 0.45, 1.9, '#8a6440');
      }
    }
  }
}

function costadosCasa(p, o, t, g, por, h1, h2, alt2, ga, L, D, vb, va) {
  for (const S of o.lado || '') {
    const s = S === 'i' ? -1 : 1;
    const X = (s * L) / 2;
    const Q = marco(p, X, -D / 2, (s * PI) / 2);
    const nn = Math.round(D / 2.9);
    vanos(Q, 'v'.repeat(nn), D - (por ? 3 : 1), 0.3, 0.0, vb);
    if (alt2) {
      vanos(Q, 'v'.repeat(nn), D - (ga ? 3 : 1), h1 + 0.25, 0, { ...va, balcon: 0, a: 0.7 });
    }

    if (o.f1) {
      Q.caja(D, 0.32, 0.3, 0, h1 - 0.1, 0.1, o.f1);
    }

    if (o.lg) {
      for (const y of [0.3, h1 + 0.2]) {
        if (y > 1 && !alt2) {
          break;
        }

        const h = y > 1 ? h2 - 0.3 : h1 - 0.4;
        for (let i = 0; i <= 5; i++) {
          Q.caja(0.22, h, 0.22, -D / 2 + (i * D) / 5, y, A - 0.2, g);
        }

        baranda(Q, D, 0, y + 0.05, A - 0.2, g);
        Q.caja(D + 0.2, 0.3, A, 0, y + h - 0.1, A / 2, t);
        Q.caja(D, 0.3, A, 0, y - 0.3, A / 2, t);
      }
    }
  }
}

/* Casa: c color bajo, d color alto, t molduras, m marcos, k puerta, g postes y baranda, b vanos bajos, s vanos altos,
   bajo: 'por' portal con baranda | 'por0' sin baranda | plano; alto: 'gal' galería | 'azo' azotea techada | 'bal' balcones | 'ven' ventanas | nada
   azo2 segunda techumbre sobre el último piso; ped frontón; mir mirador; pre pretil: 'liso' | 'bal'; lado: 'i' | 'd' esquina con fachada lateral; lg galería lateral */
export function casa(m, p, W, o) {
  const t = o.t || B;
  const mm = o.m || t;
  const g = o.g || t;
  const por = (o.bajo || '').startsWith('por');
  const h1 = o.h1 || (o.alto ? 4.5 : 4.9);
  const h2 = o.h2 || 3.9;
  const k = o.k || t;
  const n = o.n || Math.max(2, Math.round(W / 2.9));
  const gb = por ? -A : 0;
  const alt2 = o.alto && o.alto !== 'azo';
  const ga = o.alto === 'gal' ? -A : 0;
  const q = marco(p, 0, 0, 0);
  const w = marco(m, 0, 0, 0);
  const L = W - 0.04;
  const H = h1 + (alt2 ? h2 : 0);
  const D = o.f || FON;
  const vb = { m: mm, k, h: 2.95, a: 0.75, arco: 0, reja: o.reja, dos: o.dos };

  const va = {
    m: mm,
    k,
    h: 2.6,
    a: o.alto === 'gal' || o.alto === 'bal' ? 0.15 : 0.7,
    balcon: o.alto === 'bal' ? g : 0,
    dos: o.dos,
  };

  q.caja(L + 0.02, 0.35, D + 0.1, 0, 0, -D / 2 + 0.05, o.z || '#8f8a80');
  w.caja(L, h1 - 0.2, D + gb, 0, 0.2, (gb - D) / 2, o.c);
  vanos(q, o.b, L - (por ? 0.5 : 0.3), 0.3, gb, vb);
  if (o.zoc) {
    q.caja(L, 0.8, 0.08, 0, 0.3, gb + 0.03, o.zoc);
  }

  const poste = (x, y, z, h, r = 0.11) => {
    q.caja(r * 2.6, 0.3, r * 2.6, x, y, z, g);
    q.caja(r * 2, h, r * 2, x, y, z, g);
    q.caja(r * 3.2, 0.22, r * 3.2, x, y + h - 0.3, z, g);
  };

  frentePisos(o, t, g, por, h1, n, q, w, L, poste, D, h2, alt2, ga, H, va);
  if (o.pil) {
    for (let i = 0; i <= o.pil; i++) {
      const x = -L / 2 + 0.22 + (i * (L - 0.44)) / o.pil;
      q.caja(0.36, H - 0.4, 0.14, x, 0.3, 0.06, t);
      q.caja(0.5, 0.3, 0.22, x, H - 0.5, 0.08, t);
    }
  }

  const techo = (y, D2, z, c = '#8a7f73') => {
    q.caja(L + 0.3, 0.16, D2, 0, y, z, c);
    q.caja(L + 0.34, 0.24, 0.12, 0, y - 0.08, z + D2 / 2, o.tt || t);
  };

  const azotea = y => {
    const f = o.fa || 8.5;
    const h = 3;
    for (const z of [-0.18, -f / 2, -f]) {
      for (let i = 0; i <= n; i++) {
        if (z === -0.18 || i === 0 || i === n) {
          q.caja(0.15, h, 0.15, -L / 2 + 0.15 + (i * (L - 0.3)) / n, y, z, g);
        }
      }
    }

    baranda(q, L - 0.2, 0, y, -0.18, o.ga || g);
    for (const s of [-1, 1]) {
      if (o.lado || o.lat) {
        const Q = marco(p, s * (L / 2 - 0.1), -f / 2, (s * PI) / 2);
        baranda(Q, f, 0, y, 0, o.ga || g);
      }
    }

    techo(y + h, f + 0.9, -f / 2 + 0.1, o.ct || '#7d6c5c');
    if (o.fondo !== 0) {
      w.caja(L * 0.7, h - 0.1, 3, 0, y, -f - 1, o.d || o.c);
    }
  };

  if (o.alto === 'azo') {
    azotea(h1 + 0.2);
  } else if (o.azo2) {
    q.caja(L + 0.2, 0.3, D + 0.3, 0, H - 0.1, -D / 2 + 0.1, t);
    azotea(H + 0.2);
  } else if (o.pre === 'bal') {
    q.caja(L + 0.3, 0.3, D + 0.4, 0, H - 0.1, -D / 2 + 0.18, t);
    baranda(q, L, 0, H + 0.2, 0, t, 0.9);
  } else if (o.pre) {
    q.caja(L + 0.3, 0.3, 0.6, 0, H - 0.3, 0.1, t);
    w.caja(L, 1, 0.3, 0, H - 0.1, -0.15, o.cp || o.d || o.c);
    q.caja(L + 0.16, 0.16, 0.5, 0, H + 0.85, -0.12, t);
    q.caja(L, 0.18, D, 0, H - 0.1, -D / 2, '#8a7f73');
  } else {
    techo(H, D + 0.7, -D / 2 + 0.32, o.ct);
    q.caja(L + 0.1, 0.2, 0.3, 0, H - 0.22, 0.12, t);
  }

  if (o.mans) {
    const s = new THREE.CylinderGeometry(0.56, 0.7, 1.7, 4, 1).rotateY(PI / 4);
    s.scale(L, 1, D * 0.96);
    q.add(s, o.mans, 0, H + 1, -D / 2);
  }

  frontonCasa(o, t, q, H);
  miradorCasa(p, o, t, q, L, H);
  pabellonCasa(o, q, L);
  if (o.pend) {
    o.pend.forEach(([x, c]) => q.caja(1, 5.2, 0.06, x * L, 2.3, 0.3, c));
  }

  costadosCasa(p, o, t, g, por, h1, h2, alt2, ga, L, D, vb, va);
  if (o.torre) {
    const x = L / 2 - 2.4;
    const z = -2.4;
    const c = o.d;
    p.add(new THREE.CylinderGeometry(2.5, 2.5, H + 0.5, 8).rotateY(PI / 8), c, x, (H + 0.5) / 2 + 0.2, z);
    p.add(new THREE.CylinderGeometry(2.75, 2.75, 0.4, 8).rotateY(PI / 8), t, x, h1 + 0.1, z);
    p.add(new THREE.CylinderGeometry(2.85, 2.85, 0.4, 8).rotateY(PI / 8), t, x, H + 0.6, z);
    p.add(new THREE.CylinderGeometry(0.9, 2.6, 2.1, 8).rotateY(PI / 8), '#5d6450', x, H + 1.8, z);
    p.add(new THREE.CylinderGeometry(0.15, 1.1, 1.3, 8), '#5d6450', x, H + 3.4, z);
    for (const a of [PI / 4, 0, PI / 2]) {
      const Q = marco(p, x + Math.sin(a) * 2.32, z + Math.cos(a) * 2.32, a);
      ventana(Q, 0, 1, 0, 1, 2.4, t);
      ventana(Q, 0, h1 + 1, 0, 1, 2, t);
    }
  }

  return o.alto === 'azo' ? h1 + 3.3 : H + (o.azo2 ? 3.3 : o.mans ? 1.85 : 0.1);
}
