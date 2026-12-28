# Revisión de las conclusiones del experimento 27 (competencia por la luz)

- **Fecha:** 2026-12-28, 13:40
- **Commit revisado:** `4f885b4` (rama `experimento-27`), frente a `18d2b4e` (`main`) y `68282e3` (criterios)
- **Veredicto:** se sostienen con cambios de texto. Las cifras son correctas y los once veredictos aplican los criterios comiteados; fallan la lectura de 27.5 y varias frases de 27.2, 27.3 y 27.4. No hace falta simular nada más. **Se puede fusionar con los cambios de la lista del final.**

Abreviaturas: FICHA = `experimentos/27-competencia-por-la-luz/EXPERIMENTO.md`; HALL = `experimentos/HALLAZGOS.md`; DESC = `descripcion.html` de la ficha (se publica en la app); NOTA = `notas/jornada-2026-12-26/27-luz.md`. Salvo que se diga otra cosa, todo lo que sigue está **verificado** leyendo o calculando.

## GRAVE

**G1. 27.5: «muere mucho menos» y «ir delante […] sino para seguir vivo» no valen en la mayoría de las zonas compartidas.** FICHA:270, HALL:566, DESC:36, NOTA:20.
La cifra (8 muertes frente a 120) es de las zonas con tres o más. En `altura`, el 77 % de las zonas con compañía son de dos, y ahí vive el 45 % de los organismos (en las de tres o más, el 21 %). En las zonas de dos, el primero cría 7,0 al año y el segundo 20,6, pero **mueren igual**: 6,0 y 6,4; diferencia −0,37 [−0,89; 0,14], 12 semillas. Ahí ir delante sale a perder: no cría más ni vive más.
El dato está en `puestos.csv`, pero el informe solo da las crías de las zonas de dos, no las muertes. DESC y NOTA ni siquiera dicen «en zonas de tres o más».
Además, «no le sirve para criar más» solo vale **por año**. En las zonas de tres o más, el primero tiene 1,24 crías por cada muerte y el último 0,22. Eso cuenta lo que pasa mientras se ocupa el puesto, no vidas enteras, pero va en contra de la frase.
*Arreglo:* «27.5. En plena carrera, el más alto cría menos **al año** que el último: 10 frente a 26 en zonas de tres o más, y 7 frente a 21 en las de dos. En las de tres o más muere mucho menos (8 muertes por organismo y año frente a 120); en las de dos, que son tres de cada cuatro zonas compartidas, mueren igual (6,0 y 6,4; mirado después; 12 semillas).» Quitar la última frase. Lo mismo, abreviado, en DESC y NOTA.

## MEDIO

**M1. 27.2 atribuye al parentesco lo que el diseño no separa, y el hallazgo no lo dice.** FICHA:7-8 y 264, HALL:560, DESC:12, NOTA:17, IDEAS:24.
FICHA («Límites») reconoce que criar lejos cambia también dónde se compite por el sitio, y que «no se separan». «Mirado después» añade que una parte de los 0,169 puede venir del interés propio. Nada de eso llega a HALL, DESC, NOTA ni al resumen.
*Arreglo:* añadir a 27.2 y a NOTA: «Criar lejos cambia a la vez el parentesco y dónde se compite por el sitio, y este diseño no los separa; una parte de la diferencia puede venir del interés propio». En DESC basta una frase.

**M2. «El interés propio […] no lo explica» y «basta para que capturen más» dicen más de lo medido.** FICHA:250-252 y 265, HALL:561, NOTA («Mirado después»).
Lo medido es cuánta luz por ciclo gana cada uno al subir un poco la captura, en la foto final y con los vecinos quietos. No es descendencia ni cuenta lo que pasa después. Mis cuentas dan lo mismo que las del autor (0,790 y 0,365 con las crías al lado; 0,443 y 0,350 lejos), y el signo apoya la frase. Pero nadie ha calculado qué diferencia de captura saldría de 0,44 frente a 0,35, así que «basta» no está demostrado.
*Arreglo:* «medido en luz por ciclo en el mundo final, el interés propio empuja al revés»; y «basta para» → «empuja en el mismo sentido, así que no hace falta suponer que sea por dañar a nadie».

**M3. DESC no marca lo mirado después.** DESC:30, pie de la gráfica de parientes: «A cada uno, por su cuenta, le compensa más subir la captura…». Es el análisis posterior; en FICHA, HALL y NOTA sí está marcado.
*Arreglo:* añadir «(calculado después de ver los datos)».

**M4. 27.4 usa la 4b para lo que el criterio dice que no sirve.** FICHA:9 y 268, HALL:564, DESC:14, NOTA:19.
El criterio 4b (FICHA:150) dice: «No es una prueba de si el coste para la carrera». El titular «no que cueste más» se apoya en esas dos series. Lo que lo sostiene es el argumento de las reglas (sin suerte, cambiar el coste equivale a cambiar de escala), y FICHA dice también que **con** suerte el coste sí cuenta. El resumen, DESC y NOTA omiten «sin suerte».
Además, «todos miden menos y siguen igual» (DESC:14) no es exacto: con coste 0,1, 0,5 y 5 viven 80, 109 y 175 organismos, y el gasto baja al 92 %.
*Arreglo:* «Si la altura decide sola el orden, subir su coste no la para: sale de las propias reglas, y las series con coste 0,1 y 5 encajan». En DESC, quitar «y siguen igual» y poner «y siguen gastando casi todo».

