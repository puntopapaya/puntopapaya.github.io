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
| `datos/` | Calles y casas, relieve, foto satelital, fotos de fondo y personajes de Blender |
| `ilustraciones/` | Retratos para elegir personaje |
| `musica/` | Canciones de Lokos de Aka |
| `js/` | Código del juego |

### Dentro de `js/`

| Carpeta | Qué contiene |
| --- | --- |
| `principal.js` | Arranque y ciclo del juego. Es el mejor lugar para empezar a leer |
| `nucleo/` | Lo que usa todo lo demás: escena, estado, sólidos y utilidades |
| `ciudad/` | Calles, suelo, edificios comunes, mar y letreros |
| `zonas/` | Lugares hechos a mano, una carpeta por zona |
| `ambiente/` | Día, sunset y noche |
| `personajes/` | Cuerpos, ropa, animación y personajes elegibles |
| `vehiculos/` | Modelos de autos, insignias y el Demio |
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

La versión liviana usa formas con menos lados, sombras más acotadas y gente lejana sin contorno. Además parte las zonas grandes en trozos (`js/ciudad/trozos.js`) para dibujar solo lo que se ve. Si aun así va lento, `js/nucleo/ritmo.js` baja el detalle por niveles.

## Personajes de Blender

El Ladrón está modelado en Blender. Su malla (`datos/personajes/ladron.bin`) usa el mismo esqueleto que los demás, por eso comparte sus animaciones. La carga `js/personajes/esculpido.js`, y en `elenco.js` se indica quién la usa.

## Para probar

En la consola del navegador, `camanchaca` da acceso a la partida, el jugador y la escena. Por ejemplo, `camanchaca.partida.mision.fuga(0)` salta directo a la fuga.
