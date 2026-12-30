# Revisión de las conclusiones del experimento 26 (¿evoluciona el trueque?)

- **Fecha:** 2026-12-28, 16:42-16:50
- **Commit revisado:** `64bd454` (rama `experimento-26`), con la nota del autor del árbol principal sin comitear
- **Veredicto:** se sostienen con matices que hay que escribir. **Se puede fusionar con estos cambios** (lista al final). Todos son de texto: no hace falta simular nada.

«Ficha» es `experimentos/26-trueque/EXPERIMENTO.md`; «nota», `notas/jornada-2026-12-26/26-trueque.md`; «app», `experimentos/26-trueque/descripcion.html`. Todas las cuentas de aquí son mías, con un guion propio sobre los 198 JSON, salvo donde se dice otra cosa.

## GRAVE

**G1. «No aparece quien transporte: cada uno va a buscar lo que le falta» no se ha medido con huecos, y las cifras que lo matizan no se cuentan.**
Ficha:8, 341-342 (26.5) y 355; `HALLAZGOS.md`:579-580; app:15; `IDEAS.md`:24 y 1153-1154; nota:46.
- Con el tablero lleno se sostiene: a distancia 3 o más se hace el 0,05 % de los tratos.
- Con huecos no hay ningún criterio sobre transportistas. La propia ficha avisa (100 y 158) de que sus medidas no prueban que los haya. Tampoco prueban que no los haya.
- La ficha define «Reventa» y «Cuánto aporta el trueque» (99-101) y luego no da sus resultados con huecos. Son: **el 89 % de los tratos se hace dentro de una misma zona**, donde uno de los dos da el mineral que allí escasea; el 51 % se hace a distancia 3 o más; y el trueque aporta, como mucho, **el 42 % del mineral escaso que piden las crías**. Con eso no se puede decir que «cada uno va a buscar lo que le falta».
- Las «46 veces» comparan lo que cruza a pie con lo que cruza *en un trato entre zonas*. No cuentan lo que uno pasa a pie y cambia después al otro lado: hasta unas 154 000 unidades al año, frente a unas 725 000 netas que entran a pie (como mucho un 21 %; es una cota, porque incluye tratos que se deshacen). Además, el 46 es solo de contraste 0,8; con 0,4 son 9,9 veces.
- Comprobación mía, pequeña (una semilla, 60 días desde el mundo final de `huecos`, 3112 organismos): el 74 % cruza alguna vez, y quien más cruza da más veces el mineral escaso (correlación 0,61; en `huecos-nada`, 0,34). Los que dan casi solo el escaso son un 11 %, y en el control un 10 %. O sea: se lleva mineral de un lado a otro y se cambia allí, pero no he visto un grupo aparte que se dedique a eso.
- Ficha:355 dice que Johanson y otros «se parece a lo de aquí: con huecos, cada uno va a por lo suyo». Según `bibliografia-pendientes.md`:209, con paso libre aquellos agentes llevan la fruta a una zona neutral *para cambiarla*. Es lo contrario.
- **Corrección propuesta para 26.5:** «Con el tablero lleno no hay cadenas que lleven los minerales tierra adentro. Con huecos, casi todo cruza la frontera a pie (46 veces más que por trueque, con contraste 0,8), y se corre igual o algo más si los tratos no mueven nada. Pero parte se cambia después al otro lado: el 89 % de los tratos se hace dentro de una zona, y el trueque aporta como mucho el 42 % del mineral escaso de las crías. No se ha medido si alguien se especializa en eso.» El mismo cambio, abreviado, en los demás sitios. Quitar «no aparecen transportistas» de la app y de la nota.

## MEDIO

