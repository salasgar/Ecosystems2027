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

## Resultados (2026-12-27, escritos después de ver los datos)

**Lo que se simuló.** 57 de las 80 simulaciones: la cola paró el lote a las 07:45 del 27-12 con el resto sin hacer. Hay tres
semillas (1 a 3) por partida en los siete gastos y, en `mu005`, `mu05` y `luz6`, tres desde 20 y dos desde 80. Ninguna se
extinguió ni se cortó (`analisis.py`: «Sin contar: ninguna»). Así que cada gasto tiene seis simulaciones, no ocho. Las 8000
generaciones son unos 25 años (37 con luz 6). Comprobado a mano con los `.json`: 0,04 desde 20, 46,9; 0,01, las seis, 100,2;
0,08 desde 80, 32,4. Coinciden con la tabla de `analisis.py`.

Último cuarto (generaciones 6000 a 8000), media de las seis ± error típico. «Diferencia» es desde 20 menos desde 80, con
su error combinado. «Suben»: simulaciones con más letras en el último cuarto que en el tercero.

| Gasto por letra | Letras | Diferencia | ¿Óptimo? | Útiles | De más | En dos o más | Suben |
|---|---|---|---|---|---|---|---|
| 0,00125 | 286 ± 62 | −210 ± 89 | no | 55,0 | 231 | 1,8 | 5 de 6 |
| 0,0025 | 198 ± 34 | −97 ± 60 | no | 53,4 | 145 | 2,4 | 6 de 6 |
| 0,005 | 188 ± 25 | −67 ± 44 | no | 53,4 | 135 | 2,5 | 5 de 6 |
| 0,01 | 100 ± 7 | −4 ± 15 | sí | 51,5 | 49 | 3,1 | 2 de 6 |
| 0,02 | 71 ± 3 | −1 ± 7 | sí | 47,6 | 23 | 6,9 | 4 de 6 |
| 0,04 | 47,5 ± 0,5 | −1,2 ± 1,0 | sí | 41,3 | 6,2 | 11,7 | 4 de 6 |
| 0,08 | 31,9 ± 0,5 | −0,9 ± 1,0 | sí | 30,3 | 1,6 | 14,8 | 4 de 6 |

![Longitud del cromosoma según el gasto por letra](longitud-segun-gasto.svg)

Gráfica: `python3 grafica.py`.

### La respuesta: gasto → longitud

- **Con 0,01 por letra o más hay óptimo** con el criterio 2: 100, 71, 47,5 y 32 letras. En 0,04 y 0,08 es firme, con
  diferencias de una letra entre partidas. **En 0,01 es débil**: la diferencia es de −4 ± 15, así que no se descarta una de
  hasta unas 30 letras. Con tres semillas por partida, «se juntan» puede ser falta de datos.
- **Con 0,005 o menos no hay óptimo en 8000 generaciones.** Con 0,0025 y 0,005, la diferencia entre partidas no llega al
  doble de su error (1,6 y 1,5 errores típicos): fallan por el 15 %. Lo que sí es claro es que **16 de las 18 siguen
  creciendo**. El intervalo: cada simulación acaba entre 85 y 495 letras, la media de cada gasto pasa de 180 y no se ha
  visto un techo. Entre 0,0025 y 0,005 no se distingue diferencia (198 y 188).
- **El óptimo es una franja, no un número.** Dentro de una misma simulación, en el último cuarto, la longitud va y viene:
  de 65 a 150 letras con 0,01; de 48 a 93 con 0,02; de 42 a 56 con 0,04, y de 28 a 35 con 0,08. Cuanto más cuesta la
  letra, más estrecha es la franja.
- **Ajuste, no ley:** con las 24 simulaciones de 0,01 o más, letras ≈ 8,1 × gasto^−0,55 (exponente −0,55 ± 0,03; ese
  error no tiene en cuenta que las semillas se repiten de un gasto a otro). Al doblar el gasto, el cromosoma se acorta
  casi un tercio. Llevado por debajo de 0,01 daría 147, 215 y 314 letras; las simulaciones andan por ahí (188, 198 y 286),
  pero siguen creciendo y no se puede decir que lo cumplan. No sabemos de dónde sale el exponente.
