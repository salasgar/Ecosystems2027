# Réplica de la «puerta trasera» del experimento 8

## Estado

**Terminada, revisada en dos pasadas por un agente independiente (0 graves; todo corregido) y fusionada en `main` y subida el 28-12-2026** (`922bfc8`; 733 tests en verde). El motor y la web no cambian. No corre nada mío. Sin revisar por Juan Luis.

Los datos de los 25 mundos están en `experimentos/08-cromosoma-circular/replica-puerta-trasera/resultados/mundos.tar.gz`. Sin comprimir hay otra copia en `resultados/mundos/` del worktree `experimento-8-replica`, que git no guarda. Los estados intermedios de
`/tmp/eco-cola/exp8pt` eran temporales y ya no están: el programa los borra al acabar cada mundo.

## Qué se ha hecho

- Rama `experimento-8-replica`, worktree `.claude/worktrees/experimento-8-replica`, desde `origin/main` (`571a5e5`).
- La ficha con el plan: `experimentos/08-cromosoma-circular/replica-puerta-trasera/REPLICA.md`.
- `herramientas/puerta-trasera-medida.mjs` sigue todos los linajes cada 10 días y anota cuáles escapan del tope y por qué camino.
  `puerta-trasera.mjs` simula, `puerta-trasera-analisis.mjs` aplica los criterios y `puerta-trasera-genealogia.mjs` pasa la misma medida
  a los mundos ya guardados del artículo. Tests en `tests/puerta-trasera.test.js`. El motor no se ha tocado.
- Con la semilla 1 del artículo, el motor de hoy da la misma población muestra a muestra (comprobado en los tres primeros años).

## Conclusiones

**La puerta trasera existe, pero ni se ha demostrado que sea la salida habitual ni que haga falta.** Con los criterios escritos antes de simular:

- **Existe: sí.** En 10 de 25 mundos topados (del 23 al 59 %) se escapa pasando por la caza.
- **Tapiarla cambia algo: sí.** Escapan 15 de 25 con ella abierta y 7 de 25 tapiada; en 8 mundos solo con ella abierta y en ninguno al revés (p = 0,004). Con listones del 10 o del
  20 % en vez del 5 % fijado no es significativa (más abajo).
- **Es la habitual: no demostrado.** 10 de los 15 escapes (p = 0,15). Los otros 5, sin dejar de ser plantas, aunque casi todas esas plantas comían presas (con la puerta abierta).
- **Hace falta: no demostrado.** Tapiada sigue escapando el 28 % (de 14 a 48 %).
- **Otro oficio o un valle: con la regla escrita, un valle; pero no se ha medido si a los linajes que cruzaron les costó algo.** Contando a todos los que pierden la fotosíntesis, la etapa deja menos organismos vivos a los diez días (ellos
  incluidos) que quedarse topada: 24 de 25 mundos, mediana 0,91. Lo caro es la entrada (0,23). Las tres salvedades, con el mismo peso: contando solo los nacidos es al revés (1,22; las cazadoras crían más y mueren más);
  donde se escapa por la caza la mediana es 0,98; y casi todos los que cruzaron cazaban ya antes (60 de 68 aperturas, en 9 de los 10 mundos, venían de topadas con un ataque de 2 o más; en la 1035, ninguna). Las dos últimas son posteriores a los datos.
- **Del artículo solo se comprueba la salida del tope,** con los parámetros de las 02:57. No la convivencia, ni los linajes duraderos de cazadores, ni los parámetros de las 02:23.
- **Predicciones:** cinco acertadas y una fallada (se topa un tercio de las semillas, no la mitad).

**Lo más flojo, visto después de mirar:** con listones del 10 y del 20 % de la población en vez del 5 % fijado, la diferencia al tapiar no es significativa; con el 1, el 2 y el 40 %, sí. La mitad de los escapes por la caza
son pequeños (del 6 al 13 % de la población).

**Una pista floja, también posterior:** en los 15 escapes con la puerta abierta, los de la caza mueven el gen de la fotosíntesis y parten de genes a 4 letras o más; los directos mueven el de la defensa y parten de genes a 2. No la cumplen un mundo del artículo ni varios
casos de estos datos (1038; 1025 y 1047 tapiadas; aperturas de la 1003 y la 1068).

