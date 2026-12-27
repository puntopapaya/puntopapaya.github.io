// Noche normal: luna suave y luz cálida de faroles, ventanas y autos.
import { altura } from '../ciudad/relieve.js';
import { THREE } from '../nucleo/motor3d.js';
import { contorno } from '../personajes/materiales.js';
import { TEATRO } from '../zonas/plaza-prat/medidas.js';

// focos de la fachada del teatro: luz que sube desde la terraza y se pierde hacia arriba
const foco = { value: 0 };

export function focos(m) {
  m.onBeforeCompile = s => {
    s.uniforms.foco = foco;
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vL; varying float vF;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvL = position; vF = normal.z;');
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        '#include <common>\nuniform float foco; varying vec3 vL; varying float vF;',
      )
      .replace(
        '#include <emissivemap_fragment>',
        `if (foco > 0. && vL.z > -1.6 && vL.y > .9) { float h = vL.y - .9, k = exp(-h * .085) * (.62 + .38 * pow(.5 + .5 * cos(vL.x * 1.0134), 2.)) * smoothstep(-.2, .7, vF) * (1. - smoothstep(15., 17.5, abs(vL.x))) * (1. - smoothstep(3., 9., vL.z)); totalEmissiveRadiance += diffuseColor.rgb * mix(vec3(1., .74, .52), vec3(.92, .5, 1.05), smoothstep(.5, 6., h)) * k * foco; }`,
      );
  };

  return m;
}

// luz de los focos de cada auto en la calle; solo se ve de noche y cuando el auto anda
const charco = new THREE.PlaneGeometry(6, 16).rotateX(-Math.PI / 2);

const haz = new THREE.ShaderMaterial({
  transparent: true,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
  fog: false,
  polygonOffset: true,
  polygonOffsetFactor: -10,
  polygonOffsetUnits: -40,
  vertexShader:
    'varying vec2 u; void main(){ u = vec2(position.x / 3., (position.z + 8.) / 16.); vec4 v = modelViewMatrix * vec4(position, 1.), c = projectionMatrix * vec4(v.xyz * .95, 1.); gl_Position = projectionMatrix * v; gl_Position.z = c.z / c.w * gl_Position.w; }',
  fragmentShader: `varying vec2 u; void main(){ float a = mix(.4, 1., u.y), l = max(smoothstep(.55 * a, 0., abs(u.x - .38 * a)), smoothstep(.55 * a, 0., abs(u.x + .38 * a))); gl_FragColor = vec4(vec3(.8, .68, .48) * l * smoothstep(0., .22, u.y) * pow(1. - u.y, 1.6) * .75, 1.);
#include <colorspace_fragment>
}`,
});

haz.visible = false;

export function faros(largo) {
  const q = new THREE.Mesh(charco, haz);
  q.position.set(0, 0.07, largo / 2 + 7.8);
  q.renderOrder = 2;
  q.visible = false;
  return q;
}

export const deNoche = () => haz.visible;
const alto = { value: 900 };
const g = new THREE.Group();
const base = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false };

// resplandor: solo en computador; en el teléfono bastan los halos
let R = null;
const pantalla = new THREE.Scene();
const ojo = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const cuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));

const paso = (fs, u, tono) =>
  new THREE.ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    toneMapped: !!tono,
    uniforms: Object.fromEntries(Object.entries(u).map(([k, v]) => [k, { value: v }])),
    vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: 'varying vec2 u; ' + fs,
  });

function soltar() {
  if (R) {
    R.e.dispose();
    R.n.flat().forEach(q => q.dispose());
    R = null;
  }
}

const tam = new THREE.Vector2();

function armar(w, h) {
  soltar();
  const o = { type: THREE.HalfFloatType, depthBuffer: false };
  R = {
    w,
    h,
    e: new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: 4 }),
    n: [4, 8, 16].map(k =>
      [0, 1].map(() => new THREE.WebGLRenderTarget(Math.max(2, (w / k) | 0), Math.max(2, (h / k) | 0), o)),
    ),
  };
}

// luz cálida sobre la banda; siempre existe, para no recompilar al cambiar de modo
const escena = new THREE.PointLight('#ffd9a8', 0, 24, 1.6);

/** Halos de los faroles. */
function halosFaroles(FAROLES) {
  // halos de los faroles: puntos de luz con caída suave
  const punto = (P, C, S) => {
    const q = new THREE.BufferGeometry();
    q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    q.setAttribute('col', new THREE.Float32BufferAttribute(C, 3));
    q.setAttribute('tam', new THREE.Float32BufferAttribute(S, 1));

    const m = new THREE.ShaderMaterial({
      ...base,
      uniforms: { alto },
      vertexShader: `attribute vec3 col; attribute float tam; uniform float alto; varying vec3 c; void main(){ vec3 p = position; vec4 v = viewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * v; gl_PointSize = min(300., tam * alto * projectionMatrix[1][1] / max(.4, -v.z)); c = col * smoothstep(.5, 2.4, -v.z) * exp(v.z * .006); }`,
      fragmentShader: `varying vec3 c; void main(){ float r = length(gl_PointCoord - .5) * 2.; if (r > 1.) discard; float a = pow(1. - r, 2.6) + smoothstep(.2, 0., r) * .8; gl_FragColor = vec4(c * a, 1.);
#include <colorspace_fragment>
}`,
    });

    const o = new THREE.Points(q, m);
    o.frustumCulled = false;
    g.add(o);
    return m;
  };

  const P = [];
  const C = [];
  const S = [];
  for (const [x, z] of FAROLES) {
    P.push(x, altura(x, z) + 4.5, z);
    C.push(0.95, 0.66, 0.36);
    S.push(1.5);
  }

  punto(P, C, S);
}

