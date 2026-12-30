# Revisión de las conclusiones de `comprobaciones-16-19` (C1 a C5)

- **Fecha:** 2026-12-28. **Commit revisado:** `23c02c0` (rama `comprobaciones-16-19`, con `922bfc8` dentro). Primera pasada.
- **Veredicto:** los cinco veredictos se sostienen. Se puede fusionar **tras corregir cuatro cosas de texto** (lo MEDIO). No hay que simular nada más.
- **Hallazgos:** 0 graves, 4 medios, 7 menores.
- C5 con γ = 1,5 no está simulado y no se juzga.

Rutas: `RESULTADOS.md`, `PLAN.md` y `resultados/` son los de `experimentos/comprobaciones-16-19/`. «Verificado» quiere decir recalculado por mí o leído en el archivo.

## GRAVE

Ninguno.

## MEDIO

**M1. C3 y dos frases del artículo mezclan dos varas de medir.** `RESULTADOS.md:12, 76-79, 183, 188`; `HALLAZGOS.md:360`.
- El artículo decide quién «vive de la luz» con el umbral del ecuador; lo decidió Juan Luis el 26-12 (`traspaso-articulo-callejones.md`). El «24 %» y el «1 de 12 (51 %)» son del umbral por latitud.
- Verificado, con cada vara por separado:

| | Mundo del artículo | 12 semillas nuevas | Tablas 1, 2 y 10 |
|---|---|---|---|
| Umbral del ecuador (el del artículo) | 63 %, cumple | 0 de 12 (máximo, 4 %) | **0 de 12** (máximo, 37 %) |
| Umbral por latitud (el del plan) | 47 %, **no cumple** | 0 de 12 (máximo, 24 %) | 1 de 12 (51 %) |

- Tal como está propuesta, la línea 183 pondría en el artículo «con otras tablas lo hizo 1 de 12» junto al 63 %. Con la vara del artículo es 0 de 12; con la otra, el mundo original tampoco lo hace. La línea 188 avisa de que hay que decir cuál se usa, pero no de esto. `HALLAZGOS.md` no dice nada.
- **Propongo:** en el artículo, cifras del ecuador: «el que más, convivió el 4 % del tiempo. Con otras tres tablas no lo hizo ninguno de 12; el que más, el 37 %». En `HALLAZGOS.md`, C3: «pasa en 1 de 12 mundos con el umbral por latitud, y por poco (51 %); con el del artículo, en ninguno». En `RESULTADOS.md:76`, añadir «0 de 12 con el del ecuador». El veredicto escrito en el plan no cambia.

**M2. La redacción propuesta para el 17.1 es falsa.** `RESULTADOS.md:156` (viene de la auditoría).
- Dice «En las 4 tablas de cada 100 que exigen cadenas de varias rutas y donde vivir es muy improbable».
- Verificado en `17-rutas-metabolicas/resultados/al-azar.txt.gz` (luz 4, coste 0,1): exigen cadenas 32 tablas, y **14** de ellas tienen una fracción viable entre 10⁻⁴ y 10⁻⁷. Las 4 usadas son las que además tienen **tres o más maneras mínimas de vivir** (ficha del 17, líneas 177 y 224). Y las cuatro usadas son las menos improbables de esas 14.
- **Propongo:** «En 4 tablas elegidas entre 100 por exigir cadenas, tener tres o más maneras de vivir y ser viables menos de 1 de cada 10 000 organismos al azar, la vida se enciende en 46 de 48 ejecuciones».

