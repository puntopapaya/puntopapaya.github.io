// El mar y sus olas.
import { THREE } from '../nucleo/motor3d.js';
import { ciudad } from './datos.js';

export function crearMar(escena) {
  const d = new Uint8Array(ciudad.w * ciudad.h);
  for (let i = 0; i < d.length; i++) {
    d[i] = Math.max(0, Math.min(255, (ciudad.H[i] + 10) * 20));
  }

  const t = new THREE.DataTexture(d, ciudad.w, ciudad.h, THREE.RedFormat);
  t.magFilter = t.minFilter = THREE.LinearFilter;
  t.unpackAlignment = 1;
  t.needsUpdate = true;

  const m = new THREE.ShaderMaterial({
    fog: true,
    transparent: true,
    uniforms: THREE.UniformsUtils.merge([
      THREE.UniformsLib.fog,
      {
        t: { value: 0 },
        prof: { value: null },
        sol: { value: new THREE.Vector3(0, 1, 0) },
        cielo: { value: new THREE.Color('#a9c8d6') },
        luz: { value: 1 },
        oro: { value: new THREE.Color(0) },
        fondo: { value: new THREE.Vector4(0, 0, 0, 0) },
        ext: { value: new THREE.Vector4(ciudad.x0, ciudad.z0, ciudad.x1 - ciudad.x0, ciudad.z1 - ciudad.z0) },
      },
    ]),
    vertexShader:
      '#include <fog_pars_vertex>\nvarying vec3 w; void main(){ w=(modelMatrix*vec4(position,1.)).xyz; vec4 mvPosition=viewMatrix*vec4(w,1.); gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}',
    fragmentShader: `#include <common>
#include <fog_pars_fragment>
uniform float t,luz; uniform sampler2D prof; uniform vec3 sol,cielo,oro; uniform vec4 ext,fondo; varying vec3 w;
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);} float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
float ol(vec2 p){return ns(p*.05+t*.12)*1.2+ns(p*.17-t*.22)*.5+ns(p*.6+t*.5)*.16;}
void main(){ vec2 uv=(w.xz-ext.xy)/ext.zw; float in_=step(0.,uv.x)*step(uv.x,1.)*step(0.,uv.y)*step(uv.y,1.); float h=in_>.5?texture2D(prof,uv).r*12.75-10.:-9.;
 vec3 V=normalize(cameraPosition-w); float D=length(cameraPosition-w), a=clamp(1.-D/2500.,.1,1.); float e=.6; float o=ol(w.xz); vec3 n=normalize(vec3((o-ol(w.xz+vec2(e,0)))*a*1.5,1.,(o-ol(w.xz+vec2(0,e)))*a*1.5));
 float f=.03+.97*pow(1.-max(dot(n,V),0.),5.); vec3 c=mix(vec3(.008,.085,.17),vec3(.03,.40,.41),smoothstep(-7.,-.4,h)); c*=mix(.78,1.3,smoothstep(.42,.6,ns(w.xz*vec2(.09,.3)+t*.16)+(ns(w.xz*.7)-.5)*.25)); c=mix(mix(c*luz,fondo.rgb,fondo.a),cielo,clamp(f,0.,.75)); { vec3 hs=normalize(vec3(sol.x,.0001,sol.z)), hv=normalize(vec3(-V.x,.0001,-V.z)); float cam=pow(max(dot(hs,hv),0.),70.), br=ns(w.xz*vec2(.55,1.3)+t*.7)*ns(w.xz*vec2(.16,.4)-t*.35); c+=oro*(cam*(.18+3.4*smoothstep(.22,.62,br))+pow(max(dot(reflect(-sol,n),V),0.),26.)*.35); }
 c+=pow(max(dot(reflect(-sol,n),V),0.),180.)*vec3(1.,.85,.6)*1.6*luz;
 float ola=sin((h*3.2)+t*.9+ns(w.xz*.03)*5.); float esp=smoothstep(-2.4,-.1,h)*smoothstep(.35,1.,ola+ns(w.xz*.45+t*.3)*.7)+smoothstep(-.5,.1,h)*.55; float br=smoothstep(2950.,3080.,w.z)*(1.-smoothstep(4520.,4640.,w.z)); esp+=br*smoothstep(-7.5,-3.,h)*smoothstep(.45,.95,sin(h*1.7+t*.55+ns(w.xz*.018)*6.)+ns(w.xz*.28+t*.35)*.55-.2)*.95; /* Playa Brava rompe más lejos y más fuerte */ c=mix(c,vec3(.93,.95,.94)*(.25+.75*luz),clamp(esp*(.5+ns(w.xz*1.4)*.8),0.,.92));
 gl_FragColor=vec4(c,mix(1.,.55,smoothstep(-.7,.2,h)));
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
}`,
  });

  m.uniforms.prof.value = t;
  const p = new THREE.Mesh(new THREE.PlaneGeometry(40000, 40000).rotateX(-Math.PI / 2), m);
  p.position.set(0, 0.05, 3000);
  escena.add(p);
  return m;
}
