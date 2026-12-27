# Réplica de la «puerta trasera», con todo decidido antes de simular

**Característica:** 12, callejones evolutivos ([FILOSOFIA.md](../../../FILOSOFIA.md)). Es una comprobación del artículo
[«Callejones con puerta trasera»](../../../articulos/callejones-evolutivos/index.html), hecho con el
[experimento 8](../EXPERIMENTO.md); no es un experimento nuevo y no añade ninguna regla al motor.

**Estado (2026-12-28):** hecha, con 25 mundos. El plan, los criterios y las predicciones se comitearon antes de simular ninguna de sus
semillas (último cambio, `010efb0`, el 26-12 a las 20:52; la primera tanda empezó el 27-12 a las 8:49). Sin revisar por Juan Luis.

**En resumen.** La puerta trasera **existe en mundos nuevos**: en 10 de 25 mundos topados, las plantas que escaparon del tope descendían de cazadoras que
habían perdido la fotosíntesis. Con ella abierta escapan 15 de 25 en diez años; tapiada, 7 de 25. **No se ha demostrado que sea el camino
habitual** (10 de los 15 escapes; los otros 5, sin dejar de ser plantas) **ni que haga falta.** La diferencia entre abierta y tapiada depende de qué se cuente como escape: con el 5 % de la
población, que era lo fijado, es significativa; con el 10 o el 20 %, no (visto después).

**¿Es cruzar un valle?** Con la regla escrita de antemano cuenta como valle: entre todos los que pierden la fotosíntesis, la etapa deja menos organismos vivos a los diez días que quedarse
topada (24 de 25 mundos; mediana, 0,91). Pero es poco hondo donde se escapa por ella (0,98; visto después), esas cazadoras crían más y mueren más, y **no se ha medido si a los linajes que cruzaron les costó algo**: casi todos cazaban ya antes de
perder la fotosíntesis (visto después; en 9 de los 10 mundos).

**Del artículo solo se comprueba la salida del tope,** con los parámetros de las 02:57. No se han comprobado la convivencia de tres formas de vida, los linajes duraderos de cazadores ni la salida con los parámetros de las 02:23.

## Qué se pone a prueba

En algunos mundos del artículo, el orden de los genes en el cromosoma impide a las plantas defenderse más allá de un
tope (los dos genes se pisan). El artículo dice que, en tres mundos, «los que escaparon de ese límite descendían de
cazadores que habían perdido la fotosíntesis y volvieron a adquirirla en otro sitio del cromosoma». Eso se vio **después**
de mirar los datos (lo dice él mismo). Aquí se convierte en tres preguntas:

1. **¿Existe en mundos nuevos, y con qué frecuencia?**
2. **¿Es el camino habitual,** o los linajes topados escapan igual sin dejar de ser plantas?
3. **¿Hace falta?** Si se cierra esa puerta, ¿dejan de escapar o encuentran otra salida?

## Un punto ciego del artículo, visto al preparar esto

El artículo solo sigue los cambios de sitio del gen de la **fotosíntesis** (apartado 5e de `analizar-genealogia.mjs`). Pero
el tope depende de los dos genes, y también se escapa moviendo el de la **defensa**, cosa que una planta puede hacer sin
dejar de vivir de la luz. Al pasar la medida nueva por los 18 mundos ya simulados
([`articulo-medida-nueva.txt`](resultados/articulo-medida-nueva.txt); son datos de exploración, no confirman nada):

- Los tres casos del artículo salen igual (02:57 semillas 1 y 4, 02:23 semilla 1): escapan **por la caza**.
- **Hay un cuarto mundo topado que escapó, y no está en el artículo: 02:57, semilla 8.** En el año 4,6 el 94 % eran plantas
  topadas; en el 8,1, el 92,6 % eran escapadas, **todas sin dejar de ser plantas**, moviendo el gen de la defensa.
  Tenían algo de ataque (1,1 a 1,8 de 14), así que alguna presa pudieron comer; esas corridas no guardaron cuánto.

La cuenta de partida no es 3 de 3, sino 3 de 4. Por eso la medida de abajo mira los dos genes.

*(Añadido el 28-12: esto se escribió con la primera versión del artículo. La segunda, del mismo 26-12, ya cuenta 3 de 4 y habla de la luz por latitud.)*

## Definiciones

Las aplica [`puerta-trasera-medida.mjs`](../../../herramientas/puerta-trasera-medida.mjs) a **todos** los organismos cada 10 días;
nadie elige linajes.