**M3. Falta decir, junto al resultado de C2, lo del mundo de las 02:57.** `PLAN.md:87-88` promete «Habrá que decirlo junto al resultado»; en `RESULTADOS.md` y en `HALLAZGOS.md` no aparece. Lo pidió la revisión del diseño (punto d).
- Verificado: solo difiere del de las 03:32 en `diasPorAnio` (356 y 456), y ninguna de sus 8 semillas cumple. Máximo, 15 % con el umbral del ecuador y **46 %** con el de latitud (semilla 1; `datos/umbral-por-latitud.txt`).
- Refuerza C2, pero el 46 % enseña que con el umbral por latitud hay un mundo casi igual que se queda cerca. El «como mucho, el 15 %» del plan es solo con el del ecuador, y no lo dice.
- **Propongo:** una frase en C2 con las dos cifras, sin sumarlas a los 12 (tres de esas semillas eran de exploración).

**M4. La base publicada, más larga de lo normal, afecta a más hallazgos que el 19.5, y no se dice.** `RESULTADOS.md:37, 170, 175`.
- El informe concluye que la base de las semillas 1 a 6 era larga (62 frente a 51), pero propone la frase nueva del 19.3 sin mirarlo, y esa frase compara con la misma base. Recalculado, años 20 a 40, base menos cada serie (Welch, 95 %):

| Serie publicada | Con la base publicada (6) | Con la base nueva (12) | Con las 18 |
|---|---|---|---|
| `coste-0.02` | 15,7 [7,5, 24,0] | 5,5 [−2,2, 13,1] | 8,9 [1,4, 16,3] |
| `coste-0.005` | 8,0 [1,5, 14,5] | −2,2 [−7,5, 3,0] | 1,2 [−3,6, 6,0] |
| `nutrientes` | 10,3 [3,5, 17,2] | 0,1 [−5,7, 5,9] | 3,5 [−1,9, 9,0] |

- «Con 0,02 queda más corto que con 0,005 y 0,01» aguanta con las 18 semillas, pero bastante menos. Que con nutrientes sea más corto (ficha del 19) deja de verse. El 19.2 y el 19.4 no usan esa base y no cambian.
- **Propongo:** una frase en C1, marcada como posterior: «las demás comparaciones del 19 con esa base (gasto 0,005 y 0,02, nutrientes) también se reducen»; y en la propuesta del 19.3, el intervalo con las 18.

## MENOR

1. **C4: las series no han llegado a ningún sitio.** `RESULTADOS.md:99` («el sitio al que se llega») y `:169`. Las de 20 y 40 siguen creciendo: de los años 80-90 a los 110-120 suben 7,4 [3,1, 11,6] y 7,1 [2,4, 11,8] letras; la de 80, 3,8 [−3,9, 11,5]. Añadir «a los 120 años las de 20 y 40 siguen creciendo». El veredicto («en 120 años no se llega a una longitud única») está bien.
2. **C1 en `HALLAZGOS.md:357` se queda corto por el otro lado.** «No concluyente» es lo correcto, pero las 17,5 letras publicadas sí quedan descartadas (límite, 9,1), y por 0,4 letras no salió «no se repite» (hacía falta menos de 8,75). Con esta dispersión, 17,5 letras se habrían visto casi siempre y 8,75, en torno al 85 % de las veces. Añadir «si lo hay, es de 9 letras como mucho».
3. **C1, «Seis semillas eran pocas»** (`RESULTADOS.md:37-38`) se da como causa sin decir que se haya descartado otra. La he descartado yo: con el código de `23c02c0`, las semillas 1 y 3 de la base y la 1 de tóxicos repiten fila a fila lo publicado hasta el año 3 (solo difiere la última muestra, la del cierre). Mismo motor y mismos parámetros. La diferencia entre bases tiene p = 0,009 (Welch; por permutación, 0,013): rara, pero no imposible. Conviene decirlo.
4. **C2b usa el ataque mediano de unos «cazadores» que muchas veces son plantas fuera de sitio.** El texto dice que el 0 de 12 no depende de ellas, pero no dice nada de C2b. Recalculado con el umbral del ecuador: 1 de 8 mundos (de 0 a 53 %), también no concluyente. Añadirlo.
5. **La lista de cambios del artículo está incompleta** (`RESULTADOS.md:178-188`). Faltan la línea 143 («No se sabe qué pasaría con otra [tabla]») y la 150 («Hay una repetición preparada»). La frase de «una sola semilla» está en la 87, no en la 86. Y `index.html` lo genera `generar.mjs`: hay que cambiar ese.
6. **El error del 17.4 está en tres sitios más:** ficha del 17, líneas 187-188 y 467, y `descripcion.html:25`. La propuesta solo cita `HALLAZGOS.md`.
7. **«En proporción a los que hay, o algo menos»** (`RESULTADOS.md:148`): con γ = 0,5 es algo más (1,16 y 1,14). Mejor «en proporción a los que hay, con razones de 0,81 a 1,16». Y en C3b, con un solo mundo que cumple, la prueba no podía bajar de p = 0,05 saliera donde saliera; vale la pena decirlo.

