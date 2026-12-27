// Suelo por baldosas: más nítido cerca del jugador.
import { LIVIANO } from '../nucleo/aparato.js';
import { azar, THREE } from '../nucleo/motor3d.js';
import { cola, ciudad, TILE } from './datos.js';
import { prepararGrano, mapaCanvas, pintar } from './pintura.js';
import { altura } from './relieve.js';
import { conectarSuelo, GLSL_SUELO } from './texturas.js';

const SUP = 600;
const JUNTAS = 4; // baldosas lejanas por lado que comparten malla

// grano fino en coordenadas del mundo, para que el suelo no se vea borroso de cerca
let texDet;

export function detalle(m) {
  if (!texDet) {
    const c = document.createElement('canvas');
    const n = 512;
    c.width = c.height = n;
    const g = c.getContext('2d');
    g.fillStyle = '#808080';
    g.fillRect(0, 0, n, n);

    const man = (x, y, a, b, r, col) => {
      g.fillStyle = col;
      for (const X of [-n, 0, n]) {
        for (const Y of [-n, 0, n]) {
          g.beginPath();
          g.ellipse(x + X, y + Y, a, b, r, 0, 7);
          g.fill();
        }
      }
    };

    for (let i = 0; i < 46; i++) {
      man(
        azar(i) * n,
        azar(i + 0.3) * n,
        18 + azar(i + 0.6) * 46,
        9 + azar(i + 0.8) * 20,
        azar(i + 0.1) * 3,
        i % 2 ? '#8b8b8b' : '#757575',
      );
    }

    for (let i = 0; i < 150; i++) {
      man(
        azar(i + 90) * n,
        azar(i + 90.3) * n,
        1.5 + azar(i + 0.6) * 5,
        1 + azar(i + 0.7) * 1.4,
        azar(i + 0.2) * 3,
        i % 3 ? '#626262' : '#a0a0a0',
      );
    }

    /* manchas planas de pincel, como el personaje */ texDet = new THREE.CanvasTexture(c);
    texDet.wrapS = texDet.wrapT = THREE.RepeatWrapping;
    texDet.anisotropy = ciudad.aniso;
  }

  m.onBeforeCompile = s => {
    s.uniforms.dt = { value: texDet };
    conectarSuelo(s);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vW;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=position;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>\nuniform sampler2D dt; varying vec3 vW;${GLSL_SUELO}`)
      .replace(
        '#include <map_fragment>',
        `
float tinta=0.; float kD=1.-smoothstep(18.,75.,length(vViewPosition));
#ifdef USE_MAP
{ // borde vectorial: ubica el límite entre dos colores con curvas suaves (B-spline) y lo traza al ancho de un píxel de pantalla
 vec2 S=vec2(textureSize(map,0)),p=vMapUv*S-.5,dx=dFdx(p),dy=dFdy(p); float px=sqrt(max(dot(dx,dx),dot(dy,dy))),m=1.-smoothstep(.45,.8,px); vec4 t=texture2D(map,vMapUv);
 vec3 mn=t.rgb,mx=t.rgb; float ma=t.a; if(m>0.) for(int i=0;i<4;i++){ vec4 q=textureLod(map,(p+.5+vec2(i<2?-1.2:1.2,(i&1)==0?-1.2:1.2))/S,0.); mn=min(mn,q.rgb); mx=max(mx,q.rgb); ma=min(ma,q.a); } vec3 df=sqrt(mx)-sqrt(mn);
 if(m>0.&&(ma<.99||max(df.r,max(df.g,df.b))>.035)){ vec2 b=floor(p),f=p-b,g=1.-f; ivec2 I=ivec2(b),X=ivec2(S)-1;
  vec2 w[4],e[4],h[4]; w[0]=g*g*g/6.; w[1]=(3.*f*f*f-6.*f*f+4.)/6.; w[2]=(3.*g*g*g-6.*g*g+4.)/6.; w[3]=f*f*f/6.; e[0]=-g*g*.5; e[1]=1.5*f*f-2.*f; e[2]=-1.5*g*g+2.*g; e[3]=f*f*.5; h[0]=g; h[1]=3.*f-2.; h[2]=3.*g-2.; h[3]=f;
  vec4 c=vec4(0.); vec2 G=vec2(0.); vec3 H=vec3(0.); float am=1.;
  for(int y=0;y<4;y++) for(int x=0;x<4;x++){ vec4 q=texelFetch(map,clamp(I+ivec2(x-1,y-1),ivec2(0),X),0); float l=sqrt(dot(q.rgb,vec3(.4,.38,.22))); am=min(am,q.a); c+=w[x].x*w[y].y*vec4(q.rgb*q.a,q.a); G+=l*vec2(e[x].x*w[y].y,w[x].x*e[y].y); H+=l*vec3(h[x].x*w[y].y,e[x].x*e[y].y,w[x].x*h[y].y); }
  vec4 o=vec4(c.rgb/max(c.a,.001),c.a); float s=length(G);
  if(am>.98&&s>.012){ vec2 n=G/s; float d=clamp(-(n.x*n.x*H.x+2.*n.x*n.y*H.y+n.y*n.y*H.z)/s*.62,-1.5,1.5),aa=max(px*.75,.06);
   vec3 A=textureLod(map,(p+.5+n*(1.5-d))/S,0.).rgb,B=textureLod(map,(p+.5-n*(1.5+d))/S,0.).rgb; float fu=smoothstep(.012,.035,s); o.rgb=mix(o.rgb,mix(B,A,smoothstep(-aa,aa,d)),fu);
   float dif=abs(sqrt(dot(A,vec3(.4,.38,.22)))-sqrt(dot(B,vec3(.4,.38,.22)))); tinta=(1.-smoothstep(.2,.2+aa*1.6,abs(d)))*smoothstep(.07,.2,dif)*m; }
  t=mix(t,o,m); }
 diffuseColor*=t; }
#endif
{ // dibujo: tonos planos, manchas de pincel y contorno de tinta
 float k=kD; vec3 c=diffuseColor.rgb; float l=max(dot(c,vec3(.3,.59,.11)),.004),v=sqrt(l)*11.,f=fract(v),w=clamp(fwidth(v)*.8,.12,.5); float p=(floor(v)+smoothstep(.5-w,.5+w,f))/11.; c*=mix(1.,p*p/l,.35*k); c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.+.22*k);
 float d=texture2D(dt,vW.xz*.16).r; c*=mix(vec3(1.),(1.+(d-.5)*.4)*pintarSuelo(diffuseColor.rgb,vW.xz),k); c=mix(c,c*vec3(.34,.27,.25),tinta*.6*k);
 diffuseColor.rgb=c; }`.replace(
          'm=1.-smoothstep(.45,.8,px)',
          LIVIANO ? 'm=0.' : 'm=1.-smoothstep(.45,.8,px)',
        ),
      )
      .replace('varying vec3 vW;', 'varying vec3 vW; ');
  };

  return m;
}

const grupos = { sup: [], cerca: new Map() };
let matLejos;
export let escena;

export function malla(x, z, tam, paso, uvGlobal) {
  const n = Math.round(tam / paso);
  const P = [];
  const U = [];
  const I = [];
  const N = [];
  for (let j = -1; j <= n + 1; j++) {
    for (let i = -1; i <= n + 1; i++) {
      const ci = Math.max(0, Math.min(n, i));
      const cj = Math.max(0, Math.min(n, j));
      const X = x + ci * paso;
      const Z = z + cj * paso;
      const f = i !== ci || j !== cj;
      P.push(X, altura(X, Z) - (f ? paso * 0.5 + 2 : 0), Z);
      U.push(
        uvGlobal ? (X - ciudad.x0) / (ciudad.x1 - ciudad.x0) : ci / n,
        1 - (uvGlobal ? (Z - ciudad.z0) / (ciudad.z1 - ciudad.z0) : cj / n),
      );
      const e = 6;

      const v = new THREE.Vector3(
        altura(X - e, Z) - altura(X + e, Z),
        2 * e,
        altura(X, Z - e) - altura(X, Z + e),
      ).normalize();

      N.push(v.x, v.y, v.z);
    }
  }

  const w = n + 3;
  for (let j = 0; j < w - 1; j++) {
    for (let i = 0; i < w - 1; i++) {
      const a = j * w + i;
      I.push(a, a + w, a + 1, a + 1, a + w, a + w + 1);
    }
  }

  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  g.setIndex(I);
  return g;
}

export function crearSuelo(sc, nitidez) {
  escena = sc;
  prepararGrano();
  ciudad.aniso = nitidez;
  const cl = mapaCanvas(1950, false);
  cl.fijo = 1;
  const t = new THREE.CanvasTexture(cl);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = nitidez;
  matLejos = new THREE.MeshLambertMaterial({ map: t });
  const lado = SUP * JUNTAS;
  for (let x = ciudad.x0; x < ciudad.x1; x += lado) {
    for (let z = ciudad.z0; z < ciudad.z1; z += lado) {
      crearLejano(x, z);
    }
  }
}

/** Varias baldosas lejanas en una sola malla: el suelo de toda la ciudad son pocas mallas en vez de cientos. */
function crearLejano(x0, z0) {
  const baldosas = [];
  const P = [];
  const N = [];
  const U = [];
  for (let x = x0; x < Math.min(x0 + SUP * JUNTAS, ciudad.x1); x += SUP) {
    for (let z = z0; z < Math.min(z0 + SUP * JUNTAS, ciudad.z1); z += SUP) {
      const g = malla(x, z, SUP, 50, true);
      const v = P.length / 3;
      P.push(...g.attributes.position.array);
      N.push(...g.attributes.normal.array);
      U.push(...g.attributes.uv.array);
      const indices = Array.from(g.index.array, i => i + v);
      baldosas.push({ indices, x: x + SUP / 2, z: z + SUP / 2, X: x, Z: z, on: false, hijos: [] });
    }
  }

  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
  g.setIndex(baldosas.flatMap(b => b.indices));
  g.computeBoundingSphere();
  const m = new THREE.Mesh(g, matLejos);
  m.userData.entera = true; // sus baldosas se prenden y apagan: no se parte en trozos
  escena.add(m);
  for (const b of baldosas) {
    b.lejano = { m, baldosas };
    grupos.sup.push(b);
  }
}

/** Deja en la malla lejana solo las baldosas que no están reemplazadas por las de cerca. */
function rehacerLejano({ m, baldosas }) {
  const libres = baldosas.filter(b => !b.on);
  let i = 0;
  for (const b of libres) {
    m.geometry.index.array.set(b.indices, i);
    i += b.indices.length;
  }

  m.geometry.index.needsUpdate = true;
  m.geometry.setDrawRange(0, i);
  m.visible = i > 0;
}

const FINO = LIVIANO ? 1024 : 2048;
const MEDIO = LIVIANO ? 512 : 1024; // resolución del suelo cercano: el doble en computador
const PARTE = LIVIANO ? 240 : 380; // desde dónde el suelo pasa a baldosas chicas
const NITIDO = LIVIANO ? 340 : 420; // hasta dónde esas baldosas llevan su dibujo propio
let espera = 0;

export function actualizarSuelo(px, pz) {
  for (const s of grupos.sup) {
    const d = Math.max(Math.abs(s.x - px), Math.abs(s.z - pz)) - SUP / 2;
    const cerca = d < PARTE;
    if (cerca && !s.on) {
      s.on = true;
      if (!s.hijos.length) {
        for (let i = 0; i < 3; i++) {
          for (let j = 0; j < 3; j++) {
            const m = new THREE.Mesh(malla(s.X + i * TILE, s.Z + j * TILE, TILE, 10, false), null);
            m.geometry.userData = 1;
            m.renderOrder = 0.9;
            /* el suelo va al final: lo que está tapado no se calcula */ const x = s.X + i * TILE;
            const z = s.Z + j * TILE;
            m.material = matLejosLocal(x, z);
            m.receiveShadow = true;
            escena.add(m);
            s.hijos.push({ m, x, z, det: 0 });
          }
        }
      }

      s.hijos.forEach(h => (h.m.visible = true));
      rehacerLejano(s.lejano);
    }

    if (!cerca && d > PARTE + 140 && s.on) {
      s.on = false;
      rehacerLejano(s.lejano);
      s.hijos.forEach(h => {
        h.m.visible = false;
        soltar(h);
      });
    }

    if (s.on) {
      for (const h of s.hijos) {
        const q = Math.hypot(h.x + 100 - px, h.z + 100 - pz);
        const n = q < 215 ? FINO : q < NITIDO ? MEDIO : 0;
        if (n && !h.q && (h.det < n || (h.det > n && q > 300))) {
          h.q = n;
          cola.push(h);
        } else if (q > 560 && h.det) {
          soltar(h);
        }
      }
    }
  }

  if (cola.length) {
    // un trozo de calle detallado a la vez; los que no están encima esperan unos cuadros para no dar tirones
    let b = 0;
    cola.forEach((h, i) => {
      if (
        Math.hypot(h.x + 100 - px, h.z + 100 - pz) < Math.hypot(cola[b].x + 100 - px, cola[b].z + 100 - pz)
      ) {
        b = i;
      }
    });
    if (espera-- > 0 && Math.hypot(cola[b].x + 100 - px, cola[b].z + 100 - pz) > 150) {
      return;
    }

    espera = 8;
    const h = cola.splice(b, 1)[0];
    const n = h.q;
    h.q = 0;
    if (Math.hypot(h.x + 100 - px, h.z + 100 - pz) > 480) {
      return;
    }

    const c = document.createElement('canvas');
    c.width = c.height = n;
    c.nitido = 1;
    pintar(c.getContext('2d'), h.x, h.z, TILE, n, true);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = ciudad.aniso;
    soltar(h);
    h.bajo = h.bajo || h.m.material;
    h.m.material = detalle(new THREE.MeshLambertMaterial({ map: t }));
    h.det = n;
  }
}

function matLejosLocal(x, z) {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  g.drawImage(
    matLejos.map.image,
    (x - ciudad.x0) / 4,
    (z - ciudad.z0) / 4,
    TILE / 4,
    TILE / 4,
    0,
    0,
    128,
    128,
  );
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshLambertMaterial({ map: t });
}

function soltar(h) {
  if (!h.det) {
    return;
  }

  h.m.material.map.dispose();
  h.m.material.dispose();
  h.m.material = h.bajo;
  h.det = 0;
}
