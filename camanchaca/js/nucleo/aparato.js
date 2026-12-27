// Qué aparato es: los teléfonos usan una versión liviana, porque cierran la página si ocupa mucha memoria.

export const tactil = matchMedia('(pointer:coarse)').matches;
export const LIVIANO = tactil || /[?&]liviano/.test(location.search);
const L = 'camanchaca-abierto';
let caidas = 0;

try {
  if (localStorage.getItem('camanchaca-fuerza')) {
    localStorage.removeItem('camanchaca-fuerza');
    localStorage.setItem(L, 1);
  }

  caidas = LIVIANO ? Math.min(2, +(localStorage.getItem(L) || 0)) : 0;
} catch {}

// si la vez anterior se cerró de golpe, esta vez se carga todavía más liviana
export const MINIMO = LIVIANO && caidas > 0;
export const RADIO = !LIVIANO ? 1e9 : MINIMO ? 550 : 900;

if (LIVIANO) {
  const pon = v => {
    try {
      if (v) {
        localStorage.setItem(L, v);
      } else {
        localStorage.removeItem(L);
      }
    } catch {}
  };

  pon(caidas + 1);
  addEventListener('pagehide', () => pon(0));
  addEventListener('pageshow', () => pon(caidas + 1));
  document.addEventListener('visibilitychange', () => pon(document.hidden ? 0 : caidas + 1));
}

// cada lienzo se achica al convertirlo en textura y se suelta apenas pasa a la tarjeta gráfica
export const alivianar = T => {
  if (!LIVIANO) {
    return T;
  }

  class CanvasTexture extends T.CanvasTexture {
    constructor(c, ...a) {
      const g = Math.min(c.width, c.height) >= 512 && !c.fijo;
      if (g && !c.nitido) {
        const n = document.createElement('canvas');
        const k = c.width >= 2048 && !MINIMO ? 0.5 : c.width >= 2048 ? 0.25 : 0.5;
        n.width = Math.round(c.width * k);
        n.height = Math.round(c.height * k);
        const x = n.getContext('2d');
        x.imageSmoothingQuality = 'high';
        x.drawImage(c, 0, 0, n.width, n.height);
        c.width = c.height = 1;
        c = n;
      }

      super(c, ...a);
      if (g) {
        this.onUpdate = () => {
          c.width = c.height = 1;
          this.onUpdate = null;
        };
      }
    }
  }
  return { ...T, CanvasTexture };
};

// las mallas fijas también sueltan su copia en memoria una vez dibujadas
export const soltarCopia = g => {
  if (LIVIANO) {
    for (const k in g.attributes) {
      g.attributes[k].onUpload(function () {
        this.array = null;
      });
    }
  }

  return g;
};
