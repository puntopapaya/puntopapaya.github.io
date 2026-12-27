// Dibujos de los logos.
import { PI } from '../nucleo/utilidades.js';

export const LOGOS = {
  // símbolos, en un cuadro de 100 x 100
  gav: g => {
    g.lineWidth = 7;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(40, 92);
    g.bezierCurveTo(95, 70, 92, 8, 60, 8);
    g.bezierCurveTo(28, 8, 26, 52, 52, 56);
    g.stroke();
    g.beginPath();
    g.moveTo(22, 78);
    g.quadraticCurveTo(48, 84, 66, 62);
    g.stroke();
  },
  escudo: g => {
    g.lineWidth = 6;
    g.beginPath();
    g.moveTo(14, 10);
    g.lineTo(86, 10);
    g.lineTo(86, 50);
    g.quadraticCurveTo(84, 82, 50, 96);
    g.quadraticCurveTo(16, 82, 14, 50);
    g.closePath();
    g.stroke();
    g.beginPath();
    g.moveTo(50, 24);
    g.lineTo(50, 78);
    g.moveTo(28, 44);
    g.lineTo(72, 44);
    g.stroke();
  },
  taza: g => {
    g.fillRect(18, 40, 50, 38);
    g.lineWidth = 7;
    g.beginPath();
    g.arc(70, 56, 13, -1.4, 1.4);
    g.stroke();
    for (const x of [32, 52]) {
      g.beginPath();
      g.moveTo(x, 32);
      g.quadraticCurveTo(x - 8, 22, x, 10);
      g.stroke();
    }

    g.fillRect(10, 84, 68, 7);
  },
  cubierto: g => {
    g.fillRect(30, 40, 9, 54);
    for (const x of [22, 32, 42]) {
      g.fillRect(x, 8, 5, 30);
    }

    g.fillRect(22, 34, 25, 8);
    g.beginPath();
    g.ellipse(68, 28, 11, 21, 0, 0, 7);
    g.fill();
    g.fillRect(64, 44, 9, 50);
  },
  copa: g => {
    g.beginPath();
    g.moveTo(16, 12);
    g.lineTo(84, 12);
    g.lineTo(54, 52);
    g.lineTo(54, 84);
    g.lineTo(72, 92);
    g.lineTo(28, 92);
    g.lineTo(46, 84);
    g.lineTo(46, 52);
    g.closePath();
    g.fill();
  },
  cama: g => {
    g.fillRect(6, 24, 9, 66);
    g.fillRect(6, 58, 88, 16);
    g.fillRect(85, 58, 9, 32);
    g.beginPath();
    g.arc(30, 46, 10, 0, 7);
    g.fill();
    g.fillRect(44, 40, 48, 18);
  },
  casona: g => {
    g.beginPath();
    g.moveTo(4, 36);
    g.lineTo(50, 8);
    g.lineTo(96, 36);
    g.closePath();
    g.fill();
    for (const x of [10, 30, 50, 70, 86]) {
      g.fillRect(x - 2, 40, 7, 44);
    }

    g.fillRect(4, 84, 92, 9);
    g.fillRect(4, 60, 92, 5);
  },
  ola: g => {
    g.lineWidth = 9;
    g.lineCap = 'round';
    for (const y of [30, 54, 78]) {
      g.beginPath();
      g.moveTo(8, y);
      g.bezierCurveTo(28, y - 24, 40, y + 20, 56, y);
      g.bezierCurveTo(70, y - 18, 80, y + 10, 94, y - 4);
      g.stroke();
    }
  },
  flor: g => {
    for (let i = 0; i < 8; i++) {
      g.save();
      g.translate(50, 50);
      g.rotate((i * PI) / 4);
      g.beginPath();
      g.ellipse(0, -28, 9, 19, 0, 0, 7);
      g.fill();
      g.restore();
    }
  },
  dados: g => {
    g.lineWidth = 7;
    g.strokeRect(12, 30, 48, 48);
    for (const [x, y] of [
      [25, 43],
      [47, 65],
      [36, 54],
    ]) {
      g.beginPath();
      g.arc(x, y, 5, 0, 7);
      g.fill();
    }

    g.beginPath();
    g.moveTo(66, 58);
    g.lineTo(92, 44);
    g.lineTo(76, 14);
    g.lineTo(46, 24);
    g.stroke();
  },
  disco: g => {
    g.beginPath();
    g.arc(50, 50, 42, 0, 7);
    g.arc(50, 50, 13, 0, 7, true);
    g.fill();
  },
  pesa: g => {
    g.fillRect(24, 45, 52, 10);
    for (const x of [10, 76]) {
      g.fillRect(x, 24, 14, 52);
    }
  },
  cruz: g => {
    g.fillRect(38, 12, 24, 76);
    g.fillRect(12, 38, 76, 24);
  },
  sol: g => {
    g.beginPath();
    g.arc(50, 50, 20, 0, 7);
    g.fill();
    g.lineWidth = 7;
    for (let i = 0; i < 8; i++) {
      const a = (i * PI) / 4;
      g.beginPath();
      g.moveTo(50 + Math.cos(a) * 29, 50 + Math.sin(a) * 29);
      g.lineTo(50 + Math.cos(a) * 43, 50 + Math.sin(a) * 43);
      g.stroke();
    }
  },
};
