# Revisión de conclusiones: experimento 20 (autómatas presa-depredador)

Fecha: 2026-12-27. Commit revisado: `3c9ec42` (rama `experimento-20`), comparado con `830caaa` (criterios) y `5ea96f7` (`origin/main`).

**Veredicto: se puede fusionar tras corregir 6 cosas de texto.** Las cifras coinciden y los criterios no se han movido. No hay que repetir la tanda.

Rutas: «ficha» = `experimentos/20-automatas-presa-depredador/EXPERIMENTO.md`; «descripción» = `descripcion.html` de esa carpeta.

## Problemas serios

**1. La nave más pequeña no tiene seis casillas, sino cuatro (hallazgo 20.3, falso como está).**
- Dónde: ficha 303 y pie de 247; `experimentos/HALLAZGOS.md` 407; descripción 28-30; `js/automatas/ejemplos.js` («La nave más pequeña», `DDP/DDP`).
- Verificado: con `b3/h0`, `DD/PP` (dos presas y dos depredadores) es una nave de periodo 1. Lo es en 224 reglas, 51 de ellas ricas. Está en `semillas-figuras.csv.gz` y en el propio `informe.txt`, línea 261 (`B2/S0123/a1/b3/h0`, 1 441 veces en el censo), y lo he repetido con `clasificarFigura`.
- La nave de `DP/DP` ocupa, según la regla: `b3` → 4, 6 u 8 casillas con `h` 0, 1 o 2; `b1` y `b2` → 6, 8 o 10.
- Además, `HALLAZGOS.md` 407 dice que sus organismos duran «uno o dos pasos» sin condición. Solo vale con `h0`, como dice la ficha; con `h1` y `h2` llegan a 3 y 4.
- Texto: «**20.3. La persecución más pequeña son dos presas en columna con los depredadores detrás: entre cuatro y diez casillas, según `b` y `h`, que no se acaban nunca.** Con `h0`, ninguno de sus organismos dura más de dos pasos. Existe en las 2 016 reglas en las que […] (posterior a los datos).» En la descripción y el ejemplo: «Una de las naves más pequeñas» o cambiar a `B2/S0123/a1/b3/h0` con `DD/PP`.

**2. «No aparece ninguna figura mixta que se copie, ni sola…» no lo midió la tanda (ficha 253 y predicción 6, línea 294; descripción 49).**
- `censar()` (`herramientas/automata.mjs`) descarta toda figura sin periodo (`if (!f.periodo) continue`) y no guarda el campo `copia`. Una figura que se copia crece, así que se habría perdido sin aviso. Solo se buscó en las figuras construidas (3 × 2 en toda la familia, 4 × 3 en 28 reglas).
- Lo he mirado en pequeño: 28 reglas, 1 sopa de 256, pasos 2 000 y 4 000, hasta 400 formas mixtas por regla, 256 pasos cada una. De 1 629 formas, **ninguna se copia**. La frase es probablemente cierta, pero hoy no tiene respaldo en los resultados.
- Arreglo: escribir «ninguna entre las construidas; en las que aparecen solas la tanda no lo guardó», o añadir esa comprobación a `automata-posterior.mjs` (medio minuto) y citarla como posterior. La segunda mitad de la predicción 6 pasa a «no comprobada en la tanda» si no se añade.

**3. Se llama caos a lo que solo es «no repetirse», y se extiende de 12 reglas a 3 919.**
- Ficha 190, «el caos ya estaba en ellas» (y la nota `20-automatas.md` 32): en las presas solas no se midió el caos, solo que no se repiten en 6 000 pasos. Texto: «las presas solas tampoco se repetían en 6 000 pasos (si eso es caos no se ha medido)».
- Ficha 10 y 301, `HALLAZGOS.md` 412, descripción 12, «casi siempre en un caos»: son 11 de 12, con intervalo del 95 % de 62 % a 99,8 %. La propia ficha (311) dice que «un 11 no es muy distinto de un 9». Texto: «y hay caos en 11 de las 12 elegidas al azar».

**4. Característica 11: el resumen y el matiz despistan (ficha 12, 274 y 305).**
- Ficha 12 une con dos puntos «una de cada diez» (posterior, toda la familia) y «queda a medias» (criterio previo, 2 de 12). Son dos medidas distintas. Poner la del criterio: «en 2 de las 12 elegidas al azar; hacían falta 3».
- El matiz de la 274 («depende de qué reglas toquen») hace pensar en mala suerte. No la hubo: con las proporciones del barrido (10,8 % a 17,2 %) se esperaban de 1,3 a 2,1 reglas de 12, y sacar 3 o más tenía una probabilidad de 0,13 a 0,34 (calculado; el censo a fondo mira más tableros y puede ver algo más). Decirlo: el «no» era lo esperable.
- Falta en 20.5 el límite principal: el censo solo ve figuras sueltas, y 10 de las 12 tienen `B` desde 1, donde casi todo es un solo trozo. «No se han visto», no «no salen».

