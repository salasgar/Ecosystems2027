# Experimento 19: la longitud del cromosoma

**Característica:** 8, el ritmo de la evolución ([FILOSOFIA.md](../../FILOSOFIA.md)): qué tamaño de
cromosoma sale de la mutación y del coste. Es una variante del
[experimento 8](../08-cromosoma-circular/EXPERIMENTO.md), propuesta por Juan Luis el 2026-12-26.

**Estado (2026-12-31): hecho con las dos reglas de mutación.** Con la regla antigua (al nacer y por letra), trece series de 40 años y cuatro de 120. Con la nueva (por individuo y ciclo),
las mismas, analizadas el 31 y sin revisar por Juan Luis ([resultados con la regla nueva](#resultados-con-la-regla-nueva)). Con ninguna de las dos aparece una longitud óptima única.

**Comprobado el 28-12-2026 con 12 semillas nuevas** ([informe](../comprobaciones-16-19/RESULTADOS.md)): la
base de las semillas 1 a 6 salió más larga de lo normal (62 letras; 51 con las nuevas), y lo que se
comparaba con ella se afloja. Los hallazgos ya lo recogen; las tablas de «Resultados» siguen siendo las de las seis semillas.

**La pregunta.** Se añade una mutación que inserta o borra una letra del cromosoma, y un gasto de energía
por cada letra. ¿Cuál es la longitud óptima del cromosoma en cada ecosistema?

## En qué cambia el modelo

Todo lo del experimento 8, segunda parte, sigue igual. Lo nuevo:

- **`mutacionLongitudCiclo`** (0: apagada; 0,0002 en `parametros.json`). En cada ciclo, cada organismo vivo
  tiene esa probabilidad de ganar o perder una letra, tenga las que tenga: la mitad de las veces se inserta
  una al azar, con las frecuencias de siempre, y la otra mitad se borra una de las suyas. Le cambia a él, en
  vida, y lo heredan sus crías. Es la regla de Juan Luis (2026-12-26).
- **`mutacionLongitud`** (0: apagada; 0,005 en `parametros-por-letra.json`). La regla antigua, con la que
  se hicieron las primeras corridas: en cada nacimiento, después de las mutaciones de letra, cada
  letra tiene esa probabilidad de provocar un cambio. Con ella, un cromosoma largo cambia más que uno corto;
  con la nueva, los dos cambian igual.
- Insertar y borrar son igual de probables: **la mutación sola no alarga ni acorta de media**. Si la
  longitud media se mueve siempre hacia el mismo lado, es selección.
- Una letra insertada o borrada dentro de un gen corre a las de detrás y suele estropearlo.
- **`costeLetra`** (0: gratis). Cada letra cuesta esa energía por ciclo, haga algo o no.
- **`longitudMaxima`** (1000): sitio reservado en memoria. El mínimo son 4 letras, las de un código.
- `longitudCromosoma` pasa a ser la longitud de los organismos al azar del arranque.

Con las dos mutaciones y el gasto a 0, los experimentos anteriores dan lo mismo, número a número.

**Hay resultados de las dos reglas,** cada uno en su apartado. El valor 0,0002
está elegido para que haya más o menos los mismos cambios que en la base: 34 nacimientos por organismo y año
(35 600 ciclos), con 40 letras a 0,005 cada una, dan 0,00019 cambios por organismo y ciclo.

## Pilotos

Semilla 101, de 6 a 12 años; no cuentan como resultado. Sirvieron para elegir la base:

- Con luz 4 y gastos de 0,001 a 0,003 por letra, 150 letras se quedan en unas 150 con más de 90 inútiles.
  Con el tablero lleno, casi todos tienen la reserva llena: la energía que ahorra un cromosoma corto se
  desperdicia, y cría quien tiene al lado un hueco. Subir la mortalidad cambia poco.
- Con luz 6 y 0,02 por letra, 40 letras bajan a unas 35, casi todas útiles.

Por eso la base usa gastos de ese orden, que hacen que las letras pesen en el balance.

## Corridas

Base (`parametros-por-letra.json`): tablero de 64 × 32, cinco capacidades (fotosíntesis, ataque, defensa,
movilidad y reproducción), luz 6, mortalidad 10⁻⁴, 40 letras al empezar, las dos mutaciones a
0,005 y gasto de 0,01 por letra. Seis semillas (1 a 6) y 40 años, unas 1 300 generaciones (la
semilla 3, bastantes más, y por eso la media es 1 611). Todas con
`bash herramientas/series-longitud.sh`.

| Serie | Qué cambia respecto a la base |
|---|---|
| `base` | nada |
| `solo-luz` | solo la fotosíntesis: sin ataque, defensa, movilidad ni reproducción |
| `toxicos` | dos tóxicos por mitades cruzadas del tablero (`toxicos=2`) |
| `nutrientes` | dos nutrientes por mitades cruzadas (`nutrientes=2`) |
| `mas-luz` | luz 12 |
| `poco-recambio` | mortalidad 3,5 · 10⁻⁵ |
| `gratis`, `coste-0.005`, `coste-0.02` | gasto por letra 0, 0,005 y 0,02 |
| `desde-20`, `desde-80` | 20 y 80 letras al empezar |
| `solo-luz-coste-0.02` | solo la fotosíntesis, con gasto 0,02 |
| `solo-luz-gratis` | solo la fotosíntesis, con gasto 0. **Añadida después de ver las otras doce**: faltaba para saber si lo que acorta a `solo-luz` es el gasto |

## Medidas, fijadas antes de las corridas

Muestra cada 20 días; el resumen de cada semilla es la media de los años 20 a 40, y el de cada serie, la
media de las semillas ± error típico.

- **Letras:** longitud media de los cromosomas de la población.
- **Útiles:** letras que ocupan las copias que cuentan (17 cada una) de las capacidades que tiene el
  organismo, sin la que no hace nada. Las compartidas se cuentan una vez.
- **De más:** las demás.
- **Deriva:** letras en el último cuarto menos letras en el tercero.

**Qué se llamará longitud óptima.** Aquella a la que se llega se parta de donde se parta: `desde-20`,
`base` y `desde-80` tienen que coincidir en el último cuarto, con diferencias menores que el doble de su
error típico combinado y que el 15 %. Si no coinciden, no se ha encontrado un óptimo: o no existe uno solo, o
no ha dado tiempo, y se dará el intervalo.

**Predicciones de Claude, antes de las corridas:** (1) gratis, la longitud vaga sin rumbo y cada semilla
acaba en un sitio; (2) cuanto más cuesta la letra, más corto y con menos letras de más; (3) solo luz < cinco
capacidades < tóxicos o nutrientes; (4) con más luz, más largo; (5) con menos recambio, más largo; (6) ni con
solo luz se queda en 17: siempre sobra algo.

Predicción para `solo-luz-gratis`, escrita antes de verla: si el empuje de la mutación que se explica en
«Por qué crece» existe, la longitud sube unas 2 o 3 letras en vez de bajar.

## Predicciones para la regla nueva (escritas el 2026-12-26, antes de las corridas, por Claude; sin revisar por Juan Luis)

Valen para las 13 series de 40 años y las 4 de 120 que se harán con `parametros.json` (`mutacionLongitudCiclo` =
0,0002). Las medidas y el criterio de longitud óptima son los de arriba, sin cambios.

**En qué se diferencian las reglas.** Con la antigua, la longitud solo cambia al nacer, y cada letra tiene su propia
probabilidad (0,005): el doble de letras, el doble de cambios. Con la nueva, cada organismo vivo tiene en cada ciclo
una probabilidad de 0,0002 de ganar o perder una letra, tenga las que tenga; le cambia a él en ese momento y lo
heredan las crías que tenga después. Las mutaciones de letra (0,005 al nacer) son las mismas con las dos.

### La cuenta

Una generación son 35 600 ciclos entre los nacimientos por organismo y año: unos 1 040 ciclos en la base (34,2
nacimientos). Cambios de longitud por organismo y generación:

| Caso | Regla antigua (0,005 × letras) | Regla nueva (0,0002 × ciclos) |
|---|---|---|
| Base, 40 letras | 0,20 | 0,21 |
| Base, 20 letras | 0,10 | 0,21 |
| Base, 80 letras | 0,40 | 0,21 |
| Solo fotosíntesis, 33 letras (1 210 ciclos) | 0,17 | 0,24 |
| Poca mortalidad, 42 letras (2 980 ciclos) | 0,21 | 0,60 |

Lo que más importa no es el total, sino **cuántos cambios caen dentro de un gen**. En la base, por generación:

- **Antigua:** 17 × 0,005 = 0,085 por gen, con cualquier longitud. Las letras de más ni protegen ni estorban.
- **Nueva:** 0,21 × 17 / letras. Con un gen son 0,18 con 20 letras, 0,09 con 40 y 0,04 con 80. **Las letras de más
  protegen a los genes,** porque se llevan parte de los golpes.

Un cambio dentro de un gen suele ser grave: en un gen perfecto (nivel 14), algo más de la mitad de los sitios lo dejan
por debajo del nivel 7,6 que hace falta en la base. Así que la regla nueva añade una ventaja por ser largo que antes no
existía. Es fuerte con pocas letras y se va perdiendo con muchas (baja con el cuadrado de la longitud). El gasto empuja
al revés, y lo mismo con cualquier longitud. Debería haber, por tanto, una longitud en la que se compensen.

Las cifras de abajo salen de una cuenta aproximada, no de una simulación: ventaja de protegerse, menos gasto, más el
empuje de «Por qué crece», por lo variada que es la longitud en la población. El peso del gasto está ajustado con las series
antiguas de solo fotosíntesis, así que acertarlas (30, 21 y 43 letras; salieron 32, 23 y 43) no la confirma. Con cinco
capacidades se queda corta (45 en la base; salieron 65). Los valores centrales y los intervalos los he redondeado yo a
ojo; espero que acierten unos cuatro de cada cinco.

### Las 13 series de 40 años

Letras en los años 30 a 40. Todas empiezan con 40 letras, menos `desde-20` y `desde-80`.

| Serie | Antigua | Nueva (intervalo) | Por qué |
|---|---|---|---|
| `base` | 64,6 | 75 (65-90) | Más larga: tres genes que proteger. Pasadas las 40 letras hay menos cambios que antes, y eso la frena |
| `desde-80` | 72,2 | 88 (78-100) | Más larga: antes bajaba de 80 a 72; ahora no debería bajar |
| `desde-20` | 37,8 | 52 (42-65) | Más larga: con 20 letras hay el doble de cambios que antes, y es donde más protege cada letra |
| `solo-luz` | 32,4 | 55 (45-70) | **Se invierte:** sube desde 40 en vez de bajar. A esa longitud, proteger el gen vale más que lo que cuesta la letra |
| `toxicos` | 44,2 | 55 (46-68) | Más larga, pero menos que la base: la energía sigue justa |
| `nutrientes` | 53,5 | 65 (54-78) | Más larga, como la base. No sé por qué salía más corta, así que supongo que la diferencia sigue |
| `mas-luz` | 65,1 | 75 (62-90) | Como la base: el gasto pesa menos, pero con tanta luz un gen dañado también importa menos |
| `poco-recambio` | 43,1 | 75 (58-95) | **La que más cambia:** casi el triple de cambios por generación. Deja de ir retrasada respecto a la base |
| `coste-0.02` | 46,3 | 58 (48-70) | Más larga, y más corta que la base |
| `coste-0.005` | 56,0 | 70 (58-85) | Más larga. No me atrevo a decir si por encima o por debajo de la base |
| `gratis` | 59,7 | 78 (62-100) | Más larga: nada la frena. Seguirá subiendo a los 40 años y con mucha diferencia entre semillas |
| `solo-luz-coste-0.02` | 23,1 | 46 (36-58) | **Deja de acortarse:** se queda cerca de las 40 de partida o algo por encima. Es la predicción más arriesgada |
| `solo-luz-gratis` | 43,0 | 68 (55-85) | Mucho más larga. Si solo contara el empuje de «Por qué crece», subiría 3 o 4 letras, como antes |

Las letras que se ganen serán casi todas **de más**: las útiles seguirán en 17 con solo fotosíntesis y entre 45 y 52 en la
base, con los mismos tres genes. No espero ninguna extinción; si la hay, en `toxicos`.

### Las 4 series de 120 años

Letras en los años 90 a 120.

| Serie | Antigua | Nueva (intervalo) | Por qué |
|---|---|---|---|
| `base` | 71,3 | 90 (75-110) | Sigue subiendo después de los 40 años, cada vez más despacio |
| `desde-20` | 57,1 | 78 (60-95) | Sube más deprisa que antes, pero sale con retraso |
| `desde-80` | 83,5 | 100 (85-120) | Cerca de donde protegerse y gastar se compensan; casi quieta |
| `solo-luz` | 19,5 | 65 (50-85) | **Se invierte:** antes bajaba sin parar; ahora sube y se frena |

### Los hallazgos, uno a uno

- **19.1 (no hay una longitud óptima única): se mantiene con el criterio, pero más débil.** Espero que `base` y
  `desde-80` coincidan a los 120 años y que `desde-20` siga por debajo, más cerca que antes en proporción. Ahora sí hay algo que
  empuja hacia una misma longitud, así que las tres deberían acercarse con el tiempo. *Me equivoco* si las tres cumplen el
  criterio a los 120 años (habría óptimo), o si la distancia entre `desde-20` y `desde-80` no es menor en los años 90-120
  que en los 30-40. Ojo: según la auditoría, con seis semillas el criterio falla un 18 % de las veces aunque las tres
  medias sean iguales, y con la regla antigua el par 40-80 lo incumplía por muy poco.
- **19.2 (con un solo gen, más gasto, más corto): se mantiene el orden, cambia el resto.** Espero 68, 55 y 46 letras
  con gastos de 0, 0,01 y 0,02: más corto cuanto más cuesta, pero ninguna claramente por debajo de las 40 de
  partida. *Me equivoco* si el orden no sale o si `solo-luz` baja de 40.
- **19.3 (con cinco capacidades se alarga aunque cueste): se mantiene y se refuerza.** Desde 40 letras crecerá con los
  cuatro gastos, y el nivel de fotosíntesis volverá a subir con el gasto. *Me equivoco* si alguna de las cuatro series
  acaba por debajo de 45 letras o si el nivel no sube de `gratis` a `coste-0.02`. No predigo el orden entre 0, 0,005 y 0,01:
  con seis semillas no se distinguía antes y no creo que se distinga ahora.
- **19.4 (el cromosoma puede acabar más corto que el gen): deja de pasar.** Con 17 letras, todos los cambios caen en el
  gen, que es lo peor con la regla nueva. Ninguna semilla de `solo-luz` bajará de 30 en los años 90-120. *Me equivoco* si
  alguna baja de 30 (y si es de 17, el hallazgo se mantiene); si la media baja de 40, falla la idea entera.
- **19.5 (con tóxicos, más corto): se mantiene,** con unas 20 letras menos que la base (antes, unas 20 en los años
  30-40). *Me equivoco* si el intervalo del 95 % de la diferencia en los años 30-40 incluye el 0. Aunque acierte, no dirá por qué: la causa
  sigue sin comprobar, y estas 13 series no llevan el control que falta (un gasto parecido que no sea un tóxico).

**La prueba más limpia son las tres series de solo fotosíntesis,** porque no se mezclan con el sitio que piden los genes
nuevos. Si `solo-luz` acaba en 40 letras o menos y `solo-luz-gratis` por debajo de 50, las letras de más no protegen
como digo, y los aciertos en las demás series no valdrían como apoyo de esta explicación.

**Dónde no tengo base.** No sé cuánto variará la longitud dentro de la población con la regla nueva, y de eso depende la
velocidad: si varía la mitad, irá hacia el mismo sitio más despacio. Tampoco sé cómo afecta que el cambio sea en vida, y
no al nacer; he supuesto que da igual.

## Resultados con la regla nueva

Tandas del 29 y el 30-12-2026, analizadas el 31 con las medidas, el criterio y las predicciones de arriba, sin cambiarlos. Las 78 simulaciones de 40 años y las 24 de 120 siguen vivas al acabar. Tablas
completas: `node herramientas/comparar-longitud.mjs` con `resultados-por-ciclo` y `resultados-por-ciclo-120`.

**En una frase:** los cromosomas quedan más largos que con la regla antigua, sobre todo cuando solo sirve un gen, y se cumple lo que decía la cuenta: con esta regla, las letras de más protegen a los genes.

Letras en los años 30 a 40, media de seis semillas ± error típico:

| Serie | Antigua | Nueva | Intervalo predicho | |
|---|---|---|---|---|
| `base` | 64,6 ± 2,7 | 62,6 ± 2,5 | 65-90 | ✗ |
| `desde-80` | 72,2 ± 4,5 | 87,2 ± 2,4 | 78-100 | ✓ |
| `desde-20` | 37,8 ± 1,7 | 47,4 ± 2,8 | 42-65 | ✓ |
| `solo-luz` | 32,4 ± 1,4 | 57,0 ± 1,7 | 45-70 | ✓ |
| `toxicos` | 44,2 ± 2,5 | 54,8 ± 2,7 | 46-68 | ✓ |
| `nutrientes` | 53,5 ± 2,2 | 61,8 ± 1,6 | 54-78 | ✓ |
| `mas-luz` | 65,1 ± 4,2 | 60,9 ± 2,6 | 62-90 | ✗ |
| `poco-recambio` | 43,1 ± 1,8 | 61,1 ± 0,9 | 58-95 | ✓ |
| `coste-0.02` | 46,3 ± 2,2 | 57,5 ± 0,8 | 48-70 | ✓ |
| `coste-0.005` | 56,0 ± 1,1 | 64,6 ± 2,8 | 58-85 | ✓ |
| `gratis` | 59,7 ± 5,7 | 70,9 ± 3,9 | 62-100 | ✓ |
| `solo-luz-coste-0.02` | 23,1 ± 0,8 | 43,5 ± 1,0 | 36-58 | ✓ |
| `solo-luz-gratis` | 43,0 ± 1,3 | 70,8 ± 2,0 | 55-85 | ✓ |

Y en los años 90 a 120:

| Serie | Antigua | Nueva | Intervalo predicho | |
|---|---|---|---|---|
| `base` | 71,3 ± 3,6 | 76,7 ± 7,0 | 75-110 | ✓ |
| `desde-20` | 57,1 ± 3,7 | 85,6 ± 5,8 | 60-95 | ✓ |
| `desde-80` | 83,5 ± 3,5 | 108,7 ± 3,9 | 85-120 | ✓ |
| `solo-luz` | 19,5 ± 1,1 | 71,7 ± 2,4 | 50-85 | ✓ |

![Longitud según la de partida, 120 años, regla nueva](imagenes-por-ciclo-120/partidas.svg)

Aciertan 15 intervalos de 17, y se esperaban cuatro de cada cinco. Pero con cinco capacidades las diez series de 40 años quedan por debajo del valor central que se predijo, entre 0,2 y 14 letras: ahí la cuenta se pasa de largo. Que
la que más cambiaría sería `poco-recambio` también falla: son las tres de solo fotosíntesis, con 20 a 28 letras más.

**Que la base no se alargue engaña un poco.** Las seis semillas antiguas de la base salieron más largas de lo normal, como se vio el 28-12 con doce nuevas (51 letras en los años 20 a 40, y no 62; informe `comprobaciones-16-19`,
en `main`). Con la regla nueva son 60 en esos mismos años.

### La prueba más limpia: solo fotosíntesis

Con la regla antigua, un cromosoma de 40 letras con un solo gen útil se acortaba, y más cuanto más costaba la letra. Con la nueva crece aunque cueste: 71, 57 y 43,5 letras con gastos de 0, 0,01 y 0,02. Las útiles siguen siendo 17, así que todo lo que se
gana son letras que no hacen nada. La ficha decía que, si `solo-luz` acababa en 40 o menos y `solo-luz-gratis` por debajo de 50, la explicación de que las letras de más protegen no valía. Salen 57 y 71: **la explicación
aguanta**. No es una demostración, porque no se ha simulado un control en que las letras de más no protejan.

### Los hallazgos, uno a uno

- **19.1 (no hay una longitud óptima única): se mantiene.** En los años 90 a 120, desde 20, 40 y 80 letras hay 86, 77 y 109. Coinciden las dos primeras; la de 80, con ninguna. **Y nada está quieto:** en los últimos diez años van por 88, 80 y 110, subiendo. La distancia entre
  la de 20 y la de 80 baja de 40 letras a 23, como se predijo. Lo que falla es qué pareja coincide (se esperaba la de 40 y la de 80) y que la de 80 estaría casi quieta.
- **19.2 (con un solo gen, más gasto, más corto): se mantiene el orden,** pero ninguna baja de las 40 de partida. Como se predijo.
- **19.3 (con cinco capacidades se alarga aunque cueste): se mantiene.** 71, 65, 63 y 57,5 letras con gastos de 0, 0,005, 0,01 y 0,02, y el nivel de fotosíntesis sube de 8,4 a 12,7. Como se predijo.
- **19.4 (el cromosoma puede acabar más corto que el gen): deja de pasar.** La semilla más corta de `solo-luz` se queda en 63 letras a los 120 años; con la regla antigua la media era de 19,5. Como se predijo.
- **19.5 (con tóxicos, más corto): sin confirmar.** 7,8 letras menos que la base, y el intervalo del 95 % incluye el cero [−0,5, 16,1]. Se había predicho que no lo incluiría. Coincide con lo que ya se vio con la regla antigua y doce semillas nuevas.

### Fuera de criterio

**La semilla 3 de la base va por otro camino.** Hacia el año 35 se dispara la depredación y la población baja de 2 000 a unos 1 000 organismos hasta el final, con un ataque medio de 5,6 niveles, frente a unos 2 en las demás (años 60 a 120). El cromosoma llega a 75 letras y vuelve a 45. Por eso
la base de 120 años tiene tanto error. Sin esa semilla serían 83 letras (contado después), más cerca de la de 20.

### Qué no se ha repetido con la regla nueva

Los hallazgos 19.6 a 19.8 (longitud según el gasto, en `main`) son de la regla antigua, en otro mundo. El 19.6 decía que con letras caras sí hay una longitud óptima: **con la regla nueva es lo primero que habría que mirar.**

## Resultados

**Todo lo que sigue, hasta el final de «Hallazgos», es de la regla antigua.**

Las 78 simulaciones se encienden y ninguna se extingue. «Letras», «útiles» y «de más» son de los años 20 a
40; «años 30-40», del último cuarto. Tabla completa: `resultados/comparacion.txt`; cada serie, en
`resultados/NOMBRE.txt` y `.csv`.

| Ecosistema | Letras | Útiles | De más | Años 30-40 | Nivel de fotosíntesis |
|---|---|---|---|---|---|
| Solo fotosíntesis | 33,4 ± 1,4 | 17,0 | 16,5 ± 1,4 | 32,4 ± 1,4 | 10,4 |
| Cinco capacidades (base) | 61,6 ± 2,5 | 47,2 ± 1,6 | 14,3 ± 1,4 | 64,6 ± 2,7 | 10,9 |
| Con dos tóxicos | 44,1 ± 2,7 | 38,6 ± 2,1 | 5,5 ± 1,4 | 44,2 ± 2,5 | 12,9 |
| Con dos nutrientes | 51,2 ± 1,6 | 44,3 ± 0,6 | 6,9 ± 1,3 | 53,5 ± 2,2 | 10,3 |
| Doble de luz | 62,8 ± 3,8 | 46,3 ± 1,8 | 16,5 ± 2,8 | 65,1 ± 4,2 | 6,6 |
| Poca mortalidad | 42,4 ± 1,8 | 38,7 ± 0,9 | 3,7 ± 1,1 | 43,1 ± 1,8 | 9,2 |
| Letras gratis | 57,4 ± 4,9 | 45,4 ± 1,7 | 12,0 ± 3,7 | 59,7 ± 5,7 | 8,4 |
| Gasto 0,005 | 53,5 ± 1,2 | 44,7 ± 1,1 | 8,8 ± 1,2 | 56,0 ± 1,1 | 9,3 |
| Gasto 0,02 | 45,9 ± 2,7 | 40,4 ± 1,3 | 5,5 ± 1,5 | 46,3 ± 2,2 | 12,2 |
| Solo fotosíntesis, gasto 0,02 | 24,7 ± 1,0 | 16,9 | 7,8 ± 1,0 | 23,1 ± 0,8 | 11,0 |
| Solo fotosíntesis, letras gratis | 42,9 ± 1,1 | 17,0 | 25,9 ± 1,1 | 43,0 ± 1,3 | 8,8 |
| Empezando en 20 letras | 35,6 ± 2,1 | 34,1 ± 2,0 | 1,5 ± 0,3 | 37,8 ± 1,7 | 9,9 |
| Empezando en 80 letras | 72,2 ± 4,3 | 49,5 ± 0,8 | 22,7 ± 4,1 | 72,2 ± 4,5 | 11,3 |

![Letras útiles y de más en cada ecosistema](imagenes/ecosistemas.svg)

### ¿Hay una longitud óptima?

**Con el criterio fijado, no se ha encontrado.** En los años 30 a 40, desde 20 letras se está en 37,8 ± 1,7;
desde 40, en 64,6 ± 2,7, y desde 80, en 72,2 ± 4,5. Las dos últimas coinciden; la primera, no. Pero la de
20 y la de 40 seguían subiendo (4,4 y 6,1 letras del tercer cuarto al último), así que **no está claro si
no hay un óptimo o si 40 años no bastan**. Lo que se puede decir es que, con cinco capacidades, la longitud
crece desde 20 y desde 40, y desde 80 baja a unas 72 y ahí se queda (deriva del último cuarto, −0,1 ± 2,2).

![Longitud según la de partida](imagenes/partidas.svg)

### Con un solo gen que sirva, el gasto acorta el cromosoma

Cuando la única capacidad que hay es la fotosíntesis, basta un gen de 17 letras y todo lo demás sobra. La
longitud depende entonces del gasto (años 30-40, partiendo de 40 letras):

| Gasto por letra | Letras | Nivel de fotosíntesis |
|---|---|---|
| 0 | 43,0 ± 1,3 | 8,8 |
| 0,01 | 32,4 ± 1,4 | 10,4 |
| 0,02 | 23,1 ± 0,8 | 11,0 |

Con gasto, las doce simulaciones acaban por debajo de 40 letras, y de media seguían bajando; sin gasto, cinco
de seis acaban por encima.

### Con cinco capacidades, los genes que sirven pesan más que el gasto

Los organismos se quedan con tres capacidades: fotosíntesis (99,8 %), reproducción (97 %) y
defensa (94 %). El ataque lo tiene el 28 % y la movilidad, el 3 %. Tres genes son 51 letras, y las
útiles son 47. El cromosoma **crece** desde 40 letras en las seis semillas de la base aunque cada
letra cueste (desde 80, baja a 72), y el gasto se compensa con más fotosíntesis: el nivel que hace
falta para cubrir gastos sube, y el que tienen sube con él.

| Gasto por letra | Letras (años 30-40) | Nivel que hace falta | Nivel que tienen | Margen |
|---|---|---|---|---|
| 0 | 59,7 ± 5,7 | 4,7 | 8,4 | 3,6 |
| 0,005 | 56,0 ± 1,1 | 6,0 | 9,3 | 3,3 |
| 0,01 | 64,6 ± 2,7 | 7,6 | 10,9 | 3,3 |
| 0,02 | 46,3 ± 2,2 | 9,0 | 12,2 | 3,2 |

Hasta 0,01 no se ve que el gasto acorte el cromosoma, pero con seis semillas tampoco se puede
descartar: entre gratis y 0,01 hay −4,9 letras, con un intervalo del 95 % de [−19,8; 10,0]. Con
0,02 también crece, pero se queda más corto (con las 12 semillas nuevas de la base no se distingue:
ver 19.3), y ahí la fotosíntesis ya está cerca de su tope de 14:
queda poco con que compensar. Que sea esa la causa no está comprobado.

### Por qué crece aunque cueste

Dos explicaciones, ninguna comprobada del todo:

1. **Hace falta sitio para los genes nuevos.** Desde 20 letras se pasa de un gen a dos o tres.
2. **La mutación inofensiva no es simétrica.** Insertar y borrar son igual de probables, pero no igual de
   inofensivos: si hay J letras de más, se pueden borrar J sin daño e insertar en J sitios y además
   justo delante de cada gen. Entre los que sobreviven, la longitud sube de media la mitad de `mutacionLongitud` por
   nacimiento y por gen: unas 3 letras en 40 años con un gen y unas 10 con tres. En `gratis` sube 20 ± 6.

   El control `solo-luz-gratis` cuadra con la segunda: con un gen y letras gratis sube 3,0 ± 1,3 letras
   (predicción: 2 o 3). Con cinco capacidades sube el doble de lo que daría esa cuenta, así que ahí debe de contar
   también la primera.

### Los demás ecosistemas

- **Tóxicos: no está confirmado que sea más corto.** Con estas seis semillas lo es; con otras 12 la
  diferencia es de 3,3 letras [−2,5; 9,1]. Las resistencias apenas aparecen (las tienen el 16 % y el
  5 %, con un nivel medio de 0,2 a 0,3). Aguantan el tóxico con una fotosíntesis casi entera
  (12,9), y puede que les sobre poca energía para letras; no está comprobado. Si algo
  acorta, es que los tóxicos cuesten, no que haya dos capacidades más en el código: con `costeToxico=0` la simulación sale idéntica a la base (comprobado con las
  semillas 1, 250 días, y 101, 2 años, en la revisión y en `comprobaciones-16-19`). Al final la
  longitud ya casi no se mueve (deriva 0,1 ± 0,9).
- **Nutrientes:** apenas se usan (los absorbe el 3 % y el 10 %). Con nutrientes no está claro que
  sea más corto: la diferencia sale de una base más larga de lo normal (10,4 letras con la base
  publicada, 0,1 [−5,6; 5,9] con la nueva y 3,5 [−1,9; 9,0] con las 18 semillas). Entre tóxicos y nutrientes hay 7,2
  letras [−0,1; 14,5] (en los años 30 a 40, 9,5 [2,0; 16,9]).
- **Doble de luz:** no se sabe si es más largo: 11,5 letras más [1,4; 21,5] con la base nueva y 8,1
  [−1,9; 18,0] con las 18 semillas. La luz de más no se gasta en letras, sino en dejar caer la fotosíntesis
  a 6,6.
- **Poca mortalidad:** 43 letras, pero en 40 años hay 595 generaciones y no 1 611. En la misma
  ventana de generaciones la base tenía 47,5: la diferencia es de 4,3 letras [−1,4; 10,0]. **Es
  compatible con que vaya más despacio y no a otro sitio**, pero no lo demuestra.

### Las predicciones

(1) *Gratis, vaga sin rumbo*: a medias. Cada semilla acaba en un sitio (de 47 a 85), pero las seis suben.
(2) *Más gasto, más corto*: con solo fotosíntesis, sí; con cinco capacidades, solo de 0,01 a 0,02. (3) *Solo luz < cinco < tóxicos o nutrientes*: lo primero sí;
lo segundo, no: ni con tóxicos ni con nutrientes sale más largo. (4) *Más luz, más largo*: no se sabe. (5) *Menos recambio, más largo*: no. (6) *Con solo luz
no se queda en 17*: sí, de momento. El control `solo-luz-gratis`: acertada.

## Corridas de 120 años

Hechas el 2026-12-26, después de ver las de 40, para saber si es que no daba tiempo. Cuatro series (`base`,
`desde-20`, `desde-80` y `solo-luz`), las mismas semillas y el mismo criterio de óptimo. Aquí «letras», «útiles»
y «de más» son de los años 60 a 120, y el último cuarto, de los años 90 a 120. Los primeros 40 años salen
idénticos a las corridas de 40.

```
ANIOS=120 TOPE=5400 SOLAS="base desde-20 desde-80 solo-luz" \
  SALIDA=experimentos/19-longitud-del-cromosoma/resultados-120 bash herramientas/series-longitud.sh
```

| Serie | Letras | Útiles | De más | Años 90-120 |
|---|---|---|---|---|
| Empezando en 20 letras | 53,8 ± 4,3 | 44,2 ± 2,0 | 9,6 ± 2,5 | 57,1 ± 3,7 |
| Base (40 letras) | 72,7 ± 3,6 | 50,7 ± 0,9 | 22,0 ± 3,0 | 71,3 ± 3,6 |
| Empezando en 80 letras | 83,1 ± 3,8 | 52,0 ± 0,3 | 31,1 ± 3,9 | 83,5 ± 3,5 |
| Solo fotosíntesis | 21,8 ± 1,2 | 16,2 ± 0,2 | 5,6 ± 1,0 | 19,5 ± 1,1 |

![Longitud según la de partida, 120 años](imagenes-120/partidas.svg)

- **Siguen sin juntarse.** Ninguna de las tres parejas cumple el criterio: 57, 71 y 84 letras.
- **Se han frenado.** La de 20 todavía sube, cada vez más despacio. Media de las seis semillas al final de cada tramo de 10 años, del año 50 al 120: desde 20,
  40 · 44 · 48 · 51 · 53 · 56 · 57 · 58; base, 72 · 75 · 76 · 74 · 72 · 71 · 71 · 72; desde 80, 74 · 76 · 79 ·
  84 · 86 · 83 · 83 · 84.
- **Entre la base y la de 80, la diferencia va y viene.** En los años 50 a 60 es de 0,6 letras,
  con un intervalo del 95 % de [−12,8; 14,0]; en los años 110 a 120, de 11,9 [0,7; 23,1]. La de 80
  no se quedaba en 72, como parecía a los 40 años: después sube.
- **La de 20 se acerca a la base:** de 31,4 letras de diferencia [21,7; 41,1] en los años 50 a 60
  a 14,1 [1,6; 26,5] en los años 110 a 120.
- **La diferencia está sobre todo en las letras de más** (10, 22 y 31). Las útiles se parecen
  mucho más (44, 51 y 52), y las capacidades que se tienen son las mismas. No sabemos si es que se
  juntan mucho más despacio, que hay toda una franja de longitudes igual de buenas por la que las
  poblaciones vagan o que la longitud de partida deja huella.
- **Con 12 semillas nuevas por partida** no se ve ese ir y venir: las distancias se reducen poco a
  poco. Con las 18, en los años 90 a 120 hay 59, 74 y 85 letras. La partida deja huella de 20 a 40.
- **Con solo fotosíntesis, sigue bajando:** de 32 letras a los 40 años a una media de 18 en los años 110-120.
  Una semilla acaba con 15, menos de lo que mide un gen.

**Por debajo de 17 letras.** No es un error: el motor lee un cromosoma más corto que la secuencia dando más de una
vuelta, así que 17 no es el mínimo para tener la fotosíntesis. Esos organismos la tienen incompleta (nivel
medio 9,6).

## Longitud óptima según el gasto por letra

Pedido por Juan Luis el 2026-12-26: «Me interesa saber cuál es la longitud óptima del cromosoma en función de cuánto
cuesta mantener cada letra». Plan, criterios y predicciones, escritos antes de simular, y resultados completos:
[`optimo-por-gasto/PLAN.md`](optimo-por-gasto/PLAN.md). Analizado el 2026-12-27; sin revisar por Juan Luis.

**Otro mundo, para que la evolución vaya más deprisa:** el de este experimento con mortalidad 0,001, luz 12 y mutación de
longitud 0,02. Siete gastos por letra, de 0,00125 a 0,08, partiendo de 20 y de 80 letras, 8000 generaciones (unos 25
años). Se hicieron 57 de las 80 simulaciones: tres semillas por partida en cada gasto. Se mide el último cuarto.

| Gasto por letra | Letras | ¿Desde 20 y desde 80 se juntan? | Útiles | De más |
|---|---|---|---|---|
| 0,00125 | 286 ± 62 | no, y siguen creciendo | 55 | 231 |
| 0,0025 | 198 ± 34 | no, y siguen creciendo | 53 | 145 |
| 0,005 | 188 ± 25 | no, y siguen creciendo | 53 | 135 |
| 0,01 | 100 ± 7 | sí (diferencia −4 ± 15) | 51,5 | 49 |
| 0,02 | 71 ± 3 | sí (−1 ± 7) | 47,6 | 23 |
| 0,04 | 47,5 ± 0,5 | sí (−1,2 ± 1,0) | 41,3 | 6 |
| 0,08 | 31,9 ± 0,5 | sí (−0,9 ± 1,0) | 30,3 | 1,6 |

![Longitud del cromosoma según el gasto por letra](optimo-por-gasto/longitud-segun-gasto.svg)

- **Con 0,01 por letra o más, hay longitud óptima, y es más corta cuanto más cuesta la letra.** Se ajusta a unas
  8,1 × gasto^−0,55: al doblar el gasto, el cromosoma se acorta casi un tercio. Es un ajuste a cuatro gastos, no una ley.
  Con 0,01 el acuerdo entre partidas es débil (no se descarta una diferencia de 30 letras), y en todos el óptimo es una
  franja por la que la longitud va y viene (de 65 a 150 letras con 0,01; de 28 a 35 con 0,08).
- **Con 0,005 o menos, no hay óptimo en 8000 generaciones:** 16 de las 18 simulaciones seguían creciendo.
- **El gasto quita sobre todo letras de más** (de 231 a 2). Las útiles bajan menos (de 55 a 30): los genes se solapan
  más y menos organismos tienen defensa y ataque.
- **Depende también de la mutación de longitud y de la luz, al revés de lo que predije para la mutación.** Con 0,01 por
  letra: mutación de longitud 0,05, 51 letras (frente a 100), con menos genes útiles y menos organismos; luz 6, 46. Con
  0,005, la tasa publicada, no se distingue y tampoco se juntan en 8000 generaciones, como en las corridas de 120 años.

## Hallazgos

- **19.1. No se ha encontrado una longitud óptima única, ni en 120 años.** Con cinco capacidades,
  empezando en 20, 40 y 80 letras, en los años 90 a 120 hay 59, 74 y 85 (18 semillas por partida:
  las 6 de antes y 12 nuevas), y las dos primeras siguen creciendo. La diferencia está sobre todo
  en las letras de más. La de partida deja huella de 20 a 40; la de 80 se va acercando a las
  otras, y no se sabe si acaban juntándose.
- **19.2. Con un solo gen que sirva, cuanto más cuesta la letra, más corto el cromosoma.** A los
  40 años, 43, 32 y 23 letras con gastos de 0, 0,01 y 0,02. No son cifras de equilibrio: con gasto
  seguían bajando.
- **19.3. Con cinco capacidades y partiendo de 40 letras, el cromosoma crece en 40 años con
  cualquier gasto probado.** Los organismos se quedan con tres genes y compensan el gasto con más
  fotosíntesis (del nivel 8,4 al 12,2). Con 0,02 queda más corto que con 0,01: 8,8 letras [1,3;
  16,3] con las 18 semillas de la base, pero 5,4 [−2,3; 13,1] solo con las 12 nuevas, que no se
  distingue de cero. Con gastos menores no se ve que se acorte.
- **19.4. Con un solo gen que sirva, el cromosoma puede acabar más corto que el gen.** A los 120 años la media es de
  unas 18 letras y sigue bajando; una semilla está en 15. Se lee dando más de una vuelta. (A los 40 años parecía
  que siempre sobraban letras.)
- **19.5. No está confirmado que con tóxicos el cromosoma sea más corto.** Salió con las semillas
  1 a 6 (44 letras frente a 62), pero con otras 12 la diferencia es de 3 letras, y puede ser cero
  (48 frente a 51; 3,3 [−2,5; 9,1]). Sí hace falta más fotosíntesis: 13 frente a 10,5. Tener dos
  capacidades más en el código no acorta nada por sí solo: con tóxicos que no cuestan, la
  simulación sale idéntica a la base.

Ampliación del 2026-12-27, [longitud según el gasto](#longitud-óptima-según-el-gasto-por-letra), sin revisar por Juan Luis:

- **19.6. Con letras caras hay una longitud óptima, y es más corta cuanto más cuesta la letra.** En un mundo de más
  recambio (mortalidad 0,001, luz 12, mutación de longitud 0,02), desde 20 y desde 80 letras se llega a 100, 71, 47,5 y
  32 letras con gastos de 0,01, 0,02, 0,04 y 0,08. Se ajusta a unas 8 × gasto^−0,55. Con 0,005 o menos, en 8000
  generaciones no se juntan y siguen creciendo.
- **19.7. El gasto quita sobre todo letras de más:** de 231 a 2. Las útiles bajan de 55 a 30, porque los genes se
  solapan más y se pierden en parte la defensa y el ataque.
- **19.8. Con más mutación de longitud, el cromosoma queda más corto, no más largo:** con 0,05 por letra, 51 letras
  frente a 100, y con menos letras útiles y menos organismos. Con luz 6 también queda más corto (46). Por qué, no está
  comprobado.

## Notas y límites

- **Entre series hay más diferencia de la que dice el error típico.** El gasto de 0,005 da 56,0 ± 1,1 y el de 0,01,
  64,6 ± 2,7, al revés de lo que cabría esperar. Con seis semillas, no hay que fiarse de diferencias de unas
  10 letras entre dos series.
- Al comparar diez parejas de series, alguna diferencia puede salir por azar.
- «Útiles» cuenta las 17 letras enteras de cada gen que se lee, aunque algunas de ellas no sumen nivel.
- Todo es con un tablero de 64 × 32, una sola tabla de código y una sola tasa de mutación de longitud.

## Lo que queda

1. **Longitud según el gasto (19.6) con la regla nueva,** y un control en que las letras de más no protejan a los genes.
2. **Por qué no se juntan:** ver si las letras de más se mueven al azar una vez que la población está en una
   longitud, o si hay algo que las sujeta. Las corridas largas de 120 años ya están hechas.
3. `gratis` con más semillas, para separar las dos explicaciones de por qué crece.
4. Otra tasa de `mutacionLongitud`: si las letras de más dependen de ella, son cosa de la mutación. (Probadas 0,005 y 0,05 en otro mundo, con 0,01 por letra: hallazgo 19.8.)
