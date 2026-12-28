# Tests de las herramientas de medida

*Jornada del 2026-12-26. Hecho por Claude (Sonnet 5.6). Sin revisar por Juan Luis.*

## Estado

Terminado, con las correcciones de la revisión independiente (`revisiones/tests-herramientas.md`, hecha por otra
sesión). Rama `tests-herramientas` (worktree `.claude/worktrees/tests-herramientas`), 35 commits sobre
`origin/main` (`3cd49dd`). **Ni fusionada ni subida**: lo decides tú. 75 tests nuevos;
`npm test`, 562 de 562, sin pendientes. No he recalculado ni reescrito ningún resultado publicado.

## Qué queda por defecto y qué es opción

Dos arreglos de la primera entrega cambiaban lo que dicen los artículos sin que yo lo avisara. Ahora **por
defecto se calcula como antes** y lo nuevo hay que pedirlo:

| En `analizar-genealogia` | Por defecto | Opción |
|---|---|---|
| Qué fotosíntesis cubre gastos con la luz por latitud | la misma en todo el tablero (la del ecuador) | `--umbral-luz fila`: la de cada fila |
| «Veces que un linaje de plantas se hace cazador» | todo linaje de cazadores, con los de sin antepasado juntos | `--linajes pasos`: solo si el antepasado de la muestra anterior no cazaba |

**Cuánto cambiaría el umbral por fila las cifras publicadas** del artículo de los callejones (medido por el revisor
con las genealogías reales, sobre la primera versión del arreglo):

| Mundo | Medida | Publicado | Con umbral por fila |
|---|---|---|---|
| 03:32 s1 | Tiempo en que conviven las tres formas (el criterio es más del 50 %) | 63,2 % | 47,4 % |
| 02:57 s1 | Lo mismo | 14,6 % | 46,1 % |
| 02:23 s1 | Expuestas que siguen expuestas a 1 año | 95,8 % | 64,9 % |
| 02:23 s1 | Expuestas atrapadas | 65,3 % | 32,5 % |
| 02:57 s4 | Energía de los cazadores que viene de presas | 99,6 % | 62,8 % |

La última fila tenía además un error (quién cazaba se había apuntado con el umbral del ecuador). Ahora
`genealogia-cromosoma` apunta las dos cosas (`caza` y `cazaFila`); con `--umbral-luz fila` y una genealogía antigua,
la medida 2 no se calcula y se avisa. Con esta opción es «cazadora» toda planta con algo de ataque en una fila donde
su luz no le basta: el informe lo dice. Queda **pendiente decidir** si esas plantas deben ser una clase aparte, fuera
de la mediana del ataque (lo que propone el revisor).

Comprobado en la genealogía real 02:23 s1: sin opciones, texto y JSON idénticos a los de `main`. Los linajes por
fundador contaban en el mundo de juguete 61 «pasos», de los que solo 3 lo eran (lo vio el revisor); con
`--linajes pasos` salen 3 y 58 aparte. Sin la opción, 15, como antes. La opción no puede saber si la cría sin
antepasado de un sembrado vegetal se hizo cazadora dentro del mismo tramo: no la cuenta.

## Cómo revisarlo en diez minutos

```
git log --reverse --oneline origin/main..tests-herramientas
git diff origin/main tests-herramientas --stat
cd .claude/worktrees/tests-herramientas && node --test tests/herramientas-*.test.js
```

- Los tres primeros commits (y `05302e8`, más adelante) son tests de lo que ya estaba bien y el cambio para importar las
  herramientas. Después vienen 14 pares «test que falla» / «arreglo», uno por fallo.
- En cada «test que falla» el test está marcado `todo`: falla, pero `npm test` sigue en verde. Su arreglo
  quita la marca. Lo he comprobado commit a commit.
- Para rechazar un arreglo: `git revert` de su commit (el test vuelve a quedar como pendiente). Tres chocan con
  cambios posteriores: `fbe4e6d`, `008ac31` y `7fa440d`.
- Los tres últimos commits son los de la revisión: las dos opciones y los tests de lo que se escapaba.
- Si tienes poco tiempo, mira los arreglos que cambian cifras: cociente de totales, «ninguna» como nicho,
  zonas ponderadas y n − 1.

## Qué herramientas tienen ya tests

| Archivo de `tests/` | Herramientas | Tests |
|---|---|---|
| `herramientas-cromosoma-capacidades` | `cromosoma-capacidades` (8) | 18 |
| `herramientas-genealogia` | `genealogia-cromosoma`, `analizar-genealogia`, `viable` (8 y artículo) | 18 |
| `herramientas-capacidades` | `capacidades` (6) | 11 |
| `herramientas-longitud` | `longitud-cromosoma`, `comparar-longitud` (19) | 7 |
| `herramientas-otras` | `cromosoma` (8), `cadena` (4), `rutas` y `rutas-maneras` (17), `desplazamiento` (1), `latitud` | 8 |
| `herramientas-comunes` | `argumentos`, `armas` | 5 |
| `herramientas-especies` | `especies` (2 y 3) | 6 |
| `herramientas-tipos-ataque` | `comparar-tipos-ataque` (8) | 2 |

