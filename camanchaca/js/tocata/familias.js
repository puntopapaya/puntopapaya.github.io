// Familias y mascotas que pasean por la plaza.
import { altura } from '../ciudad/relieve.js';
import { THREE } from '../nucleo/motor3d.js';
import { Pieza } from '../nucleo/pieza.js';
import { mezclar, PI } from '../nucleo/utilidades.js';
import { ESC, mat } from './lugar.js';

const VUELTA = [
  [-19.4, 38], [-19.4, 27], [-18.6, 20], [-14.5, 16], [-8, 9.5], [-3, 4.5], [7, 4.6], [17, 4.5], [22, 9.5],
  [27, 15.5], [28.6, 21], [28.6, 30], [28, 38], [20, 38.7], [7, 38.7], [-8, 38.7],
];

const curva = new THREE.CatmullRomCurve3(
  VUELTA.map(([x, z]) => new THREE.Vector3(x, 0, z)),
  true,
  'centripetal',
);

const PASOS = curva.getSpacedPoints(480);
const LARGO = curva.getLength();

function punto(s) {
  const u = ((((s / LARGO) % 1) + 1) % 1) * 480;
  const i = Math.floor(u);
  const f = u - i;
  const a = PASOS[i];
  const b = PASOS[(i + 1) % 480];
  const dx = b.x - a.x;
  const dz = b.z - a.z;
  const l = Math.hypot(dx, dz) || 1;
  return { x: a.x + dx * f, z: a.z + dz * f, tx: dx / l, tz: dz / l };
}

function crearPerro(escena, c, c2, e, lana) {
  // e: tamaño; lana: peludo
  const g = new THREE.Group();
  const p = new Pieza();
  const G = lana ? 1.25 : 1;
  p.add(new THREE.SphereGeometry(0.13, 12, 9).scale(G, G, 2), c, 0, 0.4, 0);
  p.add(new THREE.SphereGeometry(0.135 * G, 12, 9), c2, 0, 0.43, 0.15);
  p.add(new THREE.SphereGeometry(0.105 * G, 12, 9), c, 0, 0.62, 0.3);
  p.add(new THREE.SphereGeometry(0.055, 10, 8).scale(1, 0.85, 1.5), c2, 0, 0.59, 0.41);
  p.add(new THREE.SphereGeometry(0.022, 8, 6), '#17181a', 0, 0.605, 0.49);
  for (const s of [-1, 1]) {
    p.add(
      new THREE.SphereGeometry(0.05, 8, 6).scale(0.45, 1.35, 0.8),
      lana ? c : '#4a3223',
      s * 0.1,
      0.63,
      0.27,
    );
    p.add(new THREE.SphereGeometry(0.015, 6, 5), '#17181a', s * 0.045, 0.655, 0.39);
  }

  p.add(new THREE.TorusGeometry(0.095 * G, 0.016, 6, 14).rotateX(1.1), '#c8352b', 0, 0.52, 0.22);
  const m = new THREE.Mesh(p.geo(), mat);
  m.castShadow = true;
  g.add(m);
  const q = new Pieza();
  q.cil(0.032 * G, 0.026 * G, 0.34, 0, -0.34, 0, c, 8);
  q.add(new THREE.SphereGeometry(0.036, 8, 6).scale(1, 0.6, 1.4), c2, 0, -0.33, 0.015);
  const geo = q.geo();

  const patas = [
    [-0.07, 0.17],
    [0.07, 0.17],
    [-0.07, -0.17],
    [0.07, -0.17],
  ].map(([x, z]) => {
    const k = new THREE.Mesh(geo, mat);
    k.position.set(x, 0.35, z);
    g.add(k);
    return k;
  });

  const w = new Pieza();
  w.add(new THREE.ConeGeometry(0.03 * G, 0.26, 8).translate(0, 0.13, 0), c, 0, 0, 0);
  const cola = new THREE.Mesh(w.geo(), mat);
  cola.position.set(0, 0.47, -0.24);
  cola.rotation.x = -0.7;
  g.add(cola);
  g.scale.setScalar(e);
  escena.add(g);
  return { g, patas, cola, e, f: 0 };
}

const PERROS = [
  ['#c98f4e', '#f1e3c8', 1.05, 0], ['#f3efe6', '#ffffff', .68, 1], ['#2b2523', '#b9793f', .95, 0],
  ['#8a5a3a', '#e8d3b0', .62, 0],
];

