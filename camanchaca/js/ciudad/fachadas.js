// Texturas de las fachadas comunes.
import { THREE } from '../nucleo/motor3d.js';
import { ciudad } from './datos.js';

// fachadas (dibujadas por código, 1 módulo = 1 vano × 1 piso)
const N = 256;
const CAPAS = 15;

function texturaFachadas() {
  const buf = new Uint8Array(N * N * 4 * CAPAS);
  const c = document.createElement('canvas');
  const k = document.createElement('canvas');
  c.width = c.height = k.width = k.height = N;
  const g = c.getContext('2d', { willReadFrequently: true });
  const m = k.getContext('2d', { willReadFrequently: true });

  const R = (x, y, w, h, f) => {
    g.fillStyle = f;
    g.fillRect(x, y, w, h);
  };

  const noTint = (x, y, w, h) => {
    m.fillStyle = '#fff';
    m.fillRect(x, y, w, h);
  };

  const base = f => {
    R(0, 0, N, N, f || '#eeeae2');
    for (let i = 0; i < 260; i++) {
      R(
        Math.random() * N,
        Math.random() * N,
        2 + Math.random() * 16,
        1 + Math.random() * 3,
        `rgba(${Math.random() < 0.5 ? '90,70,50' : '255,255,255'},.05)`,
      );
    }
  };

  const vidrio = (x, y, w, h) => {
    const q = g.createLinearGradient(0, y, 0, y + h);
    q.addColorStop(0, '#5d7f8e');
    q.addColorStop(0.5, '#2c3f4a');
    q.addColorStop(1, '#1b272e');
    R(x, y, w, h, q);
    noTint(x, y, w, h);
    g.fillStyle = 'rgba(255,255,255,.13)';
    g.beginPath();
    g.moveTo(x + w * 0.2, y);
    g.lineTo(x + w * 0.5, y);
    g.lineTo(x + w * 0.2, y + h);
    g.lineTo(x, y + h);
    g.fill();
  };

  const vent = (x, y, w, h, marco = '#f5f3ee') => {
    R(x - 5, y - 5, w + 10, h + 10, marco);
    vidrio(x, y, w, h);
    R(x + w / 2 - 2, y, 4, h, marco);
    R(x - 8, y + h + 5, w + 16, 6, '#b9b2a5');
  };

  const reja = (x, y, w, h) => {
    for (let i = x; i < x + w; i += 9) {
      R(i, y, 2, h, '#26282b');
    }

    R(x, y + h * 0.3, w, 2, '#26282b');
    R(x, y + h * 0.7, w, 2, '#26282b');
  };

  const tabla = () => {
    base('#efeadf');
    for (let y = 0; y < N; y += 11) {
      R(0, y, N, 2, 'rgba(60,45,30,.28)');
      R(0, y + 2, N, 1, 'rgba(255,255,255,.5)');
    }
  };

  const zinc = () => {
    base('#d9d9d6');
    for (let x = 0; x < N; x += 8) {
      R(x, 0, 3, N, 'rgba(40,45,50,.2)');
      R(x + 4, 0, 2, N, 'rgba(255,255,255,.35)');
    }

    for (let i = 0; i < 12; i++) {
      R(Math.random() * N, Math.random() * N, 5, 70, 'rgba(140,80,40,.10)');
    }
  };

  const D = [
    () => {
      base();
      R(28, 78, 58, 178, '#6b4630');
      R(33, 84, 48, 76, '#7d553a');
      R(33, 170, 48, 76, '#7d553a');
      noTint(28, 78, 58, 178);
      vent(126, 92, 96, 82);
      reja(122, 88, 104, 92);
      R(0, 236, N, 20, 'rgba(80,70,60,.35)');
    },
    () => {
      base();
      R(24, 62, 208, 194, '#9aa0a2');
      for (let x = 24; x < 232; x += 13) {
        R(x, 62, 3, 194, '#6d7476');
      }

      R(24, 150, 208, 4, '#5e6567');
      noTint(24, 62, 208, 194);
      R(0, 40, N, 8, 'rgba(0,0,0,.12)');
    },
    () => {
      base();
      vent(66, 70, 124, 98);
      R(0, 250, N, 6, 'rgba(0,0,0,.14)');
    },
    () => {
      base();
      vidrio(22, 44, 212, 170);
      R(126, 44, 5, 170, '#dfe3e3');
      R(22, 40, 212, 5, '#dfe3e3');
      R(10, 150, 236, 5, '#eceff0');
      R(10, 155, 236, 74, 'rgba(150,185,195,.75)');
      noTint(10, 150, 236, 79);
      R(4, 229, 248, 14, '#cfcac0');
      R(0, 243, N, 5, 'rgba(0,0,0,.25)');
    },
    () => {
      base();
      vent(26, 66, 84, 104, '#d8d8d4');
      vent(148, 66, 84, 104, '#d8d8d4');
      R(0, 246, N, 10, 'rgba(0,0,0,.13)');
    },
    () => {
      tabla();
      for (const x of [34, 148]) {
        R(x - 7, 26, 88, 230, '#f8f4ea');
        vidrio(x, 34, 74, 34);
        R(x, 74, 74, 182, '#5a4232');
        for (const q of [0, 38]) {
          R(x + 5 + q, 82, 27, 78, '#6f5340');
          R(x + 5 + q, 172, 27, 76, '#6f5340');
        }

        noTint(x, 74, 74, 182);
      }

      R(0, 0, N, 12, '#fffaf0');
    },
    () => {
      tabla();
      R(0, 0, N, N, 'rgba(40,32,26,.22)');
      for (const x of [40, 150]) {
        R(x - 6, 36, 78, 220, '#f8f4ea');
        vidrio(x, 44, 66, 150);
        R(x + 31, 44, 4, 206, '#f8f4ea');
      }

      R(0, 0, N, 20, '#fffaf0');
      for (const x of [0, 122, 244]) {
        R(x, 0, 12, N, '#fffaf0');
      }

      R(0, 170, N, 8, '#fffaf0');
      for (let x = 14; x < N; x += 13) {
        R(x, 178, 5, 66, '#fffaf0');
      }

      R(0, 242, N, 14, '#efe6d6');
    },
    () => {
      base();
      R(0, 0, N, 56, '#dcd6ca');
      vidrio(14, 74, 104, 182);
      vidrio(138, 74, 104, 182);
      R(64, 74, 4, 182, '#e8e8e6');
      R(188, 74, 4, 182, '#e8e8e6');
      R(0, 56, N, 10, 'rgba(0,0,0,.3)');
    },
    zinc,
    () => {
      zinc();
      R(52, 60, 152, 196, '#7c8890');
      for (let y = 60; y < 256; y += 14) {
        R(52, y, 152, 3, '#58636a');
      }

      noTint(52, 60, 152, 196);
    },
    () => {
      base('#cfd6d8');
      for (let x = 0; x < N; x += 64) {
        vidrio(x + 3, 8, 58, 196);
      }

      R(0, 208, N, 48, '#8d9aa0');
    },
    () => {
      base();
      for (let i = 0; i < 9; i++) {
        R(Math.random() * N, 0, 3, N, 'rgba(80,60,40,.05)');
      }

      R(0, 246, N, 10, 'rgba(60,50,40,.12)');
    },
    () => {
      base('#e4e0d8');
      for (let i = 0; i < 60; i++) {
        R(
          Math.random() * N,
          Math.random() * N,
          10 + Math.random() * 40,
          6 + Math.random() * 24,
          `rgba(${Math.random() < 0.5 ? '70,60,50' : '255,250,240'},.09)`,
        );
      }
    },
    tabla,
    () => {
      zinc();
      R(0, 0, N, N, 'rgba(150,110,80,.12)');
    },
  ];

  D.forEach((f, l) => {
    g.clearRect(0, 0, N, N);
    m.fillStyle = '#000';
    m.fillRect(0, 0, N, N);
    f();
    const a = g.getImageData(0, 0, N, N).data;
    const b = m.getImageData(0, 0, N, N).data;
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const s = ((N - 1 - y) * N + x) * 4;
        const d = (l * N * N + y * N + x) * 4;
        buf[d] = a[s];
        buf[d + 1] = a[s + 1];
        buf[d + 2] = a[s + 2];
        buf[d + 3] = b[s];
      }
    }
  });
  const t = new THREE.DataArrayTexture(buf, N, N, CAPAS);
  t.format = THREE.RGBAFormat;
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = ciudad.aniso;
  t.needsUpdate = true;
  return t;
}

export const noche = { value: 0 };

export function materialEdificios() {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true });
  const tex = { value: texturaFachadas() };
  m.onBeforeCompile = s => {
    s.uniforms.fac = tex;
    s.uniforms.noche = noche;
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 fu; varying vec3 vF;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvF=fu;');
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        '#include <common>\nuniform mediump sampler2DArray fac; uniform float noche; varying vec3 vF; float hz(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}',
      )
      .replace(
        '#include <color_fragment>',
        'vec4 tx=texture(fac,vec3(vF.xy,floor(vF.z+.5))); diffuseColor.rgb*=mix(tx.rgb*vColor,tx.rgb,tx.a);',
      )
      .replace(
        '#include <emissivemap_fragment>',
        '{float L=floor(vF.z+.5); vec2 q=floor(vF.xy); float on=step(.52,hz(q+floor(vColor.rg*91.))); if(L!=1.&&L!=9.) totalEmissiveRadiance+=tx.a*on*noche*vec3(1.,.72,.38)*(.35+tx.b*1.4);}',
      );
  };

  return m;
}
