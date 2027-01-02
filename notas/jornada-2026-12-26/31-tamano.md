# Experimento 31: tamaño, superficie y volumen

**Estado (28-12, tarde): terminado. Revisado en dos pasadas, fusionado en `main` y subido (`696786a`).** Tanda completa (320 simulaciones,
17 minutos).

## Qué ha salido

Medido, con los criterios fijados antes (la ficha tiene todas las cifras). **(a), (b) y los aciertos de (c) se deducen de las reglas:** la simulación los comprueba, no los descubre.

- **(a) Sí.** Se quedan en 0,99, empiecen pequeños o grandes (12 y 12 semillas).
- **(b) Sí.** Si todo crece como el cubo no hay óptimo: 34 y 46 de media en los años 3 a 6, y subiendo. Desde 5 la ventaja es muy pequeña, y no se ha medido qué lo hace subir.
- **(c) La principal, sí:** gana el que antes junta la energía de una cría, no el que más energía deja sobrante. **El conjunto,
  «vale en parte»:** 6 series aciertan y 1 falla (`unico-b2.5`). Yo esperaba «vale».
- **(d) Exploratorio.** Con caza en la que gana el mayor, sube a 1,12 y 1,33: que suba lo pone la regla, y cuánto, lo daba ya la ecuación. `caza-0.064` queda «no concluyente», porque una
  de sus simulaciones se extinguió: la ficha ya decía que con menos de 8 vivas por arranque no se concluye.

Mirado después de ver los datos, y así está escrito en la ficha:

- **Fallo mío de diseño en `unico-b2.5`:** la cuenta no tenía en cuenta el almacén. Ahí, por encima de 2,70 no cabe la energía de una cría, y el
  óptimo es 2,56. Los que empiezan grandes no crían nunca. Con almacén para 2 crías sale 2,39 desde los dos lados (8 y 8 simulaciones nuevas).
- **`caza-0.064` se hunde:** los 8 mundos que empiezan en 0,3 suben hasta el límite de vida, 2, y quedan 10 organismos o menos; los otros 8 empezaban ya en 1,8 y acaban igual. La cuenta no lo esperaba. Con los mismos ataques, si
  el tamaño no cuenta en la pelea, viven unos 320 (16 simulaciones nuevas).

Falló también lo que esperaba de `caza-0.064` (1,49), el valor de `todo-al-cubo` (15,4; el último día son 47 y 68) y de `sin-coste-fijo` (0,039; son 0,005) y, en parte, el tamaño de los desvíos.

## Comprobado al entregar

- Las cuentas del análisis, rehechas aparte en Python: los mismos tamaños en las 319 vivas y los mismos 38 intervalos (`comprobacion.py`, junto a la ficha).
- `npm test`: 837 en verde. Con la regla apagada, 17 juegos de parámetros con 3 semillas dan lo mismo que `main`, número a número. Con la regla
  encendida, las 38 series y arranques dan lo mismo antes y después de juntar `main`.
- Al juntar: con el tamaño encendido, `validar` apaga las tres lecturas del cromosoma que fijarían también el almacén, el umbral y la reserva.
- La app, en un Chrome sin ventana: carga el experimento, enseña el tamaño y las tres gráficas de la descripción, y no da errores.

## La revisión de las conclusiones (`revisiones/conclusiones-31.md`)

0 graves, 4 medios y 8 menores, todos de texto. He comprobado cada uno con los datos y **los he aceptado todos**. Tres cifras las he puesto distintas de las suyas: con «Gasto por seguir vivo» en 1,5 tardan alrededor de un año, no más; en el control de la caza la población baja al principio hasta 44, no hasta 60; y lo que daba la ecuación en `todo-al-cubo` y `sin-coste-fijo` es del último día, así que se compara con el último día y no con la media de los años 3 a 6.

Segunda pasada, sobre `cfb493e`: 0 graves, 1 medio y 6 menores, también de texto. Me da la razón en las tres cifras. Los siete retoques están hechos. El medio: escribimos que lo que mueve el tamaño pasados 5 y 0,1 es sobre todo la mutación, y no está medido; la mutación sube y baja por igual, así que sola no basta.

## Qué se ha hecho

Rama `experimento-31` (worktree `.claude/worktrees/experimento-31`).

- **La cuenta, comiteada antes de escribir la regla** (0bacb70): ficha con predicciones y criterios en
  `experimentos/31-tamano-superficie-volumen/EXPERIMENTO.md`, y `herramientas/tamano-prediccion.mjs`.
