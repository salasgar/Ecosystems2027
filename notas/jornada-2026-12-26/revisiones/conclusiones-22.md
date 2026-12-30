# Revisión de las conclusiones del experimento 22 (crías baratas o caras)

27-12-2026. Revisado: rama `experimento-22`, commits `bf0abea` y `528b3ff`. Solo lectura; no he simulado nada.

**Veredicto: se puede fusionar tras corregir 6 cosas, todas de texto.** Las cifras principales salen de los datos y los criterios no se movieron. Pero las conclusiones sobre noches cortas (22.1 y 22.2) tienen una explicación alternativa que la ficha no menciona, y 22.3 dice más de lo que su criterio podía demostrar.

`EXP` = `experimentos/22-crias-baratas-o-caras/EXPERIMENTO.md`; `HALL` = `experimentos/HALLAZGOS.md`; `DESC` = `descripcion.html` de la ficha.

## Problemas serios

### 1. Con días de 10 ciclos, la luz va a saltos y crea columnas en déficit (EXP 151-163, 184-188, 196-198; HALL 358-362)

Verificado con las funciones de `js/motor/astronomia.js` y la regla de `ciclo.js` (hay luz si `distCol < semiancho`):

- Con D = 10, una casilla recibe 4 o 5 ciclos de luz al día, nunca 4,44. Como el sol repite las mismas posiciones cada día, a cada columna le toca siempre lo mismo (el reparto solo cambia, despacio, con la estación).
- Con 5 ciclos se ingresan 12 y se gastan unos 10,1-10,3. Con 4 se ingresan 9,6: **se pierde energía cada día**.
- **`diacorto`, ecuador:** en el solsticio de invierno, a 21° de latitud, 34 de las 64 columnas reciben 4 ciclos (a 7°, 10 columnas). En la franja 0-22,5°, el 8,8 % de los días-casilla tiene balance negativo, con bajadas acumuladas de hasta unas 1190 unidades. **En `base`, con la misma latitud y el mismo invierno, el 0,0 %.**
- **`diacorto-sinest`, el control:** las columnas 16 y 48 reciben 4 ciclos todo el año, en todas las filas. Son casillas estériles que se rellenan sin parar. Nacen 2,47 crías por casilla y año, frente a 1,01 en `sinest`. Si el exceso va a esas dos columnas, son **un 60 % de los nacimientos**, y cada cría dura allí unos 750 ciclos. La energía de una cría de 33 da para unos 660, así que cuadra.

Los datos guardados van en el mismo sentido. En el ecuador de `diacorto`, los nacidos en otoño e invierno llegan a criar en un 28 %, y los de primavera y verano en un 53 %. En `base` no hay diferencia (48-50 %). La capacidad también sube en `diacorto` (1330, frente a 510 sin estaciones).

Es la explicación más sencilla del 127 frente a 39, y explica lo que el «invierno flaco» de la ficha no explica: por qué el ecuador no sube en `base` (95 frente a 98). **Que las columnas en déficit existen está verificado; que sean la causa de la subida de la reserva es una inferencia**, porque los archivos no guardan la columna.

Consecuencias: `diacorto` no cambia solo la duración de la noche, y su control tiene un defecto distinto. El criterio 1 se cumple como cuenta, pero no apoya ni el vaciado ni «no es la noche». El nivel 33-39 de 22.2 tampoco se puede atribuir limpiamente a la noche. Los quintiles y la fracción que cría de las dos condiciones cortas están dominados por esas columnas.

**Texto para EXP, tras la línea 152 (y resumido en 22.1, 22.2, HALL y DESC):**
> Con días de 10 ciclos cada casilla recibe 4 o 5 ciclos de luz, siempre los mismos según su columna, y con 4 no cubre el gasto. En el invierno del ecuador eso deja en déficit hasta algo más de la mitad de las columnas, cosa que con días de 100 ciclos no pasa; y sin estaciones deja dos columnas estériles todo el año, donde caen más de la mitad de los nacimientos. Así que `diacorto` no separa la noche del vaciado, y la subida de la reserva en el ecuador puede venir de ahí. Detectado en la revisión, después de los datos.

- **22.1**, añadir: «No se sabe la causa: puede ser un efecto de repartir la luz en días de solo 10 ciclos».
- **22.2**, sustituir por: «Sin estaciones, la reserva es de 93-98 con noches de 50 ciclos y de 33-39 con noches de 5; en el segundo caso hay dos columnas estériles que pueden influir». Quitar «pero no explica la diferencia por latitud».
- **«Lo que queda»**, añadir: mirar la reserva y las muertes por columna en una corrida de `diacorto`, y repetir las dos condiciones cortas sin columnas en déficit (por ejemplo, `ganancia=2.6`, comparada con su propia `base`; con 62 columnas desaparecen las estériles de `diacorto-sinest`, no las del invierno).

