# Experimento 21: la escasez de fósiles de formas transicionales

**Característica:** 8, el ritmo de la evolución ([FILOSOFIA.md](../../FILOSOFIA.md)): «en el registro fósil escasean las
formas de transición entre unas especies y otras. ¿Podemos reproducirlo?».

**Estado (2026-12-27): terminado, sin revisar por Juan Luis.** El diseño, las medidas y las predicciones se fijaron antes de la tanda principal, y se
corrigieron tras una revisión independiente, también antes de tener datos de ella (commit `4cc471a`). Desde «Resultados», todo es posterior.

**En resumen:** si la presión sube despacio y basta con mejorar lo que ya se tiene, la especie cambia sin hundirse; si llega de golpe, o si acaba exigiendo una capacidad nueva, puede hundirse y
hasta extinguirse. Pero en los tramos de cambio rápido solo hay bastante menos población cuando llega de golpe, y ni así mueren menos al año. En el hundimiento se cambia muy deprisa, pero eligiendo entre
variantes que ya existían. Y si hace falta algo nuevo, lo consigue mejor el tablero grande.

**La hipótesis, de Juan Luis** (nota de 2006, ampliada el 2026-12-26; está en
[IDEAS.md](../IDEAS.md#escasez-de-fósiles-de-formas-transicionales)). Cuando una presión selectiva nueva lleva a una
especie hacia una forma sensiblemente distinta, esa misma presión reduce mucho su población. Por eso la transición:

1. deja pocos fósiles;
2. va más deprisa, porque en una población pequeña los cambios ventajosos llegan antes a todos.

## Preguntas

1. En los tramos en que una especie cambia deprisa, ¿hay menos fósiles por unidad de cambio? ¿Cuánto de esa escasez se
   debe a que hay **menos población**, cuánto a que mueren menos y cuánto a que el tramo **dura poco**?
2. Mientras falta población, ¿se cambia más deprisa? ¿Evoluciona más deprisa la población pequeña que la grande?
3. ¿Depende de que la presión llegue de golpe o poco a poco?

## En qué cambia el modelo

La base es la del [experimento 8](../08-cromosoma-circular/EXPERIMENTO.md), con las capacidades leídas de un cromosoma de 75
letras: fotosíntesis, movilidad, reproducción, resistencia a un tóxico y una que no hace nada (el testigo). Sin ataque ni
defensa, para que la única presión que cambie sea el tóxico (hay una serie con ataque). El tóxico está en todas las
casillas (`repartoSustancias = uniforme`), así que nadie puede escapar de él.

Lo nuevo son dos parámetros, apagados por defecto:

| Parámetro | Por defecto | Qué es |
|---|---|---|
| `inicioToxicos` | 0 | año en que aparecen los tóxicos. Antes no cuestan nada |
| `aniosSubidaToxicos` | 0 | años que tarda su coste en subir, en línea recta, desde 0 hasta el entero. Con 0, de golpe |

Con los dos a 0, todos los experimentos anteriores dan lo mismo número a número.

**Las cuentas.** Con el reparto uniforme cada casilla tiene medio tóxico: con `costeToxico` = C, quien no resiste pierde
c = C/2 por ciclo. Con luz 4, para no perder energía hace falta `2·f + c·r > 14,14 + 14·c` (f, nivel de fotosíntesis; r, de
resistencia; los dos de 0 a 14). Sin tóxico basta f > 7,07. Con C = 1,5 basta f > 12,3, sin resistencia. Con C = 2,4 ni con
f = 14 se vive: hace falta además r ≥ 3, o sea, **una capacidad que antes no servía para nada**.

**Los fósiles no cambian la simulación.** La herramienta apunta todas las muertes, sea cual sea la causa, por fecha y por
forma (los niveles de sus capacidades, que es lo que se vería en un fósil). Si cada muerto se conserva con la misma
probabilidad, los fósiles son esas muertes multiplicadas por ella, y ninguna de las proporciones de esta ficha depende de cuánto valga.

## Pilotos

Semillas 101 a 104, tableros de 512 y 1 024 casillas, entre 18 y 32 años. No cuentan como resultado. Enseñaron que:

- **De golpe** (C = 1,5), la población se hunde en 10 o 20 días y, si no se extingue, se recupera en menos de un año. No da
  tiempo a que aparezca nada nuevo: quedan los que **ya** tenían mucha fotosíntesis. Con C = 1,5 se extinguieron tres de cinco; con C = 2, las tres.
- **Poco a poco**, la fotosíntesis media sube al paso que pide el tóxico y la población casi no baja, hasta que con f = 14
  no basta. Ahí la población se hunde; se extinguió en cinco de siete casos, y en los otros dos la rehízo un linaje con resistencia.

Por eso la tanda compara tres maneras de llegar. El diseño de partida solo tenía la primera.

## Corridas

Tóxico desde el año 15; simulación hasta el año 40; muestra cada 10 días. De cada semilla se simula una vez el tronco (años
0 a 15) y de él salen cuatro ramas, que hasta ese día son la misma simulación:

| Rama | Coste final | Subida | Para qué |
|---|---|---|---|
| `control` | 0 | — | la misma simulación sin tóxico |
| `golpe` | 1,5 | de golpe | mucha caída de población |
| `lenta` | 1,5 | 20 años | la misma presión final, con tiempo para adaptarse |
| `limite` | 2,4 | 20 años | obliga a tener resistencia: la forma nueva de verdad |

| Serie | Tablero | Semillas | Ramas |
|---|---|---|---|
| `mediano` | 64 × 32 (2 048 casillas) | 1 a 12 | las cuatro. Es la principal |
| `mediano` | 64 × 32 | 13 a 24 | `control` y `limite` |
| `chico` | 32 × 16 (512) | 1 a 12 | las cuatro |
| `chico` | 32 × 16 | 13 a 24 | `control` y `limite` |
| `grande` | 128 × 64 (8 192) | 1 a 6 | `control` y `limite` |
| `ataque` | 64 × 32 | 1 a 6 | las cuatro, con ataque y defensa como en el experimento 8 |

Todo con `bash experimentos/21-fosiles-de-transicion/lanza.sh 6`, en ese orden. Presupuesto: 150 minutos con 6 hilos. Si no
da para todo, se queda sin acabar lo último, y se dirá.

## Medidas, fijadas antes de la tanda

> **Historia de estos criterios.** La primera versión se comiteó el 2026-12-26 (`a2fced4`). Antes de que empezara la tanda, un
> revisor independiente (otro agente de Claude) leyó el diseño y encontró fallos en las medidas; esta es la versión corregida,
> comiteada también **sin ningún dato de la tanda**. Los pilotos sí se habían visto, y el revisor los usó. Lo que cambió, y por qué, está en
> [«Qué cambió tras la revisión»](#qué-cambió-tras-la-revisión).

El periodo de estudio va del año 10 al 39 (el último se quita: las mutaciones recién salidas aún no han pasado por la
selección), en ventanas de 90 días. Solo cuentan las dos capacidades que tienen que ver con el tóxico, **fotosíntesis y
resistencia**: la reproducción sigue mejorando por su cuenta, con tóxico y sin él.

**Medida 1: fósiles por unidad de cambio.** *Cambio de una ventana*: lo que cambia la media de la población, |Δ fotosíntesis| + |Δ
resistencia|, en niveles. *Tramos rápidos*: las ventanas de más cambio, hasta juntar la mitad del total. *Quietos*: las demás. Como

> muertes por unidad de cambio = población × (muertes por organismo y año) × (años por unidad de cambio),

la **escasez** (cuántas veces menos muertes por unidad de cambio hay en los tramos rápidos) es el producto de tres factores: **población**,
**mortalidad** y **duración**. El de la duración es grande por definición, porque se han elegido los tramos rápidos, y sale también
en el control: no dice nada a favor de la hipótesis. **Lo propio de la hipótesis es el factor de la población**: cuántas veces menos
organismos hay en los tramos rápidos que en los quietos. Se juzga solo, sin compararlo con los otros dos:

- **Tamaño** (media geométrica de las semillas que se salvan): *importante* si es 2 o más; *secundario*, entre 1,25 y 2; *despreciable*, menos de 1,25.
- **Se debe a la presión** si supera al del control de la misma semilla en el 75 % de las semillas o más **y** la diferencia media de los logaritmos
  pasa de dos errores típicos.
- Con menos de 8 semillas salvadas en una rama, **no concluyente**, salga lo que salga.

No aparece la palabra «especie», y así no se da por hecho lo que se quiere medir: que una transición es escasa porque se define como lo que hay entre dos grupos numerosos.

*Comprobaciones, que no deciden:* ventanas de casi un año, y el cambio a lo largo de **la línea de antepasados** de los que viven al
final (con la genealogía completa; cada antepasado pesa por la parte de los vivos finales que desciende de él), en niveles y en letras de los genes. La línea fecha
el cambio cuando **nace** el mutante, y la población, cuando la especie cambia: que no coincidan es un resultado. En la variante de «misma etapa»
(solo los organismos a un nivel o menos del antepasado) hay escasez también sin tóxico, porque un mutante recién nacido siempre es
raro: solo vale su diferencia con el control.

**Medida 2: la crisis.** Desde que la población baja del 75 % de la que había el año anterior al tóxico hasta que vuelve al
90 %. Cambio neto de la población en la crisis, comparado con el de los tramos de la misma duración (a) del resto de la misma rama desde que
apareció el tóxico y (b) del control. Se da por año y **por generación** (nacimientos por organismo), porque al rehacerse la población nacen más, y eso solo
ya acelera. *Con poca población se cambia más deprisa* si por generación es el doble o más que en (a) **y** que en (b) en el 75 % de las crisis o
más, con 8 crisis como mínimo. *La crisis deja pocos fósiles* si sus muertes son menos de la mitad que las del mismo tiempo antes del tóxico (media geométrica). Se
dan todas las crisis, una a una, y cuántas quedan fuera por no haber acabado o por extinguirse.

Aunque salga que sí, no prueba que la causa sea la poca población: la crisis llega justo cuando la presión es mayor.

**Medida 3: ¿sale una forma nueva?** (Las condiciones 1 y 2 de las notas de IDEAS.md.) *Forma* de la población: la pareja (fotosíntesis,
resistencia) que más organismos tiene a un nivel o menos.

1. *Es otra forma* si la del año anterior al tóxico no cubriría gastos con el coste final de su rama y la del último año sí. *Dura* si las cubre en cada uno de los cinco últimos años.
2. *No es deriva* si eso no pasa en el control, y si cambia más que el testigo.

Una forma es nueva **de verdad** si además tiene una capacidad que antes no tenía (resistencia de nivel 1 o más). Se da también qué parte de los muertos está a medio camino
(entre el 25 % y el 75 % de la recta que une las dos formas).

**Medida 4: tableros de distinto tamaño.** Se decide con `limite`, que es donde el tablero puede importar: en `lenta` el ritmo lo marca el
tóxico, porque todo el que sobrevive acaba necesitando lo mismo. Se comparan `chico` y `mediano`, 24 semillas cada uno; `grande` dice si la
tendencia sigue. *Se adapta mejor la grande* si se salvan más semillas en `mediano` que en `chico` con p < 0,05 en la prueba exacta de Fisher (dos colas) y `grande` no
queda por debajo de `mediano`; *la pequeña*, al revés; si no, no hay diferencia demostrada. Entre las que llegan a que la mitad tenga la resistencia, se compara además el año en que pasa (cuenta si
la diferencia supera dos errores típicos).

Esto mide **el tamaño del tablero**, no lo que le pasa a una población hundida: en un tablero grande hay más mutaciones, pero también más distancia
que recorrer, y los dos están llenos. De la población hundida solo habla la medida 2.

**Medida 5: ¿el cambio es anterior a la presión?** Niveles de fotosíntesis que tiene el antepasado de los del final, el día en que
aparece el tóxico, por encima de la media de la población. *En `golpe` la presión elige entre lo que ya había* si son 2 o
más de media **y** superan a los del control en más de dos errores típicos.

### Predicciones (de Claude, después de los pilotos y de la revisión, y antes de la tanda)

1. El factor de la población será despreciable en `control` y en `lenta`; en `golpe`, importante, y en `limite`, secundario. En la línea de antepasados de
   `golpe`, en cambio, despreciable: el cambio estaba hecho antes.
2. En las crisis se cambia a más del doble del ritmo por generación. Pero no dejan pocos muertos: la caída misma es una mortandad.
3. `limite` da una forma nueva de verdad, y que dura, en todas las semillas que se salven. `lenta` y `golpe`, solo más fotosíntesis.
4. Se adapta mejor la población **grande**: lo que falta son mutaciones, y las hay en proporción a los nacimientos.
5. En `golpe`, el antepasado tenía ya de 2 a 4 niveles más de fotosíntesis que la media.

**Qué daría por falsa la hipótesis en este modelo.** El primer efecto, que en `limite` y en `golpe` el factor de la población sea despreciable o no se
deba a la presión. El segundo, que ni en las crisis se cambie más deprisa por generación ni se adapte mejor el tablero pequeño.

### Qué cambió tras la revisión

| Antes | Ahora | Por qué |
|---|---|---|
| El cambio se medía en la línea de antepasados | En la media de la población; la línea, de comprobación | La línea pone el cambio en el momento en que nace el mutante, con el tablero aún lleno, y no cuando cambia la especie |
| La población se comparaba con el total de la escasez | Se juzga sola, con cifras propias | El total incluye la duración, que es grande por definición: casi cualquier resultado habría dado «causa menor» |
| Contaban las cuatro capacidades útiles | Solo fotosíntesis y resistencia | La reproducción cambia mucho sin tóxico: los controles de los pilotos daban «forma nueva» |
| «Forma nueva»: más de 4 niveles de diferencia | Que antes no pudiera vivir con el tóxico y ahora sí | Pasar de 11 y 0 a 14 y 3 no contaba |
| Bastaba el 75 % de las semillas | Además, dos errores típicos y 8 semillas como mínimo; 12 semillas más de `limite` | Con 3 o 4 semillas, el 75 % sale por azar entre el 12 % y el 31 % de las veces |
| Los tableros se comparaban por la velocidad de la línea en `lenta` | Por las semillas que se salvan en `limite` | En `lenta` el ritmo lo pone el tóxico |
| La crisis, por año y sumando semillas | Por generación, una a una, y contra el resto de la rama | Una sola crisis podía decidir, y nacer más ya acelera |

Las medidas corregidas favorecen más a la hipótesis que las primeras.

## Resultados

Sin revisar por Juan Luis. La tanda acabó entera el 2026-12-27, en 91 minutos: 180 simulaciones, las 157 que no se extinguen hasta el año 40. «±» es un error típico.
Todo está en [resultados/resumen.txt](resultados/resumen.txt); lo hecho después de ver los datos, en [resultados/posterior.txt](resultados/posterior.txt).
Todo vale para una tabla del código, luz uniforme y 40 años.

Serie `mediano` (2 048 casillas), la principal:

| | `control` | `golpe` | `lenta` | `limite` |
|---|---|---|---|---|
| Semillas que se salvan | 24 de 24 | 10 de 12 | 12 de 12 | 22 de 24 |
| Población más baja, respecto a la de antes | 99,8 % | 29 ± 8 % | 99,7 % | 77 ± 3 % |
| **Factor de la población** | ×1,00 | **×1,77** | ×1,00 | **×1,04** |
| su logaritmo, menos el del control | — | 0,57 ± 0,19 | 0,0001 ± 0,0001 | 0,040 ± 0,010 |
| semillas en que supera al control | — | 10 de 10 | 3 de 12 | 22 de 22 |
| Factor de la mortalidad | ×1,00 | ×0,58 | ×1,00 | ×1,01 |
| Factor de la duración | ×2,98 | ×64 | ×3,06 | ×5,24 |
| Escasez (el producto) | ×2,98 | ×65 | ×3,07 | ×5,53 |
| Fotosíntesis media, el día del tóxico → 20 años después | 10,3 → 10,6 | 10,3 → 13,9 | 10,2 → 13,2 | 10,3 → 13,7 |
| Resistencia media 20 años después | 0,02 | 0,45 ± 0,26 | 0,44 ± 0,32 | 4,44 ± 0,32 |

Los factores son medias geométricas de las semillas que se salvan. Un factor de mortalidad menor que 1 quiere decir que en los tramos rápidos se muere **más**. Como cada
fila es una media por separado, el producto cuadra dentro de cada semilla y aquí solo salvo el redondeo.

![Factor de la población, semilla a semilla](imagenes/poblacion.svg)

### Frente a los criterios fijados antes

| Medida | Resultado |
|---|---|
| 1. En los tramos rápidos, ¿hay menos fósiles por haber menos población? | **`golpe`: el factor de la población es una causa secundaria** (×1,77; hacía falta 2 para «importante»), y se debe a la presión. Su tamaño está mal determinado y la mortalidad lo compensa (ver abajo). **`limite`: despreciable** (×1,04), aunque también se debe a la presión. **`lenta`: despreciable** y sin diferencia con el control |
| 2. ¿Se cambia más deprisa con poca población? | **`golpe`: sí.** Diez crisis acabadas; por generación, las 10 a más del doble que el resto de la rama (×57 de media) y que el control (×33). **`limite`: no concluyente.** Siete crisis, y hacían falta 8; las 7 van en el mismo sentido (×9,7 y ×38) |
| 2. ¿Deja la crisis pocos fósiles? | **No** en `golpe`: ×0,84 las muertes del mismo tiempo antes del tóxico; hacía falta menos de 0,5. En `limite`, ×0,61 con 7 crisis |
| 3. ¿Sale una forma nueva, que dure? | **Sí:** 10 de 10 en `golpe`, 12 de 12 en `lenta`, 22 de 22 en `limite`; 0 de 24 en el control, y el testigo no cambia. Que los salvados la tengan es obligado: sin ella no se vive cinco años con el coste entero. Lo que informa es cuántos se salvan. (En `chico`, 2 de 24 controles pasan de no poder con el coste 1,5 a poder; con el 2,4, ninguno.) **De verdad nueva**, con una resistencia que antes no tenía, en 21 de 22 de `limite` (la otra ya tenía nivel 2) y en 2 de 12 de `lenta` |
| 4. ¿Se adapta mejor el tablero grande? | **Sí.** En `limite` se salvan 9 de 24 en `chico`, 22 de 24 en `mediano` (Fisher, p = 0,0002, la comparación fijada) y 6 de 6 en `grande`, que no queda por debajo, como se pedía, pero no añade prueba (frente a `mediano`, p = 1). El año en que la mitad tiene resistencia no se distingue: 30,4 ± 0,4, 30,1 ± 0,8 y 31,2 ± 0,03 |
| 5. ¿El cambio es anterior a la presión? | **Sí en `golpe`:** el antepasado de los del final tenía ya 3,08 ± 0,25 niveles de fotosíntesis más que la media, 2,42 ± 0,46 más que en el control |

Las otras series:

- **`chico`.** En `golpe` se salvan 9 de 12 y el factor de la población es ×1,68, pero no llega a dos errores típicos (0,52 ± 0,30): ahí no se puede decir que se deba a la
  presión. Sus nueve crisis pasan el criterio de la medida 2 (9 de 9; ×38 y ×15). `limite`, ×1,07; `lenta`, ×1,00.
- **`grande`**, 6 semillas: `limite`, ×1,04, igual que `mediano`.
- **`ataque`**, 6 semillas, solo de apoyo: en `golpe`, ×1,28; en `lenta`, ×1,02; en `limite`, ×1,16. Van en el mismo sentido, pero con menos de 8 semillas ninguna decide. Aquí el control también
  tiene crisis (2) y su población ya cambia sola.

Las comprobaciones que no decidían, en `mediano`:

- **Con ventanas de un año**, el factor de la población en `golpe` baja a ×1,12. **El valor depende también de dónde empiezan las ventanas:** moviéndolas de 10 en 10 días
  sale entre ×1,21 y ×1,77, y la rejilla de esta ficha da el más alto (posterior, del revisor; punto 4 de los análisis posteriores). El efecto existe; su tamaño está mal determinado.
- **En la línea de antepasados**, ×1,28 en `golpe`, pero solo supera al control en 3 de 10 semillas (0,25 ± 0,21), y ×1,01 en `limite`: el cambio de la línea suele ser anterior al hundimiento.
- **«Misma etapa»** (solo los organismos parecidos al antepasado): ×3,7 en `golpe`, ×1,4 en `lenta` y ×1,35 en `limite`, frente a ×1,02 en el control. Es mayor que con la población entera en
  las tres, también en `lenta`, donde la población no baja: las formas de paso fueron **variantes raras dentro de una especie numerosa**.
- **Muertos a medio camino** entre la forma vieja y la nueva: 12 % en `golpe`, 29 % en `lenta`, 24 % en `limite`. Cuando el cambio es gradual, las formas intermedias no escasean.

### Frente a las predicciones

| Predicción | Resultado |
|---|---|
| 1. Factor de la población: despreciable en `control` y `lenta`, importante en `golpe`, secundario en `limite`; en la línea de `golpe`, despreciable | **Acierta en `control` y `lenta` y falla en las demás.** El efecto es un escalón menor de lo que esperaba en `golpe` (secundario) y en `limite` (despreciable). La de la línea de `golpe` también falla: salió ×1,28, que con esos umbrales es secundario, aunque con mucha dispersión |
| 2. En las crisis, más del doble de ritmo por generación, sin dejar pocos muertos | **Se cumple en `golpe`**; en `limite` no hay crisis bastantes |
| 3. `limite` da una forma nueva de verdad en todas las que se salvan; `lenta` y `golpe`, solo más fotosíntesis | **Casi:** 21 de 22, y en 2 de 12 de `lenta` salió también resistencia, que no hacía falta |
| 4. Se adapta mejor la población grande | **Se cumple** entre 512 y 2 048 casillas; con 8 192 no se ve diferencia con 2 048 |
| 5. En `golpe`, el antepasado tenía de 2 a 4 niveles más que la media | **Se cumple:** 3,08 |

**La hipótesis no queda descartada con lo que se fijó antes, pero sale mucho más limitada.** Del primer efecto, hay menos población cuando la presión llega de golpe y casi igual cuando llega
poco a poco, pero las muertes al año son casi las mismas en las tres ramas (serie `mediano`: como mucho, un 5 % menos, en `limite`). Lo que hace escasos los fósiles es que el cambio dura poco, y eso **no va contra la hipótesis**: durar poco es lo mismo que ir deprisa, que es su segunda parte. Del
segundo efecto, en las crisis sí se cambia más deprisa; pero la explicación que daba, que en una población pequeña los cambios llegan antes, no se apoya en estos datos: entre tableros,
el pequeño se adapta peor. Ese contraste es de tableros llenos, no de poblaciones hundidas, así que no la desmiente del todo.

### Análisis posteriores

Hechos después de ver los datos (`herramientas/posterior-fosiles.mjs`). No cambian ningún veredicto.

1. **Con mortalidad y población juntas, en los tramos rápidos de `golpe` mueren al año tantos como en los quietos** (×1,02; logaritmo 0,02 ± 0,06; intervalo del 95 %, de 0,90 a 1,16). Hay menos organismos, pero mueren
   más deprisa. No son dos causas separadas: la población baja porque mueren más. En `limite`, ×1,06. O sea: fósiles por año, los mismos; fósiles por unidad de cambio, muchos menos, porque el cambio dura poco. La hipótesis solo
   habla de la población, y por eso el criterio la juzgaba sola.
2. **En `golpe` se salva quien ya tenía dentro la solución.** El día en que llega el tóxico, los que podían pagarlo eran, de media en las semillas que se salvan, el 8 % en `mediano` y el 13 % en `chico`. En las 5 semillas que
   se extinguen (de las dos series) no había ninguno. De las 19 que se salvan, 18 tenían al menos uno, a veces uno solo; la otra (`chico`, semilla 1) bajó a un organismo y se rehízo desde él.
3. **En `limite` la resistencia se extiende en cosa de un año, justo cuando la fotosíntesis deja de bastar** (año 31,5 según las cuentas). De media pasa del 18 % de los organismos en el año 30,5 al 99 % en el 32, y
   la curva media de los 22 salvados baja solo hasta el 83 %. Esa curva suaviza: junta hundimientos de fechas distintas y no incluye a los extinguidos. Mundo a mundo, 9 de 24 en `mediano` y 19 de 24 en `chico`
   bajan del 75 % o se extinguen, y dos de los salvados de `mediano` bajan al 34 % y al 40 %. En `chico`, esta subida lenta extingue más (15 de 24) que el golpe (3 de 12).
   En el año 30, con el tablero aún lleno, las 22 semillas de `mediano` que se salvan ya tenían resistentes (de 4 a 2 044 organismos), y las 2 que se extinguen, ninguno. En `chico` pasa lo mismo sin ser
   exacto: de las 9 que se salvan, 2 no tenían ninguno, y de las 15 que se extinguen, 4 sí.
4. **El ×1,77 de `golpe` es el valor más alto de los que dan las ventanas de 90 días.** Lo encontró el revisor de las conclusiones, y aquí se ha rehecho. La rejilla empieza justo el día del tóxico. Corriéndola de 10 en 10 días:

   | Días corridos | 0 | 10 | 20 | 30 | 40 | 50 | 60 | 70 | 80 |
   |---|---|---|---|---|---|---|---|---|---|
   | Factor de la población | 1,77 | 1,41 | 1,21 | 1,26 | 1,35 | 1,35 | 1,44 | 1,54 | 1,77 |

   Con otra anchura, desde el tóxico: 1,30 (30 días), 1,74 (60), 1,69 (180) y 1,31 (360). El ×1,12 de las comprobaciones, con ventanas de casi un año, es distinto porque son
   cuatro de las de 90 días seguidas, y esa rejilla no empieza el día del tóxico. En esta tabla y con estas anchuras, el factor es mayor que 1 en más de dos errores típicos en todos los casos menos con 30 días, y en una de las nueve posiciones queda por debajo de 1,25. El intervalo del 95 % del propio 1,77 va
   de 1,14 a 2,75. El veredicto fijado, «secundaria», se mantiene, porque la rejilla estaba escrita antes. En `limite` da igual dónde empiece (×1,04 siempre). Las muertes por año, en `golpe`, van de ×0,90 a ×1,13.

![El tóxico de golpe](imagenes/golpe.svg)

![El tóxico que exige resistencia](imagenes/limite.svg)

## Hallazgos

Sin revisar por Juan Luis.

- **21.1. En los tramos de cambio rápido solo hay bastante menos población si la presión llega de golpe, y ni así mueren menos al año:** 1,77 veces menos organismos (entre 1,21 y 1,77 según dónde empiecen las
  ventanas; 10 semillas salvadas de 12), y las mismas muertes por año (×1,02 ± 0,06; esto y el intervalo, vistos después de los datos). Si sube en 20 años, los mismos organismos; si sube hasta exigir una capacidad nueva, 1,04 veces menos (22 de 24).
  La transición deja pocos fósiles porque dura poco: en parte por definición, al elegir los tramos rápidos (×3 también sin tóxico), y en parte por el tóxico (×64 de golpe, ×5 hasta exigir
  resistencia). Que dure poco es lo mismo que decir que va deprisa, y eso también lo predice la hipótesis; aquí no se sabe si va deprisa por quedar pocos o por la presión.
- **21.2. Si la presión llega de golpe, el hundimiento no deja pocos muertos:** 0,84 veces los del mismo tiempo antes del tóxico (10 crisis; hacía falta menos de 0,5). Si sube hasta exigir resistencia, 0,61 veces, con 7
  crisis: no concluyente.
- **21.3. En los hundimientos de golpe se cambia mucho más deprisa, también por generación (10 de 10 crisis), pero eligiendo entre lo que ya había.** El antepasado de los supervivientes tenía ya 3,1 ± 0,3 niveles más
  de fotosíntesis que la media. Las cinco poblaciones que se extinguieron no tenían a nadie capaz de pagar el tóxico; de las 19 que se salvaron, 18 sí (visto después de los datos).
- **21.4. Si hace falta una capacidad nueva, la consigue mejor el tablero grande (lleno):** se salvan 9 de 24 mundos de 512 casillas y 22 de 24 de 2 048 (p = 0,0002). Con 8 192, 6 de 6, que no contradice la tendencia
  pero no la prueba. No se ha visto que el pequeño llegue antes. No dice nada de una población hundida, que es de lo que habla la hipótesis.
- **21.5. Con una presión que crece hasta exigir una capacidad nueva, 22 de 24 mundos de 2 048 casillas la consiguen y siguen vivos cinco años después; los otros 2 se extinguen.** (Que los salvados puedan vivir así es
  obligado: si no, no estarían. Uno tenía ya algo de resistencia antes.) Sin tóxico, no sale en ninguno de 24.

**Una explicación alternativa de los huecos, sin demostrar.** Las formas de paso escasean también cuando la especie es numerosa, porque fueron variantes raras cuando existieron. Lo sugiere la comprobación de la
«misma etapa», que no decidía nada; habría que medirla a propósito.

## Notas y límites

- **La rapidez de las crisis no prueba que la causa sea la poca población.** La crisis llega cuando la presión es mayor, y son las propias muertes las que cambian la media. Además, después de una crisis de
  `golpe` la fotosíntesis está ya cerca del máximo (14) y le queda poco por cambiar, así que el «resto de la rama» es un listón bajo; por eso se compara también con el control.
- **Los mundos que se extinguen no entran en el factor de la población** (2 de 12 en `golpe` y 2 de 24 en `limite`, en `mediano`): no hay transición que medir. Las cifras son de transiciones que salieron bien, y como los extinguidos son los hundimientos más fuertes, dejarlos fuera hace parecer el hundimiento menor de lo que es.
- El factor ×1,77 es la media de valores muy distintos: en 4 de 10 semillas es de 2 o más, y en 6, menos de 1,35. Y depende de dónde empiezan las ventanas (entre ×1,21 y ×1,77).
- El ×64 de la duración en `golpe` está inflado: después del hundimiento la fotosíntesis ya está cerca de 14 y los tramos quietos casi no cambian.
- «Poco a poco» son 20 años, con una especie que se reproduce deprisa. No se han probado subidas intermedias, y entre `golpe` y 20 años tiene que haber un paso de un caso al otro.
- La medida 4 compara tableros llenos de distinto tamaño, no poblaciones hundidas. En el pequeño, además, las filas de los polos, que tienen menos vecinas, pesan más.
- Las ramas de una misma semilla salen del mismo mundo ya formado y se comparan por parejas. Entre tableros o series, las semillas son muestras independientes.
- **Los fósiles de aquí son perfectos:** cualquier muerto se conserva con la misma probabilidad, en cualquier sitio y época. Los de verdad no.

## Lo que queda para después

- Subidas de 1, 2, 5 y 10 años con el mismo coste, para ver dónde deja de hundirse la población.
- Separar poca población y presión fuerte: hundir la población al azar, sin tóxico, y ver si cambia más deprisa. Y `limite` con más semillas, para tener las 8 crisis.
- El rescate con la variedad que ya hay frente al de mutaciones nuevas: empezar `golpe` con una población toda igual.
- Una especie que coloniza una zona con tóxico en vez de sufrirlo en todas partes, y la forma vieja compitiendo con la nueva.
- «El paleontólogo a ciegas»: sortear unos pocos fósiles, dárselos a un método que no sepa nada más y ver si ve un salto donde hubo un cambio gradual.

## Qué había ya

- Que las formas de paso escaseen por venir de poblaciones pequeñas que cambian deprisa es la **evolución cuántica** de Simpson (1944), y Eldredge y Gould (1972) llegan a los mismos huecos con especies que nacen en poblaciones
  pequeñas y aisladas. Lo propio de la hipótesis de Juan Luis es que **la misma presión** que obliga a cambiar sea la que hunde la población.
- Que una población se hunda y se rehaga adaptada es el **rescate evolutivo** (Gomulkiewicz y Holt, [1995](https://doi.org/10.1111/j.1558-5646.1995.tb05971.x)). Bell y Gonzalez
  ([2009](https://doi.org/10.1111/j.1461-0248.2009.01350.x)) vieron en levaduras que por debajo de cierto tamaño no hay rescate: 21.4 va en el mismo sentido.
- Con fósiles, Hunt ([2007](https://doi.org/10.1073/pnas.0704088104)) encontró un cambio en una sola dirección en solo el 5 % de más de 250 secuencias.
- Elena, Cooper y Lenski ([1996](https://doi.org/10.1126/science.272.5269.1802)) vieron saltos en bacterias sin que cambiara el ambiente: por eso aquí hace falta el control sin tóxico, que también tiene tramos rápidos.
- No hemos encontrado hecha la cuenta que separa la escasez en población, mortalidad y duración; no es prueba de que no exista. Las referencias son del cotejo de la jornada, y las de Simpson y de Gomulkiewicz y Holt se conocen por
  su ficha o por fuentes secundarias.

## Cómo repetirlo

```
export PATH=/opt/homebrew/bin:$PATH
bash experimentos/21-fosiles-de-transicion/lanza.sh 6
```

Las simulaciones completas quedan en `/tmp/eco-exp21` (no se guardan en git: se rehacen con esa orden); lo que se
mide, en `resultados/`: `resumen.txt`, `corridas.csv` (una fila por simulación) y `ventanas.csv`. Para volver a analizar sin simular:
`node herramientas/analizar-fosiles.mjs --entrada /tmp/eco-exp21 --salida experimentos/21-fosiles-de-transicion/resultados`. Con la misma entrada y salida,
`herramientas/posterior-fosiles.mjs` rehace los análisis posteriores, y `node herramientas/graficas-fosiles.mjs`, las gráficas. `ventanas.csv` se guarda comprimido.

Pruebas: `tests/toxico-repentino.test.js`.

## Decisiones tomadas

| Decisión | Quién | Por qué |
|---|---|---|
| La hipótesis y simularla con fósiles sorteados al morir | Juan Luis, 2006 y 2026-12-26 | Es el experimento |
| Medir a lo largo de la línea de antepasados, separar causas, tóxico en todo el tablero, controles sin tóxico, tableros de distinto tamaño | Claude (notas de IDEAS.md y sesión coordinadora), 2026-12-26, sin revisar por Juan Luis | Evitar el círculo vicioso de definir «especie» como grupo numeroso |
| Contar todas las muertes en vez de sortear los fósiles | Claude, 2026-12-26, sin revisar | Una simulación vale para cualquier probabilidad |
| Añadir la subida gradual (`aniosSubidaToxicos`) | Claude, 2026-12-26, sin revisar | En los pilotos, de golpe no da tiempo a que evolucione nada |
| Sin ataque en la base | Claude, 2026-12-26, sin revisar | Que la única presión nueva sea el tóxico. Hay una serie con ataque |
| Costes 1,5 y 2,4, año 15, subida de 20 años, 40 años en total | Claude, 2026-12-26, sin revisar | Los pilotos y el presupuesto de cálculo |
| Ventana de 90 días, mitad del cambio, umbrales de las medidas | Claude, 2026-12-26, sin revisar | Hay que fijarlos antes de mirar |
| Corregir las medidas tras la revisión y añadir 12 semillas a `limite` | Claude, 2026-12-26, a propuesta de otro agente, sin revisar | Ver «Qué cambió tras la revisión» |
| Los análisis posteriores, con su propia herramienta | Claude, 2026-12-27, sin revisar | Entender por qué la población importa menos de lo previsto |
