# Revisión independiente de las conclusiones de la réplica de la «puerta trasera» (experimento 8)

**Fecha:** 2026-12-28, madrugada. **Commit revisado:** `e945405` (rama `experimento-8-replica`, con `origin/main` `505e031` dentro).
**Veredicto: las conclusiones se sostienen con matices que hay que escribir. Se puede fusionar tras corregir los tres MEDIOS.** Todo se
arregla con texto: no hace falta simular ni tocar código.

0 GRAVES, 3 MEDIOS, 8 MENORES. «Ficha» es `experimentos/08-cromosoma-circular/replica-puerta-trasera/REPLICA.md`. Mis cuentas salen de
`resultados/mundos.tar.gz` con guiones propios y **también son posteriores a los datos**.

## MEDIO

### M1. «Es cruzar un valle» dice más de lo medido

**Dónde.** Ficha, líneas 13, 277-290 y 329; `HALLAZGOS.md` 293-294 (8.P4); la nota del autor, líneas 18, 24 y 94-98 (lo que propone para el artículo).

El veredicto aplica bien la regla escrita antes (`010efb0`, línea 206): la etapa deja menos en 24 de 25 mundos, y me sale igual. Lo que falta es
decir qué se ha medido. Son tres cosas:

1. **La cuenta incluye al propio organismo si sigue vivo.** Lo dice un comentario de `puerta-trasera-medida.mjs` (línea 104), pero no la ficha, que habla de
   «descendientes vivos que deja». Contando solo los nacidos, el signo se da la vuelta. Está en `informe.txt` y la ficha lo calla:

   | Grupo | Vivos a los 10 días (lo que decide) | Solo nacidos | Mundos con menos / más nacidos |
   |---|---|---|---|
   | Recién perdido el gen | 0,23 (25 / 0) | 0,29 | 24 / 1 |
   | Cazadora asentada | 0,99 (17 / 6) | **1,35** | 1 / 22 |
   | Toda la etapa | 0,91 (24 / 1) | **1,22** | 6 / 19 (p = 0,007 hacia «más») |

   La cazadora no cría menos: cría más y muere más. Para saber si un grupo crece o mengua, la medida buena es la elegida (vivos). Pero «deja casi tantos
   descendientes» y, en `IDEAS.md` 291, «mutaciones que bajan la cría» se entienden mal sin esto.
2. **No es la etapa de los linajes que cruzaron, sino la de todos los que pierden el gen,** casi todos sin futuro. Los que abrieron por la caza **ya
   cazaban siendo plantas topadas**: de sus 68 aperturas guardadas, 61 tenían de topadas una dieta de 1 o más (mediana, 2,9) y 60 un ataque de 2 o más. En los
   mismos 10 mundos, la dieta de las topadas en general es 0,16 (mediana). A quien ya come varias veces su gasto, perder la fotosíntesis puede costarle poco o nada. No se
   puede saber: no se guardó la descendencia separada por dieta. (La dieta está inflada, como avisa la ficha, pero el ataque no. Una excepción: en la 1035, la apertura
   mayor venía de una topada con dieta 0,04.)
3. **Donde se cruzó, el valle es muy poco hondo:** en los 10 mundos que escapan por la caza, la etapa entera da 0,98 de mediana (9 / 1) y la cazadora asentada, 1,00. El
   0,91 lo bajan los otros 15 (0,80). Además, que un grupo asentado dé cerca de 1 es casi obligado: es lo que da cualquier grupo que ni crece ni
   mengua (las topadas dejan entre 0,97 y 1,01 por organismo en todos los mundos).

