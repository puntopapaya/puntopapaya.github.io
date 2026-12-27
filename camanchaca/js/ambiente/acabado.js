// Acabado de pintura para todo lo que se dibuja: sombras frías, luces cálidas y colores vivos.
import { THREE } from '../nucleo/motor3d.js';

const trozos = THREE.ShaderChunk;

function cambiar(trozo, viejo, nuevo) {
  if (!trozos[trozo].includes(viejo)) {
    throw new Error(`Three.js cambió ${trozo}`);
  }

  trozos[trozo] = trozos[trozo].replace(viejo, nuevo);
}

// va justo después de pasar la luz a pantalla, y una sola vez por cuadro aunque haya resplandor
trozos.tonemapping_pars_fragment += `
vec3 acabado(vec3 c) {
  float l = dot(c, vec3(.3, .59, .11));
  c = max(mix(vec3(l), c, 1.24), 0.);
  c *= mix(vec3(.88, .95, 1.18), vec3(1.07, 1.02, .92), smoothstep(.015, .42, l));
  vec3 g = sqrt(min(c, 1.));
  g = mix(g, g * g * (3. - 2. * g), .24);
  return g * g;
}`;

cambiar(
  'tonemapping_fragment',
  'gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );',
  'gl_FragColor.rgb = acabado(toneMapping(gl_FragColor.rgb));',
);

// la luz dobla un poco las esquinas, así el volumen se ve pintado y no cortado
cambiar(
  'lights_lambert_pars_fragment',
  'float dotNL = saturate( dot( geometryNormal, directLight.direction ) );',
  'float dotNL = smoothstep(-.12, .96, dot(geometryNormal, directLight.direction));',
);
