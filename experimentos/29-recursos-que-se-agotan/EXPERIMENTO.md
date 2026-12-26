# Experimento 29: recursos que se agotan. ¿Salen varios oficios a la vez?

**Característica:** 1 (biodiversidad) de [FILOSOFIA.md](../../FILOSOFIA.md).

**Estado (2026-12-26):** motor, tests, herramientas y diseño hechos. Falta la tanda.

Los experimentos 6, 8 y 16 buscaron biodiversidad en un tablero igual en todas partes y no la encontraron: con las mismas reglas para todos,
una forma de vida acababa quedándose con todo. Aquí el tablero también es igual en todas partes, pero hay **tres recursos que se agotan**. Si muchos
viven del mismo, ese recurso escasea y le va mejor a quien viva de otro. Ser raro tendría premio, y podrían convivir varios oficios.

**No es una idea nueva: es una reproducción, con controles.** Østman, Lin y Adami (2014) lo vieron en organismos digitales sin espacio, con nueve
recursos: la diversidad aparece cuando los recursos se agotan, son escasos y ser generalista cuesta. Aquí se prueba con espacio, con organismos que
viven quietos en su casilla y solo compiten con los de alrededor.

**Lo que este experimento no puede demostrar.** Los tres recursos y el coste de ser generalista están puestos en las reglas. Un sí querrá decir que
con eso basta para que una población de generalistas iguales se parta sola en oficios que conviven, no que los oficios salgan de la nada. Y
el número de oficios no puede pasar de tres.

## Preguntas

1. ¿Se parte la población en varios grupos que viven cada uno de un recurso, y conviven?
2. ¿Es una convivencia con equilibrio, en la que al grupo que escasea le va mejor y se recupera, o solo tardan en desaparecer?
3. ¿Cuáles de los tres ingredientes hacen falta: que los recursos se agoten, que escaseen, que ser generalista cueste?
4. ¿Cuánto tiene que costar ser generalista? ¿Depende de lo lejos que se come?

## En qué cambia el modelo