**5. «En las 552 naves los organismos mueren y se renuevan» no es un resultado (ficha 244 y condición 2 del criterio).**
- Los organismos no se mueven de casilla, así que toda nave se renueva por fuerza. El código lo da por hecho: `vidaMaxima` nunca devuelve `Infinity` si la figura se desplaza (`medidas.js`, última línea de la función). La condición «duran más que sus organismos» solo filtra a los osciladores.
- Arreglo: «como nadie se mueve de su casilla, toda nave dura más que sus organismos; el que más dura en cada una, 3 pasos (mediana)».

**6. 20.4, «no admite depredadores», dice más que los datos y choca con su segunda frase (ficha 304, `HALLAZGOS.md` 410, descripción 15).**
- En 62 de 540 sopas se quedan para siempre. Y solo se probó una densidad de partida (30 % y 5 %) y dos tamaños.
- Texto: «**En el Juego de la Vida tal cual, los depredadores no se mantienen activos.** En 540 sopas (30 % de presas, 5 % de depredadores)…».

## Observaciones menores

- **«Sin azar» (20.2, ficha 320).** Es correcto que la dinámica no lleva azar. Falta decir lo que ya apunta `bibliografia.md` (sección 8, c): el caos puede hacer aquí el papel del ruido, y la amplitud global baja como 1/lado, igual que con zonas independientes. No refuta a Lugo y McKane.
- **Cuarto de ciclo.** Las cinco están entre 0,18 y 0,23, todas por debajo de 0,25; en sus 30 sopas, de 0,155 a 0,235. «Cerca de un cuarto» vale con el margen fijado antes (0,15-0,35); «un cuarto de ciclo» a secas (ficha 11), no.
- **Alcance.** Al 20.1 de la ficha le faltan «en 6 000 pasos, con 4 sopas»; al 20.2, «en tableros de 128 × 128 y 6 sopas». `HALLAZGOS.md` sí lo dice.
- **Posterior sin marcar:** el 10,8 % de la ficha 12, las 2 016 reglas del 20.3 de la ficha y el punto 4 de la descripción.
- **Predicción 6, tercera forma de contar.** El guion del informe ya llevaba antes de la tanda otra definición (`conNave`: 3 veces o más en las dos sopas y el triple que barajando). Da 528 de 3 919, el 13,5 %. Las tres pasan del 10 %.
- **Característica 5.** La ficha dice que el experimento también es de la 5; el apartado 5 de `IDEAS.md` no lo menciona como hecho.
- **Al fusionar:** la copia principal tiene `experimentos/IDEAS.md` modificado sin comitear, y la rama también lo toca.

## Respuestas a lo preguntado

- **Criterios:** entre `830caaa` y `3c9ec42` solo cambian en la ficha el enlace a IDEAS, el estado y la duración de la tanda; lo demás es añadido al final. En `automata-informe.mjs` solo cambian colores, rótulos y qué reglas se dibujan.
- **Predicciones 1 y 6:** la 1 se cuenta con la definición previa. Con la de la primera versión (sin el 1 % de casillas) serían 3 980, el 35,1 %: también acertada. La 6 pasa con cualquiera de las tres formas, salvo su segunda mitad (problema 2).
- **Detector de ciclos:** correcto; guarda todas las huellas desde el paso 0 y comprueba casilla a casilla. Con 6 000 pasos descarta los ciclos que se cierran antes, no los más largos. La ficha lo dice y da un ejemplo (`B2/S5/a1/b3/h1`, que se repite pasado el 50 000).
- **Caos:** está medido (32 cambios por regla), solo en las 28 reglas a fondo.
- **Novedad:** prudente. Yang (arXiv 1003.5288, publicado en 2002): el resumen confirma autómata celular, cadena alimentaria y extinciones en avalancha. No he abierto el texto completo, así que no he comprobado lo de las 256 especies ni que con una sola sea el de Conway.
- **Fusión:** `js/motor`, `js/ui` y `js/trabajador` son idénticos a `5ea96f7`. En `js/` solo se añade `js/automatas/`. Fuera de la carpeta del 20, en `experimentos/` solo cambian `HALLAZGOS.md`, `IDEAS.md` y `README.md`, y ninguna ficha ajena.

## Recalculado con guion propio, y coincide

