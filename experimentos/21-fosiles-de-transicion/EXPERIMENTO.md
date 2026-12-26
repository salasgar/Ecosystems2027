# Experimento 21: la escasez de fósiles de formas transicionales

**Característica:** 8, el ritmo de la evolución ([FILOSOFIA.md](../../FILOSOFIA.md)): «en el registro fósil escasean las
formas de transición entre unas especies y otras. ¿Podemos reproducirlo?».

**Estado (2026-12-26): diseño, medidas y predicciones fijados antes de la tanda principal, y corregidos tras una revisión
independiente, también antes de tener datos de ella; sin resultados todavía.**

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

## Cómo repetirlo

```
export PATH=/opt/homebrew/bin:$PATH
bash experimentos/21-fosiles-de-transicion/lanza.sh 6
```

Las simulaciones completas quedan en `/tmp/eco-exp21` (no se guardan en git: se rehacen con esa orden); lo que se
mide, en `resultados/`: `resumen.txt`, `corridas.csv` (una fila por simulación) y `ventanas.csv`. Para volver a analizar sin simular:
`node herramientas/analizar-fosiles.mjs --entrada /tmp/eco-exp21 --salida experimentos/21-fosiles-de-transicion/resultados`.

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
