// Arranque del juego: carga los datos, construye Iquique y mueve cada cuadro.
import './jugador/controles.js';
import { ambiente, aplicarModo, hc, ponerHora } from './ambiente/hora.js';
import { crearNoche } from './ambiente/noche.js';
import { radio } from './audio/radio.js';
import { adornos, siluetas } from './ciudad/adornos.js';
import { ajustarAvenida } from './ciudad/ajuste-avenida.js';
import { unificarAnchos } from './ciudad/ajuste-calles.js';
import { ordenarCasas } from './ciudad/ajuste-casas.js';
import { calleCerca, cebraCerca } from './ciudad/calles.js';
import { cargar, ciudad } from './ciudad/datos.js';
import { construirEdificios, prepararEdificios, sombrasCerca } from './ciudad/edificios.js';
import { crearFondo } from './ciudad/fondo.js';
import { actualizarLejania, prepararZonas } from './ciudad/lejania.js';
import { extra, ponerLetreros } from './ciudad/letreros.js';
import { crearMar } from './ciudad/mar.js';
import { mapaCanvas } from './ciudad/pintura.js';
import { calleCerrada, quitarLejanas, recortarCiudad } from './ciudad/recorrido.js';
import { altura } from './ciudad/relieve.js';
import { actualizarSuelo, crearSuelo, malla } from './ciudad/suelo.js';
import { cargarTexturas, prepararTerreno, texturizar } from './ciudad/texturas.js';
import { cargarVerdor } from './ciudad/verdor.js';
import { trocear } from './ciudad/trozos.js';
import { barra, ciudadLista } from './interfaz/carga.js';
import { dibujarMinimapa } from './interfaz/minimapa.js';
import { actualizarPanel } from './interfaz/panel.js';
import { alElegir, ponerModo, soltarVitrina } from './interfaz/seleccion.js';
import { portada } from './interfaz/vista-portada.js';
import { camara } from './jugador/camara.js';
import { caminar } from './jugador/caminar.js';
import { manejar, suelto } from './jugador/conducir.js';
import { crearFuga } from './mision/mision.js';
import { LIVIANO, MINIMO, soltarCopia, tactil } from './nucleo/aparato.js';
import { anotar } from './nucleo/cuerpos.js';
import { ajustar, cam, cielo, lienzo, renderizador, escena, sol } from './nucleo/escena.js';
import { jugador, teclas, partida } from './nucleo/estado.js';
import { medirRitmo, pasosDe, ritmo } from './nucleo/ritmo.js';
import { techo } from './nucleo/solidos.js';
import { $, mezclar, PI } from './nucleo/utilidades.js';
import { animar, correrOtro, crearPersona } from './personajes/animacion.js';
import { cargarPersonajes } from './personajes/armar.js';
import { ELENCO } from './personajes/elenco.js';
import { genteLejana } from './personajes/persona.js';
import { armarSonido } from './tocata/sonido.js';
import { crearTocata } from './tocata/tocata.js';
import { moverTrafico, nuevoTrafico, trafico } from './transito/autos.js';
import { moverPeatones, peatones } from './transito/peatones.js';
import { MODELOS } from './vehiculos/catalogo.js';
import { cargarAutos } from './vehiculos/carroceria.js';
import { crearAuto } from './vehiculos/escena.js';
import { ajustarAvenidaPrat, parque } from './zonas/avenida-prat/avenida-prat.js';
import { ponerBaquedano } from './zonas/baquedano/paseo.js';
import { caleta } from './zonas/caleta.js';
import { ajustarCavancha } from './zonas/cavancha/catastro.js';
import { cavancha2 } from './zonas/cavancha/cavancha.js';
import { despejar } from './zonas/cavancha/despejar.js';
import { ajustarFrente, frente } from './zonas/frente/frente.js';
import { ajustarLiceo, liceo } from './zonas/liceo.js';
import { ponerMonumentos } from './zonas/monumentos.js';
import { letrerosPaseo, paseo } from './zonas/paseo-cavancha/paseo.js';
import { enSenda, enVia } from './zonas/paseo-cavancha/trazado.js';
import { separarCalzadas } from './zonas/playa-brava/calzadas.js';
import { actualizarBrava } from './zonas/playa-brava/pintura.js';
import { letrerosBrava, playaBrava } from './zonas/playa-brava/playa.js';
import { ajustarTorresBrava } from './zonas/playa-brava/torres.js';
import { letrerosPlaya, playaCavancha } from './zonas/playa-cavancha/playa.js';
import { plaza21 } from './zonas/plaza-21/plaza.js';
import { FAROLES, hileras, VERDE } from './zonas/plaza-prat/jardines.js';
import { pavimentos } from './zonas/plaza-prat/pavimentos.js';

