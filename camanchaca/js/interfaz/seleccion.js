// Portada: elegir personaje.
import { hc, ponerHora } from '../ambiente/hora.js';
import { altura } from '../ciudad/relieve.js';
import { ajustar, luzAmbiente, cam, cielo, sol } from '../nucleo/escena.js';
import { partida } from '../nucleo/estado.js';
import { $ } from '../nucleo/utilidades.js';
import { ELENCO } from '../personajes/elenco.js';
import { crearVitrina } from './vitrina.js';

try {
  partida.quien = +localStorage.getItem('camanchaca-quien') | 0;
  if (!ELENCO[partida.quien]) {
    partida.quien = 0;
  }
} catch {}

export function tomar(i) {
  partida.quien = i;
  ELENCO.forEach((e, k) => {
    if (e.p) {
      e.p.g.visible = false;
    }

    document.querySelectorAll('#elenco button')[k].setAttribute('aria-pressed', k === i);
  });
  partida.yo = ELENCO[i].p;
  nombrar(i);
  vit?.elegir(i);
  try {
    localStorage.setItem('camanchaca-quien', i);
  } catch {}
}

document.querySelectorAll('#elenco button').forEach((b, i) => (b.onclick = () => tomar(i)));

$('#elenco').onkeydown = e => {
  const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
  if (!d) {
    return;
  }

  e.preventDefault();
  const n = (partida.quien + d + ELENCO.length) % ELENCO.length;
  tomar(n);
  document.querySelectorAll('#elenco button')[n].focus();
};

// en el inicio, el elegido posa delante de la cámara
let vit = null;

function nombrar(i) {
  const b = document.querySelectorAll('#elenco button')[i];
  $('#ficha b').textContent = b.querySelector('b').textContent;
  $('#ficha span').textContent = b.querySelector('span').textContent;
}

// portada: atardecer detrás de la Torre Reloj, con la cámara acercándose despacio
export function portada(t) {
  const an = innerWidth > innerHeight;
  const k = 0.78 + 0.2 * Math.sin(t / 9000);
  const x = 37 - 1.2 * k;
  const z = 14 + 1.8 * k;
  const y = altura(37, 14) + 1.15 + 0.1 * k;
  cam.position.set(x, y, z);
  cam.lookAt(an ? 4.4 : 4, y + (an ? 7.4 : 1.2), an ? -2.6 : -2);
  if (cam.fov !== (an ? 44 : 50)) {
    cam.fov = an ? 44 : 50;
    cam.updateProjectionMatrix();
  }

  if (!portada.on) {
    portada.on = 1;
    ponerHora();
    const u = cielo.material.uniforms;
    if (partida.modo !== 'noche') {
      u.s.value.set(-0.79, partida.modo === 'dia' ? 0.55 : 0.17, -0.61).normalize();
      hc.set(-0.25, partida.modo === 'dia' ? 0.7 : 0.34, 0.95).normalize();
    }

    if (partida.modo === 'sunset') {
      sol.color.set('#ffb070');
      sol.intensity = 3.6;
      luzAmbiente.color.set('#a9b6d2');
      luzAmbiente.intensity = 1.35;
    }
  }
}

// ilustración de cada personaje para elegirlo por la cara
export function fotos() {
  vit = crearVitrina(document.querySelectorAll('#elenco button'), $('#carta'));
  ajustar();
}

// al empezar a jugar, las ilustraciones dejan la memoria libre
export function soltarVitrina() {
  vit?.soltar();
  vit = null;
}
