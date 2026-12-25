# Traspaso — Ecosystems2027, experimento 8 (tercera parte: tóxicos y nutrientes)

Actualizado: 2026-12-25 · Sesiones previas en este experimento: varias (primera y segunda parte, ya en `main`)

El traspaso general del proyecto es `traspaso-ecosystems2027.md`. Este archivo lleva solo el
experimento 8, que se trabaja en el worktree
`/Users/salasgar/Documents/git/Ecosystems2027/.claude/worktrees/experimento-8` (rama `experimento-8`).

## Objetivo

Comprobar la hipótesis de Juan Luis: que las capacidades compitan por el sitio del cromosoma puede
dar biodiversidad. La segunda parte (ya en `main`) dio que la competencia existe pero no da formas
de vida distintas, porque todas las casillas son iguales. La tercera parte pone tóxicos y
nutrientes repartidos de forma desigual por el tablero, cada uno con su capacidad en el cromosoma,
para ver si así salen especialistas de cada zona y si salen más con el cromosoma corto.

## Estado actual

Todo está en un commit de trabajo en curso en la rama `experimento-8` (sin fusionar ni subir).

- **Hecho y comprobado:** motor (`toxicos`, `costeToxico`, `nutrientes`, `gananciaNutriente`,
  `repartoSustancias`, todo apagado por defecto), 31 tests nuevos (`npm test`: 373 de 373), y con
  las sustancias apagadas la segunda parte sale idéntica a `resultados/capacidades-L51.csv`
  (semillas 1 y 2, 6 años, fila a fila). Herramienta de medida ampliada con zonas y nichos
  (`herramientas/cromosoma-capacidades.mjs`).
- **Hecho y sin probar en el navegador:** la ficha del organismo da resistencias y absorciones
  (`js/ui/capacidades.js`) y el mapa tiñe las casillas vacías según sus sustancias
  (`js/ui/mapa.js`, `js/ui/app.js`). Solo se ha comprobado la sintaxis.
- **Pilotos hechos** (10, de 20 años, semillas 101-103): informes en
  `experimentos/08-cromosoma-circular/resultados/pilotos-sustancias/` y tabla en la ficha,
  apartado «Pilotos» de «Tercera parte».
- **Sin hacer:** las corridas, las gráficas, los resultados, los hallazgos (8.19 en adelante), la
  entrada propia en el selector de la app con su descripción, y las filas de `HALLAZGOS.md`,
  `README.md`, `IDEAS.md` y `ESPECIFICACION.md`.
- **No queda nada en marcha** (comprobado con `pgrep` al cerrar).

## Siguiente paso

**Primero: que Juan Luis decida cómo se resuelve lo que han enseñado los pilotos.** Con las reglas
actuales lo que frena es encontrar el código de cada capacidad nueva, no el sitio del cromosoma, y
eso es más fácil con el cromosoma largo, así que se mezcla con lo que se quiere medir. Las cuatro
salidas están en la ficha, apartado «Lo que queda por decidir»; la recomendada es empezar con las
capacidades ya puestas en los organismos del arranque (opción nueva, apagada por defecto) y coste
del tóxico 1.

Después, por orden:
1. Programar lo que decida, con sus tests, y un piloto corto.
2. Completar en la ficha las predicciones y la tabla de corridas, **antes** de lanzarlas.
3. Lanzar las series con parada (`perl -e 'alarm N; exec @ARGV' …`) y mirar con `pgrep` al final.
4. Gráficas (skill dataviz), resultados, hallazgos y entrada de la app, con prueba sin ventana.
5. Traer `main` a la rama, `npm test`, comprobar que los experimentos anteriores dan lo mismo, y
   entonces fusionar y subir (regla del 2026-12-25: sin preguntar si está terminado).

Banda de modelo para retomar: ALTO (Opus 5.5, esfuerzo Alto) — hay una decisión de diseño que
repasar con él y luego interpretar resultados.

## Decisiones tomadas

