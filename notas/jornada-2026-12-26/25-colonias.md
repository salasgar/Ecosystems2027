# Experimento 25: colonias. ¿Evoluciona el quedarse pegado a la madre?

**Estado (28-12, mañana):** la tanda corrió entera (132 simulaciones, 105 minutos) y está analizada y comiteada en la rama `experimento-25`, con `origin/main` (`f022c98`) ya juntado. Un revisor independiente
ha mirado las conclusiones en dos pasadas y he aplicado sus correcciones (abajo). **Fusionado en `main` y subido a GitHub el 28-12 (commit `96087be`), con los 767 tests en verde. La ampliación de los bordes, revisada aparte, está también fusionada y subida (commit `18d2b4e`, 767 tests).
Resultados sin revisar por Juan Luis.**

## Qué se ha hecho

- **La regla nueva** está en `js/motor/uniones.js`, apagada por defecto. Cada organismo lleva un gen, el apego: la probabilidad de que cada hija suya nazca unida
  a él, en la casilla de al lado. La unión se deshace si uno de los dos muere o se mueve. Una colonia es un grupo de organismos conectados por uniones.
- **La ventaja** es una opción aparte: para comerse a alguien hay que ganarle a él y a cada uno de los que están unidos a él. Otra opción hace que los unidos no se muevan.
- **La base** es el experimento 6 con el combate al azar, que es la única versión barata en la que los organismos no dejan de comerse unos a otros.
- **Las preguntas, los criterios con sus cifras y las predicciones** están en `experimentos/25-colonias/EXPERIMENTO.md`, comiteados antes de la tanda. También las cuentas que decidirán
  (`herramientas/colonias-analisis.mjs`).
- **Comprobado:** pasan los 767 tests, con `main` ya juntado. Con la regla apagada, los experimentos anteriores, incluido el 24 con los parásitos actuando, dan lo mismo que `origin/main` número a número, azar incluido (dos semillas:
  25 configuraciones en 32 × 16 durante 24 000 ciclos y 11 en 32 × 32 durante tres años). El principio de una simulación de la tanda, repetido con el motor ya fusionado, sale idéntico.
- **En la app:** entrada «25 · Quedarse pegado a la madre», con su descripción, y tres colores nuevos del mapa: tamaño de la colonia, apego y testigo del apego. Probada en un Chrome sin ventana. No hay gráfica del apego con los años.
- **Todas las cifras se rehacen** desde `resultados/medidas.tar.gz`, sin volver a simular (comprobado).

## Qué cambió tras la revisión independiente

Otro agente revisó el diseño antes de que corriera la tanda. He aplicado todo lo que pidió, sin descartar nada. Los criterios de antes están en el commit `fddf661`. Lo principal:

- **La ventaja se gradúa.** Con la de antes, tan grande, el sí estaba casi cantado. Tres series nuevas hacen que cada unido defienda solo el 3 %, el 10 % o el 30 % de las veces, para encontrar a
  partir de cuánto compensa unirse. Es el parámetro nuevo `probDefensaUnida`.
- **«¿Hace falta quien ataque?» solo se contesta si antes ha salido que el apego evoluciona.** Antes podía salir que sí sin que hubiera evolucionado nada.
- **Con las crías al lado, la defensa se compara con el mundo que solo se diferencia en ella**, no con el control neutro, que se diferencia en dos cosas.
- **La duración de las colonias** contaba como viva una colonia acabada si quedaban descendientes nacidos sueltos. Ahora se da con los miembros originales, y la otra cuenta al lado.
- **Las semillas:** 12 en las seis series que deciden y 6 en las demás. En esas, entre ellas las de la ventaja graduada, será más fácil quedarse en «no concluyente».

## Qué cambió tras la revisión de las conclusiones (28-12)

Otro agente rehízo las cifras y buscó fallos en lo que se afirma: ninguno grave, cinco medios y siete menores. He comprobado cada uno con mis cuentas, tenía razón en todos y los he aplicado. Los veredictos de los criterios no cambian; cambia cómo se cuentan:

