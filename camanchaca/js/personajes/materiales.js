// Material pintado de los personajes: luz suave, sombra fría y borde iluminado.
import { muros } from '../ciudad/texturas.js';
import { filo } from '../nucleo/luces.js';
import { THREE } from '../nucleo/motor3d.js';

// de sombra a luz en tres manchas de borde blando, como capas de pintura
const TONOS = 64;
const suave = (a, b, x) => THREE.MathUtils.smoothstep(x, a, b);
const pasos = new THREE.DataTexture(
  Uint8Array.from({ length: TONOS }, (_, i) => {
    const x = i / (TONOS - 1);
    return 70 + 70 * suave(0.4, 0.52, x) + 75 * suave(0.58, 0.72, x) + 40 * suave(0.8, 0.97, x);
  }),
  TONOS,
  1,
  THREE.RedFormat,
);
pasos.minFilter = pasos.magFilter = THREE.LinearFilter;
pasos.needsUpdate = true;

export const mP = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: pasos });

// profundidad un poco más cerca de la cámara, pareja en todo el cuerpo: el suelo no tapa los zapatos y ninguna pieza se cruza con otra
const cerca = t =>
  t.replace(
    '#include <project_vertex>',
    '#include <project_vertex>\n{ vec4 cz = projectionMatrix * vec4(mvPosition.xyz * .975, 1.); gl_Position.z = cz.z / cz.w * gl_Position.w; }',
  );

mP.onBeforeCompile = s => {
  s.uniforms.filo = filo;
  s.uniforms.muros = muros;
  s.vertexShader =
    'varying vec3 vReposo;\n' +
    cerca(s.vertexShader).replace('#include <begin_vertex>', '#include <begin_vertex>\nvReposo = position;');
  s.fragmentShader =
    'uniform vec3 filo; uniform sampler2D muros; varying vec3 vReposo;\n' +
    s.fragmentShader
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
diffuseColor.rgb *= mix(vec3(.62, .64, .84), vec3(1.08, 1.05, 1.), smoothstep(-.1, 1.25, vReposo.y));
float trazo = texture2D(muros, vReposo.xy * 1.3 + vReposo.z * .6).r - .5; // pincelada: marcada en la ropa, apenas en la cara
diffuseColor.rgb *= 1. + trazo * vec3(1.05, .95, .7) * mix(1., .25, smoothstep(1.38, 1.46, vReposo.y));`,
      )
      .replace(
        '#include <opaque_fragment>',
        `#include <opaque_fragment>
vec3 nf = normalize(vNormal);
gl_FragColor.rgb += filo * (diffuseColor.rgb + .12) * smoothstep(.5, .82, 1. - abs(dot(nf, normalize(vViewPosition)))) * (.35 + .65 * smoothstep(-.3, .7, nf.y));`,
      );
};
