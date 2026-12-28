# Revisión independiente de las conclusiones del experimento 24 (parásitos)

**Fecha:** 2026-12-27, noche. **Commit revisado:** `de5bf94` (rama `experimento-24`).
**Veredicto: las conclusiones se sostienen salvo una, que hay que reescribir (24.3, la diversidad), y con matices que hay que
escribir en otras. Se puede fusionar tras corregir el GRAVE y los cuatro MEDIOS.** Todos se arreglan con texto y, como mucho, una
cuenta más en `parasitos-posterior.mjs`: no hace falta simular ni tocar el motor.

«Ficha» es `experimentos/24-parasitos/EXPERIMENTO.md`. Mis cuentas salen de `resultados/medidas.tar.gz`, con guiones propios. Las que
comparan series usan muestras independientes (Welch), con el intervalo del 95 %. **También son posteriores a los datos.**

## GRAVE

### G1. «No se ha visto más diversidad que sin parásitos» no es verdad en general: con umbrales estrechos sí se ve, mientras hay parásitos

**Dónde.** Ficha, líneas 9-10 («En resumen»), 274 y 350 (24.3); `HALLAZGOS.md` 485; `descripcion.html` 13 y 30; nota del autor, 30.

**Qué he comprobado.** Tipos efectivos frente a `sin`, con todas las semillas de cada serie (8) y las 12 de `sin`:

| Serie | Años 5-10 | Años 7-12 | Años 10-15 |
|---|---|---|---|
| `u0.05` | 1,36 (1,23 a 1,51) | 1,66 (1,40 a 1,97) | 1,54 (1,17 a 2,03; 7 semillas) |
| `u0.1` | 1,80 (1,27 a 2,54) | 1,76 (1,14 a 2,72) | 1,34 (0,88 a 2,05) |
| `u0.15` | 1,30 (1,03 a 1,65) | 1,44 (1,07 a 1,93) | 1,41 (0,98 a 2,03) |
| `u0.1-muta` | **2,34 (1,87 a 2,93)** | **2,46 (1,95 a 3,10)** | 1,88 (1,41 a 2,51) |
| `u0.2` | 0,92 (0,84 a 1,00) | 0,86 (0,71 a 1,05) | 0,87 (0,63 a 1,20) |

- Contando solo las muestras con un 5 % de infectados o más desde el año 6, `u0.1-muta` da 2,17 veces (1,92 a 2,46), y las 8
  semillas están entre 1,66 y 2,53. `u0.1` da 2,02 (6 semillas), `u0.15` 1,42 (8) y `u0.05` 1,32 (7).
- La distancia media también sube en los años 5-10: 1,26 veces en `u0.05`, 1,33 en `u0.1` y 1,55 en `u0.1-muta`. En `u0.15` no se
  distingue (0,97; de 0,69 a 1,36).
- **El efecto es pasajero:** en los años 15-20 ya no se distingue (`u0.1` 0,95; `u0.1-muta` 0,98). Con el doble de corte
  (`tiposAnchos`) casi no se ve en los años 5-10: son cromosomas que se separan algo más del 15 %, no grupos muy distintos.
- Con 0,2 y 0,3 no sale: ahí el texto es correcto.

**Por qué no se vio.** El análisis posterior B solo cuenta desde el año 11 y pide 5 años con parásitos (`parasitos-posterior.mjs`, 68-69 y
89). Eso deja 0 semillas en `u0.05` y 1 en `u0.1`, y `u0.1-muta` ni está en la lista. Pero los datos del autor ya lo enseñan:
`posterior.txt`, apartado D, da 2,09 tipos en `u0.1` y 1,16 en `sin` (años 5-10), y la propia tabla de la ficha da ×1,65 en `u0.15`.

**Propuesta.** Reescribir 24.3 y sus copias. Por ejemplo: «Con umbral 0,2 no se ha visto más diversidad que sin parásitos. Con umbrales más
estrechos (0,05 a 0,15) hubo más tipos durante unos años, mientras había parásitos (de 1,3 a 2,5 veces según la serie y los
años; mirado después de ver los datos), y la diferencia desapareció al extinguirse». Añadir esa cuenta al guion posterior, con `u0.1-muta`,
y marcarla como posterior. También cambia qué experimento conviene después: la pista más clara de que los parásitos especializados
diversifican está en los umbrales estrechos, no en 0,2.