Lo que salió al preparar la medida, con los mundos del artículo (la segunda versión del artículo ya lo recoge en parte):

- **El artículo tiene un punto ciego.** Solo mira si se mueve el gen de la fotosíntesis. También se escapa del tope moviendo el de la
  defensa, y una planta puede hacerlo sin dejar de serlo.
- **En sus propios datos hay un cuarto mundo topado que escapó, y fue sin pasar por cazadora:** el de las 02:57, semilla 8. En el año 4,6 el 94 % eran
  plantas topadas; en el 8,1, el 92,6 % eran escapadas, todas sin dejar de ser plantas.
  (No digo «sin cazar»: tenían un ataque bajo, de 1,1 a 1,8, y aquellas corridas no guardaron cuánto comían.) Los otros tres salen como dice el artículo.
- O sea: en sus mundos la puerta trasera explica 3 de 4 escapes, no 3 de 3. Esto está visto después de mirar: es exploración.

- **El umbral de «vive de la luz» del artículo es el del ecuador, y sus mundos tienen menos luz hacia los polos.** Con el umbral de cada fila,
  en sus 18 mundos escapan los mismos cuatro y por los mismos caminos, así que la historia aguanta. Sí cambian cifras: en 02:57 semilla 1, las
  escapadas pasan del 92 al 85 %. Y los cazadores estaban contados de menos: en 02:57 y 02:23, entre el 15 y el 96 % de quienes atacan
  y no pueden vivir de la luz donde están figuraban como plantas (los porcentajes altos, en mundos con pocos cazadores).
- **¿Dejan las cazadoras menos vivos que las plantas topadas?** (Vivos a los 40 días, contándose ellas; no son crías.) En los tres mundos del artículo que escaparon cazando, por cada descendiente vivo a los 40 días
  que deja una topada, una cazadora asentada deja 1,05, 1,13 y 0,77; las que llevan menos tiempo sin el gen (menos de 120 días), 0,37, 1,06 y 0,46. Son tres mundos y
  datos de exploración. Lo que vale es la medida de la réplica, con las tres salvedades de arriba («Otro oficio o un valle»).

## Decisiones que he tomado yo y que puedes cambiar

- Cada semilla se simula hasta que la mitad de la población está topada, y ahí el mundo se divide en tres copias iguales (alternativa:
  comparar mundos enteros con y sin ataque; la mayoría no tiene tope y no contestaría nada).
- Además de apagar el ataque hay una copia con la **puerta tapiada**: siguen los cazadores, pero la herramienta mata a quien pasa de cazadora
  a planta con más techo. Apagar el ataque quita a la vez la puerta y el motivo para salir, así que solo no decide (alternativa: quitarla).
- Solo cuenta como escapada la planta que tiene de verdad más defensa que el techo de su antepasada (alternativa: la que podría tenerla).
- El mundo sin ataque se corre solo en las semillas 1001 a 1024, porque no decide el veredicto; lo ahorrado va a más mundos (alternativa: en todas).
- Un solo juego de parámetros, el de las 02:57, y más semillas (alternativa: repartir con el de las 02:23).

- **Tras una revisión independiente** (hacia las 12:30, antes de simular) he aceptado las cinco correcciones y las tres menores; la tabla está
  en la ficha. Lo principal: los veredictos negativos piden pruebas y no solo falta de datos, se va a por 25 mundos topados aunque hagan
  falta dos tandas (unas 3 horas en vez de las 2 del encargo; alternativa: quedarse en una, con la mitad de mundos), nada se analiza a
  medias, y se guarda cuánto comían las plantas que escapan. No he descartado nada. En lo de la comida he ido algo más lejos de lo
  pedido: además del ataque se mide la energía sacada de presas, porque tener ataque no es lo mismo que comer.

- **Tras la auditoría** (20:45, antes de simular): el umbral de planta es el de la fila de cada uno; el techo sigue siendo una propiedad del cromosoma, calculado con la fila de más
  luz, para que mudarse de latitud no abra ni cierre nada (alternativa: techo también por fila). Hay un camino nuevo, «por latitud», para quien solo dejó de
  cubrir gastos por estar lejos del ecuador: ni se tapia ni cuenta como caza (alternativa: contarlo como camino débil y tapiarlo).