**M5. «Deja de haber carrera […] entre 0,38 y 0,56» no es el veredicto.** FICHA:268-269, HALL:564-565.
Con W = 128 (0,56) el veredicto fijado es «se queda a medias»: gasto 0,376. «No la hay» sale con W = 256, que son 0,93 unidades.
*Arreglo:* «La carrera baja de la mitad entre 0,38 y 0,56 unidades (W entre 64 y 128) y deja de haberla entre 0,56 y 0,93 (W entre 128 y 256)».

**M6. 27.3 calla la serie que matiza la caída de población.** FICHA:266, HALL:562.
En `altura-vuelve` la carrera se lleva lo mismo (98,0 % del sobrante; 12 semillas) y viven **851** organismos, no 109. O sea, la caída a 109 necesita la carrera **y** que el exceso se pierda. Está en `informe.txt`, pero «Resultados» no lo menciona; tampoco `altura-r16` (147).
*Arreglo:* una línea en «Exploratorio» y, en 27.3, «con el exceso perdido» más «si el exceso vuelve, la misma carrera deja 851 (exploratorio)».

**M7. La ayuda de un parámetro, en la app, contradice la ficha.** `js/motor/parametros.js:121` (`excesoLuz`): «si la captura es la misma cuando el exceso vuelve, quitarles la luz a los demás no tenía nada que ver». FICHA (criterio 2) dice que esa comparación sola «no dice por qué» y que no tendría que dar 0 aunque los demás no importaran.
*Arreglo:* «Control: sin la sombra del exceso. Compararlo a solas no dice por qué se captura más o menos; ver la ficha».

## MENOR

- **m1.** FICHA:263, HALL:559, DESC. 0,15 es la mejor **en luz aprovechada**. En población y energía gana 0,1: 2 033 organismos frente a 2 015, y 213 000 frente a 188 000 de energía. Decir «la que más luz aprovecha». El veredicto no cambia, porque el criterio se definió con la luz.
- **m2.** DESC:37, «criterios fijados antes de simular»: se fijaron antes de la tanda, pero después de los pilotos. Decirlo así.
- **m3.** FICHA:298, «techo de unos 0,86: el que alcanza en `lado1`»: es la cifra del piloto. En la tanda `lado1` da 0,874, y `edad` y `altura-r16` pasan de 0,90.
- **m4.** FICHA:161, «del 5 al 10 %»: en la tanda, las zonas de tres o más son el 11 % de las ocupadas [9; 13]. No tocar el criterio; anotarlo en «Resultados».
- **m5.** FICHA:299 dice que la 3, «si acaso, se queda corta», y FICHA:253, que una parte de los 0,169 puede sobrar. Juntar las dos: puede desviarse en ambos sentidos.
- **m6.** DESC:36, «porque se lo gasta todo en altura»: es la explicación prevista, no algo medido. Además, las zonas de tres o más existen porque alguien acaba de criar (suposición mía: puede inflar las crías de los de detrás). Poner «seguramente porque».
- **m7.** FICHA:255, «va por grados»: solo se hizo con el exceso perdido; con radio 2 y 4 no hay serie con el exceso devuelto. Decirlo.

## Comprobado y bien

- **Criterios:** entre `68282e3` y `4f885b4` no cambia ninguna cifra, corte ni condición. Solo cambian la hora límite y una nota añadida en cursiva, marcada como posterior. `luz-analisis.mjs`, `luz.mjs` y `luz.js` no cambian entre los criterios y los resultados. Las predicciones están marcadas como escritas tras los pilotos en FICHA y NOTA; HALL y DESC no las citan.
- **Cifras, con guion propio desde los 354 JSON:** coinciden los criterios 0 a 8 con sus intervalos y semillas, las 39 series y las cifras de los seis hallazgos. También la población por años de `altura-fija`, los 6 mundos extinguidos y lo de DESC (5,9 en medio año, 46 % de zonas vacías, siete veces más con sorteo). El guion del autor, en mi copia, regenera idénticos los seis archivos de resultados y las tres gráficas.
- **Tanda completa,** sin corte: no hay subconjunto sesgado. Repetí 3 semillas (`altura` 3 y 4, `fija0.9` 1) con el código de ahora y salen idénticas a las guardadas.
- **Regla apagada:** 40 simulaciones (20 archivos de parámetros, semillas 11 y 12, 48 × 24, 80 días) comparadas campo a campo con `18d2b4e`: ninguna distinta.
- **Tests:** 785 de 785 en la copia.
- **Fusión `2507dba`:** en HALL solo se añade; `articulos/` y las fichas ajenas no se tocan. En los `parametros.json` ajenos solo se añaden los 15 parámetros nuevos, con la regla apagada. No quedan enlaces al ancla antigua de IDEAS.
- **Sin tipos fijados de antemano:** dos genes continuos, iguales para todos.

