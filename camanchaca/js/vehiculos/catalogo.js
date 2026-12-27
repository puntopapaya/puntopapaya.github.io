// Modelos de autos, sus medidas y colores.
import { GENERACIONES } from './demio-generaciones.js';

const COLORES = ['#eceae4', '#b9bdc0', '#3a3f45', '#17191b', '#a5262a', '#24528a', '#7e97ab', '#b9a98a'];

// azul profundo, gris, violeta, celeste y azul de los avisos, más los colores que se ven en la calle
const DEMIO = [
  '#1a2c55',
  '#46525b',
  '#4d3570',
  '#8dbbd3',
  '#2a5cad',
  '#a8141f',
  '#eceae4',
  '#b9bdc0',
  '#1b1d20',
  '#7cab3c',
];

const CUBO = ['#a9c4d8', '#eceae4', '#17191b', '#b9bdc0', '#6b3f2c', '#7f8f5a', '#24528a', '#c9b48a'];
const HILUX = ['#eceae4', '#2b3137', '#b9bdc0', '#17191b', '#8f1d22', '#c07a35', '#24406e', '#8b8779'];

export const gen = i =>
  MODELOS[i][0] === 'Toyota Hilux'
    ? 'hx'
    : MODELOS[i][0] === 'Nissan Cube'
      ? 'cu'
      : MODELOS[i][0] !== 'Mazda Demio'
        ? null
        : i
          ? 'de'
          : 'dj';

// formas: cap largo del capó, par largo del parabrisas, fin dónde termina el techo (desde atrás), luna base del vidrio trasero, belt línea de cintura, nar altura de la nariz
export const F = {
  hatch: { cap: 0.92, par: 0.92, fin: 0.42, luna: 0.1, belt: 0.9, sub: 0.12, nar: 0.7, max: 38, ac: 1 },
  alto: { cap: 0.62, par: 0.42, fin: 0.14, luna: 0.05, belt: 0.94, sub: 0.03, nar: 0.8, max: 33, ac: 0.9 },
  sedan: {
    cap: 1.2,
    par: 0.85,
    fin: 1.3,
    luna: 0.62,
    belt: 0.9,
    sub: 0.06,
    nar: 0.7,
    mal: 1,
    max: 43,
    ac: 1.12,
  },
  wagon: { cap: 1.05, par: 0.85, fin: 0.5, luna: 0.14, belt: 0.91, sub: 0.07, nar: 0.72, max: 40, ac: 1.03 },
  van: { cap: 0.78, par: 1.05, fin: 0.32, luna: 0.08, belt: 0.98, sub: 0.04, nar: 0.78, max: 35, ac: 0.92 },
  suv: { cap: 1.15, par: 0.68, fin: 0.42, luna: 0.16, belt: 1.1, sub: 0.04, nar: 0.96, max: 38, ac: 0.98 },
  furgon: { cap: 0.8, par: 0.8, fin: 0.14, luna: 0.05, belt: 1.1, sub: 0, nar: 0.92, max: 32, ac: 0.85 },
  muscle: {
    cap: 1.72,
    par: 0.72,
    fin: 1.4,
    luna: 0.5,
    belt: 0.95,
    sub: 0.03,
    nar: 0.8,
    mal: 1.02,
    max: 54,
    ac: 1.55,
  },
  coupe: {
    cap: 1.45,
    par: 0.85,
    fin: 1.35,
    luna: 0.45,
    belt: 0.88,
    sub: 0.08,
    nar: 0.68,
    mal: 0.98,
    max: 50,
    ac: 1.4,
  },
  pick: { cap: 1.25, par: 0.68, fin: 2.35, luna: 2.2, belt: 1.12, sub: 0, nar: 1, mal: 1.12, max: 38, ac: 1 },
};

