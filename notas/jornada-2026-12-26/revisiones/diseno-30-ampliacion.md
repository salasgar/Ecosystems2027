# Revisión de la ampliación del experimento 30 (colonos sin tierra vieja y tierra vieja borrada)

27-12-2026, 03:15. Commits revisados: `6d2fc5d` y `fee94b3` (desde `4b74564`). Revisor independiente, solo lectura, sin simular ni pasar los tests.

**Veredicto: conviene corregir antes de correr.** No hay errores que estropeen datos, y si el turno llegara antes del arreglo no se perdería nada: las series que faltan se pueden añadir después. Pero falta la comparación que motivó la ampliación.

`F` = la ficha, `P` = `series.json`, `S` = `herramientas/sucesion.mjs`, `A` = `herramientas/sucesion-analisis.mjs`.

## Problema serio

**1. Ninguna pareja de series compara «pocos» con «muchos» donde el resultado pueda ser distinto** (P: `pocos-X`, `muchos-X`, `tras-T-X`; F:124-126 y F:157-158).

- En roca pelada las dos dan cero por la cuenta de las reglas. La he rehecho: pierden 0,15 o 0,35 por ciclo, llegan con 60 de energía y necesitan 100 para criar; mueren en 400 o 171 ciclos sin criar. El número no puede influir. Son una comprobación, y la ficha ya lo dice.
- Donde ya hay algo de suelo (`tras-T`) solo llegan 12. Con 5000 ciclos y X = 1,1, en el piloto (333 de suelo por casilla) no queda ninguno en la muestra de los 1000 ciclos. Es justo donde ser muchos podría cambiar el resultado, porque dejarían suelo unos para otros, y no se prueba.
- `borrada-X` sí dice algo de «se mantienen si son muchos», pero con suelo propio ya hecho y sin su pareja de «pocos» en el mismo suelo.

*Arreglo (tanda, análisis y ficha):* añadir `tras-5000-muchos-1.1` y, si se quiere, la de 0,7: iguales que `tras-5000-X`, con `cuantos` 1440 en vez de 12 (la mitad de las 2880 casillas que se miden). `mundoConColonos` lo admite sin cambios (S:94-103). No sirve `densidad`: solo siembra en casillas vacías, y el tablero ya está lleno (S:91, S:93).
Hay que cambiar además `seInstalan` (A:272-275): pide diez veces los que llegaron, 14 400 casillas, y daría NO siempre. Propuesta para «muchos»: al final tienen al menos tantas casillas como al llegar. «No entran siendo pocos y se mantienen siendo muchos» = NO en `tras-5000-X` y SÍ en la nueva. Escribir la predicción antes de simularla. Cuesta 0,42 millones de ciclos por serie, un 1,4 % más.

## Observaciones menores

- **«Los empuja la franja vecina» queda probado a medias.** `borrada-1.1` borra en el ciclo 30 000. En el piloto comparable (`x11sin`, sembrado al doble) había entonces tres franjas casi llenas, con 242, 128 y 20 de suelo. Contesta si la necesitan una vez dentro, no si la necesitan para entrar. Una `borrada-1.1` en el ciclo 5000 (franja 1 a medias, 34 de suelo) daría el contraste. Sin ella, la frase de F:166 debería decir «no entran de una sola vez en roca pelada; sí con una tierra vieja al lado que manda crías sin parar».
- **«En este modelo no basta con ser muchos» (F:158) dice de más.** Vale para quienes llegan a roca pelada, una sola vez y con 60 de energía. Acotarlo.
- **Faltan predicciones** para `tras-5000-0.7`, y para `tras-10000-1.1` solo está implícita (SÍ). Escribirlas.
- **`tras-2500-1.1` ya aporta poco:** si con 5000 ciclos no queda nadie, con 2500 tampoco se espera. Rendiría más con 7500, para estrechar el hueco entre 5000 y 10 000.
- **B7: los dos veredictos no se excluyen** (A:288). Quien llega a la franja 5 y luego retrocede sale como «siguen avanzando solos». Exigir también que al final no tengan menos casillas que al borrar, o decir en F:127 que manda el primero. F:86 no dice que 20 000 es para 0,7 y 30 000 para 1,1.
- **«Antes de simular ninguna de estas series» (F:155) es casi exacto.** El test comiteado en `6d2fc5d` ya simula `pocos` con 1,1 y `muchos` con 0,7 en un tablero pequeño. No contamina, porque es una cuenta; basta con decirlo.
- **El colono que ocupa un puesto se queda con lo que el anterior llevaba en el cuerpo** (S:97-101 no toca `cuerpo`). Es poco frente al suelo que hay y la cuenta cuadra, pero conviene decirlo, igual que el hecho de que no tiene que esperar un hueco.
- **Turno:** delante hay 13 tandas y la que corre. Los topes de esas 13, por 1,5, suman unas 42 horas y `HASTA` está a 34. Si agotaran los topes, no empezaría. Ya se avisó en la revisión anterior.