**Sin comprobar:** la bibliografía (el cotejo de `bibliografia-a-fondo.md` no nombra a estos autores), la app en el navegador y las 9 comparaciones de casi dos años de la NOTA.

## Conclusión

**Se puede fusionar con estos cambios:** G1 y M1 a M7, todos de texto. Los menores, recomendables; m1, m2 y m3 son de una línea.

---

# Segunda pasada

- **Fecha:** 2026-12-28, 13:55
- **Commit revisado:** `efa0290`, frente a `4f885b4` y `68282e3`
- **Veredicto:** los 15 puntos están resueltos. No queda nada GRAVE ni MEDIO. **Se puede fusionar.**

## Los 15 puntos

| Punto | Estado | Comprobado en |
|---|---|---|
| G1 | resuelto | FICHA (tabla nueva en «Mirado después», 27.5 y predicción 7), HALL, DESC, NOTA |
| M1 | resuelto | FICHA (resumen y 27.2), HALL, DESC, NOTA, IDEAS; el README ya no lo da por hecho |
| M2 | resuelto | FICHA, HALL, NOTA. No queda «no lo explica» ni «basta para» |
| M3 | resuelto | DESC, pie de la gráfica de parientes |
| M4 | resuelto | FICHA (resumen y 27.4), HALL, DESC, NOTA |
| M5 | resuelto | FICHA (tabla, 4c, y 27.4), HALL. DESC y NOTA no dan el umbral |
| M6 | resuelto | FICHA («Exploratorio» y 27.3), HALL, DESC, NOTA; `altura-r16`, en FICHA |
| M7 | resuelto | `js/motor/parametros.js:121` |
| m1 | resuelto | FICHA, HALL, DESC, NOTA y la gráfica `tragedia.svg` |
| m2 | resuelto | DESC, NOTA |
| m3, m4, m5, m7 | resueltos | FICHA. El criterio 7 no se ha tocado: el 11 % está en «Resultados» |
| m6 | resuelto | DESC |

Las copias dicen lo mismo y con las mismas cifras.

## Lo nuevo, recalculado con guion propio desde los 12 JSON de `altura`

| Zonas de | Muertes al año | Diferencia, primero menos segundo | Crías al año | Crías por cada muerte |
|---|---|---|---|---|
| dos (primero; segundo) | 6,02; 6,39 | −0,375 [−0,894; 0,145] | 7,04; 20,6 | 1,17; 3,26 |
| tres o más (primero; segundo; último) | 7,72; 6,48; 120,3 | +1,24 [0,74; 1,74] | 9,57; 18,7; 25,8 | 1,24; 2,90; 0,22 |

- Primero menos último, en zonas de tres o más: −113 [−125; −100] muertes al año.
- Zonas de dos entre las compartidas, 77 % [74; 80]. Organismos en zonas de dos, 45 %; en las de tres o más, 21 %.
- Todo coincide con `tamano-de-zona.csv`, `posterior.txt` y los textos. Las frases dicen lo que los datos permiten: «no se distinguen», no «son iguales». También es correcto lo que el autor añade: el primero no muere menos que el segundo, sino algo más.
- **M5, redondeo:** la suerte efectiva con W = 256 es 0,9351 [0,918; 0,953]. Lo correcto es **0,94**; el 0,93 de mi primera pasada estaba mal redondeado.
- También coinciden las otras cifras nuevas: 2 033 y 2 015 organismos, 213 000 y 188 000 de energía, 851 y 83 %, 147 y 14 %, 0,874 y 0,907.
- «La caída a 109 necesita las dos cosas» (27.3) se sostiene: con una sola quedan 1 260 (altura gratis, exceso perdido) u 851 (altura que cuesta, exceso devuelto).

## Criterios, motor y tests

- **Criterios y predicciones:** idénticos a `68282e3`, salvo la nota en cursiva que ya había en `4f885b4`, marcada como posterior.
- **`parametros.js`:** cambia una línea, la ayuda de `excesoLuz`. Comparadas todas las definiciones sin las ayudas, son iguales. No cambia ningún otro archivo de `js/`.
- **`npm test`** en una copia fuera del worktree: 785 de 785.
- En esa copia, `luz-posterior.mjs` y `graficas-luz.mjs` regeneran idénticos los tres archivos de resultados y las tres gráficas.

## Lo que queda (MENOR, no impide fusionar)

- **n1.** FICHA:308, «Los seis primeros y el último estaban escritos antes de la tanda»: dos de esos seis se han retocado ahora. Propuesta: añadir «; el tercero y el cuarto se han corregido después».
- **n2.** `traspaso-experimento-27.md:3` y NOTA (estado y «Pendiente») dicen que falta esta segunda pasada. Ponerlo al día al fusionar.

**Sin comprobar:** lo mismo que en la primera pasada (bibliografía, la app en el navegador y las 9 comparaciones de casi dos años).

**Se puede fusionar.**
