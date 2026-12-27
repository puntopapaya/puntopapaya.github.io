// Lienzo, cámara, sol y cielo.
import '../ambiente/acabado.js';
import { LIVIANO, MINIMO } from './aparato.js';
import { partida } from './estado.js';
import { THREE } from './motor3d.js';
import { $ } from './utilidades.js';

export const lienzo = $('#vista');
export const renderizador = new THREE.WebGLRenderer({
  canvas: lienzo,
  antialias: true,
  powerPreference: 'high-performance',
});

renderizador.shadowMap.enabled = true;

renderizador.shadowMap.type = LIVIANO ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;

renderizador.shadowMap.autoUpdate = false;

renderizador.toneMapping = THREE.ACESFilmicToneMapping;

export const escena = new THREE.Scene();
export const cam = new THREE.PerspectiveCamera(62, 1, 0.15, 14000);

escena.fog = new THREE.Fog('#c9d3d0', 500, 9000);

lienzo.addEventListener('webglcontextlost', e => {
  e.preventDefault();
  const p = $('#caida');
  if (p) {
    p.hidden = false;
  }
});

export function ajustar() {
  renderizador.setPixelRatio(partida.calidad);
  renderizador.setSize(innerWidth, innerHeight, false);
  cam.aspect = innerWidth / innerHeight;
  cam.updateProjectionMatrix();
}

addEventListener('resize', ajustar);

ajustar();

export const sol = new THREE.DirectionalLight('#fff', 3);

sol.castShadow = !MINIMO;

sol.shadow.mapSize.set(LIVIANO ? 1024 : 2048, LIVIANO ? 1024 : 2048);

Object.assign(sol.shadow.camera, { left: -95, right: 95, top: 95, bottom: -95, near: 1, far: 900 });

/** Medio ancho, en metros, de la zona con sombras alrededor del jugador. */
export function anchoSombra(m) {
  Object.assign(sol.shadow.camera, { left: -m, right: m, top: m, bottom: -m });
  sol.shadow.camera.updateProjectionMatrix();
}

sol.shadow.bias = -0.00012;

sol.shadow.normalBias = 0.1;

escena.add(sol, sol.target);

export const luzAmbiente = new THREE.HemisphereLight('#cfe3ee', '#c9ab86', 2.2);

escena.add(luzAmbiente);

export const cielo = new THREE.Mesh(
  new THREE.SphereGeometry(12000, 32, 16),
  new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      a: { value: new THREE.Color() },
      b: { value: new THREE.Color() },
      s: { value: new THREE.Vector3() },
      sc: { value: new THREE.Color() },
      n: { value: 0 },
      t: { value: 0 },
      me: { value: new THREE.Color() },
      km: { value: 0 },
    },
    vertexShader:
      'varying vec3 d; void main(){d=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 d; uniform vec3 a,b,s,sc,me; uniform float n,t,km; float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);} float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);} float nube(vec2 p){return ns(p)*.6+ns(p*2.6)*.27+ns(p*6.)*.13;}
void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(b,a,pow(y,.45)); if(km>0.){float ce=.5+.5*dot(normalize(v.xz+1e-4),normalize(s.xz)); vec3 q=mix(mix(b,me,smoothstep(0.,.17,y)),a,smoothstep(.07,.46,y)); q=mix(q,mix(me,a,.45),(1.-ce)*.45*(1.-smoothstep(.0,.5,y))); q+=vec3(1.,.62,.18)*pow(max(dot(v,s),0.),90.)*.55; c=mix(c,q,km);}float m=max(dot(v,s),0.);c+=sc*(pow(m,900.)*8.+pow(m,14.)*.22);if(v.y>.02){vec2 p=v.xz/(v.y+.2)*1.9+t*.004;p+=(vec2(ns(p*2.6),ns(p*2.6+9.))-.5)*.34;float q=nube(p),luz=smoothstep(-.02,.13,q-nube(p+normalize(s.xz+1e-4)*.16));vec3 som=mix(mix(a,b,.55),vec3(.5,.46,.66),.3),cla=mix(b,sc,.55)*1.12;c=mix(c,mix(som,cla,luz)*(1.-n*.86),smoothstep(.54,.64,q)*mix(.88,.5,km)*smoothstep(.02,.2,v.y));c+=n*step(.9985,h(floor(v.xz/(v.y+.3)*260.)))*.8;}gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`,
  }),
);

cielo.frustumCulled = false;

escena.add(cielo);
