# Experimento 8: por qué los cromosomas cortos no pueblan las zonas con tóxico

## Estado

26-12, 23:30. Diseño, criterios, predicciones, herramientas y piloto comiteados. **La tanda no está en la cola**: falta que la coordinadora revise el diseño. Sin resultados. Sin fusionar ni subir.

## Qué se ha hecho

- Rama `experimento-8-cortos`, worktree `.claude/worktrees/experimento-8-cortos`, desde `origin/main` (`4ace9fd`). El motor no se ha tocado y los 509 tests están en verde.
- El plan es el apartado «Los cromosomas cortos» de `experimentos/08-cromosoma-circular/EXPERIMENTO.md`, al final de la tercera parte.
- `herramientas/cromosoma-cruce.mjs`: simula hasta que se puebla una zona con tóxico y apunta, año a año, qué falta para ello. Se puede parar y seguir, con el mismo resultado.
- `herramientas/vecindario.mjs`: calcula, de las crías que podría dar una madre, qué parte gana el código de una resistencia y qué parte podría vivir con el tóxico.
- `herramientas/cruces.mjs` y `cortos/analiza.mjs`: las cuentas y los criterios. `cortos/lanza.sh`: la tanda, reanudable y con corte por tiempo. Ensayada con simulaciones de mentira en una copia aparte.

## Conclusiones

**De la tanda, ninguna.** Lo que se ha visto al prepararla:

- En los datos ya publicados, la fotosíntesis media de la zona limpia **antes de que se pueble otra** es casi igual con todas las longitudes. La diferencia que da la ficha (10,4 con 34 letras y 11,8 con 300) es de los años 50 a 100, cuando las otras zonas ya están pobladas.
- En el piloto (una sola semilla; no prueba nada), con 34 letras los códigos de resistencia sí se ganan, pero casi ninguna madre (menos del 0,3 %) tiene la fotosíntesis en 13 o más. Sin ataque, movilidad ni reproducción, la tienen casi la mitad, y entonces lo que falla es que el código nuevo pisa la fotosíntesis.
- Hipótesis que sale de ahí, sin comprobar: falta sitio, pero sobre todo para tener a la vez la fotosíntesis alta y la reproducción, más que para ensayar códigos nuevos.
- La mayoría de las crías capaces de vivir con un tóxico no funda una población: en el piloto de 150 letras nacieron 40 antes del cruce.

## Decisiones que he tomado yo y que puedes cambiar

- Cada simulación se para al poblarse la primera zona con tóxico (alternativa: llegar siempre al final, más caro).
- Ocho semillas (alternativa: doce en las dos primeras series, que son las que deciden si aliviar el sitio sirve).
- El alivio quita tres capacidades a la vez (alternativa: una a una, el triple de caro).
- Para la hipótesis de la fotosíntesis, una zona limpia más exigente (luz 3 y coste 0,5). Endurece un poco la frontera con el tóxico, así que un «no» vale menos que un «sí».

## Ideas que han surgido

- Poner a mano el código de una resistencia, o la fotosíntesis entera, en unos pocos organismos de una población ya evolucionada: separaría del todo «no lo encuentran» de «no prospera». No se hace porque se parece a lo que descartaste para el arranque; es decisión tuya.
- `nivelesDe` (en `cromosoma.js`) redondea a enteros los niveles de resistencia, que pueden ser 1,5 o 2,25. No afecta a la simulación, pero sí a la cuenta de nichos de `cromosoma-capacidades.mjs`, que puede dar por capaz a quien se queda justo por debajo. Visto leyendo el código; no he medido cuánto cambia.

## Pendiente

1. Que se revise el diseño y se encole: `bash …/cola.sh exp8cortos-principal 120 -- bash experimentos/08-cromosoma-circular/cortos/lanza.sh 6 110`, desde el worktree.
2. Al acabar: `LISTA=1 bash experimentos/08-cromosoma-circular/cortos/lanza.sh` dice qué falta; el informe está en `cortos/resultados/informe.txt`.
3. Escribir resultados y hallazgos en la ficha, y corregir la primera nota de «Notas y límites de la tercera parte».