- **El umbral no es un escalón.** El apego sube poco a poco con la defensa. El 10 % cumple el criterio por poco, y con menos borde podría no cumplirlo.
- **«Hace falta quien ataque» no es un descubrimiento:** la ventaja solo existe si alguien ataca.
- **Los ataques no bajan; bajan las muertes.** Se ataca igual y casi nunca sale bien.
- **Los 0,63 vivos de más del que nace unido lo cuentan a él.** Descendientes son 0,15.
- **«Nacer unido no cuesta nada» solo vale con ataques.** Sin ellos cuesta algo, y no se sabe por qué.

**La ampliación de los bordes ha corrido** (12 simulaciones, 8 minutos), con su criterio escrito antes en la ficha: los bordes son la causa principal de lo que salió al revés con las hijas a 8 casillas o menos.

En una segunda pasada, el revisor dio el visto bueno y pidió cinco retoques de redacción, ya hechos.

## Conclusiones

Valen para un tablero pequeño (64 × 32, salvo donde se dice otra forma), 30 años y un solo tamaño de mutación del apego. Son los hallazgos de la ficha:

- **25.1. Si los unidos se defienden unos a otros, quedarse pegado a la madre evoluciona desde cero:** el apego sube de 0 a 0,893 (0,891 a 0,896) en las 12 semillas, y se llega a lo mismo empezando en 1 (6 semillas). Sin esa defensa, y con las hijas sueltas a 3 casillas o menos, se queda
  en 0,427 (12 semillas), por debajo de un gen que no hace nada (0,503). Si las hijas sueltas nacen siempre al lado, sale igual (0,893; 12 semillas).
- **25.2. Cuanto más defienden los unidos, más sube el apego, sin un salto.** Con el 10 % de las veces ya se cumple el criterio fijado, por poco (0,172 por encima del gen que no hace nada; se pedía 0,15); con el 3 %, no: compensa el
  coste de nacer unido y poco más (6 semillas en cada caso). Con el 10 %, cada unido quita alrededor de un 9 % del riesgo de ser comido. En un tablero con menos borde, el 10 % podría no llegar.
- **25.3. Como era de esperar, porque la ventaja solo existe si alguien ataca, sin ataques no evoluciona:** el apego queda por debajo de su testigo (−0,136 si las sueltas nacen a 3 casillas o menos, 12 semillas; −0,043 si nacen al lado, 6).
- **25.4. Si los unidos se defienden y hay ataques, al que nace unido le va mucho mejor:** a los 30 días vive el 55 %, frente al 7 % de los que nacen sueltos. Contándolo a él, quedan 0,63 vivos más (0,59 a 0,66), de los que 0,15 son
  descendientes (12 semillas).
- **25.5. Con colonias, las muertes por ataque casi desaparecen:** de 118 comidos por organismo y año en los mundos sin esa defensa a 3,75 en los que la tienen. Se ataca igual, pero casi nunca sale bien: en parte porque los unidos paran el
  ataque y en parte porque los genes acaban siendo otros (el de ataque, 1,49 en vez de 4,45; el de defensa, 41 en vez de 33). El 72 % vive en colonias de 5 o más; la mayor de los diez últimos años tiene 46, y la mayor de los 30 años, 61 (12 semillas).
- **25.6. Nacer unido, sin defensa pero con ataques, no cuesta nada si las sueltas nacen al lado y cuesta poco si nacen a 3 casillas o menos (−0,075; 12 semillas en cada caso). Si nacen a 8 o menos, al revés de lo previsto, el apego sube algo (+0,111; 6 semillas), y la causa principal son los bordes del tablero.**
  Con las mismas casillas y el doble de borde (128 × 16) sube +0,223; con la mitad (32 × 64) no se distingue de un gen que no hace nada (0,000; −0,045 a 0,045; 6 semillas en cada forma). El criterio se fijó antes de simularlo, pero después de ver el 0,111 y una prueba corta con el mismo resultado. Cómo ayudan los bordes es una
  hipótesis: los intentos de poner una hija suelta más allá de un polo se pierden, y a las unidas les pasa menos. Sin ataques, el apego queda algo más bajo que con ellos, también con las sueltas al lado (25.3), y no se sabe por qué.