## MEDIO

### M1. La tabla de veredictos no aplica el criterio 1 tal como está escrito

**Dónde.** Ficha, línea 221. El criterio (línea 151) es: vivos al final en el 75 % de las semillas o más.
- Dice «**Sí** si infectan a cualquiera», pero `todos-constante` y `todos-r4` se quedan en 4 de 6 (67 %) y `criterios.txt` da «no» en las dos.
- No dice que `u0.2-m0.25` **pasa** (6 de 6). El motivo para no fiarse (menos generaciones, línea 255) es razonable, pero es posterior: tiene que
  ir al lado del veredicto, no en su lugar.

**Propuesta.** «Sí con umbral 1 en 11 de las 13 series; no con luz constante ni con contagio a 4 casillas y el robo inicial de siempre (4 de 6 en cada una,
porque mueren también los hospedadores). Con 0,2 y la mortalidad partida por 4, sí (6 de 6), pero en muchas menos generaciones».

### M2. «Los especializados se extinguen» se repite sin su alcance fuera de la ficha

**Dónde.** `FILOSOFIA.md` 347-348 («los parásitos especializados se extinguen, así que la carrera se para»); `descripcion.html` 12 («extinguiéndose
siempre»); `IDEAS.md` 22 y 226-227 («se extinguen siempre»); `HALLAZGOS.md` 481, que pone «con la mortalidad normal» pero no el caso contrario.

**Qué he comprobado.** 36 de 36 es correcto con la mortalidad normal y contagio a una casilla. Pero siguen vivos en 6 de 6 con umbral 0,2 y
la mortalidad partida por 4 (30 años), y en 4 de 8 con 0,3. Además, la pregunta de la carrera está «sin contestar», y `FILOSOFIA.md` la da por
contestada. Lo que sí sale de los datos: después de la extinción, el ritmo de cambio en `u0.2` vuelve a 1,00 (media de 12 semillas; cuenta mía, posterior).

**Propuesta.** En `FILOSOFIA.md`: «con umbrales de hasta 0,2 y la mutación probada, los parásitos especializados se extinguieron, y no se ha podido
contestar si hay carrera sin fin». En los otros tres, añadir «con la mortalidad normal» y la excepción de `u0.2-m0.25`.

### M3. «El robo baja con la mortalidad» solo es cierto de la mortalidad normal hacia arriba

**Dónde.** Ficha 11, 226, 288-289 y 352 (24.5); `HALLAZGOS.md` 487; `descripcion.html` 37 y su pie; `IDEAS.md` 226 y siguientes.

**Qué he comprobado.** Los valores de la ficha (0,0162, 0,0165, 0,0164, 0,0159 y 0,0147) coinciden con los míos, pero no bajan siempre:
- Por debajo de la normal no hay diferencia: `m0.5`/`todos` 1,005 (0,999 a 1,010) y `m0.25`/`todos` 0,985 (0,968 a 1,003).
- Por encima sí: `m2`/`todos` 0,970 (0,968 a 0,973) y `m4`/`todos` 0,897 (0,895 a 0,900).
- `todos-m0.25` aún subía al acabar: 0,0159 en los años 35-40, 0,0162 en 40-45 y 0,0164 en 45-50, igual que `todos`. Pasa el criterio de «parado» (1,04), pero su
  0,0162 se queda corto, y el 0,91 «al multiplicarla por 16» compara con un valor que no había llegado.

**Propuesta.** «No se nota de un cuarto de la mortalidad normal a la normal; baja un 3 % al doble y un 10 % al cuádruple». El veredicto (no hay más robo a más
mortalidad) no cambia.

### M4. El 0,89 de `u0.2` mezcla los años con parásitos y los años sin ellos

**Dónde.** Ficha 269, 274 y 350; `HALLAZGOS.md` 485; `descripcion.html` 30.

