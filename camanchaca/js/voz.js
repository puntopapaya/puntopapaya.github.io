// Volumen de los sonidos de la calle. Los personajes hablan solo con texto.
const op = { calle: .8 }; try { const g = JSON.parse(localStorage.getItem('camanchaca-sonido') || '{}'); if (typeof g.calle === 'number') op.calle = g.calle; } catch { }
export const voz = { op, guarda() { try { localStorage.setItem('camanchaca-sonido', JSON.stringify(op)); } catch { } } };
