// Pavimento de la plaza.
import { ciudad } from '../../ciudad/datos.js';
import { conGranoSuelo } from '../../ciudad/texturas.js';
import { LIVIANO } from '../../nucleo/aparato.js';
import { azar, THREE } from '../../nucleo/motor3d.js';
import { pisoPaseo } from '../baquedano/piso.js';
import { PRADOS } from './jardines.js';
import { X0, X1, Z0, Z1 } from './medidas.js';

// pavimentos (losa de piedra gris y tablas), en paños finos sobre el suelo
function traza(g, q, F) {
  g.beginPath();
  q.forEach((u, i) => g[i ? 'lineTo' : 'moveTo'](...F(u)));
  g.closePath();
}

function losa(g, x0, z0, w, d, s, F, paso = 1.1) {
  g.fillStyle = '#93918d';
  const [a, b] = F([x0, z0]);
  g.fillRect(a, b, w * s, d * s);
  for (let z = Math.floor(z0 / paso); z * paso < z0 + d; z++) {
    for (let x = Math.floor(x0 / paso) - 1; x * paso < x0 + w; x++) {
      const r = azar(x * 13.7 + z * 71.3);
      const v = 130 + r * 34;
      const o = (z & 1) * paso * 0.5;
      g.fillStyle = `rgb(${v | 0},${(v - 2) | 0},${(v - 5) | 0})`;
      const [X, Y] = F([x * paso + o, z * paso]);
      g.fillRect(X + 0.5, Y + 0.5, paso * s - 1, paso * s - 1);
    }
  }
}

function tablas(g, q, F, s, a = 0) {
  g.save();
  traza(g, q, F);
  g.clip();
  g.fillStyle = '#85796c';
  g.fill();
  let x0 = 1e9;
  let x1 = -1e9;
  let z0 = 1e9;
  let z1 = -1e9;
  for (const [x, z] of q) {
    x0 = Math.min(x0, x);
    x1 = Math.max(x1, x);
    z0 = Math.min(z0, z);
    z1 = Math.max(z1, z);
  }

  const [cx, cy] = F([(x0 + x1) / 2, (z0 + z1) / 2]);
  const R = (Math.hypot(x1 - x0, z1 - z0) / 2) * s;
  g.translate(cx, cy);
  g.rotate(a);
  for (let y = -R, i = 0; y < R; y += 0.24 * s, i++) {
    const v = azar(i * 3.3 + cx);
    g.fillStyle = `rgba(${v < 0.5 ? '50,40,32' : '180,165,148'},${0.06 + v * 0.16})`;
    g.fillRect(-R, y, 2 * R, 0.2 * s);
    g.fillStyle = 'rgba(35,28,22,.45)';
    g.fillRect(-R, y, 2 * R, Math.max(1, 0.035 * s));
  }

  g.restore();
}