| Palabra | Qué es |
|---|---|
| Planta | La luz le cubre los gastos **en la fila donde vive**, con la luz media del año. En el ecuador hace falta un nivel de fotosíntesis de 1,14; a 45°, 1,6; a 60°, 2,2; a 80°, 5,7. El artículo usaba 1,13 en todas partes |
| Techo | Defensa máxima posible para quien siga siendo planta con los dos genes en esos sitios (cálculo exacto, el del artículo). Se calcula con el umbral de la fila con más luz: es una propiedad del cromosoma y no cambia al mudarse |
| Topada | Planta con los dos genes y techo menor que 7 (la mitad de 14) |
| Abrir | Un linaje que venía de topada pasa a ser planta con techo de 7 o más, y al menos 1 mayor que el de su antepasada |
| **Escapada** | Planta de un linaje que ha abierto y con una defensa **de verdad** al menos 1 mayor que el techo de su antepasada topada: algo que aquella no podía tener |
| Camino | Qué hizo el linaje entre su última muestra de topada y la primera de abierta |
| … por la caza | Estuvo 3 muestras seguidas o más (20 días) **sin el gen de la fotosíntesis**. La reserva llena dura 16,5 días: tuvo que comer |
| … débil | Tuvo menos fotosíntesis de la que hace falta en la fila con más luz, pero menos tiempo o sin perder el gen |
| … por latitud | Conservó siempre fotosíntesis de sobra para vivir en la fila con más luz, pero alguna vez no en la suya. No es la puerta trasera: nunca dejó de tener el gen que choca. No se tapia, y no cuenta como caza |
| … directo, o sin defensa | Fue planta en todas las muestras (en el segundo, perdiendo por el camino el gen de la defensa) |
| **Escape logrado** | En algún momento, el 5 % de la población o más son escapadas (el listón del artículo para un sitio nuevo) |

El tope de 7 y el margen de 1 se han elegido viendo los mundos del artículo. Los de la réplica son otros.

## Diseño

- **Mundo:** el archivo de las 02:57 del artículo (`parametros-20261226-0257.json`), el que dio más linajes de cazadores. En
  [`parametros.json`](parametros.json) está completo, con los parámetros posteriores en su valor por defecto. Con la semilla 1, el motor de hoy
  da la misma población que el artículo, muestra a muestra, en los tres primeros años (lo comprobado).
- **Semillas:** de la 1001 a la 1080, por orden. Ninguna se ha usado en el artículo ni en la ficha del 8. Se
  empiezan semillas hasta tener **25 mundos topados** que valgan, o hasta acabar las 80. Las empezadas se acaban todas (pueden salir
  algunos mundos más de 25). Si hacen falta varias tandas, se encolan sin mirar resultados: el seguimiento no los dice, y el
  programa de análisis se niega a dar nada mientras quede una semilla empezada sin sus brazos `caza` y `tapiada`. Es importante,
  porque los brazos que escapan acaban antes: con la tanda a medias sobrarían los que escapan.
- **Raíz.** Cada semilla se simula tal cual hasta la primera muestra con 20 000 organismos o más en la que **la mitad de la
  población son plantas topadas**, con un máximo de 12 años. Si no llega, no sirve para la pregunta y se para (se cuenta).
  Si al llegar ya ha abierto el 1 % de la población, se descarta (se cuenta). Lo que abriera antes de ese día no cuenta como
  escape en ningún brazo, y se dice cuánto llega a ser.
- **Tres brazos.** Desde ese estado, idéntico en los tres, el mundo sigue 10 años (o hasta 2 años después del escape logrado):

| Brazo | Qué cambia | Para qué |
|---|---|---|
| `caza` | Nada: es el mundo del artículo | Preguntas 1 y 2 |
| `tapiada` | Cada 10 días se mata a quien acaba de abrir **viniendo de la caza** (o por el camino débil) | Pregunta 3 |
| `sinataque` | `frecuenciaAtaque` = 0: los genes de ataque y defensa siguen ahí, pero nadie ataca. Solo en las semillas 1001 a 1024 | El control pedido |

`tapiada` es `caza`, número a número, hasta la primera vez que alguien abre viniendo de la caza. Por eso no se repite ese trozo: se
continúa desde ahí, y si no pasa nunca se copia el resultado. El brazo sin ataque cuesta lo mismo que el de `caza` y no decide el
veredicto (abajo se dice por qué), así que va solo en las primeras semillas, y al final.

**Por qué hacen falta los dos controles.** Apagar el ataque quita dos cosas a la vez: la puerta (no se puede vivir de la caza)
y el **motivo** para salir (sin ataques, defenderse no sirve). Si sin ataque nadie escapa, no se sabe por cuál de las dos. El
brazo tapiado las separa: los cazadores siguen, la presión también, y solo falta el paso de cazadora a planta con más techo.
Tapiar no es una regla del motor: lo hace la herramienta, a los pocos organismos que dan ese paso, y se anota cuántos son. Que
en ese brazo nadie escape por la caza es obligado; lo que se mide es **si escapan por otro lado**.

El brazo sin ataque sirve además de testigo: ahí la defensa es una capacidad sin efecto, y lo que se abra se abre por azar
(se mira en las «abiertas», que no exigen defenderse más).

**Otro control, el de los linajes sin tope.** En todas las raíces y en el brazo `caza` se cuentan también los cambios de sitio de los genes en plantas
**sin** tope, por los mismos caminos. Si la caza recoloca genes igual en ellas, no es una salida de los topes sino una manera
general de mover genes, que a veces saca de uno.

## Criterios

La unidad es el **mundo** (una semilla con los brazos `caza` y `tapiada` acabados), no el organismo. Las pruebas son de signos, exactas, de una cola, al 5 %.

- **C1, existe.** En más de 1 de cada 10 mundos topados del brazo `caza`, las escapadas **por la caza** llegan al 5 % de la población.
- **C2, es el camino habitual.** De los mundos con escape logrado, los que lo logran con mayoría de escapadas por la caza son
  significativamente más de la mitad (por ejemplo, 5 de 5, 7 de 8, 9 de 11 o 12 de 15).
