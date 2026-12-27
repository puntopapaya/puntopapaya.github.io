// Materiales de dibujo animado y su contorno.
import { THREE } from '../nucleo/motor3d.js';

const pasos = new THREE.DataTexture(new Uint8Array([105, 175, 235, 255]), 4, 1, THREE.RedFormat);

pasos.minFilter = pasos.magFilter = THREE.NearestFilter;

pasos.needsUpdate = true;

export const mP = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: pasos });
export const mC = new THREE.MeshBasicMaterial({ color: '#2b1c17', side: THREE.BackSide });

// profundidad un poco más cerca de la cámara, pareja en todo el cuerpo: el suelo no tapa los zapatos y ninguna pieza se cruza con otra
const cerca = t =>
  t.replace(
    '#include <project_vertex>',
    '#include <project_vertex>\n{ vec4 cz = projectionMatrix * vec4(mvPosition.xyz * .975, 1.); gl_Position.z = cz.z / cz.w * gl_Position.w; }',
  );

// borde de luz para la noche; apagado no cambia nada
const filo = { value: new THREE.Color(0) };
export const contorno = mC.color;

mP.onBeforeCompile = s => {
  s.uniforms.filo = filo;
  s.vertexShader = cerca(s.vertexShader);
  s.fragmentShader =
    'uniform vec3 filo;\n' +
    s.fragmentShader.replace(
      '#include <opaque_fragment>',
      '#include <opaque_fragment>\ngl_FragColor.rgb += filo * smoothstep(.45, .85, 1. - abs(dot(normalize(vNormal), normalize(vViewPosition))));',
    );
};

mC.onBeforeCompile = s => {
  s.vertexShader =
    'attribute float borde;\n' +
    cerca(s.vertexShader).replace(
      '#include <begin_vertex>',
      'vec3 transformed = position + normal * (borde > .5 ? .0068 : -.004);',
    );
};
