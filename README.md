# Ecosystems 2027

Simulador de ecosistemas en el navegador. Organismos con genes sujetos a mutación y
selección natural viven sobre un tablero cilíndrico con días, noches y estaciones.

Todos los organismos viven de la luz. Moverse cuesta energía, y almacenarla para el invierno
también. ¿Cuándo compensa cada cosa? Hay tres experimentos, y un solo motor los ejecuta
todos cambiando parámetros:

1. **El coste de moverse.** Una sola especie, que salta a ciegas.
2. **Dos especies.** Se añade otra que avanza en línea recta. ¿Se extingue una?
3. **Herencia del rumbo.** Una tercera puede heredar el rumbo de su progenitor. ¿Cuál gana?

Qué se busca con todo esto (el método y las características de los ecosistemas que se quieren
reproducir) está en [FILOSOFIA.md](FILOSOFIA.md).

El modelo completo está en [ESPECIFICACION.md](ESPECIFICACION.md). Las fichas de los
experimentos, con sus parámetros exactos, las órdenes para repetirlos y lo que se ha
encontrado, están en [experimentos/](experimentos/).

## Cómo se usa

La app está publicada en <https://salasgar.github.io/Ecosystems2027/>: se abre desde
cualquier navegador, sin instalar nada.

Para ejecutarla en local hace falta un servidor, porque los módulos de JavaScript no cargan
desde `file://`:

```
npm run servir
```

y abrir <http://localhost:8027>. No hay nada que instalar ni que compilar.

- **Experimento.** El selector «Experimento» carga los parámetros y la semilla de la ficha
  elegida y reinicia: es la forma rápida de repetir uno. Los experimentos van agrupados por la
  característica de los ecosistemas que estudian (las de [FILOSOFIA.md](FILOSOFIA.md)). La
  cabecera dice qué experimento está cargado y cuál es su característica, con un enlace a su
  ficha, y avisa si se ha cambiado algo (qué parámetros, o la semilla); «Restaurar el
  experimento» vuelve a lo de la ficha.
- **Descripción.** Debajo de las gráficas, «Sobre este experimento» explica el experimento
  cargado: primero un resumen del ecosistema y sus reglas, y después el detalle, capturas,
  gráficas y lo que se ha encontrado. El enlace «descripción» de la cabecera lleva hasta ella.
- **Mapa.** Un píxel por casilla, con el norte arriba. Lo sombreado es de noche. El color
  muestra la magnitud elegida en «Color» (también la especie). Al pulsar una casilla se ve
  su organismo. Su altura está limitada para que debajo se vean las gráficas; «Mapa a todo
  el ancho» quita el límite.
- **Paradas.** «Parar a los N años» detiene la simulación justo al cumplirse (los años se
  cuentan como en el eje de las gráficas) y «Parar si se extingue una especie», al empezar
  el día siguiente a la extinción. Después se puede seguir con «Reproducir».
- **Extinciones.** Cuando desaparece una especie se anota el día bajo el mapa y con una
  línea vertical en la gráfica de organismos por especie. Se guardan con la simulación.
- **Parámetros.** Casi todos se pueden cambiar con la simulación en marcha. Los del
  tablero y la población inicial se aplican al pulsar «Reiniciar».
- **Semilla.** La misma semilla con los mismos parámetros repite exactamente la misma
  simulación.
- **Gráficas.**
  - Población: organismos, nacimientos y muertes.
  - Genes: cómo se reparte la población en cada gen y en cada capacidad (fotosíntesis, ataque,
    defensa…) a lo largo del tiempo.
  - Latitud: ocupación, velocidad, capacidad de almacenamiento y media de cada capacidad
    (fotosíntesis, ataque, defensa…) por latitud y fecha.
  - Migración: la población frente al sol, y cuánto se desplazan los linajes.
  - Energía: en qué se gasta.
  - Estrategias: velocidad frente a capacidad en el momento actual.
  - Especies: organismos y velocidad media de cada especie, y fidelidad al rumbo de los
    herederos.
- **Archivos.** Se pueden exportar e importar los parámetros (JSON), exportar las series
  (CSV con `;` y coma decimal, para hoja de cálculo en español) y guardar o cargar la
  simulación entera (`.eco`) para continuarla otro día. Se exportan la semilla y los
  parámetros de la simulación en marcha; si el panel tiene otros, la app lo avisa.
  El archivo lleva además, en `cambios`, cada cambio de parámetros hecho en marcha, con el
  ciclo exacto desde el que actúa, y en `parametrosIniciales`, los del principio. Al importar
  se ponen los últimos valores (`parametros`); los cambios no se repiten solos.

## Enlaces a una configuración

Un enlace puede abrir la app con un experimento, unos parámetros cambiados y una semilla ya
puestos. Al final del panel de parámetros hay dos botones que copian el de lo que hay en ese
momento en el panel:

- «Copiar enlace a esta configuración» da uno corto, con lo que cambia respecto a la ficha del
  experimento. Si más adelante se cambia la ficha, el enlace abre otra cosa, y la app lo avisa.
- «Copiar enlace completo, para publicar» da uno de unos 4700 caracteres, con todos los
  parámetros: abre siempre los mismos, aunque se cambie la ficha.

También se pueden escribir a mano. Tres ejemplos:

- El experimento 6, tal como está en su ficha:
  <https://salasgar.github.io/Ecosystems2027/#exp=06>
- El 8 con cinco veces más mutación y otra semilla:
  <https://salasgar.github.io/Ecosystems2027/#exp=08&semilla=7&mutacionLetra=0.01>
