# Experimento 28: carroña. ¿Abre un oficio nuevo?

**Características:** 6, el equilibrio, y 1, la biodiversidad ([FILOSOFIA.md](../../FILOSOFIA.md)). La idea es de Juan Luis
(notas de 2003 y 2009): el muerto se convierte en un cadáver que se descompone, y casi ninguna especie es solo depredadora o
solo carroñera, así que esa proporción puede ser un gen.

**Estado (2026-12-26): diseñado y en cola, sin resultados.** Esta ficha, con sus criterios y predicciones, está comiteada antes
de la tanda, pero después de los [pilotos](#pilotos). Lo ha diseñado Claude; Juan Luis no lo ha revisado. Una
[revisión independiente](#cambios-tras-la-revisión) obligó a cambiar criterios, series y lo que se guarda, también antes de la tanda.

## Preguntas

Hasta ahora, la energía de quien muere se pierde (o la aprovecha a medias quien se lo come). Si se queda en el tablero:

1. ¿Se aprovecha? ¿Sube la cifra de comer carroña por encima de una cifra igual de cara que no sirve para nada?
2. ¿Conviven dos grupos, uno que come carroña y otro que no, con las mismas reglas para todos?
3. ¿Es un oficio, distinto de vivir de la luz? ¿El grupo que la come vive sobre todo de muertos que no ha matado él, o es un cazador que se
   acaba sus presas?
4. ¿Cuánto tiene que compensar especializarse, y cuánto tiene que durar la carroña, para que pase?
5. ¿Hace falta que haya quien ataque, o basta con que haya muertos?
6. Si a mitad de simulación deja de haber carroña, ¿cambia la vida de los demás?
7. ¿Aparece el grupo en una población que ha evolucionado sin carroña?

## La regla

Se enciende con `carrona = si`; apagada, todo da lo mismo que antes, número a número. Código en `js/motor/carrona.js`; detalle
en [ESPECIFICACION.md](../../ESPECIFICACION.md).

- **Qué queda.** Al morir alguien, en su casilla queda la parte `fraccionCarrona` de su reserva sin aprovechar más su cuerpo
  (`cuerpoCarrona`). Quien se come a otro gana lo mismo que antes; queda lo que hoy se perdía. Quien muere de hambre solo deja
  el cuerpo.
- **No se crea energía.** El cuerpo vale 30, lo mismo que el coste fijo de criar (`costeCriaFijo`): su progenitor ya lo pagó.
- **Se descompone.** Cada casilla pierde en cada ciclo la parte `descomposicion` de su carroña. Con 0,1 % se queda en la mitad
  en 7 días; con 1 %, en 0,7.
- **Comerla es un gen.** La cifra carroñera (G) entra en el reparto de 100 unidades con la fotosíntesis (F), el ataque (A), la
  defensa (D) y la cifra que no hace nada. En cada ciclo, quien tiene G prueba una casilla al azar entre la suya y las 8 vecinas,
  y come la parte (G/100)^s de lo que haya.
- **`exponenteCarronero` (s)** dice cuánto compensa especializarse. Con s = 1, media cifra come la mitad; con s = 3, la octava parte.

**Lo que está puesto a mano:** con s > 1, repartirse entre dos cosas rinde menos que dedicarse a una. Que con s = 3 haya
especialistas no sería una sorpresa; por eso s se gradúa y la regla sin esa ayuda (s = 1) tiene sus propias series.

## La base

`parametros.json` es la serie `s3`: tablero de 64 × 32, luz uniforme de 4, reparto del experimento 6 con cifra sin efecto y
combate al azar, cuerpo de 30, descomposición del 0,1 % y s = 3. Se parte del 6 porque ahí la luz, la caza y la defensa compiten por el mismo
presupuesto. **Pero en esta base casi nadie vive de cazar:** en los pilotos, 1 o 2 de cada mil. Casi todos cazan algo y viven de la luz. Así que
el carroñero solo se puede comparar con los que viven de la luz, no con «los que viven de atacar». El combate es al azar para que un ataque pequeño sirva de algo. La luz es uniforme para que la latitud no se confunda
con lo que se mide; las estaciones van aparte.

## Series

Diez años cada una, con `lanza.sh`, en este orden. Van en dos tandas con la misma lista: la segunda sigue donde se quede la primera.

| Serie | Semillas | Qué cambia respecto a `s3` | Para qué |
|---|---|---|---|
| `nada` | 12 | no queda carroña (`fraccionCarrona=0`) | comprobar las varas de medir |
| `s3` | 12 | nada; en el año 5 se bifurca en dos ramas, con y sin carroña | preguntas 1, 2, 3 y 6 |
| `s1` | 12 | s = 1 | 4: sin ventaja por especializarse |
| `s3-cuerpo0` | 12 | el muerto no deja cuerpo, solo la reserva | si el resultado depende del cuerpo de 30 |
| `s3-sin-ataque-igual` | 12 | nadie ataca, mortalidad 4,5·10⁻⁴ y `fraccionCarrona=0.55` | 5 |
| `s2.5` | 12 | s = 2,5 | 4 |
| `s3-d0.002` | 12 | se descompone un 0,2 % por ciclo | 4 |
| `s3-tarde` | 12 | la carroña llega al empezar el año 3 | 7 |
| `s2` | 12 | s = 2 | 4 |
| `s3-sin-ataque` | 12 | nadie ataca, sin igualar la carroña | 5, contraste |
| `minima` | 12 | s = 1, sin cuerpo, 1 % | la regla más simple, sin añadidos de Claude |
| `s3-d0.003`, `s3-d0.01` | 12 | 0,3 % y 1 % | 4 |
| `s3-mitad` | 12 | queda la mitad | cuánta carroña hace falta |
| `s3-estaciones`, `nada-estaciones` | 6 | noche y estaciones, con y sin carroña | apoyo: dónde y cuándo se come |
| `s2-tarde` | 6 | s = 2 y llega tarde | 7, apoyo |

- **`nada` no es un control de azar.** Sin carroña, G y la cifra sin efecto son intercambiables por construcción: comprueba el programa. Una
  «carroña que no se puede comer» sería el mismo mundo, número a número. Los falsos «dos grupos» los vigilan `s1` y `s2`, con repartos anchos.
- **Sin ataques queda más carroña.** Quien muere al azar deja la reserva entera; en los pilotos quedaba 1,7 veces más. Por eso la pregunta 5 se
  contesta con `s3-sin-ataque-igual`, que deja más o menos la misma. La mortalidad al azar sube para que muera la misma gente.
- **`minima` cambia tres cosas a la vez.** Dice qué hace la regla más simple, no cuál de las tres importa. Para el cuerpo está `s3-cuerpo0`.

## Medidas

Muestra cada 36 días. El resumen de cada semilla es la media de los años 6 a 10 (en las dos ramas, 8 a 10).

- **Exceso:** G media menos la media de la cifra sin efecto, en el mismo mundo.
- **Dos grupos:** se reparten los organismos por su G en tramos de 5 unidades. Los hay si algún tramo intermedio (el hueco) tiene,
  como mucho, la mitad que el menor de los dos picos que lo rodean, y a cada lado queda al menos el 3 % de la población. Un mundo
  tiene dos grupos si pasa en el 80 % de las muestras o más. La misma cuenta se hace con la cifra sin efecto.
- **De qué vive cada uno:** lo que ha ingresado en su vida por la luz, la caza y la carroña. En «viven de» se cuentan los de un día o más; en la
  energía de cada grupo, todos.
- **De quién es la carroña que come:** cada casilla lleva apuntado qué parte de la suya mató cada cual (hasta ocho; si llega otro, la parte más
  pequeña queda «dudosa»). Así se separa la de presas propias, la ajena y la de comidos por alguien del grupo de G alta.
- **¿Podría vivir un carroñero puro?** La cuenta de Ruxton y Houston, hecha con este tablero: lo que ingresaría un organismo solo, con toda su cifra en la carroña y
  sin salir de sus 9 casillas, entre lo que gasta en vivir y en dejar una cría antes de morir. Por debajo de 1 no podría. Si pasa de 1 y no aparece, lo que falta no
  es comida. No tiene veredicto.
- **Quién se come a quién,** entre los de G alta (25 o más) y los demás.
- **Los demás:** los de G menor que 25.
- **Consistencia:** cuántos de cada grupo descienden de alguien que un año antes estaba en ese grupo.
- Además: población, comidos por organismo y año, latitud y estación de los que comen carroña, y si viven juntos.

## Criterios

Los aplica `herramientas/carrona-analisis.mjs`. Los intervalos son del 95 % entre semillas. Las series se comparan como muestras
independientes; solo están emparejadas las dos ramas de `s3`. Con parte de las semillas de una serie no se contesta.

0. **Varas de medir.** En `nada`, el exceso queda dentro de ±1 y como mucho un mundo de 12 tiene dos grupos. Si no, no se contesta nada.
1. **Se aprovecha:** SÍ si el exceso, y su diferencia con el de `nada`, son de 1 o más con intervalos por encima de 0. NO si alguno de los dos
   intervalos queda entero por debajo de 1. Si no, no concluyente.
2. **Conviven dos grupos:** SÍ si pasa en más de la mitad de los mundos, con intervalo exacto (10 de 12, o 6 de 6); NO si pasa en menos de
   la mitad (2 de 12, o 0 de 6). No puede dar SÍ si la 1 no lo da. Junto al veredicto se da cuántos mundos contarían con otros umbrales (hueco de
   0,3 y 0,7; 1 % y 5 % a cada lado) y cuántos tuvieron los dos grupos y los perdieron.
3. **Es un oficio:** solo si la 2 da SÍ. SÍ si más de la mitad de la energía del grupo de G alta es carroña que **seguro que no era de presas
   suyas**; NO si no llega ni contando la dudosa.
   - **3b. ¿Se sostiene sin lo que mata su propio grupo?** SÍ si más de la mitad de su energía sale de muertos que no mató nadie de G alta. Si la 3 da
     SÍ y la 3b NO, se dirá así: carroñeros que dependen en parte de lo que cazan los suyos.
   - **3c. ¿Especialistas aparte o todos comen un poco?** Se mira qué parte de su energía ha sacado de la carroña **cada organismo**, no la media del grupo.
     Especialistas aparte: ese reparto tiene dos picos (con la misma regla del hueco) en más de la mitad de los mundos. Todos un poco: más de la mitad de los
     organismos saca de ella entre el 5 y el 50 %. Si no, no concluyente. Se da también cuántos sacan el 90 % o más: serían carroñeros casi puros.
4. **Umbrales:** la 2 en la escalera de s y en la de la descomposición. Se da entre qué dos valores cambia.
5. **Hace falta quien ataque para que haya dos grupos:** SÍ si `s3` da SÍ en la 2 y `s3-sin-ataque-igual` da NO; NO si las dos dan SÍ. Solo vale si
   la carroña que queda en las dos difiere en un 20 % como mucho. **5b:** lo mismo con la 3, para que uno de los grupos viva de la carroña.
6. **Cambia la vida de los demás:** rama sin carroña menos rama con ella. SÍ si su defensa cambia 1 unidad o más, o si se los comen un
   10 % más o menos (intervalos del 97,5 %, porque son dos medidas). NO si las dos cosas quedan por debajo. No procede si la 2 no da SÍ. Los de G
   alta cazan mucho, así que si se van es lógico que a los demás se los coman menos: se da aparte cuánto se comen entre sí los demás.
7. **Aparece:** la 2 en `s3-tarde` y `s2-tarde`.
8. **Es la carroña lo que mantiene al grupo:** SÍ si en la rama sin carroña los de G alta quedan por debajo del 3 %.
9. Estaciones y latitud: exploratorio, sin veredicto.

## Pilotos

No cuentan como resultado. Tablero de 32 × 32, de 2 a 5 años, semillas 101 a 103 (de una a tres por caso). Todas las cifras, en
[`pilotos.csv`](pilotos.csv). Con ellos se eligió la base: s = 3 y 0,1 % son los valores con los que **sí** salían dos grupos, así que `s3` no
dice nada sobre lo fácil que es encontrarlos. Eso lo dicen las escaleras.

| Caso | G media (sin efecto) | Grupos |
|---|---|---|
| sin carroña | 2,2 (2,2) | uno |
| regla mínima | 4,0 (2,4) | uno |
| s = 1; 1,5; 2 | 7,5; 11; 11 (2,5) | uno; con s = 2, dos modas flojas a ratos |
| s = 3 | 5,5 a 7,6 (2,3) | dos: G ≈ 2 y G ≈ 45, este último del 8 al 12 %, con ratos del 1 % |
| s = 3, sin cuerpo | 2,5 (2,2) | uno |
| s = 3, 0,3 % y 1 % | 2,3 y 2,2 (2,2) | uno |
| s = 3, llega tarde | 6,5 y 7,0 (2,2) | dos |
| s = 3, nadie ataca | 37 (2,8) | uno: todos comen de las dos cosas |
| s = 3, nadie ataca, misma carroña | 20 (3,5) | dos: plantas y plantas que además comen carroña |
| s = 3, estaciones | 16 (2,6) | dos |

**El carroñero de los pilotos también caza.** Los de G alta son un 10 % de la población y hacen cerca del 40 % de las capturas. De su energía, un 75 %
es carroña y un 16 %, caza. La carroña de presas propias es solo una séptima parte de la que comen; pero casi la mitad la mataron otros de su grupo.

**Qué queda por ver.** No se han pilotado `s2.5`, `s3-d0.002` ni `s3-mitad`: ahí las predicciones lo son de verdad. Lo demás es una **réplica** de lo ya
visto, con semillas nuevas, el doble de tablero y más años.

## Predicciones de Claude

Escritas el 2026-12-26, después de los pilotos y antes de la tanda.

*Sin haberlo visto en ningún piloto:*

1. Con s = 2,5 hay dos grupos. El umbral está entre 2 y 2,5.
2. Con el 0,2 % hay dos grupos, pero el de los carroñeros se queda en la mitad, un 4 o 5 %, cerca del límite del 3 %. La cuenta: con el 0,1 % se comen el 65 %
   de la carroña y se pierde el 35 %; si para vivir necesitan encontrar la misma, con el 0,2 % se pierde el 70 % y queda para la mitad de bocas; con
   el 0,3 % no queda nada.
3. Con la mitad de carroña, por la misma cuenta, el grupo se queda hacia el 2 %: la 2 dará NO aunque queden algunos.

*Añadidas el 27, antes de la tanda, al leer mejor a Ruxton y Houston (con un piloto de `s3`, uno de `s1` y uno de `nada`):*

- La 3c da «todos comen un poco» con s = 1 (en el piloto, el 89 % de los organismos) y «especialistas aparte» con s = 3 (el 92 % no la prueba apenas y el 6 % vive de ella). Con
  s = 2, no concluyente. Carroñeros casi puros habrá pocos, del 1 al 2 % de la población: el resto también caza.
- Un carroñero puro no podría vivir en `minima`, `s3-cuerpo0` (cuentas de 0,7 a 0,8 en los pilotos) ni `s3-mitad` (la mitad de 1,8). Con el 1 % por ciclo sí podría (1,3), y aun
  así no apareció: ahí lo que falla no es la comida.

*Réplicas de lo visto en los pilotos:*

4. Con s = 1 la carroña se aprovecha, pero la come todo el mundo un poco: un solo grupo. También con la regla mínima, con un exceso entre 1 y 2. Con s = 2, un
   solo grupo; es donde más dudo.
5. Con s = 3, dos grupos. Es un oficio (entre el 60 y el 70 % de su energía es carroña ajena), pero la 3b da NO (entre el 40 y el 45 %).
6. Sin cuerpo no hay dos grupos: **el resultado depende de ese añadido**.
7. Sin ataques y con la misma carroña hay dos grupos, pero ninguno vive de la carroña: la 5 da NO y la 5b, SÍ. Con más carroña, un solo grupo que vive de
   las dos cosas.
8. Cuando la carroña llega tarde, el grupo aparece igual con s = 3 y no con s = 2.
9. Al quitarla, los carroñeros desaparecen en unos meses y a los demás se los comen un 10-15 % menos, aunque entre ellos se comen más. Su defensa cambia
   alrededor de 1: ahí no me atrevo a decir.

**Qué predicen los antecedentes.** De casi todos he leído solo el resumen.

- Rueffler, Van Dooren y Metz (2007, *American Naturalist*): con dos recursos, si el compromiso es lineal o débil se estabiliza un
  generalista, y si es fuerte la población se divide. Son las predicciones 1, 4 y 5.
- Posfai, Taillefumier y Wingreen (2017, [*PRL* 118, 028103](https://pmc.ncbi.nlm.nih.gov/articles/PMC5743855)): con un presupuesto fijo
  repartido entre recursos pueden convivir más especies que recursos. Aquí se buscan solo dos.
- Ruxton y Houston (2004, [*J. Theor. Biol.* 228, 431](https://doi.org/10.1016/j.jtbi.2004.02.005)): vivir solo de carroña exige buscar en mucho terreno con poco gasto, y solo
  compensa si hacerlo bien **impide** cazar bien. Si no, siempre es mejor hacer las dos cosas. Aquí ese estorbo lo ponen el presupuesto de 100 y, sobre todo, s.
  Predice que lo normal sea comer un poco, y que un especialista solo salga con s alta. **Que salga con s = 3 no sería, por tanto, un hallazgo**; lo que puede
  aportar el experimento es a partir de qué valor, y que el especialista siga cazando.
- Yoshida (2026, [*Ecological Modelling* 522, 111801](https://doi.org/10.1016/j.ecolmodel.2026.111801)): **sin leer**, no hay copia abierta. Parece un modelo evolutivo de
  depredadores que acaban comiendo también carroña, y puede ser lo más parecido a este experimento. **Hasta leerlo, no se puede decir que esto sea nuevo.**
- Wilson y Wolkovich (2011, [*TREE* 26, 129](https://doi.org/10.1016/j.tree.2010.12.011)): comer carroña a ratos es lo corriente en la
  naturaleza. Es lo que se espera con s = 1.
- Holt (1977, *Theor. Popul. Biol.* 12, 197): dos presas con un depredador común se perjudican a través de él. Predice que los carroñeros
  alimenten a los cazadores y que a los demás se los coman más (pregunta 6).
- No he encontrado ningún trabajo de vida artificial en el que el oficio de carroñero salga solo. La búsqueda no ha sido exhaustiva.

## Límites

- Diez años, un tablero de 64 × 32 y una luz. «No sale» querrá decir «no sale en este plazo y con estos valores».
- Un grupo de menos del 3 % (unos 60 organismos) no se cuenta como grupo.
- El umbral del 10 % de la pregunta 6 está casi en lo que daban los pilotos: un SÍ o un NO por poco no dirá mucho. Importa más la cifra.
- Nadie se mueve hacia la carroña ni la huele: se prueba una casilla vecina al azar.
- Los que tienen poca edad pesan menos en «de qué vive cada uno», porque se dejan fuera los de menos de un día.
- Las filas de los polos tienen menos vecinas y son un refugio. Se mide qué parte de los carroñeros vive allí.
- Que haya dos grupos no dice que sean dos especies: aquí nadie se cruza con nadie.

## Decisiones tomadas

Todas de Claude, el 2026-12-26, sin revisar por Juan Luis.

| Decisión | Por qué | Alternativa |
|---|---|---|
| El muerto deja también un cuerpo de 30 | solo con la reserva había muy poca carroña | sin cuerpo: serie `s3-cuerpo0` |
| Quien caza gana lo mismo que antes | para no cambiar la caza a la vez que se añade la carroña | que coma del cadáver como los demás |
| Exponente s, igual para todos | es lo que decide entre generalistas y especialistas | dejarlo en 1: series `s1` y `minima` |
| La base es la que daba dos grupos en los pilotos | las preguntas 3, 5, 6 y 8 necesitan que los haya | basarse en s = 1 |
| Se prueba una casilla al azar entre 9 | el mismo alcance que el ataque | buscar la mejor |

## Cambios tras la revisión

Hechos el 2026-12-26, antes de la tanda. La revisión completa está en `notas/jornada-2026-12-26/revisiones/diseno-28.md`.

- Se anota de quién es la carroña que se come, y la pregunta 3 solo cuenta la ajena. Antes, un cazador que se acabara sus presas habría dado «oficio».
- La pregunta 5 se contesta con la misma cantidad de carroña. El piloto le dio la vuelta a la predicción: antes esperaba un solo grupo sin ataques.
- `s2.5` sustituye a `s1.5`; `s3-cuerpo0` y `s3-mitad` pasan a 12 semillas.
- Se separan las predicciones de verdad de las réplicas, y se añaden la 3b, la 5b y la 8.

## Cómo repetirlo

```bash
bash experimentos/28-carrona/lanza.sh 6                 # todas las series (reanudable), en /tmp/eco-cola/exp28-crudos
node herramientas/carrona-analisis.mjs CRUDOS SALIDA    # informe.txt, semillas.csv, anios.csv y repartos.csv
```

Los resultados quedan en `resultados/` y los JSON de cada semilla en `crudos.tar.gz` (no va a git).

## Lo que queda para después

- Leer a Yoshida (2026).
- Que el alcance o la movilidad evolucionen: es lo que, según Ruxton y Houston, hace posible al carroñero.
- Que haya carroña de varias clases, o que quien la come contagie algo.
- Un mapa de la carroña en la app.
