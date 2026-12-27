// Teclado, mouse y pantalla táctil.
import { radio } from '../audio/radio.js';
import { abrir, cerrar } from '../interfaz/menu.js';
import { lienzo } from '../nucleo/escena.js';
import { jugador, palanca, teclas, partida } from '../nucleo/estado.js';
import { $, acotar } from '../nucleo/utilidades.js';
import { bajarse, saltar } from './parkour.js';

addEventListener('keydown', e => {
  if (jugador.modo === 'inicio' || !$('#cartel').hidden || /INPUT/.test(e.target.tagName)) {
    return;
  }

  if (
    ['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code) &&
    e.target.tagName !== 'BUTTON'
  ) {
    e.preventDefault();
  }

  if (!e.repeat) {
    accion(e.code);
  }

  teclas[e.code] = 1;
});

addEventListener('keyup', e => (teclas[e.code] = 0));

addEventListener('blur', () => {
  for (const k in teclas) {
    teclas[k] = 0;
  }
});

function accion(k) {
  if (k === 'Escape' || k === 'KeyH') {
    return $('#modal').hidden ? abrir() : cerrar();
  }

  if (!$('#modal').hidden || partida.mision.pausa) {
    return;
  }

  if (k === 'KeyP') {
    radio.alternar();
  }

  if (k === 'Period') {
    radio.siguiente();
  }

  if (k === 'KeyC') {
    jugador.dist = jugador.dist > 8 ? 4 : jugador.dist + 3;
  }

  if (partida.mision.fase === 'fuga') {
    partida.mision.tecla(k);
    return;
  }

  if (jugador.auto) {
    return;
  }

  if (k === 'Space') {
    if (!jugador.cansado && !jugador.sigilo) {
      saltar();
    }
  }

  if (k === 'KeyV') {
    bajarse();
  }
}

// Un dedo solo no mueve la cámara. Panel táctil: deslizar dos dedos; pellizcar acerca. Pantalla táctil: dos dedos, o uno mientras el otro lleva el círculo. Ratón: arrastrar con el botón derecho.
const dedos = new Map();
let pell = 0;
let tPad = -1e9;

function mirar(dx, dy) {
  jugador.yaw -= dx * 0.0036;
  jugador.pit = acotar(jugador.pit + dy * 0.0028, -0.35, 1.25);
  jugador.ult = performance.now();
}

const zoom = f => (jugador.dist = acotar(jugador.dist * f, 2.4, 14));

lienzo.addEventListener('contextmenu', e => e.preventDefault());

lienzo.addEventListener('pointerdown', e => {
  lienzo.focus();
  if (e.pointerType === 'mouse' && e.button !== 2) {
    return;
  }

  dedos.set(e.pointerId, [e.clientX, e.clientY]);
  pell = 0;
  try {
    lienzo.setPointerCapture(e.pointerId);
  } catch {}
});

lienzo.addEventListener('pointermove', e => {
  const a = dedos.get(e.pointerId);
  if (!a) {
    return;
  }

  const dx = e.clientX - a[0];
  const dy = e.clientY - a[1];
  a[0] = e.clientX;
  a[1] = e.clientY;
  if (e.pointerType === 'mouse') {
    return mirar(dx, dy);
  }

  if (dedos.size < 2 && !palanca.on) {
    return;
  }

  mirar((dx * 1.5) / dedos.size, (dy * 1.5) / dedos.size);
  if (dedos.size === 2) {
    const [p, q] = [...dedos.values()];
    const d = Math.hypot(p[0] - q[0], p[1] - q[1]);
    if (pell && d > 40) {
      zoom(acotar(pell / d, 0.9, 1.1));
    }

    pell = d;
  }
});

for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) {
  lienzo.addEventListener(n, e => {
    dedos.delete(e.pointerId);
    pell = 0;
  });
}

lienzo.addEventListener(
  'wheel',
  e => {
    e.preventDefault();
    const t = performance.now();
    if (e.ctrlKey) {
      return zoom(Math.exp(acotar(e.deltaY, -20, 20) * 0.012));
    }

    const rueda =
      e.deltaMode ||
      (!e.deltaX &&
        t - tPad > 500 &&
        Math.abs(e.wheelDeltaY || 0) >= 120 &&
        Math.abs(e.wheelDeltaY) % 120 === 0);

    if (rueda) {
      return zoom(e.deltaY > 0 ? 1.12 : 0.89);
    }

    tPad = t;
    mirar(-e.deltaX, -e.deltaY);
  },
  { passive: false },
);

{
  const j = $('#joy');

  const f = e => {
    const r = j.getBoundingClientRect();
    palanca.x = acotar((e.clientX - r.left - 65) / 50, -1, 1);
    palanca.y = acotar((e.clientY - r.top - 65) / 50, -1, 1);
    j.firstChild.style.transform = `translate(${palanca.x * 38}px,${palanca.y * 38}px)`;
  };

  j.onpointerdown = e => {
    palanca.on = 1;
    j.setPointerCapture(e.pointerId);
    f(e);
  };

  j.onpointermove = e => {
    if (j.hasPointerCapture(e.pointerId)) {
      f(e);
    }
  };

  j.onpointerup = j.onpointercancel = () => {
    palanca.on = palanca.x = palanca.y = 0;
    j.firstChild.style.transform = '';
  };

  document.querySelectorAll('#bot button').forEach(b => {
    if (b.dataset.k === 'ShiftLeft') {
      // al tocar, no al hacer clic: con el otro dedo en la palanca, el iPhone no avisa el clic
      b.onpointerdown = () => {
        teclas.ShiftLeft = teclas.ShiftLeft ? 0 : 1;
        b.setAttribute('aria-pressed', !!teclas.ShiftLeft);
      };

      return;
    }

    b.onpointerdown = () => {
      if (b.dataset.k === 'KeyE' && partida.mision?.fase === 'fuga') {
        return partida.mision.volver();
      }

      teclas[b.dataset.k] = 1;
      accion(b.dataset.k);
    };

    b.onpointerup = b.onpointerleave = b.onpointercancel = () => (teclas[b.dataset.k] = 0);
  });
}
