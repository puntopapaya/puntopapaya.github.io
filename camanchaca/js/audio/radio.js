// Radio con las canciones de Lokos de Aka.
import { $ } from '../nucleo/utilidades.js';

const LISTA = [
  ['El Aguante', 'el-aguante'], ['Lokomar', 'lokomar'], ['Puerto Norte', 'puerto-norte'],
  ['Resiliencia', 'resiliencia'], ['Cruel Andar', 'cruel-andar'], ['Mujer Diamante', 'mujer-diamante'],
  ['Falsa Prioridad', 'falsa-prioridad'], ['Te Supe Amar', 'te-supe-amar'], ['Obertura', 'obertura'],
];

const a = new Audio();

a.preload = 'none';

let i = 1;
let vol = 0.5;
let quiere = true;
let fallas = 0;
let lejos = 1;
let propia = false;

try {
  propia = localStorage.getItem('camanchaca-propia') === '1';
} catch {}

function guarda() {
  try {
    localStorage.setItem('camanchaca-fuga-radio', JSON.stringify([vol, quiere]));
  } catch {}
}

try {
  const q = JSON.parse(localStorage.getItem('camanchaca-fuga-radio'));
  if (q) {
    vol = Math.min(1, Math.max(0, +q[0] || 0));
    quiere = !!q[1];
  }
} catch {}

let reloj;

function grande() {
  $('#radio').classList.add('grande');
  clearTimeout(reloj);
  reloj = setTimeout(() => $('#radio').classList.remove('grande'), 5000);
}

function pinta() {
  if ($('#radio b').textContent !== LISTA[i][0]) {
    $('#radio b').textContent = LISTA[i][0];
    grande();
  }

  const s = !a.paused;
  $('#radio').classList.toggle('suena', s);
  $('#radPlay').innerHTML =
    `<svg viewBox="0 0 16 16"><path d="${s ? 'M3 2h4v12H3zM9 2h4v12H9z' : 'M3 1l11 7-11 7z'}"/></svg>`;
  document
    .querySelectorAll('#temas button')
    .forEach((b, k) => b.setAttribute('aria-pressed', !propia && k === i));
  $('#radPlay').setAttribute('aria-label', s ? 'Pausar música' : 'Reproducir música');
}

async function sonar() {
  if (propia) {
    return;
  }

  quiere = true;
  if (!a.src) {
    a.src = `musica/${LISTA[i][1]}.mp4`;
  }

  try {
    await a.play();
    fallas = 0;
  } catch (e) {
    if (e.name !== 'AbortError') {
      console.warn('música', e.name);
    }
  }

  pinta();
  guarda();
}

function poner(n, s = quiere) {
  i = (n + LISTA.length) % LISTA.length;
  if (propia) {
    return;
  }

  a.src = `musica/${LISTA[i][1]}.mp4`;
  pinta();
  if (s) {
    sonar();
  }
}

export const radio = {
  a,
  get i() {
    return i;
  },
  poner,
  siguiente: () => poner(i + 1, true),
  alternar: () => {
    if (a.paused) {
      sonar();
    } else {
      quiere = false;
      a.pause();
      guarda();
    }
  },
  tocar(n) {
    if (propia) {
      i = n;
      return;
    }

    if (i !== n || a.ended) {
      poner(n);
    }
  },
  lejos(k) {
    if (Math.abs(k - lejos) < 0.01) {
      return;
    }

    lejos = k;
    a.volume = vol * k;
  },
  volumen(v) {
    vol = Math.min(1, Math.max(0, v));
    a.volume = vol * lejos;
    $('#radVol').value = vol;
    guarda();
  },
  /* con la música propia, el juego deja sonar la app del teléfono y solo pone efectos */
  modo(p) {
    propia = p;
    try {
      localStorage.setItem('camanchaca-propia', p ? 1 : 0);
    } catch {}

    try {
      if (navigator.audioSession) {
        navigator.audioSession.type = p ? 'ambient' : 'auto';
      }
    } catch {}

    if (p) {
      a.pause();
      if (a.src) {
        a.removeAttribute('src');
        a.load();
      }
    }

    $('#radio').hidden = p;
    $('#propia').hidden = !p;
    $('#temas').hidden = p;
    for (const e of document.querySelectorAll('.mBanda')) {
      e.setAttribute('aria-pressed', !p);
    }

    for (const e of document.querySelectorAll('.mPropia')) {
      e.setAttribute('aria-pressed', p);
    }

    if (!p && !$('#hud').hidden) {
      sonar();
    }

    pinta();
  },
  iniciar() {
    a.volume = vol * lejos;
    $('#radVol').value = vol;
    grande();
    if (quiere) {
      sonar();
    } else {
      pinta();
    }
  },
};

a.addEventListener('ended', () => poner(i + 1, true));

a.addEventListener('error', () => {
  if (a.src && ++fallas < 4) {
    poner(i + 1);
  }
});

for (const e of ['play', 'pause']) {
  a.addEventListener(e, pinta);
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    a.pause();
  } else if (quiere && !$('#hud').hidden) {
    sonar();
  }
});

LISTA.forEach(([n], k) => {
  const b = document.createElement('button');
  b.textContent = n;
  b.onclick = () => {
    quiere = true;
    poner(k, true);
  };

  $('#temas').append(b);
});

document.querySelectorAll('.mBanda').forEach(b => (b.onclick = () => radio.modo(false)));

document.querySelectorAll('.mPropia').forEach(b => (b.onclick = () => radio.modo(true)));

radio.modo(propia);

const foco = () => $('#vista').focus();

$('#radPlay').onclick = () => {
  radio.alternar();
  foco();
};

$('#radSig').onclick = () => {
  radio.siguiente();
  foco();
};

$('#radVol').oninput = e => radio.volumen(+e.target.value);

$('#radVol').onchange = foco;
