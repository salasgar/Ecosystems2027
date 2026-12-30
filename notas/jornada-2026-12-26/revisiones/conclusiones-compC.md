# Revisión de las conclusiones de `comprobaciones-8` (8.10 a 8.13, 8.19 a 8.21 y 8.23)

- **Fecha:** 2026-12-28. **Commit revisado:** `a0b1772` (rama `comprobaciones-8`). Primera pasada.
- **Veredicto:** los veredictos se sostienen, con matices que hay que escribir. **Se puede fusionar con tres cambios de texto** (M1 a M3). No hay que simular nada más.
- **Hallazgos:** 0 graves, 3 medios, 7 menores.

Rutas: `RESULTADOS.md` y `PLAN.md` son los de `experimentos/comprobaciones-8/`; `EXPERIMENTO.md` y las `descripcion.html`, los de `experimentos/08-cromosoma-circular/`. Lo que sigue está verificado (recalculado o leído) salvo donde dice «supongo».

## GRAVE

Ninguno.

## MEDIO

**M1. La hipótesis «les faltaba encontrar el código, no el sitio» calla dos datos en contra.** `notas/jornada-2026-12-26/comprobaciones-8.md:28` («sobre todo encontrar el código, no el sitio») y `RESULTADOS.md:60` («lo que faltaba en gran parte era encontrar el código»). Está bien marcada como hipótesis y como posterior en los dos sitios, y `HALLAZGOS.md` no la incluye. Pero:
- **Con la tabla de la nota y 34 letras el código sí se encuentra.** Lo dice la ficha (`EXPERIMENTO.md:1600`: las seis semillas llegan al 5 % de la población y ninguna puebla una zona). En los CSV, que guardan una parte de las muestras, lo veo en 5 de 6, con máximos de hasta el 51 %. Lo que cambia con las tablas 1 y 2 es que se encuentra mucho más a menudo: está en el 5 % o más de la población del 12 al 100 % del tiempo, según la semilla, frente al 0 a 44 % con la tabla 0.
- **El efecto de la longitud no se reduce con códigos corrientes:** 150 menos 34 letras da 1,67 nichos con la tabla 0, 1,60 con la 1 y 1,95 con la 2. Si lo que limita fuera sobre todo encontrar el código, cabría esperar que bajara. No lo descarta, porque al alargar también se encuentran más códigos, pero hay que decirlo.
- **Propongo:** en los dos sitios, «Hipótesis (posterior): con la tabla de la nota, a los cromosomas cortos les faltaban en parte ocasiones de encontrar el código. Con ella el código llega a aparecer y no prospera, y con códigos corrientes la longitud sigue contando lo mismo (1,60 y 1,95 nichos, frente a 1,67), así que el sitio puede contar también». Quitar «no el sitio».

**M2. La lista de sitios donde aparecen las frases no está completa.** `RESULTADOS.md:148-161`. Faltan:

| Hallazgo | Sitio | Qué dice |
|---|---|---|
| 8.21 | `sustancias/descripcion.html:74` | «Lo que no se sabe todavía: por qué los cromosomas cortos no salen de la zona sin tóxicos». Es la gemela, visible en la app, de la pregunta abierta que sí se propone cambiar |
| 8.12 y 8.13 | `EXPERIMENTO.md:885-888` | «La respuesta a la pregunta del encargo» |
| 8.13 | `EXPERIMENTO.md:680-683` | «Hay más tipos cuanto más sitio hay»; atribuye al sitio lo que la medida no separa |
| 8.21 | `sustancias/descripcion.html:67` | «Con 34 deja a todos en el cuarto sin tóxicos». Vale para la tabla 0, que es la que carga la app: basta anotarlo |
| 8.23 | `sustancias/descripcion.html:48` y `EXPERIMENTO.md:1644` | Texto alternativo de la figura y «vacío: sí»; valen para la tabla 0 |
| 8.19 | `experimentos/IDEAS.md:18` | «Ahí sí conviven especialistas de cada zona, más cuanto más largo es el cromosoma» (la línea ya está en la lista, pero solo para 8.11 y 8.21) |

`traspaso-ecosystems2027.md:123-125` y `traspaso-experimento-8.md:20-21` las repiten, pero son traspasos antiguos; no hace falta tocarlos.