### 2. 22.3 «No conviven dos estrategias»: con noches cortas el criterio no podía dar que sí (EXP 148, 189; HALL 363; DESC 12; IDEAS 52)

Se pedían 20 puntos más que el testigo. En `diacorto`, franja 45-67,5°, el gen tiene dos jorobas en el **54,6 %** de las muestras (pasa la primera mitad del criterio) y el testigo en el 84,1 %: haría falta un 104 %. Con noches normales sí se sostiene, porque el gen no pasa del 5,8 % en ninguna franja.

> **22.3.** Con noches de 50 ciclos no conviven dos estrategias: la reserva tiene dos jorobas en menos del 6 % de las muestras. Con noches cortas no se puede decir: las tiene en el 17-55 %, pero el testigo, que no sirve para nada, aún más (47-84 %), y el criterio no distinguía ese caso.

### 3. `base`: el «5 de 6» se lee como un efecto, y falta el contraste que lo desmiente (EXP 145, 156-159, 185-186; HALL 359-360; IDEAS 52; DESC 11)

- `base` falla **dos** condiciones, no una: el signo (5 de 6) y el control (−0,061, cuando tenía que quedar por debajo de la mitad de 0,121).
- El p = 2/924 está bien calculado y marcado como posterior. Pero la misma prueba con la medida que decidía, D − Dt, da **p = 550/924 (0,60)**, y la ficha no lo dice.
- IDEAS afirma sin matiz que la reserva «es menor hacia el polo con estaciones».

> EXP 159, añadir: «La misma prueba con D − Dt, la medida que decidía, da p = 550/924: descontado el testigo, `base` no se distingue de `sinest`».
> HALL 359-360: «Con noches normales (95 frente a 71) no se cumple el criterio: descontado el gen testigo, la diferencia no se distingue de la que hay sin estaciones».
> IDEAS 52: «…según la latitud; con noches normales no pasa el criterio fijado, y con noches cortas la causa no está clara».

### 4. La lectura fijada antes está citada con otro sentido (EXP 151-152)

Decía: «apoya que **la causa es el vaciado**» (EXP 67-68). Los resultados dicen que «apoya que no es la duración de la noche». Hay que citarla literal y decir que no se sostiene, por el punto 1 y porque el polo queda igual que sin estaciones (41 frente a 37). Además, hablaba de que la diferencia «se mantiene», y en `base` no se había establecido.

### 5. Tres cifras o frases equivocadas

- **EXP 166:** «98 en los años 91-100» es de `base`. En `diacorto` son **121**, y luego 131 y 131. La media ya no sube en las dos últimas décadas, aunque sí en 3 de 6 semillas. Falta decir que `diacorto-sinest` venía **bajando** (polo: 49 → 36). En `sinest`, el ecuador está casi quieto desde el año 61 (94-99).
- **EXP 169-170:** los quintiles difieren en un factor de **3 a 11**, no «de 4 a 9».
- **EXP 173-174:** «los nacidos en otoño no crían nunca» es falso. En el polo cría el 3,2 % en `base` y el 0,05 % en `diacorto`; el 0,000 es el de *hijos que a su vez crían*. Y los de verano sí crían (57 %), pero casi ninguno de sus hijos. Texto: «los nacidos en otoño casi nunca crían, y ninguno de sus hijos llega a criar».

### 6. Falta aplicar la regla de «crías baratas» (EXP 62-64)

Se fijó que solo se diría si ln(reserva) − ln(testigo) era negativo en las franjas que se vacían. En `base` es positivo (+0,31 y +0,25): **no se puede decir**. En `diacorto` es negativo (−0,28, en 4 de 6; −0,57, en 6 de 6), pero también lo es sin estaciones en las cuatro franjas (de −0,61 a −0,87), así que no se debe al vaciado. Añadirlo a la tabla de criterios.

## Observaciones menores

- La predicción 2 tenía dos partes. Falta el resultado de «más reserva es menos hijos»: solo se ve algo en `diacorto`, 45-67,5° (1,09 → 0,90).
- 22.4 se sostiene; conviene añadir ahí que lo de los linajes es descriptivo y que sin estaciones el polo conserva 46.
- El hallazgo previo sobre la duración del día (EXP 33-34) usa también días de 10 ciclos: le puede afectar lo mismo.
- `experimentos/IDEAS.md` tiene cambios sin comitear en la carpeta principal: guardarlos antes de fusionar allí.

## Decisiones que quedan para Juan Luis

Ninguna invalida el experimento. La base del experimento 1, los cinco testigos y `parametros.json` en 64 columnas son coherentes con lo que se corrió. Las 6 semillas estaban fijadas antes de simular (la recomendación de 8 es posterior): bastan para lo grande y son pocas para `base`. Las 64 columnas dan las dos columnas estériles; con 128 también saldrían dos.

## Comprobado y bien