**Propuesta.** Mantener el veredicto y acotarlo. Para 8.P4: «Con la regla escrita antes, es un valle: contando a todos los que pierden la fotosíntesis, la etapa deja menos
vivos a los diez días que quedarse topada (24 de 25 mundos; mediana, 0,91; 0,98 en los 10 mundos donde se escapa por ella). Lo caro es la entrada (0,23). No se ha medido si
fue cara para los linajes que cruzaron: casi todos cazaban ya antes de perderla». Añadir a la tabla de la ficha la columna de los nacidos y decir que
el propio organismo cuenta. En el resumen, cambiar «es cruzar un valle» por «con la regla escrita de antemano cuenta como valle, poco hondo donde se cruza». Lo mismo en la nota, antes de que pase al artículo.

### M2. No se dice qué parte del artículo se replica y cuál no

**Dónde.** `EXPERIMENTO.md` del 8, líneas 18-19 («comprueba […] lo que contó el artículo»); ficha, 325-332; `HALLAZGOS.md` 282-286.

El artículo cuenta tres cosas (linajes duraderos de cazadores, convivencia de tres formas de vida y salida del tope) y anuncia «una repetición preparada […] para
comprobar la convivencia y la salida por la caza». Esta réplica solo comprueba la salida del tope. La palabra «convivencia» no aparece en la ficha; solo lo dice la
nota del autor (línea 100), que está fuera de git. Tampoco se dice que uno de los tres mundos del artículo, el de las 02:23, usa otros parámetros, y que esos no se han repetido.

**Propuesta.** Una lista corta en «Qué se puede decir y qué no», y una frase en las otras dos fichas:
- **Se replica:** se sale del tope pasando por la caza, con los parámetros de las 02:57 y en mundos nuevos.
- **No se confirma:** que sea el camino habitual (3 de 4 en el artículo, 10 de 15 aquí, p = 0,15) ni que haga falta.
- **No se ha comprobado:** la convivencia de las tres formas, los linajes duraderos de cazadores, ni la salida con los parámetros de las 02:23.

En `EXPERIMENTO.md`, «comprueba la salida del tope que contó el artículo».

### M3. La pista de la separación entre genes tiene en estos datos más casos en contra de los que se cuentan

**Dónde.** `HALLAZGOS.md` 403-404 («pero un mundo del artículo no lo cumple»); ficha, 317-320; `IDEAS.md` 293-294.

Los 15 escapes del brazo `caza` son como se dice (5 a 2 letras; 10 entre 4 y 9). Pero en los mismos datos hay tres casos más en contra, y `HALLAZGOS.md` da a entender
que solo hay uno, el del artículo:
- **1038, brazo `caza`:** el 44,5 % de la población abrió **sin dejar de ser planta, a 5 letras y moviendo la fotosíntesis** (de 13-8 a 22-8). No cuenta como
  escape porque casi ninguna llegó a defenderse más (1,0 %). La ficha no lo menciona.
- **1025, tapiada:** escape directo a 4 letras, moviendo la fotosíntesis.
- **1047, tapiada:** escape directo a 4 letras, moviendo la defensa.

Los dos últimos están en `posterior.txt`, apartado D. La ficha sí cuenta la 1068 (a 2 letras, abre por la caza y no escapa), y `HALLAZGOS.md` no.

**Propuesta.** Añadirlos en los tres sitios. En la ficha, «Cada camino mueve un gen distinto» pasa a «en los 15 escapes del brazo `caza`». En `IDEAS.md`, decir que la predicción («a 4 o más,
moviendo la fotosíntesis y pasando por la caza») ya falla en estos casos.

## MENOR

- **m1. El listón, con cifras fuera de la ficha.** La ficha lo cuenta bien y marcado como posterior (312-313). `HALLAZGOS.md` 290 solo dice «no siempre es significativa», y el resumen de la
  ficha, nada. Propongo: «con el 10 % (6 mundos frente a 1, p = 0,06) y el 20 % (4 frente a 1, p = 0,19) no lo es». Conviene añadir que los listones altos miden peor: cada
  brazo se corta dos años después de llegar al 5 %, y los escapes por la caza llegan tarde.
