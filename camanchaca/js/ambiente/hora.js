// Los tres modos: día despejado, sunset y noche.
import { noche } from '../ciudad/fachadas.js';
import { portada } from '../interfaz/vista-portada.js';
import { luzAmbiente, cielo, renderizador, escena, sol } from '../nucleo/escena.js';
import { jugador, partida } from '../nucleo/estado.js';
import { THREE } from '../nucleo/motor3d.js';
import { PI } from '../nucleo/utilidades.js';
import { filo, luces } from '../nucleo/luces.js';

// los tres modos: el jugador elige uno y se mantiene toda la partida. [altura solar, azimut, alto, horizonte, sol, fuerza, ambiente, cielo, suelo, noche, exposición, niebla cerca, lejos, luz del mar]
const MODOS = {
  dia: [46, 0.62, '#1560c4', '#a5dcec', '#ffdf9e', 4.3, 2.05, '#b2c6f4', '#b98d74', 0, 0.98, 600, 9000, 1],
  sunset: [
    7,
    1.6,
    '#36457a',
    '#ff5410',
    '#ff9340',
    3.9,
    2.5,
    '#c2a4cf',
    '#b0745c',
    0.42,
    1.12,
    500,
    9000,
    0.5,
  ],
  noche: [34, 1.12, '#060d26', '#1d2c50', '#a9c2f5', 1.5, 1.8, '#7688bd', '#5d4c50', 1, 1.18, 500, 9000, 0.3],
};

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
  filo.value.set(s).multiplyScalar(no === 1 ? 0.3 : 0.62);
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

/** Cambia la luz al modo recién elegido. */
export function aplicarModo(m) {
  partida.noche?.poner(m === 'noche');
  if (jugador.modo === 'inicio') {
    portada.on = 0;
  } else {
    ponerHora();
  }
}

export const ambiente = () => ponerHora();
