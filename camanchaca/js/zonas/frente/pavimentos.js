// Pavimentos del frente de mar.
import { malla } from '../../ciudad/suelo.js';
import { conGranoSuelo } from '../../ciudad/texturas.js';
import { azar, THREE } from '../../nucleo/motor3d.js';
import { PI } from '../../nucleo/utilidades.js';
import { banda, C0, en, FILA, PLAZA, sZ } from './base.js';

/** Pavimentos. */
export function pavimentosFrente(escena, nitidez) {
  for (const [ox, oz] of [
    [384, 1346],
    [440, 1440],
    [500, 1520],
  ]) {
    const n = 2048;
    const tam = 100;
    const s = n / tam;
    const c = document.createElement('canvas');
    c.width = c.height = n;
    const g = c.getContext('2d');
    const F = (x, z) => [(x - ox) * s, (z - oz) * s];

    const tz = q => {
      g.beginPath();
      q.forEach((u, i) => g[i ? 'lineTo' : 'moveTo'](...F(...u)));
    };

    const area = (q, col) => {
      tz(q);
      g.closePath();
      g.fillStyle = col;
      g.fill();
    };

    const raya = (q, w, col, d) => {
      tz(q);
      g.strokeStyle = col;
      g.lineWidth = w * s;
      g.setLineDash(d ? d.map(v => v * s) : []);
      g.stroke();
      g.setLineDash([]);
    };

    const arco = (r, a, b, w, col) => {
      g.beginPath();
      g.arc(...F(...C0), r * s, a, b);
      g.strokeStyle = col;
      g.lineWidth = w * s;
      g.stroke();
    };

    const pasto = (q, k) => {
      g.save();
      tz(q);
      g.closePath();
      g.fillStyle = '#688a3f';
      g.fill();
      g.clip();
      const X = q.map(u => u[0]);
      const Z = q.map(u => u[1]);
      const x0 = Math.min(...X);
      const z0 = Math.min(...Z);
      const w = Math.max(...X) - x0;
      const d = Math.max(...Z) - z0;
      for (let i = 0; i < 2200; i++) {
        g.fillStyle = ['rgba(120,150,75,.45)', 'rgba(66,92,42,.45)', 'rgba(128,112,70,.28)'][i % 3];
        const [a, b] = F(x0 + azar(i + k) * w, z0 + azar(i * 1.7 + k) * d);
        g.fillRect(a, b, 3 + (i % 8), 3 + (i % 5));
      }

      g.restore();
    };

    // vereda y antejardines del frente de casas, y las dos esquinas de Bonilla
    area([...banda(1468, 1594, 3.7), ...banda(1468, 1594, FILA).reverse()], '#bdb7aa');
    for (let a = sZ(1468); a < sZ(1594); a += 1.6) {
      const p = en(a, 3.7);
      const q = en(a, FILA);
      raya(
        [
          [p.x, p.z],
          [q.x, q.z],
        ],
        0.03,
        'rgba(90,84,74,.5)',
      );
    }

    raya(banda(1468, 1594, 6.4), 0.03, 'rgba(90,84,74,.5)');
    area([...banda(1484, 1592, FILA), ...banda(1484, 1592, FILA + 16).reverse()], '#a39a8b');
    // plaza
    g.save();
    tz(PLAZA);
    g.closePath();
    g.clip();
    area(PLAZA, '#c9c0ae');
    pasto([
      [404, 1361], [486, 1361], [486, 1450], [470, 1450], [462, 1432], [440, 1390], [428, 1378],
    ], 3);
    {
      const [a, b] = F(...C0);
      g.beginPath();
      g.arc(a, b, 20.5 * s, 0, 7);
      g.fillStyle = '#a9a294';
      g.fill();
      for (let r = 4; r < 20; r += 2.6) {
        arco(r, 0, 7, 0.05, 'rgba(70,64,56,.55)');
      }

      for (let i = 0; i < 24; i++) {
        const t = (i * PI) / 12;
        raya(
          [
            [C0[0] + Math.cos(t) * 4, C0[1] + Math.sin(t) * 4],
            [C0[0] + Math.cos(t) * 20, C0[1] + Math.sin(t) * 20],
          ],
          0.05,
          'rgba(70,64,56,.5)',
        );
      }

      arco(20.5, 0, 7, 0.4, '#e9e6dd');
      arco(12.2, 0, 7, 0.22, '#8f5a4a');
      arco(16.8, 0, 7, 0.5, '#b9afa0');
    }

    for (const q of [
      [C0, [483, 1368]],
      [C0, [410, 1364]],
      [C0, [470, 1444]],
    ]) {
      raya([[C0[0] + (q[1][0] - C0[0]) * 0.52, C0[1] + (q[1][1] - C0[1]) * 0.52], q[1]], 3.4, '#e9e6dd');
      raya([[C0[0] + (q[1][0] - C0[0]) * 0.5, C0[1] + (q[1][1] - C0[1]) * 0.5], q[1]], 3, '#b7ad9c');
    }

    // paseo de baldosas claras con huinchas rojas, junto a la avenida
    area([...banda(1355, 1446, 3.7), ...banda(1355, 1446, 12.4).reverse()], '#b3a68d');
    for (let a = sZ(1357); a < sZ(1445); a += 4.4) {
      for (const d of [4.4, 8.4]) {
        const q = [en(a, d), en(a + 3.8, d), en(a + 3.8, d + 3.4), en(a, d + 3.4)].map(p => [p.x, p.z]);
        area(q, '#d9d1c0');
        raya([...q, q[0]], 0.3, '#a4524a');
        for (const t of [0.25, 0.5, 0.75]) {
          const m = (i, j) => [q[i][0] + (q[j][0] - q[i][0]) * t, q[i][1] + (q[j][1] - q[i][1]) * t];
          raya([m(0, 1), m(3, 2)], 0.03, 'rgba(110,100,84,.6)');
          raya([m(0, 3), m(1, 2)], 0.03, 'rgba(110,100,84,.6)');
        }
      }
    }

    g.restore();
    // estacionamiento en diagonal de José Miguel Carrera
    area([
      [404, 1355.8], [484, 1356.2], [484, 1361.4], [406, 1361],
    ], '#4b4a4c');
    for (let x = 408; x < 482; x += 2.9) {
      raya(
        [
          [x, 1361],
          [x + 2.4, 1356.2],
        ],
        0.11,
        '#e6e4dc',
      );
    }

    raya(
      [
        [405, 1361.2],
        [484, 1361.6],
      ],
      0.35,
      '#d3cec2',
    );
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = nitidez;

    const m = new THREE.Mesh(
      malla(ox, oz, tam, 5, false),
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

    m.position.y = 0.03;
    m.receiveShadow = true;
    m.name = 'frente';
    escena.add(m);
  }
}