// nombre, forma, largo, ancho, alto, peso en el tráfico
export const MODELOS = [
  ['Mazda Demio', 'hatch', 4.06, 1.695, 1.5, 28], ['Toyota Vitz', 'hatch', 3.79, 1.7, 1.52, 9],
  ['Toyota Ist', 'hatch', 3.86, 1.69, 1.53, 4], ['Toyota Ractis', 'van', 3.96, 1.7, 1.66, 3],
  ['Toyota Passo', 'alto', 3.6, 1.67, 1.54, 4], ['Toyota Mark X', 'sedan', 4.73, 1.78, 1.44, 3],
  ['Toyota Crown', 'sedan', 4.84, 1.78, 1.47, 2], ['Toyota Allion', 'sedan', 4.57, 1.7, 1.48, 3],
  ['Toyota Premio', 'sedan', 4.6, 1.7, 1.48, 2], ['Toyota Ipsum', 'van', 4.69, 1.76, 1.66, 2],
  ['Toyota Wish', 'wagon', 4.56, 1.7, 1.59, 4], ['Toyota Noah', 'furgon', 4.6, 1.7, 1.85, 3],
  ['Toyota Voxy', 'furgon', 4.6, 1.7, 1.85, 2], ['Nissan Dualis', 'suv', 4.3, 1.78, 1.61, 3],
  ['Nissan Cube', 'alto', 3.73, 1.67, 1.64, 5], ['Nissan Note', 'hatch', 4.02, 1.69, 1.54, 5],
  ['Honda Fit', 'hatch', 3.9, 1.7, 1.53, 7], ['Honda Freed', 'van', 4.22, 1.7, 1.72, 2],
  ['Honda Stream', 'wagon', 4.57, 1.7, 1.55, 2], ['Honda Airwave', 'wagon', 4.35, 1.7, 1.52, 2],
  ['Mazda Axela', 'hatch', 4.46, 1.76, 1.47, 4], ['Mazda Atenza', 'sedan', 4.74, 1.8, 1.45, 3],
  ['Mazda MPV', 'van', 4.87, 1.85, 1.69, 2], ['Suzuki Solio', 'alto', 3.71, 1.62, 1.77, 3],
  ['Suzuki Wagon R', 'alto', 3.39, 1.48, 1.64, 3], ['Kia Mohave', 'suv', 4.88, 1.92, 1.81, 2],
  ['Kia K3', 'sedan', 4.56, 1.78, 1.44, 2], ['Kia K5', 'sedan', 4.85, 1.84, 1.46, 3],
  ['Kia K7', 'sedan', 4.97, 1.85, 1.48, 1], ['Hyundai Avante', 'sedan', 4.53, 1.78, 1.44, 4],
  ['Hyundai Grandeur', 'sedan', 4.91, 1.86, 1.47, 2], ['Hyundai Starex', 'furgon', 5, 1.92, 1.94, 4],
  ['Renault Samsung SM3', 'sedan', 4.62, 1.81, 1.48, 2],
  ['Renault Samsung SM5', 'sedan', 4.89, 1.86, 1.49, 2],
  ['Renault Samsung QM5', 'suv', 4.52, 1.86, 1.7, 2], ['Dodge Charger', 'muscle', 5.04, 1.9, 1.48, 1.5],
  ['Dodge Challenger', 'muscle', 5.02, 1.92, 1.45, 1.5],
  ['Chevrolet Camaro', 'muscle', 4.84, 1.92, 1.36, 1.5], ['Ford Mustang', 'muscle', 4.78, 1.88, 1.38, 1.5],
  ['Infiniti G37', 'coupe', 4.65, 1.82, 1.39, 1], ['Infiniti G35', 'sedan', 4.75, 1.77, 1.45, 1],
  ['Acura TSX', 'sedan', 4.72, 1.84, 1.44, 1], ['Scion xB', 'alto', 4.25, 1.76, 1.64, 1],
  ['Scion tC', 'coupe', 4.42, 1.76, 1.41, 1], ['Toyota Hilux', 'pick', 5.33, 1.855, 1.815, 10],
  ['Mazda Demio', 'hatch', 3.9, 1.695, 1.475, 16],
];

const suma = MODELOS.reduce((a, m) => a + m[5], 0);

export function elegir(r) {
  r *= suma;
  for (let i = 0; i < MODELOS.length; i++) {
    if ((r -= MODELOS[i][5]) <= 0) {
      return i;
    }
  }

  return 0;
}

export function color(i, r) {
  const L = !gen(i) ? COLORES : { cu: CUBO, hx: HILUX }[gen(i)] || DEMIO;
  return L[(r * L.length) | 0];
}

export function ficha(i) {
  const [n, f, l, w, h] = MODELOS[i];
  const F_ = F[f];
  const g = gen(i);
  if (g) {
    return { n, f, l, w, h, max: F_.max, ac: F_.ac, rr: GENERACIONES[g].rr, ejes: GENERACIONES[g].ejes };
  }

  return {
    n,
    f,
    l,
    w,
    h,
    max: F_.max,
    ac: F_.ac,
    rr: f === 'suv' || f === 'pick' ? 0.37 : f === 'muscle' || f === 'coupe' ? 0.35 : l < 3.8 ? 0.29 : 0.32,
    ejes: [
      l / 2 - (f === 'muscle' || f === 'pick' || f === 'suv' ? 0.9 : 0.74),
      -l / 2 + (f === 'hatch' || f === 'alto' ? 0.62 : f === 'pick' ? 1.15 : 0.92),
    ],
  };
}