partida.calidad = Math.min(
  devicePixelRatio,
  MINIMO ? 1 : tactil ? 1.3 : Math.max(1, Math.min(1.6, Math.sqrt(2.2e6 / (innerWidth * innerHeight)))),
); // en ventanas grandes parte con menos puntos por lado

partida.noche = null;

export const fuera = p =>
  p.x < ciudad.x0 + 60 ||
  p.x > ciudad.x1 - 60 ||
  p.z < ciudad.z0 + 60 ||
  p.z > ciudad.z1 - 60 ||
  calleCerrada(p);
export const zi = { x: 1e9, z: 1e9 };
let tiempoAnterior = performance.now();
export let cuadro = 0;
let cuadrosLentos = 0;

function ciclo(t) {
  requestAnimationFrame(ciclo);
  const real = (t - tiempoAnterior) / 1000;
  tiempoAnterior = t;
  cuadro++;
  paso(real, t);
  if (cuadro % ritmo.cada === 0) {
    renderizador.shadowMap.needsUpdate = true;
  }

  /* las sombras no se rehacen en todos los cuadros */ if (partida.noche?.on) {
    partida.noche.dibujar(
      t / 1000,
      jugador.modo === 'inicio' ? 20 : jugador.x,
      jugador.modo === 'inicio' ? 16 : jugador.y,
      jugador.modo === 'inicio' ? 6 : jugador.z,
    );
  } else {
    renderizador.render(escena, cam);
  }

  if (jugador.modo === 'juego' && !document.hidden && LIVIANO) {
    medirRitmo(real);
  } else if (jugador.modo === 'juego' && !document.hidden) {
    cuadrosLentos = mezclar(cuadrosLentos, Math.min(real, 0.2), 0.04);
    /* si va lento, baja la nitidez de a poco hasta que corra bien */ if (
      cuadro % 75 === 0 &&
      cuadrosLentos > 0.023 &&
      partida.calidad > 0.7
    ) {
      partida.calidad = Math.max(0.7, partida.calidad * (cuadrosLentos > 0.035 ? 0.75 : 0.88));
      cuadrosLentos = 0.017;
      ajustar();
    }
  }
}

function paso(demora, t) {
  const { n, dt } = pasosDe(demora);
  const fx = jugador.modo === 'inicio' ? 0 : jugador.x;
  const fz = jugador.modo === 'inicio' ? 20 : jugador.z;
  cielo.material.uniforms.t.value = t / 1000;
  if (partida.mar) {
    partida.mar.uniforms.t.value = t / 1000;
  }

  if (!ciudad.listo) {
    return;
  }

  construirEdificios(fx, fz, LIVIANO ? 4 : 7);
  actualizarSuelo(fx, fz);
  actualizarBrava(fx, fz);
  actualizarLejania(fx, fz);
  if (cuadro % 40 === 0) {
    sombrasCerca(fx, fz);
  }

  if (jugador.modo === 'inicio') {
    portada(t);
    adornos();
    siluetas();
    partida.mision?.mundo(n * dt, t / 1000);
  } else {
    for (let i = 0; i < n; i++) {
      if (!$('#modal').hidden || partida.mision.pausa) {
        break;
      }

      if (jugador.auto) {
        manejar(jugador.auto, dt);
      } else {
        caminar(dt);
      }

      if (!jugador.parado) {
        moverTrafico(dt);
        moverPeatones(dt);
      }

      adornos();
      siluetas();
      partida.mision.mundo(dt, t / 1000);
    }

    camara(n * dt);
    if (cuadro % 3 === 0) {
      jugador.linea = partida.mision.linea();
      dibujarMinimapa();
    }

    if (cuadro % 12 === 0) {
      actualizarPanel();
    }

    if (partida.tAviso > 0 && (partida.tAviso -= n * dt) <= 0) {
      $('#aviso').hidden = true;
    }
  }

  if (jugador.modo === 'juego') {
    genteLejana(ritmo.lejos);
  }

  cielo.position.copy(cam.position);
  const g = (2 * sol.shadow.camera.right) / sol.shadow.mapSize.x;
  const sx = Math.round(fx / g / 8) * g * 8;
  const sz = Math.round(fz / g / 8) * g * 8;
  const y = jugador.modo === 'inicio' ? 15 : jugador.y;
  sol.target.position.set(sx, y, sz);
  sol.position.set(sx, y, sz).addScaledVector(hc, 420);
}