## ¿Aguanta C2?

**Sí.** No falla por un motivo trivial:
- `mundo-0332.json` es igual al archivo de Juan Luis, y la semilla 1 repite **los 20 años** del artículo, no solo 3,7: las 229 muestras de la serie son idénticas y da el mismo 63,2 %.
- La definición es la del protocolo del artículo (5 %, más de la mitad de las muestras de los años 10 a 20).
- Sale 0 de 12 con las dos varas. Con la del artículo, 63 % frente a un máximo del 4 %.

**Qué permite decir 0 de 12.** Que no pasa en más de uno de cada cuatro mundos (límite, 26 %). No distingue «no vuelve a pasar» de «es raro»: si pasara en el 10 % de los mundos, saldría 0 de 12 el 28 % de las veces; si en el 20 %, el 7 %. El texto lleva el intervalo siempre que lo afirma y dice «no es lo típico», así que no se pasa. Lo que hay que arreglar es M1 y M3.

## Comprobado y bien

- **Cifras.** `analisis.mjs` y `posterior.mjs` dan los mismos `informe.txt` y `posterior.txt`. Con guiones propios (Python) coinciden:
  - C1: 3,4 [−2,4, 9,1] desde las series y 3,30 [−2,48, 9,09] desde los resúmenes; p = 0,25; por permutación, 0,24.
  - C2 y C3: reclasificados desde los crudos 8 de los 25 mundos (0-1, 0-2, 0-4, 0-9, 0-10, 0-11, 1-5 y 10-5), con el umbral por fila calculado aparte. Con el umbral del ecuador, los 25, desde los JSON.
  - C2b: 2 de 11. Intervalos exactos de 0, 1, 2 y 4 aciertos. C3b: p = 0,5.
  - C4: las tres diferencias al final, en los años 50 a 60 y su cambio, y las 18 semillas juntas.
  - C5: giro en las tres ventanas, armas y testigos; retraso de 39 días. Desplazando los talones en el tiempo, el giro es −0,004 ± 0,045, frente a 0,70. La eficacia del arma no se calcula con los talones, así que no es circular.
- **Criterios.** Último commit del plan antes de la primera tanda (27-12, 03:12): `09d32fc` (26-12, 21:00). Desde entonces no cambian `analisis.mjs`, `calculos.mjs`, `mundo.sh`, `resume.mjs`, el mundo ni el parche. Los veredictos aplican el plan tal cual.
- **La ampliación no favoreció nada.** Solo cambió la hora límite, del 28-12 a las 13:30 al 30-12 a las 13:30 (`02e37ee`, 27-12 a las 09:49, con C1 y C2 ya vistos). Ni semillas, ni años, ni series. Y no tuvo efecto: la tercera tanda acabó el 28-12 a las 04:04, antes de la hora original. Convendría decirlo en `RESULTADOS.md:3-4`.
- **Mismo motor en las tres tandas:** `js/` y `herramientas/` no cambian entre `09d32fc` y `0f98520`. La base de C1 y los primeros 40 años de la de C4 coinciden semilla a semilla (0,16 letras de diferencia como mucho en la media de los años 20 a 40; supongo que por el día de las muestras).
- **C5 repite el barrido del 16:** mismos parámetros en la cabecera de los informes, y la copia está en `0e4a79d` con el parche, que solo guarda datos.
- **17.4:** el error existe. En la 88, M1 tiene 0,546 y la siguiente 0,241; 11 de 12 o más, p = 0,008.
- **Las propuestas del 16** cuadran con los diez informes del barrido, salvo el matiz del menor 7.
- **La rama** no toca `js/` ni `herramientas/`; en `HALLAZGOS.md` solo añade 16 líneas y no borra ninguna. `npm test`: 739 de 739.
- **La revisión del diseño** se cumplió, menos el punto d (M3).