**M1. Que la ventaja está puesta por las reglas no se dice en los hallazgos ni en la app.** `HALLAZGOS.md`:569-571, app:42, `IDEAS.md`:24.
La ficha (60 y 239) y la nota lo dicen bien. `HALLAZGOS.md` y la app solo reconocen dos consecuencias (sin contraste no hay tratos; con el tablero lleno se quedan en la frontera). *Añadir:* «La ventaja de cambiar y el acto de cambiar están en las reglas: el resultado dice que esa ventaja basta para que la disposición suba desde cero, no que el comercio aparezca de la nada».

**M2. El 0,75 no siempre se da como interpolado, y su intervalo parece más de lo que es.** Ficha:7, 261 y 297 («es 0,75»); nota:43.
Entre 0,7 (exceso −0,150) y 0,8 (+0,159), con 12 semillas cada uno, no se ha simulado nada. El intervalo [0,742; 0,757] solo recoge el azar entre semillas y da por hecho que entre los dos puntos va una recta. En `HALLAZGOS.md` y en la app está bien. *Corrección:* en 7 y en la nota, «entre 0,7 y 0,8 (0,75 si se unen con una recta)»; en 261, añadir que el intervalo no incluye el error de suponer una recta; en 297, «está entre 0,7 y 0,8».

**M3. El 8 % y el 25 % más de crías se atribuyen enteros al trueque.** Ficha:343 (26.6), `HALLAZGOS.md`:581, app:41, nota:47.
Cuando los tratos no mueven nada ya se cría más en la frontera: 2,7 % en F y 7,1 % en la primera columna. Lo que añade el trueque son **5,3 puntos [4,7; 5,8]** en F y **18,3 puntos [17,4; 19,2]** en la primera columna, y la segunda **pierde** 7,8 [7,1; 8,4]. La ficha da el control en 267 y 326, pero no en el hallazgo. En la app y en la nota no aparece, y en la app no queda claro que el 25 % también se miró después. *Corrección:* dar las dos cifras y decir que la segunda columna pierde.

**M4. 26.3 generaliza en la negrita y lee una diferencia que no hay.** Ficha:338-339 y `HALLAZGOS.md`:576-577.
- «Donde aparece, también se mantiene, y donde no, tampoco» sale de dos contrastes, 0,6 y 0,8. Donde podría depender del punto de partida es cerca del umbral, y ahí no se ha probado. *Corrección:* «Con contraste 0,8 aparece y se mantiene; con 0,6, ni una cosa ni la otra».
- «Lo que se mantiene supera a su testigo en 0,127, algo menos de los 0,15» sugiere que mantenerse es más débil que aparecer (0,159). La diferencia entre los dos excesos es −0,032 [−0,092; 0,028]: no se distinguen. Viene del testigo (0,475 saliendo de 0; 0,528 saliendo de 1), que aún no ha llegado a 0,5. Sobre 0,5, el orden es el contrario: 0,133 y 0,155. Los dos veredictos están bien aplicados y no se tocan. *Añadir* que el «sí» de la 1 pasa el corte por muy poco (0,159 [0,111; 0,206]) y que la diferencia con la 5 cabe en el azar.

## MENOR

1. Ficha:283, precio: el 0,47 [0,35; 0,60] es de todo el tablero, y el 99,95 % de los tratos se hace en las dos primeras columnas. En F es 0,46 [0,42; 0,50], con el testigo en 0,51 [0,30; 0,72]. Es mejor cifra y dice lo mismo: no sube.
2. Ficha:279: «en los mundos con huecos va de 0,37 a 1,7» es solo de `huecos`. Con `huecos-nada` y `huecos-ralo` va de 0,21 a 2,2.
3. Ficha:394 y nota:11 y 64: «con el tablero lleno nadie puede moverse». Hay unos 38 desplazamientos por organismo y año, más o menos uno por vida. Poner «casi nadie», como en 292.
4. Ficha:313, predicción 9: «lo mismo que en `huecos-nada`» se cumple dentro del margen de ±0,10, pero la diferencia existe (−0,043 [−0,050; −0,036]). Decirlo.
5. Ficha:261: `sin-efecto` tiene contraste 0,8 y es el control de todos los contrastes. Con 0,4 hay más organismos listos para criar en F (0,84 frente a 0,47) y ofrecer cuesta más. No cambia ningún veredicto, porque el exceso ya da «no». Falta una frase como la de la pregunta 8.
6. Ficha:293-294: «por eso el interior ya no se llena» es una explicación sin separar. Poner «probablemente».
7. Ficha:281-285: falta `huecos-c0` entre las exploratorias (disposición 0,476, testigo 0,500, 6 semillas).
8. App: no dice que dos preguntas quedaron sin contestar. `HALLAZGOS.md` y la nota sí.

