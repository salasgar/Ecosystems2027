# Experimentos

Cada experimento tiene su carpeta, con todo lo necesario para repetirlo sin tocar el código:

| Archivo | Qué es |
|---|---|
| `EXPERIMENTO.md` | La ficha: la pregunta, en qué cambia el modelo, las órdenes exactas, los resultados y los hallazgos. |
| `parametros.json` | Todos los parámetros del modelo y la semilla, en el formato que exporta e importa la app. |
| `resultados/` | La salida, tal cual, de las órdenes de la ficha. |
| `descripcion.html` | Lo que enseña la app debajo de las gráficas al cargar el experimento: un resumen del ecosistema y sus reglas, y después el detalle y lo que se ha encontrado. Fragmento de HTML con rutas relativas a la carpeta. |
| `imagenes/` | Capturas del mapa, gráficas e infografías de la descripción. Salen de `herramientas/capturas.mjs` y `herramientas/graficas-descripciones.mjs`. |

Un solo motor (`js/motor/`) ejecuta todos los experimentos menos el 20: lo único que cambia de uno a otro
son los parámetros. El 20 es un autómata propio, sin azar (`js/automatas/`), y en vez de `parametros.json`
lleva `modelo-propio.json`. El modelo está descrito en [ESPECIFICACION.md](../ESPECIFICACION.md).

Los experimentos están clasificados por la característica de los ecosistemas que estudian, de las
numeradas en [FILOSOFIA.md](../FILOSOFIA.md). El número de cada experimento es su identificador y no
cambia: es el de su carpeta, y va por orden de creación.

