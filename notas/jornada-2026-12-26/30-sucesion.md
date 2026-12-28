# Experimento 30: sucesión ecológica en tierra nueva

**Estado (28-12):** terminado. Tanda hecha y analizada (36 series, 432 simulaciones, 12 semillas en todas), conclusiones revisadas por otro agente en dos pasadas y **fusionado en `main` y subido el 28-12-2026 (commit `6264232`)**, con 812 tests en verde. Sin revisar por Juan Luis.

## Qué se ha hecho

- **La regla nueva** (`js/motor/suelo.js`, apagada por defecto). Cada casilla tiene una cantidad de suelo. La roca suelta un poco por ciclo, y quien muere deja en su casilla el 90 % de lo que cogió en vida.
  Cada organismo hereda cuánto suelo pide. El suelo no da energía: deja aprovechar más luz. Pedir cuesta, se encuentre o no.
- **No hay «líquenes» ni «árboles» en el código**, solo ese número. Llamo «los que piden mucho» a los que en la roca pelada gastan más de lo que ganan: es un corte que sale de las reglas.
- **El montaje:** una franja vieja con suelo y organismos de todos los valores, y a los dos lados roca pelada sin nadie. La frontera va de polo a polo y las filas de los polos no se miden.
- **21 series, 180 simulaciones** al principio (`series.json`; el 27-12 pasaron a 36 y 432): la principal; sin restos de los muertos; con el suelo ya hecho; pedir no sirve; los que piden mucho con los que piden poco, sin ellos y con unos que
  no dejan suelo; cuatro valores más de lo que dejan los muertos; y una población asentada a la que la lava le borra parte del tablero.
- **La ficha**, con criterios y predicciones: `experimentos/30-sucesion-ecologica/EXPERIMENTO.md`, en la rama.

## Qué cambió con la revisión

El informe está en `revisiones/diseno-30.md`. Acepté casi todo:

- **Quité la serie en la que pedir ni cuesta ni sirve.** Decía que no por construcción: yo la había presentado como sustituta de la regla apagada y no controlaba nada. El control del azar es el gen testigo.
- **«Abrir la puerta» exige ahora ir más deprisa y además llegar antes.** Yo lo decidía solo con la velocidad, que no cuenta lo que los primeros estorban al principio.
- **En las series sin los primeros se siembra la mitad**, para que solo cambie que estén o no.
- **Se guardan histogramas por franja**, para poder repetir las cuentas con otro corte. Además: un «no» exige que el sistema ya no cambie, hay un margen del 20 % para la cuenta r/(1 − f), y las series que deciden van delante.
- **Añadí por mi cuenta una serie** en la que los primeros ocupan el sitio pero no dejan suelo. Separa las dos cosas que hacen.

De lo que propuso, **no he seguido** dos detalles:

- Dejar `no-sirve` para el final: la pongo a la mitad, porque es el control que pedía el encargo.
- Que «abrir la puerta» use la cota de la peor simulación: en vez de eso, la franja es fija y quien no llega solo cuenta para lo que esa cota permite decir.

Que la cola llegue a tiempo no depende de mí.

## Ampliación del 27-12, por la bibliografía

En el modelo de Koffel y otros (2018) hay especies tardías que no entran en la roca si son pocas y se mantienen si son muchas. En mis pilotos los que piden mucho tenían siempre al lado una franja vieja que les mandaba crías.
Para separar las dos cosas he añadido 12 series, con la predicción comiteada antes de simular ninguna (commit `6d2fc5d`):

- **Colonos sin franja vieja:** 12 sueltos, o medio tablero, en roca pelada; y 12 sueltos donde los que piden poco llevan de 2500 a 20 000 ciclos haciendo suelo.
- **Franja vieja borrada** cuando los que piden mucho ya han entrado: ¿siguen solos?

En la roca pelada no puede quedar nadie, sean pocos o muchos: es una cuenta de las reglas, porque mueren antes de poder criar. La frase «entran solos» de abajo hay que leerla como «entran sin los primeros, empujados
por la franja vieja de al lado». He subido todas las series a 12 semillas: quedaron en 33 series y 396 simulaciones.

**Otra revisión, el mismo día** (`revisiones/diseno-30-ampliacion.md`). La acepté entera. En roca pelada, pocos y muchos dan cero por las reglas, así que eso no contestaba a la pregunta de Koffel. He añadido:

- 1440 colonos en vez de 12 donde los que piden poco llevan 5000 ciclos, que es donde ser muchos puede cambiar el resultado. Predigo que se mantienen, y no estoy seguro.
- La franja vieja borrada en el ciclo 5000, cuando casi no han entrado. Si pierden terreno, es que los empujaba la franja.

Son ya **36 series y 432 simulaciones**. Si el Mac va como el sábado por la noche no caben en los 88 minutos: faltarían las últimas (`borrada-0.7`, `restos-0.95`, `lava`), y basta con volver a encolar la misma orden, que salta lo hecho.

## Conclusiones

12 semillas en cada caso. La ficha tiene las tablas, los intervalos y las predicciones una a una.

**Lo medido, con los criterios de antes de simular:**

- **Lo pedido se releva en 12 semillas de 12, pero el veredicto formal es «no concluyente».** Primero ocupan la roca los que piden 0,13 y unas 22 vidas después son mayoría los que piden mucho. El control que fijé (un gen que no hace nada) también cambió en 9 de 12, y admitía 3. Con una lava sobre un tablero ya asentado,
  el mismo criterio da que **sí** (12 de 12, y el control en 1 de 12), pero no es una prueba más fuerte: esa serie dura 80 000 ciclos y la principal, 150 000. Con la principal cortada a los 80 000, el criterio también habría dado que sí (control, 3 de 12; mirado después).
