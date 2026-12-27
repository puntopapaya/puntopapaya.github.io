// La tocata: banda y público en movimiento.
import { altura } from '../ciudad/relieve.js';
import { THREE } from '../nucleo/motor3d.js';
import { Pieza } from '../nucleo/pieza.js';
import { mezclar, PI } from '../nucleo/utilidades.js';
import { crearFamilias } from './familias.js';
import { FORMACION } from './formacion.js';
import { bateria, micro } from './instrumentos.js';
import { ESC, GIRO, lugar, malla, mat, piso } from './lugar.js';

const PUB = { x: 7, z: 53 }; // centro de la banda y del público
const BOCA = [0.12, 0.17]; // alto y profundidad de la boca desde el hueso de la cabeza

// brazos: dobla el codo para que la mano llegue justo al punto (en el espacio del torso)
const v1 = new THREE.Vector3();
const v2 = new THREE.Vector3();
const v3 = new THREE.Vector3();
const q1 = new THREE.Quaternion();
const q2 = new THREE.Quaternion();
const m1 = new THREE.Matrix4();

function mano(p, i, x, y, z) {
  const s = i === 2 ? -1 : 1;
  const A = p.L[i];
  const C = p.R[i];
  const a = C.position.length();
  const b = 0.27;
  v1.set(x, y, z).sub(A.position);
  const d = Math.min(v1.length(), (a + b) * 0.995);
  v1.normalize();
  const c = Math.max(-1, Math.min(1, (a * a + d * d - b * b) / (2 * a * d)));
  v2.set(s * 0.75, -0.75, -0.35);
  v2.addScaledVector(v1, -v2.dot(v1)).normalize();
  v3.copy(v1)
    .multiplyScalar(c * a)
    .addScaledVector(v2, Math.sqrt(1 - c * c) * a); // codo
  v2.copy(v1).multiplyScalar(d).sub(v3).normalize();
  q1.setFromUnitVectors(v1.copy(C.position).normalize(), v3.normalize());
  A.quaternion.copy(q1);
  q2.setFromUnitVectors(v1.set(s * 0.1, -0.995, 0.04).normalize(), v2.applyQuaternion(q1.invert()));
  C.quaternion.copy(q2);
}

function enTorso(p, o, x, y, z) {
  p.tr.updateWorldMatrix(true, false);
  o.updateWorldMatrix(true, false);
  return v3.set(x, y, z).applyMatrix4(m1.copy(p.tr.matrixWorld).invert().multiply(o.matrixWorld));
}

function agarra(p, i, o, x, y, z) {
  const v = enTorso(p, o, x, y, z);
  mano(p, i, v.x, v.y, v.z);
}

