// Patrullas, motos, barreras y clavos.
import { contexto } from '../audio/efectos.js';
import { THREE } from '../nucleo/motor3d.js';
import { Pieza } from '../nucleo/pieza.js';
import { PI } from '../nucleo/utilidades.js';
import { crearAuto, posar } from '../vehiculos/escena.js';
import { mision } from './estado.js';
import { guardar, mat } from './mision.js';

export function balizaTecho() {
  const a = new THREE.Group();
  const r = new THREE.Mesh(
    new THREE.BoxGeometry(0.5, 0.12, 0.24),
    new THREE.MeshBasicMaterial({ color: '#ff2a2a' }),
  );
  const b = new THREE.Mesh(
    new THREE.BoxGeometry(0.5, 0.12, 0.24),
    new THREE.MeshBasicMaterial({ color: '#2a6bff' }),
  );
  r.position.x = -0.3;
  b.position.x = 0.3;
  a.add(r, b);
  a.r = r;
  a.b = b;
  return a;
}

let mPac;

function rotulo() {
  if (mPac) {
    return mPac;
  }

  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 64;
  c.fijo = 1;
  const g = c.getContext('2d');
  g.fillStyle = '#17613b';
  g.fillRect(0, 0, 256, 64);
  g.fillStyle = '#fff';
  g.font = '800 46px Montserrat,Arial';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('PACOS', 128, 35);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return (mPac = new THREE.MeshLambertMaterial({ map: t }));
}

function pintarPatrulla(c) {
  const p = new Pieza();
  const V = '#17613b';
  const w = c.w / 2;
  for (const s of [-1, 1]) {
    p.caja(0.02, 0.2, c.l * 0.72, s * (w + 0.012), 0.56, -0.1, V);
  }

  p.caja(1.2, 0.05, 0.28, 0, c.h - 0.01, 0.05, '#1d2124');
  const m = new THREE.Mesh(p.geo(), mat);
  c.cuerpo.add(m);
  for (const s of [-1, 1]) {
    const q = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 0.3), rotulo());
    q.rotation.y = (s * PI) / 2;
    q.position.set(s * (w + 0.035), 0.72, -0.05);
    c.cuerpo.add(q);
  }

  c.luz = balizaTecho();
  c.luz.position.set(0, c.h + 0.1, 0.05);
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

export const patrulla = () => pintarPatrulla(crearAuto(mision.modeloPatrulla, '#eef0ec'));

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
