# Experimento 28: carroña. ¿Abre un oficio nuevo?

**Características:** 6, el equilibrio, y 1, la biodiversidad ([FILOSOFIA.md](../../FILOSOFIA.md)). La idea es de Juan Luis
(notas de 2003 y 2009): el muerto se convierte en un cadáver que se descompone, y casi ninguna especie es solo depredadora o
solo carroñera, así que esa proporción puede ser un gen.

**Estado (2026-12-26): diseñado y en cola, sin resultados.** Esta ficha, con sus criterios y predicciones, está comiteada antes
de la tanda, pero después de los [pilotos](#pilotos). Lo ha diseñado Claude; Juan Luis no lo ha revisado.

## Preguntas

Hasta ahora, la energía de quien muere se pierde (o la aprovecha a medias quien se lo come). Si se queda en el tablero:

1. ¿Se aprovecha? ¿Sube la cifra de comer carroña por encima de una cifra igual de cara que no sirve para nada?
2. ¿Conviven dos grupos, uno que come carroña y otro que no, con las mismas reglas para todos?
3. ¿Es un oficio? ¿El grupo que la come vive sobre todo de ella?
4. ¿Cuánto tiene que compensar especializarse, y cuánto tiene que durar la carroña, para que pase?
5. ¿Hace falta que haya quien ataque?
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
combate al azar, cuerpo de 30, descomposición del 0,1 % y s = 3. Se parte del 6 porque ahí conviven la luz y la caza dentro del mismo
presupuesto. El combate es al azar para que un ataque pequeño sirva de algo. La luz es uniforme para que la latitud no se confunda
con lo que se mide; las estaciones van aparte.

## Series

Diez años cada una, con `lanza.sh`, en este orden (si la tanda llega al tope, falta lo último).

| Serie | Semillas | Qué cambia respecto a `s3` | Para qué |
|---|---|---|---|
| `nada` | 12 | no queda carroña (`fraccionCarrona=0`) | control: la cifra existe y cuesta, pero no da nada |
| `s3` | 12 | nada; en el año 5 se bifurca en dos ramas, con y sin carroña | preguntas 1, 2, 3 y 6 |
| `s1` | 12 | s = 1 | 4: sin ventaja por especializarse |
| `minima` | 12 | s = 1, sin cuerpo, 1 % | la regla más simple, sin añadidos de Claude |
| `s3-sin-ataque` | 12 | nadie ataca; mortalidad 4,5·10⁻⁴ | 5 |
| `s3-d0.01` | 12 | 1 % por ciclo | 4 |
| `s3-tarde` | 12 | la carroña llega al empezar el año 3 | 7 |
| `s2` | 12 | s = 2 | 4 |
| `s3-d0.002`, `s3-d0.003` | 12 | 0,2 % y 0,3 % | 4 |
| `s1.5` | 6 | s = 1,5 | 4, apoyo |
| `s3-mitad`, `s3-cuerpo0` | 6 | queda la mitad; sin cuerpo | apoyo: cuánta carroña hace falta |
| `s3-estaciones`, `nada-estaciones` | 6 | noche y estaciones, con y sin carroña | apoyo: dónde y cuándo se come |
| `s2-tarde` | 6 | s = 2 y llega tarde | 7, apoyo |

Una «carroña que no se puede comer» sería el mismo mundo que `nada`, número a número: probar una casilla gasta el mismo azar haya o
no haya carroña. Por eso no lleva serie propia. En `s3-sin-ataque` la mortalidad al azar sube para que muera más o menos la misma
gente que cuando se comen unos a otros; aun así cambian dos cosas a la vez, el ataque y la causa de la muerte.

## Medidas

Muestra cada 36 días. El resumen de cada semilla es la media de los años 6 a 10 (en las dos ramas, 8 a 10).

- **Exceso:** G media menos la media de la cifra sin efecto, en el mismo mundo.
- **Dos grupos:** se reparten los organismos por su G en tramos de 5 unidades. Los hay si algún tramo intermedio (el hueco) tiene,
  como mucho, la mitad que el menor de los dos picos que lo rodean, y a cada lado queda al menos el 3 % de la población. Un mundo
  tiene dos grupos si pasa en el 80 % de las muestras o más. La misma cuenta se hace con la cifra sin efecto.
- **De qué vive cada uno:** lo que ha ingresado en su vida por la luz, la caza y la carroña. Se cuentan los de un día o más.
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
   la mitad (2 de 12, o 0 de 6). No puede dar SÍ si la 1 no lo da.
3. **Es un oficio:** solo si la 2 da SÍ. SÍ si el grupo de G alta saca más de la mitad de su energía de la carroña.
4. **Umbrales:** la 2 en la escalera de s y en la de la descomposición. Se da entre qué dos valores cambia.
5. **Hace falta quien ataque:** SÍ si `s3` da SÍ en la 2 y `s3-sin-ataque` da NO.
6. **Cambia la vida de los demás:** rama sin carroña menos rama con ella. SÍ si su defensa cambia 1 unidad o más, o si se los comen un
   10 % más o menos (intervalos del 97,5 %, porque son dos medidas). NO si las dos cosas quedan por debajo. No procede si la 2 no da SÍ.
7. **Aparece:** la 2 en `s3-tarde` y `s2-tarde`.
8. Estaciones y latitud: exploratorio, sin veredicto.

## Pilotos

No cuentan como resultado. Casi todos con tablero de 32 × 32, de 3 a 5 años y las semillas 101 a 103 (de una a tres por caso). Con
ellos se eligió la base: s = 3 y 0,1 % son los valores con los que **sí** salían dos grupos, así que `s3` no dice nada sobre lo fácil que es
encontrarlos. Eso lo dicen las escaleras.

| Caso | G media (sin efecto) | Grupos |
|---|---|---|
| sin carroña | 2,1 (2,5) | uno |
| regla mínima | 3,8 (2,4) | uno |
| s = 1; 1,5; 2 | 7,4; 11; 11 (2,5) | uno; con s = 2, dos modas flojas a ratos |
| s = 3 | 4 a 8 (2,3) | dos: G ≈ 2 y G ≈ 45, este último del 4 al 17 % |
| s = 3, sin cuerpo | 2,5 (2,2) | uno |
| s = 3, 0,3 % y 1 % | 2,4 y 2,2 (2,2) | uno |
| s = 3, llega tarde | 7 (2,2) | dos |
| s = 3, nadie ataca | 37 (2,8) | uno: todos comen de las dos cosas |
| s = 3, estaciones | 16 (2,6) | dos |

## Predicciones de Claude

Escritas el 2026-12-26, después de los pilotos y antes de la tanda.

1. Con s = 1 la carroña se aprovecha, pero la come todo el mundo un poco: un solo grupo. También con la regla mínima, con un exceso entre 1 y 2.
2. Dos grupos con s = 3. El umbral de s está entre 2 y 3, y con s = 2 es donde más dudo.
3. El umbral de la descomposición está entre el 0,1 y el 0,3 %. Con el 0,2 % no me atrevo a decir.
4. Sin ataques, un solo grupo que vive de las dos cosas. La explicación que propongo, sin comprobar: sin ataques la defensa sobra y ese
   presupuesto se va a la carroña.
5. Cuando la carroña llega tarde, el grupo aparece igual.
6. Al quitarla, los carroñeros desaparecen en menos de un año, a los demás se los comen entre un 10 y un 25 % menos y su defensa cambia menos de 1.

**Qué predicen los antecedentes.** De casi todos he leído solo el resumen.

- Rueffler, Van Dooren y Metz (2007, *American Naturalist*): con dos recursos, si el compromiso es lineal o débil se estabiliza un
  generalista, y si es fuerte la población se divide. Es la predicción 1 y 2.
- Posfai, Taillefumier y Wingreen (2017, [*PRL* 118, 028103](https://pmc.ncbi.nlm.nih.gov/articles/PMC5743855)): con un presupuesto fijo
  repartido entre recursos pueden convivir más especies que recursos. Aquí se buscan solo dos.
- Ruxton y Houston (2004, *J. Theor. Biol.* 228): vivir solo de carroña exige buscar en mucho terreno con poco gasto. Con un alcance de 9
  casillas, predice que sea difícil.
- Wilson y Wolkovich (2011, [*TREE* 26, 129](https://doi.org/10.1016/j.tree.2010.12.011)): comer carroña a ratos es lo corriente en la
  naturaleza. Es lo que se espera con s = 1.
- Holt (1977, *Theor. Popul. Biol.* 12, 197): dos presas con un depredador común se perjudican a través de él. Predice que los carroñeros
  alimenten a los cazadores y que a los demás se los coman más (pregunta 6).
- No he encontrado ningún trabajo de vida artificial en el que el oficio de carroñero salga solo. La búsqueda no ha sido exhaustiva.

## Límites

- Diez años, un tablero de 64 × 32 y una luz. «No sale» querrá decir «no sale en este plazo y con estos valores».
- Un grupo de menos del 3 % (unos 30 organismos) no se cuenta como grupo.
- Nadie se mueve hacia la carroña ni la huele: se prueba una casilla vecina al azar.
- Los que tienen poca edad pesan menos en «de qué vive cada uno», porque se dejan fuera los de menos de un día.
- Las filas de los polos tienen menos vecinas y son un refugio. Se mide qué parte de los carroñeros vive allí.
- Que haya dos grupos no dice que sean dos especies: aquí nadie se cruza con nadie.

## Decisiones tomadas

Todas de Claude, el 2026-12-26, sin revisar por Juan Luis.

| Decisión | Por qué | Alternativa |
|---|---|---|
| El muerto deja también un cuerpo de 30 | solo con la reserva había muy poca carroña | sin cuerpo: series `minima` y `s3-cuerpo0` |
| Quien caza gana lo mismo que antes | para no cambiar la caza a la vez que se añade la carroña | que coma del cadáver como los demás |
| Exponente s, igual para todos | es lo que decide entre generalistas y especialistas | dejarlo en 1: series `s1` y `minima` |
| La base es la que daba dos grupos en los pilotos | las preguntas 3, 5 y 6 necesitan que los haya | basarse en s = 1 |
| Se prueba una casilla al azar entre 9 | el mismo alcance que el ataque | buscar la mejor |

## Cómo repetirlo

```bash
bash experimentos/28-carrona/lanza.sh 6                 # todas las series (reanudable), en /tmp/eco-cola/exp28-crudos
node herramientas/carrona-analisis.mjs CRUDOS SALIDA    # informe.txt, semillas.csv, anios.csv y repartos.csv
```

Los resultados quedan en `resultados/` y los JSON de cada semilla en `crudos.tar.gz` (no va a git).

## Lo que queda para después

- Que el alcance o la movilidad evolucionen: es lo que, según Ruxton y Houston, hace posible al carroñero.
- Que haya carroña de varias clases, o que quien la come contagie algo.
- Un mapa de la carroña en la app.