| Característica | Nº | Experimento | Pregunta | Etiqueta de git |
|---|---|---|---|---|
| **1. Biodiversidad** | 6 | [Ataque, fotosíntesis y defensa](06-ataque-fotosintesis-defensa/EXPERIMENTO.md) | Tres capacidades que suman 100: ¿equilibrio, ciclos o autodestrucción? | sin etiqueta; está en `main` |
|  | 16 | [Especialistas y generalistas](16-especialistas-y-generalistas/EXPERIMENTO.md) (cerrado, con resultado negativo) | Con varias armas y un talón de Aquiles obligado, ¿conviven cazadores especialistas y generalistas? | — |
|  | 24 | [Parásitos con un hospedador modelo](24-parasitos/EXPERIMENTO.md) (también de la 6 y de la D) | Si cada parásito solo infecta a los que se parecen a su modelo, ¿ser raro protege y da biodiversidad? | — |
|  | 29 | [Recursos que se agotan](29-recursos-que-se-agotan/EXPERIMENTO.md) | Si hay tres recursos y cada uno se agota por su lado, ¿se parte una población de iguales en varios oficios que conviven? | — |
| **2. Cooperación y comercio** | 26 | [¿Evoluciona el trueque?](26-trueque/EXPERIMENTO.md) (la tocan también el 6, con el gen de parentesco, y el 27, que mira si se deja pasar luz a los parientes) | Si hacen falta dos minerales y cada uno abunda en una mitad del tablero, ¿acaban cambiándolos con los vecinos, aunque ofrecer cueste? | — |
| **3. Medio físico** | 5 | [Barreras geográficas](05-barreras-geograficas/EXPERIMENTO.md) (terminado; hallazgos 5.1 a 5.7) | Si se divide el ecosistema en regiones semiaisladas, ¿se vuelve más estable o más inestable? ¿Favorecen las barreras la deriva genética? | sin etiqueta; está en `main` |
|  | 27 | [Competencia por la luz](27-competencia-por-la-luz/EXPERIMENTO.md) (también de la 2) | Si la luz se reparte por zonas y por orden, ¿se acapara más de lo que conviene a todos? ¿Se deja pasar a los parientes? ¿Qué para la carrera por ser el más alto? | — |
| **4. Pluricelularidad** | 25 | [Quedarse pegado a la madre](25-colonias/EXPERIMENTO.md) (toca de refilón la 2) | Si las hijas pueden nacer unidas a su madre y los unidos se defienden, ¿evoluciona el quedarse pegado? ¿Cómo de grande tiene que ser la ventaja? | — |
| **5. Orden a partir del caos** | 8 | [Cromosoma circular](08-cromosoma-circular/EXPERIMENTO.md) | Si se siembran cromosomas al azar, ¿se enciende la vida sola? | sin etiqueta; está en `main` |
| | 8, segunda parte (es de la característica 1, biodiversidad) | [Varias capacidades en el cromosoma](08-cromosoma-circular/EXPERIMENTO.md#segunda-parte-varias-capacidades-que-compiten-por-el-cromosoma) | Si las capacidades compiten por el sitio del cromosoma, ¿salen formas de vida distintas? | sin etiqueta; está en `main` |
| | 8, tercera parte (es de la característica 1, biodiversidad) | [Tóxicos en medio tablero](08-cromosoma-circular/EXPERIMENTO.md#tercera-parte-un-biotopo-que-no-es-igual-en-todas-partes) | Si cada parte del tablero pide una capacidad distinta, ¿sale una forma de vida para cada sitio? | sin etiqueta; está en `main` |
|  | 17 | [Rutas metabólicas al azar](17-rutas-metabolicas/EXPERIMENTO.md) | Con una química sorteada al azar, ¿se quedan los organismos con las rutas que los hacen viables? | — |
|  | 32 | [Rutas metabólicas con nutrientes y tóxicos](32-nutrientes-y-toxicos/EXPERIMENTO.md) | Si el medio da sustancias distintas según el sitio, ¿aparece un metabolismo propio de cada zona? | — |
| **6. Complejidad** | 4 | [Plantas, herbívoros y carnívoros](04-depredadores/EXPERIMENTO.md) | ¿Es más estable un ecosistema con carnívoros que sin ellos? | sin etiqueta; está en `main` |
|  | 28 | [Carroña](28-carrona/EXPERIMENTO.md) (también de la 1) | Si los muertos se quedan en el tablero y se pueden comer, ¿sale un grupo que viva de ellos? ¿Cuánto tiene que compensar especializarse? | — |
|  | 30 | [Sucesión ecológica en tierra nueva](30-sucesion-ecologica/EXPERIMENTO.md) | Si los muertos van haciendo el suelo, ¿se coloniza la roca por etapas? ¿Abren los primeros la puerta a los siguientes? | — |
| **7. Reproducción sexual** | 23 | [Sexo en el cromosoma](23-sexo-en-el-cromosoma/EXPERIMENTO.md) | Si una cría mezcla el cromosoma de dos organismos, ¿se queda el gen que lo hace? ¿Hasta qué coste, y en qué ambientes? | — |
| **8. Ritmo de la evolución** | 19 | [La longitud del cromosoma](19-longitud-del-cromosoma/EXPERIMENTO.md) | Si se insertan y borran letras y cada una cuesta, ¿qué longitud es la óptima en cada ecosistema? | sin etiqueta; está en `main` |
|  | 21 | [La escasez de fósiles de transición](21-fosiles-de-transicion/EXPERIMENTO.md) | Si una presión nueva obliga a cambiar a una especie, ¿la hunde tanto que la transición casi no deja fósiles? ¿Y cambia por eso más deprisa? | — |
| **9. Ciclo vital** | 22 | [Crías baratas o caras según la latitud](22-crias-baratas-o-caras/EXPERIMENTO.md) | ¿Se dan crías más baratas donde la tierra se vacía y se repuebla cada año? | — |
| **10. Dispersión y migración** | 1 | [El coste de moverse](01-coste-de-moverse/EXPERIMENTO.md) | ¿Compensa pagar por desplazarse? ¿Cuánto se mueven? | `experimento-1` |
|  | 2 | [Dos especies](02-dos-especies/EXPERIMENTO.md) | Errantes contra organismos con rumbo: ¿se extingue una? | `experimento-2` |
|  | 3 | [Herencia del rumbo](03-herencia-del-rumbo/EXPERIMENTO.md) | ¿Cuál de las tres especies gana y hacia dónde evoluciona la fidelidad? | `experimento-3` |
| **11. Complejidad a partir de reglas simples** | 20 | [El Juego de la Vida con depredadores](20-automatas-presa-depredador/EXPERIMENTO.md) (también de la 5; no usa el motor: se ve en [automatas.html](../automatas.html)) | Con cuatro reglas y sin azar, ¿salen solos el ciclo de presa y depredador, el caos y, del caos, estructuras? | — |
| **12. Callejones evolutivos sin salida** | 18 | [Callejones en el cromosoma](18-callejones/EXPERIMENTO.md) | Si un gen se ha desarrollado pegado a otro, ¿se queda corto para siempre? ¿Le abre la salida que las copias se sumen? | sin etiqueta; está en `main` |
|  | 8, réplica de una parte del artículo | [La puerta trasera](08-cromosoma-circular/replica-puerta-trasera/REPLICA.md) | ¿Se escapa de un callejón pasando por cazadora en mundos nuevos? ¿Es lo habitual? ¿Hace falta? | sin etiqueta; está en `main` |
| **Fuera de las numeradas: tamaño del cuerpo** | 31 | [Tamaño, superficie y volumen](31-tamano-superficie-volumen/EXPERIMENTO.md) | Si lo que se capta crece con la superficie y lo que se gasta con el volumen, ¿en qué tamaño se queda la población? ¿Es el que sale de una cuenta a mano? | — |

Los hallazgos de todos, juntos y numerados, están en [HALLAZGOS.md](HALLAZGOS.md). Las ideas
para experimentos futuros, recogidas de notas de 2003 a hoy, están en [IDEAS.md](IDEAS.md).

## Cómo repetir un experimento

**En la app.** En el panel de parámetros, el selector «Experimento» carga el `parametros.json`
de la ficha (parámetros y semilla) y reinicia. También vale «Importar parámetros» con ese
archivo y después «Reiniciar». La app enseña una sola simulación; las cifras de las fichas
salen de varias semillas, con las herramientas de abajo.

**Con un enlace.** La dirección de la app puede llevar el experimento, la semilla y los
parámetros que cambian: <https://salasgar.github.io/Ecosystems2027/#exp=08&semilla=7&mutacionLetra=0.01>.
El formato está en el [README](../README.md#enlaces-a-una-configuración). El número del
experimento es lo que lo identifica en los enlaces: si se cambia, los que ya se hayan repartido
dejan de valer. Si se cambian los parámetros de su ficha, los enlaces cortos abren otra cosa (la
app lo avisa); los completos, lo mismo que antes.

**Sin interfaz.** Cada ficha da sus órdenes. Todas tienen esta forma:

```
node herramientas/<herramienta>.mjs --parametros experimentos/<carpeta>/parametros.json \
     --semillas 1,2,3 --anios 50 [clave=valor ...]
```

- `--parametros` lee el archivo de la ficha. Como lleva **todos** los parámetros, el
  resultado no depende de los valores por defecto del programa, que pueden cambiar.
- Los `clave=valor` de detrás cambian parámetros sueltos sobre ese archivo. Así se hacen
  las variantes de cada experimento.
- La salida estándar es el informe que está guardado en `resultados/`; por la de errores va
  el seguimiento año a año.

Hace falta Node 22 o posterior y nada más: no hay dependencias.

## Hasta qué punto sale lo mismo

- **Mismos parámetros, misma semilla y mismo código dan exactamente la misma simulación**,
  número a número. El azar sale de un generador con semilla (sfc32) y el motor no usa nada
  que dependa del reloj ni del orden de los hilos. Cada semilla se simula entera en su hilo.
- **El código de cada experimento está marcado con una etiqueta de git** (la de la tabla).
  Para repetirlo con el código exacto: `git checkout experimento-2`.
- **El motor nuevo repite los experimentos anteriores.** Con `fraccionConRumbo = 0` y
  `fraccionHerederos = 0` hace lo mismo, número a número, que el motor de antes de que
  hubiera especies. `tests/replicabilidad.test.js` lo vigila: ejecuta un rato cada
  experimento en un tablero pequeño y compara el resultado con el que se apuntó al
  guardarlo (el del experimento 1, calculado con el motor antiguo). Si un cambio futuro
  altera un experimento ya hecho, ese test falla.
- **Entre versiones de Node puede variar el último decimal.** El motor usa `Math.exp`,
  `Math.log`, `Math.sin` y `Math.cos`, que no están obligadas a dar el mismo último bit en
  todos los motores de JavaScript. Si difieren, la simulación deja de coincidir número a
  número, pero las medias de varias semillas (que es lo que cuentan las fichas) no cambian
  de forma apreciable. Las cifras guardadas se obtuvieron con Node 26.5.0 en macOS (ARM).
- **Lo que tarda.** Con el tablero por defecto (128 × 64), entre 6 y 25 segundos por año
  simulado y semilla en un portátil de 2024, según lo ocupada que esté la máquina. Las
  semillas se reparten entre los hilos (`--hilos`).

## Cómo añadir un experimento

1. Si hace falta un mecanismo nuevo, se añade al motor como una opción que **no cambie nada
   cuando está apagada**, y se comprueba que los experimentos anteriores dan lo mismo.
2. Carpeta nueva `NN-nombre/` con su `parametros.json` completo (lo exporta la app, o
   `validar()` de `js/motor/parametros.js`) y su ficha. Debajo del título, la ficha dice a qué
   característica de [FILOSOFIA.md](../FILOSOFIA.md) sirve, y el experimento se apunta en la
   tabla de arriba.
3. Las órdenes de la ficha se ejecutan y su salida se guarda en `resultados/` sin retocar.
4. Los hallazgos se apuntan en la ficha y en [HALLAZGOS.md](HALLAZGOS.md), cada uno con la
   cifra que lo sostiene y el archivo donde está.
5. Una opción más en el selector «Experimento» de `index.html`, dentro del grupo de su
   característica, y una etiqueta de git. Con eso ya funcionan los enlaces `#exp=NN`.
6. Su `descripcion.html` para la app, con el resumen primero. Sin ella, la app simplemente no
   enseña la sección.

`tests/experimentos.test.js` comprueba que cada carpeta tiene su ficha y que su
`parametros.json` está completo y es válido.