export function crearTocata(escena, crearPersona, animar, nFam) {
  const familias = crearFamilias(escena, crearPersona, animar, nFam);

  const banda = FORMACION.map(([x, z, k, o, ins], i) => {
    const p = crearPersona(300 + i * 8, o);
    const y = piso();
    [p.x, p.z] = lugar(x, z);
    p.y = y + (k === 'bateria' ? 0.04 : 0);
    p.a = PI + GIRO + x * 0.045;
    p.k = k;
    p.fase = i * 1.3;
    if (ins) {
      const m = (p.ins = new THREE.Mesh(ins().geo(), mat));
      m.castShadow = true;
      if (k === 'guitarra' || k === 'bajo') {
        m.position.set(-0.05, 0.04, 0.2);
        m.rotation.set(0.05, -0.12, 0.4);
        m.scale.setScalar(0.92);
        p.tr.add(m);
      } else {
        m.position.set(0, BOCA[0], BOCA[1]);
        m.rotation.x = -0.06;
        if (k === 'trombon') {
          m.scale.x = -1;
        }

        p.cab.add(m);
      }
    }

    if (k === 'bateria' || k === 'voz') {
      const m = (p.ins = malla(k === 'voz' ? micro() : bateria(), escena, 'paseo'));
      const [mx, mz] = lugar(x, z - (k === 'voz' ? 0.36 : 0));
      m.position.set(mx, p.y, mz);
      m.rotation.y = GIRO;
    }

    if (k === 'bateria') {
      for (const j of [2, 3]) {
        const q = new Pieza();
        q.cil(0.011, 0.008, 0.4, 0, -0.66, 0.03, '#e2c08a', 6);
        const m = new THREE.Mesh(q.geo(), mat);
        p.R[j].add(m);
      }
    }

    return p;
  });

  const publico = [];
  return {
    banda,
    publico,
    familias,
    juntar(L) {
      publico.length = 0;
      L.forEach((p, i) => {
        const n = Math.floor(i / 2);
        const d = (((i * 7) % 5) - 2) * 0.2;
        if (i < 20) {
          p.x = PUB.x + (n - 4.5) * 2.15 + d;
          p.z = PUB.z - (i % 2 ? 7.4 : 3.6) - ((i * 3) % 4) * 0.12;
        } else {
          p.x = PUB.x + (i - 22.5) * 2.5 + d;
          p.z = PUB.z - 9.3;
        }

        p.a = Math.atan2(ESC.x - p.x, ESC.z - p.z);
        p.vv = 0;
        p.q = null;
        p.y = altura(p.x, p.z);
        p.salto = (i * 5) % 3;
        p.g.visible = true;
        p.borde.visible = true;
        publico.push(p);
      });
    },
    soltar() {
      for (const p of publico) {
        p.y = undefined;
        p.q = null;
      }

      publico.length = 0;
    },
    mover(dt, t, J) {
      familias.mover(dt, t, J);
      const b = t * 2 * PI * 1.9; // pulso
      for (const p of banda) {
        p.vv = 0;
        animar(p, dt);
        const s = Math.sin(b + p.fase);
        const r = Math.sin(b * 2);
        p.g.position.y = p.y + (p.k === 'bateria' ? -0.22 : Math.max(0, s) * 0.05);
        p.g.rotation.y =
          p.a + Math.sin(t * 0.7 + p.fase) * (p.k === 'voz' || p.k === 'bateria' ? 0.05 : 0.13);
        p.tr.rotation.x = 0.08 + s * 0.07;
        p.cab.rotation.x = Math.max(0, Math.sin(b)) * 0.28;
        const m = p.ins;
        if (p.k === 'guitarra' || p.k === 'bajo') {
          agarra(p, 2, m, 0.03, r * 0.075, 0.1);
          agarra(p, 3, m, (p.k === 'bajo' ? 0.5 : 0.43) + Math.sin(t * 0.9 + p.fase) * 0.07, -0.03, 0.05);
        } else if (p.k === 'voz') {
          agarra(p, 2, m, 0.02, 1.36, 0);
          const g = Math.max(0, Math.sin(t * 0.9));
          mano(p, 3, 0.42 + g * 0.08, 0.12 + g * 0.5, 0.28);
        } else if (p.k === 'bateria') {
          p.cab.rotation.x *= 0.4;
          agarra(p, 2, m, 0.24, 1.12 + s * 0.09, -0.2);
          agarra(p, 3, m, -0.34, 0.98 - r * 0.08, -0.12);
          p.L[0].rotation.x = p.L[1].rotation.x = -1.3;
          p.R[0].rotation.x = p.R[1].rotation.x = 1.3;
        } else {
          p.cab.rotation.set(-0.05 + s * 0.05, 0, 0);
          if (p.k === 'trombon') {
            agarra(p, 3, m, -0.05, -0.03, 0.1);
            agarra(p, 2, m, 0.03, -0.13, 0.27 + Math.sin(b / 2) * 0.06);
          } else {
            agarra(p, 2, m, -0.03, -0.02, 0.24);
            agarra(p, 3, m, 0.03, -0.06, 0.19);
          }
        }
      }

      for (const p of publico) {
        p.vv = 0;
        animar(p, dt);
        const s = Math.abs(Math.sin(b / 2 + p.id));
        if (p.salto === 0) {
          p.g.position.y += s * 0.16;
          for (const i of [2, 3]) {
            p.L[i].rotation.x = mezclar(p.L[i].rotation.x, -2.7 + s * 0.3, 0.3);
            p.R[i].rotation.x = -0.35;
          }
        } else if (p.salto === 1) {
          p.g.position.y += s * 0.05;
          p.L[3].rotation.x = mezclar(p.L[3].rotation.x, -2.4 + s * 0.4, 0.3);
          p.R[3].rotation.x = -0.3 - s * 0.3;
        } else {
          p.g.rotation.y = p.a + Math.sin(b / 4 + p.id) * 0.18;
        }
      }
    },
  };
}