## El cambio para poder probarlas (`1c41e8f`)

El bloque principal de 12 herramientas está ahora en `programa(argumentos)`, y solo arranca si el archivo es el
que se ejecuta (`herramientas/programa.mjs`). Algunas cuentas pasan a funciones exportadas. Comprobado con
mundos de juguete: informes, CSV, JSON, gráficas y binarios **idénticos byte a byte** antes y después de ese
commit. No he podido repetir las simulaciones largas de `experimentos/*/resultados/`; `comparar-longitud`, que
sí lee esos datos guardados, da lo mismo.

## Fallos, con su test y su arreglo

| Fallo | Test | Arreglo | Qué hallazgos publicados toca si se repiten las corridas |
|---|---|---|---|
| Muertes por depredación, energía de presas y demás: media de cocientes (auditoría 2). El tramo de la extinción no contaba | `8694106` | `fbe4e6d` | Depredación y energía de presas: 8.12, 8.16, 8.17 (ya recalculados en `correcciones-auditoria`) y 8.26 |
| Faltaba la clase «ni cubre gastos ni ataca» (8.12) | `61e6811` | `d1722ce` | Ninguna cifra cambia; se añade una |
| Semillas extinguidas que desaparecen de las medias: ahora dice «n = 5 de 6» (`cromosoma-capacidades`) | `6dd4938` | `1414629` | Ninguna cifra cambia |
| Lo mismo en `longitud-cromosoma` | `e576305` | `8924a83` | Ninguna cifra cambia |
| «ninguna» contaba como un nicho | `42cd5b2` | `ed3aec2` | 8.19-8.23 |
| Niveles por zona sin ponderar por organismos | `2d71d81` | `8492d71` | 8.19-8.22: la diferencia entre zonas sale mayor (con 75 letras, resistencia 2: de 1,97 a 2,64 puntos, según el revisor). `correcciones-auditoria` da en 8.20 las cifras sin ponderar |
| CSV de `especies`: 27 nombres para 33 columnas | `3b33126` | `9073cdb` | Ninguno: los CSV publicados de 2 y 3 se hicieron con tres especies y cuadran |
| Error típico dividido por n (`capacidades`) | `728a822` | `792873d` | 6.2, 6.3 y 6.7 (± un 9 % mayores) |
| Detector de ciclos ciego a periodos largos con deriva | `f69a32a` | `f508fbd` | 6.1. He pasado el detector nuevo por las 52 series guardadas del 6: ninguna cambia |
| Umbral de «vive de la luz» del ecuador en todo el tablero (artículo) | `f034347` | `008ac31`, `c6978bc` | **Nada sin la opción.** Con `--umbral-luz fila`, la tabla de arriba |
| Niveles de la genealogía redondeados a décimas | `6f5cf3e` | `7fa440d` | Artículo; efecto mínimo. Las genealogías antiguas se siguen leyendo |
| Genealogía con longitud variable: no avisaba | `82d8c31` | `266e8f6` | Ninguno. Además avisa de que solo mira un tipo de ataque |
| `latitud` perdía el último periodo si la población se extinguía | `def0c8f` | `d063d1a` | Ninguno |
| Cazadores sin antepasado de una muestra juntos en un solo linaje | `dcf378b` | `6e711cf`, `e4522d6` | **Nada sin la opción.** El texto del artículo usa los linajes grandes, no el total |

## Fallos y avisos nuevos, que la auditoría no vio

1. **El arreglo obvio de los linajes está mal.** Dar un linaje a cada cazador sin antepasado separa hermanos:
   las crías de un sembrado nacidas en el mismo tramo tampoco tienen antepasado. En el mundo de juguete el
   recuento pasaba de 15 a 3 674; agrupando por fundador quedaba en 61, que tampoco era lo que dice el título (ver arriba).
2. El tramo en que se extingue la población no entraba en los porcentajes de muertes (arreglado con el primer par).
3. `cromosoma.mjs`: su media no descarta lo que no es número. Si una semilla encendida se extingue, la línea
   «Al final: nivel medio de fotosíntesis…» sale con raya. Leído en el código; sin test ni arreglo.
4. `analizar-genealogia`: si el tablero no llega nunca a 2 000 organismos, el apartado 5e sale vacío sin avisar.
   Leído en el código.
