// Luces que se encienden de noche: focos de autos, postes y faroles.
import { THREE } from './motor3d.js';

const encendido = { value: 0.15 };

// luz que recorta siluetas y da brillo a los autos; toma el color del sol o de la luna
export const filo = { value: new THREE.Color(0) };

// controles que la hora del día sube o baja
export const luces = [
  {
    set emissiveIntensity(v) {
      encendido.value = v;
    },
  },
];

// franja de cielo reflejada a media altura y borde encendido, como un barniz pintado
const BARNIZ = `
{
  float alza = dot(normal, viewMatrix[1].xyz);
  float franja = smoothstep(.05, .22, alza) * (1. - smoothstep(.3, .75, alza));
  float canto = pow(1. - abs(dot(normal, normalize(vViewPosition))), 3.);
  totalEmissiveRadiance += filo * (diffuseColor.rgb + .1) * (franja * .38 + canto * .8);
}`;

/** Material pintado por vértice que brilla de noche donde el atributo «luz» vale 1. */
export function pinturaConLuz({ barniz, ...opciones } = {}) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, ...opciones });
  m.onBeforeCompile = s => {
    s.uniforms.encendido = encendido;
    s.uniforms.filo = filo;
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float luz;\nvarying float vLuz;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvLuz = luz;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float encendido; uniform vec3 filo;\nvarying float vLuz;')
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>\ntotalEmissiveRadiance += vColor * vLuz * encendido;${barniz ? BARNIZ : ''}`,
      );
  };
  m.customProgramCacheKey = () => `luz${barniz ? ' barniz' : ''}`;

  return m;
}
