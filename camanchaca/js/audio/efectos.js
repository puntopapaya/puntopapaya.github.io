// Motor, golpes y campanas, hechos con el sintetizador del navegador.

export let contexto;
let oscilador;
let gananciaMotor;
export let mezcla;

export function audio() {
  try {
    contexto = new AudioContext();
    oscilador = contexto.createOscillator();
    oscilador.type = 'sawtooth';
    const f = contexto.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 420;
    gananciaMotor = contexto.createGain();
    gananciaMotor.gain.value = 0;
    oscilador.connect(f).connect(gananciaMotor).connect(contexto.destination);
    oscilador.start();
    const b = contexto.createBuffer(1, contexto.sampleRate * 3, contexto.sampleRate);
    const d = b.getChannelData(0);
    let l = 0;
    for (let i = 0; i < d.length; i++) {
      d[i] = l = l * 0.97 + (Math.random() * 2 - 1) * 0.06;
    }

    const n = contexto.createBufferSource();
    n.buffer = b;
    n.loop = true;
    mezcla = contexto.createGain();
    mezcla.gain.value = 0;
    n.connect(mezcla).connect(contexto.destination);
    n.start();
  } catch {
    contexto = null;
  }
}

export function motor(r, on) {
  if (!contexto) {
    return;
  }

  gananciaMotor.gain.setTargetAtTime(on ? 0.035 + r * 0.03 : 0, contexto.currentTime, 0.1);
  const m = (r * 4) % 1;
  oscilador.frequency.setTargetAtTime(42 + r * 60 + m * 45, contexto.currentTime, 0.08);
}

export function tono(f, t, d, v) {
  if (!contexto) {
    return;
  }

  const o = contexto.createOscillator();
  const g = contexto.createGain();
  o.frequency.value = f;
  g.gain.setValueAtTime(v, contexto.currentTime + t);
  g.gain.exponentialRampToValueAtTime(0.001, contexto.currentTime + t + d);
  o.connect(g).connect(contexto.destination);
  o.start(contexto.currentTime + t);
  o.stop(contexto.currentTime + t + d);
}

// chispazo de ruido filtrado: mordiscos, sorbos
let aire;

export function ruido(t, d, f, v, q = 2) {
  if (!contexto) {
    return;
  }

  const n = contexto.createBufferSource();
  const b = contexto.createBiquadFilter();
  const g = contexto.createGain();
  const t0 = contexto.currentTime + t;
  if (!aire) {
    aire = contexto.createBuffer(1, contexto.sampleRate, contexto.sampleRate);
    const w = aire.getChannelData(0);
    for (let i = 0; i < w.length; i++) {
      w[i] = Math.random() * 2 - 1;
    }
  }

  n.buffer = aire;
  b.type = 'bandpass';
  b.frequency.value = f;
  b.Q.value = q;
  g.gain.setValueAtTime(v, t0);
  g.gain.exponentialRampToValueAtTime(0.001, t0 + d);
  n.connect(b).connect(g).connect(contexto.destination);
  n.start(t0, Math.random() * 0.8, d + 0.02);
}

export function campana() {
  tono(784, 0, 1.4, 0.1);
  tono(1175, 0.16, 1.6, 0.07);
}

export const golpe = v => tono(70, 0, 0.25, Math.min(0.3, v * 0.02));