**Qué he comprobado.** El cociente de los años 25-50 es 0,886, como dice la ficha. Partido en dos: **0,65 (0,54 a 0,78) en los años 25-35**, cuando los
parásitos se están extinguiendo, y **1,09 (0,97 a 1,23) en los años 35-50**, cuando ya no queda ninguno. La frase de la línea 274 («haber
tenido parásitos») habla de lo segundo y usa la cifra de lo primero mezclada: el intervalo de 0,80 a 0,98 parece decir que haberlos tenido deja
menos diversidad, y una vez extinguidos no se ve eso.

**Propuesta.** Dar las dos cifras y decir que, una vez extinguidos, no se distingue de no haberlos tenido.

## MENOR

1. **«5 parejas»** (ficha, 226): con otra mortalidad no son parejas, como dice la propia línea 362. Mejor «5 y 6 semillas», y citar en la tabla el
   intervalo con muestras independientes (0,911; 0,894 a 0,927).
2. **24.2 en `HALLAZGOS.md` (483-484)** da +0,39 y +0,41 sin decir que la muestra está sesgada, cosa que la ficha sí dice (324). Basta una frase.
3. **A favor del autor, y no lo dice:** la ventaja de los raros sale idéntica pidiendo 10 años por semilla, que es lo que fijaba el criterio, en vez de 5 (las
   mismas 11 semillas). Con 3 años entran las 12 y queda en +0,32 (0,16 a 0,49) y +0,37 (0,22 a 0,51). Merece una línea: el resultado no depende del corte elegido.
4. **Vostinar (2021)** figura en la ficha (420) como «entero, salvo el final»; en `bibliografia-a-fondo.md` consta «en parte: solo los apartados sobre
   parásitos». Que el autor confirme cuál vale.
5. **Nota del autor, línea 9:** «los 506 tests pasan». Ahora son 716.
6. **`descripcion.html` 30:** la última extinción es en el año 33,1; «desde el año 34» sería exacto.

## Comprobado y bien

- **Criterios sin retocar.** Entre `c251da3` y `de5bf94`, lo único quitado de la ficha es la línea de estado, la duración estimada y los
  antecedentes, que se reescribieron. `parasitos.mjs`, `parasitos-analisis.mjs`, `lanza.sh` y `js/motor/parasitos.js` no han cambiado. La tanda corrió
  después (27-12, de 19:37 a 22:43, código 0), con las 180 corridas completas: no hay sesgo por corte.
- **Las cifras se rehacen.** Los dos guiones, pasados sobre `medidas.tar.gz`, dan los seis archivos de `resultados/` iguales byte a byte, y las
  medidas coinciden con `crudos.tar.gz` en las 180 corridas. Con guiones propios me salen igual las extinciones, el robo por
  mortalidad y alcance, los tipos de los años 25-50, la ventaja de los raros y el ritmo de cambio.
- **Las preguntas 2, 3 y 4 están bien como «sin contestar»**, y el texto dice que eso no es un no.
- **Hospedadores muertos antes de que entraran los parásitos:** solo la semilla 4 con mortalidad ×4 (año 4,31). Está dicho, y el veredicto no cambia. Las 7
  corridas en las que mueren los dos ocurren entre los años 5,24 y 5,93, como dice 24.6.
- **La estadística de los raros y del ritmo aguanta** aunque haya 21 comparaciones: en `u0.2`, +0,389 con un error de 0,046. Está marcada como posterior en la
  ficha, los hallazgos y la app.
- **24.4 (valor intermedio).** Cumple las cuatro condiciones. He probado el límite del 1,8 % con el motor (mundo final de `todos-2`, robo fijado a mano): con 0,018
  aún nacen crías y con 0,0185 ninguna.
- **24.5, alcance del contagio:** 0,926, 0,914 y 0,823, también con muestras independientes.
- **Mecanismo apagado por defecto.** `parasitos = no` y `vecinasMinimas = 0`; los enganches de `ciclo.js` no se ejecutan y no gastan azar. `npm test` sobre una copia de
  `de5bf94`: **716 de 716**, incluidos los de replicabilidad.
