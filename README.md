# Ecosystems 2027

Simulador de ecosistemas en el navegador. Organismos con genes sujetos a mutación y
selección natural viven sobre un tablero cilíndrico con días, noches y estaciones.

**Experimento 1: el coste de moverse.** Todos los organismos viven de la luz. Moverse
cuesta energía, y almacenarla para el invierno también. ¿Cuándo compensa cada cosa?

El modelo completo está en [ESPECIFICACION.md](ESPECIFICACION.md).

## Cómo se usa

La app está publicada en <https://salasgar.github.io/Ecosystems2027/>: se abre desde
cualquier navegador, sin instalar nada.

Para ejecutarla en local hace falta un servidor, porque los módulos de JavaScript no cargan
desde `file://`:

```
npm run servir
```

y abrir <http://localhost:8027>. No hay nada que instalar ni que compilar.

- **Mapa.** Un píxel por casilla, con el norte arriba. Lo sombreado es de noche. El color
  muestra la magnitud elegida en «Color». Al pulsar una casilla se ve su organismo.
- **Parámetros.** Casi todos se pueden cambiar con la simulación en marcha. Los del
  tablero y la población inicial se aplican al pulsar «Reiniciar».
- **Semilla.** La misma semilla con los mismos parámetros repite exactamente la misma
  simulación.
- **Gráficas.**
  - Población: organismos, nacimientos y muertes.
  - Genes: cómo se reparte la población en cada gen a lo largo del tiempo.
  - Latitud: ocupación, velocidad y capacidad por latitud y fecha.
  - Migración: la población frente al sol, y cuánto se desplazan los linajes.
  - Energía: en qué se gasta.
  - Estrategias: velocidad frente a capacidad en el momento actual.
- **Archivos.** Se pueden exportar e importar los parámetros (JSON), exportar las series
  (CSV con `;` y coma decimal, para hoja de cálculo en español) y guardar o cargar la
  simulación entera (`.eco`) para continuarla otro día.

## Herramientas sin interfaz

```
npm test                           # tests del motor
node herramientas/rendimiento.mjs  # velocidad, en nanosegundos por paso de organismo
node herramientas/calibrar.mjs --semillas 1,2,3 --anios 20 ganancia=2.1
```

`calibrar.mjs` ejecuta la simulación sin dibujar y resume cada año en una línea. Acepta
cualquier parámetro como `clave=valor`; las claves están en `js/motor/parametros.js`.

### Lotes de experimentos

`barrido.mjs` ejecuta muchas simulaciones en paralelo variando parámetros y resume cada una
en una fila de un CSV (media de los últimos años):

```
node herramientas/barrido.mjs --varia costeCapacidad=5e-6,2e-5,8e-5 \
     --semillas 1,2,3 --anios 15 --media 5 --salida resultados/capacidad.csv
```

Varias listas `--varia` van emparejadas: la primera simulación usa el primer valor de cada
una, la segunda el segundo, y así. Sirve para mover dos parámetros a la vez; por ejemplo,
alargar el día acortando el número de días para que el año dure lo mismo en ciclos de reloj.
Los resultados de los experimentos hechos están en `resultados/`.

### Linajes

`linajes.mjs` sigue la línea de antepasados de cada organismo: tras unos años de
calentamiento, anota la fila de todos varias veces por año, y las crías heredan las
anotaciones. Al final dice qué fracción de las líneas no sale de los trópicos, cuáles
cambian de hemisferio con las estaciones y cuánto tardan en atravesar la zona tropical.

```
node herramientas/linajes.mjs --calentamiento 10 --anios 10 --muestras 16 ganancia=2.1
```

## Estructura

```
index.html  css/estilos.css
js/motor/        el modelo, sin nada del navegador: funciona igual en Node
  parametros.js    tabla de parámetros: valores por defecto, rangos, avisos
  azar.js          generador aleatorio con semilla
  astronomia.js    latitud, declinación y horas de luz
  mundo.js         estado: tablero y organismos en arrays tipados
  ciclo.js         el ciclo de reloj
  estadisticas.js  qué se mide          serie.js   series de memoria acotada
  serializar.js    guardar y cargar
js/trabajador/   Worker que ejecuta el motor sin bloquear la página
js/ui/           mapa, panel de parámetros y gráficas en canvas
tests/           node --test
herramientas/    rendimiento, calibración, lotes y linajes
resultados/      CSV de los experimentos hechos
```

Sin dependencias y sin compilación. Requiere Node 22 o posterior para los tests.

© 2026 Juan Luis Salas García.
