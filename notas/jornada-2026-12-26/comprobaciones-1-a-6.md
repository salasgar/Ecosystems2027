# Comprobaciones de los hallazgos de los experimentos 1, 2, 3, 4 y 6

**Estado (26-12, 21:10):** plan, criterios, lanzador y análisis comiteados antes de simular, y corregidos tras una revisión
independiente (`revisiones/diseno-compA.md`), también antes de simular. Las dos tandas (`compA-1` y `compA-2`, 120 minutos de tope
cada una) están en la cola, con la misma orden. Todavía no hay resultados.

## Qué se ha hecho

- Rama `comprobaciones-1-a-6`, worktree `.claude/worktrees/comprobaciones-1-a-6`, commits `729ef52` (plan, antes de
  encolar), `f2887d6` y `a896013` (correcciones tras la revisión). Sin fusionar ni subir. No se toca el motor, ni los hallazgos, ni las fichas. `npm test`, 487 en verde.
- Todo está en `experimentos/comprobaciones-1-a-6/`: `PLAN.md` (preguntas, criterios con cifras y predicciones), `lanza.sh` y
  `analiza.mjs`. El informe saldrá en `resultados/informe.txt` y se rehace tras cada bloque.
- Lanzador probado con ensayos diminutos, y análisis probado con datos inventados de efecto conocido.

Lo que se comprueba, en el orden en que corre:

| Hallazgo | Pregunta | Semillas por serie |
|---|---|---|
| 12 | ¿Ganan los que tienen rumbo también sin estaciones, es decir, sin una franja entera que se vacíe? | 12, en 3 series |
| 14 | ¿Los que tienen rumbo viven menos también cuando están solos? | 12, en 3 series |
| 4.2 | ¿Se hunden los herbívoros también en 256 × 128? ¿Y en 64 × 32 con luz uniforme? | 12 y 24 parejas |
| 6.11 | ¿Queda el umbral de parentesco más bajo que cuando nadie ataca? | 12, en 4 series (18 si sobra tiempo) |
| 20 | ¿Baja la fidelidad los primeros 10 años? | 12 |
| 19 | ¿Dónde acaba la fidelidad si empieza muy alta? | 12 |

### Qué se ha hecho con la revisión

Los seis problemas serios, aceptados. La tabla «Qué cambió tras la revisión» de `PLAN.md` lo cuenta uno a uno. En dos me aparto de lo que proponía:

- **La serie de 64 × 32 con el arranque de 10 por especie no va al final como apoyo: se quita.** Ese caso ya está en los datos
  guardados (5 de 6 parejas se hunden entre los días 40 y 60) y no cabía.
- **No pido una tercera tanda.** El encargo era de dos. La fidelidad desde abajo no se hace, y la ampliación del 6.11 solo corre
  si la máquina va más deprisa que en los pilotos.

De las observaciones menores: la mitad se exige ya con intervalo en los dos sentidos (12 y 14), y las demás están escritas en el plan.

## Conclusiones

Todavía ninguna. De los pilotos (una o dos semillas, tres años; no cuentan) sale un aviso que ha cambiado el diseño: **sin
estaciones hay 1,0 muertes por organismo y año, y con ellas 4,3**. La comparación que proponía la auditoría para el
hallazgo 12 habría mezclado «no hay tierra que colonizar» con «todo va más despacio».

## Decisiones que he tomado yo y que puedes cambiar

- Añadir al hallazgo 12 una tercera serie, sin estaciones y con la muerte al azar multiplicada por 4,2, que iguala las muertes por organismo. Alternativa:
  quedarse con dos series y no poder separar las dos causas.
- Contar como «confirmado» que sin estaciones pierdan menos de la mitad que con ellas. Alternativa: exigir que no pierdan nada.
- Hacer los hallazgos 12 y 14 solo en 64 × 32, a 60 y 30 años. El tablero por defecto costaba unos 50 minutos más.
- En 256 × 128, 10 años en vez de los 20 de la auditoría (en 128 × 64 la última extinción fue en el año 7).
- Dejar fuera la fidelidad desde abajo (la mitad del 19): 35 minutos que no caben. Alternativa: una tercera tanda corta.
- Poner el 19 el último de los que deciden: si el coste sube un 25 % sobre los pilotos, es el que se queda sin veredicto.
- Bajar de 50 a 25 años la serie de 64 × 32 con luz uniforme, para ganar 9 minutos.
- Una serie que quede a medias no da veredicto, aunque sus cifras apunten claro.

## Ideas que han surgido

- **El arranque del experimento 4 no escala con el tablero:** repone hasta 10 animales por especie sea cual sea el tamaño, así que en
  64 × 32 empieza con cuatro veces más carnívoros por casilla que en 128 × 64. Basta
  para explicar los hundimientos de la calibración en 64 × 32 con luz uniforme (días 40 a 60), aunque no está comprobado. En la tanda va en proporción.
- **Fallo en `herramientas/especies.mjs`** (sin tocar): la cabecera de su CSV nombra tres especies, pero desde el experimento 4 el
  motor tiene cinco y cada fila lleva 33 columnas para 27 nombres. Un CSV nuevo leído por nombre da velocidades y
  fidelidades equivocadas. Los guardados del 2 y el 3 son anteriores y están bien (lo ha comprobado la revisión). Mi análisis lee por posición. La
  auditoría de herramientas no lo recoge.
- Medir la vida de cada especie dentro de la misma latitud pediría guardar dónde muere cada uno (hallazgo 14).

## Pendiente

- Cuando acabe `compA-2`: leer `resultados/informe.txt`, comitear los resultados y escribir aquí la propuesta de redacción
  de cada hallazgo. Si `compA-1` lo hiciera todo, `compA-2` acabará en segundos.
- Si se corta algo, la misma orden sigue donde se quedó: `bash experimentos/comprobaciones-1-a-6/lanza.sh 6 114`, por la cola. Con otra
  fecha límite, `HASTA="2026-12-29 10:45:00"` delante; si no, a partir del lunes 28 a las 10:45 no empieza nada.
- Fuera por presupuesto, de las nueve de la auditoría: el ataque con mucha luz (6.3), la población con luz 2,4 (6.5), más semillas para la
  victoria de los herederos (16) y el experimento 1 con más semillas (4, 5 y 6).