- **La fusión con `main` no cambió el motor para este experimento:** la semilla 10 de `u0.2`, rehecha 6 años con `de5bf94`, da las 23 muestras iguales a las de la
  tanda. `origin/main` sigue en `29bec10` y la fusión de prueba no da conflictos.
- **Tipos fijados de antemano:** no hay plantas ni cazadores. El parásito es una entidad aparte, y la ficha lo declara. Identificadores, comentarios e interfaz, en español.
- **Bibliografía:** lo que se dice de Zaman (2011 y 2014), Xue y Goldenfeld (2017) y Boots y Sasaki (1999) concuerda con `bibliografia-a-fondo.md`.

## Lo que no he podido comprobar

- La extinción del año 15 de la semilla 10 con el código fusionado: la corrida de 16 años no acabó en 120 s. Solo está comprobado hasta el año 6.
- La app en el navegador: he leído el código y la descripción, pero no la he abierto.
- Los trabajos citados en su texto original: solo los he cotejado con la nota de bibliografía. De Kelley (2026) no he encontrado nada en ella.
- Las interpretaciones de «Qué puede estar pasando». Están marcadas como sin demostrar, y ahí deben quedarse.

---

# Segunda pasada (commit 1c1cf32)

**Fecha:** 2026-12-27, noche. **Veredicto: se puede fusionar.** El GRAVE y los cuatro MEDIOS están resueltos. Quedan cuatro retoques de texto, todos MENORES;
conviene hacer el primero antes de fusionar, porque la frase se entiende al revés. No hace falta una tercera pasada.

## Los hallazgos de la primera pasada

| Hallazgo | Estado | Dónde y qué he visto |
|---|---|---|
| G1, diversidad con umbrales estrechos | **Resuelto** | Ficha 12-13, 331-346 y 374-376; `HALLAZGOS.md` 486-488; `descripcion.html` 14 y 31; `IDEAS.md` 228-229 y 233. En todos consta que se miró después de ver los datos, salvo en el pie de la línea 31, que lo hereda del resumen. La ficha dice además que con el doble de corte casi no hay diferencia |
| M1, veredictos del criterio 1 | **Resuelto** | Ficha 223-224: 11 de 13 series, y `u0.2-m0.25` cumple con su reserva. Queda el retoque 3 |
| M2, alcance de «se extinguen» | **Resuelto** | `FILOSOFIA.md` 347-349, `descripcion.html` 12, `IDEAS.md` 22 y 226-228, `HALLAZGOS.md` 481-483. Que la nota no cite la excepción no importa: ya dice «la mortalidad normal» |
| M3, robo y mortalidad | **Resuelto** | Ficha 291-293 y 378-379; `HALLAZGOS.md` 490-491; `descripcion.html` 38-39 y el título de `robo.svg`. Queda el retoque 1, en `IDEAS.md` |
| M4, el 0,89 mezclaba dos épocas | **Resuelto** | Ficha 277-278 y 374-375; `HALLAZGOS.md` 486-487 |
| Menor 1, «5 parejas» | **Resuelto** | Ficha, tabla de veredictos: «5 y 6» |
| Menor 2, sesgo en 24.2 | **Resuelto** | `HALLAZGOS.md` 484-485 y ficha 372-373 |
| Menor 3, el corte de 5 años no influye | **Resuelto** | Apartado J y su frase en la ficha |
| Menor 4, Vostinar (2021) | **Me vale su razón** | `bibliografia-pendientes.md` 336 lo da como «entero, salvo el final del último apartado». Es una lectura distinta de la que cita `bibliografia-a-fondo.md`. La ficha está bien como estaba |
| Menor 5, número de tests | **Resuelto** | Nota del autor, línea 10 |
| Menor 6, año 34 | **Resuelto** | `descripcion.html` 31 |

## Lo que queda (MENOR)

1. **`IDEAS.md` 229 se entiende al revés:** «no sube con más mortalidad, como se había previsto» parece decir que se había previsto que no subiera, y se
   predijo que subiría. Propuesta: «y no sube con más mortalidad, aunque se había previsto que sí».