El mecanismo está en `js/motor/recursos.js` y se enciende con `recursos` = 3; con 0 no se gasta azar y todo da lo mismo número a número. La
regla completa está en [ESPECIFICACION.md](../../ESPECIFICACION.md#recursos-que-se-agotan-experimento-29).

- **Existencias.** En cada casilla hay de los tres recursos. Se reponen 0,2 por ciclo, hasta un tope de 20. Todas las casillas son iguales.
- **Aptitudes.** Cada organismo reparte una unidad entre los tres recursos: (0,33; 0,33; 0,33) es un generalista y (1; 0; 0), un especialista. La
  cría hereda el reparto con una mutación pequeña (desviación 0,05). **No hay tipos fijados**: cualquier reparto vale, y todos empiezan de generalistas iguales.
- **Comer.** Una vez por ciclo, cada organismo prueba una casilla al azar a 3 casillas de distancia o menos y se come de cada recurso la parte
  0,25 · aptitud^s de lo que haya.
- **El coste de ser generalista es el exponente s.** Con s = 1 no cuesta nada. Con s = 1,5, un generalista come el 58 % de lo que comería un
  especialista con las mismas existencias; con s = 2, el 33 %.
- **Testigo.** Cada organismo lleva un segundo reparto que se hereda y muta igual y no hace nada. Dice cuántos grupos salen por azar.

Lo demás es lo más simple posible: sin luz, sin ataques, sin moverse, todos con la misma capacidad y el mismo umbral para criar, cría en una casilla
vecina y mortalidad al azar de 0,0004 por vecina y ciclo (unas 53 generaciones por año con el tablero medio vacío).

**Por qué se come alrededor y no solo en la propia casilla.** Si cada uno comiera solo de la suya, no competiría con nadie: ser raro no daría ninguna
ventaja y no habría nada que probar.

## Pilotos

Semilla 901, una por caso, de 4 a 8 años. **No cuentan como resultado.** Las cifras están en [pilotos/simulaciones.csv](pilotos/simulaciones.csv) (`r3` es comer a 3 casillas y `r1`, a 1).

- Con s = 1,5 y comiendo a 3 casillas, la población se parte en tres especialistas de un tercio cada uno antes del año 1,5. Si a uno se le
  deja en el 8 %, vuelve al 33 % en un cuarto de año.
- Comiendo a 1 casilla, con el mismo s, todos siguen siendo generalistas. Con s = 2 aparecen dos grupos al cabo de unos años. **La distancia a la que se come
  es un cuarto ingrediente**, que no estaba en el encargo: por eso tiene sus series.
- Con s = 1 y 1,1, un solo grupo de generalistas. Con 1,17, un solo grupo ancho. Con 1,25, tres grupos desde el año 2.
- Con diez veces más de todo, o sin agotamiento y con las existencias en 20, sobra comida: todos están casi llenos y las aptitudes se
  dispersan casi como el testigo.
- Sin agotamiento y con las existencias fijas en 8 salen tres especialistas en medio año, pero desiguales, y van desapareciendo.
- Con s = 3 y comiendo a 1 casilla, los generalistas del principio se mueren de hambre en medio año. Por eso no se pasa de 2,25.

Las predicciones de abajo están escritas **después** de ver estos pilotos y **antes** de la tanda. Para `completo`, `sin-coste`, `abundante` y `neutro`,
por tanto, no tienen mucho mérito: la tanda dice si se repiten con ocho semillas nuevas y tres veces más tiempo.

## Series

Tablero de 64 × 32, tres recursos, ocho semillas por serie: 1 a 8, y 11 a 18 en las dos series de 2 años (ninguna se ha usado en pilotos). El plan está en [series.json](series.json), en orden de importancia: si la
tanda se queda sin tiempo, falta lo último.

| Serie | Qué cambia | Años |
|---|---|---|
| **`completo`** | los tres ingredientes | 24 |
| `sin-agotar` | comer no baja las existencias, que están siempre en 8 | 24 |
| `sin-agotar-2`, `completo-2` | como las dos anteriores, y se acaban en el año 2 | 2 |
| `sin-coste` | s = 1 | 24 |
| `abundante` | reposición y tope por 10 | 24 |
| `neutro` | control: las aptitudes no sirven para nada | 24 |
| `radio1` | se come a 1 casilla | 24 |
| `desde-uno`, `sin-agotar-desde-uno` | todos empiezan especializados en el mismo recurso | 16 |
| `s1.1`, `s1.25`, `s1.2`, `s2` | otros costes | 16 |
| `radio1-s2`, `radio1-s2.25` | se come a 1 casilla, con otros costes | 16 |
| `medio` | reposición y tope por 2 | 12 |
| `solo-escasez`, `solo-coste`, `solo-agotamiento`, `nada` | se quitan dos ingredientes, o los tres | 12 |

**Por qué `sin-agotar` está en 8 y no en 20.** Con agotamiento, las existencias se quedan cerca de 6. Sin agotamiento y con el tope de 20 habría tres veces
más comida, y se estarían quitando dos ingredientes a la vez. Con 6 justos los generalistas del principio no llegarían a mantenerse
(comerían 0,87 por ciclo y gastan 1,01); con 8 comen 1,15.

**Por qué hay dos series de 2 años.** En el piloto sin agotamiento también salieron tres especialistas enseguida, y el azar los fue borrando: 61, 27 y 11 % en el
año 0,5, y 93 y 7 % en el año 4. A los 24 años puede no quedar ningún segundo grupo que enrarecer, y no se podría mirar si vuelve. En el año 2 todavía hay varios (66, 20 y 14 % en el piloto).

La misma semilla en dos series **no** da mundos emparejados: se comparan como muestras independientes.

## Medidas y criterios, fijados antes de la tanda

Las cuentas están en `herramientas/recursos-analisis.mjs` y `herramientas/recursos-grupos.mjs`, comiteados a la vez que esta ficha. Se mide cada medio año.

**Grupo.** Un montón de organismos de aptitudes parecidas, separado de los demás por un hueco. La distancia entre dos repartos es la parte de la
unidad que habría que cambiar de recurso. Dos organismos van juntos si hay entre ellos una cadena de organismos con pasos de 0,1 o menos,
contando solo los que tienen cerca al menos el 2 % de la población. Así, unos pocos mutantes a medio camino no juntan dos grupos. No se dice de antemano cuántos ni dónde.

1. **Presencia.** Una simulación pasa si tiene **dos grupos o más del 10 %** en el 90 % de las muestras de la segunda mitad (con el tablero medio vacío, unas 640 generaciones
   en las series de 24 años y 420 en las de 16; con el tablero lleno, el doble). La serie da **sí** con 7 semillas o más de 8, y si además el testigo no pasa en más de una; **no** con 1 o ninguna;
   si no, **a veces**. Al lado se da la misma cuenta con el corte del 5 %, que no decide.
2. **Vuelta.** Al acabar, de cada mundo salen ramas: una intacta y una por cada grupo. En cada una, a tres de cada cuatro organismos de ese grupo se
   les cambian las aptitudes por las de organismos de los otros grupos, sin matar a nadie, y se sigue 2 años (de 100 a 220 generaciones). La **recuperación** es 0 si el grupo se queda donde se
   dejó y 1 si vuelve a su parte de antes; se usa la media del segundo año y se promedian los grupos de cada mundo. Si el intervalo del 95 % entre semillas queda entero
   **por encima de 0,5, sí**; entero por debajo, **no**; si no, no concluyente. Solo se mira si hay ramas en 7 semillas o más.
   - Al promediar todos los grupos de un mundo, un grupo que sea mejor sin más no cuenta como vuelta: lo que gana él lo pierden los otros.
3. **Veredicto de cada serie.** «Oficios estables»: presencia y vuelta. «Oficios sin equilibrio»: presencia y no vuelta. «Un oficio»: no hay presencia. Lo demás, no concluyente.
   **Con menos de 8 semillas acabadas no hay veredicto.**
4. **Qué ingredientes hacen falta.** Uno hace falta si `completo` da oficios estables y la serie sin él, no. No hace falta si sin él también
   salen. El agotamiento se mira en `sin-agotar` y en `sin-agotar-2`: basta con que una lo conteste, si la otra no la contradice. Si `neutro` no da un solo oficio, la medida no sirve y no se contesta.
5. **Umbral del coste.** Entre el mayor s que da «un oficio» y el menor que da «oficios estables».

**Sin criterio, para entender lo que pase:** de qué come cada grupo; desde qué año hay grupos y cuánto dura cada uno; existencias; cuánto gana por generación el
grupo enrarecido; descendencia por cabeza de cada grupo frente a su parte de la población (sale negativa hasta por puro azar: solo vale comparada con otra serie);
cuántos descendientes cambian de grupo; y, en `completo`, cuántos grupos quedan tras 10 años sin mutación. Nadie come a nadie, así que no hay nada que decir de
presas y depredadores.

## Predicciones

1. `completo`: tres grupos de un tercio cada uno en las ocho semillas, cada uno con más del 90 % de su comida de un solo recurso. Oficios estables. Sin
   mutación siguen los tres.
2. `sin-agotar`: salen especialistas, porque especializarse rinde, pero nada premia al raro y el azar los va borrando. A los 24 años queda uno solo en la mayoría de las
   semillas. En `sin-agotar-2` hay varios y **no vuelven** si se enrarecen (recuperación cerca de 0); en `completo-2`, sí (cerca de 1). **Es la predicción que más importa.**
3. `sin-coste` y `abundante`: un oficio. En `abundante`, las aptitudes se dispersan como el testigo, porque a nadie le falta comida.
4. `neutro`: un grupo ancho, como el testigo.
5. `radio1`: un oficio, de generalistas.
6. `desde-uno`: acaba como `completo`. `sin-agotar-desde-uno`: se queda en el recurso del principio.
7. **Umbral del coste.** Si todos comieran de la misma despensa, bastaría cualquier s mayor que 1. Pero un especialista vive rodeado de sus crías, que comen de lo mismo, y agota
   lo suyo alrededor. Si φ es la parte de lo que se come alrededor de él que se comen él y sus parientes, haría falta s > 1/(1 − φ). A 3 casillas, el umbral
   estaría entre 1,17 y 1,25 (`s1.1` no, `s1.25` y `s2` sí, y de `s1.2` dudo). A 1 casilla, entre 1,5 y 2,25.
8. `medio`: dudo. Con el doble de comida el tablero casi se llena, y no sé si queda escasez.
9. Con dos ingredientes menos, un oficio o, en `solo-escasez` y `solo-coste`, dispersión como la del testigo.

**Qué se vería si la idea fuera falsa.** En `completo`, un solo grupo, o varios que al enrarecerlos se quedan donde están. O lo mismo en `sin-agotar`
que en `completo`: entonces los grupos no se deberían a que los recursos se agotan.

## Límites conocidos de antemano

- **Tres recursos como mucho dan tres oficios.** No dice nada de cuántos saldrían con más.
- **24 años son unas 1270 generaciones** con el tablero medio vacío, y el doble con el tablero lleno. «Conviven» quiere decir en ese plazo. La prueba de la vuelta es lo que permite esperar que sigan, y solo dice que ningún grupo se pierde por escasear una vez.
- **Sin agotamiento el tablero se llena** (unos 2000 organismos en vez de 1000), porque lo que limita ya no es la comida sino el sitio. Es otra diferencia con
  `completo`, y no se puede evitar: sin agotamiento, que haya muchos no quita comida a nadie.
- **Los polos** tienen menos vecinas y se muere menos en ellos. Comer no les da ventaja: todas las casillas reciben las mismas visitas. No se mide por latitud.
- Un tablero de 64 × 32 es pequeño, y Østman y otros vieron que con poblaciones pequeñas hay menos tipos.
- El corte de 0,1 para el hueco entre grupos es una decisión. Se guarda el mundo del final de cada simulación por si hay que probar otro, y se dirá que es posterior.

## Cómo repetirlo

```
node --test tests/recursos.test.js
bash experimentos/29-recursos-que-se-agotan/lanza.sh 6
```

Tarda alrededor de hora y media con 6 hilos. Deja los datos en `/tmp/eco-cola/exp29-crudos` y el informe en `resultados/`. Se puede cortar y volver a lanzar: no repite lo que ya está.
Una simulación suelta: `node herramientas/recursos.mjs --parametros experimentos/29-recursos-que-se-agotan/parametros.json --serie prueba --semillas 901 --anios 8 --rama 2 --ramasin 0 exponenteRecursos=2`.

## Decisiones tomadas

Todas de Claude, 2026-12-26, **sin revisar por Juan Luis**.

| Decisión | Por qué | Alternativa |
|---|---|---|
| Tres recursos | Es lo mínimo para distinguir «varios» de «dos bandos» | De 1 a 4 (`recursos`) |
| Se come a 3 casillas | A 1 casilla, en los pilotos no se partían con s = 1,5 | `radio1` |
| s = 1,5 en la serie principal | Ventaja moderada, no la mayor que funciona | `s1.1` a `s2` |
| Empezar de generalistas iguales | Los oficios tienen que salir solos | `desde-uno` |
| Enrarecer cambiando aptitudes en vez de matando | Así no se deja sitio libre, que ayudaría a todos | Matar a tres de cada cuatro |
| Sin luz, sin ataques, sin moverse | Aislar el mecanismo | Añadirlos después, si sale |
| Mortalidad de 0,0004 | Más generaciones por año | 0,0001, como en otros experimentos |

## Antecedentes

- **Østman, Lin y Adami (2014)**, *Trade-offs drive resource specialization and the gradual establishment of ecotypes*, *BMC Evolutionary Biology* 14, 113,
  [doi](https://doi.org/10.1186/1471-2148-14-113) (leído entero, en la versión de [arXiv](https://arxiv.org/abs/1310.8634)). Mil organismos sin espacio y nueve recursos. Con mucha entrada de recursos queda un tipo aunque ser generalista
  cueste; con poca y coste alto, casi nueve; sin coste quedan unos dos, que según los autores se irían perdiendo con más tiempo. Lo prueban, entre otras cosas, reintroduciendo tipos raros: de ahí sale la prueba de la vuelta.
- **Chow y otros (2004)**, *Adaptive radiation from resource competition in digital organisms*, *Science* 305, 84-86,
  [doi](https://doi.org/10.1126/science.1096307) (sin leer; lo cito por lo que cuentan Østman y otros). En Avida, la mayor diversidad sale con una entrada de recursos intermedia.
