# La longitud óptima del cromosoma según lo que cuesta cada letra

Ampliación del [experimento 19](../EXPERIMENTO.md), pedida por Juan Luis el 2026-12-26. Escrito antes de simular; de esta herramienta
solo se habían visto tres pruebas de 900 generaciones con la semilla 901 (gastos 0,005 y 0,04).

## La pregunta

¿A qué longitud se queda el cromosoma en función de `costeLetra`? El hallazgo 19.1 no encontró un óptimo único en 120 años. Con los
valores publicados la longitud cambia muy despacio, así que aquí se acelera la evolución.

## Qué se simula

- Base: los parámetros del experimento 19 (tablero de 64 × 32, cinco capacidades), con `mortalidad` 0,001, `ganancia` 12,
  `mutacionLongitud` 0,02 y `mutacionLetra` 0,001. **El óptimo que salga es el de ese mundo**, no el de los valores publicados.
- Gastos por letra: 0,00125, 0,0025, 0,005, 0,01, 0,02, 0,04 y 0,08. Seguir vivo cuesta 1.
- Desde 20 y desde 80 letras, semillas 1 a 4: ocho simulaciones por gasto, de 8000 generaciones.
- Las 300 primeras generaciones son gratis y el gasto sube en las 300 siguientes: con letras caras, el azar no enciende la vida con 80 letras.
- ¿Depende de algo más que del gasto? Con 0,01 por letra: `mutacionLongitud` 0,005 y 0,05, y `ganancia` 6.

## Criterios

1. Se mide el último cuarto (generaciones 6000 a 8000): la media de cada simulación, y entre simulaciones ± error típico.
2. **Hay óptimo** para un gasto si desde 20 y desde 80 se llega a lo mismo, con el criterio de la ficha: diferencia menor que el doble
   del error típico combinado y que el 15 %. El óptimo es entonces la media de las ocho. Si no, se da el intervalo y se dice.
3. **La longitud depende de la mutación** (o de la luz) si la media de las ocho difiere de la de la base en más del doble del error
   típico combinado.
4. Se separan las letras útiles, las de más y las que codifican dos capacidades o más a la vez.

«Óptimo» quiere decir aquí donde se equilibran la selección y la mutación, no la longitud con la que un organismo gana más energía: esa, con
los mismos genes, es siempre la más corta.

## Predicciones de Claude

- Más gasto, más corto en toda la escala. Con 0,00125 no se junta (más de 120 letras); 0,0025, unas 90; 0,005, 65; 0,01, 50; 0,02, 42; 0,04, 35; 0,08, 25.
- Lo que cae primero son las letras de más; las útiles aguantan hasta 0,02, y después se solapan más los genes.
- Con más mutación de longitud, más largo a igual gasto. Con luz 6, más corto.