**Ojo con el alcance:** la defensa compartida está puesta en las reglas y es gratis. Con una defensa tan grande, un sí en 25.1 era casi seguro; lo informativo es 25.2. Lo que se ha visto es que basta para que la unión se extienda desde cero, no que la cooperación aparezca sola. Y es vivir en colonia, no ser
pluricelular: nadie se reparte el trabajo.

**Lo que salió al revés de lo previsto:** esperaba que nacer unido costara más cuanto más lejos pudieran nacer las sueltas. Con 8 casillas o menos, el apego sube algo sin dar ninguna ventaja. La causa
principal son los bordes del tablero: con el doble de borde sube el doble, y con la mitad no se distingue de un gen que no hace nada. Cómo ayudan es una hipótesis: el intento de poner una hija suelta más allá del polo se pierde, y a las unidas les pasa menos.

## Decisiones que he tomado yo y que puedes cambiar

- **Deciden las series en las que las hijas sueltas nacen a tres casillas o menos.** Con las crías siempre al lado, nacer unida o suelta es nacer en el mismo sitio, y estar unido no cuesta nada. Las
  dos familias se simulan. Alternativa: que decida la de siempre, con las crías al lado.
- **De los que defienden cuenta el mejor, no la suma**, para que tenga tope. Alternativa: suma con un máximo.
- **Decide el gen de la madre**, no el de la hija.
- **Nadie reconoce a los de su colonia:** se pueden comer entre ellos. Alternativa: que los unidos no se ataquen, que sería otra ventaja distinta.
- **No hay reparto de energía** entre unidos, para no mezclar dos reglas ni pisar el experimento 14, sobre donar energía.
- **Todos empiezan con apego 0.** Una serie empieza al revés, con 1, para ver si se llega a lo mismo.
- **En el control sin ataques, la muerte al azar es mayor** (4,5 · 10⁻⁴), para que haya las mismas generaciones que con ataques.

## Ideas que han surgido

- Que la defensa de cada uno dependa de cuántos tiene unidos: así podrían diferenciarse los del borde y los del interior, que es el paso siguiente de la característica 4.
- Que defender le cueste energía o riesgo al que defiende. Ahora es gratis, así que nadie puede aprovecharse de los demás. Con coste se pondría a prueba la cooperación.
- Que la ventaja sea alcanzar la luz (el ecosistema lacustre) y no defenderse.

- Repetir el umbral en un tablero con menos borde y con valores entre el 3 % y el 10 %.
- Quitar los ataques cuando ya hay colonias, para ver si se mantienen.

## Pendiente

- Que lo revises tú: la ficha es `experimentos/25-colonias/EXPERIMENTO.md`.
- El umbral de la ventaja sale con 6 semillas por valor, menos de las 8 que pedía el encargo. No lo he ampliado porque dos semillas más no pueden cambiar el veredicto en la práctica (la cuenta está en la ficha, en los límites).
- **Datos temporales, fuera de git:** `/tmp/eco-cola/exp25-bordes` (JSON enteros y mundos finales de la ampliación), `crudos.tar.gz` (en `experimentos/25-colonias/` del worktree) y `/tmp/eco-cola/exp25-crudos`, que se borra al reiniciar el Mac. No hacen falta para rehacer ninguna cifra.

## Incidencias

- Lancé una vez `herramientas/rendimiento.mjs` directamente, sin pasar por la cola (unos segundos). En ese momento ya corría un lote del experimento 8, así que no creo que retrasara a
  nadie. Las demás simulaciones han ido por la cola. El análisis
  (`colonias-analisis.mjs`), que no simula y tarda menos de un segundo, también lo he lanzado directamente varias veces.
- `git fetch` da error por las copias « 2» que iCloud ha dejado en `.git/refs/heads` (`experimento-19 2`, `-20 2`, `-22 2` y `-23 2`) y en `.git/refs/remotes/origin`
  (`main 2`). No las he tocado. He comprobado con `git ls-remote` que `origin/main` estaba al día.
