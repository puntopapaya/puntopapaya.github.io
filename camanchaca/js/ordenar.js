// Saca de la calzada las casas que la pisan: corre sus vértices hasta la línea de la vereda y elimina las que quedan atravesadas.
import { M } from './mundo.js';
import { linea } from './baquedano.js';
export const orden = { movidas: 0, fuera: 0 };
M.antes.push(() => {
  const G = 40, R = new Map(), K = (i, j) => i + j * 10000;
  for (const c of M.calles) { if (c.ped || c.hw < 1.5) continue; for (let i = 1; i < c.p.length; i++) { const a = c.p[i - 1], b = c.p[i], s = { a, dx: b[0] - a[0], dz: b[1] - a[1], w: c.hw }; s.l2 = s.dx * s.dx + s.dz * s.dz; if (s.l2 < .01) continue; for (let u = Math.floor((Math.min(a[0], b[0]) - 8) / G); u <= Math.floor((Math.max(a[0], b[0]) + 8) / G); u++) for (let v = Math.floor((Math.min(a[1], b[1]) - 8) / G); v <= Math.floor((Math.max(a[1], b[1]) + 8) / G); v++) { const k = K(u, v); if (!R.has(k)) R.set(k, []); R.get(k).push(s); } } }
  const cerca = (x, z, m) => { let best = null, D = 0; for (const s of R.get(K(Math.floor(x / G), Math.floor(z / G))) || []) { const t = Math.max(0, Math.min(1, ((x - s.a[0]) * s.dx + (z - s.a[1]) * s.dz) / s.l2)), qx = s.a[0] + s.dx * t, qz = s.a[1] + s.dz * t, d = Math.hypot(x - qx, z - qz), p = s.w + m - d; if (p > D) { D = p; best = { s, qx, qz, p }; } } return best; };
  const area = q => { let a = 0; q.forEach((u, i) => { const w = q[(i + 1) % q.length]; a += u[0] * w[1] - w[0] * u[1]; }); return Math.abs(a / 2); };
  const pisa = (q, m) => { for (let i = 0; i < q.length; i++) { const a = q[i], b = q[(i + 1) % q.length], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.5)); for (let j = 0; j < n; j++) if (cerca(a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n, m)) return true; } return false; };
  // al costado oriente del Teatro Municipal no hay edificio: queda abierto hacia el comienzo de Baquedano
  M.edif = M.edif.filter(e => !(Math.hypot(e.x - 27, e.z - 92) < 4 && e.p.length === 4));
  M.edif = M.edif.filter(e => {
    if (e.torre || !pisa(e.p, -.15)) return true; const q = e.p.map(u => [...u]), a0 = area(q), cx = q.reduce((a, u) => a + u[0], 0) / q.length, cz = q.reduce((a, u) => a + u[1], 0) / q.length;
    for (let k = 0; k < 4; k++) for (let i = 0; i < q.length; i++) { const u = q[i], h = cerca(u[0], u[1], 1); if (!h) continue; const L = Math.sqrt(h.s.l2); let nx = -h.s.dz / L, nz = h.s.dx / L; if ((cx - h.qx) * nx + (cz - h.qz) * nz < 0) { nx = -nx; nz = -nz; } u[0] = h.qx + nx * (h.s.w + 1.05); u[1] = h.qz + nz * (h.s.w + 1.05); }
    if (area(q) < Math.max(9, a0 * .3) || pisa(q, -.3)) { orden.fuera++; return false; } e.p = q; orden.movidas++; return true;
  });
  // calles que cruzan el Paseo Baquedano: la primera fila de casas avanza hasta dejar una vereda angosta
  const cruza = M.calles.filter(c => !c.ped && c.hw < 4 && /LATORRE|ZEGERS|HIGGINS|BULNES|ORELLA|RIQUELME|WILSON|GOROSTIAGA/i.test(c.nom) && c.p.every(p => p[0] > -62 && p[0] < 235 && p[1] > 90 && p[1] < 900));
  const zona = M.edif.filter(e => !e.torre && e.x > -75 && e.x < 245 && e.z > 70 && e.z < 900), dentro = (x, z, q) => { let r = false; for (let i = 0, j = q.length - 1; i < q.length; j = i++) if (q[i][1] > z !== q[j][1] > z && x < (q[j][0] - q[i][0]) * (z - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]) r = !r; return r; };
  let gp = 0; for (const e of zona) gp += Math.sign(e.p.reduce((s, u, k) => { const w = e.p[(k + 1) % e.p.length]; return s + u[0] * w[1] - w[0] * u[1]; }, 0)); const giro0 = gp > 0; orden.giro = [gp, zona.length];
  // el frente de cada casa queda recto sobre la línea de la vereda, y los huecos angostos entre vecinas se cierran con la misma casa
  const casonas = (x, z) => z > 62 && z < 898 && x > linea(z, -1) - 14.4 && x < linea(z, 1) + 14.4, extra = [];
  const ocupa = (x, z, e) => casonas(x, z) || zona.some(o => o !== e && dentro(x, z, o.p)) || !!cerca(x, z, .8);
  for (const c of cruza) for (let i = 1; i < c.p.length; i++) { const a = c.p[i - 1], dx = c.p[i][0] - a[0], dz = c.p[i][1] - a[1], L = Math.hypot(dx, dz); if (L < 12 || Math.abs(dz) > Math.abs(dx)) continue; const ux = dx / L, uz = dz / L, F = c.hw + 2.2;
    for (const lado of [-1, 1]) { const W = (t, h) => [a[0] + ux * t - uz * h * lado, a[1] + uz * t + ux * h * lado], fila = [];
      for (const e of zona) { const q = e.p.map(u => [(u[0] - a[0]) * ux + (u[1] - a[1]) * uz, ((u[1] - a[1]) * ux - (u[0] - a[0]) * uz) * lado]); if (q.some(u => u[1] < 1)) continue; const d = Math.min(...q.map(u => u[1])); if (d > F + 11) continue;
        const n = q.length, lo = q.reduce((m, u, k) => u[0] < q[m][0] ? k : m, 0), hi = q.reduce((m, u, k) => u[0] > q[m][0] ? k : m, 0), t0 = q[lo][0], t1 = q[hi][0], tm = (t0 + t1) / 2; if (tm < 0 || tm > L || t1 - t0 < 3) continue;
        // de las dos cadenas entre los extremos se conserva la de atrás
        const cad = (x, y) => { const r = [q[x]]; for (let k = x; k !== y;) { k = (k + 1) % n; r.push(q[k]); } return r; }, A = cad(lo, hi), B = cad(hi, lo).reverse(), hm = r => r.reduce((s, u) => s + u[1], 0) / r.length, atras = hm(A) > hm(B) ? A : B;
        const libre = (x0, x1) => { for (let t = x0 + .4; t < x1; t += .9) { const h1 = Math.min(...q.filter(u => Math.abs(u[0] - t) < 4).map(u => u[1]), F + 11); for (let h = F + .3; h < h1; h += 1.1) { const [x, z] = W(t, h); if (!dentro(x, z, e.p) && ocupa(x, z, e)) return false; } } return true; };
        if (!libre(t0, t1)) continue; const r = atras.map(u => [u[0], Math.max(u[1], F + 2.5)]); e.p = [[t0, F], ...r, [t1, F]].map(u => W(...u)); orden.juntas = (orden.juntas || 0) + 1; fila.push([e, t0, t1]); }
      for (const [e, t0, t1] of fila) for (const s of [-1, 1]) { const b = s < 0 ? t0 : t1; let g = 0, tope = false; for (; g < 20 && !tope; g += .4) { for (const h of [F + .4, F + 3, F + 6, F + 8.6]) { const [x, z] = W(b + s * (g + .3), h); if (casonas(x, z) || zona.some(o => dentro(x, z, o.p)) || extra.some(o => dentro(x, z, o.p))) tope = true; else if (cerca(x, z, .8)) g = 99; } }
        if (!tope || g < .8 || g > 20.5) continue; const p = [W(b, F), W(b + s * g, F), W(b + s * g, F + 8.6), W(b, F + 8.6)], m = p.reduce((q, u) => [q[0] + u[0] / 4, q[1] + u[1] / 4], [0, 0]); extra.push({ ...e, x: m[0], z: m[1], p, ...(e.h > 9 ? { h: 5.6, t: 1 } : {}) }); } } }
  // última pasada: lo que quede vacío entre la vereda y la primera casa se completa con una casa baja de frente recto
  for (const c of cruza) for (let i = 1; i < c.p.length; i++) { const a = c.p[i - 1], dx = c.p[i][0] - a[0], dz = c.p[i][1] - a[1], L = Math.hypot(dx, dz); if (L < 12 || Math.abs(dz) > Math.abs(dx)) continue; const ux = dx / L, uz = dz / L, F = c.hw + 2.2;
    for (const lado of [-1, 1]) { const W = (t, h) => [a[0] + ux * t - uz * h * lado, a[1] + uz * t + ux * h * lado]; let tira = [];
      const cierra = () => { const r = tira; tira = []; if (r.length < 5) return; const e = (r.find(u => u[2]) || [])[2]; if (!e) return; const p = [W(r[0][0], F), ...r.filter((u, k) => k % 3 === 0 || k === r.length - 1).map(u => W(u[0], u[1] + .15)), W(r.at(-1)[0], F)], m = p.reduce((q, u) => [q[0] + u[0] / p.length, q[1] + u[1] / p.length], [0, 0]); extra.push({ ...e, x: m[0], z: m[1], p, ...(e.h > 9 ? { h: 5.6, t: 1 } : {}) }); orden.rellenos = (orden.rellenos || 0) + 1; };
      for (let t = 0; t <= L; t += .6) { let h = F + .2, b = 0, no = false; for (; h < F + 13 && !b && !no; h += .4) { const [x, z] = W(t, h); if (cerca(x, z, .8)) no = true; else if (casonas(x, z)) b = 1; else b = zona.find(o => dentro(x, z, o.p)) || extra.find(o => dentro(x, z, o.p)) || 0; }
        if (b && !no && h > F + 1.4) { tira.push([t, h - .4, b === 1 ? null : b]); if (tira.length > 20) { const u = tira.at(-1); cierra(); tira.push(u); } } else cierra(); } cierra(); } }
  // todas las plantas con el mismo sentido de giro que las originales; si no, los muros se dibujan hacia adentro
  const giro = q => q.reduce((s, u, k) => { const w = q[(k + 1) % q.length]; return s + u[0] * w[1] - w[0] * u[1]; }, 0) > 0, SENT = giro0;
  for (const e of [...zona, ...extra]) if (giro(e.p) !== SENT) e.p.reverse();
  M.edif.push(...extra); orden.cierres = extra.length;
});