- La segunda parte del 8 con otra semilla, que se pone en marcha sola a la máxima velocidad:
  <https://salasgar.github.io/Ecosystems2027/#exp=08/capacidades&semilla=2&auto=1&ritmo=max>

Detrás de `#` van pares `clave=valor` separados por `&`, en cualquier orden:

| Clave | Qué es |
|---|---|
| `exp` | El número del experimento, y su parte si la tiene (`08/capacidades`). Sin ella, parámetros libres, a partir de los valores por defecto. |
| `ficha` | Huella de la ficha con la que se hizo el enlace, para avisar si ha cambiado. La pone el botón; a mano no hace falta. |
| `semilla` | Un entero entre 0 y 4294967295. Sin ella, la de la ficha. |
| `auto` | `1` para que se ponga en marcha sola. Los botones no lo escriben: se añade a mano. |
| `ritmo` | `20`, `100`, `1000` o `max`, como en el selector «Ritmo». También se añade a mano. |
| cualquier parámetro | Su clave en `js/motor/parametros.js`, con punto decimal. Solo hacen falta los que cambian respecto a la ficha. |

Lo que el enlace no dice sale de la ficha del experimento, así que un enlace antiguo sigue
valiendo cuando se añaden parámetros nuevos. `auto` y `ritmo` solos no abren nada: hace falta un
experimento, una semilla o algún parámetro. Un parámetro desconocido o un valor que no vale se
ignora, y se avisa encima de los parámetros. En cuanto se cambia algo en el panel, el enlace
desaparece de la barra de direcciones, porque ya no dice lo que hay.

## Herramientas sin interfaz

```
npm test                           # tests del motor
node herramientas/rendimiento.mjs  # velocidad, en nanosegundos por paso de organismo
node herramientas/calibrar.mjs --semillas 1,2,3 --anios 20 ganancia=2.1
node herramientas/capturas.mjs --parametros experimentos/02-dos-especies/parametros.json \
     --fechas 30.25 --color especie --salida mapa   # el mapa en PNG en esas fechas (en años)
node herramientas/graficas-descripciones.mjs        # gráficas de las descripciones de la app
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

### Especies y desplazamiento

```
node herramientas/especies.mjs --parametros experimentos/03-herencia-del-rumbo/parametros.json
node herramientas/desplazamiento.mjs --parametros experimentos/01-coste-de-moverse/parametros.json
```

`especies.mjs` enfrenta a las especies en varias semillas a la vez y sigue, año a año,
cuántos organismos quedan de cada una, su velocidad, hacia dónde apuntan sus rumbos y cómo
se reparte el gen de fidelidad; para cuando solo queda una. `desplazamiento.mjs` sigue a
cada organismo desde que nace hasta que muere y resume cuánto se ha movido en vida.

Las dos admiten `--parametros archivo.json` (el formato que exporta la app) y, detrás,
cambios sueltos `clave=valor`.

### Muertes y cría

```
node herramientas/muertes-y-cria.mjs --parametros experimentos/01-coste-de-moverse/parametros.json
```

`muertes-y-cria.mjs` separa la muerte al azar de la inanición (por organismo y año, y qué
parte de las muertes es al azar) y mide qué parte de su energía gasta un organismo cada vez
que cría. Para esto último simula con una copia temporal del motor que avisa al nacer cada
cría; el motor del repositorio no se toca y la simulación es la misma.

### Ataque, fotosíntesis y defensa

```
node herramientas/capacidades.mjs --parametros experimentos/06-ataque-fotosintesis-defensa/parametros.json
```

`capacidades.mjs` ejecuta el experimento 6 en varias semillas: sigue cada pocos días el reparto
medio entre ataque, fotosíntesis y defensa, los tipos de organismo, las muertes por depredación y
en qué parte de las parejas de vecinos uno puede comerse al otro, y al final dice si cada
ejecución acaba en equilibrio, en ciclos o en extinción. Con el gen de parentesco da también el
reparto del umbral. Con las opciones añadidas del experimento añade sus propias tablas: la
característica sin efecto frente al ataque, las peleas del combate al azar, los dos tipos de
ataque y, si la luz cambia con los años, la evolución del reparto con la luz. `--salida
archivo.csv` guarda además la serie de cada semilla.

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
  cifras.js        qué capacidades hay en un mundo y su cifra de 0 a 100, para las estadísticas
  serializar.js    guardar y cargar
  capacidades.js   ataque, fotosíntesis y defensa; gen de parentesco (experimento 6)
js/automatas/    el autómata sin azar del experimento 20 y su página, automatas.html
js/trabajador/   Worker que ejecuta el motor sin bloquear la página
js/ui/           mapa, panel de parámetros y gráficas en canvas
  visibles.js      qué parámetros y qué colores del mapa se enseñan: solo los que hacen algo
                   con lo que hay puesto (al añadir un parámetro, ponerle aquí su regla)
  visibles-graficas.js  lo mismo para las gráficas, sus líneas y las pestañas
  enlaces.js       direcciones que abren la app con una configuración: escribirlas y leerlas
  direccion.js     cuándo se abre el enlace de la dirección y cuándo se quita
tests/           node --test
herramientas/    rendimiento, calibración, lotes, linajes, especies, desplazamiento,
                 muertes y cría
experimentos/    una ficha por experimento: parámetros, órdenes, resultados y hallazgos
resultados/      CSV y análisis sueltos del experimento 1
```

Sin dependencias y sin compilación. Requiere Node 22 o posterior para los tests.

© 2026 Juan Luis Salas García.
