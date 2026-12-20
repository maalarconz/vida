# Vida en píxeles

Simulador de vida en una cuadrícula de píxeles. Creas especies de colores, les das reglas y ves cómo se mueven, se multiplican, comen y desaparecen.

## Cómo usarlo

Abre `index.html` en el navegador (no necesita instalación ni servidor).

- **Cuadrícula:** ancho, alto, tamaño de píxel, 4 u 8 vecinos, bordes conectados o paredes. Se pinta con el ratón o el dedo.
- **Especies:** nombre, color y porcentaje que ocupa al repoblar. Opcionalmente, nacimiento espontáneo en celdas vacías según el número de vecinos (como el Juego de la vida).
- **Reglas:** "si <condición>, entonces <acción>, con un % de probabilidad". Cada turno, cada organismo hace la primera regla que se cumple y que puede ejecutar.
  - Condiciones: siempre, vecinos de una especie (o vacíos, o cualquiera), edad, turnos sin comer.
  - Acciones: quedarse quieto, moverse (al azar, hacia o lejos de una especie), multiplicarse, comerse a otra especie (deja una cría o se mueve a su sitio), convertirse en otra especie, desaparecer.
- **Guardar y abrir:** lista de reglas guardadas, exportar e importar como `.json`.

## Archivos

- `index.html`: la interfaz.
- `sim.js`: el motor de la simulación (también funciona en Node: `require('./sim.js')`).
- `presets.js`: los ejemplos (Juego de la vida, Ecosistema, Piedra papel tijera).
