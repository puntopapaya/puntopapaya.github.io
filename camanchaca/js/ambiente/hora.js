// Los tres modos: día despejado, sunset y noche.
import { noche } from '../ciudad/fachadas.js';
import { portada } from '../interfaz/seleccion.js';
import { luzAmbiente, cielo, renderizador, escena, sol } from '../nucleo/escena.js';
import { jugador, partida } from '../nucleo/estado.js';
import { THREE } from '../nucleo/motor3d.js';
import { PI } from '../nucleo/utilidades.js';
import { luces } from '../vehiculos/escena.js';

// los tres modos: el jugador elige uno y se mantiene toda la partida. [altura solar, azimut, alto, horizonte, sol, fuerza, ambiente, cielo, suelo, noche, exposición, niebla cerca, lejos, luz del mar]
const MODOS = {
  dia: [52, 0.55, '#1f6fc0', '#b9dcee', '#fff3dc', 3.2, 2.5, '#cfe6f5', '#c9ab86', 0, 0.94, 700, 11000, 1],
  sunset: [
    7,
    1.6,
    '#36457a',
    '#ff5410',
    '#ff9340',
    3.7,
    1.55,
    '#c9a6b8',
    '#a8745c',
    0.42,
    1.02,
    500,
    9000,
    0.5,
  ],
  noche: [34, 1.12, '#050a18', '#1b2438', '#b4c4e2', 1.2, 1.7, '#7d8bab', '#5d5144', 1, 1.12, 500, 9000, 0.3],
};

try {
  const m = localStorage.getItem('camanchaca-modo');
  if (MODOS[m]) {
    partida.modo = m;
  }
} catch {}

export const hc = new THREE.Vector3();
const cA = new THREE.Color();

export function ponerHora() {
  const [e, z, a, b, s, f, m, am, su, no, ex, c, l, lm] = MODOS[partida.modo];
  const E = (e * PI) / 180;
  const u = cielo.material.uniforms;
  hc.set(-Math.sin(z) * Math.cos(E), Math.sin(E), -Math.cos(z) * Math.cos(E));
  u.a.value.set(a);
  u.b.value.set(b);
  u.s.value.copy(hc);
  u.sc.value.set(s);
  u.n.value = no === 1 ? 1 : 0;
  u.me.value.set('#ee7f3c');
  u.km.value = partida.modo === 'sunset' ? 1 : 0;
  sol.color.set(s);
  sol.intensity = f;
  luzAmbiente.intensity = m;
  luzAmbiente.color.set(am);
  luzAmbiente.groundColor.set(su);
  escena.fog.color.set(b);
  escena.fog.near = c;
  escena.fog.far = l;
  noche.value = no === 1 ? 0.85 : no;
  renderizador.toneMappingExposure = ex;
  if (partida.mar) {
    partida.mar.uniforms.sol.value.copy(hc);
    partida.mar.uniforms.cielo.value.set(partida.modo === 'sunset' ? '#7d4f4a' : b).lerp(cA.set(a), 0.35);
    partida.mar.uniforms.luz.value = lm;
    partida.mar.uniforms.oro.value
      .set(partida.modo === 'noche' ? '#aebfdc' : '#ff9a3c')
      .multiplyScalar(partida.modo === 'dia' ? 0 : partida.modo === 'noche' ? 0.35 : 1.5);
    cA.set('#1d1a26');
    partida.mar.uniforms.fondo.value.set(cA.r, cA.g, cA.b, partida.modo === 'sunset' ? 0.82 : 0);
  }

  luces.forEach(q => (q.emissiveIntensity = no > 0.3 ? 3 : 0.15));
}

export function ponerModo(m) {
  partida.modo = m;
  try {
    localStorage.setItem('camanchaca-modo', m);
  } catch {}

  document.querySelectorAll('[data-modo]').forEach(b => b.setAttribute('aria-pressed', b.dataset.modo === m));
  partida.noche?.poner(m === 'noche');
  if (jugador.modo === 'inicio') {
    portada.on = 0;
  } else {
    ponerHora();
  }
}

export const ambiente = () => ponerHora();