**M3. El 8.11 dice más de lo que da su veredicto.** `RESULTADOS.md:122` y `136`.
- «Con la 2, **al revés**: queda el 74 % de la defensa y el 42 % de la reproducción» da a entender que con la tabla 2 se pierde la reproducción. El veredicto de la reproducción es «no se puede decidir»: 4 poblaciones por encima de 5 y ninguna por debajo de 2.
- La frase propuesta para `HALLAZGOS.md` no lleva dos avisos que sí están en otras partes del informe: que con la tabla 2 son 7 simulaciones y el resultado depende de excluir la extinguida (con ella, −1,40 [−3,50 a 0,70]), y que la tabla 2 cambia también lo fácil que es subir de nivel y puede leer trozos de defensa dentro de otros genes.
- **Propongo:** en 122, «Con la 2, la defensa aguanta (74 %) y la reproducción baja al 42 % de media, sin que el criterio permita decidir». En la propuesta, añadir: «El 74 % sale de 7 simulaciones, sin una que se extinguió; con ella no se puede decidir. La tabla 2 cambia también lo fácil que es subir de nivel».

## MENOR

1. **Medidas distintas de las publicadas, sin avisar.** `HALLAZGOS.md:378` dice «con la de la nota eran 3 y 4 de 6» y el 8.19, en la misma página, «5 o 6 de 6». Es otra medida, más estricta (los dos especialistas a la vez, no «dos nichos o más»). Añadir «con esta medida». Lo mismo en `RESULTADOS.md:139`. En la 141, los nichos no cuentan a quienes no vivirían en ninguna zona; el 1,02 y el 3,42 publicados, sí.
2. **8.20** (`RESULTADOS.md:83-96` y `140`). Falta decir que el «un solo nicho» publicado también sale aquí (1,00 en los 16 controles) y que no podía salir otra cosa, porque con zonas iguales el nicho es «todas» o «ninguna» (auditoría del 8). Tampoco dice qué hacer con el titular, «Lo que la da es que el tablero sea desigual, no que haya más capacidades».
3. **La predicción principal fallida** está en `RESULTADOS.md:65` y en `127`, bien dicha. No está en la nota, que es lo que se lee primero. Añadir media línea junto a la hipótesis.
4. **«No hay veredicto con menos de 8 semillas completas»** (`PLAN.md`) y el veredicto de la defensa con n = 7. La lectura del autor (la extinguida está completa; solo sale de las medias) es la razonable, y el plan escribe las dos reglas. Conviene decirlo en una frase en `RESULTADOS.md:27-37`.
5. **`correcciones-auditoria`** (`RESULTADOS.md:131`). No a todos les pone «falta repetirlo con otras tablas»: el aviso del 8.20 es por el control y el del 8.23, por ser dos de seis. Además reescribe las frases, así que las «frases actuales» de la tabla dejarían de coincidir. Esa rama ya da conflicto en `HALLAZGOS.md`, `IDEAS.md` y `README.md` con `main`, sin contar esta.
6. **8.23** (`RESULTADOS.md:142`). El titular nuevo, «el que más cuesta poblar», es cierto (con 150 letras, 8 de 16 frente a 16 de 16 en cada zona con un tóxico), pero ningún criterio lo preguntaba. Marcarlo como posterior.
7. **Intervalos** (`RESULTADOS.md:37`). Se puede añadir que esta revisión los ha recalculado aparte y coinciden.

## Los puntos del encargo

**Criterios.** El plan entre `95e713c` y `a0b1772` solo cambia en tres sitios: la sección del 8.26, una fila de decisiones y el párrafo del margen (hora límite y nombre de `compC-3`). Ningún criterio de los juzgados. Los nueve veredictos salen de aplicarlos tal cual.

**El fallo de las extinguidas.** Correcto y bien contado.
- La exclusión está en el plan desde `9e809e6` (26-12, 20:31), línea 53, y en `e39fa0d` y `95e713c`, línea 61. La primera simulación empezó el 28-12 a las 5:55.
- El arreglo es solo eso: `medidas.mjs` recibe las funciones que estaban en `analiza.mjs`, sin cambiar las cuentas, y se añade la exclusión.
- He pasado el programa anterior al arreglo por los mismos datos: solo cambian líneas de la tabla 2 con 34 letras sin tóxicos, y solo un veredicto, el de la defensa.
- De los 112 informes, el único con extinción es `capacidades-tabla2-L34-s208`.
- El antes y el después están en `RESULTADOS.md:25-37`, en `HALLAZGOS.md:381` y en la nota.