- **C3, cambia algo.** Hay significativamente más mundos que escapan con `caza` y no con `tapiada` que al revés: tener la puerta
  abierta **aumenta la probabilidad de escapar en 10 años**. Eso no quiere decir que haga falta: `caza` tiene dos salidas y `tapiada`, una.
- **Hace falta.** Solo se dice si se cumple C3 y además escapan pocos con la puerta tapiada: el límite superior del intervalo del
  95 % de esa proporción queda por debajo de 1/3 (con 25 mundos, 3 o menos).
- **C4, sin ataque.** Lo mismo que C3 con `sinataque`. Se da, pero **no decide**, por lo dicho arriba.

| Veredicto | Cuándo (se leen de arriba abajo) |
|---|---|
| **No concluyente** | Menos de 12 mundos |
| **No se confirma: anécdota** | El límite superior del intervalo del 95 % de la proporción de C1 queda por debajo del 25 % (con 25 mundos, 2 o menos) |
| **Se confirma** | C1 y C3. Se añade si es el camino habitual (C2) y si hace falta |
| **No se confirma: camino real, pero tapiarlo apenas cambia cuántos escapan** | C1 sin C3, y el límite superior del intervalo del 95 % de la diferencia `caza` − `tapiada` queda por debajo de 25 puntos |
| **No concluyente** | Todo lo demás |

Junto al veredicto va siempre la proporción de mundos que escapa en `tapiada`. Los intervalos son el de Wilson y, para la diferencia entre
brazos del mismo mundo, el de Agresti y Min.

**Lo que estos criterios pueden y no pueden ver** (calculado antes de simular, con 25 mundos):

- Si la frecuencia real de C1 fuera del 20 %, se diría «anécdota» por error el 10 % de las veces; si fuera del 25 %, el 3 %.
- Si la puerta decidiera en el 30 % de los mundos, con un 2 % de cambios al revés por azar, C3 se cumpliría el 77 % de las veces. Con un
  5 % de cambios al revés, el 59 %; y si decidiera en el 40 %, el 82 %.
- Si no cambiara nada, con un 5 a 10 % de cambios por azar en cada sentido, C3 saldría en el 1 % de los casos o menos, y «apenas cambia», en más del 80 %.
- C2 es exigente: si la caza fuera el camino en 3 de cada 4 escapes, como en el artículo, con 16 escapes saldría unas 6 veces de cada
  10. Que no se cumpla no demuestra que el camino directo sea igual de frecuente.

**Me haría concluir que era una anécdota** que solo salga en 2 de 25 mundos topados o menos; y que era un adorno, que al tapiarla escapen los mismos.

Se dará también, sin que decida:

- cuánto tardan en escapar, cuántas aperturas nacen y prosperan por cada camino y por año de vida de planta topada o de cazadora,
  y qué pasa en los mundos que no escapan;
- **si los que escapan sin dejar de ser plantas comían.** «Planta» solo exige que la luz cubra los gastos: puede además cazar. En cada
  apertura se guarda el ataque y la *dieta* (qué parte de su gasto cubrió el linaje con presas en los últimos cien días, más o
  menos), como topada y al abrir. «Sin comer» es una dieta menor del 5 %. Hasta ver eso, el camino directo es «sin dejar de ser
  planta», no «sin cazar»;
- C1 y C3 solo con los mundos que al bifurcar tenían menos del 10 % de plantas sin tope (en los otros, los topados pueden
  desaparecer porque ganan las que nunca lo estuvieron);
- los escapes que partían de un techo de 5 o menos, lejos del listón de 7;
- cuántos mueren por tapiar, y cuántos de ellos venían del camino débil, que C1 no cuenta como caza.

## Predicciones (Claude, antes de simular)

1. Llegan a la mitad topada alrededor de la mitad de las semillas (en el artículo, 4 de 8).
2. En `caza` escapan entre el 50 y el 75 % de los mundos topados, y por la caza, entre el 25 y el 50 %. **C1 se cumple.**
3. **C2 no se cumple:** habrá una parte apreciable de escapes directos, casi todos moviendo el gen de la defensa.
4. En `tapiada` escapan bastantes menos. C3 se cumple, con dudas.
5. En `sinataque` casi nadie logra el escape (menos del 10 %), pero hay aperturas por azar.
6. Por la caza nacen muchas más aperturas por año de vida que por el camino directo.

## Pilotos (con semillas del artículo, que no cuentan)

- `tapiada` hace lo que dice: desde el año 8,3 del mundo de las 02:23, semilla 1, en 1,2 años las escapadas por la caza llegan al
  1,8 % en `caza` y se quedan en el 0,1 % en `tapiada` (las nacidas desde la última muestra), con parecidos cazadores.
- Un año con el tablero lleno tarda unos 45 s con un hilo, y entre 65 y 90 s con seis a la vez. Llegar a 25 mundos topados pide unas
  2,5 a 3 horas con 6 hilos, más que los 120 minutos del encargo: van dos tandas de 120 minutos como mucho.
- Cortar una tanda y repetir la orden sigue donde se quedó (probado).