export function crearFamilias(escena, crearPersona, animar, n) {
  const L = [];
  const hilo = new THREE.LineBasicMaterial({ color: '#7a2620' });
  for (let i = 0; i < n; i++) {
    const adultos = i % 4 === 2 ? 1 : 2;
    const ninos = i % 4 === 1 ? 2 : 1;
    const m = []; // el número que termina en 5 (de a ocho) es niño
    for (let k = 0; k < adultos; k++) {
      m.push({ p: crearPersona(404 + i * 24 + k * 3), a: 0, l: k * 0.85 - (adultos - 1) * 0.42 });
    }

    for (let k = 0; k < ninos; k++) {
      m.push({
        p: crearPersona(405 + i * 24 + k * 8),
        a: k ? 0.75 : -0.1,
        l: k ? 0.1 : adultos > 1 ? 1.2 : 0.7,
        nino: 1,
      });
    }

    const pe = crearPerro(escena, ...PERROS[i % 4]);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3));
    const c = new THREE.Line(g, hilo);
    c.frustumCulled = false;
    escena.add(c);
    for (const q of m) {
      q.ex = q.ez = 0;
      q.p.fase = i + q.l;
    }

    L.push({
      m,
      pe,
      c,
      s: (LARGO * i) / n,
      d: i % 2 ? -1 : 1,
      v: 0.95 + (i % 3) * 0.1,
      r: 0,
      alto: 0,
      sig: 6 + i * 5,
      gx: 0,
      gz: 0,
    });
  }

  const mover = (dt, t, J) => {
    for (const f of L) {
      if (f.alto > 0) {
        f.alto -= dt;
      } else if ((f.sig -= dt) < 0) {
        f.sig = 18 + ((f.s * 7) % 20);
        f.alto = 4 + (f.s % 4);
      }

      let cerca = 0;
      if (J) {
        for (const q of f.m) {
          if (Math.hypot(q.p.x - J.x, q.p.z - J.z) < 1.5) {
            cerca = 1;
          }
        }
      }

      f.r = mezclar(f.r, f.alto > 0 || cerca ? 0 : f.v, 1 - Math.exp(-3 * dt));
      f.s += f.d * f.r * dt;
      const mira = f.alto > 0;

      const pon = (a, l) => {
        const c = punto(f.s + f.d * a);
        const k = f.d * 1.35 + 0;
        return [c.x - c.tz * (k + l * f.d), c.z + c.tx * (k + l * f.d), Math.atan2(c.tx * f.d, c.tz * f.d)];
      };

      for (const q of f.m) {
        const p = q.p;
        const [x, z, a] = pon(q.a, q.l);
        if (J) {
          const dx = x + q.ex - J.x;
          const dz = z + q.ez - J.z;
          const h = Math.hypot(dx, dz);
          if (h < 0.7 && h > 0.01) {
            q.ex += (dx / h) * (0.7 - h);
            q.ez += (dz / h) * (0.7 - h);
          }
        }

        const b = Math.exp(-1.2 * dt);
        q.ex *= b;
        q.ez *= b;
        p.x = x + q.ex;
        p.z = z + q.ez;
        p.y = altura(p.x, p.z);
        p.vv = f.r;
        const w = mira ? Math.atan2(ESC.x - p.x, ESC.z - p.z) : a;
        const e = Math.atan2(Math.sin(w - (p.a ?? w)), Math.cos(w - (p.a ?? w)));
        p.a = (p.a ?? w) + e * (1 - Math.exp(-5 * dt));
        animar(p, dt);
        if (q.nino && f.r > 0.4) {
          p.g.position.y += Math.abs(Math.sin(t * 5 + f.s)) * 0.07;
        } else if (q.nino && mira) {
          p.g.position.y += Math.max(0, Math.sin(t * 7)) * 0.09;
        }
      }

      const e = f.pe;
      const [x, z, a] = pon(1.15, f.m[0].l - 0.55);
      const g = e.g;
      g.position.set(x, altura(x, z), z);
      g.rotation.y = a + Math.sin(t * 0.8 + f.v * 9) * 0.12;
      e.f += (f.r * dt * 9) / e.e;
      e.patas.forEach((k, i) => {
        k.rotation.x = Math.sin(e.f + (i === 0 || i === 3 ? 0 : PI)) * 0.6 * Math.min(1, f.r);
      });
      e.cola.rotation.z = Math.sin(t * 11 + f.v * 7) * 0.5;
      const p = f.m[0].p;
      const P = f.c.geometry.attributes.position;
      const S = Math.sin(p.a);
      const C = Math.cos(p.a);
      const hx = p.x - C * 0.24 + S * 0.1;
      const hz = p.z + S * 0.24 + C * 0.1;
      const hy = p.y + 0.74;
      const ry = g.rotation.y;
      const kx = x + Math.sin(ry) * 0.2 * e.e;
      const kz = z + Math.cos(ry) * 0.2 * e.e;
      const ky = g.position.y + 0.56 * e.e;
      P.setXYZ(0, hx, hy, hz);
      P.setXYZ(1, (hx + kx) / 2, (hy + ky) / 2 - 0.1, (hz + kz) / 2);
      P.setXYZ(2, kx, ky, kz);
      P.needsUpdate = true;
    }
  };

  return { L, mover, punto: s => punto(s) };
}
