// Descargas: se piden todas juntas apenas abre la página y cada módulo las recoge cuando las necesita.

const IMPRESCINDIBLES = [
  'ciudad/relieve.bin',
  'ciudad/plano.bin',
  'ciudad/adornos.bin',
  'personajes/gente.bin',
  'autos/autos.bin',
];

const pedidos = {};

async function descomprimir(respuesta) {
  if (window.DecompressionStream) {
    return new Response(respuesta.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  }

  // navegadores de antes de 2023
  const { gunzipSync } = await import(
    'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/libs/fflate.module.js'
  );
  return gunzipSync(new Uint8Array(await respuesta.arrayBuffer())).buffer;
}

async function pedir(archivo) {
  const r = await fetch(`datos/${archivo}`);
  if (!r.ok) {
    throw new Error(`No se pudo cargar ${archivo}`);
  }

  return descomprimir(r);
}

/** Empieza a bajar lo que el juego necesita para partir; avisa cada vez que llega un archivo. */
export function adelantar(alLlegar) {
  let van = 0;
  for (const a of IMPRESCINDIBLES) {
    pedidos[a] = pedir(a);
    pedidos[a].then(
      () => alLlegar(++van / IMPRESCINDIBLES.length),
      () => {}, // el error lo ve quien recoja el archivo
    );
  }
}

/** Lee un archivo de `modelos/empaque.py`: devuelve su encabezado y una función que entrega cada columna. */
export async function abrir(archivo) {
  const datos = await (pedidos[archivo] ?? pedir(archivo));
  delete pedidos[archivo];
  const largo = new DataView(datos).getUint32(0, true);
  const cabecera = JSON.parse(new TextDecoder().decode(new Uint8Array(datos, 4, largo)));
  const lugares = {};
  let lugar = 4 + largo;
  for (const [nombre, [cuantos, ancho]] of Object.entries(cabecera.columnas)) {
    lugares[nombre] = lugar;
    lugar += cuantos * ancho;
  }

  const columna = (nombre, Tipo = Int32Array) => {
    const [cuantos, ancho, salto] = cabecera.columnas[nombre];
    const b = new Uint8Array(datos, lugares[nombre], cuantos * ancho);
    const a = new Tipo(cuantos);
    for (let i = 0; i < cuantos; i++) {
      let v = 0;
      for (let k = 0; k < ancho; k++) {
        v |= b[k * cuantos + i] << (8 * k);
      }

      v = (v >>> 1) ^ -(v & 1);
      a[i] = salto && i >= salto ? v + a[i - salto] : v;
    }

    return a;
  };

  return { cabecera, columna };
}

export function abrirImagen(ruta) {
  return new Promise((listo, falla) => {
    const imagen = new Image();
    imagen.onload = () => listo(imagen);
    imagen.onerror = () => falla(new Error(`No se pudo cargar ${ruta}`));
    imagen.src = `datos/${ruta}`;
  });
}