- **m2. Tres de los cinco escapes directos «también tapiados» son la misma simulación.** Ficha, 264. En 1001, 1016 y 1056 nadie abrió por la caza antes del corte y el brazo se copió
  (`copiadaDeCaza`), como estaba previsto. Con prueba propia son dos (1003 y 1030; la 1030, tapiada, sale perdiendo antes el gen de la defensa). En total son copia 7 de los 25 mundos. No afecta a C3.
- **m3. C3 sale casi solo si se cumple C1.** La ficha lo explica (109-110 y 263). `HALLAZGOS.md` 289 no: añadir «lo que enseña es que los otros caminos no la sustituyen en diez años».
- **m4. «No la sustituyen»: en tres de los ocho mundos quedaban pocas topadas para probar otro camino.** Tapiadas, en los dos últimos años son el 8 % de la población en 1006, el 2 % en 1039 y el 3 % en
  1046; el resto son cazadoras y plantas sin gen de la defensa. Merece una frase junto a la línea 263.
- **m5. «Del 6 al 13 % […] cuando se dejan de seguir»** (ficha, 313). Esos son los máximos. Al final están entre el 5,3 y el 11,6 %. Y la 1046 llega al 5 % en el año 9,94, así que apenas se siguió.
- **m6. «Casi todos comían» vale para el brazo `caza`.** Ficha, 294. Tapiada, el peso de las que abren sin comer sube del 6 al 20 %, y los dos mundos que ahí escapan por un camino nuevo (1025 y
  1047) lo hacen con dieta 0. Decir el brazo y el dato.
- **m7. 8.P5, «no escapa nadie».** `HALLAZGOS.md` 295. Con 0 de 8, el intervalo del 95 % llega al 32 %. Mejor «no escapó nadie», con el intervalo.
- **m8. Falta algo prometido.** La ficha (139-140) dice que se dará «qué pasa en los mundos que no escapan». Está en `informe.txt`, pero no en los resultados. Bastan dos líneas: en unos siguen topadas
  (1029, 1042, 1049), en otros ganan las que nunca lo estuvieron (1058, 1067) y en la 1038 abren sin defenderse más. De paso: los cotejos que se citan en la línea 330 están en `notas/`, fuera de
  git, y quien lea el repositorio no los encontrará.

## Comprobado y bien

- **Criterios sin retocar.** Último commit anterior a la tanda: `010efb0` (26-12, 20:52). Desde ahí, la ficha solo cambia en el estado, el resumen, dos añadidos fechados, los resultados, «cómo repetirlo» y las decisiones. Definiciones,
  criterios, tabla de veredictos y predicciones están igual, y también las cuatro herramientas y los tests. En `parametros.json` solo se añaden parámetros nuevos de `main`; los del archivo de las 02:57 no cambian.
- **Cifras.** Pasando los programas del autor por el `tar.gz` salen `informe.txt`, `mundos.csv` y `posterior.txt` idénticos. Con guiones míos coinciden: 79 semillas, 26 topadas, 25 que valen; C1 10/25; C2 10/15
  (p = 0,151); C3 8 a 0 (p = 0,0039; a dos colas, 0,0078); «hace falta» 7/25 (límite superior, 47,6 %); C4 6 a 0 (p = 0,016); los intervalos de Wilson y las tablas de descendencia. Son pruebas de signos exactas de una cola, como estaba escrito.
- **Semillas y parada.** La regla mira si el mundo se topa y si ya había abierto el 1 % al bifurcar, no si escapa. La única descartada (1023) tenía el 33 % abierto; si se contara, no cambiaría ningún veredicto. Las semillas empezadas se acaban siempre.
- **Dos tandas.** La primera no la mató la cola: paró por su propio límite de 98 minutos y dejó acabar lo que corría. Lo «empezado sin acabar» era solo el brazo `tapiada` de la 1047, que se hizo al empezar la segunda desde su
  estado guardado. La segunda estaba en la cola desde antes de empezar la primera. La saturación del Mac no influye: todo se cuenta en días simulados.
