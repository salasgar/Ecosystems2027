# Experimento 21: la escasez de fósiles de formas transicionales

**Característica:** 8, el ritmo de la evolución ([FILOSOFIA.md](../../FILOSOFIA.md)): «en el registro fósil escasean las
formas de transición entre unas especies y otras. ¿Podemos reproducirlo?».

**Estado (2026-12-26): diseño, medidas y predicciones fijados antes de la tanda principal; sin resultados todavía.**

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

| Serie | Tablero | Semillas | Qué cambia |
|---|---|---|---|
| `mediano` | 64 × 32 (2 048 casillas) | 1 a 12 | es la principal |
| `chico` | 32 × 16 (512) | 1 a 12 | un cuarto de la población |
| `ataque` | 64 × 32 | 1 a 6 | con ataque y defensa, como en el experimento 8 |
| `grande` | 128 × 64 (8 192) | 1 a 6 | cuatro veces la población |

Todo con `bash experimentos/21-fosiles-de-transicion/lanza.sh 6`. Presupuesto: 150 minutos con 6 hilos. Si no da para
todo, se queda sin acabar la serie `grande`, que va la última, y se dirá.

## Medidas, fijadas antes de la tanda

El periodo de estudio va del año 10 al 39 (el último se quita: las mutaciones recién salidas aún no han pasado por la
selección), en ventanas de 90 días.

**La línea.** Se guarda la genealogía completa y se sigue hacia atrás a los que viven al final. Donde hay varios antepasados,
cada uno pesa por la parte de los vivos del final que desciende de él. **Cambio** de una ventana: suma, en las cuatro capacidades
útiles, de los niveles que cambian de una muestra a la siguiente a lo largo de esa línea. Aquí no aparece la palabra
«especie», y así no se da por hecho lo que se quiere medir (que una transición es escasa porque se define como lo que hay entre dos grupos numerosos).

**Medida 1: fósiles por unidad de cambio.** *Tramos rápidos*: las ventanas de más cambio, hasta juntar la mitad del cambio
total. *Quietos*: las demás. La **escasez** es cuántas veces menos muertes por unidad de cambio hay en los rápidos. Como

> muertes por unidad de cambio = población × (muertes por organismo y año) × (años por unidad de cambio),

el logaritmo de la escasez es, exactamente, la suma de tres partes: **población**, **mortalidad** y **duración**. Que haya
escasez por la duración no dice nada a favor de la hipótesis: sale sola de llamar rápidos a los tramos rápidos, y se verá
también en el control. **Lo propio de la hipótesis es la parte de la población.**

- *La presión hace que se cambie cuando hay poca gente*, si la parte de la población es mayor que en el control de la misma
  semilla en al menos el 75 % de las semillas que sobreviven.
- *Cuánto pesa*: causa **importante** si es al menos un tercio del logaritmo de la escasez; **secundaria**, entre el 10 % y un
  tercio; **despreciable**, menos del 10 %.
- Se repite con ventanas de casi un año, con letras de los genes en vez de niveles, y contando solo a los de la **misma
  etapa** que el antepasado (a 1 nivel o menos en todas las capacidades). Si alguna cambia la conclusión, se dice. La última responde a
  otra pregunta: si los fósiles de la etapa por la que pasa la línea son pocos aunque la especie entera sea numerosa.

**Medida 2: la crisis.** Desde que la población baja del 75 % de la que había el año anterior al tóxico hasta que vuelve al
90 %. Se suman las crisis de todas las semillas y se compara lo que cambia la línea en ellas con lo que cambia en el mismo
tiempo al ritmo medio de su control. *Se cambia más deprisa con poca población* si es al menos el doble. También se comparan las
muertes de la crisis con las del mismo tiempo antes del tóxico: *la crisis deja pocos fósiles* si son menos de la mitad.

**Medida 3: ¿sale una forma nueva?** (Las condiciones 1 y 2 de las notas de IDEAS.md.) Se agrupa como en las «formas de vida»
de la rama `experimento-8-biodiversidad`: el perfil que más organismos tiene a 4 niveles o menos en todas las capacidades. Se
toma el del año anterior al tóxico y el del último año.

1. *Es otra forma* si se apartan más de 4 niveles en alguna capacidad útil, y *dura* si en cada uno de los cinco últimos
   años la mitad de la población o más es de la forma final.
2. *No es deriva* si el cambio de la línea en las capacidades que pide el tóxico es mayor que el de la capacidad sin efecto y mayor
   que el del control. En el control la resistencia tampoco sirve para nada: es un segundo testigo.

Además, qué parte de los muertos del periodo está a medio camino (entre el 25 % y el 75 % de la recta que une las dos formas).

**Medida 4: ¿evoluciona más deprisa la población pequeña?** Entre los tres tableros se comparan: niveles por año que cambia la
línea; cuánto sube la fotosíntesis media en `lenta` a los 5, 10 y 20 años, y cuántas semillas de `limite` se salvan y con qué
resistencia. *Más deprisa la pequeña* (o *la grande*) si la velocidad de la línea en `lenta` va en ese orden en los tres
tableros y el chico y el grande se diferencian en más de dos errores típicos de la diferencia. Las semillas extinguidas no
tienen línea: se cuentan aparte, porque mirar solo a las que se salvan favorece a los tableros en que se extinguen más.

**Medida 5: ¿el cambio es anterior a la presión?** Niveles de fotosíntesis que tiene el antepasado de los del final, el día en que
aparece el tóxico, por encima de la media de la población. *En `golpe` la presión solo elige entre lo que ya había* si son 2 o
más de media.

### Predicciones (de Claude, después de los pilotos y antes de la tanda)

1. En las cuatro ramas hay escasez, casi toda por la duración. La parte de la población es **despreciable en `control` y `lenta`** y **secundaria
   en `limite`**. En `golpe`, despreciable también: la población se hunde, pero la línea ya había cambiado antes.
2. En las crisis de `limite` se cambia a más del doble del ritmo del control; en las de `golpe`, no. Las crisis no dejan pocos
   muertos: la caída misma es una mortandad.
3. `limite` da una forma nueva y que dura en todas las semillas que se salven; `lenta` y `golpe`, solo en parte.
4. Evoluciona más deprisa **la grande**: faltan mutaciones ventajosas, y las hay en proporción a los nacimientos. En
   `limite` se salvan más semillas cuanto mayor es el tablero.
5. En `golpe`, el antepasado tenía ya de 2 a 4 niveles más de fotosíntesis que la media.

O sea, que **la hipótesis se cumpliría a medias**: solo donde la adaptación pide algo que casi nadie tiene, y aun ahí con la
población como causa menor que la brevedad. Sería **falsa en este modelo** si en `limite` la parte de la población no supera a la
del control en el 75 % de las semillas; y su segundo efecto, si no se cambia más deprisa ni en las crisis ni en el tablero pequeño.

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
| Ventana de 90 días, mitad del cambio, radio de 4 niveles, umbrales de las medidas | Claude, 2026-12-26, sin revisar | Hay que fijarlos antes de mirar. El radio es el que ya se usaba |