## Comprobado y bien

- **Criterios y predicciones:** el bloque entero, de «Criterios» a «Predicciones», es idéntico en `4e0dcee` (27-12, 03:00) y en `64bd454`. El programa de análisis no cambia desde `4e0dcee`. La tanda empezó el 28-12 a las 12:31.
- **Las categorías ya existían:** «sí, pero sin llegar» y «no concluyente» están desde `b10c563` (26-12), y no suavizan ningún «no». Los tres «sin llegar» (5, 7 y 10) tienen los intervalos enteros por encima de 0. La 9 es «no concluyente» por el criterio tal como estaba: −0,043 [−0,299; 0,213] sobre el testigo. La ficha reconoce que falló el criterio.
- **Predicciones falladas:** escritas como falladas (umbral, contraste 0,7, precio y las dos cifras por poco). La 6, como sin demostrar.
- **Cifras:** coinciden todas las de la tabla de veredictos, las de los seis hallazgos y casi todas las de «Mirado después» (las que no rehíce, abajo), con sus semillas (12, o 6 en las exploratorias) y sus intervalos. Con el umbral medido contra 0,5 en vez de contra el testigo sale 0,751. Los programas del autor reproducen `resultados/` byte a byte.
- **Controles:** cada serie difiere de `c0.8` solo en lo que dice la ficha. Mismo tablero, 12 años y las mismas semillas, tratadas como muestras independientes. Los tres controles de las preguntas que deciden tienen 12.
- **Hipótesis y análisis posteriores:** marcados en la ficha y en la nota. En `HALLAZGOS.md` y en la app la hipótesis no aparece.
- **Motor apagado:** las 21 fichas de `main` dan el mismo estado con `4623f12` y con la rama (32 × 16, 60 días, semillas 7 y 8), y el mundo del 26 apagado también (64 × 32, semillas 1 y 2): 44 de 44 iguales. Encendido, el primer año de `c0.8` y de `huecos` (semilla 3) repite la tanda.
- **`npm test`** en una copia: 865 de 865.
- **Fusión:** en los `parametros.json` ajenos solo hay 15 claves nuevas y ningún valor cambiado. `HALLAZGOS.md` solo añade líneas. `articulos/` y las demás fichas, sin tocar. Los colores del mapa solo se ofrecen con la regla encendida (leído en `visibles.js`; no he abierto la app).
- **Tipos:** las reglas son iguales para todos y no se clasifica a nadie de antemano.
- `crudos.tar.gz` contiene los mismos JSON que `/tmp/eco-cola/exp26-crudos`.

**Sin comprobar:** la app en un navegador; los artículos citados (solo cotejados con `bibliografia-pendientes.md`); el «otro programa» con el que el autor dice haber rehecho las cuentas, que no está guardado; y, con guion propio, las crías por columna de `c0.9` y `desde1-c0.8`.

## Cambios que pido antes de fusionar

G1 y M1 a M4, en todos los archivos citados. Los menores, recomendables.

**Se puede fusionar con estos cambios.** (Veredicto de la primera pasada; el vigente es el de abajo.)

## Segunda pasada