**La herramienta.** En una copia, 1,5 años con tóxicos (75 letras, tabla 1) y sin ellos (34 letras, tabla 2): sin `--detalle`, el CSV es idéntico byte a byte al de `main` y el informe también, salvo la ruta de salida. Con `--detalle si`, las columnas comunes y el informe son iguales. Por lectura, solo añade columnas. No he probado el reparto uniforme.

**Lo publicado no se toca.** En `HALLAZGOS.md` solo se añaden 13 líneas. Fuera de la carpeta de comprobaciones solo cambian ese archivo, la herramienta y un test nuevo. Nada en `js/`, `articulos/` ni en fichas.

**Tests.** 821 de 821 en una copia de `a0b1772`.

**Fusión.** `git merge-tree` con `origin/main` (`e0626a3`): sin conflictos. Lo que añade `main` no toca `js/` ni `herramientas/`.

**El plan de `compC-3` (8.26).** Comiteado a las 14:42:53, el mismo segundo en que entró en la cola; a las 14:52 no había empezado. Tiene criterio y predicción en las cuatro preguntas, la misma orden que las series publicadas (salvo semillas, detalle y muestras guardadas) y es razonable. Dos mejoras, solo de análisis:
- **4B mezcla dos causas:** otras semillas y otra forma de medir. El `.txt` de cada simulación ya trae la medida antigua («muertes dep.», media de porcentajes). Dar las dos medidas sobre las mismas simulaciones nuevas dice cuánto rebaja la antigua, sin simular más.
- Las medias son de las que sobreviven, y las extinguidas ya asentadas pueden ser las de más depredación (lo supongo, por el caso del 8.30). Decirlo junto a la cifra.

## Qué he recalculado

Con un guion propio en Python (t de Student por integración numérica, Clopper y Pearson y Fisher exactos), desde los CSV. **Coincide todo, con sus intervalos y su n:**
- 1A y 1E: recuentos, intervalos y las tres p (0,0097, 0,031 y 0,051). 1B: las tres tablas, y sin la semilla 205. 1C: 14 y 15 de 16, y 3 y 4 de 6 con la tabla 0. 1D: diferencia, control, mismos años y capacidad sin efecto.
- 2A a 2D: la tabla de niveles entera, las diferencias, los porcentajes que quedan y las cifras con la extinguida dentro.
- Posteriores: niveles en las zonas pobladas, quién lleva los dos códigos, años del cuarto con los dos tóxicos, 9 de 43 y los cazadores de la semilla 208 (10 % o más, sin huecos, del año 7,0 al 31,2).
- `analiza.mjs` y `posterior.mjs` regeneran sus informes idénticos.

**Sin comprobar:** el «otro programa» del autor, que no está en el repositorio; que las simulaciones se repitan enteras (no he vuelto a correr ninguna de 40 o 100 años), y que dentro de otros genes se lean trozos de defensa con la tabla 2.

**Se puede fusionar con estos cambios:** M1, M2 y M3. Los menores, si da tiempo.

---

# Segunda pasada

- **Fecha:** 2026-12-28, 15:04. **Commit revisado:** `d2faa24` (con `6dc8cd8` y `6c7d469`), y la nota del árbol principal, sin comitear.
- **Veredicto:** los tres puntos medios de la primera pasada están resueltos. Hay **un fallo nuevo, en el programa de `compC-3`**, que se arregla en una línea. **Se puede fusionar con tres retoques.**
- **Queda:** 0 graves, 1 medio, 2 menores.

## Lo que queda

**MEDIO. `ataques.mjs:38`: el informe de `compC-3` se para si una simulación se extingue antes del año 50.** Lo introduce `6dc8cd8`.
- `parteDelInforme` se llama también con las extinguidas. Si no queda nadie en la ventana, el informe de la simulación dice «muertes por depredación — ± — %», la función no encuentra un número y lanza un error. No se escribe ningún veredicto, ni de las que sí sobreviven.
- **Comprobado** con una simulación real que se extingue el día 327 (300 letras, cuatro tipos, semilla 5): con `6dc8cd8` se para; con la versión de `a0b1772`, no.
- Va a pasar casi seguro: las tres extinguidas de las series publicadas `L150-t4` y `L300-t4`, de 12, lo hicieron antes del año 50.
- Las simulaciones no se pierden: el informe se hace al final y se puede repetir. No hay que parar ni volver a encolar la tanda.
- **Arreglo, probado:** `m.antigua = m.fracasa ? NaN : parteDelInforme(informe);`. Conviene un caso en el test con una extinguida. No cambia criterios ni simulaciones, y no toca `js/` ni `herramientas/`. Mejor antes de que empiece la tanda.