## Cambios tras una revisión independiente (antes de simular)

El 2026-12-26, con la tanda todavía en la cola y sin haber simulado ninguna de sus semillas, otro agente revisó el plan. Cambia esto:

| Antes | Ahora | Por qué |
|---|---|---|
| «Anécdota» si C1 no pasaba de 1 de cada 10; «no hace falta» si la diferencia entre brazos era de 10 puntos o menos | Los dos veredictos negativos piden que el límite superior del intervalo quede por debajo del 25 % | Con 15 mundos, 0 o 1 casos ya daban «anécdota» aunque la frecuencia real fuera del 20 % |
| Los mundos que cupieran en 80 minutos | 25 mundos topados, o las 80 semillas, en las tandas que hagan falta | Según el revisor, cabían unos 13, y con 15 C3 fallaría la mitad de las veces aunque la puerta decidiera en el 30 % de los mundos |
| C3 se llamaba «hace falta» | «Cambia algo»; «hace falta» tiene su propia condición, y se da siempre cuántos escapan con la puerta tapiada | Con bastantes mundos C3 se cumple aunque muchos escapen también tapiada |
| Se analizaba lo que hubiera | No se analiza hasta que toda semilla empezada esté acabada | Los que escapan acaban antes |
| No se guardaba si las plantas que escapan comían | Ataque y dieta en cada apertura y en la serie | Después no se puede recuperar |
| — | Los recuentos aparte (sin plantas libres, techo bajo, muertos del camino débil) | Casos dudosos que convenía separar |

Las definiciones de topada, escapada y camino, las semillas y las predicciones no cambiaron en esa revisión. Una de ellas, la de planta,
cambió en la siguiente.

## Cambios tras la auditoría de las herramientas (antes de simular)

El 2026-12-26 por la noche, todavía sin simular ninguna semilla de la réplica, una auditoría vio que el artículo decide quién «vive de la
luz» con un umbral único, el del ecuador, en mundos donde la luz disminuye hacia los polos. La medida de esta réplica lo había heredado.

| Antes | Ahora | Por qué |
|---|---|---|
| Umbral único de 1,13 para ser planta | El de cada fila, con la luz media del año | Lejos del ecuador contaba como plantas a quienes no cubrían gastos, y podía tomar por vuelta a la luz un cambio que ahí no da para vivir |
| Cuatro caminos | Uno más, «por latitud» | Sin él, mudarse hacia un polo y volver habría pasado por camino débil, y se habría tapiado a quien no venía de cazar |
| — | Cuántos cambian de clase con el umbral nuevo (`soloLatitud`) | Para saber cuánto pesaba el error |
| — | En qué latitud está cada grupo, y cuántos en las dos filas del borde | Las casillas del borde tienen 5 vecinas en vez de 8 y son un refugio: hay que ver si las topadas o las escapadas se juntan ahí |
| — | Descendientes vivos a los diez días de cada grupo | Ver «¿Otro oficio o un valle?» |

El techo, el tope, el margen, los criterios, las semillas y los brazos son los mismos. Al volver a pasar la medida por los 18 mundos del
artículo ([`articulo-medida-nueva.txt`](resultados/articulo-medida-nueva.txt)), escapan los mismos cuatro y por los mismos caminos; cambian los
porcentajes (con el umbral único → por fila: 02:57 semilla 1, del 92 al 85 % de escapadas; semilla 4, 27 y 27 %; semilla 8, del 93,5 al 92,6 %; 02:23 semilla 1, 44 y 44 %).
En los mundos de esos dos archivos el umbral único contaba como plantas a entre un 0,5 y un 6 % que no cubría gastos en su fila. Pesa
más en los cazadores: entre el 15 y el 96 % de quienes atacan sin poder vivir de la luz donde están se contaban como plantas (los porcentajes más altos, en los mundos con pocos cazadores).

**Las parejas son de verdad.** Dos mundos con la misma semilla y distintos parámetros no están emparejados: el azar se separa enseguida. Aquí no es el
caso: `caza`, `tapiada` y `sinataque` salen del **mismo mundo ya formado**, guardado al bifurcar (`sNNN.eco`; función `brazo` de
`puerta-trasera.mjs`), así que C3 y C4 comparan cada mundo consigo mismo.

### ¿Otro oficio o un valle?

Que un linaje empeore un rato y así llegue a algo mejor («cruzar un valle») ya está descrito, por ejemplo en organismos digitales (Lenski y otros, 2003;
Covert y otros, 2013). Para saber si esto es lo mismo, se cuentan los descendientes vivos que deja a los diez días cada organismo sin
el gen de la fotosíntesis y de linaje topado, y se dividen por los que dejan **las plantas topadas del mismo mundo en los mismos días**. Se da aparte para
quien lo acaba de perder (menos de 3 muestras) y para las cazadoras asentadas. **No decide el veredicto**; se leerá así, con la prueba de
signos por mundos al 5 %:

- toda la etapa sin el gen deja menos en significativamente más de la mitad de los mundos: **es un valle**, aunque lo cruce cambiando de oficio;
- deja más: **es otro oficio** que en ese momento rinde más;
- ni una cosa ni la otra: no se sabe.

