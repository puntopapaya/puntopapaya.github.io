// Mensajes, puntaje, derrota y victoria.
import { contexto, golpe, motor, tono } from '../audio/efectos.js';
import { jugador, teclas } from '../nucleo/estado.js';
import { $, acotar } from '../nucleo/utilidades.js';
import { mision } from './estado.js';
import { sg } from './patrullas.js';

const RECORD = 'camanchaca-fuga';

export function decir(a, b = '') {
  mision.panel.obj.querySelector('b').textContent = a;
  mision.panel.obj.querySelector('span').textContent = b;
}

export function barraUI(e, t, v, c) {
  e.hidden = t === null;
  if (t === null) {
    return;
  }

  if (e.t !== t) {
    e.querySelector('span').textContent = e.t = t;
  }

  const i = e.querySelector('i');
  i.style.width = acotar(v, 0, 1) * 100 + '%';
  i.style.background = c;
}

export function sumar(n, t) {
  mision.puntos += Math.round(n * (1 + mision.combo * 0.25));
  if (t) {
    const e = document.createElement('div');
    e.textContent = `${t} +${Math.round(n * (1 + mision.combo * 0.25))}`;
    $('#logros').append(e);
    while ($('#logros').children.length > 4) {
      $('#logros').firstChild.remove();
    }

    setTimeout(() => e.remove(), 1500);
  }
}

export const reloj = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;

function cartel(clase, t, d, filas, botones) {
  mision.pausa = 1;
  for (const k in teclas) {
    teclas[k] = 0;
  }

  const e = mision.panel.cartel;
  e.className = 'modal ' + clase;
  e.querySelector('h2').textContent = t;
  e.querySelector('p').textContent = d;
  const u = e.querySelector('dl');
  u.textContent = '';
  for (const [a, b] of filas) {
    const q = document.createElement('div');
    const x = document.createElement('dt');
    const y = document.createElement('dd');
    x.textContent = a;
    y.textContent = b;
    q.append(x, y);
    u.append(q);
  }

  const B = e.querySelector('.bs');
  B.textContent = '';
  botones.forEach(([n, f], i) => {
    const b = document.createElement('button');
    b.textContent = n;
    if (!i) {
      b.className = 'pri';
    }

    b.onclick = () => {
      e.hidden = true;
      mision.pausa = 0;
      $('#vista').focus();
      f();
    };

    B.append(b);
  });
  e.hidden = false;
  setTimeout(() => B.firstChild?.focus(), 350);
}

export function perder(t, d) {
  if (mision.pausa) {
    return;
  }

  mision.intento++;
  motor(0);
  if (sg) {
    sg.gain.setTargetAtTime(0, contexto.currentTime, 0.1);
  }

  golpe(9);
  const L = [['Puntos', Math.round(mision.puntos).toLocaleString('es-CL')]];
  if (mision.fase === 'fuga') {
    L.push(['Te faltaban', ((mision.meta - mision.s) / 1000).toFixed(1).replace('.', ',') + ' km']);
  }

  const otra =
    mision.fase === 'robo'
      ? [['Intentar de nuevo', () => mision.robo()]]
      : mision.fase === 'corrida'
        ? [
            ['Correr de nuevo', () => mision.corrida(jugador.z > 520 ? 500 : 66)],
            ['Desde el robo', () => mision.robo()],
          ]
        : [
            [
              mision.control ? `Seguir desde ${mision.controles[mision.control - 1][1]}` : 'Repetir la fuga',
              () => mision.fuga(mision.control),
            ],
            ['Desde el robo', () => mision.robo()],
          ];

  cartel('mal', t, d, L, otra);
}

export function ganar() {
  const t = mision.t;

  const m = mision.intento
    ? 'Sin medalla: llegaste con ayuda de los controles'
    : t < 330
      ? 'Oro'
      : t < 390
        ? 'Plata'
        : 'Bronce';

  mision.puntos = Math.round(mision.puntos + Math.max(0, (480 - t) * 20));
  let rec = 0;
  try {
    rec = +localStorage.getItem(RECORD) || 0;
    if (mision.puntos > rec) {
      localStorage.setItem(RECORD, mision.puntos);
    }
  } catch {}

  motor(0);
  if (sg) {
    sg.gain.setTargetAtTime(0, contexto.currentTime, 0.3);
  }

  [523, 659, 784, 1047].forEach((f, i) => tono(f, i * 0.16, 0.9, 0.09));
  mision.fase = 'fin';
  cartel(
    'bien',
    '¡Te fuiste!',
    'La camanchaca de Bajo Molle se tragó al Demio. Los pacos siguen buscando.',
    [
      ['Tiempo manejando', reloj(t)],
      ['Medalla', m],
      ['Puntos', Math.round(mision.puntos).toLocaleString('es-CL')],
      ['Tu récord', Math.round(Math.max(rec, mision.puntos)).toLocaleString('es-CL')],
    ],
    [['Jugar de nuevo', () => mision.robo()]],
  );
}

/** Panel de la misión y controles en la barra de avance. */
export function crearPanel() {
  mision.panel = {
    obj: $('#obj'),
    est: $('#estrellas'),
    av: $('#avance'),
    b1: $('#b1'),
    b2: $('#b2'),
    pts: $('#pts'),
    cartel: $('#cartel'),
    rojo: $('#rojo'),
  };
  const L = mision.controles.map(([s]) => s).concat(mision.planBarreras.map(([s]) => -s));
  mision.panel.av.innerHTML =
    '<i></i>' +
    L.map(
      s => `<u class="${s < 0 ? 'bar' : ''}" style="left:${(Math.abs(s) / mision.meta) * 100}%"></u>`,
    ).join('') +
    '<b></b>';
}