## No comprobado

- Las simulaciones completas (solo 3 años de tres semillas) y los crudos de los otros 17 mundos con el umbral por latitud: ahí me fío de `*-formas.json`.
- La duración de la vuelta en C5, y los intervalos de la auditoría para el 16 («de γ = 1 en adelante») y para el 17.2 en la tabla 88. En las tablas 4, 7 y 14 el intervalo contiene el 0,1, como dice.

Guiones en `/private/tmp/claude-501/s/779390949202/scratchpad/revB/guiones/`. La copia del código está borrada: para usarlos hay que rehacerla en `revB/rama`.

---

# Segunda pasada (commit 07e0d10)

- **Fecha:** 2026-12-28. **Revisado:** `git diff 23c02c0 07e0d10`, contra los datos.
- **Veredicto:** se puede fusionar. Antes conviene corregir una cifra de `RESULTADOS.md:187` (nuevo 1); no hace falta una tercera pasada.
- De los 11 hallazgos: **11 resueltos**. Nuevos: **4 menores**, ninguno cambia una conclusión.

## Los de la primera pasada

| | Estado | Dónde, y qué he rehecho |
|---|---|---|
| M1, dos umbrales | Resuelto | `RESULTADOS.md:10-12, 22-28, 65, 104-105, 213-225`; `HALLAZGOS.md`, C2 y C3; nota. El cuadro coincide con mis cuentas: ecuador, 63 %, 0 de 12 (4 %), 0 de 12 (37 %), C2b 1 de 8; latitud, 47 %, 0 de 12 (24 %), 1 de 12 (51 %), C2b 2 de 11. El veredicto del plan sigue siendo el de latitud |
| M2, 17.1 | Resuelto | `:187`. La frase propuesta es cierta. Hay un error en la cuenta que la apoya: nuevo 1 |
| M3, mundo de las 02:57 | Resuelto | `:75-77`, `HALLAZGOS.md` C2 y nota. 0 de 8; 15 % y 46 %; sin sumarlo a los 12 |
| M4, base larga | Resuelto | `:49-59, 201, 203`. Las cinco series coinciden con las mías en todas las columnas (diferencias de 0,1) |
| m1, C4 sigue creciendo | Resuelto | `:129, 135, 200` y `HALLAZGOS.md` C4. 7,4 [3,1, 11,6] y 7,1 [2,4, 11,8], iguales |
| m2, C1 «9 letras como mucho» | Resuelto | `HALLAZGOS.md` C1; potencias en `:47` |
| m3, causa de la base larga | Resuelto | `:45-46` |
| m4, C2b con el ecuador | Resuelto | `:11, 96`, marcado como posterior |
| m5, lista del artículo | Resuelto | `:213-225`. Las ocho líneas de `index.html` y las ocho de `generar.mjs` son las correctas |
| m6, 17.4 en más sitios | Resuelto | `:190` |
| m7, niveles tróficos y C3b | Resuelto | `:179, 108`. Con un solo acierto, la p mínima es 0,5: comprobado |

## Nuevos (todos MENORES, en `RESULTADOS.md` salvo el 4)