- Se guarda la latitud de cada grupo y los que están en las filas del borde, por si los polos hacen de refugio, y los descendientes de cada
  grupo. Nada de eso decide el veredicto; cómo se leerá lo de los descendientes está escrito en la ficha antes de simular.
- El brazo sin ataque **sí está emparejado** con los otros dos: los tres salen del mismo mundo guardado. No he cambiado esa prueba.

## Ideas que han surgido

- La vía directa consiste en que la planta lleve un rato dos copias del gen de la defensa. Encaja con el experimento 18: con la regla
  `suma`, donde las copias se suman, esa vía debería ser más fácil y la puerta trasera menos necesaria.
- Medir cuánto vale la defensa que ya se tiene en el momento del tope. En la semilla 8 era muy baja (menos de 2), así que cambiar de sitio
  el gen costaba poco; en las que salieron cazando ya estaba cerca del techo. Quizá eso decide el camino.

- Tres experimentos cortos, apuntados en `IDEAS.md`: deshacer al nacer las mutaciones con las que se dejan menos vivos (Covert y otros, 2013), hacer varias copias de cada mundo cambiando solo el azar, y ver si la distancia entre los genes
  influye en el camino. Y un cuarto, tras la revisión: medir qué les cuesta perder la fotosíntesis a quienes ya cazaban antes.

## Pendiente

1. Los cambios del artículo, abajo: no los he hecho yo.
2. **Para Juan Luis, sin decidir:** si el techo se calcula con el umbral de la fila con más luz (como ahora: es una propiedad del cromosoma) o con el de la fila de cada uno (cambiaría al mudarse). Y si
   `poblacionArranque`, cuando hay cadena trófica, cuenta todos los organismos (como ahora) o solo las plantas; esto no afecta a la réplica.

## Propuesta de cambios para el artículo (no lo he editado)

Sobre la segunda versión:

1. **«Tres salidas pasando por la caza» y «Qué se puede concluir»:** añadir la comprobación. Texto posible: «Después se simularon 25 mundos nuevos con plantas topadas y criterios escritos antes. En 10 se salió pasando por la caza y en 5, sin
   dejar de ser planta. Al impedir la vuelta desde la caza salieron 7 en vez de 15. La puerta trasera existe y ayuda, pero no se ha demostrado que sea la salida habitual ni que haga falta». Conviene añadir que «salir» es que lo logre el 5 % de la población, y que con un listón del 10 o del 20 % la diferencia entre 15 y 7 deja de ser significativa.
2. **«¿Por qué cazando?»** dice que no se ha medido. **Sigue sin medirse para los linajes que salieron.** Lo que hay es de todos los que pierden la fotosíntesis: al principio les va mucho peor que a las plantas topadas (0,23 vivos a los diez días por cada uno de una topada, contándose
   ellos), y cuando ya se han asentado como cazadores, casi igual (0,99). Pero casi todos los que salieron cazaban ya antes de perderla. Texto posible: «A la mayoría de los que pierden la fotosíntesis les va mal enseguida. En los mundos de la repetición, los linajes que salieron casi siempre cazaban ya cuando todavía eran plantas, y no sabemos si perderla les costó algo» (así, sin quitar «en los mundos de la repetición»: en los del artículo no se guardó cuánto comían).
   **No escribir «es cruzar un valle»** sin esa salvedad.
3. **El párrafo de Avida** se queda como está, en semejanza: la réplica no la prueba. Convendría citar también a Steinberg y Ostermeier (2016) y a de Vos y otros (2015): cambiar lo que se selecciona saca de un atasco; allí lo cambia el investigador y aquí,
   el linaje al cambiar de oficio.
4. **«Y una sin dejar de ser planta»:** no se guardó si comían. En la réplica casi todas las que salieron así con la puerta abierta comían presas: solo el 6 % abrió sin comer (el 20 % con la puerta tapiada).
5. **«Qué ha cambiado en esta versión»:** la repetición ya está hecha para la salida por la caza. **No comprueba la convivencia** de las tres formas, ni los linajes duraderos de cazadores, ni la salida con los parámetros de las 02:23; esa frase habría que partirla.
6. **«Límites»:** la réplica usa los mismos parámetros de las 02:57 y la misma tabla de claves, así que esos dos límites siguen en pie.