- **Clasificación.** «Escapa» y «por la caza» son las definiciones de antemano. Las 68 aperturas por la caza tuvieron ataque durante la etapa y tres muestras o más sin el gen.
- **Brazos.** `sinataque` cambia un solo parámetro, que el motor lee en cada tramo; hubo 0 comidos en los 8 mundos. `tapiada` mata solo a quien abre por la caza o por el camino débil, sin dar de comer a nadie, y lo hace en la muestra en que se le ve. Las
  parejas son de verdad: en los 18 mundos no copiados, las series de `caza` y `tapiada` son iguales hasta la primera muestra con muertos por tapiar, y se separan justo ahí.
- **Motor.** La rama no toca `js/` ni `index.html` respecto a `505e031`. Repetí la raíz de la semilla 1003 con el código de `e945405` (3,5 años): el archivo sale **idéntico, byte a byte**.
- **`npm test`** sobre una copia de `e945405`: 733 de 733. **Numeración:** 8.P1 a 8.P5 no existen en `origin/main` ni en ninguna otra rama. La fusión con `origin/main` no da conflictos.
- **Bibliografía:** lo que se dice de Lenski, Covert, Steinberg y Ostermeier, de Vos y Escondo y Ferguson coincide con las notas de cotejo. No he abierto los artículos.

## No comprobado

- Que nadie abriera los archivos de resultados entre las dos tandas. El programa no los analiza, pero estaban en el disco. Con la segunda tanda ya en cola y la parada automática, no habría cambiado nada.
- Los brazos `caza` y `tapiada` enteros con el motor ya fusionado: solo repetí una raíz, porque no cabían en 120 segundos. El autor dice haber repetido trozos de la 1047 y la 1067.
- Las cifras de `articulo-medida-nueva.txt` (los 18 mundos del artículo) y las de los pilotos.
- Si perder la fotosíntesis les costó algo a los linajes que cruzaron (M1): con lo guardado no se puede saber.

## Segunda pasada (commit aab7d7f)

**Fecha:** 2026-12-28, madrugada. **Veredicto: se puede fusionar.** Los 3 MEDIOS y los 8 MENORES están resueltos. Quedan 5 retoques de texto, todos MENORES, que no obligan a otra
pasada. El n1 conviene hacerlo antes de que alguien use el texto para el artículo.

### Mis hallazgos, uno a uno

«Ficha» es `REPLICA.md`; las líneas son las de `aab7d7f`.

| Hallazgo | Estado | Dónde |
|---|---|---|
| M1, el valle | **Resuelto** | Ficha 15-17, 286-307 y 350; `HALLAZGOS.md` 295-297; `IDEAS.md` 291-292; nota, «Conclusiones» y punto 2 de la propuesta |
| M2, qué se replica | **Resuelto** | Ficha 19 y 351-353; `HALLAZGOS.md` 286-287; `EXPERIMENTO.md` 18-19; `README.md` 43; nota |
| M3, separación entre genes | **Resuelto** | Ficha 337-341; `HALLAZGOS.md` 406-408; `IDEAS.md` 294-295; nota |
| m1, cifras del listón | Resuelto | Ficha 12-13 y 331-333; 8.P2 |
| m2, brazos copiados | Resuelto | Ficha 272-273 |
| m3, qué enseña C3 | Resuelto | 8.P2 |
| m4, pocas topadas | Resuelto | Ficha 269-270 |
| m5, máximos y finales | Resuelto | Ficha 333 |
| m6, comían, por brazo | Resuelto | Ficha 311-313 |
| m7, 8.P5 | Resuelto | `HALLAZGOS.md` 298 |
| m8, mundos que no escapan y referencias | Resuelto | Ficha 314-315 y 400 en adelante |

**60 o 61 de 68: no hay discrepancia.** Son dos criterios sobre las mismas aperturas: 61 venían de topadas con dieta de 1 o más, y 60, de topadas con un ataque de 2 o más. Las dos cosas a la vez, 59. La ficha da
las dos cifras. `HALLAZGOS.md` y la nota usan la del ataque, que no está inflada.