1. **`:187`, «14 con menos de 1 viable de cada 10 000»: son 19.** Las 14 son las que están entre 10⁻⁴ y 10⁻⁷, que es la regla de la ficha; otras 5 (tablas 1, 23, 24, 78 y 79) son aún más raras. Con tres o más maneras quedan 4 de las dos formas, así que la frase propuesta no cambia. Poner «19», o «14 entre 1 de cada 10 000 y 1 de cada 10 millones».
2. **`:59`, «con poca mortalidad el acortamiento aguanta».** Es un cotejo a los mismos años, y con poca mortalidad pasan 595 generaciones y no 1 611. La ficha del 19 (líneas 173-174) ya dice que «va más despacio, no a otro sitio». Tal como está, parece un acortamiento de verdad. Añadir «a los mismos años; en generaciones va más atrasada».
3. **`:201`, propuesta del 19.3: «unas 9 letras» sin intervalo en la frase.** Sale de las 18 semillas, que incluyen las 6 de la base larga; solo con la base nueva son 5,4 [−2,3, 13,1] y no se distingue de cero. La tabla de `:54` lo dice, pero la propuesta no, y las de nutrientes y doble de luz sí dan las dos cifras. Añadir «8,8 [1,3, 16,3] con 18 semillas; 5,4 [−2,3, 13,1] solo con las nuevas». La apoya, sin usar esa base, el gasto 0,005 menos el 0,02: 7,6 [0,5, 14,7].
4. **La nota** (`comprobaciones-16-19.md`, «Qué se ha hecho») sigue diciendo que la semilla 1 repite el artículo «en los 3,7 años que he comprobado»; el informe ya dice los 20.

## Las propuestas que no venían de mí

- **Doble de luz (`:204`): sale de lo medido.** 1,2 letras más [−9,1, 11,6] con la base publicada, 11,5 [1,4, 21,5] con la nueva y 8,1 [−1,9, 18,0] con las 18. «No se sabe si es más largo» es la lectura justa. La cita de la ficha es correcta.
- **Artículo, línea 143 (otras tablas):** correcta. 0 de 12, máximo 37 %, y linajes duraderos en 4 de 12 (1-5, 2-4, 2-5 y 10-5), todo con la vara del artículo.
- **Línea 144 (umbral de latitud):** correcta, y es la única con esa vara; lo dice.
- **Línea 150 (repetición):** correcta; 10 de 25 es el 8.P1. Esos 25 mundos son de los parámetros de las 02:57 y los de la convivencia, de los de las 03:32; si cabe, decirlo.
- **Para la sesión del artículo:** la línea 54 pasa a «cazadores y plantas a los dos lados de su ataque típico», pero las líneas 86, 128 y 134 seguirían diciendo «las tres formas». Según el plan, C2b no permite llamarlas así como resultado. No es un error del informe; conviene unificarlo al reescribir.

## Lo pedido aparte

- **Plan y criterios:** entre `09d32fc` y `07e0d10` solo cambia la hora límite en `PLAN.md`. `analisis.mjs`, `calculos.mjs`, `mundo.sh`, `resume.mjs`, el mundo y el parche, iguales.
- **`HALLAZGOS.md`** frente a `922bfc8`: 19 líneas añadidas, 0 borradas. **`js/` y `herramientas/`:** sin tocar.
- **`informe.txt` y `posterior.txt`** se rehacen iguales. **`npm test`** sobre `07e0d10`: 739 de 739.
- **Coherencia:** las cifras de `RESULTADOS.md`, `HALLAZGOS.md` y la nota coinciden, salvo el nuevo 4. Las cuentas nuevas están marcadas como posteriores.
- No he simulado nada en esta pasada.

---

# Revisión corta del añadido (C5 con γ = 1,5)

- **Fecha:** 2026-12-28. **Revisado:** `git diff ca1a64a a974f1b` (rama `comprobaciones-16-19`).
- **Hallazgos:** 0 graves, 0 medios, 1 menor.

## MENOR