Un aviso: las cazadoras asentadas son las que han sobrevivido 20 días, así que salen favorecidas; por eso decide la etapa entera.

El brazo `tapiada` se parece a lo que hicieron Covert y otros (2013), que prohibían las mutaciones perjudiciales para ver qué se perdía. Aquí
no se prohíbe perder la fotosíntesis, sino volver a ella con más techo.

## Límites conocidos de antemano

- Un solo juego de parámetros y una sola tabla de código, con cromosomas de 30 letras, donde los genes chocan casi por fuerza.
- El horizonte es de 10 años. Un escape más lento no se ve.
- `caza` y `tapiada` dejan de ser iguales en cuanto muere el primer organismo tapiado, y desde ahí también las separa el azar. Eso
  añade ruido en los dos sentidos por igual; por eso se comparan los cambios en un sentido con los del otro.
- En `tapiada` queda una rendija: una cazadora puede volver a ser planta **todavía topada** en otro sitio y abrir después sin
  dejar de serlo. Contaría como escape directo, es decir, en contra de la puerta trasera.
- El umbral de cada fila es el de la luz media del año. En invierno hace falta algo más y en verano algo menos.
- La muestra es cada 10 días. Una etapa de caza de menos de 20 días cuenta como camino débil, no como caza.

- **De dónde parten las copias.** Los brazos salen de una copia del mundo entero (toda la población, con su sitio, su energía y el estado del azar), no
  de un genotipo escogido. Es lo que aconseja el trabajo de Escondo y Ferguson (2026; solo se ha leído el resumen): empezar con copias del genotipo más abundante subestima lo que la población podía dar, y
  seguir el linaje ganador lo sobrestima. Lo que falta aquí es **repetir**: de cada mundo hay una sola copia por brazo, así que no se sabe
  con qué probabilidad escaparía cada mundo, solo cuántos escapan. *(Añadido el 28-12.)*

## Resultados

Informe completo, tal como lo da el programa de los criterios: [`informe.txt`](resultados/informe.txt). Los brazos, uno por línea:
[`mundos.csv`](resultados/mundos.csv). Los datos de cada mundo: `resultados/mundos.tar.gz`.

**La tanda está completa.** Se simularon 79 semillas (1001 a 1079); 26 llegaron a tener la mitad de la población topada. Una se descartó, como estaba
previsto, porque ya había abierto antes de bifurcar (1023), y quedan los **25 mundos** que se pedían, todos con sus brazos `caza` y `tapiada`. La semilla 1080 no se llegó a empezar
porque ya estaban los 25: esa regla no mira si escapan. El brazo `sinataque` se hizo en los 8 mundos que valen de las semillas 1001 a 1024. Hicieron falta dos tandas (103 y 99 minutos); entre una y otra el programa no da
ningún resultado mientras falte algo.

### Los criterios

| Criterio | Resultado | ¿Se cumple? |
|---|---|---|
| **C1, existe** | Las escapadas por la caza llegan al 5 % en **10 de 25** mundos (40 %; intervalo del 95 %, de 23 a 59 %) | **Sí** |
| **C2, es el camino habitual** | De los 15 mundos que escapan, 10 lo hacen por la caza (67 %; de 42 a 85 %); p = 0,15 | **No** |
| **C3, cambia algo** | Escapan 15 de 25 con la puerta abierta y 7 de 25 tapiada. Solo con ella abierta, 8; solo tapiada, 0; p = 0,004. Diferencia, 32 puntos (de 11 a 48) | **Sí** |
| **Hace falta** | Con la puerta tapiada escapa el 28 % (de 14 a 48 %); el límite tenía que quedar por debajo del 33 % | **No** |
| C4, sin ataque (no decide) | De 8 mundos, escapan 6 con caza y 0 sin ataque; p = 0,016 | Sí |

**Veredicto, con la tabla escrita de antemano: se confirma.** Con la puerta abierta se escapa más en 10 años. No se ha demostrado que sea el camino habitual, ni que haga
falta. Que C2 no se cumpla tampoco demuestra que los dos caminos sean igual de frecuentes: ya se sabía que con 15 escapes pedía 12.

Qué mide C3: tapiada, nadie puede escapar por la caza, porque se le mata. Lo que enseña es que los demás caminos **no la sustituyen** en diez
años: de los 10 mundos que escapan por la caza, tapiados solo escapan 2. En tres de los otros ocho quedaban pocas topadas con las que probar otro camino (de media en los dos últimos años,
el 8 % de la población en la 1006, el 2 % en la 1039 y el 3 % en la 1046).

Los 5 mundos que escapan directamente escapan también tapiados, pero tres de ellos (1001, 1016 y 1056) son la misma simulación: nadie había abierto por la caza y el brazo se copió, como estaba previsto. La
prueba propia son dos, 1003 y 1030. En total son copia 7 de los 25 mundos; no pueden contar ni a favor ni en contra en C3.

### Las predicciones

