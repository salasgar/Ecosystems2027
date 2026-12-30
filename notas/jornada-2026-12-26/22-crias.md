# Experimento 22: muchas crías baratas o pocas crías caras, según la latitud

## Estado
(27-12) **Terminado, fusionado en `main` y subido** (`8e9a83e`), tras las dos pasadas de la revisión de conclusiones. 615 de 615 tests; turno de fusión suelto; nada corriendo. El `traspaso-experimento-22.md` subido todavía dice «sin fusionar»: es lo único desfasado.

## Qué se ha hecho
Worktree `.claude/worktrees/experimento-22`. Ficha, resultados y gráficas en `experimentos/22-crias-baratas-o-caras/`. Herramientas nuevas: `crias.mjs`, `resumen-crias.mjs`, `posterior-crias.mjs`, `corridas-crias.mjs`; el motor no se toca. Actualizados README, HALLAZGOS (22.1-22.4), IDEAS, FILOSOFIA (una frase en la característica posible E), selector (grupo nuevo «Ciclo vital») y `traspaso-experimento-22.md`.

## Comprobación de los datos
Las 24 corridas llegan a los 120 años, con 3 840 muestras cada una y sin repetidas, pese al cierre de VS Code y la pausa. Motor y fichas anteriores idénticos a `origin/main`; una prueba corta del 22 da las mismas muestras antes y después de juntar.

## Conclusiones (6 semillas, 120 años, años 91-120; sin revisar)
Medido:
- Reserva al nacer, ecuador → polo: noches de 50 ciclos 95 → 71 (sin estaciones 98 → 97); noches de 5 ciclos 127 → 41 (sin estaciones 39 → 37).
- Criterio 1: **no se cumple con noches normales** (falla el signo, 5 de 6, y el control; descontado el testigo, p = 550/924). Con noches cortas se cumple como cuenta, pero **no se sabe la causa**.
- La lectura fijada antes para noches cortas («apoya que la causa es el vaciado») no se sostiene: el polo queda casi igual que sin estaciones. No se puede decir que se seleccionen «crías baratas».
- La predicción «el quintil que más deja es más bajo en el polo» sale desmentida (medida mezclada con sitio y fecha de nacimiento).
- Dos estrategias: no con noches normales; con noches cortas no se puede decir.
- La variedad de los genes neutros no pasa el criterio; los linajes sí escasean hacia el polo (descriptivo).

**Defecto encontrado por el revisor:** con días de 10 ciclos, cada casilla recibe 4 o 5 ciclos de luz según su columna, y con 4 pierde energía. Antes de usar días de 10 ciclos en otro experimento (o de fiarse del hallazgo previo sobre la duración del día), hay que mirarlo.

Posterior (no decide): con noches normales, el gen solo cambia con la latitud en las 6 semillas y sin estaciones no (p = 2/924).

La reserva no se había asentado del todo (`diacorto-sinest` venía bajando; en `diacorto`, ecuador, 3 de 6 semillas aún subían).

## Decisiones que he tomado yo y que puedes cambiar
- Base: experimento 1 (solo errantes); alternativa: 2 o 3, que mezclan especies y reserva.
- Tablero de 64 × 64; alternativa: 128 × 64 con menos años.
- 6 semillas (la recomendación posterior de la jornada es 8 para lo que decide un criterio).
- Testigos gratis; variante `diacorto` en vez de `costeCriaFijo=5`; criterio con D − Dt (tras la revisión independiente, antes de los datos).
- `parametros.json` de la ficha cambiado al tablero y los testigos realmente usados, para que la app abra ese mundo.
- Las corridas se guardan comprimidas en el repositorio (unos 5 MB).

## Ideas que han surgido
- Repetir las noches cortas sin columnas en déficit (por ejemplo, `ganancia=2.6`) y guardar la columna.
- Medir qué reserva conviene bifurcando un mundo ya formado con dos reservas distintas.
- La variante `costeCriaFijo=5`, pendiente.

## Pendiente
No se ha abierto la app en el navegador con la entrada nueva del selector (solo tests).