## Respuestas a las cuatro preguntas

1. **Predicciones: sí, antes de los pilotos, y la ficha lo dice.** Comiteadas a las 03:02:03; los cuatro pilotos se guardaron entre las 03:02:19 y las 03:02:36, y su lectura se comiteó a las 03:03:16. Entre los dos commits no cambian ni las predicciones ni los criterios; solo las semillas, de 8 a 12, y está declarado. Son comprobables: `tras-20000` con NO, `tras-2500` con SÍ o `borrada` con «pierden terreno» las desmentirían. Ya no son a ciegas `tras-5000-1.1` y `tras-20000-1.1`; sí lo son las de 0,7, `tras-10000`, `tras-2500` y `borrada`.
2. **La pregunta:** «entran solos» y «una vez dentro no la necesitan», sí. «Pocos frente a muchos», no (problema 1). «Los empuja la vecina», a medias. `tras-T` está bien pensado: entre unos T y otros cambia sobre todo el suelo.
3. **`lanza.sh`: correcto** (leído, no ejecutado; no ha cambiado). Usa las 33 series y 396 simulaciones de `series.json`, respeta `HASTA`, salta los JSON hechos y no analiza series a medias. No hay crudos viejos en `/tmp/eco-cola/exp30-crudos` que se puedan colar.
   - **Tiempo:** son 30,6 millones de ciclos. Al ritmo de los pilotos de esta noche (unos 5000 por segundo), unos 17 minutos con seis hilos si no se estorban; los 20-35 del autor son razonables. Al ritmo de ayer con el Mac cargado (unos 1000), 85 minutos; con el piloto más lento (540), unos 157.
   - **Tope:** manda el suyo de 88 minutos, que no se multiplica por 1,5; el de la cola queda en 150. Si salta, faltan las últimas del plan (`lava`, `restos-0.95`, `borrada-0.7`) y hay que encolarla otra vez.
   - **Disco:** unos 0,6 GB en `/tmp` (1,5 MB por mundo final) más el `.tar.gz`; quedan 14 GB.
4. **Motor y herramientas compartidas: no se tocan.** La ampliación solo cambia la ficha, `series.json`, los pilotos, `sucesion.mjs`, `sucesion-analisis.mjs` y su test. Nada en `js/`. Solo usan esas dos herramientas los tests del 30.

## También comprobado (leyendo)

- `lava(m, true)` borra solo la tierra vieja, conserva el rastro y no reinicia los contadores de nacimientos y muertes.
- Al borrar, nadie ha llegado aún a la franja 5 en los pilotos comparables (X = 1,1 y 0,8): B7 no sale SÍ por construcción.
- Las cifras de los cuatro pilotos en la ficha coinciden con sus JSON (12 a 2321 casillas; 1678 de suelo) y con `pilotos.csv` (333).

## Sin comprobar

- La variación entre semillas de las series nuevas (hay un piloto por caso, y ninguno de `borrada`), y que los tests pasen.