**MENOR 1. Falta un sitio en la lista del 8.21, y toca la hipótesis.** `EXPERIMENTO.md:1466-1475`: «**Lo que frena es encontrar el código nuevo, no el sitio**», con «lo que se mide es sobre todo cuánto se tarda en encontrar cada código». Es de los pilotos de 20 años, pero es justo la frase que se ha quitado de aquí. **Texto para la tabla (`RESULTADOS.md:166`):** «1466-1475 (pilotos de 20 años: “lo que frena es encontrar el código nuevo, no el sitio”; matizar con la hipótesis de 1A)».

**MENOR 2. Lo que hay que conservar de los avisos de `correcciones-auditoria` no es solo lo del 8.21 y el 8.23.** `RESULTADOS.md:139-140` y la nota, línea 39. También dicen algo más:
- 8.10: el sitio y las posiciones donde puede aparecer un código no están separados. La propuesta del 8.10 no lo recoge.
- 8.13: la diferencia la sostienen los extremos, 34 y 300 letras.
- 8.19: leído de forma estricta, el criterio fijado de antemano se cumple con 150 y 300 letras, y no con 75 ni 102.
- **Texto:** añadir «en 8.10, que no están separados el sitio y las posiciones donde puede aparecer un código; en 8.13, que la diferencia la sostienen los extremos; en 8.19, que el criterio de antemano, leído de forma estricta, no se cumple con 75 ni 102 letras». En la nota, «salvo lo que dicen de más (está en `RESULTADOS.md`)».

## Los diez puntos de la primera pasada

| Punto | Estado |
|---|---|
| M1, hipótesis | **Resuelto.** Los dos datos en contra están en `RESULTADOS.md:65-66` y en la nota, y sigue marcada como posterior |
| M2, lista de sitios | **Resuelto**, salvo el sitio del menor 1. He buscado en todos los `.md`, `.html` y `.js` versionados: en lo que se ve en la app no falta ninguno, y las líneas añadidas son correctas |
| M3, 8.11 | **Resuelto** en `RESULTADOS.md`, `HALLAZGOS.md` y la nota |
| Menor 1, medidas distintas | **Resuelto.** El 1,02 y el 2,68 publicados salen al contar también a quienes no vivirían en ninguna zona (1,015 y 2,685 con las muestras guardadas) |
| Menor 2, 8.20 | **Resuelto.** El titular nuevo dice menos que el anterior y se explica por qué |
| Menor 3, predicción fallida | **Resuelto** en la nota |
| Menor 4, n = 7 | **Resuelto** |
| Menor 5, `correcciones-auditoria` | **A medias:** ver el menor 2. **El matiz del autor es correcto y yo me quedé corto:** los avisos del 8.20 y del 8.23 también piden otras tablas de código |
| Menor 6, titular del 8.23 | **Resuelto** |
| Menor 7, intervalos | **Resuelto** |

## Lo nuevo

- **Apartados 11 y 12 de `posterior.txt`:** rehechos con un guion mío; coinciden, semilla a semilla. También el «1 de cada 20» y el «1 de cada 10» de las muestras.
- **`verifica.py`:** ejecutado en una copia, 1104 comparaciones y ninguna distinta. No usa `medidas.mjs`, no calcula intervalos y lo dice. Compara con `por-simulacion.csv`. No puedo comprobar cómo era el original que se borró.
- **`compC-3`:** el plan solo gana cuatro líneas, sin quitar ninguna; criterios, predicciones y `lanza-ataques.sh` no cambian. El commit es de las 14:57:08, y a las 15:03 la tanda no había empezado. Las dos medidas se restan simulación a simulación, que aquí es lo correcto.
- **Afirmaciones nuevas:** no he encontrado ninguna sin respaldo.
- **Lo que no debía cambiar:** en `HALLAZGOS.md`, solo su entrada. `js/` y `articulos/`, sin cambios. En `herramientas/`, solo `--detalle`, como en la primera pasada. Los informes con los veredictos son los mismos y se regeneran idénticos.
- **Tests:** 821 de 821 en una copia. **Fusión** con `origin/main` (`e0626a3`): sin conflictos.

**Se puede fusionar con estos retoques:** (1) la línea 38 de `ataques.mjs`, con su test; (2) el sitio que falta en la lista del 8.21; (3) la frase sobre los avisos de `correcciones-auditoria`. No hace falta una tercera pasada.