2. **«Los mundos sin parásitos los alcanzan» no está medido con 0,05.** Sus corridas se cortan 5 años después de la extinción y ninguna cubre los años 15 a 20
   (la propia tabla de la ficha pone «—»). En su último año aún tienen 1,35 veces los tipos de `sin` (0,98 a 1,85; 8 semillas; cuenta mía), así que no se sabe. Afecta a `HALLAZGOS.md` 488, ficha 13 y 376,
   `descripcion.html` 14 y la nota. Basta con añadir «con 0,05 no se sabe, porque las corridas se cortaron antes».
3. **Ficha 223, «la mortalidad normal o mayor»:** con más mortalidad solo se probó el umbral 0,2 (`u0.2-m4`), no de 0,05 a 0,2. Propuesta: «No con umbrales de 0,05 a 0,2 y la mortalidad
   normal, ni con 0,2 y la mortalidad por 4».
4. **Ficha 344, «no porque se pierdan tipos»:** ver el apartado siguiente.

## El matiz del autor: ¿se acaba la diferencia porque `sin` los alcanza?

**En lo principal, sí.** He seguido las mismas semillas de los años 10-15 a los 15-20, para que no influyan las que se cortan:

| Serie | Semillas | Tipos, años 10-15 → 15-20 | Semillas en las que bajan |
|---|---|---|---|
| `sin` | 12 | 2,39 → 4,35 | 1 |
| `u0.1` | 8 | 3,19 → 4,15 | 2 |
| `u0.15` | 5 | 4,07 → 4,51 | 3 |
| `u0.1-muta` | 6 | 4,76 → 4,26 | 3 |

Lo que más cambia en todos los casos es `sin`, que casi se dobla. Pero «no porque se pierdan tipos» solo está claro en `u0.1`, que es el ejemplo que da la ficha. En
`u0.1-muta` la media baja algo, y en la mitad de las semillas se pierden tipos. Propuesta: «sobre todo porque `sin` los alcanza; en `u0.1-muta`, además, en 3 de 6 semillas se pierden tipos».

## Comprobado

- **Cifras nuevas.** Las de los apartados G, H, I y J coinciden con las que calculé con guiones propios (en la primera pasada, y en esta las de «con un 5 % de infectados o más»: 1,26, 1,83, 2,29 y 1,48,
  con las 8 semillas por encima de 1). En `u0.05`, años 10-15, le salen 5 semillas y a mí 7, porque yo contaba las dos corridas que se cortan justo en el año 15: 1,56 y 1,54, lo mismo a efectos prácticos. La excepción es el ritmo de cambio de los años 35 a 50 (0,997), que
  solo he rehecho con su guion; mi cuenta de la primera pasada, desde 2 años después de la extinción, daba también 1,00.
- **Se rehace igual.** Los dos guiones, sobre `medidas.tar.gz`, dan `criterios.txt`, `posterior.txt` y los cinco CSV iguales byte a byte, y las cuatro gráficas salen idénticas.
- **Criterios y predicciones, iguales que en `c251da3`:** de «Preguntas» a «Límites conocidos de antemano», 183 líneas sin una sola diferencia. El motor de los parásitos, la herramienta que simula, la de los
  criterios y `lanza.sh` tampoco han cambiado.
- **`npm test` entero sobre una copia de `1c1cf32`: 716 de 716.** La fusión de prueba con `origin/main` (`29bec10`) no da conflictos.
- **No se dice más de lo medido en el otro sentido.** El aumento pasajero de tipos se presenta como pista y no como respuesta, con sus semillas, y las preguntas 2, 3 y 4 siguen «sin contestar» en todas partes.
- **Coherencia.** Ficha, `HALLAZGOS.md`, `FILOSOFIA.md`, `IDEAS.md`, descripción y nota dan las mismas cifras. `README.md` solo lleva la pregunta, y no necesita cambios.

## Sin comprobar

- Las 47 muestras iguales de la semilla 10 hasta el año 11,9: yo solo llegué al año 6 (23 de 23). Las cifras que cita la ficha para ese momento (627 infectados de 2 047) sí son las de la tanda.
- La app en el navegador.
