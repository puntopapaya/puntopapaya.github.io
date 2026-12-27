// Insignias y nombres de cada marca.
import { THREE } from '../nucleo/motor3d.js';
import { F, ficha, gen, MODELOS } from './catalogo.js';

// insignias: una lámina con el símbolo de cada marca y el nombre de cada modelo
const MARCAS = [
  'Mazda',
  'Toyota',
  'Nissan',
  'Honda',
  'Suzuki',
  'Kia',
  'Hyundai',
  'Renault Samsung',
  'Dodge',
  'Chevrolet',
  'Ford',
  'Infiniti',
  'Acura',
  'Scion',
];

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
    g.beginPath();
    g.moveTo(88, 34);
    g.lineTo(50, 8);
    g.lineTo(14, 34);
    g.lineTo(66, 66);
    g.lineTo(50, 78);
    g.lineTo(28, 62);
    g.lineTo(12, 68);
    g.lineTo(50, 94);
    g.lineTo(88, 66);
    g.lineTo(36, 34);
    g.lineTo(50, 24);
    g.lineTo(72, 40);
    g.closePath();
    g.fill();
  },
  g => {
    g.beginPath();
    g.ellipse(50, 50, 47, 28, 0, 0, 7);
    g.stroke();
    g.font = '900 34px Arial';
    g.textAlign = 'center';
    g.fillText('KIA', 50, 62);
  },
  g => {
    g.beginPath();
    g.ellipse(50, 50, 46, 30, 0, 0, 7);
    g.stroke();
    g.lineWidth = 10;
    g.beginPath();
    g.moveTo(38, 26);
    g.quadraticCurveTo(36, 56, 26, 72);
    g.moveTo(74, 28);
    g.quadraticCurveTo(64, 46, 62, 74);
    g.moveTo(33, 54);
    g.quadraticCurveTo(50, 40, 67, 48);
    g.stroke();
  },
  g => {
    g.beginPath();
    g.ellipse(50, 50, 46, 30, 0, 0, 7);
    g.stroke();
    g.beginPath();
    g.moveTo(6, 54);
    g.bezierCurveTo(34, 24, 62, 78, 94, 46);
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
  g => {
    g.fillStyle = '#d9a92f';
    g.beginPath();
    for (const q of [
      [2, 62], [10, 38], [36, 38], [36, 28], [70, 28], [68, 38], [98, 38], [90, 62], [64, 62], [64, 72],
      [30, 72], [32, 62],
    ]) {
      g.lineTo(...q);
    }

    g.closePath();
    g.fill();
    g.lineWidth = 4;
    g.stroke();
  },
  g => {
    g.fillStyle = '#1d4a9c';
    g.beginPath();
    g.ellipse(50, 50, 47, 25, 0, 0, 7);
    g.fill();
    g.lineWidth = 4;
    g.stroke();
    g.fillStyle = '#fff';
    g.font = 'italic 700 32px Georgia';
    g.textAlign = 'center';
    g.fillText('Ford', 50, 60);
  },
  g => {
    g.beginPath();
    g.ellipse(50, 50, 45, 27, 0, 1.9, 7.5);
    g.stroke();
    g.beginPath();
    g.moveTo(34, 78);
    g.lineTo(50, 34);
    g.lineTo(66, 78);
    g.stroke();
  },
  g => {
    g.beginPath();
    g.ellipse(50, 50, 40, 38, 0, 0, 7);
    g.stroke();
    g.beginPath();
    g.moveTo(32, 80);
    g.lineTo(46, 20);
    g.moveTo(68, 80);
    g.lineTo(54, 20);
    g.moveTo(38, 60);
    g.lineTo(62, 60);
    g.stroke();
  },
  g => {
    g.beginPath();
    g.ellipse(50, 50, 47, 26, 0, 0, 7);
    g.stroke();
    g.font = '900 24px Arial';
    g.textAlign = 'center';
    g.fillText('SCION', 50, 59);
  },
];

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
    const s = F[m.f];
    const a = m.l / 2;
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

    const b = marca(m.n);
    const bk = s.mal || s.belt + s.sub;
    const [u, v] = celI(b);
    const at = m.f === 'pick' ? 0.98 : s.mal ? bk - 0.22 : 0.98;
    const zt = -a - 0.075;
    const D = gen(i);
    if (D) {
      quad(
        0,
        D === 'dj' ? 0.59 : D === 'cu' ? 0.735 : D === 'hx' ? 0.85 : 0.715,
        a + (D === 'de' ? 0 : 0.03),
        0.2,
        0.2,
        0,
        u,
        v,
        128,
        128,
      );
      quad(0, D === 'hx' ? 1.0 : 0.8, -a - 0.01, 0.2, 0.2, 1, u, v, 128, 128);
      quad(
        D === 'hx' ? -0.5 : -0.3,
        D === 'cu' ? 0.84 : D === 'hx' ? 1.0 : 0.73,
        -a - (D === 'cu' || D === 'hx' ? 0.02 : 0.004),
        0.22,
        0.048,
        1,
        (i % 4) * 256,
        256 + Math.floor(i / 4) * 56,
        256,
        56,
      );
    } else {
      quad(0, s.nar - 0.1, a + 0.1, 0.31, 0.31, 0, u, v, 128, 128);
      quad(0, at, zt, 0.31, 0.31, 1, u, v, 128, 128);
      quad(
        -0.49,
        s.mal && m.f !== 'pick' ? bk - 0.42 : 0.87,
        zt,
        0.6,
        0.131,
        1,
        (i % 4) * 256,
        256 + Math.floor(i / 4) * 56,
        256,
        56,
      );
    }

    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(N_, 3));
    GI[i] = g;
  }

  return new THREE.Mesh(GI[i], mI);
}