1. **`RESULTADOS.md:181`, propuesta para el 16:** «Con 3 armas y γ de 1 a 1,5 los dos están presentes (más del 10 % de los cazadores cada uno)». Con las semillas nuevas ya no se cumple en todas: con γ = 1,5, en la semilla 7 los generalistas son el 9,8 %. La columna de al lado lo dice (11 de 12); la frase propuesta, no. Poner «más del 10 % de los cazadores cada uno en casi todas las semillas».

## Comprobado y bien

1. **Veredicto.** Sale del criterio del plan tal cual: 12 semillas con vida; giro a 60 días por encima de 0 y del testigo (diferencia, 0,686 [0,654, 0,718]), y el intervalo no queda bajo 0,1. `PLAN.md`, `analisis.mjs`, `calculos.mjs`, `lanza.sh` y el parche, iguales que en `f022c98`; los criterios y las cuentas, iguales que en `09d32fc`. La copia del 16 sigue en `0e4a79d` con el mismo parche, y la cabecera de los informes lleva los parámetros del barrido con `exponenteArmas=1.5`.
2. **Cifras.** `informe.txt` y `posterior.txt` se rehacen iguales. Con guiones propios, desde los `.csv` y los `.txt`, coinciden:
   - giro en las tres ventanas, en armas y testigos, y su diferencia;
   - cambios de arma: 20,2 [18,3, 22,1] con las muestras de cada 10 días, frente a 20,3 con todas; testigos, 9,8;
   - retraso del arma, 70 [67, 73] días;
   - especialistas 32,5 % (testigo, 13,0) y generalistas 12,1 % (30,6); los dos pasan del 10 % en 11 de 12;
   - cazadores, 26,8 % de la población y 25,0 % de las presas; razón, 0,94 [0,92, 0,95].

   Desplazando los talones en el tiempo, el giro es −0,003 ± 0,062. La duración de la vuelta solo la he rehecho con el guion del autor. `RESULTADOS.md`, `HALLAZGOS.md` y la nota no se contradicen.
3. **Frases.**
   - «Dos combinaciones de las diez» y «las otras ocho no se han comprobado»: correcto, y está en los tres documentos.
   - La predicción fallada está bien contada: ni el tamaño, ni que con 1,5 fuera mayor en la ventana que decide. A 120 días sí lo es, y la tabla lo enseña.
   - «Los generalistas son siempre menos que en su testigo»: cierto en las 24 simulaciones. «Los especialistas, de media, más» se queda corto: también lo son en las 24.
   - «No hay señal de niveles tróficos»: se sostiene; con 1,5 se comen a los cazadores algo menos de lo que toca, y lo dice.
   - El retraso, los dos grupos y los niveles tróficos van marcados como posteriores, también en las propuestas.
4. **Nada caducado sobre C5** en `RESULTADOS.md`, `HALLAZGOS.md` ni la nota; en la nota solo queda pendiente esta revisión. En `HALLAZGOS.md` cambian solo las dos líneas de la entrada C5. `js/`, `herramientas/`, `articulos/` y `tests/`, sin tocar.
5. **Hora límite.** «Todas las tandas acabaron antes de la hora original» es cierto: esta acabó el 28-12 a las 07:53, y la hora original era las 13:30.
6. **Tercera versión del artículo** (`ca1a64a`). Es cierto que recoge las propuestas: linajes en 4 de 12, 0 de 12 con el 4 % y el 26 %, tablas 0 de 12 con el 37 %, dos montones en 1 de 8, el umbral de latitud con el 24 % y el 51 %, y la repetición en lugar de «preparada». También deja de hablar de «tres formas de vida». No siempre con las mismas palabras, y el texto no dice lo contrario. No he revisado el resto del artículo.

No he pasado `npm test`: no cambian código ni tests, salvo `posterior.mjs`, que he ejecutado.

**Se puede fusionar con este retoque:** el de `RESULTADOS.md:181`. No hace falta otra pasada.
