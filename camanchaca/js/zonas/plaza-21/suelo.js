// Suelo de la plaza.
import { detalle, malla } from '../../ciudad/suelo.js';
import { azar, THREE } from '../../nucleo/motor3d.js';

function traza(g, q, F, cerrar = 1) {
  g.beginPath();
  q.forEach((u, i) => g[i ? 'lineTo' : 'moveTo'](...F(u)));
  if (cerrar) {
    g.closePath();
  }
}

function losas(g, q, F, s, an) {
  g.save();
  traza(g, q, F);
  g.clip();
  g.fillStyle = '#c3bcae';
  g.fill();
  const [cx, cy] = F([70, 935]);
  g.translate(cx, cy);
  g.rotate(an);
  for (let i = -30; i < 30; i++) {
    for (let j = -30; j < 30; j++) {
      const v = 184 + azar(i * 7.1 + j * 3.3) * 16;
      g.fillStyle = `rgb(${v | 0},${(v - 6) | 0},${(v - 18) | 0})`;
      g.fillRect(i * 1.5 * s + 1, j * 1.5 * s + 1, 1.5 * s - 1.5, 1.5 * s - 1.5);
    }
  }

  for (let i = -9; i < 10; i++) {
    for (const e of [0, 1]) {
      const a = i * 6 * s;
      const L = 60 * s;
      g.fillStyle = '#9b5f52';
      if (e) {
        g.fillRect(-L, a - 0.55 * s, 2 * L, 1.1 * s);
      } else {
        g.fillRect(a - 0.55 * s, -L, 1.1 * s, 2 * L);
      }

      g.fillStyle = '#7f7b74';
      if (e) {
        g.fillRect(-L, a - 0.4 * s, 2 * L, 0.8 * s);
      } else {
        g.fillRect(a - 0.4 * s, -L, 0.8 * s, 2 * L);
      }
    }
  }

  g.restore();
}

function pasto(g, q, F, s) {
  g.save();
  traza(g, q, F);
  g.fillStyle = '#546f35';
  g.fill();
  g.clip();

  const b = q.reduce(
    (a, [x, z]) => [Math.min(a[0], x), Math.max(a[1], x), Math.min(a[2], z), Math.max(a[3], z)],
    [1e9, -1e9, 1e9, -1e9],
  );

  for (let i = 0; i < 1100; i++) {
    const [x, y] = F([b[0] + azar(i + b[0]) * (b[1] - b[0]), b[2] + azar(i * 1.7 + b[2]) * (b[3] - b[2])]);
    g.fillStyle = ['rgba(125,155,78,.5)', 'rgba(72,98,46,.5)', 'rgba(150,140,90,.25)'][i % 3];
    g.fillRect(x, y, 2 + (i % 7), 2 + (i % 4));
  }

  g.restore();
  traza(g, q, F);
  g.strokeStyle = '#dedacf';
  g.lineWidth = 0.3 * s;
  g.stroke();
}

function raya(g, F, s, w, c, q) {
  traza(g, q, F, 0);
  g.strokeStyle = c;
  g.lineWidth = w * s;
  g.stroke();
}

