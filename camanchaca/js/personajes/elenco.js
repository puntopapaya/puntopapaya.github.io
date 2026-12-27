// Los siete personajes que se pueden elegir.

// personajes para elegir: cada uno con su gracia
// Pato y Chay Carrión son iguales: solo cambian los guantes y el short
const carrion = (guantes, pant, cinto) => ({
  o: {
    ropa: '#cf946c',
    pant,
    corto: 1,
    cinto,
    guantes,
    zap: '#1c1e26',
    pelo: '#17110f',
    corte: 0,
    bigote: 1,
    g: 1.06,
    piel: '#cf946c',
  },
});

export const ELENCO = [
  // como se ven al jugar; malla: modelo hecho en Blender (si no carga, se usa el de `o`)
  {
    malla: 'ladron',
    o: { ropa: '#b3372e', pant: '#2b3a52', larga: 1, gorro: 'jockey', cap: '#1c1f22', cap2: '#8e2a23' },
  },
  { o: { ekeko: 1 } },
  {
    o: {
      ropa: '#1f2a48',
      pant: '#1f2a48',
      larga: 1,
      corbata: '#7fa3dc',
      solapa: '#182139',
      panuelo: '#5b84c4',
      pelo: '#d9d8d3',
      cejas: '#8d8b86',
      viejo: 1,
      corte: 6,
      g: 1.16,
      piel: '#d9a07c',
    },
  },
  {
    o: {
      ropa: '#2a2d38',
      pant: '#2a2d38',
      larga: 1,
      corbata: '#15171c',
      solapa: '#1d2029',
      pelo: '#7a6350',
      corte: 5,
      barba: 3,
      cbarba: '#a2968a',
      piel: '#e6b592',
    },
  },
  {
    o: {
      ropa: '#27406f',
      pant: '#22365e',
      larga: 1,
      rayas: 1,
      guantes: '#c22a22',
      gorro: 'boina',
      cap: '#1b1c1f',
      pelo: '#c9c6bf',
      cejas: '#6d6962',
      viejo: 1,
      corte: 0,
      barba: 3,
      cbarba: '#d5d2cb',
      piel: '#b87f5c',
    },
  },
  carrion('#1b1c20', '#1c1e26', '#a5262c'),
  carrion('#2f6fb4', '#2f6fb4', '#f1eee6'),
];
