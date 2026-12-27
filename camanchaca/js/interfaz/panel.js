// Calle, velocidad y datos en pantalla.
import { contexto, mezcla } from '../audio/efectos.js';
import { calleCerca } from '../ciudad/calles.js';
import { altura } from '../ciudad/relieve.js';
import { jugador, teclas, partida } from '../nucleo/estado.js';
import { $ } from '../nucleo/utilidades.js';

const bonito = s =>
  s
    .toLowerCase()
    .replace(/(^|[\s'.(])(\p{L})/gu, (m, a, b) => a + b.toUpperCase())
    .replace(/ (De|Del|La|Las|Los|Y|El) /g, m => m.toLowerCase());

const LUGARES = [
  ['Plaza Prat', 6, 0], ['Paseo Baquedano', 44, 450], ['Plaza 21 de Mayo', 70, 950],
  ['Playa Cavancha', 560, 1700], ['Península de Cavancha', 560, 2450], ['Playa Brava', 1100, 3300],
  ['Costanera sur', 2100, 5000], ['Bajo Molle', 2600, 8000],
];

export function actualizarPanel() {
  const q = calleCerca(jugador.x, jugador.z, c => !/SIN NOMBRE/i.test(c.nom));

  const s = LUGARES.reduce((a, b) =>
    Math.hypot(b[1] - jugador.x, b[2] - jugador.z) < Math.hypot(a[1] - jugador.x, a[2] - jugador.z) ? b : a,
  );

  $('#lugar b').textContent = s[0];
  $('#lugar span').textContent = q && q.d < 40 && bonito(q.c.nom) !== s[0] ? bonito(q.c.nom) : '';
  $('#vel').hidden = !jugador.auto;
  if (jugador.auto) {
    $('#vel .num').textContent = Math.round(Math.abs(jugador.auto.v) * 3.6);
  }

  const b = k => $(`#bot [data-k=${k}]`);

  const pon = (k, t) => {
    const e = b(k);
    e.hidden = !t;
    if (t && e.textContent !== t) {
      e.textContent = t;
    }
  };

  pon('Space', jugador.auto ? 'Derrape' : jugador.sigilo ? '' : 'Saltar');
  pon('ShiftLeft', jugador.auto ? 'Turbo' : jugador.cansado ? 'Sin aire' : 'Correr');
  pon('KeyV', jugador.auto || jugador.sigilo ? '' : 'Barrida');
  pon('KeyE', partida.mision.boton());
  b('ShiftLeft').setAttribute('aria-pressed', !!teclas.ShiftLeft);
  b('ShiftLeft').classList.toggle('sin-aire', !jugador.auto && !!jugador.cansado);
  b('KeyE').classList.toggle('late', !!partida.mision.puede && partida.mision.fase === 'robo');
  if (mezcla) {
    let m = 1e9;
    for (let i = 0; i < 8; i++) {
      for (const r of [30, 90, 180]) {
        if (altura(jugador.x + Math.sin(i * 0.785) * r, jugador.z + Math.cos(i * 0.785) * r) < 0) {
          m = Math.min(m, r);
        }
      }
    }

    mezcla.gain.setTargetAtTime(
      m > 200 ? 0 : (5 / (m + 20)) * (0.7 + Math.sin(performance.now() / 1700) * 0.3),
      contexto.currentTime,
      0.6,
    );
  }
}