// deja al personaje en un punto con todo cargado alrededor
export function irA(x, z, yaw) {
  jugador.x = x;
  jugador.z = z;
  jugador.y = altura(x, z);
  suelto();
  jugador.yaw = yaw;
  jugador.pit = 0.16;
  jugador.dist = 6.5;
  partida.yo.a = yaw + PI;
  jugador.ult = performance.now();
  zi.x = 1e9;
  jugador.ya = false;
  construirEdificios(x, z, 220);
  for (let i = 0; i < 9; i++) {
    actualizarSuelo(x, z);
    actualizarBrava(x, z);
  }

  adornos();
  jugador.ya = true;
}

const AJUSTES = [
  unificarAnchos,
  ajustarAvenida,
  ajustarCavancha,
  ajustarAvenidaPrat,
  ajustarLiceo,
  ajustarFrente,
  separarCalzadas,
  ajustarTorresBrava,
  ordenarCasas,
  recortarCiudad,
];

/** Deja que la portada responda entre un paso y otro; un temporizador se frena si la pestaña queda atrás. */
function respiro() {
  return new Promise(listo => {
    const { port1, port2 } = new MessageChannel();
    port1.onmessage = () => {
      port1.close();
      listo();
    };
    port2.postMessage(0);
  });
}

/** Construye la ciudad por pasos: suelo, edificios, mar y cada zona. El orden importa: unas zonas despejan lo que dejan otras. */
async function construirCiudad() {
  const nitidez = renderizador.capabilities.getMaxAnisotropy();
  const lado = tactil ? 1950 : 3900;
  const pasos = [
    () => crearSuelo(escena, nitidez),
    prepararEdificios,
    () => (partida.plano = mapaCanvas(lado, true)),
    () => (partida.mar = crearMar(escena)),
    hileras,
    () => ponerMonumentos(escena),
    () => ponerBaquedano(escena),
    () => plaza21(escena, nitidez),
    () => cavancha2(escena, nitidez),
    () => liceo(escena),
    () => frente(escena, nitidez),
    () => parque(escena, nitidez),
    () => extra.unshift(letrerosPaseo, letrerosPlaya, letrerosBrava),
    () => ponerLetreros(escena),
    () => pavimentos(escena, malla, nitidez),
    () => paseo(escena, nitidez),
    despejar,
    () => playaBrava(escena),
    () => playaCavancha(escena),
    () => caleta(escena),
    () => armarSonido(escena),
  ];
  partida.escalaPlano = lado / (ciudad.x1 - ciudad.x0);
  for (const [i, paso] of pasos.entries()) {
    paso();
    barra(0.5 + (0.38 * i) / pasos.length, 'Levantando Iquique');
    await respiro();
  }
}

/** Saca árboles y faroles de las calles y los cruces; los que caen en una senda se corren al pasto. */
function despejarCalles() {
  const enCalzada = (x, z, m = 0) => {
    const c = calleCerca(x, z, c => !c.ped && c.hw > 1.9);
    return c && c.d < c.c.hw + m;
  };

  ciudad.arboles = ciudad.arboles.filter(
    ([x, z]) => !enCalzada(x, z, 0.4) && techo(x, z) < altura(x, z) + 0.5,
  );
  for (const lista of [VERDE, FAROLES]) {
    for (let i = lista.length; i--; ) {
      if (enCalzada(lista[i][0], lista[i][1]) || cebraCerca(lista[i][0], lista[i][1], 5)) {
        lista.splice(i, 1);
      }
    }
  }

  for (const lista of [VERDE, FAROLES, ciudad.arboles]) {
    for (let i = lista.length; i--; ) {
      const [x, z, ...resto] = lista[i];
      if (!enSenda(x, z) || (lista !== ciudad.arboles && z > 1060 && !enVia(x, z, 0.1))) {
        continue;
      }

      const corrida = [-3, 3, -5, 5, -7].find(d => !enSenda(x + d, z) && !enCalzada(x + d, z, 0.6));
      if (corrida) {
        lista[i] = [x + corrida, z, ...resto];
      } else {
        lista.splice(i, 1);
      }
    }
  }

  ciudad.arboles = ciudad.arboles.filter(([x, z]) => !cebraCerca(x, z, 5));
}

