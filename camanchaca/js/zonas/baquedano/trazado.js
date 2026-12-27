// Línea del paseo y largo de cada cuadra.
import { ciudad } from '../../ciudad/datos.js';
import { THREE } from '../../nucleo/motor3d.js';
import { CUADRA } from './base.js';

// suaviza la línea de fachada medida por el corredor
export function linea(z, s) {
  let a = 0;
  let n = 0;
  for (const q of ciudad.paseo) {
    if (Math.abs(q[0] - z) < 26) {
      a += q[s < 0 ? 1 : 2];
      n++;
    }
  }

  return n ? a / n : s < 0 ? 33 : 54;
}

// tabla horizontal en los muros, sin texturas ajenas
export function tabla() {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true });
  m.userData.madera = true;
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying float vTy; varying float vTn;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvTy=position.y; vTn=abs(normal.y);');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vTy; varying float vTn;')
      .replace(
        '#include <color_fragment>',
        '#include <color_fragment>\nfloat fy=vTy/.19, aw=fwidth(fy); float lin=smoothstep(.0,.16,fract(fy)); diffuseColor.rgb*=mix(1.,mix(.8,1.,lin),(1.-step(.5,vTn))*clamp(1.2-aw*2.2,0.,1.));',
      );
  };

  return m;
}

// inclinación de la calle en cada esquina: la cuadra se va sesgando para que los costados queden paralelos a su calle
const SESGO = {
  O: [
    [108.5, 0], [151.3, .44], [163.5, .44], [231, .497], [243.2, .497], [351, .045],
  ],
  E: [
    [64, 0], [87.5, .45], [99.7, .45], [159.8, .443], [172.15, .443], [241.6, .5], [254.55, .5],
    [351.5, .045],
  ],
};

export function sesgo(l, z) {
  const q = SESGO[l];
  if (z <= q[0][0]) {
    return 0;
  }

  if (z >= q.at(-1)[0]) {
    return 0.045;
  }

  let i = 1;
  while (z > q[i][0]) {
    i++;
  }

  const [a, b] = q[i - 1];
  const [c, d] = q[i];
  return b + ((z - a) * (d - b)) / (c - a);
}

export function cuadra(l, z) {
  const q = CUADRA[l];
  if (z <= q[0][0] || z >= q.at(-1)[0]) {
    return z;
  }

  let i = 1;
  while (z > q[i][0]) {
    i++;
  }

  const [a, b] = q[i - 1];
  const [c, d] = q[i];
  return b + ((z - a) * (d - b)) / (c - a);
}