| Predicción | Qué ha pasado |
|---|---|
| 1. Se topan alrededor de la mitad de las semillas | **Fallada:** 26 de 79 (33 %) |
| 2. Escapan del 50 al 75 %, y por la caza del 25 al 50 % | Acertada: 60 % y 40 % |
| 3. C2 no se cumple; los escapes directos mueven casi siempre el gen de la defensa | Acertada: los 5 lo mueven |
| 4. Tapiada escapan bastantes menos; C3, con dudas | Acertada |
| 5. Sin ataque escapa menos del 10 %, pero hay aperturas por azar | Acertada: 0 de 8 mundos, y 174 aperturas que no prosperan (nunca pasan del 0,2 % de la población) |
| 6. Por la caza nacen muchas más aperturas por año de vida | Acertada: 7 806 por millón de años de cazadora de linaje topado y 296 por millón de años de planta topada |

### ¿Otro oficio o un valle?: con la regla escrita, un valle; con tres salvedades

Organismos vivos a los diez días por cada uno que deja una planta topada del mismo mundo en los mismos días (brazo `caza`). **El propio organismo cuenta si sigue vivo**: no son solo crías, sino si el
grupo crece o mengua. La última columna cuenta solo a los nacidos en esos diez días.

| Quién | Vivos: mediana de los mundos (extremos) | Vivos: mundos con menos / más | Solo nacidos: mediana; mundos con menos / más |
|---|---|---|---|
| Acaba de perder el gen de la fotosíntesis (menos de 3 muestras) | **0,23** (0,01 a 0,81) | 25 / 0 | 0,29; 24 / 1 |
| Cazadora asentada (3 muestras o más sin él) | **0,99** (0,86 a 1,02) | 17 / 6 (p = 0,017) | **1,35**; 1 / 22 |
| **Toda la etapa sin el gen (la que decide)** | **0,91** (0,01 a 1,00) | **24 / 1** (p < 0,001) | **1,22**; 6 / 19 |
| Escapada | 1,04 (1,00 a 1,13) | 1 / 16 | 0,90; 14 / 3 |

Lo escrito de antemano era: si toda la etapa deja menos en significativamente más de la mitad de los mundos, **es un valle**. Se cumple, y el
veredicto se queda así. Lo caro es la entrada. Pero hay tres cosas que impiden leerlo como «los que escaparon pagaron un precio» (son posteriores a los datos las cuentas de las dos últimas y, en la primera, el recuento de mundos por nacidos; `posterior.txt`, K y L):

1. **La cazadora no cría menos: cría más y muere más.** Contando solo los nacidos, el signo se da la vuelta: toda la etapa deja 1,22 veces los de una topada, y más en 19 mundos de 25. Para saber si un grupo crece o mengua vale la
   cuenta de vivos, que es la que se fijó.
2. **Se cuenta a todos los que pierden el gen, no a los linajes que cruzaron.** Y estos no eran como los demás: de las 68 aperturas por la caza que llegaron al 0,5 % de la población, 61 venían de topadas que, según la dieta, ya sacaban de presas al menos lo que
   gastaban (mediana, 2,9 veces), y 60 de topadas con un ataque de 2 o más. En esos 10 mundos, la dieta de las topadas en general es 0,16 (mediana). La dieta está inflada (abajo se explica), pero el ataque no. A quien ya vive de cazar, perder la fotosíntesis
   puede costarle poco o nada. No se puede saber, porque no se guardó la descendencia separada por dieta. No vale para todos: en la semilla 1035, la apertura que más creció venía de una topada que apenas comía (0,04).
3. **Donde se cruzó es poco hondo.** En los 10 mundos que escapan por la caza, toda la etapa da 0,98 de mediana (menos en 9, más en 1) y la cazadora asentada, 1,00. El 0,91 lo bajan los otros 15 (0,80). Y que un grupo asentado dé
   cerca de 1 dice poco: es lo que da cualquiera que ni crece ni mengua.

### Lo demás que se dijo que se daría

- **¿Comían los que escapan sin dejar de ser plantas? En el brazo `caza`, casi todos.** De sus 21 aperturas directas que llegaron al 0,5 %, ponderadas por su tamaño, solo el 6 %
  abrió sin comer (dieta menor del 5 %). En `tapiada` es el 20 %, y los dos mundos que solo allí escapan sin pasar por la caza (1025 y 1047) lo hacen con dieta 0. «Directo» quiere decir «sin dejar de ser planta», no «sin cazar». La dieta es la de la línea de antepasados: lo que uno comió
  se apunta entero a cada descendiente, así que sirve para comparar y no como balance de energía.
- **Qué pasa en los 10 mundos que no escapan.** En siete, al final las topadas siguen siendo del 32 al 93 % de la población (1010, 1021, 1029, 1042, 1049, 1054 y 1068). En dos ganan plantas que nunca tuvieron
  tope (1058, con el 85 %, y 1067, con el 71 %). En la 1038 llega a abrir el 45 % de la población, sin dejar de ser planta, pero casi ninguna se defiende más de lo que permitía el tope (1,0 %).
- **Solo mundos con menos del 10 % de plantas sin tope al bifurcar (17):** por la caza, 7; solo con la puerta abierta 5, solo tapiada 0; p = 0,031.
- **Solo escapadas que partían de un techo de 5 o menos:** con caza, 5 mundos por la caza y 5 directos; tapiada, 7 directos.
- **Tapiar mata a muy pocos:** 158 245 en total y, en los mundos que solo escapan con la puerta abierta, entre el 0,002 y el 0,22 % de las muertes. De todos ellos, 24 venían del
  camino débil. Nacen muchas más aperturas tapiada (71 868) que sin tapiar (2 530). Quizá porque, matando cada diez días a las que vuelven a ser plantas, queda una población
  de cazadoras que sigue produciéndolas; no está medido.
