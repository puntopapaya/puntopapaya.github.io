// Patrullas, motos, barreras y clavos.
import { contexto } from '../audio/efectos.js';
import { THREE } from '../nucleo/motor3d.js';
import { Pieza } from '../nucleo/pieza.js';
import { PI } from '../nucleo/utilidades.js';
import { color, modelo } from '../vehiculos/catalogo.js';
import { crearAuto, posar } from '../vehiculos/escena.js';
import { mision } from './estado.js';
import { guardar } from './mision.js';

const BALIZA_Z = -0.41;

export function balizaTecho() {
  const a = new THREE.Group();
  const r = new THREE.Mesh(
    new THREE.BoxGeometry(0.5, 0.12, 0.24),
    new THREE.MeshBasicMaterial({ color: '#ff2a2a' }),
  );
  const b = new THREE.Mesh(
    new THREE.BoxGeometry(0.5, 0.12, 0.24),
    new THREE.MeshBasicMaterial({ color: '#1fd15a' }),
  );
  r.position.x = -0.3;
  b.position.x = 0.3;
  a.add(r, b);
  a.r = r;
  a.b = b;
  return a;
}

/** Leyendas de la radiopatrulla: puerta, 133 y patente, en una sola lámina. */
let leyendas;

function lamina() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  c.fijo = 1;
  const g = c.getContext('2d');
  const escribir = (texto, x, y, tamano, tono, ancho) => {
    g.font = `800 ${tamano}px Montserrat,Arial`;
    g.fillStyle = tono;
    g.fillText(texto, x, y, ancho);
  };

  g.textAlign = 'center';
  g.textBaseline = 'middle';
  escribir('RP', 78, 62, 92, '#16181a');
  escribir('3493', 400, 62, 92, '#16181a', 200);
  escribir('30ª COM. RADIOPATRULLAS', 256, 142, 38, '#16181a', 490);
  // escudo con dos carabinas cruzadas
  g.fillStyle = '#17613b';
  g.beginPath();
  g.moveTo(176, 14);
  g.lineTo(264, 14);
  g.quadraticCurveTo(268, 84, 220, 114);
  g.quadraticCurveTo(172, 84, 176, 14);
  g.fill();
  g.strokeStyle = '#d9b64a';
  g.lineWidth = 7;
  g.stroke();
  g.strokeStyle = '#fff';
  g.beginPath();
  g.moveTo(192, 30);
  g.lineTo(246, 84);
  g.moveTo(248, 30);
  g.lineTo(194, 84);
  g.stroke();
  g.fillStyle = '#fff';
  g.beginPath();
  g.arc(44, 212, 42, 0, 7);
  g.fill();
  escribir('133', 44, 214, 38, '#17613b', 72);
  g.fillStyle = '#ecebe4';
  g.fillRect(256, 172, 256, 80);
  escribir('RP 3493', 384, 214, 54, '#16181a', 236);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return new THREE.MeshLambertMaterial({ map: t, alphaTest: 0.4 });
}

function crearLeyendas({ l, w }) {
  const P = [];
  const N = [];
  const U = [];
  const cuadro = (x, y, z, giro, an, al, [u0, v0, u1, v1]) => {
    const c = Math.cos(giro);
    const s = Math.sin(giro);
    for (const [a, b] of [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 0],
      [1, 1],
      [0, 1],
    ]) {
      const d = (a - 0.5) * an;
      P.push(x + d * c, y + (b - 0.5) * al, z - d * s);
      N.push(s, 0, c);
      U.push((u0 + (u1 - u0) * a) / 512, 1 - (v1 + (v0 - v1) * b) / 256);
    }
  };

  for (const k of [-1, 1]) {
    cuadro(k * (w / 2 + 0.006), 0.68, 0.12, (k * PI) / 2, 0.8, 0.26, [0, 0, 512, 166]);
    cuadro(k * (w / 2 + 0.006), 0.72, -0.8, (k * PI) / 2, 0.24, 0.24, [0, 168, 88, 256]);
  }

  cuadro(0, 0.425, l / 2 + 0.02, 0, 0.38, 0.12, [256, 172, 512, 252]);
  cuadro(0, 0.53, -l / 2 - 0.02, PI, 0.38, 0.12, [256, 172, 512, 252]);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
  return { g, m: lamina() };
}

/** Radiopatrulla Charger, verde y blanca, con su baliza. */
export function patrulla() {
  const i = modelo('patrulla');
  const c = crearAuto(i, color(i, 0));
  leyendas ||= crearLeyendas(c);
  c.cuerpo.add(new THREE.Mesh(leyendas.g, leyendas.m));
  c.luz = balizaTecho();
  c.luz.position.set(0, c.h + 0.075, BALIZA_Z);
  c.luz.scale.set(1.1, 0.56, 0.9);
  c.cuerpo.add(c.luz);
  c.paco = 1;
  return c;
}

export function modeloMoto() {
  const p = new Pieza();
  const V = '#17613b';
  const N = '#1b1e20';

  const rueda = z => {
    p.add(new THREE.TorusGeometry(0.27, 0.065, 8, 20).rotateY(PI / 2), N, 0, 0.33, z);
    p.add(new THREE.CylinderGeometry(0.07, 0.07, 0.1, 10).rotateZ(PI / 2), '#9aa0a3', 0, 0.33, z);
  };

  rueda(0.72);
  rueda(-0.72);
  p.caja(0.24, 0.3, 0.6, 0, 0.32, 0, '#565c60');
  p.add(new THREE.SphereGeometry(0.24, 12, 8).scale(0.8, 0.75, 1.3), V, 0, 0.82, 0.2);
  p.caja(0.28, 0.1, 0.62, 0, 0.76, -0.4, N);
  p.caja(0.05, 0.62, 0.06, 0, 0.42, 0.68, '#8f979b');
  p.caja(0.72, 0.04, 0.05, 0, 1.04, 0.5, N);
  p.caja(0.34, 0.34, 0.06, 0, 0.98, 0.62, '#e9ece8');
  p.caja(0.42, 0.26, 0.34, 0, 0.82, -0.82, '#e9ece8');
  return p;
}

// barreras: patrulla cruzada en una pista, conos y clavos en la otra
export const clavos = [];

export function ponerBarreras() {
  const L = mision.barreras.filter(b => b.s > mision.s - 60).slice(0, 2);
  mision.fijos = [];
  mision.cruzada.forEach((c, i) => {
    const b = L[i];
    if (!b) {
      return guardar(c);
    }

    if (c.b !== b) {
      c.b = b;
      c.x = b.x;
      c.z = b.z;
      c.a = b.a + PI / 2 + 0.35 * b.k;
      c.v = 0;
      posar(c, 0);
    }

    c.o.visible = true;
    mision.fijos.push(c);
  });
}

export let sir;
export let sg;

export function sirena() {
  if (!contexto || sir) {
    return;
  }

  sir = contexto.createOscillator();
  sg = contexto.createGain();
  const f = contexto.createBiquadFilter();
  f.type = 'lowpass';
  f.frequency.value = 1500;
  sir.type = 'triangle';
  sg.gain.value = 0;
  sir.connect(f).connect(sg).connect(contexto.destination);
  sir.start();
}