/** Anota como sólidas las mallas de la ciudad, salvo las que se atraviesan. */
function anotarSolidos() {
  const sinCuerpo = new Set(['', 'paseo', 'letreros', 'lejos', 'corbeta']);
  for (const o of escena.children) {
    if (o.isMesh && !o.isInstancedMesh && !sinCuerpo.has(o.name)) {
      anotar(o);
    }
  }
}

/** En el teléfono, las mallas grandes sueltan su copia en memoria después de dibujarse. */
function aligerarMallas() {
  for (const o of escena.children) {
    if (o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && o.geometry.attributes.position.count > 1500) {
      soltarCopia(o.geometry);
    }
  }
}

function crearElenco() {
  for (const e of ELENCO) {
    e.p = crearPersona(1, e.o);
    e.p.g.visible = false;
  }
}

/** El personaje elegido en la portada pasa a ser el del jugador. */
function tomarPersonaje(i) {
  ELENCO.forEach(e => (e.p.g.visible = false));
  partida.yo = ELENCO[i].p;
}

function crearGente() {
  for (let i = 0; i < (MINIMO ? 8 : LIVIANO ? 12 : 26); i++) {
    peatones.push(crearPersona(i + 2));
  }

  partida.tocata = crearTocata(escena, crearPersona, animar, MINIMO ? 2 : LIVIANO ? 3 : 5);
  partida.mision = crearFuga();
  partida.tocata.juntar(peatones);
}

function mostrarRecord() {
  try {
    const puntos = +localStorage.getItem('camanchaca-fuga');
    if (puntos) {
      $('#record').textContent = `Tu récord: ${puntos.toLocaleString('es-CL')} puntos`;
    }

    sessionStorage.removeItem('intento');
  } catch {
    // sin almacenamiento, el juego funciona igual
  }
}

/** Sale de la portada y empieza el robo en la Plaza Prat. */
function empezar() {
  soltarVitrina();
  jugador.modo = 'juego';
  $('#inicio').hidden = true;
  $('#hud').hidden = false;
  partida.yo.g.visible = true;
  jugador.x = 33;
  jugador.z = 5.5;
  for (let i = 0; i < (MINIMO ? 7 : LIVIANO ? 12 : 26); i++) {
    trafico.push(nuevoTrafico(null, 1));
  }

  partida.mision.robo();
  lienzo.focus();
}

/** Carga y arma todo; al final llegan las fotos del fondo y las texturas, cuando ya se puede jugar. */
export async function arrancar() {
  await Promise.all([cargar(barra, AJUSTES), cargarAutos(), cargarPersonajes(), cargarVerdor()]);
  prepararTerreno();
  await construirCiudad();
  texturizar(escena);
  despejarCalles();
  quitarLejanas(escena);
  anotarSolidos();
  await respiro();
  if (LIVIANO) {
    trocear(escena);
  }

  prepararZonas(escena);
  crearElenco();
  if (LIVIANO) {
    aligerarMallas();
  }

  barra(0.9, 'Armando la tocata');
  await respiro();
  crearGente();
  partida.noche = crearNoche({ sc: escena, rd: renderizador, cam, FAROLES, LIV: LIVIANO });
  alElegir(tomarPersonaje, aplicarModo);
  ajustar();
  ciudad.listo = true;
  requestAnimationFrame(ciclo);
  barra(1, ' ');
  mostrarRecord();
  ciudadLista(empezar);
  const nitidez = renderizador.capabilities.getMaxAnisotropy();
  await Promise.all([crearFondo(escena, nitidez), cargarTexturas(nitidez)]).catch(e =>
    console.warn('Se juega sin los detalles del fondo:', e.message),
  );
}

// acceso desde la consola del navegador, para probar y medir
window.camanchaca = {
  partida,
  J: jugador,
  K: teclas,
  M: ciudad,
  sc: escena,
  cam,
  rd: renderizador,
  radio,
  ELENCO,
  MODELOS,
  paso,
  manejar,
  crearAuto,
  correrOtro,
  ponerHora,
  ponerModo,
  ambiente,
  trafico,
  peatones,
};