- **Datos:** 24 corridas terminadas, con 3840 muestras cada una, sin repetidas, en orden y hasta el año 120; parámetros correctos en cada condición. Las seis `diacorto` cortadas a las 20:35 empezaron de cero (misma población en el año 10 las dos veces); ninguna mezcla dos corridas. La pausa solo alargó `diacorto-sinest`.
- **Cifras recalculadas desde los `.json.gz`, coinciden:** la tabla de reserva y testigo, D, Dt y D − Dt con sus errores, las jorobas, la razón de variedad, los linajes a nueve años y las dos p = 2/924.
- **Criterios:** el texto de `d789019` (26-12, 11:32; la tanda empezó a las 19:30) es idéntico al actual, y `crias.mjs` y el motor no cambiaron entre ese commit y `bf0abea`.
- **Fusión:** respecto a `f81d212` solo cambian archivos del 22, cuatro documentos e `index.html`; motor y fichas anteriores, idénticos. `git merge-tree` con `origin/main` y con `main` no da conflictos.
- **Entrega:** ficha, hallazgos «sin revisar por Juan Luis», README, IDEAS, descripción y selector están.

## No comprobado

- Los 615 tests (dato del autor; no los he repetido) y la entrada nueva del selector en el navegador.
- Que el déficit por columnas cause la subida de la reserva: hace falta una corrida que guarde la columna.

Guiones de la revisión: `/private/tmp/claude-501/s/779390949202/scratchpad/rev22/` (`re.mjs`, `re2.mjs`, `luz.mjs`, `col.mjs`).

---

# Segunda pasada (27-12-2026, commit `3c0ee22`)

**Veredicto: falta corregir tres líneas de EXP; hecho eso, se puede fusionar sin otra pasada.** Las seis correcciones están aplicadas en ficha, HALLAZGOS, IDEAS, descripción, traspaso y `22-crias.md`. README y FILOSOFIA, en efecto, no repetían nada de lo corregido.

## Lo que falta

1. **EXP 154-155, tabla rota y criterio cambiado.** Hay una línea en blanco antes de la fila «Se seleccionan crías baratas», así que queda fuera de la tabla y se verá como texto con barras: quitar la línea 154. Además, la columna «Criterio» añade «y solo ahí atribuible al vaciado», que **no estaba en lo fijado antes** (EXP 62-64). El «no se debe al vaciado» venía de mi informe y también es demasiado fuerte. Fila propuesta:
   > | 1. ¿«Se seleccionan crías baratas»? | ln(reserva) − ln(testigo) negativo en las franjas que se vacían | `base`: **no** (+0,31 y +0,25). `diacorto`: negativo (−0,28, en 4 de 6; −0,57, en 6 de 6), pero también sin estaciones, en las cuatro franjas (de −0,61 a −0,87): **no se puede atribuir al vaciado** (comparación con el control añadida después de los datos) |
2. **EXP 121** contradice a EXP 186-188. Cambiar por: «Alargar las corridas: en `diacorto` la reserva del ecuador seguía subiendo en 3 de las 6 semillas, y `diacorto-sinest` venía bajando».
3. **EXP 113-114**, imprecisión que venía de mi informe: `ganancia=2.6` quita el déficit en la franja del ecuador y en `diacorto-sinest`, no en latitudes más altas. Cambiar «sin columnas en déficit» por «sin columnas en déficit en el ecuador».

Opcional: en EXP 150, la predicción «más reserva es menos hijos, en todas las franjas» estaba fijada antes; diría «**No se cumple:** solo se ve algo claro en…».

## Las seis, una a una

| Corrección | Estado |
|---|---|
| 1. Columnas en déficit | Bien en todos los sitios. La ficha distingue lo comprobado (el déficit), la inferencia (que cause la subida) y la estimación (más de la mitad de los nacimientos); HALLAZGOS y descripción dicen «puede ser» |
| 2. 22.3 limitado a noches de 50 ciclos | Bien en todos los sitios |
| 3. `base`: dos condiciones falladas y p = 550/924 | Bien en todos los sitios |
| 4. Lectura fijada antes | Bien: citada literalmente y descartada |
| 5. Cifras (121; factor 3 a 11; nacidos en otoño) | Bien; queda la contradicción de EXP 121 |
| 6. Regla de «crías baratas» | Aplicada, con los fallos del punto 1 de arriba |

## Comprobado

- Ejecutados `posterior-crias.mjs` y `resumen-crias.mjs` sobre una copia en el scratchpad: `posterior.txt`, `informe.txt`, los dos CSV y las dos gráficas salen **idénticos** a los comiteados. Da 550/924 para `base` y 2/924 para `diacorto` con D − Dt, y 0,0316 y 0,0005 para los nacidos en otoño en el polo, igual que mi cálculo.
- El apartado de medidas, criterios y predicciones sigue idéntico al de `d789019`. El commit no toca motor, tests ni otros experimentos.
- No he repetido los 615 tests.
