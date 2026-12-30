# Revisión independiente de la rama `correcciones-auditoria`

*2026-12-26. Revisado: `ee8ca17` (11 commits sobre `origin/main`, `3cd49dd`). Solo lectura.*

**Veredicto: se puede fusionar tras corregir esto (cuatro cambios de texto, sin simular nada).** Las cifras nuevas son fiables. Los fallos están en cuatro frases: una es falsa, una contradice a la propia ficha, una deja sin avisar un sesgo que se puede ver en los datos y una afirma más de lo que hay.

## Hay que corregir antes de fusionar

**1. El aviso del 19.5 da una explicación que el motor descarta y pide un control inútil.** `experimentos/HALLAZGOS.md` 409-412; `19-longitud-del-cromosoma/EXPERIMENTO.md` 175-177 y 253-256.
- Dice que parte del acortamiento «puede venir de añadir dos capacidades al código» y que «falta el control con un tóxico que no cueste».
- Lo he comprobado con el motor (semilla 1, 250 días, 1 228 organismos): con `toxicos=2 costeToxico=0`, cromosomas, energías, longitudes y posiciones salen idénticos byte a byte a los de la base. Añadir capacidades al código no cambia nada por sí solo. Con `costeToxico=1` sí cambia.
- El fallo viene de la auditoría 16-19, no del autor. `comprobaciones-16-19.md` (línea 35) ya lo había visto.
- Arreglo: «Con dos nutrientes también sale más corto (51), y no se sabe por qué. No es por tener dos capacidades más en el código: con tóxicos que no cuestan la simulación es idéntica a la base. Falta un control con un gasto parecido que no se pueda resistir» (es la serie que ya está preparada).

**2. El 4.1 dice que la hipótesis «no ha llegado a ponerse a prueba», y la ficha dice que un punto va en contra.** `HALLAZGOS.md` 97-100.
- Tal como la enuncia el 4.1, la hipótesis es que «un ecosistema con carnívoros es más estable». Con día y noche y luz 3,6 los carnívoros acaban con los herbívoros en 40 de 40 parejas, y sin ellos en ninguna.
- `04-depredadores/EXPERIMENTO.md` (tabla de la fase 5) lo lee como «en contra de la hipótesis»; `IDEAS.md` y `descripcion.html`, como «lo contrario». El texto anterior no se contradecía: decía que tres de los cuatro puntos no eran concluyentes.
- Arreglo: «Así que no se ha podido ver si evitan extinciones; en el único punto en que hay diferencia, va en contra (4.2)». `04-depredadores/descripcion.html` 15 se contradice igual, en dos frases seguidas.

**3. El 8.26 conserva la depredación rebajada, sin aviso, y el sesgo es grande.** `HALLAZGOS.md` 334-335; `08-cromosoma-circular/EXPERIMENTO.md` 1287, 1297 y 1334.
- Más arriba (241-243), `HALLAZGOS.md` dice que las muertes por depredación se han vuelto a calcular. Quien lea 8.26 creerá que esas también. El informe del autor lo reconoce («puede estar rebajada»), pero los documentos no.
- Se puede estimar con `resultados/tipos/*.csv`, que guardan una muestra de cada 20, pesando cada muestra por sus nacimientos:

| Serie | Media de cocientes | Pesada por nacimientos |
|---|---|---|
| 150 letras, 1 tipo | 5,4 % | 5,6 % |
| 150 letras, 2 tipos | 12,6 % | 17 % |
| 150 letras, 4 tipos | 30,6 % | **46 %** |
| 300 letras, 1 tipo | 5,9 % | 7,1 % |
| 300 letras, 4 tipos | 24,2 % | **36 %** |

- Es una aproximación, no una cifra para publicar. La conclusión («cada tipo añade depredación») sale reforzada.
- Arreglo mínimo: una frase en 8.26 y en la ficha: «estas cifras siguen siendo medias de cocientes y están rebajadas; con cuatro tipos, probablemente mucho».

**4. El aviso del hallazgo 20 pasa de «no se distingue» a «solo pasa en este montaje».** `HALLAZGOS.md` 79; `03-herencia-del-rumbo/EXPERIMENTO.md` 182; `03-herencia-del-rumbo/descripcion.html` 56 (aquí, sin ningún matiz).
- La auditoría decía que los otros tres montajes «no lo desmienten, pero tampoco lo confirman»: sus intervalos son muy anchos (con tres especies en 128 × 64, de −0,138 a 0,057, que incluye el −0,059 del hallazgo).
- Arreglo: «solo se ha visto en este montaje; en los otros tres no se puede decir. Falta repetirlo con semillas nuevas».

## Conviene corregir, pero no impide fusionar

