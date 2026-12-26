# Experimento 18: callejones evolutivos en el cromosoma

**Característica:** 12, callejones evolutivos sin salida ([FILOSOFIA.md](../../FILOSOFIA.md)).

**Estado (2026-12-25): preparado, sin ejecutar.** Están el motor, los tests, la herramienta y este
diseño. Solo se han hecho pruebas cortas para ajustarlo (ver «Pruebas previas»). Rama
`experimento-18`, que sale de `experimento-8` porque necesita su segunda parte.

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
    la movilidad sí pueden pasar, aunque en este experimento no intervienen.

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
  errores típicos), se alarga a 100 años con 4 semillas antes de concluir.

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
| 5 | Alargar, solo si lo pide el criterio | la 1 con 4 semillas y `--anios 100` | `largo.txt` y `.csv` |

Todas seguidas: `bash experimentos/18-callejones/lanza.sh 6`, que se salta las que ya estén hechas. La 5, con
`bash experimentos/18-callejones/lanza.sh 6 largo`.

**Presupuesto (2026-12-26):** 150 minutos de reloj con 6 hilos. Una prueba de 4 años da unos 5 segundos de
procesador por año con 150 letras y 3,4 con 68: unas 9 horas de procesador, o de 90 a 140 minutos. No se recorta nada
de antemano. El orden es 1, 2, 3 y 4, con un tope de 130 minutos: si no da tiempo, lo que se queda fuera son las tablas.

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

Las otras dos salidas de [IDEAS.md](../IDEAS.md#variantes-del-cromosoma-circular): mutaciones que
copian un trozo y recombinación sexual. Se pueden medir con esta misma herramienta y el mismo control.