/** Plaza y vereda de J. J. Pérez. */
function pintarPlaza21(pano) {
  pano(-10, 895, 120, 2048, (g, s, F) => {
    g.lineJoin = 'round';
    losas(g, [
      [48, 899], [96, 899.5], [96, 914], [96.5, 965], [92, 966], [75, 953], [60, 943.5], [48, 938.5],
    ], F, s, 0.55); // plaza y vereda de J. J. Pérez
    g.save();
    traza(g, [
      [48, 903.6], [96.5, 905.4], [96.5, 912.6], [48, 910.6],
    ], F);
    g.fillStyle = '#6f6d6a';
    g.fill();
    g.restore();
    raya(g, F, s, 0.25, '#d9b13b', [
      [48, 903.7],
      [96, 905.5],
    ]);
    raya(g, F, s, 0.25, '#e4e0d4', [
      [48, 910.6],
      [96, 912.5],
    ]);
    losas(g, [
      [30, 899], [36.4, 899], [36.4, 932], [31, 929], [30, 920],
    ], F, s, 0);
    g.save();
    traza(g, [
      [36.4, 896], [48, 896], [48, 939], [36.4, 932.5],
    ], F);
    g.fillStyle = '#8b8883';
    g.fill();
    g.clip();
    for (let i = 0; i < 60; i++) {
      for (let j = 0; j < 18; j++) {
        const v = 128 + azar(i * 3.1 + j * 9.7) * 26;
        g.fillStyle = `rgb(${v | 0},${(v - 2) | 0},${(v - 6) | 0})`;
        const [x, y] = F([36.4 + j * 0.7 + (i & 1) * 0.35, 896 + i * 0.74]);
        g.fillRect(x + 0.5, y + 0.5, 0.7 * s - 1, 0.74 * s - 1);
      }
    }

    g.restore();
    pasto(g, [
      [-3, 897.6], [29.6, 897.6], [29.6, 925], [18, 920],
    ], F, s);
    pasto(g, [
      [59, 916], [91, 917], [91, 953], [84, 949],
    ], F, s);
    {
      const [x, y] = F([66, 927]);
      g.fillStyle = '#c9c3b6';
      g.beginPath();
      g.arc(x, y, 8.6 * s, 0, 7);
      g.fill();
      traza(g, [
        [66, 927], [56, 921], [53, 927], [62, 933],
      ], F);
      g.fill();
    }

    // plazoleta de la boya
    losas(g, [
      [27, 951], [44, 958.5], [57, 967], [52.5, 990], [38, 984], [27, 984],
    ], F, s, 0);
    {
      const [x, y] = F([41, 971.5]);
      for (const [r, c] of [
        [9.6, '#8b857a'],
        [8.8, '#bdb6a8'],
      ]) {
        g.fillStyle = c;
        g.beginPath();
        g.arc(x, y, r * s, 0, 7);
        g.fill();
      }
    }

    losas(g, [
      [-10, 936], [-2, 938], [6, 941], [26, 951], [26, 958], [5, 941.8], [-10, 946],
    ], F, s, 0.7);
    pasto(g, [
      [8, 938], [27, 946.6], [27, 949], [9, 941],
    ], F, s);
  });
}

/** Patio del colegio. */
function pintarPatioColegio(pano) {
  pano(105, 915, 100, 1024, (g, s, F) => {
    g.fillStyle = '#a7a096';
    traza(g, [
      [119, 929], [201, 933], [201, 999], [164, 999], [164, 997], [130, 996], [120, 984],
    ], F);
    g.fill();

    const k = (x, z, w, d, c) => {
      g.fillStyle = c;
      const [a, b] = F([x, z]);
      g.fillRect(a, b, w * s, d * s);
    };

    const l = (x, z, w, d) => {
      g.strokeStyle = '#f1f1ec';
      g.lineWidth = 0.14 * s;
      const [a, b] = F([x, z]);
      g.strokeRect(a, b, w * s, d * s);
    };

    k(121, 955, 40, 32, '#2f8478');
    k(131, 961, 28, 16, '#2c5fae');
    l(132, 962, 26, 14);
    l(132, 962, 13, 14);
    l(132, 966.5, 5, 5);
    l(153, 966.5, 5, 5);
    {
      const [x, y] = F([145, 969]);
      g.beginPath();
      g.arc(x, y, 1.8 * s, 0, 7);
      g.stroke();
    }

    k(121, 931, 40, 22, '#c9b79a');
    k(195, 928, 6, 70, '#b7a688');
  });
}

/** Estacionamiento del hotel. */
function pintarEstacionamientoHotel(pano) {
  pano(-90, 860, 90, 1024, (g, s, F) => {
    traza(g, [
      [-62, 868], [-49, 872], [-42, 896], [-30, 914], [-12, 926], [-6, 934], [-14, 946], [-34, 930],
      [-46, 926], [-56, 900],
    ], F);
    g.fillStyle = '#6a6866';
    g.fill();
    g.strokeStyle = '#e4e2da';
    g.lineWidth = 0.14 * s;
    for (let i = 0; i < 17; i++) {
      const t = i / 16;
      const a = [-49 + t * 15, 876 + t * 38];
      const r = 0.42;
      g.beginPath();
      g.moveTo(...F(a));
      g.lineTo(...F([a[0] - 5 * Math.cos(r), a[1] + 5 * Math.sin(r)]));
      g.stroke();
    }
  });
}

// pavimentos: losas claras con franjas en diagonal, césped, canchas del colegio, terraza y paseo verde
export function suelo(escena, nitidez) {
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
      detalle(
        new THREE.MeshLambertMaterial({
          map: t,
          alphaTest: 0.5,
          polygonOffset: true,
          polygonOffsetFactor: -2,
          polygonOffsetUnits: -8,
        }),
      ),
    );

    m.position.y = 0.04;
    m.receiveShadow = true;
    escena.add(m);
  };

  pintarPlaza21(pano);
  pintarPatioColegio(pano);
  pintarEstacionamientoHotel(pano);
}