export function pavimentos(escena, malla, nitidez) {
  const pano = (x, z, tam, n, f) => {
    const c = document.createElement('canvas');
    c.width = c.height = n;
    const g = c.getContext('2d');
    const s = n / tam;
    f(g, s, ([u, w]) => [(u - x) * s, (w - z) * s]);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = nitidez;

    const m = new THREE.Mesh(
      malla(x, z, tam, 10, false),
      conGranoSuelo(
        new THREE.MeshLambertMaterial({
          map: t,
          alphaTest: 0.5,
          polygonOffset: true,
          polygonOffsetFactor: -2,
          polygonOffsetUnits: -8,
        }),
      ),
    );

    m.position.y = 0.035;
    m.receiveShadow = true;
    escena.add(m);
  };

  const rieles = (g, F, s, pts) => {
    for (const o of [-0.55, 0.55]) {
      g.strokeStyle = '#3c3a38';
      g.lineWidth = 0.11 * s;
      g.beginPath();
      pts.forEach(([x, z], i) => {
        const a = pts[Math.max(0, i - 1)];
        const b = pts[Math.min(pts.length - 1, i + 1)];
        const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        g[i ? 'lineTo' : 'moveTo'](...F([x + ((b[1] - a[1]) / L) * o, z - ((b[0] - a[0]) / L) * o]));
      });
      g.stroke();
    }
  };

  const via = [
    [24.5, -110], [24.5, -78], [26, -68], [31, -58], [37, -47], [41, -34], [42.6, -20], [42.6, 62],
  ];

  pano(-60, -110, 180, 2048, (g, s, F) => {
    const zona = [
      [-34.5, -68.8], [15, -68.8], [15, -99], [33, -99], [33, -66.8], [58, -66.8], [58, -28], [118, -28],
      [118, -17], [57, -17], [57, 50], [112, 57], [112, 69], [56, 66], [56, 70], [35.4, 70], [35.4, 74],
      [24, 72], [-8, 66], [-34.5, 63],
    ];

    g.save();
    traza(g, zona, F);
    g.clip();
    losa(g, -60, -110, 180, 180, s, F);
    // jardines: piedra de borde, tablas en las diagonales, césped
    traza(
      g,
      [
        [X0 - 0.3, Z0 - 0.3],
        [X1 + 0.3, Z0 - 0.3],
        [X1 + 0.3, Z1 + 0.3],
        [X0 - 0.3, Z1 + 0.3],
      ],
      F,
    );
    g.save();
    g.clip();
    tablas(
      g,
      [
        [X0 - 1, Z0 - 1],
        [X1 + 1, Z0 - 1],
        [X1 + 1, Z1 + 1],
        [X0 - 1, Z1 + 1],
      ],
      F,
      s,
      0,
    );
    g.restore();
    g.save();
    traza(
      g,
      [
        [X0, -31],
        [-1.5, -14.5],
        [11.5, -14.5],
        [X1, -30],
        [X1, -23],
        [16.5, -11],
        [16.5, 3.5],
        [X1, 15],
        [X1, 22],
        [11.8, 7.8],
        [-1.8, 7.8],
        [X0, 22],
        [X0, 15],
        [-6.5, 3.5],
        [-6.5, -11],
        [X0, -24],
      ],
      F,
    );
    g.clip();
    tablas(
      g,
      [
        [X0, -31],
        [X1, -31],
        [X1, 22],
        [X0, 22],
      ],
      F,
      s,
      0,
    );
    g.restore();
    {
      const [a, b] = F([3.8, -34]);
      g.save();
      g.beginPath();
      g.arc(a, b, 9 * s, 0, 7);
      g.rect(...F([-5, -43]), 17.6 * s, 9 * s);
      g.clip();
      losa(g, -8, -44, 24, 24, s, F, 0.8);
      g.restore();
      g.strokeStyle = '#6d4d42';
      g.lineWidth = 0.35 * s;
      for (const r of [5.4, 8.4]) {
        g.beginPath();
        g.arc(a, b, r * s, 0, 7);
        g.stroke();
      }
    }

    for (const q of PRADOS) {
      g.save();
      traza(g, q, F);
      g.fillStyle = '#64803f';
      g.fill();
      g.clip();
      for (let i = 0; i < 2600; i++) {
        const [a, b] = F([X0 + azar(i + q[1][0]) * 48, Z0 + azar(i * 1.7 + q[1][1]) * 73]);
        g.fillStyle = ['rgba(120,150,75,.5)', 'rgba(70,96,45,.5)', 'rgba(125,100,65,.35)'][i % 3];
        g.fillRect(a, b, 2 + (i % 7), 2 + (i % 4));
      }

      g.restore();
    }

    {
      const [a, b] = F([-1, -10]);
      g.save();
      g.beginPath();
      g.rect(a, b, 12 * s, 12 * s);
      g.clip();
      losa(g, -1, -10, 12, 12, s, F, 0.6);
      g.fillStyle = 'rgba(240,236,226,.45)';
      g.fillRect(a, b, 12 * s, 12 * s);
      g.restore();
    }

    rieles(g, F, s, via); // tablas de la terraza nororiente
    tablas(g, [
      [34, -66.5], [47, -66.5], [57, -44], [57, -36], [52, -40],
    ], F, s, 1);
    g.restore();
  });
  pano(14, 68, 44, 640, (g, s, F) => {
    g.save();
    traza(g, [
      [16, 69.6], [36.7, 69.6], [36.7, 72], [33.2, 75.5], [33.2, 107.6], [17, 112],
    ], F);
    g.clip();
    losa(g, 14, 68, 44, 46, s, F);
    g.restore();
  }); // costado oriente del teatro
  if (ciudad.paseo) {
    pisoPaseo(pano, rieles, LIVIANO ? 512 : 1024);
  }
}
