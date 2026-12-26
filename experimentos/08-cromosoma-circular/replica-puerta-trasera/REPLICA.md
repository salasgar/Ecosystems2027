# Réplica de la «puerta trasera», con todo decidido antes de simular

**Característica:** 12, callejones evolutivos ([FILOSOFIA.md](../../../FILOSOFIA.md)). Es una comprobación del artículo
[«Callejones con puerta trasera»](../../../articulos/callejones-evolutivos/index.html), hecho con el
[experimento 8](../EXPERIMENTO.md); no es un experimento nuevo y no añade ninguna regla al motor.

**Estado (2026-12-26):** plan escrito y comiteado antes de simular ninguna de sus semillas. Sin resultados.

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

## Cómo repetirlo

```
bash experimentos/08-cromosoma-circular/replica-puerta-trasera/lanza.sh 6
```

Escribe un archivo por mundo y brazo en `resultados/mundos/` y el informe con los criterios en `resultados/informe.txt`. La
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