- **Los polos no son el refugio del que se escapa.** Las cazadoras abundan más cerca de los polos (el 17 % por encima de 75°, frente al 6 % de la
  población), pero las escapadas por la caza están sobre todo cerca del ecuador (el 61 % por debajo de 30°, frente al 39 %), y ninguna en las filas del borde.
- **El umbral por fila importaba:** el 2,6 % de la población no cubre gastos en su fila aunque los cubriría en el ecuador; quienes de esos atacan son el 37 % de las cazadoras.
- **Los linajes sin tope también cambian genes de sitio pasando por la caza** (1 125 cambios, 5 de los cuales llegan al 5 %; desde linajes
  topados, 3 077 y 21). La caza es una manera general de mover genes que, a veces, saca de un tope.

### Mirado después de ver los datos (posterior; no decide nada)

Cuentas en [`posterior.txt`](resultados/posterior.txt), con [`posterior.mjs`](posterior.mjs).

- **C3 depende del listón.** Con el 1, el 2 o el 5 % de la población (el 5 % era el fijado) la diferencia es significativa. Con el 10 % (6 mundos frente a 1; p = 0,063) y con el 20 % (4 frente a 1; p = 0,19), no;
  con el 40 % vuelve a serlo (5 frente a 0; p = 0,031). Los listones altos miden peor: cada brazo se corta dos
  años después de llegar al 5 %, y los escapes por la caza llegan tarde. La mitad de ellos son pequeños: su máximo va del 6 al 13 % de la población, y al dejar de seguirlos están entre el 5,3 y el 11,6 %. La 1046 llega al 5 % en el año 9,9, así que apenas se siguió.
- **Un escape no siempre se queda:** de los 15 con la puerta abierta, 13 seguían en el 5 % o más al final, y 8 en el 20 %.
- **Por la caza se tarda más:** 7,4 años de mediana hasta el 5 % (de 3,1 a 9,9), frente a 2,2 en los directos (de 1,5 a 2,6). Como un mundo se deja de seguir dos años después de
  escapar, en los que escapan pronto no se sabe si habrían escapado después por la caza. Y con más de 10 años podrían salir más por ella.
- **En los 15 escapes del brazo `caza`, cada camino mueve un gen distinto.** Los 10 por la caza mueven el de la fotosíntesis; los 5 directos, el de la defensa. Fuera de ahí no siempre es así: tapiada, la 1025 escapa directamente moviendo el de la fotosíntesis.
- **La disposición de partida quizá influya en el camino, pero no lo decide.** En los 5 mundos que escapan directamente, los dos genes empezaban a 2 letras uno de otro; en los 10 que escapan por la caza, a entre 4 y
  9. La semilla 8 del artículo (genes en 3 y 1) lo cumple; la 4, con los genes en los mismos sitios, **no**: escapó por la caza.
  En estos mismos datos hay más casos en contra (`posterior.txt`, M). A 4 o 5 letras se abre también sin dejar de ser planta: en la 1038 (el 45 % de la población, sin llegar a escapar) y, tapiadas, en la 1025 y la 1047, que escapan así. Y a 2 letras
  se abre también por la caza: en la 1003 (6 %) y la 1068 (15 %), sin que esas lleguen a defenderse más. De la mayoría de los mundos que no escapan no se guardó la disposición. Es una pista floja, no un resultado.
- **La salida de la 1025 tapiada no es la rendija prevista en los límites.** La misma apertura directa, de un linaje sin ataque que no comía, está en los dos brazos. Con la puerta abierta se queda en el 14 % de la población y ganan las que vienen de la caza; tapiada, llega al 46 %.
- **Son etapas largas:** los linajes que abren por la caza en esos 10 mundos llevaban entre 1 mes y 4,5 años seguidos sin el gen; la mediana, 1,4 años.
- **Donde se escapa por la caza, las cazadoras asentadas dejan tantos vivos como las topadas** (de 0,99 a 1,02 en los 10 mundos; en los demás, de 0,86 a 1,00). Puede ser la causa de que la puerta funcione allí, o consecuencia de otra cosa.

## Qué se puede decir y qué no

- **Sí:** en este juego de parámetros, un linaje atascado por el solape de dos genes sale a veces pasando por otra forma de vida, sin que nadie cambie el
  ambiente; y si se impide, los demás caminos no lo compensan en diez años.