- **Lo que quita el gasto son las letras de más:** de 231 a 1,6. Las útiles bajan mucho menos, de 55 a 30, y sobre todo
  con 0,04 y 0,08. Ahí **los genes se solapan más** (de 3 letras compartidas con 0,01 a 15 con 0,08) y tienen defensa y
  ataque menos organismos (del 89 % y el 35 % con 0,01 al 78 % y el 21 % con 0,08). La fotosíntesis sube con el gasto,
  de 8,9 a 12,6, como en el hallazgo 19.3.
- Es el óptimo **de este mundo** (mortalidad 0,001, luz 12, mutación de longitud 0,02, una sola tabla de código), y es
  donde se equilibran selección y mutación, no la longitud con la que más energía se gana.

### De qué más depende (con 0,01 por letra; criterio 3)

| Serie | Letras | Frente a la base | Diferencia desde 20 − desde 80 | Útiles | Fotosíntesis | Con defensa | Organismos |
|---|---|---|---|---|---|---|---|
| Base, `mutacionLongitud` 0,02 | 100 ± 7 | — | −4 ± 15 | 51,5 | 10,2 | 89 % | 1911 |
| `mu005`: 0,005 | 89 ± 8 | −11 ± 11: no se ve | −25 ± 11: no se juntan | 55,7 | 11,7 | 97 % | 2014 |
| `mu05`: 0,05 | 51 ± 1 | −49 ± 7: **depende** | 2 ± 4 | 32,2 | 7,3 | 45 % | 1497 |
| `luz6`: luz 6 | 46 ± 5 | −55 ± 9: **depende** | −6 ± 10 | 37,5 | 11,9 | 71 % | 1352 |

- **Más mutación de longitud da un cromosoma más corto, no más largo.** Con 0,05, 51 letras, y además con menos letras
  útiles, menos fotosíntesis, la mitad con defensa y un 22 % menos de organismos: los genes se estropean más. Aún bajaba un
  poco (las cinco simulaciones, del tercer cuarto al último; 4,5 ± 1,9 letras). Por qué queda más corto no está
  comprobado: puede ser que, con menos energía de sobra, cada letra pese más, o que un cromosoma largo reciba más cambios.
- **Con menos mutación de longitud (0,005, la publicada), no se sabe:** desde 20 y desde 80 no se han juntado (79 y 104) y
  cuatro de cinco siguen subiendo. Va más despacio, como en las corridas de 120 años del experimento 19, que usaban
  esa misma tasa y tampoco se juntaron.
- **Con luz 6, más corto:** 46 letras. Hay menos organismos (1352) y pocas letras de más (8).

### Las predicciones

1. *Más gasto, más corto en toda la escala*: desde 0,005 hacia arriba, sí; entre 0,0025 y 0,005 no se distingue. Las
   cifras salieron cortas: 100 y no 50 con 0,01, 71 y no 42 con 0,02, 47,5 y no 35 con 0,04, 32 y no 25 con 0,08.
   *Con 0,00125 no se junta*: acertada, pero tampoco se juntan 0,0025 ni 0,005, para las que predije 90 y 65.
2. *Caen primero las letras de más*: sí. *Las útiles aguantan hasta 0,02*: casi; con 0,02 ya bajan 4 letras (47,6 ± 1,0
   frente a 51,5 ± 0,5) y mucho más después. *Después se solapan más los genes*: sí, pero el solape sube ya desde 0,01.
3. *Con más mutación de longitud, más largo*: **fallada**, sale al revés. *Con luz 6, más corto*: acertada.

### Fuera de criterio

- `luz6-L20-s2` perdió la defensa del todo: se queda en 25 letras, con fotosíntesis y reproducción y 10 letras compartidas
  entre los dos genes. Sin ella, la media de `luz6` sería de unas 51 letras; la conclusión no cambia.
- `mu05` cambia mucho más que la longitud: de las tres variantes, es la que más genes útiles pierde (defensa del 89 % al 45 %).

### Lo que no se sabe

- Si con letras baratas el crecimiento se para en algún sitio, y dónde.
- De dónde sale el exponente del ajuste, y si vale en otros mundos (otra mortalidad, otra tabla de código).
- Para qué sirven a la larga las letras de más. Que no hagan nada ahora no quiere decir que sean inútiles: pueden ser la
  materia de genes nuevos (Juan Luis). No se ha medido.
- Con tres semillas por partida, las diferencias pequeñas no se pueden afirmar ni descartar; las 23 que faltan no se han
  repetido.
