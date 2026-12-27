// Atajos de matemática y del documento.

export const $ = s => document.querySelector(s);
export const PI = Math.PI;
export const acotar = (v, a, b) => Math.max(a, Math.min(b, v));
export const mezclar = (a, b, t) => a + (b - a) * t;
export const girarHacia = (a, b, t) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * t;
