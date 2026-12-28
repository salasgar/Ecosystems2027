# Experimento 8, tercera parte: los nutrientes repartidos de forma desigual

## Estado

26-12, 23:20. Diseño, criterios, predicciones, herramienta, guion y pilotos listos en la rama `experimento-8-nutrientes`. **La tanda no está en la cola**: espera a que la coordinadora revise el diseño. Sin fusionar ni subir.

## Qué se ha hecho

- Worktree `.claude/worktrees/experimento-8-nutrientes`, desde `origin/main` (`4ace9fd`). El motor no se ha tocado, ni las herramientas que ya había.
- El diseño entero está en `experimentos/08-cromosoma-circular/EXPERIMENTO.md`, apartado «Los nutrientes repartidos de forma desigual»: pregunta, medidas, criterios con su «no concluyente», predicciones, pilotos y órdenes.
- `herramientas/medidas-nutrientes.mjs` (las medidas, con tests en `tests/medidas-nutrientes.test.js`) y `herramientas/formas-nutrientes.mjs` (hace una simulación y las guarda).
- `experimentos/08-cromosoma-circular/nutrientes/`: `lanza.sh` (reanudable y con corte por tiempo), `analiza.mjs` (aplica los criterios) y `pilotos/`.

## Conclusiones

**De la pregunta, ninguna todavía.** Los pilotos son cinco simulaciones de menos de 8 años. Dicen que con luz 2,4 la vida se enciende y llena el tablero, y que las absorciones aparecen y se extienden en los primeros años. En una de ellas, la del nutriente 1 se extendió también a las zonas donde no sirve.

De las cuentas (no son simulaciones): con luz 4, absorber un nutriente ahorra a una cría un 2 % de su vida antes de poder criar; con luz 2,4, un 23 %. La mutación estropea el código el 1,5 % de las veces en cada nacimiento. Por eso el caso principal es el de luz 2,4.

## Decisiones que he tomado yo y que puedes cambiar

- Luz 2,4 como caso principal y luz 4 para comparar (alternativa: luz 3).
- Un nutriente entero da 1 de energía por ciclo, algo menos de lo que cuesta vivir (alternativa: 2, con lo que se podría vivir sin luz).
- Todas las simulaciones evolucionan 50 años desde que se enciende la vida (alternativa: 100 años desde el principio, el doble de máquina).
- Un especialista es quien aprovecha un nutriente y no el otro, según sus genes, esté donde esté. Así el control con los nutrientes por igual también puede dar varias formas, que es lo que fallaba en el hallazgo 8.20.
- Herramienta aparte en vez de ampliar `cromosoma-capacidades.mjs`: la rama `comprobaciones-8` ya la cambia en los mismos sitios.

## Ideas que han surgido

- Con ganancia 2 un organismo podría vivir solo de un nutriente, sin luz. Sería otra manera de vivir de verdad. En un piloto antiguo (luz 4, 51 letras, 20 años) la fotosíntesis media fue de 6,7 en la semilla en que más se usaban los nutrientes, y de 11,3 y 8,8 en las otras dos.
- Las medidas nuevas (forma según los genes y separación) servirían también para rehacer el control de los tóxicos (8.20).

## Pendiente

1. Que se revise el diseño.
2. Encolar la tanda, desde el worktree: `bash …/cola.sh exp8nut-principal 150 -- bash experimentos/08-cromosoma-circular/nutrientes/lanza.sh 6 138`.
3. Al acabar, `LISTA=1 bash experimentos/08-cromosoma-circular/nutrientes/lanza.sh` dice qué falta. Si falta algo de las cuatro primeras series, la misma orden otra vez. Los veredictos quedan en `nutrientes/resultados/informe.txt`.