5. **`3,6 ± 1,8 puntos`** (ficha del 8, línea 841). Sale de restar semilla a semilla, justo lo que esta rama desaconseja en `FILOSOFIA.md`. Como muestras independientes es 3,6 ± 1,5 (t = 2,3 con 15 grados de libertad, p ≈ 0,03). Es decir, el efecto del sitio sí se distingue. Está copiado de la auditoría.
6. **Seis de los 16 avisos no dicen qué falta para resolverlos:** 14 (comparar en la misma latitud), 20 (semillas nuevas), 8.20 (nada que simular: basta con cambiar la prueba en el texto), 8.21 (otras tablas de código o más años), 8.23 (más semillas o más años) y 19.1 (más semillas; solo lo dice en «Preguntas abiertas»). Los 16 son los que tocan.
7. **La cabecera de `HALLAZGOS.md` (7-9) promete de más:** dice que las cifras vueltas a calcular salen de `recalcula-auditoria.mjs`. Varias vienen solo de las auditorías: 6.8, 6.9 (0,35 a 4,9), 6.11, 8.1, 8.2, 8.4 (3,5 a 29), 8.6 y la pendiente del 19. Bastaría «del guion o de las auditorías».
8. **8.24:** el texto da p = 0,03 (8 de 24, con todas las muestras) y la salida del guion, p = 0,07 (7 de 24, con una de cada 20). Las dos cuentas están bien, pero quien vaya a la salida no encontrará el 0,03. Falta decirlo en la ficha.
9. **Restos de frases retiradas:** `IDEAS.md` 56, «Heredar el rumbo da una ventaja pequeña» (era el 17 antiguo), y `traspaso-ecosystems2027.md` 124-125, «con poco sitio todos renuncian a lo mismo».

## Lo que he comprobado y está bien

**La herramienta.** Solo lee (`readFileSync`, `readdirSync`). La he repetido y la salida es idéntica a la guardada. Los errores típicos usan n − 1, la depredación es cociente de totales y las comparaciones entre condiciones son entre muestras independientes. Lee las columnas por nombre: en todos los CSV de los experimentos 2, 3, 4, 8, 17 y 19 (menos los del modelo de juguete) la cabecera tiene tantos nombres como columnas las filas. El fallo de `especies.mjs` (27 nombres para 33 columnas) no afecta a los guardados, que son anteriores; sí afectaría a uno nuevo, porque el guion no lo vigila.

**Recalculado con guiones míos en Python, y coincide:**
- **17.4:** M1 es la más probable por azar en las cuatro tablas (0,997, 0,671, 0,925 y 0,546); en la 88, 11 de 12, p = 0,0077. Era un error, como dice el autor.
- **17.2:** los cuatro cocientes. Contar también las que no se encienden casi no los mueve (0,088 → 0,091 y 0,176 → 0,181).
- **8.12:** se cumple con 5 de 6 longitudes (con 34, solo 3 semillas de 6). Que los tipos son la misma planta lo sostiene la tabla de la ficha: se distinguen en el ataque o en la defensa. Oleadas: 10 de 40, contando solo muestras con más de 500 organismos (11 sin ese filtro).
- **8.11:** la reproducción con 34 letras, semilla a semilla.
- **Depredación del 8:** las seis longitudes, el combate al azar y cuatro de los seis casos de parentesco, semilla a semilla.
- **8.1, 8.2, 8.4, 8.6, 8.7, 8.9:** 10,5 y 12,7 veces; 88 y 687; 330 000 por encendido; 23 de 36; nacimientos; medianas de 125 a 19 384. El intervalo del 8.4 me sale de 3,2 a 30 por remuestreo (publicado, 3,5 a 29).
- **8.16, 8.18, 8.20 y 8.24:** las p y las diferencias de resistencia por zonas.
- **4.1:** 0 de 160 y los recuentos de cada punto. **Hallazgo 9:** las seis décadas. **6.11:** 15,2 [10,1; 20,2]. **6.10:** crece en cuatro de seis semillas.

**No se ha perdido nada.** Los 85 números de hallazgo son los mismos que en `origin/main`. No hay enlaces ni anclas rotos que cause esta rama. `npm test`: 487 de 487, una sola vez.

**Fusión.** Confirmado: el conflicto con `experimento-18` lo causa esta rama; `experimento-16` ya chocaba con `origin/main`; el resto, limpio.

**Hallazgos que las auditorías daban «de más».** Todos están rebajados o con aviso. Donde más se nota que el titular sigue afirmando y el aviso lo desmiente es en 12 y 8.20.

## Lo que no he comprobado

- Las cifras del 19 solo con el guion del autor, que coincide con las de la auditoría, hecha con otro programa.
- El intervalo de 6.9 (0,35 a 4,9), los de 6.8 y la pendiente de la fidelidad en `latitud/` (0,015 por siglo): las he visto en las auditorías, no las he rehecho.
- El 8 de 24 del 8.24 sale de sumar la tabla de la ficha; no se puede rehacer con los CSV guardados.
- Para el punto 1 hice una simulación corta (menos de un minuto de cálculo) y antes dos intentos fallidos, uno cortado a los 100 segundos. No he escrito nada en el repositorio, salvo este informe.

Guiones: `/private/tmp/claude-501/s/779390949202/scratchpad/revisor-correcciones/` (carpeta temporal).