5. `capacidades.mjs`, fila «media ± desviación entre semillas»: divide por n. No es un error típico y no la he tocado.
6. Los `--resumenes` en JSON guardados con el código antiguo y con el nuevo definen distinto los porcentajes:
   no mezclarlos en una misma comparación (`comparar-tipos-ataque` y las tandas de `comprobaciones-8`).
7. La auditoría decía que el título de `comparar-longitud` dice siempre «años 20 a 40»: en el código actual
   sale de los datos.

## Lo que queda sin cubrir

**Roturas a propósito.** El revisor rompió las herramientas de 26 maneras y los tests no notaban 17.
Ahora saltan las 17 (comprobado rompiendo una copia; las 26 se detectan). He añadido además las de dar la vuelta al tablero en las parejas comestibles (se detecta). Que las
17 estén cubiertas no quiere decir que lo esté todo: de `analizar-genealogia` siguen sin test los apartados 5c
(disposición y techos), la parte de 5d sobre descendientes de atrapadas, 5e (incluido el umbral de las mudanzas con
`--umbral-luz fila`), el árbol y las formas de las gráficas; de `desplazamiento`, lo que no sea el resumen de las
muertes; de `especies`, la tabla por latitud y estación. Las dos roturas del revisor que no llegaron a cambiar el
código (sobre `rutas-maneras` y las parejas comestibles) no cuentan en las 26.

- **Sin tests:** `barrido`, `calibrar`, `capacidad-necesaria`, `muertes-y-cria`, `linajes`, `resumen-latitud`,
  `duracion-cazadores`, `cromosoma-al-azar`, `rutas-al-azar`, `rutas-ni-mueren`, las `graficas-*`, `capturas`,
  `rendimiento`, los guiones `.sh` y `servir.py`.
- Los `analiza.mjs` de los experimentos 3 y 4 (están en `experimentos/`, fuera de mi encargo).
- Las herramientas que solo están en otras ramas (16 y 18 en adelante).
- **De la auditoría, sin arreglar:** la referencia de la distancia genética «entre / dentro» (hace falta el
  control, no es un fallo de la herramienta); `cadena` cuando falla un hilo; `especies` y `latitud` con
  `diaInicial` distinto de 0; extinción contada desde el día 0 o el 1; los porcentajes por letra de 8.7 y 8.8 y
  las medianas solo de las semillas encendidas de `cromosoma.mjs` (son definiciones).
- Los CSV de sustancias conservan las columnas `nichos_efectivos` y `nichos_conviven` con la definición nueva, y no
  tienen columnas «sin nicho» ni «ni luz ni ataque»: no mezclar CSV de antes y de después.
- El detector de ciclos nuevo sigue sin ver periodos de 2 000 o 3 000 días si hay ruido (series sintéticas del
  revisor): el aviso de 6.1 sobre ciclos de varios años sigue haciendo falta.
- `graficas-cromosoma-capacidades` sigue promediando los cocientes por muestra del CSV y sin decir cuántas
  semillas entran: su figura de depredación no coincidirá con el informe nuevo.

## Al fusionar

Fusión de prueba (`git merge-tree`): limpia con `main`, `correcciones-auditoria`, las tres `comprobaciones-*` y
las ramas 18 y 20 a 29. Con `comprobaciones-8`, además, los tests de la primera entrega pasaban sobre el resultado (queda la clave
`sinNicho` repetida en un objeto, con el mismo valor: se puede borrar una). **Con `barreras` habrá conflictos**
en `cadena`, `capacidades`, `desplazamiento` y `especies`, por el cambio a `programa()`; `experimento-16` ya
chocaba con `origin/main`. Las fusiones de prueba son de antes de los tres commits de la revisión; el revisor avisa de que no conviene llevar esta herramienta a `comprobaciones-16-19` con una tanda en marcha.

## Decisiones que he tomado yo y que puedes cambiar

- Cociente de totales también en perdonados, peleas y comidos por tipo, nutrientes y tóxico, no solo en las dos
  medidas de la auditoría. Alternativa: dejar esas como media.
- «n = x de y» solo se escribe cuando falta alguna semilla, para no cambiar los demás informes.
- El detector de ciclos quita una recta antes de la autocorrelación; la amplitud se mide como antes.
- En 5e con `--umbral-luz fila`, el umbral es el de la fila de en medio de las que ocupan los que llevan el gen en
  el sitio nuevo.
- El umbral por fila usa la media de luz de todo el año en cada fila; no tiene en cuenta una luz que cambie
  con los años.
- Con `--linajes pasos`, un antepasado que no cazaba cuenta como «planta» aunque no viviera ni de la luz ni de cazar.

## Ideas que han surgido

- Que las herramientas guarden en su CSV los totales (muertes, energía) y no solo cocientes, como hace el
  `--detalle` de `comprobaciones-8`: así se podrían corregir cuentas sin volver a simular.
- Que cada informe lleve el commit con que se calculó, para saber qué definición usa.
