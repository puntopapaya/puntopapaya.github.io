// Fondo de la parte cerrada: fotos de los edificios reales, sacadas del mismo juego con la ciudad completa.
import { LIVIANO } from '../nucleo/aparato.js';
import { THREE } from '../nucleo/motor3d.js';
import { noche } from './fachadas.js';
import { enRecorrido } from './recorrido.js';

const CARPETA = 'datos/fondo/';

function abrirImagen(archivo) {
  return new Promise((listo, falla) => {
    const imagen = new Image();
    imagen.onload = () => listo(imagen);
    imagen.onerror = falla;
    imagen.src = CARPETA + archivo;
  });
}

/** Textura de una foto; en el teléfono se achica a la mitad para cuidar la memoria. */
function textura(imagen, nitidez) {
  let fuente = imagen;
  if (LIVIANO) {
    fuente = document.createElement('canvas');
    fuente.width = imagen.width / 2;
    fuente.height = imagen.height / 2;
    fuente.getContext('2d').drawImage(imagen, 0, 0, fuente.width, fuente.height);
  }

  const t = new THREE.Texture(fuente);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = nitidez;
  t.needsUpdate = true;
  return t;
}

/** Un panel por tramo, en el borde de lo visible y mirando al recorrido. */
function armarPaneles({ escala, ancho, alto, tramos }) {
  const posicion = [];
  const normal = [];
  const uv = [];
  const indice = [];
  for (const [ax, az, bx, bz, base, x, y, w, h] of tramos) {
    if (enRecorrido((ax + bx) / 2, (az + bz) / 2)) {
      continue; // ahí pasa una calle activada
    }

    const largo = Math.hypot(bx - ax, bz - az);
    const [nx, nz] = [(az - bz) / largo, (bx - ax) / largo];
    const cima = base + h / escala;
    const [u0, u1] = [(x + 0.5) / ancho, (x + w - 0.5) / ancho];
    const [v0, v1] = [1 - (y + h - 0.5) / alto, 1 - (y + 0.5) / alto];
    const i = posicion.length / 3;
    posicion.push(ax, base, az, bx, base, bz, bx, cima, bz, ax, cima, az);
    uv.push(u0, v0, u1, v0, u1, v1, u0, v1);
    for (let k = 0; k < 4; k++) {
      normal.push(nx * 0.6, 0.8, nz * 0.6);
    }

    indice.push(i, i + 1, i + 2, i, i + 2, i + 3);
  }

  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(posicion, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(normal, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(indice);
  return g;
}

export async function crearFondo(escena, nitidez) {
  const [datos, ciudad, ventanas] = await Promise.all([
    fetch(CARPETA + 'tramos.json').then(r => r.json()),
    abrirImagen('ciudad.webp'),
    abrirImagen('ventanas.jpg'),
  ]);

  const material = new THREE.MeshLambertMaterial({
    map: textura(ciudad, nitidez),
    emissiveMap: textura(ventanas, nitidez),
    emissive: '#fff',
    alphaTest: 0.5,
    side: THREE.DoubleSide,
  });

  const fondo = new THREE.Mesh(armarPaneles(datos), material);
  fondo.name = 'lejos';
  fondo.onBeforeRender = () => {
    material.emissiveIntensity = noche.value;
  };

  escena.add(fondo);
}
