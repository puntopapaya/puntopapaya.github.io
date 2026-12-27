// Ilustraciones de los personajes, encuadradas en la cara.

// Selección de personajes: ilustraciones propias en tarjetas, con encuadre automático según la cara y el tamaño de la pantalla.
const RAZON = 4 / 3; // alto por ancho de las ilustraciones

const DIBUJOS = [
  ['ladron', .43, .29, .2], ['ekeko', .467, .423, .16], ['soria', .487, .337, .234],
  ['rossi', .54, .275, .22], ['vargas', .478, .319, .215], ['pato', .403, .304, .201],
  ['chay', .403, .304, .201],
];

const MODO = { grande: { cara: 0.25, y: 0.37, zoom: 1.35 }, chica: { cara: 0.44, y: 0.5, zoom: 1.9 } }; // qué tan grande y a qué altura queda la cara
const entre = (v, a, b) => Math.max(a, Math.min(b, v));

function encuadrar(marco) {
  const W = marco.clientWidth;
  const H = marco.clientHeight;
  if (!W || !H) {
    return;
  }

  const [, cx, cy, ch] = DIBUJOS[marco.i];
  const m = MODO[marco.modo];
  const base = Math.max(W, H / RAZON);
  const w = entre((H * m.cara) / (ch * RAZON), base, base * m.zoom);
  const h = w * RAZON;
  // la cara va centrada; el pelo o el gorro nunca se cortan si la imagen lo permite
  const x = entre(W / 2 - cx * w, W - w, 0);
  const arriba = -(cy - ch * 1.25) * h;
  const y = entre(Math.max(H * m.y - cy * h, Math.min(arriba, 0)), H - h, 0);
  Object.assign(marco.firstChild.style, { width: w + 'px', height: h + 'px', left: x + 'px', top: y + 'px' });
}

const vigia = new ResizeObserver(L => L.forEach(e => encuadrar(e.target)));

function poner(i, modo) {
  const c = document.createElement('i');
  const q = new Image();
  q.alt = '';
  q.decoding = 'async';
  q.src = `ilustraciones/${DIBUJOS[i][0]}${modo === 'chica' ? '-c' : ''}.jpg`;
  c.append(q);
  c.i = i;
  c.modo = modo;
  vigia.observe(c);
  return c;
}

export function crearVitrina(botones, carta) {
  const vistas = {};
  botones.forEach((b, i) => b.prepend(poner(i, 'chica')));
  return {
    elegir(i) {
      const d = document.createElement('div');
      d.append((vistas[i] ||= poner(i, 'grande')));
      carta.replaceChildren(d);
    },
    soltar() {
      vigia.disconnect();
      carta.replaceChildren();
      botones.forEach(b => b.querySelector('i')?.remove());
    },
  };
}