- **No:** que sea la única salida, la habitual o la necesaria; que a los linajes que cruzaron les costara algo, ni que no les costara; ni que valga con otras tablas de código, otras longitudes u otra luz.
- **Del artículo se replica** una cosa: se sale del tope pasando por la caza, con los parámetros de las 02:57 y en mundos nuevos.
- **No se confirma** que sea el camino habitual (3 de 4 salidas en el artículo, que tampoco lo daba por demostrado; 10 de 15 aquí, p = 0,15) ni que haga falta (esto el artículo no lo decía).
- **No se ha comprobado** la convivencia de las tres formas de vida, ni los linajes duraderos de cazadores, ni la salida con los parámetros de las 02:23, que es uno de los tres mundos del artículo en que se salió por la caza.
- **Frente a lo ya publicado** (referencias al final; el cotejo está en notas de trabajo que no se suben al repositorio). Pasar por algo peor para llegar a algo mejor está en
  Lenski y otros (2003), y que cambiar lo que se selecciona saque de un atasco, en Steinberg y Ostermeier (2016) y de Vos y otros (2015), que cambiaban el ambiente desde fuera. Lo que aquí se añade es que lo hace el propio linaje al
  cambiar de oficio. No haber encontrado nada igual no prueba que no exista.

## Lo que queda para después

- **Medir el coste en los linajes que cruzan:** guardar los vivos a los diez días separando a quienes, antes de perder la fotosíntesis, ya comían lo que gastaban.
- **La prueba que separa del todo «otro oficio» y «valle»,** al estilo de Covert y otros (2013): repetir desde los mundos topados deshaciendo al nacer las mutaciones con las que se dejan menos vivos.
- **Varias copias de cada mundo por brazo,** cambiando solo el azar desde la bifurcación, para saber con qué probabilidad escapa cada uno.
- **La disposición de los genes:** apuntarla al bifurcar en todos los mundos y ver, con semillas nuevas, si la separación predice el camino.
- **Otra tabla de código y cromosomas más largos.**

## Cómo repetirlo

```
bash experimentos/08-cromosoma-circular/replica-puerta-trasera/lanza.sh 6
```

Escribe un archivo por mundo y brazo en `resultados/mundos/` y el informe con los criterios en `resultados/informe.txt`; se repite la orden hasta que
no diga «TANDA INCOMPLETA». Los mundos ya hechos están en `resultados/mundos.tar.gz`, que es la copia que queda; los estados
intermedios iban a `/tmp/eco-cola/exp8pt`, eran temporales y el programa los borra al acabar cada mundo. Para rehacer las cifras sin simular:

```
tar -xzf experimentos/08-cromosoma-circular/replica-puerta-trasera/resultados/mundos.tar.gz -C experimentos/08-cromosoma-circular/replica-puerta-trasera/resultados
node herramientas/puerta-trasera-analisis.mjs --entrada experimentos/08-cromosoma-circular/replica-puerta-trasera/resultados/mundos
node experimentos/08-cromosoma-circular/replica-puerta-trasera/posterior.mjs
```

Se simuló con el motor de la rama en `010efb0`. Tras juntar `main` (`505e031`), dos semillas repetidas (1047 hasta el día 400 y 1067 hasta el 840) dan lo mismo, cifra a cifra. La
medida sobre mundos ya guardados con `genealogia-cromosoma.mjs` se hace con `herramientas/puerta-trasera-genealogia.mjs carpeta …`.

## Decisiones tomadas

Todas de Claude (Opus 5.6), 2026-12-26, sin revisar por Juan Luis.

| Decisión | Alternativa |
|---|---|
| Bifurcar cada mundo cuando la mitad de la población está topada, en vez de comparar mundos enteros | Mundos enteros con y sin ataque: la mayoría no tiene tope, y se gastaría casi todo el cálculo en mundos que no contestan |
| Añadir el brazo `tapiada` | Solo apagar el ataque, que mezcla dos causas |
| Contar como escape mover cualquiera de los dos genes | Solo el de la fotosíntesis, como el artículo |
| Exigir la defensa de verdad y no solo la posibilidad de tenerla | Contar las «abiertas» (se dan también) |
| Apagar el ataque con `frecuenciaAtaque` = 0 | `ataqueCromosoma` = no, que quita también el gen de la defensa y con él el tope |
| Un solo juego de parámetros y más semillas | Repartir entre los archivos de las 02:57 y las 02:23 |
| **Pendiente de Juan Luis:** el techo se calcula con el umbral de la fila con más luz | Con el de la fila de cada uno: el techo cambiaría al mudarse de latitud, y podría abrirse o cerrarse sin mover ningún gen |

Otra decisión pendiente, que no afecta a esta réplica porque no usa cadena trófica: si `poblacionArranque`, con ella, cuenta todos los organismos (como ahora) o solo las plantas.

## Referencias

- Covert, A. W. y otros (2013). *PNAS* 110, E3171-E3178. [doi](https://doi.org/10.1073/pnas.1313424110). Leído solo el resumen.
- de Vos, M. G. J. y otros (2015). Breaking evolutionary constraint with a tradeoff ratchet. *PNAS* 112, 14906-14911. [doi](https://doi.org/10.1073/pnas.1510282112). Leída la prepublicación.
- Escondo, N. y Ferguson, A. J. (2026). Summarizing Populations: Characterizing the Effects of Sampling in Computational Evolutionary Replay Experiments. *ALIFE 2026*. [doi](https://doi.org/10.1162/isal.a.1014). Leído solo el resumen.
- Lenski, R. E. y otros (2003). The evolutionary origin of complex features. *Nature* 423, 139-144.
- Steinberg, B. y Ostermeier, M. (2016). Environmental changes bridge evolutionary valleys. *Science Advances* 2, e1500921.
