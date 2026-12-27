// Insignias y nombres de cada marca.
import { THREE } from '../nucleo/motor3d.js';
import { carroceria } from './carroceria.js';
import { ficha, MODELOS } from './catalogo.js';

// insignias: una lámina con el símbolo de cada marca y el nombre de cada modelo
const MARCAS = ['Mazda', 'Toyota', 'Nissan', 'Honda', 'Dodge'];

const marca = n => MARCAS.findIndex(m => n.startsWith(m));
const modelo = n => n.slice(MARCAS[marca(n)].length + 1); // la marca ya va en el símbolo

const SIM = [
  // símbolos simples en un cuadro de 100 x 100
  g => {
    g.beginPath();
    g.ellipse(50, 50, 44, 36, 0, 0, 7);
    g.stroke();
    g.beginPath();
    g.moveTo(8, 42);
    g.quadraticCurveTo(38, 40, 50, 66);
    g.quadraticCurveTo(62, 40, 92, 42);
    g.stroke();
  },
  g => {
    for (const [x, y, a, b] of [
      [50, 50, 45, 32],
      [50, 38, 28, 13],
      [50, 50, 12, 31],
    ]) {
      g.beginPath();
      g.ellipse(x, y, a, b, 0, 0, 7);
      g.stroke();
    }
  },
  g => {
    g.beginPath();
    g.arc(50, 50, 38, 0, 7);
    g.stroke();
    g.fillRect(2, 39, 96, 22);
    g.fillStyle = '#20262a';
    g.font = '700 18px Montserrat,Arial';
    g.textAlign = 'center';
    g.fillText('NISSAN', 50, 57);
  },
  g => {
    g.beginPath();
    g.roundRect(10, 14, 80, 72, 14);
    g.stroke();
    g.beginPath();
    g.moveTo(28, 24);
    g.lineTo(34, 76);
    g.moveTo(72, 24);
    g.lineTo(66, 76);
    g.moveTo(31, 50);
    g.lineTo(69, 50);
    g.lineWidth = 11;
    g.stroke();
  },
  g => {
    g.font = '900 28px Arial';
    g.fillText('DODGE', 0, 60, 74);
    g.fillStyle = '#c9252b';
    for (const x of [78, 89]) {
      g.beginPath();
      g.moveTo(x + 5, 38);
      g.lineTo(x + 12, 38);
      g.lineTo(x + 5, 62);
      g.lineTo(x - 2, 62);
      g.fill();
    }
  },
];

// altura del símbolo adelante y atrás, su tamaño y dónde va el nombre
const LUGARES = {
  demio: { frente: 0.59, cola: 0.8, logo: 0.2, nombre: [-0.3, 0.73] },
  demio2: { frente: 0.715, cola: 0.8, logo: 0.2, nombre: [-0.3, 0.73] },
  cube: { frente: 0.735, cola: 0.8, logo: 0.2, nombre: [-0.3, 0.84] },
  hilux: { frente: 0.85, cola: 1, logo: 0.2, nombre: [-0.5, 1] },
  vitz: { frente: 0.655, cola: 0.87, logo: 0.17, nombre: [-0.36, 0.82] },
  fit: { frente: 0.635, cola: 0.9, logo: 0.17, nombre: [-0.36, 0.84] },
  note: { frente: 0.645, cola: 0.86, logo: 0.17, nombre: [-0.36, 0.8] },
  patrulla: { frente: 0.72, cola: 0.94, logo: 0.2, nombre: [-0.5, 0.94] },
};

let mI;
const GI = {};
const AI = 1024;
const celI = i => [(i % 8) * 128, Math.floor(i / 8) * 128];

export function insignia(i) {
  if (!mI) {
    const c = document.createElement('canvas');
    c.width = c.height = AI;
    const g = c.getContext('2d');
    SIM.forEach((f, k) => {
      const [x, y] = celI(k);
      g.save();
      g.translate(x + 8, y + 8);
      g.scale(1.12, 1.12);
      for (const [col, w] of [
        ['#2a3034', 14],
        ['#eef1f2', 8],
      ]) {
        g.fillStyle = g.strokeStyle = col;
        g.lineWidth = w;
        g.save();
        f(g);
        g.restore();
      }

      g.restore();
    });
    MODELOS.forEach((m, k) => {
      const x = (k % 4) * 256;
      const y = 256 + Math.floor(k / 4) * 56;
      g.font = '800 42px Montserrat,Arial';
      g.textBaseline = 'middle';
      g.lineJoin = 'round';
      g.lineWidth = 6;
      g.strokeStyle = '#22282c';
      const t = modelo(m[0]).toUpperCase();
      g.textAlign = 'center';
      g.strokeText(t, x + 128, y + 29, 238);
      g.fillStyle = '#f2f4f4';
      g.fillText(t, x + 128, y + 29, 238);
    });
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    mI = new THREE.MeshLambertMaterial({
      map: t,
      alphaTest: 0.35,
      transparent: true,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    });
  }

  if (!GI[i]) {
    const m = ficha(i);
    const P = [];
    const U = [];
    const N_ = [];

    const quad = (x, y, z, w, h, at, u, v, uw, vh) => {
      const k = at ? -1 : 1;

      const q = [
        [-w / 2, -h / 2, 0, 1],
        [w / 2, -h / 2, 1, 1],
        [w / 2, h / 2, 1, 0],
        [-w / 2, h / 2, 0, 0],
      ];

      for (const j of [0, 1, 2, 0, 2, 3]) {
        const [X, Y, a_, b_] = q[j];
        P.push(x + X * k, y + Y, z);
        U.push((u + a_ * uw) / AI, 1 - (v + b_ * vh) / AI);
        N_.push(0, 0, k);
      }
    };

    // el frente y la cola tienen curvas: cada lámina se apoya justo sobre la carrocería
    const malla = new THREE.Mesh(carroceria(i, '#ffffff'), new THREE.MeshBasicMaterial());
    const rayo = new THREE.Raycaster();
    const apoyo = (x, y, h, lado) =>
      Math.max(
        ...[-0.35, 0, 0.35].map(k => {
          rayo.set(new THREE.Vector3(x, y + k * h, lado * 5), new THREE.Vector3(0, 0, -lado));
          return (rayo.intersectObject(malla)[0]?.point.z ?? 0) * lado;
        }),
      ) *
        lado +
      lado * 0.008;

    const [u, v] = celI(marca(m.n));
    const L = LUGARES[m.f];
    quad(0, L.frente, apoyo(0, L.frente, L.logo, 1), L.logo, L.logo, 0, u, v, 128, 128);
    quad(0, L.cola, apoyo(0, L.cola, L.logo, -1), L.logo, L.logo, 1, u, v, 128, 128);
    const [x, y] = L.nombre;
    quad(
      x,
      y,
      apoyo(x, y, 0.05, -1),
      0.26,
      0.057,
      1,
      (i % 4) * 256,
      256 + Math.floor(i / 4) * 56,
      256,
      56,
    );

    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(N_, 3));
    GI[i] = g;
  }

  return new THREE.Mesh(GI[i], mI);
}