- **Fecha:** 2026-12-28, 16:53-16:55
- **Commit revisado:** `6412b60`, y la nota del árbol principal tal como estaba a esa hora, sin comitear
- **Resultado:** G1, M1 a M4 y los 8 menores están aplicados en todos los sitios donde estaban (ficha, `HALLAZGOS.md`, `IDEAS.md`, app y nota). El traspaso está al día y el índice (`experimentos/README.md`) no necesitaba cambios. No queda nada GRAVE ni MEDIO.

### MENOR (retoques)

1. **Ficha:287.** Falta decir de qué zona son las cifras de `huecos-c0`. Poner «en todo el tablero, 0,475 y 0,496».
2. **Ficha:327.** «Más de la mitad (51 %) se hace a 3 columnas o más de la frontera» viene detrás de una frase con los dos contrastes, y solo vale para 0,8. Con 0,4 es el 33 %. Poner «Con 0,8, más de la mitad (51 %) […]; con 0,4, el 33 %».
3. **Ficha:350 y `HALLAZGOS.md`:582 (26.6).** La negrita no dice en qué condiciones vale. Lo de las dos columnas solo se ha mirado con el tablero lleno y contraste 0,8. Empezar por «Con el tablero lleno y contraste 0,8, el trueque beneficia…».
4. **Ficha:253.** `comprobacion.py` rehace las cifras de partida, no la cuenta completa de cada pregunta: le faltan el cruce interpolado de la 3, la diferencia con el testigo y «comerciar da ventaja» de la 6, y los intervalos de la 5 (disposición) y de la 10. Poner «He rehecho las cifras de partida de las preguntas…». Mi guion sí rehízo todo eso y coincide.
5. **Al fusionar, comitear también la nota.** La versión de `26-trueque.md` que está en `main` es la anterior a la tanda y aún dice (línea 44) «cada uno va a buscar lo que le falta».

### Las cifras nuevas

Rehechas con mi guion, y coinciden: 89,2 % y 82,5 %; 42,3 % y 18,6 %; 46,0 y 9,9 veces; 2,7 % y 7,1 %; +5,3, +18,3 y −7,8 puntos; precio en F 0,46 [0,42; 0,50] (el límite de arriba es 0,5048; el 0,51 del autor es redondeo y no importa).
- **`huecos-c0`: tiene razón el autor.** Mis 0,476 y 0,500 son de junto a la frontera, y en el menor 7 no lo dije. En todo el tablero son 0,475 y 0,496.
- **−0,032 [−0,095; 0,032]: correcto.** Usa una t con 11 grados de libertad, más prudente que la de Welch que usé yo ([−0,092; 0,028]). La conclusión es la misma.

### Lo demás

- **Programas:** `comprobacion.py` corre y da lo que dice, con el matiz del punto 4. Las partes J a N de `trueque-posterior.mjs` calculan lo que anuncian. `posterior.txt` se titula «mirado después de ver los datos», y el código y el traspaso dicen que J a N se añadieron tras la revisión. Los dos programas reproducen `resultados/` byte a byte.
- **Criterios, pilotos y predicciones:** idénticos a `4e0dcee`.
- **Código:** nada en `js/` ni en `tests/`. En `herramientas/` solo cambia `trueque-posterior.mjs` (32 líneas añadidas), que no toca el motor: no hay que repetir «apagado = `main`». `npm test` en una copia: 865 de 865.
- **La cota de 154 000 unidades:** bien dejarla fuera. Era una cota mía, cuenta de más (incluye tratos que se deshacen) y no hace falta: lo que importa ya lo dicen el 89 % y el 42 %.
- **Mi prueba de una semilla:** la ficha la cuenta con sus cifras y su alcance, y dice que el autor no la ha repetido. Correcto.

**Se puede fusionar con estos retoques:** ficha, líneas 253, 287, 327 y 350; `HALLAZGOS.md`, línea 582; y comitear la nota al fusionar. Son de texto y no hace falta una tercera pasada.