- **Cuánto se pide al final lo decide cuánto dejan los muertos**, y sigue la cuenta que hice antes de la tanda, sin pasar del tope que pone la luz (margen del 20 %; si queda el 95 %, aún subía al acabar). Los que piden mucho son mayoría si queda en el suelo más de un punto entre el 70 y el 80 % de lo cogido.
- **Los primeros ayudan según a quién.** A los que piden 0,9 o más les adelantan la llegada (hasta 1,96 veces); con 0,7 no es concluyente y con 0,5 da igual (algo más tarde, dentro del margen).
- **Lo que ayuda es su suelo.** Si ocupan el sitio y no dejan suelo, los siguientes no pasan. Probado con los que piden 0,7 y 1,1.
- **Con poco suelo hecho, ser muchos decide:** 12 colonos se instalan en 1 semilla de 12 y 1440 en las 12.
- **Una vez dentro, siguen solos** aunque se borre la tierra vieja; si se borra cuando acaban de entrar, pierden terreno en 11 de 12 (probado solo con los que piden 1,1).
- **No hay grupos separados:** el cambio es gradual.

**Predicciones falladas:** que los segundos solos fueran siempre al menos el doble de despacio (solo con 1,1 y 1,3); que los primeros estorbaran con 0,5; que con 0,7 y 0,9 estorbaran al principio y ayudaran después; y que el criterio principal diera que sí.

**Hipótesis, sin comprobar:** el gen testigo cambia tanto porque viaja con los linajes que se relevan (mirado después: cambia en 39 de 60 simulaciones con primeros y segundos, y en 10 de 60 con los segundos solos, con las mismas 12 semillas). En contra: a los 80 000 ciclos cambia en 3 de 12 en la serie principal y también en 3 de 12 donde no hay relevo. Detrás de los primeros, todos avanzan al ritmo al que ellos hacen suelo.

**Un fallo mío, ya corregido.** El programa del informe usaba el puesto de cada semilla como corte de «pedir mucho», así que ninguna se medía con el de 0,4. Se vio al leer el primer informe (relevo en 1 de 12 con lo pedido subiendo de 0,13 a 1,09). Los datos estaban bien y no ha hecho falta simular nada otra vez. Al rehacerlo cambiaron estos veredictos: el principal (de NO a no concluyente), el de la lava (de «no en este plazo» a SÍ), los dos sobre si ayudan los primeros y su suelo (de no concluyentes a los de arriba) y con qué valores son mayoría los que piden mucho. Los demás quedaron igual.

**Ojo con el alcance:** que en la roca pierda quien pide mucho está puesto en las reglas, y buena parte de esto ya se conocía (Connell y Slatyer 1977, Koffel y otros 2018). Es más una reproducción con reglas simples que un descubrimiento.

## Decisiones que he tomado yo y que puedes cambiar

Todas de Claude, sin revisar por Juan Luis. La tabla completa está en la ficha.

- **He dejado el criterio principal en «no concluyente»** en vez de cambiarlo después de ver los datos. La explicación va aparte, marcada como posterior.
- **He añadido a la app** tres colores (lo que pide cada uno, su testigo y el suelo de la casilla). El mapa empieza por el primero.
- **La roca vacía no acumula suelo.** Si lo acumulara sola, con el tiempo no harían falta los organismos.
- **Suelo como materia que da la vuelta, no como energía.** Lo otro se parece al experimento 28.
- **Todos los organismos iguales salvo en lo que piden**, sin moverse ni atacar y con luz uniforme.
- **«Abrir la puerta» se decide con la velocidad y con la llegada a la franja 5** (de 25 a 30 columnas de la tierra vieja). Con otra franja el veredicto podría cambiar; se da también con la 3, la 4 y la 6.
- **La regla apagada no puede ser un control de esta tanda**, porque sin ella no hay tierra nueva.

## Ideas que han surgido

- Que se coja también del suelo de las casillas vecinas, como las raíces. Un organismo que pide mucho podría vivir de lo que dejaron los de al lado.
- Incendios que borren trozos al azar. ¿Se mantienen para siempre los que piden poco?
- Ataque del experimento 6 sobre tierra nueva: ¿llegan los que comen a otros después que los que piden mucho?
- Que la cría herede parte del suelo del padre, como una semilla con reservas.

## Pendiente

- **Los datos crudos no están en git:** `experimentos/30-sucesion-ecologica/crudos.tar.gz` (86 MB) en el worktree del 30, y `/tmp/eco-cola/exp30-crudos`, que se pierde al reiniciar. Antes de borrar el worktree hay que mover el primero.
- Siguiente experimento: cuántos colonos hacen falta según el suelo que haya, y el relevo con un control mejor.

## Comprobado y sin comprobar

- **Comprobado:** 812 tests. Con la regla apagada, 19 archivos de parámetros con 3 semillas dan lo mismo que `main` (`3d7b8d5`) en todo el estado guardado (tablero de 32 × 16, 9000 ciclos). Con la regla encendida, después de juntar `main`, 5 simulaciones de la tanda se repiten igual en sus primeros 12 000 ciclos.
  Con uniones, luz por zonas, cromosoma, parásitos, sexo o rutas a la vez, la contabilidad cuadra y guardar y cargar da lo mismo (una semilla, 3000 ciclos). La app abre el experimento, sin errores, en un Chrome sin ventana.
- **Sin comprobar:** si la regla apagada hace más lento el motor; y la app en un móvil o en otro navegador.