**La corrección de la 1025 es correcta.** La apertura directa es la misma en los dos brazos: día 3520, fila 172, de 5-1 a 17-1, ataque 0 y dieta 0. Es 880 días anterior a la primera muerte por tapiar (día 4400). Además parte
del sitio original de los genes, y la rendija exige haber vuelto en otro. En mi primera pasada tuve ese texto delante y no vi el error.

### MENORES nuevos

- **n1. Al texto propuesto para el artículo le falta decir de qué mundos habla.** Nota, punto 2 de la propuesta: «Los linajes que salieron, en cambio, casi siempre cazaban ya…». En ese apartado del artículo se entendería que son los
  tres mundos del artículo, y ahí no se guardó la dieta ni se ha hecho esa cuenta. Empezar por «En los mundos de la repetición».
- **n2. «Casi todos cazaban ya antes» cuenta aperturas, y las de un mismo mundo no son independientes.** Los 68 casos salen de 12 mundos, y dos de ellos (1003 y 1068) no escaparon por la caza. Mirando la apertura que más creció en cada uno de los 10 mundos que sí,
  cumplen 9 por el ataque y 8 por la dieta. La excepción pesa: en la 1035, que llegó al 76 % de escapadas, no lo cumple ninguna de sus 4 aperturas. La ficha la menciona (305). En 8.P4 bastaría añadir «(en 9 de los 10 mundos)».
- **n3. En el resumen de la ficha (16-17) no pone que el 0,98 y «casi todos cazaban ya antes» son posteriores a los datos.** Sí lo pone en 299-300 y en 8.P4. Añadir «(visto después)», como en la línea 13.
- **n4. El recuento de mundos por nacidos (19 y 6) también es posterior.** La ficha (299-300) solo marca así las salvedades 2 y 3. La mediana de 1,22 sí la daba el programa de antes; el recuento sale del apartado K, que es nuevo.
- **n5. La nota conserva una frase vieja que choca un poco con lo corregido** (líneas 50-53): pregunta si las cazadoras «crían menos», cuando la cuenta es de vivos, y dice que «parece que lo malo es el paso y no el oficio». Está marcada como exploración; con remitir
  a las salvedades de arriba basta.

No he visto frases que ahora digan de más en el otro sentido: donde se acota el valle, los textos dicen «no se ha medido», y no «no les costó nada». Las cifras son las mismas en la ficha, `HALLAZGOS.md`, `IDEAS.md`, `README.md`, la
ficha del 8 y la nota.

### Comprobado

- **Apartados K, L y M,** rehechos con un guion mío desde `mundos.tar.gz`: coinciden todas las cifras. **N:** coinciden las que ya había calculado en la primera pasada (copias, topadas al final, máximos y finales, dietas por brazo, intervalo de 0 de 8), y el
  párrafo de los 10 mundos que no escapan cuadra con sus series.
- **`informe.txt`, `mundos.csv` y `posterior.txt`** se rehacen idénticos con los programas de `aab7d7f`. El `tar.gz` no ha cambiado.
- **Criterios, tabla de veredictos y predicciones,** iguales que en `010efb0`: de aquella ficha solo se han quitado la línea de estado y una frase de «Cómo repetirlo». Las cuatro herramientas y los tests tampoco han cambiado.
- **Motor:** `js/` e `index.html`, iguales que en `505e031`. `origin/main` sigue ahí y la fusión no da conflictos.
- **`npm test`** sobre una copia de `aab7d7f`: 733 de 733.
- **Referencias:** lo que se dice haber leído de Covert, de Vos y Escondo y Ferguson coincide con las notas de cotejo.

En esta pasada no he repetido ninguna simulación, porque ni el motor ni las herramientas que simulan han cambiado. Lo que no pude comprobar en la primera sigue igual.