| Decisión | Por qué |
|---|---|
| Hasta dos tóxicos y dos nutrientes, por mitades cruzadas del tablero (tóxico 1 al este, 2 al sur; nutriente 1 al oeste, 2 al norte) | Lo más simple que da zonas con ninguna, una y dos sustancias, del mismo tamaño. De Claude, revisable |
| El tóxico quita `costeToxico · (1 − nivel/14)` por ciclo; el nutriente da `gananciaNutriente · nivel/14`, sumado a la luz | En línea recta con el nivel, como la fotosíntesis; una sola reserva de energía |
| Las cuatro secuencias nuevas cumplen la regla de «ningún código dentro de otra secuencia» solo al derecho | Con la regla entera no caben: hay 24 códigos y cada capacidad gasta el suyo y su inverso. Las seis anteriores no cambian |
| Control `repartoSustancias=uniforme` (la mitad de cada sustancia en todas las casillas) | Separa el efecto del tablero desigual del de tener más capacidades. Sugerido por otra sesión |
| Medir «nichos»: las zonas en las que cada organismo ganaría energía sin cazar | Juan Luis pidió el 2026-12-25 fijar el método para encontrar grupos, no los grupos |
| Pilotos con semillas 101-103; las series, con 1-6 | Que los pilotos no sean las mismas simulaciones que luego se cuentan |
| Los informes de los pilotos van al repositorio; sus CSV, no | Pesan 120 KB frente a 3,4 MB |

## Descartado — no volver a proponer

| Se descartó | Motivo |
|---|---|
| Coste del tóxico 0,5 o 0,75 como forma de que las zonas se pueblen | Se pueblan subiendo la fotosíntesis y la resistencia no aparece: no prueba nada sobre el sitio |
| Coste 1 con las reglas actuales y 20-40 años | Con 51 letras nadie encuentra la resistencia en 20 años |
| Ganancia del nutriente 1 como única fuente de energía | Da 1 por ciclo como mucho y seguir vivo cuesta 1,01 |

## Archivos

Todo dentro del worktree.

- `experimentos/08-cromosoma-circular/EXPERIMENTO.md`: la ficha. La tercera parte está al final,
  antes de «Lo que queda para después».
- `experimentos/08-cromosoma-circular/resultados/pilotos-sustancias/*.txt`: los diez pilotos.
- `js/motor/cromosoma.js`: `sustanciasEn`, `balanceEn`, campos por casilla y por organismo.
- `js/motor/ciclo.js`, `js/motor/mundo.js`, `js/motor/parametros.js`: enganches pequeños.
- `herramientas/cromosoma-capacidades.mjs`: medidas por zona, clases y nichos.
- `tests/cromosoma-sustancias.test.js`: los 31 tests nuevos.
- `js/ui/capacidades.js`, `js/ui/mapa.js`, `js/ui/app.js`: ficha del organismo y mapa teñido.

## Contexto que no está en los archivos

- **`git fetch` falla** en este repositorio («bad object refs/heads/barreras 2»): iCloud ha dejado
  dos copias de conflicto en `.git/refs/heads/` del árbol principal, «barreras 2» y «main 2». No
  se han tocado. Hay que quitarlas (con el visto bueno de Juan Luis) para poder traer `main`.
- `main` va por delante de la rama (distancia de nacimiento heredable y aviso de claves
  desconocidas al importar) y toca `ciclo.js`, `mundo.js`, `parametros.js`, `app.js`, `mapa.js` y
  los `parametros.json`: habrá conflictos pequeños al traerlo.
- La rama `experimento-18` tenía cambios sin commitear en `leerCromosoma`, `rederivarCromosomas`
  y `fallosDeCromosoma` de `js/motor/cromosoma.js`: es probable que choque.
- Node está en `/opt/homebrew/bin`; no hay `timeout` en macOS.
- Para probar la app sin ventana hacen falta un servidor estático de node y Chrome con
  `--headless=new` (ver la memoria «Entorno: node e iCloud»); los guiones de la sesión anterior
  estaban en una carpeta temporal y puede que ya no existan.