/** Charcos de luz en el suelo. */
function charcosDeLuz(FAROLES) {
  const q = new THREE.CircleGeometry(7, 28).rotateX(-Math.PI / 2);

  const m = new THREE.ShaderMaterial({
    ...base,
    polygonOffset: true,
    polygonOffsetFactor: -10,
    polygonOffsetUnits: -40,
    vertexShader:
      'varying vec2 u; varying float d; void main(){ u = position.xz / 7.; vec4 v = viewMatrix * instanceMatrix * vec4(position, 1.); d = -v.z; gl_Position = projectionMatrix * v; }',
    fragmentShader: `varying vec2 u; varying float d; void main(){ float r = 1. - min(1., length(u)); gl_FragColor = vec4(vec3(.85, .52, .25) * r * r * .8 * exp(-d * .012), 1.);
#include <colorspace_fragment>
}`,
  });

  const I = new THREE.InstancedMesh(q, m, FAROLES.length);
  const k = new THREE.Object3D();

  FAROLES.forEach(([x, z], i) => {
    k.position.set(x, altura(x, z) + 0.05, z);
    k.updateMatrix();
    I.setMatrixAt(i, k.matrix);
  });
  I.frustumCulled = false;
  g.add(I);
}

export function crearNoche({ sc, rd, cam, FAROLES, LIV }) {
  g.visible = false;
  sc.add(g);
  halosFaroles(FAROLES);
  charcosDeLuz(FAROLES);
  cuad.frustumCulled = false;
  pantalla.add(cuad);

  const mB = paso(
    'uniform sampler2D a; uniform vec2 px; void main(){ vec3 c = vec3(0.); for (int i = 0; i < 4; i++) { vec2 o = vec2(i < 2 ? -1. : 1., i == 0 || i == 2 ? -1. : 1.); c += min(texture2D(a, u + o * px).rgb, vec3(6.)); } c *= .25; float l = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(c * smoothstep(.55, 1.5, l), 1.); }',
    { a: null, px: new THREE.Vector2() },
  );

  const mG = paso(
    'uniform sampler2D a; uniform vec2 px; void main(){ vec3 c = texture2D(a, u).rgb * .227; c += (texture2D(a, u + px * 1.385).rgb + texture2D(a, u - px * 1.385).rgb) * .316; c += (texture2D(a, u + px * 3.231).rgb + texture2D(a, u - px * 3.231).rgb) * .0703; gl_FragColor = vec4(c, 1.); }',
    { a: null, px: new THREE.Vector2() },
  );

  const mF = paso(
    `uniform sampler2D a, b1, b2, b3; void main(){ vec3 c = texture2D(a, u).rgb; c += texture2D(b1, u).rgb * .2 + texture2D(b2, u).rgb * .16 + texture2D(b3, u).rgb * .12; gl_FragColor = vec4(c, 1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`,
    { a: null, b1: null, b2: null, b3: null },
    1,
  );

  const pinta = (m, d) => {
    cuad.material = m;
    rd.setRenderTarget(d);
    rd.render(pantalla, ojo);
  };

  const [ex, ez, ea] = TEATRO;
  escena.position.set(ex + Math.sin(ea) * 9.5, altura(ex, ez) + 6, ez + Math.cos(ea) * 9.5);
  sc.add(escena);
  const antes = { con: contorno.clone() };

  const N = {
    on: false,
    poner(v) {
      N.on = g.visible = v;
      foco.value = v ? 0.62 : 0;
      escena.intensity = v ? 42 : 0;
      haz.visible = v;
      if (v) {
        contorno.set('#100e12');
      } else {
        contorno.copy(antes.con);
        soltar();
      }
    },
    dibujar() {
      rd.getDrawingBufferSize(tam);
      alto.value = tam.y / 2;
      if (LIV) {
        return rd.render(sc, cam);
      }

      if (!R || R.w !== tam.x || R.h !== tam.y) {
        armar(tam.x, tam.y);
      }

      rd.setRenderTarget(R.e);
      rd.render(sc, cam);
      const sm = rd.shadowMap.needsUpdate;
      rd.shadowMap.needsUpdate = false;
      let a = R.e.texture;
      const w = tam.x;
      const h = tam.y;
      R.n.forEach(([p, q], i) => {
        const m = i ? mG : mB;
        m.uniforms.a.value = a;
        m.uniforms.px.value.set(i ? 0 : 1.5 / w, i ? 0 : 1.5 / h);
        pinta(m, p);
        for (let k = 0; k < 2; k++) {
          mG.uniforms.a.value = p.texture;
          mG.uniforms.px.value.set((1 + k) / p.width, 0);
          pinta(mG, q);
          mG.uniforms.a.value = q.texture;
          mG.uniforms.px.value.set(0, (1 + k) / p.height);
          pinta(mG, p);
        }

        a = p.texture;
      });
      mF.uniforms.a.value = R.e.texture;
      mF.uniforms.b1.value = R.n[0][0].texture;
      mF.uniforms.b2.value = R.n[1][0].texture;
      mF.uniforms.b3.value = R.n[2][0].texture;
      pinta(mF, null);
      rd.shadowMap.needsUpdate = sm;
    },
  };

  return N;
}
