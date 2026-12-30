# Experimento 18: callejones evolutivos en el cromosoma

**Característica:** 12, callejones evolutivos sin salida ([FILOSOFIA.md](../../FILOSOFIA.md)).

**Estado (2026-12-30): corrido y analizado, también la [ampliación](#ampliación-100-años-a-12-letras-y-con-la-tabla-2) de 100 años.** Resultados sin revisar
por Juan Luis; otro agente revisó las conclusiones de la tanda principal antes de tener la tabla 5 y se corrigieron.

**En una frase:** un gen pegado a otro se queda corto. Con la tabla de la nota y 10 letras de un gen a otro, no salió ninguno de 20 linajes, en
corridas de hasta 100 años; si las copias se suman, salieron 10 de 10. Con otra tabla de código (la 2) el callejón no está tan cerrado: en 100 años
salieron 21 de 24 linajes sin sumar copias.

La idea es de Juan Luis, del 2026-12-25 ([IDEAS.md](../IDEAS.md#-callejones-evolutivos-sin-salida)):

> Si un organismo desarrolla el gen de la fotosíntesis muy cerca de otro gen importante, será difícil
> que consiga una gran capacidad fotosintética, ya que eso machacaría el otro gen importante. […] Para
> conseguir más capacidad fotosintética tendrá que duplicar su gen de la fotosíntesis en otro lugar de
> su cromosoma.

Y la salida que se prueba, también suya:

> […] si hay dos copias de un gen, la capacidad de ambos genes se sume (como pasa a veces en la vida real
> cuando se duplica un gen).

## Preguntas

1. ¿Es un callejón de verdad? Un linaje con el gen de la fotosíntesis pegado a otro, ¿se queda por
   debajo de otro igual pero con sitio, por mucho tiempo que pase?
2. ¿Le abre la salida que las copias se sumen?
3. ¿Depende de lo cerca que estén los dos genes?
4. Sembrando cromosomas al azar, ¿salen solos estos callejones?

## En qué cambia el modelo

Todo es lo del [experimento 8](../08-cromosoma-circular/EXPERIMENTO.md), con dos capacidades útiles
(fotosíntesis y reproducción) y la que no hace nada. No hay ataque: en la segunda parte del 8 mete
mucho ruido (hallazgos 8.14 y 8.16) y aquí no hace falta.

**La regla nueva es un parámetro, `copiasGen`:**

- **`mejor`** (por defecto): si el código de una capacidad aparece en varios sitios, cuenta la copia
  de más nivel. Es la regla del 8, y con ella todo da lo mismo que antes, número a número.
- **`suma`**: se suman los niveles de las copias.
  - **Dos copias del mismo gen no pueden compartir letras.** Cada una ocupa sus 17, y si varias se
    pisan se toman las que den la suma mayor. Sin esto habría una trampa: `1024` cuatro veces
    seguidas (16 letras) sumaría 16,5, más que el gen entero, que son 14 con 17 letras.
  - **Tope de 14** en la fotosíntesis (es la parte de la luz que se aprovecha), en la reproducción
    (es una probabilidad) y en la que no hace nada, que es su vara de medir. El ataque, la defensa y
    la movilidad sí pueden pasar, aunque en este experimento no intervienen. También tienen tope las que
    van de un valor a otro (almacén, umbral, energía para la cría, distancia y longevidad) y las de los tóxicos y nutrientes, que se añadieron después.

**Por qué debería abrir la salida.** Con `mejor`, una segunda copia no sirve de nada hasta que supera
a la primera, así que tiene que mejorar a ciegas, letra a letra. Con `suma` ayuda desde que tiene las
4 letras del código.

## El diseño: dos historias que empiezan igual de bien

Se empieza con 125 clones de un cromosoma construido a propósito, de una de dos maneras:

| Historia | Fotosíntesis | Reproducción |
|---|---|---|
| **Pegado** | sus primeras 10 letras | entera, justo detrás: le tapa las 7 últimas |
| **Libre** (control) | las mismas 10 letras | entera, en la otra punta del cromosoma |

Los dos tienen **los mismos niveles de partida** (fotosíntesis 7,5 y reproducción 14), una sola copia
de cada gen y las mismas letras de relleno, sorteadas con la semilla. Solo se diferencian en que uno
tiene sitio para crecer y el otro no. Con menos de 10 letras el organismo no viviría: con la luz 4
hace falta un nivel de más de 7,07.

Cada historia se simula con las dos reglas y las mismas semillas: cuatro condiciones por semilla.

**Cuánto tapa la reproducción según la distancia** (con la tabla de código de la nota):

| Letras de un gen a otro | 8 | 10 | 12 | 13 | 14 | 16 | 17 |
|---|---|---|---|---|---|---|---|
| Nivel de la fotosíntesis | 6,06 | 7,5 | 9,25 | 11 | 12 | 13 | 14 |

## Qué se mide, fijado antes de las corridas

- **El hueco:** nivel medio de fotosíntesis del libre menos el del pegado, con la misma semilla y la
  misma regla, en la última cuarta parte de la simulación.
- **Hay callejón** si con `mejor` el hueco es mayor que dos veces su error típico y en la última
  cuarta parte no es menor que la mitad del de la segunda (no se está cerrando).
- **La suma abre la salida** si el hueco con `mejor` menos el hueco con `suma` es mayor que dos veces
  su error típico. La abre **del todo** si además el hueco con `suma` baja de 0,5 niveles.
- **De apoyo:** el nivel de la reproducción (por si la fotosíntesis mejora a su costa), el de la
  capacidad sin efecto, cuántas copias hay de cada gen y el nivel de la mejor copia.
- **Si el hueco sigue cambiando al acabar** (la última cuarta parte se aparta de la tercera más de dos
  errores típicos), se alarga a 100 años con 4 semillas antes de concluir. (Cambiado el 26-12, antes de simular: ver abajo.)

### Lo que faltaba por fijar, añadido el 2026-12-26 antes de la tanda

El diseño del 25 dejaba sin criterio las preguntas 3 y 4 y la corrida 4. Se fija aquí sin tocar lo de
arriba y sin haber visto más que las pruebas previas y una de 4 años con la semilla 101.

- **Pregunta 3, la distancia.** El hueco con `mejor` depende de la distancia si, con las semillas 1 a 6, el
  de 10 letras menos el de 14 es mayor que dos veces su error típico (por parejas de semilla). Aviso: el hueco no
  puede pasar de 14 menos el nivel de partida (6,5 con 10 letras, 4,75 con 12 y 2 con 14), así que se da
  también como parte de ese máximo.
- **Pregunta 4, al azar.** Los callejones salen solos si, con `mejor`, los dos genes se pisan en al menos 4
  de las 16 semillas y en ellas la **suma de los dos niveles** en la última cuarta parte es menor que en las
  que no se pisan, con una diferencia mayor que dos veces el error típico combinado. Se usa la suma porque ahí
  cualquiera de los dos genes puede ser el que pierda. Con menos de 4 semillas en un grupo no se concluye nada.
- **Corrida 4, las tablas.** El callejón no es cosa de la tabla de la nota si el criterio del hueco (más de
  dos errores típicos) se cumple en al menos dos de las tres.
- **La puerta trasera.** El artículo [Callejones con puerta trasera](../../articulos/callejones-evolutivos/index.html)
  vio en el experimento 8 plantas que salían del callejón poniendo el gen en otro sitio, casi siempre después
  de una etapa de cazadores. Aquí no hay ataque: esa puerta no existe y solo queda la mutación. Un linaje
  pegado **ha salido** si, en más de la mitad de las muestras de la última cuarta parte, la separación más común
  entre la mejor fotosíntesis y la mejor reproducción es de 17 letras o más en los dos sentidos. Se cuenta en
  cuántas semillas pasa con cada regla y en qué año empieza.

**Predicciones de Claude, con cifras (2026-12-26, antes de la tanda):** (1) con `mejor` y 10 letras, un hueco de 2 a 4
niveles que no se cierra, y como mucho 3 de 10 linajes que salen; (2) con `suma`, el hueco baja a menos de la
mitad, pero no de 0,5; (3) hueco de 10 > de 12 > de 14; (4) al azar, los genes se pisan en entre 4 y 8 semillas
de 16, y la diferencia va en el sentido esperado pero no llega a dos errores típicos.

### Cambios tras una revisión independiente, también antes de los datos (2026-12-26)

Otro agente leyó el diseño mientras la tanda esperaba su turno, sin que se hubiera simulado nada. Encontró
fallos en los criterios de arriba y se han reforzado. **Los de antes no se borran:** el análisis da los dos, y para
las conclusiones manda el reforzado.

- **Hay callejón** si, además de lo del 25-12: (a) han salido como mucho dos de cada diez linajes; (b) los que
  siguen dentro suben menos de 0,5 niveles de la segunda a la última cuarta parte, y (c) el hueco pasa de 0,5
  niveles. Sin (a), que la mitad de los linajes saliera seguiría contando como callejón; sin (b), también dos
  linajes que suben despacio en paralelo; sin (c), una diferencia ínfima. Lo (c) es añadido de Claude. En (b) el
  revisor proponía todos los pegados; se miran los que siguen dentro porque dos salidas de diez, que (a) permite, bastarían
  para subir la media más de 0,5.
- **Un linaje ha salido** si, en más de la mitad de las muestras de la última cuarta parte, su fotosíntesis pasa
  de su techo más 1 y su reproducción no queda más de 2 niveles por debajo de la del libre de su semilla. El
  techo es el nivel de partida (7,5 con 10 letras): probando todas las combinaciones de las letras
  compartidas, no hay forma de pasar de él sin cambiar un gen de sitio y con la reproducción en 12 o más. La separación
  entre los genes, que era el criterio de la mañana, queda solo para decir por dónde se ha salido: con `suma`, una segunda
  copia lejana abre la salida y la mejor puede seguir siendo la pegada. Una segunda copia que solo tenga el código da
  justo el techo más 1 y no cuenta.
- **La suma abre la salida** si lo dicho se cumple también con la suma de los dos niveles: subir la fotosíntesis
  a costa de la reproducción no es salir.
- **La distancia.** Con 14 letras se parte de 12, quizá por encima de donde se queda un linaje libre (en el experimento
  8, con 150 letras, la fotosíntesis acaba entre 10 y 12). Entonces el hueco será casi 0 haya o no sitio. Por eso se compara
  con el **hueco esperado**, que es el nivel final del libre menos el techo del pegado, y se mira si el libre
  acaba igual en las tres distancias. Si el libre no pasa del techo en al menos un nivel, esa distancia no dice nada
  sobre si hay callejón. El «10 mayor que 14» se da, pero sale casi por construcción.
- **Al azar.** «Se pisan» mezclaba solapes que apenas estorban. Se separan los **solapes fuertes**, de hasta 11 letras de un
  gen a otro, en los que los dos niveles juntos no pueden pasar de unos 22 (de 28), y se llama callejón solo a los que
  siguen con la misma separación al final. Salen solos si hay al menos 4 y la suma de sus niveles es menor, en más de
  dos errores típicos, que la de las semillas sin solape fuerte. Se dan el año en que aparecen los dos genes y las semillas que quedan sin
  clasificar.
- **Cuánto tiempo.** Cuarenta años sin salidas no son «por mucho tiempo que pase»: salir es un suceso raro, y la media apenas
  lo nota. La corrida `largo` deja de ser condicional y cambia a **100 años con 10 semillas nuevas (11 a 20) y la regla
  `mejor`**. La conclusión se da como tasa de salida por año, con su intervalo del 95 %. Con `suma` se mantiene lo del 25-12: si el
  hueco sigue cambiando, se alarga a 100 años con 4 semillas (11 a 14, bloque `largo-suma`).
- **Las tablas** llevan 4 semillas: que una no llegue a dos errores típicos no es prueba en contra.

Un punto de la revisión no se da por bueno del todo: que sin solape la suma de los dos niveles se quede en unos 20 y, por tanto, de 12
letras en adelante el solape casi no estorbe. En las pruebas cortas el libre ya suma 22,6, cerca del techo a 12 letras (23,25). El corte en 11
letras se mantiene, pero los solapes de 12 a 14 pueden estorbar algo.

Las predicciones con cifras de arriba son las de la mañana y no se han tocado. «Salen» se lee ahora con la definición nueva.

**Lo que se espera (hipótesis).** Con `mejor`, un hueco que no se cierra. Con `suma`, segundas copias
en los pegados y un hueco mucho menor. A más distancia entre los genes, menos hueco.

**Qué lo desmentiría.** Que con `mejor` el hueco se cierre solo: entonces no hay callejón, solo un
camino más lento. O que la suma suba por igual a los dos: ayudaría a todos, pero no sería la salida.

## Corridas

En `bash`, no en `zsh`. `C` es `experimentos/18-callejones`.

```
C=experimentos/18-callejones
COMUN="--parametros $C/parametros.json --anios 40 --hilos 6"
```

| Nº | Qué | Orden | Salida en `resultados/` |
|---|---|---|---|
| 1 | **La principal** | `node herramientas/callejones.mjs $COMUN --semillas 1,2,3,4,5,6,7,8,9,10 --salida $C/resultados/d10.csv` | `d10.txt` y `.csv` |
| 2 | La distancia entre los genes | la 1 con 6 semillas y `--distancia D`, con D = 12 y 14 | `dD.txt` y `.csv` |
| 3 | Sembrando al azar | `node herramientas/callejones.mjs $COMUN --historias azar --semillas 1,…,16 --salida $C/resultados/azar.csv longitudCromosoma=68` | `azar.txt` y `.csv` |
| 4 | Otras tablas de código | la 1 con 4 semillas y `semillaCodigo=T`, con T = 1, 2 y 5 | `tabla-T.txt` y `.csv` |
| 5 | Larga (siempre, tras la revisión) | la 1 con `--reglas mejor --semillas 11,…,20 --anios 100` | `largo.txt` y `.csv` |
| 6 | Larga con la suma, solo si lo pide el criterio | la 1 con `--reglas suma --semillas 11,12,13,14 --anios 100` | `largo-suma.txt` y `.csv` |

Todas seguidas: `bash experimentos/18-callejones/lanza.sh 6`, que se salta las que ya estén hechas. La 6, con
`bash experimentos/18-callejones/lanza.sh 6 largo-suma`.

**Presupuesto (2026-12-26):** 150 minutos de reloj con 6 hilos. Una prueba de 4 años da unos 5 segundos de
procesador por año con 150 letras y 3,4 con 68: unas 12 horas de procesador con la corrida larga, o de 115 a 170 minutos. No se recorta
nada de antemano. El orden es 1, 5, 2, 3 y 4, con un tope de 130 minutos: si no da tiempo, las tablas se quedan para otra tanda.

En la 3, el cromosoma es de 68 letras para que los genes caigan cerca a menudo: a menos de 17 letras,
una de cada dos veces si se repartieran al azar. Se mira a qué distancia están la primera vez que más
de la mitad de la población los tiene, y se compara el nivel final de los que se pisan y los que no.
Es una comparación más débil que la principal, porque ahí nadie iguala el punto de partida.

En la 4, las tablas 1, 2 y 5 parten de un nivel de fotosíntesis de 8,25, 7,44 y 8,03. Las otras de la 1
a la 6 no se usan: la 3 no permite construir la partida, la 4 da un nivel de 7, que no basta para
vivir, y la 6 es casi igual que la 2.

**Cuánto tarda.** Unas 11 horas de procesador, calculadas con las pruebas previas, que se hicieron con
el ordenador muy cargado: unas 2 horas con 6 hilos, y es fácil que menos. La principal, sola, unos 25
minutos.

**En la app:** selector «Experimento» → «18 · Callejones en el cromosoma». Siembra cromosomas al azar
(como la corrida 3, con 150 letras); la regla se cambia en «Copias repetidas de un gen», en el grupo
«Cromosoma circular». La partida con los genes pegados solo está en la herramienta.

## La tanda, cortada por el tope (2026-12-26)

La cola la mató a los 130 minutos, como estaba fijado. Acabaron enteros, con todas sus semillas, siete de los
ocho bloques: `d10`, `largo`, `d12`, `d14`, `azar`, `tabla-1` y `tabla-2`. De `tabla-5` habían acabado 6 de 16 simulaciones, que
se pierden y no se analizan. Hacían falta unos 136 minutos: cada año de simulación costó 5,7 segundos de procesador con 150 letras
(5 en la prueba) y 5 con 68 (3,4 en la prueba, que solo llegaba al año 4). No se atascó nada.

**Qué se hace con lo que falta, decidido y comiteado antes de pasar el análisis.** El seguimiento de la tanda escribe el
nivel final de cada simulación y se ha visto al mirar qué había acabado, así que esta decisión no es a ciegas; por eso
es una regla que no depende de lo que convenga:

- **`tabla-5`** solo hace falta si puede cambiar la respuesta, que pide dos tablas de tres. Si las tablas 1 y 2 coinciden (las dos
  sí o las dos no), no se repite. Si no coinciden, se corre entera. Se mira con el criterio del 25-12 y con el reforzado, y basta
  con que no coincidan en uno.
- **`largo-suma`** se corre si en `d10` el hueco con `suma` sigue cambiando, como ya estaba fijado.

*Aclaración posterior.* El criterio de las tablas fijado antes de la tanda solo mira el hueco, y ya se cumple con las tablas 1 y 2:
la 5 no puede cambiar esa respuesta. Pedir también el reforzado a las tablas se escribió aquí, con los niveles finales ya vistos. No
cambia ninguna conclusión: lleva a simular más, no menos.

## Resultados

Todo sale de `resultados/analisis.txt`; los informes y las series, en `resultados/`. Medias de las semillas ± error
típico, en la última cuarta parte de cada corrida. No se extinguió ninguna población.

### ¿Es un callejón de verdad? Con la tabla de la nota y 10 letras, sí

![Nivel de fotosíntesis con los años, con las dos reglas](imagenes/historia.svg)

| Corrida, con `mejor` | Pegado | Libre | Hueco | Han salido |
|---|---|---|---|---|
| 40 años, semillas 1 a 10 | 7,50 | 11,1 | 3,56 ± 0,09 | 0 de 10 |
| 100 años, semillas 11 a 20 | 7,50 | 11,8 | 4,29 ± 0,07 | 0 de 10 |

Cumple el criterio del 25-12 y el reforzado. El pegado se queda clavado en su techo de 7,5. El hueco sigue creciendo porque es el libre
el que todavía mejora. Tampoco hay salidas a medias: la fotosíntesis media de los pegados no pasó de 7,53 en ninguna muestra. El pegado pierde
además algo de reproducción: 13,0 frente a 13,6 del libre.

Juntando las dos corridas hay **0 salidas en 1 400 años de linaje: menos de un 0,21 % por año** (cota superior del 95 %, de un solo lado
y suponiendo que la tasa es constante). Es decir, si hay salida, hay que esperarla más de unos 467 años de media. No se puede decir
«nunca», y vale para poblaciones de unos 2 000 organismos.

### ¿Lo abre que las copias se sumen? Sí; a 12 letras tarda mucho más

Con 10 letras, en la tanda principal (a 12 letras, [la ampliación](#resultados-de-la-ampliación)):

Con `suma` salen **10 de 10**, entre el año 0,8 y el 6,2, y siempre por la misma vía: aparece una segunda copia de la fotosíntesis en
otro sitio y los niveles se suman (2,0 copias por organismo; la mejor vale 7,1). El hueco baja de 3,56 a **0,42 ± 0,17**, y la
reproducción no paga nada (13,6 en los dos). Según el criterio la abre «del todo», porque baja de 0,5, aunque aún queda por encima de 0.
Al libre la suma no le cambia nada (11,1 y 11,0): no es que ayude a todos por igual.

### ¿Depende de la distancia entre los genes?

![Hueco según la distancia](imagenes/distancia.svg)

| Letras de un gen a otro | Techo del pegado | Acaba el libre (`mejor`) | Hueco esperado | Hueco con `mejor` | Hueco con `suma` | Salen con `suma` |
|---|---|---|---|---|---|---|
| 10 | 7,5 | 11,0 | 3,5 | 3,45 ± 0,13 | 0,24 ± 0,18 | 6 de 6 |
| 12 | 9,25 | 10,9 | 1,6 | 1,65 ± 0,16 | 1,51 ± 0,20 | 0 de 6 |
| 14 | 12 | 11,6 | −0,4 | 0,18 ± 0,05 | 0,15 ± 0,04 | 0 de 6 |

(Semillas 1 a 6 en las tres filas.)

- **Con `mejor`, el hueco es justo lo que falta desde el techo hasta donde llega un linaje libre.** A 10 y a 12 letras coincide con el esperado:
  el solape pone el techo y el pegado se queda en él.
- **Con 14 letras no se puede decir nada.** Un linaje libre se queda en 11,6, por debajo del techo de 12, así que la prueba no informa. El
  hueco es pequeño pero no nulo (0,18, casi cuatro errores típicos), y no sabemos de qué viene. El criterio del 25-12 daba «sí» solo con eso.
- **El libre no acaba igual en las tres distancias,** que es lo que se había fijado mirar. De 10 a 12 letras, sí; con 14 acaba 0,65 ± 0,11 niveles más arriba
  que con 10. A los 40 años todavía se nota de dónde se partió.
- **Con 12 letras y la suma, a los 40 años no había salido ninguno de 6, pero 5 estaban subiendo.** Estuvieron planos en 9,2 hasta el año 20 o 30, y
  en los años 35 a 40 van por 9,59, 9,23, 10,01, 9,94, 9,63 y 9,81 (se cuenta como salida desde 10,25), cada vez con más copias. Va más despacio que con 10
  letras y no se sabe si acaba saliendo. Quizá sea porque con 9,25 ya se vive holgado y una copia más aporta menos; no está comprobado. *(En 100 años salen
  todos: [ampliación](#resultados-de-la-ampliación).)*
- **Los huecos con `mejor` son los de 40 años.** A 12 letras y con las tablas 1 y 5 seguían creciendo al acabar (0,45 ± 0,04, 0,20 ± 0,07 y 0,70 ± 0,16 de la
  tercera cuarta parte a la última). La regla del 25-12 pedía alargar antes de concluir y, en la tanda principal, solo se hizo con 10 letras. A 12 letras lo
  hace la [ampliación](#resultados-de-la-ampliación): el hueco con `mejor` casi se para en unos 2,4 (aún crece 0,15 ± 0,05).

### ¿Pasa con otras tablas de código? El estorbo, sí; y con la 2 la puerta no está igual de cerrada

| Tabla | Hueco con `mejor` | Salen con `mejor` | Criterio del 25-12 | Reforzado | Hueco con `suma` | Salen con `suma` |
|---|---|---|---|---|---|---|
| 1 | 2,83 ± 0,11 | 0 de 4 | sí | sí | −0,15 ± 0,12 | 4 de 4 |
| 2 | 3,06 ± 0,38 | 1 de 4 | sí | **no** | 0,40 ± 0,20 | 4 de 4 |
| 5 | 2,77 ± 0,14 | 0 de 4 | sí | sí | −0,12 ± 0,04 | 4 de 4 |

(Cuatro semillas y 40 años en cada una, a 10 letras.)

**El estorbo no es cosa de la tabla de la nota.** El criterio que se fijó para las tablas (hueco de más de dos errores típicos en dos de tres) se
cumple en las tres. En la 1 y en la 5 el pegado se queda clavado en su techo, 8,25 y 8,03. La 2 no pasa el reforzado porque salió un
linaje, y con 4 semillas «dos de cada diez» se queda en no permitir ninguna salida.

**Con estas 4 semillas y 40 años no se sabía si se sale más o menos que con la tabla de la nota** (con la 2 lo contestó después la
[ampliación](#resultados-de-la-ampliación): se sale más). Una salida en 149 años de linaje es un 0,67 % por año (intervalo del 95 %, de 0,02 a
3,7 %), y frente a las 0 en 1 400 de la tabla de la nota la probabilidad de ver algo así por azar es de un 10 %. El «sí» de las tablas 1 y 5 tampoco dice mucho
del tiempo: solo que en cada una sale menos de un 1,9 % por año. La tabla 5 añade un caso y no decide: aunque su tasa fuera la de la 2, no ver ninguna salida
en 4 linajes tendría una probabilidad del 34 %.

**Que la suma abre la salida a 10 letras se ve en las cuatro tablas:** 10 de 10 con la de la nota y 12 de 12 con las otras, todas antes del año 8.

**Lo que pasó con la tabla 2** *(análisis posterior, hecho después de ver los datos)*. En las cuatro semillas la reproducción cae
de 14 a unos 7: ahí, cambiar una sola letra compartida sube la fotosíntesis de 7,44 a 7,63 y deja la reproducción en 7,5, y como para vivir hacen
falta 7,07, ese poco es la mitad más de energía sobrante. Más tarde, en tres de las cuatro aparece un gen de la
fotosíntesis en otro sitio, que llega a más de la mitad de la población (años 13, 38 y 40; el último, por
un 52 % en las dos últimas muestras). Solo en la semilla 2 se recuperó la reproducción, unos 16 años después, y es la que cuenta como salida. La 4
acaba con la reproducción en 6,6 y bajando: no se sabe si las otras dos acabarán saliendo. La reproducción cayó también en la semilla
en la que el gen no cambió de sitio, así que perderla viene antes, pero no se puede decir que sea la causa.

![El linaje que sale con la tabla 2](imagenes/salida-tabla-2.svg)

En las tablas 1 y 5 la reproducción no cae. Puede ser porque el mismo cambio de una letra compensa menos: da alrededor de un 10 % más de energía
sobrante, y con la 2, un 50 %. No está comprobado.

### Qué se puede saber sin simular

*Cálculo del 2026-12-27, posterior a los datos de arriba y anterior a la ampliación.* Lo hace `herramientas/callejones-estatico.mjs` y está en
`resultados/estatico.txt`. Prueba todas las combinaciones de las letras compartidas y mira cuántas veces saldría por azar un gen nuevo.

| Tabla, a 10 letras | Techo del pegado (reproducción en 12 o más) | Un gen al azar tiene el código, por millón | Tiene el código y pasa del techo, por millón | Pasa del techo si ya tiene el código, por millón | Salieron con `mejor` |
|---|---|---|---|---|---|
| 0 (la nota) | 7,50 | 240 | 0,04 | 157 | 0 de 20 |
| 1 | 8,25 | 2 160 | 0,13 | 61 | 0 de 4 |
| 5 | 8,03 | 1 440 | 1,4 | 992 | 0 de 4 |
| 2 | 7,44 | 3 240 | 2,6 | 809 | 1 de 4 |
| 100 tablas sorteadas, mediana | 7,56 | 5 400 | 1,2 | 227 | — |

(«Por azar»: 17 letras cualesquiera, con las frecuencias con que muta el cromosoma. Las copias de verdad no salen de golpe, así que es una vara de medir y no una tasa.)

- **Con `mejor`, el callejón no es un valle, es un llano.** Hay un camino sin pérdida del pegado al libre: una segunda copia en el relleno no
  estorba. Pero tampoco sirve de nada hasta que pasa del techo, y hasta entonces nada la guía. Con `suma` el mismo camino es cuesta arriba desde el código.
- **Con la tabla de la nota es raro que aparezca un gen que pase del techo:** más que en 94 de las 100 tablas sorteadas. Casi todo se debe al código, que lleva un
  4 (sale el 1 % de las veces); una vez que está el código, la nota es corriente (60 de las 100 lo tienen más fácil). Por eso «0 de 20» no se puede dar por bueno para otras
  tablas (y con la 2 no lo es: [ampliación](#resultados-de-la-ampliación)). El techo también es corriente: por encima del de 42 de las 100.
- **No basta con que salga el código.** En los linajes pegados con la tabla de la nota había alguna copia de más en tres de cada cuatro muestras, y unas 50 de media en toda la
  población. Con las tablas 1 y 5 las había casi siempre, y son unas 285 y 186 de media. No salió ninguno. (Contado en las series ya publicadas, después de ver los datos.)
  Es lo que se espera de la regla, y no decide entre las dos explicaciones de abajo: en las dos la copia tiene que mejorar después. La media engaña un poco: con la tabla de la nota, la mitad de las
  veces son 12 o menos.
- **Si la tasa de salida cambia con la tabla, hay dos explicaciones, y ninguna está probada:**
  - *Manda el código:* la tasa va con lo a menudo que sale el código, y cada copia tiene más o menos la misma suerte después.
  - *Manda pasar del techo:* cuenta también lo difícil que es, con esa tabla, que la copia llegue a pasar del techo.
  - Que la única salida sea con la tabla 2 casa con las dos. Que en la 1 no saliera ninguna casa mejor con la segunda, pero son 4 linajes.
  - La ampliación con la tabla 2 casi seguro no las distinguirá (no las distinguió), porque la 2 gana a la nota en las dos cosas ([qué haría falta](#qué-puede-decir-la-ampliación-de-por-qué-se-sale)).
- **A 12 y 14 letras los techos de las cuatro tablas se parecen:** de 9 a 9,5 y de 11 a 12.

### Sembrando al azar, ¿salen solos?

Sí, en 5 de las 16 semillas, con el criterio reforzado. Con `mejor` y 68 letras:

| Grupo | Semillas | Fotosíntesis | Reproducción | Suma de los dos |
|---|---|---|---|---|
| Solape fuerte (hasta 11 letras) que sigue igual al final | 5 | 10,8 ± 0,9 | 6,1 ± 0,2 | 16,9 ± 0,7 |
| Solape leve o ninguno | 11 | 10,9 ± 0,3 | 10,8 ± 0,8 | 21,6 ± 0,9 |

La diferencia es de 4,7 ± 1,2. En las 16, la separación del final es la del principio. En la semilla 3 convivieron durante unos 20 años dos separaciones, de 20 y de
11 letras, y quedó la de 20.

*Lo que sigue se vio después de mirar los datos.* En cuatro de las cinco pierde la **reproducción**, y se queda a menos
de 0,1 niveles del techo que le pone el solape (5,93 y 5,93 de 6; 5,56 de 5,63, y 6,29 de 6,38). Lo explica la colocación: en las cuatro la reproducción va delante, a
entre 7 y 9 letras, y es su final el que queda tapado. Con el orden inverso a esas distancias no hay combinación de letras que conserve los dos genes y dé para vivir. En la quinta (semilla 14, la
fotosíntesis delante) pierden los dos: 7,62 y 6,73. Cinco de 16 es lo que daría colocar los genes al azar (uno de cada tres): no hay
señal de que la selección evite los solapes fuertes ni de que los busque.

Con el criterio de la mañana, el de «se pisan» sin distinguir cuánto, no salía (2,2 ± 1,8). El cambio se hizo antes de tener datos, pero
conviene saber que la respuesta depende de él. Con `suma` solo hay 3 semillas con solape fuerte: no se puede decir nada.

### Las predicciones

(1) *Hueco de 2 a 4 que no se cierra, y como mucho 3 de 10 salen*: sí (3,56 y ninguno). (2) *Con `suma`, menos de la mitad pero no menos de 0,5*: lo
primero sí; lo segundo no, bajó a 0,42. (3) *10 > 12 > 14*: sí, pero el 14 no informa. (4) *Se pisan entre 4 y 8 de 16, sin llegar a dos
errores típicos*: se pisan 7; no llega con el criterio de la mañana y sí con el reforzado.

### Relación con el artículo «Callejones con puerta trasera»

El [artículo](../../articulos/callejones-evolutivos/index.html) concluye que en el experimento 8 casi ningún callejón está cerrado del todo, y que a
veces se sale dejando de ser planta. Aquí se ha quitado esa puerta (no hay ataque) y el callejón, con la tabla de la nota, no se abrió en 1 400 años de linaje. Las dos cosas
son compatibles, pero **no prueban que la caza sea lo que abre la puerta**: aquí cambian también la longitud del cromosoma, la luz y las capacidades, y allí
el techo era de la defensa, no de la fotosíntesis.

Que se pueda salir sin cazar, como con la tabla 2, no es nuevo: en el artículo, de los 12 sitios nuevos que llegaron al 5 % de la población, 4 venían de plantas que
nunca dejaron de vivir de la luz. (El «casi siempre después de una etapa de cazadores» que se escribió arriba, antes de simular, vale para las mayorías de tres
mundos; contando sitios son 8 de 12.)

**Kirsch y otros (2026)**, [arXiv 2604.00602](https://arxiv.org/abs/2604.00602), estudian con el ordenador genes solapados y concluyen que no están tan limitados
como para ser callejones evolutivos. No contradice lo de aquí, porque preguntan otra cosa:

| | Kirsch y otros | Este experimento |
|---|---|---|
| Genes | Largos, en hebras opuestas; el código tiene sinónimos | De 17 letras, en la misma hebra y sin sinónimos |
| Pregunta | ¿Se puede **mantener** la función cambiando la secuencia? | ¿Se puede **subir de nivel**? |
| Respuesta | Sí: entre 50 soluciones siempre hay un camino que apenas pierde función | Sin cambiar un gen de sitio, no: el solape pone un techo |

Coinciden en que el resultado depende de cómo se solapan los genes, y en que hay un camino que no pierde función o apenas la pierde. Aquí ese camino existe y aun así no se
recorrió con la tabla de la nota; quizá porque nada lo guía. También allí, en los casos difíciles, mejorar una proteína empeora la otra. Del código dicen que el natural sale en general mejor que
otros barajados; aquí la tabla sí cambia la tasa de salida (con la 2 se sale más que con la de la nota). (Lo leyó otro agente, entero salvo el suplemento.)

Que la suma abra la salida tiene un paralelo en biología. El llamado dilema de Ohno es cómo se conserva una copia extra de un gen mientras mejora, si
al principio no sirve de nada. Una solución propuesta es que aporte desde el primer día (Bergthorsson y otros, 2007,
[doi](https://doi.org/10.1073/pnas.0707158104)), que es lo que hace `suma`. Era lo esperable; lo que añade el experimento es el control. (La cita viene de la bibliografía
que preparó otro agente ese mismo día; no se ha leído el artículo entero.)

## Ampliación: 100 años a 12 letras y con la tabla 2

*Escrito el 2026-12-26 después de ver los resultados de arriba y antes de encolar estas corridas.* Son las dos preguntas que quedaron
abiertas. Las dos salen de mirar los datos, así que se contestan con semillas nuevas o, si se repiten las de antes, se dice.

| Bloque | Qué | Semillas |
|---|---|---|
| `amp-tabla-2-a` y `-b` | tabla 2, 10 letras, solo el pegado, regla `mejor`, 100 años | 21 a 44, todas nuevas |
| `amp-d12-a` y `-b` | tabla de la nota, 12 letras, pegado y libre, `mejor` y `suma`, 100 años | 1 a 6, repetidas desde cero, y 7 a 12, nuevas |

Las semillas 1 a 6 se repiten desde el año 0 porque no se guardó el estado; los 40 primeros años tienen que salir idénticos, y se
comprueba. «Salir» es lo mismo que arriba, pero con la reproducción mínima fija en 11,6: el libre ha tenido 13,6 en todas las corridas, y así no hace falta
simularlo con la tabla 2.

**¿Se sale más con la tabla 2 que con la de la nota?** Con la de la nota hubo 0 salidas en 1 400 años de linaje. Se comparan las tasas con una prueba exacta
(si fueran iguales, las salidas se repartirían según los años de linaje de cada una), de dos lados. Las cuatro semillas de antes no cuentan.

- **Distinta:** p < 0,05. Con 24 linajes hacen falta unas 8 salidas.
- **Sin diferencia apreciable:** el intervalo del 95 % de la tasa queda entero por debajo del 0,5 % por año, menos del doble de la cota de la nota (0,26 %, de dos
  lados). Son unas 4 salidas o menos.
- **No concluyente:** lo demás, de 5 a 7 salidas más o menos.
- De apoyo, porque salir lleva tiempo y la mitad de los linajes de la nota solo tuvieron 40 años: la misma comparación solo con los de 100 años (0 de 10).

**¿Acaban saliendo los de 12 letras con `suma`?** Con 12 semillas, y con la regla `mejor` como control.

- **Sí, la suma abre la salida también a 12 letras:** salen más que con `mejor` (Fisher de un lado, p < 0,05) y el intervalo del 95 % de la parte que sale queda por
  encima de la mitad. Hacen falta 10 de 12.
- **Ayuda, pero no se sabe si sale la mayoría:** se cumple lo primero y no lo segundo (de 4 a 9, si con `mejor` no sale ninguno).
- **No sale la mayoría en 100 años:** no se cumple lo primero y el intervalo queda por debajo de la mitad (2 o menos).
- **No concluyente:** lo demás.
- De apoyo: cuántas de las cinco que subían a los 40 años han salido, y si el hueco con `mejor` deja de crecer (cambio de la tercera cuarta parte a la última
  de menos de 0,3 niveles, con dos errores típicos a cada lado).

**Predicciones de Claude:** con la tabla 2 salen entre 10 y 18 de 24 y la tasa es distinta; con `suma` a 12 letras salen al menos 10 de 12, y las cinco que
subían, todas; con `mejor` a 12 letras no sale ninguna y el hueco acaba en unos 2,5 niveles, casi parado.

### Qué puede decir la ampliación de por qué se sale

*Añadido el 2026-12-27, tras la revisión de cierre y antes de que corra la ampliación. No cambia los criterios ni las predicciones de arriba.*

Si las tasas fueran proporcionales, la de la tabla 2 sería 13,5 veces la de la nota si *manda el código*, y unas 70 veces si *manda pasar del techo*. Con la nota no ha salido
ninguno, así que solo hay un tope de su tasa y no un mínimo. Se comparan con una prueba exacta de un lado: si salen `k` linajes de la tabla 2 en `T` años de linaje, ver 0 en los 1 400 de la
nota tiene una probabilidad de (rT / (rT + 1 400))ᵏ, con r = 13,5 o 70.

- **En contra de que mande solo el código:** esa probabilidad, con r = 13,5, baja del 5 %. Hace falta que salgan 19 o más de los 24 y pronto: los 24 antes del año 32 de media, o 20 antes del
  año 12. Apoyaría que cuenta algo más, pero no diría qué: con la tabla 2 también cae la reproducción antes de salir, y eso no entra en el cálculo.
- **A favor de que mande solo el código:** no hay ningún resultado que lo apoye frente a la otra.
- **Cualquier otro resultado, también que salgan pocos o ninguno, no distingue nada.** Es lo que se espera: la predicción es de 10 a 18 salidas. El informe tiene además un
  «no encaja con ninguna de las dos», por si con r = 70 también baja del 5 %: tendrían que salir casi todos en los primeros años.

**Lo que sí las separaría:** muchos linajes con las tablas 1 y 5, que no están en la cola. Si manda el código, con la 1 se saldría 1,5 veces más que con la 5; si manda pasar del
techo, con la 5 unas 11 veces más que con la 1. Además, en ninguna de las dos cae la reproducción.

**Lo que no cabe.** Alargar la tabla 1, cuyo hueco también seguía creciendo, pide unos 20 minutos más y se deja.

Se lanza con `bash experimentos/18-callejones/ampliacion.sh 6`: unos 115 minutos con 6 hilos (a razón de 9,5 por cada ronda de seis simulaciones de 100
años, según el bloque `largo`). Para antes de un bloque que no quepa en 140 minutos y rehace el informe (`resultados/ampliacion.txt`) después de cada uno. Si falta
algún bloque, el veredicto sale marcado como provisional.

### Resultados de la ampliación

*Escrito el 2026-12-30; sin revisar por Juan Luis.* Las cuatro partes corrieron el 28-12 con el código del commit `5ea96f7` (la cuarta, en una segunda tanda, porque no cabía en
la primera). El informe, con los criterios de arriba aplicados tal como estaban escritos, es `resultados/ampliacion.txt` (lo hace `herramientas/callejones-ampliacion.mjs`).
No se extinguió ninguna población. Antes de aplicar los criterios se había visto en el seguimiento de la tanda el nivel final de cada simulación.

**Con la tabla 2 se sale mucho más que con la de la nota: la tasa es distinta.**

| Tabla, a 10 letras, con `mejor` | Linajes | Salen | Años de linaje | Tasa por año (intervalo del 95 %) |
|---|---|---|---|---|
| La nota (bloques de antes) | 20, de 40 y 100 años | 0 | 1 400 | menos de un 0,26 % (dos lados) |
| 2, semillas nuevas 21 a 44 | 24, de 100 años | **21** | 1 129 | 1,86 % (1,2 a 2,8 %) |

La prueba exacta de tasas iguales da p = 9 · 10⁻⁸: veredicto **distinta (mayor)**. Solo con los linajes de 100 años, 21 de 24 frente a 0 de 10 (Fisher de un lado,
p = 2 · 10⁻⁶). En 22 de los 24 el gen de la
fotosíntesis acaba a 17 letras o más (los 21 que salen y la semilla 24). En la 44 también se mudó, pero a 14 letras por el otro lado, y se estorban otra vez:
la reproducción lleva parada en 10,8 desde el año 70. Solo la 28 sigue donde empezó. La 24 se mudó en el año 85 y al acabar aún subía. En 21 de los 24 la
reproducción bajó en algún momento de 10.

**Por qué se sale, no lo distingue** (como se avisó antes de correr): ver 0 en la nota tiene una probabilidad de 0,16 si manda el código y de 0,69 si manda pasar del
techo. Para ir en contra de que mande solo el código hacían falta 19 salidas o más *y pronto*; han salido 21, pero no pronto.

**Con `suma` y 12 letras, en 100 años salen todos.**

| 12 letras, 12 semillas, 100 años | Salen | Años en que salen | Fotosíntesis pegada, años 75 a 100 | Hueco por cuartas partes | Cambio de la tercera a la última |
|---|---|---|---|---|---|
| `suma` | **12 de 12** (intervalo del 95 %: 74 a 100 %) | 13 a 74 | 10,6 a 11,7, con unas 2 copias | 0,47 · 1,08 · 0,52 · 0,38 ± 0,14 | −0,14 ± 0,09: no concluyente |
| `mejor` | 0 de 12 | — | 9,22 | 0,56 · 1,79 · 2,28 · 2,43 ± 0,05 | casi parado: crece 0,15 ± 0,05 |

Frente a `mejor`, p = 4 · 10⁻⁷ (Fisher de un lado). Veredicto: **la suma abre la salida también a 12 letras: en 100 años sale la mayoría**. Han salido las cinco que
subían a los 40 años (semillas 1, 3, 4, 5 y 6) y también la 2. Las 24 series repetidas (semillas 1 a 6) coinciden muestra a muestra con las de 40 años.

**Predicciones:** con la tabla 2 se esperaban entre 10 y 18 salidas y hubo 21: la tasa es distinta, como se dijo, pero la cifra **se quedó corta**. Las de 12 letras
se cumplen: con `suma` salen al menos 10 (12) y las cinco que subían; con `mejor`, ninguna, y el hueco acaba en 2,43, casi parado.

*Análisis posterior, hecho después de ver los datos.* Con la tabla 2, las 21 salidas llegan entre los años 4,7 y 85 (mediana, 36); aplicando la definición a los primeros 40 años (la mayoría de las
muestras de los años 30 a 40) habrían salido 10 de 24, lo que es compatible con el 1 de 4 de la tanda principal. De las 21 salidas, en 18 la reproducción había
bajado de 10 antes de salir, y también había bajado en los tres que no salen. El año de salida no es el de la mudanza: el gen se muda en el año 27 de mediana y
se «sale» en el 36, porque después la reproducción tarda en recuperarse (de 1 a 30 años). Las dos explicaciones hablan de la mudanza; contando mudanzas (23 en
774 años de linaje) la probabilidad con «manda el código» baja de 0,16 a 0,055: sigue sin distinguir, pero por poco.

## Hallazgos

- **18.1. Un gen pegado a otro se queda en el techo que le pone el solape.** A 10 letras, la fotosíntesis pegada no pasa de 7,5 y la libre
  llega a 11,1 en 40 años y a 11,8 en 100.
- **18.2. Con la tabla de la nota, a 10 letras y con unos 2 000 organismos, el callejón no se abrió en 1 400 años de linaje:** 0 salidas de 20, menos
  de un 0,21 % por año.
- **18.3. Que las copias se sumen abre la salida, a 10 y a 12 letras.** A 10 salen los 10 linajes en menos de siete años y el hueco baja de 3,56 a 0,42.
  A 12 va mucho más despacio: de 12 linajes, 3 habían salido a los 40 años y los 12 a los 100, entre los años 13 y 74 (contando solo la mejor
  copia, 0 de 12; a 12 letras solo se ha probado la tabla de la nota). Con las tablas 1, 2 y 5, a 10 letras, salen 12 de 12. *(Cambiado el 30-12 con la ampliación; sin revisar por Juan Luis.)*
- **18.4. El hueco es lo que falta desde el techo del solape hasta donde llega el gen libre.** Se cumple a 10 y a 12 letras. A 14 la prueba no
  informa, porque el libre no llega al techo.
- **18.5. Con la tabla de código 2 el callejón sí se abre, aunque solo cuente la mejor copia:** salen 21 de 24 linajes en 100 años (1,9 % por año; intervalo del
  95 %, de 1,2 a 2,8), frente a 0 salidas en 1 400 años de linaje con la tabla de la nota. A 10 letras. Así que lo cerrado que está un callejón depende de la
  tabla de código; no se sabe por qué. Con las tablas 1 y 5 no salió ninguno de 4 en cada una, en 40 años: el estorbo se ve, pero son pocos para hablar de su
  tasa. *(Cambiado el 30-12 con la ampliación; sin revisar por Juan Luis.)*
- **18.6. Sembrando al azar, los callejones salen solos en 5 de 16 semillas.** En 4 de las 5 el gen que se queda corto es la reproducción, que es el que
  va delante.
- **18.7. (Calculado sin simular, después de ver los datos.) Con la tabla de la nota, un gen nuevo que pase del techo aparece por azar menos a menudo
  que en 94 de 100 tablas sorteadas.** Es sobre todo porque su código lleva un 4, la letra más rara. El 18.2 no vale para la tabla 2 (18.5); que sea por
  esto es una hipótesis que la ampliación no decide.

## Notas y límites

- «Salir» exige pasar en un nivel del techo sin perder más de 2 de reproducción. Una segunda copia recién nacida, que solo tenga el código, no cuenta.
- El techo está calculado para la reproducción en 12 o más. Por debajo hay cambios que dan algo más de fotosíntesis a cambio de mucha reproducción, y la tabla 2 los usa.
- En la tanda principal las tablas llevan 4 semillas y 40 años: una tasa de salida sacada de ahí es muy imprecisa. Solo la 2 se ha repetido con 24 linajes y 100 años.
- **El ADN basura no cuenta bien con `suma`.** La medida de letras útiles y el estudio del ADN basura (`js/motor/genoma.js`) solo miran la mejor copia de cada gen. Con
  `copiasGen = suma`, las otras copias que también suman salen como basura. Los resultados de esta ficha no usan esa medida.
- Un tablero de 64 × 32 tiene unos 2 000 organismos. Con más población habría más ocasiones de dar el salto; no se ha probado.
- En la siembra al azar los dos grupos no parten igualados, y en algunas semillas sin solape la reproducción también va baja (6 a 8) porque apareció tarde o ha mejorado poco.

## Pruebas previas

Para ajustar el diseño, con las semillas 101 y 102, que no se usan en las corridas, y 4 años. **No son
resultados.** Con 10 letras de distancia nadie se extingue, el pegado sigue en 7,5 con `mejor` y el
libre llega a 9. Con 12 letras casi no hay diferencia en ese tiempo. Por eso la principal es con 10.
Las hipótesis de arriba se escribieron después de ver estas pruebas.

## Decisiones

| Decisión | Quién | Por qué |
|---|---|---|
| Que las copias se sumen, y compararlo con la regla de hoy | Juan Luis, 2026-12-25 | Es el experimento |
| Dos copias del mismo gen no comparten letras | Claude, revisable | Evita la trampa de repetir el código seguido |
| Tope de 14 en fotosíntesis y reproducción | Claude, revisable; propuesto a Juan Luis el 2026-12-25 | Son una parte de la luz y una probabilidad |
| El otro gen es la reproducción, sin ataque ni movilidad | Claude, revisable | Es útil siempre (hallazgo 8.15) y no mete el ruido de la depredación |
| Partir de cromosomas construidos | Claude, revisable | Iguala a los dos en todo menos en el sitio. La corrida 3 mira si pasa solo |
| Tablero de 64 × 32, mortalidad de 3,5 · 10⁻⁵ y 150 letras | Claude, revisable | Lo de la segunda parte del 8: unas diez generaciones al año |

## Lo que queda para después

- **¿Es la caza lo que abre la puerta?** La misma comparación, con el ataque encendido y apagado y todo lo demás igual.
- **¿De qué depende la tasa de salida?** Cambia con la tabla, pero no se sabe por qué. Puede ser de lo a menudo que sale el código, de lo
  difícil que es que la copia pase del techo, o de las dos cosas: esas dos las separaría comparar las tablas 1 y 5 con muchos linajes. También puede contar el
  tamaño de la población. Con la tabla 2, además, cae pronto la reproducción, cosa que no pasa con las otras tres; si eso influye, comparar la 1 y la 5 no lo diría.

Las otras dos salidas de [IDEAS.md](../IDEAS.md#variantes-del-cromosoma-circular): mutaciones que
copian un trozo y recombinación sexual. Se pueden medir con esta misma herramienta y el mismo control.
