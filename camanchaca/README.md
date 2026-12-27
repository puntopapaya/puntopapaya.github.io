# Camanchaca

Juego en 3D ambientado en Iquique. Hay que robar las llaves de un Demio durante una tocata en la Plaza Prat, correr por el Paseo Baquedano y escapar en auto por la costanera hasta Bajo Molle.

Está hecho con JavaScript y [Three.js](https://threejs.org), sin compilación ni instalación.

## Cómo abrirlo

El navegador pide un servidor para cargar los módulos. Desde esta carpeta:

```bash
python3 -m http.server 8000
```

Después se abre `http://localhost:8000`. Con `?liviano` al final de la dirección se carga la versión para teléfonos.

## Carpetas

| Carpeta | Qué contiene |
| --- | --- |
| `index.html` | Página, menús y textos |
| `estilos/` | Apariencia de los menús y del panel |
| `datos/` | Calles y casas, relieve, foto satelital, fotos de fondo, texturas y modelos de Blender |
| `ilustraciones/` | Retratos para elegir personaje |
| `musica/` | Canciones de Lokos de Aka |
| `js/` | Código del juego |

### Dentro de `js/`

| Carpeta | Qué contiene |
| --- | --- |
| `portada.js` | Lo primero que se carga: muestra la portada y pide el resto |
| `principal.js` | Arma la ciudad y mueve el juego. Es el mejor lugar para empezar a leer |
| `nucleo/` | Lo que usa todo lo demás: descargas, escena, estado, sólidos y utilidades |
| `ciudad/` | Calles, suelo, texturas, edificios comunes, mar y letreros |
| `zonas/` | Lugares hechos a mano, una carpeta por zona |
| `ambiente/` | Día, sunset y noche |
| `personajes/` | Cuerpos, ropa, animación y personajes elegibles |
| `vehiculos/` | Modelos de autos, colores e insignias |
| `jugador/` | Controles, caminar, parkour, manejar y cámara |
| `transito/` | Autos y peatones |
| `tocata/` | La banda y su público |
| `mision/` | Robo, corrida y fuga |
| `interfaz/` | Panel, minimapa, menús y selección de personaje |
| `audio/` | Efectos y radio |

## Convenciones

- Un tema por archivo. La primera línea dice de qué se trata.
- Nombres en español. Las constantes compartidas van en `MAYUSCULAS`.
- Las medidas están en metros: `x` crece hacia el este, `z` hacia el sur e `y` hacia arriba.
- Cada zona tiene un `base.js` con sus herramientas y un archivo que la arma completa.
- El orden en que se arma la ciudad está en `construirCiudad()`, dentro de `principal.js`. Importa, porque unas zonas despejan lo que dejan otras.

## Qué parte de la ciudad se ve

Por ahora está abierto solo el recorrido de la misión: Plaza Prat, Paseo Baquedano y la costanera hasta Bajo Molle. Las calles y cruces están completos en toda la ciudad; fuera del recorrido solo se esconden las casas.

Para abrir otra calle principal se agrega su nombre a `CALLES_ACTIVAS`, en `js/ciudad/recorrido.js`. Ahí mismo se cambia cuántos metros se ven a cada lado.

Detrás de las cuadras abiertas hay fotos de los edificios que quedaron cerrados (`datos/fondo/`), para que la ciudad no se vea cortada. Los tramos donde pasa una calle activada se quitan solos.

## En el teléfono

La versión liviana usa formas con menos lados, sombras más acotadas. El suelo lejano va en pocas mallas (`js/ciudad/suelo.js`). Además parte las zonas grandes en trozos (`js/ciudad/trozos.js`) para dibujar solo lo que se ve. Si aun así va lento, `js/nucleo/ritmo.js` baja el detalle por niveles.

## Cómo se carga

1. `js/portada.js` muestra la selección de personaje. Se puede elegir y apretar Jugar de inmediato.
2. Mientras tanto se descargan los datos y `js/principal.js` arma la ciudad por pasos, con pausas para que la portada responda.
3. Con la partida lista llegan las fotos de fondo y las texturas. Si alguna falla, el juego sigue con colores lisos.

Los mapas y modelos (`.bin`) van comprimidos. Los lee `js/nucleo/descargas.js`.

## Apariencia

Pintada a mano, con diseño propio:

- `js/ambiente/acabado.js`: color final y luz suave de toda la ciudad. Se carga desde `js/nucleo/escena.js`, antes que cualquier material.
- `js/ambiente/hora.js`: luces y cielo de cada modo.
- `js/personajes/materiales.js` y `armar.js`: pintura, borde de luz y proporción de los personajes.
- `js/nucleo/luces.js`: brillo de los autos (`barniz`) y color del borde de luz (`filo`).
- `estilos/juego.css`: colores (`:root`) y marco escalonado (`--marco`, `--escalones`), inspirado en la chakana.

## Texturas

`datos/texturas/materiales.jpg` junta seis materiales en gris (asfalto, hormigón, arena, pasto, estuco y madera), repintados a pinceladas por `modelos/texturas.py`. Solo aportan la mancha; el color lo sigue poniendo el juego. `js/ciudad/texturas.js` las aplica:

- `conectarSuelo` al suelo de la ciudad y `conGranoSuelo` a los pisos con dibujo propio, como el del Paseo Baquedano.
- `conGrano` a los muros. Un material con `userData.madera` recibe tabla en vez de estuco.

Las fotos son de [Poly Haven](https://polyhaven.com), de uso libre (CC0).

## Modelos de Blender

Los autos, la gente, los árboles y los faroles se modelan en Blender y se guardan como kits de piezas en `datos/`. Cada pieza trae una versión de cerca y otra liviana para verla de lejos.

| Kit | Qué trae | Quién lo usa |
| --- | --- | --- |
| `datos/autos/autos.bin` | Demio, Vitz, Cube, Fit, Note, Hilux, la patrulla Charger y las ruedas | `js/vehiculos/` |
| `datos/personajes/gente.bin` | Cabezas, pelo, ropa, accesorios, uniforme de los pacos, el Ladrón y el Ekeko | `js/personajes/` |
| `datos/ciudad/adornos.bin` | Palmera, árbol, poste de luz y faroles | `js/ciudad/verdor.js` |

`js/nucleo/kit.js` lee los kits. Las piezas no traen colores sino zonas (`piel`, `ropa`, `pintura`), y el juego decide el color de cada una.

Cada persona se arma juntando piezas: `vecinos.js` elige cuáles y de qué color, y `armar.js` las une en una sola malla. Para vestir a alguien de paco basta con `crearPersona(id, { uniforme: 'paco' })`.

## Para probar

En la consola del navegador, `camanchaca` da acceso a la partida, el jugador y la escena. Por ejemplo, `camanchaca.partida.mision.fuga(0)` salta directo a la fuga.