- **La regla** (d57b04e): `js/motor/tamano.js`, apagada por defecto. Un gen de tamaño *s* del que salen la luz que
  se capta (*s*²), el gasto (*s*³), lo que cuesta una cría (*s*³ más un coste fijo), el almacén y la fuerza. Lleva
  un gen testigo que no hace nada.
- **Simulación, análisis y tanda**: `herramientas/tamano.mjs`, `tamano-analisis.mjs`, `tamano-series.mjs` y
  `lanza.sh`. Son 320 simulaciones en 19 series, cada una desde tamaños pequeños y grandes.
- **Comprobado entonces (26-12):** `npm test` en verde (502). Con la regla apagada, los experimentos anteriores dan el mismo estado,
  número a número, que `origin/main`: las ocho fichas y las otras dos partes del experimento 8, con 3 semillas cada
  una (tablero de 32 × 16, 20 000 ciclos). `lanza.sh` se ha ensayado con archivos vacíos (corte por tiempo, por hora
  y reanudación), no con simulaciones de verdad.

## La predicción

El tamaño que gana no es el que más energía deja sobrante, sino el que **antes junta la energía de una cría**
(el mínimo de coste de la cría / energía sobrante por ciclo). El sitio libre y la muerte al azar son iguales para
todos, así que competir con los vecinos no debería mover el óptimo. En la base sale 1, y el máximo sobrante, 1,33.

- Si todo crece igual (los tres exponentes a 3), no hay óptimo: el tamaño sube, y la selección se va apagando.
- Igualar solo captación y gasto no basta para quitarlo, porque la cría cuesta su volumen.
- Sin un coste fijo por cría, gana siempre el más pequeño, hasta el límite de una cría por ciclo.

## La revisión del diseño (`revisiones/diseno-31.md`)

Dijo que la tanda podía correr tal cual y que había que corregir el análisis y la ficha antes de tener datos. **He
aceptado todo**, y está hecho con la tanda aún sin empezar:

- La cuenta «acierta» en una serie solo si acierta desde los dos tamaños de partida. Antes podía salir «vale» sin que
  los dos llegaran al mismo sitio. Hay un test con el caso del revisor.
- «Vale en parte» y «rival no descartada» ya no salen por tener intervalos anchos.
- El veredicto principal sale de `base` y `gasto-0.125`, las únicas que distinguen con claridad mi cuenta de la del
  máximo sobrante.
- La ficha dice que el resultado de cambiar la mortalidad comprueba el motor, y que no es un hallazgo.
- Menores: años de cada piloto en `pilotos.csv`, la cifra de `todo-al-cubo` (llegó a 14, no a 17), los datos crudos en
  `.gitignore` y el tamaño vacío, no 1, para una simulación extinguida.

No he descartado nada. Una cosa que avisó y no depende de mí: por el sitio que ocupa en la cola, la tanda puede no llegar
a correr antes del lunes a las 13:30. Si pasara, basta volver a encolar la misma orden con otra `HASTA`.

## Decisiones que he tomado yo y que puedes cambiar

- La capacidad, el umbral y la reserva dejan de ser genes y salen del tamaño. Alternativa: dejarlos evolucionar.
- El almacén es de 1,2 crías. Con uno grande la selección debería ser más floja; hay una serie que lo mira (`almacen-10`).
- La cría nace con el tamaño de la madre y no crece. Alternativa: nacer pequeña y crecer.
- El control sin óptimo iguala los tres exponentes, no solo captación y gasto.
- Sin noche, estaciones ni movimiento, para poder hacer la cuenta a mano.
- En la caza, todos atacan y se defienden igual y solo cuenta el tamaño. Alternativa: que evolucione también el reparto.
- Se cuenta como acierto que el intervalo del 95 % quepa en un ±10 % de lo predicho.

## Ideas que han surgido

- Crías que nacen pequeñas y crecen: entonces importa cuándo dejar de crecer, y la cuenta es otra.
- Que la muerte al azar dependa del tamaño: es lo que en teoría sí movería el óptimo.
- Dos tamaños a la vez: con caza, ¿puede partirse la población en grandes que comen y pequeños que crían deprisa?

## Pendiente

Que lo revise Juan Luis. Como experimento: la gradación de la caza entre 0,016 y 0,064 ataques, para ver cuándo se hunde
la población. Los datos de cada simulación están en `crudos.tar.gz`, junto a la ficha, y en `/tmp/eco-cola/exp31-*` (no van a git).