- 47 040 sopas, 11 760 reglas, 4 por regla; conviven 7 288; ricas 3 919 (34,56 %); por primer número de `B`: 2 535, 1 205, 179, 0 y 0.
- 45 reglas oscilan en el barrido; desfases, periodos y nitidez por sopa de las siete que oscilan a fondo.
- Caos: recuento de las 28 reglas y de los controles.
- `B3/S23`: 540 sopas, 62 con depredadores, periodo 2, de 1 a 9; con `a1`, el último en el paso 28.
- Naves en ricas: 425 (10,8 %) y 675 (17,2 %); 2 016 reglas con nave mixta de 3 × 2.
- El motor da lo mismo que una versión ingenua mía, casilla a casilla: 4 reglas, 64 × 64, 200 pasos.
- `npm test`: 649 de 649, una vez.

## No comprobado

- α, espirales y la tabla de los 100 000 pasos: solo he leído el código y contrastado el texto con `informe.txt`, sin rehacerlos.
- `automatas.html` en el navegador, y las demás referencias de la bibliografía.

Guiones: `/private/tmp/claude-501/s/779390949202/scratchpad/rev20/` (`rehacer.mjs`, `comprobar.mjs`, `copias.mjs`).

---

# Segunda pasada (2026-12-27, commit `ead6051`)

**Veredicto: falta corregir una frase (y sus repeticiones); lo demás se puede fusionar.** Es solo texto y no hace falta una tercera pasada.

## Lo que falta

**«En 256 pasos tampoco se copia ninguna» no es exacto (ficha 254; en resumen, también la predicción 6, ficha 300).**
- `clasificarFigura` deja de mirar en cuanto la figura llega al borde del tablero de 64 × 64 (clase «crece»). Eso les pasa a 1 073 de las 3 025 formas, el 35 %. Se dejaron de seguir entre los pasos 17 y 144, con mediana en el 27.
- Son justo las que crecen, o sea, las candidatas a copiarse.
- He seguido esas 1 073 en un tablero de 160 × 160, hasta 100 pasos (mediana, 75): tampoco se copia ninguna. El resultado aguanta, pero la frase dice más de lo que se miró.
- Además, las formas están mal repartidas entre las 28 reglas: en 6 no hay ninguna y las 10 al azar con `B` desde 1 suman 11 en total.
- Texto para la ficha 254: «… que salen en una sopa de cada una de las 28 reglas (en 6 no sale ninguna), y no se copia ninguna. Se siguen 256 pasos como mucho; 1 073 crecen hasta el borde del tablero de 64 × 64 y se dejan de seguir antes, la mitad antes del paso 28.»
- En `posterior.txt`, apartado G, «256 pasos como mucho» es correcto; convendría que el guion añadiera lo del borde.

## Las seis correcciones

Las seis están bien en la ficha, `HALLAZGOS.md`, `IDEAS.md`, la descripción, `ejemplos.js` y la nota del autor. No queda ninguna frase antigua («seis casillas» como la menor, «casi siempre en un caos», «no admite depredadores», «ni sola»). `nave.png`, su texto alternativo y su enlace enseñan ya la de cuatro casillas. Los criterios y las predicciones siguen sin tocar.

## Los apartados nuevos de `posterior.txt`

Los tres están bajo el título de análisis posteriores, y la ficha los marca así.
- **D, correcto.** Rehecho por otra vía (`clasificarFigura` sobre `DP/DP` en las 11 340 reglas): 2 016 naves, ninguna discrepancia con «`B` empieza en 2 y `a` es 1 o 2», y los mismos tamaños y duraciones en las nueve parejas de `b` y `h`. La ficha limita bien lo de «la menor» a las figuras de 3 × 2.
- **G, cuentas correctas:** 3 025 formas, 0 copias, y el mismo reparto por clases. Solo falla la frase de arriba.
- **H, correcto:** intervalo de 61,5 % a 99,8 %; 1,30 y 2,07 reglas esperadas; probabilidades 0,133 y 0,342. Con la hipergeométrica exacta sale lo mismo.

## Errores nuevos y fusión

- No he visto ninguna otra afirmación nueva sin respaldo.
- `js/motor`, `js/ui` y `js/trabajador` siguen idénticos a `5ea96f7`, y no cambia ninguna ficha ajena. En `experimentos/`, fuera de la carpeta del 20, solo `HALLAZGOS.md`, `IDEAS.md` y `README.md`. `origin/main` (referencia local, sin `fetch`) sigue en `5ea96f7`.
- `npm test`: 649 de 649.
- Menor: en la nota `20-automatas.md`, «Pendiente» sigue diciendo «1. Revisión de conclusiones».

Guiones: `segunda.mjs` y `crece.mjs`, en la misma carpeta `rev20/`.
