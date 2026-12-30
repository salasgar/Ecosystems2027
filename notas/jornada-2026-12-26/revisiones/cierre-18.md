# Revisión de cierre del experimento 18

2026-12-27. Commit revisado: `32f7e57` (rama `experimento-18`, contiene `origin/main` = `8e9a83e`). Solo lo nuevo desde `f78f02b`.

**Veredicto: se puede fusionar tras corregir 3 cosas, las tres de texto.** El motor, los parámetros y los datos están bien; no hay que volver a simular nada.

Los números de línea son de `32f7e57`. «Ficha» es `experimentos/18-callejones/EXPERIMENTO.md`.

## Hay que corregir antes de fusionar

### 1. El 18.7 dice otra cosa que la que calcula el script

`herramientas/callejones-estatico.mjs`, líneas 41-52; ficha, líneas 325, 331 y 449-450; `experimentos/HALLAZGOS.md`, líneas 299-300. El número (6 de 100 por debajo, 94 por encima) es correcto; la frase, no. Tres fallos:

**a) Confunde dos probabilidades.** El script calcula la de que 17 letras cualesquiera **tengan el código y además** pasen del techo. El texto dice «que una copia nueva pase del techo», que se entiende como: dado que ya hay copia, que pase. Calculado así, la tabla de la nota es corriente:

| Tabla | Tablas de 100 con más probabilidad de las dos cosas juntas (lo calculado) | Con más probabilidad de tener el código | Con más probabilidad de pasar del techo, si ya está el código |
|---|---|---|---|
| 0 (nota) | **94** | 95 | **60** |
| 1 | 86 | 76 | 81 |
| 5 | 46 | 85 | 11 |
| 2 | 29 | 66 | 14 |

O sea, la nota es difícil casi solo porque su código (1024) lleva un 4, que sale el 1 % de las veces. Conviene decirlo: es la explicación.

**b) Las tablas no están barajadas, están sorteadas.** `tablaDeCodigo(1001 + k)` sortea letra a letra una fotosíntesis nueva con las frecuencias de las letras (`js/motor/cromosoma.js`, `tablaDeCodigo`). Solo se barajan, a partir de ella, las demás capacidades. No es un detalle: barajando de verdad las letras de la nota, la probabilidad del código sería siempre la misma (240 por millón) y el resultado sería otro.

**c) «Difícil para salir» es la hipótesis, no el cálculo.** Que la salida dependa de esa probabilidad está marcado como hipótesis en la ficha (línea 333), pero el titular del 18.7 lo da por hecho.

Texto propuesto para la ficha (449-450) y `HALLAZGOS.md` (299-300):

> **18.7. (Calculado sin simular, después de ver los datos.) Con la tabla de la nota, un gen nuevo que pase del techo aparece por azar menos a menudo que en 94 de 100 tablas sorteadas.** Es sobre todo porque su código lleva un 4, la letra más rara. Si la salida depende de eso, que es una hipótesis, el 18.2 no vale para otras tablas; en todo caso, solo está medido con la de la nota.

Para la ficha, línea 331:

> **Con la tabla de la nota es raro que aparezca un gen que pase del techo:** más que en 94 de las 100 tablas sorteadas. Casi todo se debe al código, que lleva un 4 (sale el 1 % de las veces); una vez que está el código, la nota es corriente (60 de las 100 lo tienen más fácil). Por eso…

Y además:
- Cabecera de la tabla (línea 319): «Un gen al azar tiene el código y pasa del techo, por millón».
- Línea 325: «100 tablas sorteadas, mediana».
- «Barajadas» también en el script (líneas 2, 55, 84 y 91), en `resultados/estatico.txt` (línea 34) y en `18-callejones.md`.

### 2. La ampliación con la tabla 2 no pone a prueba esa hipótesis frente a la otra

Ficha, líneas 333-334. La tabla 2 supera a la nota en las dos cosas: tiene el código 13 veces más a menudo y pasa del techo unas 70 veces más. Si con ella se sale más, encaja igual con «cuenta el código» que con «cuenta pasar del techo». Cambiar «es una primera prueba» por:

> La ampliación con la tabla 2 puede desmentirla, pero no distinguirla de que baste con lo a menudo que sale el código, porque la tabla 2 gana a la nota en las dos cosas.

Quedan además dos frases con la explicación anterior, que la propia ficha dice ahora que «no encajaba». Hay que poner las dos posibilidades:
- `experimentos/HALLAZGOS.md`, línea 371: «puede deberse a lo a menudo que aparece el código por azar».
- Ficha, línea 483: «De lo a menudo que sale el código».

### 3. Kirsch: una de las coincidencias no está respaldada

Ficha, línea 384: «el desfase entre los genes y la tabla de código cambian mucho el resultado».
- **De Kirsch**, la nota solo respalda «mucho» para el desfase («decide el desfase más que la longitud»). Del código dice que el natural sale en general mejor que los barajados, con una excepción.
- **Del 18**, contradice a la propia ficha, que dice que no se sabe si la tabla cambia la tasa de salida.
- «Sin perder función» también es más de lo que dice la nota: «apenas pierde».

Texto propuesto:

> Coinciden en que el resultado depende de cómo se solapan los genes, y en que hay un camino que no pierde función o apenas la pierde. También allí, en los casos difíciles, mejorar una proteína empeora la otra. Del código dicen que el natural sale en general mejor que otros barajados; aquí no se sabe si la tabla cambia la tasa de salida.

El resto de la cita es fiel a la nota: que no son callejones, hebras opuestas, genes largos, sinónimos, mantener frente a subir, las 50 soluciones y que no se leyó el suplemento.

## Conviene, pero no impide fusionar

4. **El test nuevo cubre una de las tres lecturas.** En una copia temporal deshice el parche por partes:
   - Sin las cinco en `CON_TOPE`, fallan 5 tests. Sin `nivelLeido` en `valorDeGen`, otros 5.
   - Volviendo a `nivelDe` solo en `cifraDeGen` o solo en `nivelesDe`, **pasan los 14**.

   El código está bien en los tres sitios; falta quien lo vigile. En `tests/cromosoma-copias.test.js`, importar `nivelesDe` y `cifraDeGen` y comprobar, con dos copias y `suma`, que `nivelesDe(m, i)[gen]` es la suma. Para `cifraDeGen` hace falta un caso con el valor máximo igual al valor sin código, porque solo entonces lee el cromosoma.
5. **La ayuda y la especificación no nombran todos los topes.** `js/motor/parametros.js` línea 213 y `ESPECIFICACION.md` líneas 289-291 citan tres capacidades con tope; faltan las sustancias y las cinco nuevas. Propuesta: «No pasan de 14, salvo el ataque, la defensa y la movilidad». En `traspaso-experimento-18.md`, línea 22, faltan las cinco.
6. **Ficha, líneas 311-312: «de un 10 a un 15 %» no cuadra con las tablas 1 y 5.** Con la reproducción en 7,5 sale un 10,6 y un 9,8 % (el 14,5 % es de la tabla de la nota, y el 51 %, de la 2). Con otro cambio de una letra, que la deja en 7, un 21 y un 16 %. Poner «alrededor de un 10 %».
7. **`completar-parametros.mjs` escribe aunque haya encontrado un conflicto.** Si las dos partes dan valores distintos, avisa y termina con error, pero ya ha guardado la ficha con el último valor y sin las marcas de git (`if (!mira) writeFileSync…`). Mejor no escribir esa ficha. En esta fusión no ha pasado.

## Comprobado y bien

**Tabla 5.** Recalculada desde `tabla-5.csv.gz` con un script propio:
- Hueco con `mejor` 2,769 ± 0,136, salen 0 de 4. Con `suma`, −0,120 ± 0,044, salen 4 de 4 (años 4,8, 2,8, 4,1 y 6,7).
- Última cuarta parte menos la tercera: 0,701 ± 0,157, así que seguía creciendo. Los que siguen dentro no suben (0,000).
- Cumple los dos criterios. Son los de la ficha en `6bfc8be` y `10f7a9d`, del 26 por la mañana; la tabla 5 corrió el 27 a las 02:05. El guion de análisis no cambia desde `209e2a5`.
- Las tablas 1 y 2, recalculadas de paso, también coinciden. Las 12 salidas con `suma` son anteriores al año 8. Coinciden el 34 %, el 10 % y el 1,9 %.
- Ninguna conclusión ya revisada cambia.

**Cálculo sin simular.** Rehecho por otro camino (fuerza bruta sobre las 13 letras de nivel): mismos techos y mismas probabilidades.
- **¿Bastan 100 tablas?** Sí, para «de las más bajas». Con 1 000 son 922 (92 %). Contando solo las que dan para vivir en la partida, 76 de 82. Pidiendo techo + 1, que es lo que cuenta como salida, 93 de 100.
- **¿Corresponde al motor?** Como vara de medir, sí: usa la misma regla de nivel y las mismas frecuencias con que mutan las letras. No es una tasa, y la ficha lo dice. No cuenta que la reproducción pueda bajar antes, que es lo que pasó con la tabla 2.
- La ficha lo marca como cálculo y como posterior a los datos. En `HALLAZGOS.md` falta «posterior»; lo añade el texto propuesto.

**Parche del motor.** Completo: `nivelLeido` en `valorDeGen`, `cifraDeGen` y `nivelesDe`, y las cinco en `CON_TOPE`. No queda ninguna otra lectura directa con `nivelDe` en `js/`.
- **Con `copiasGen` apagado es idéntico a `8e9a83e`:** `nivelLeido` llama a `nivelDe` con las mismas letras, posición, longitud y secuencia. No hay ningún otro camino que cambie.
- **Azar:** el diff no toca el generador en ningún sitio, ni apagado ni encendido.
- **Guardar y cargar:** comprobado sin simular, con los cinco genes y dos copias, en `mejor`, en `suma` y sin el parámetro (como en un archivo antiguo, que queda en `mejor`). Da lo mismo antes y después.
- **`visibles.js`:** la regla `copiasGen: conCromosoma` es correcta y es la única que le toca al 18. No necesita condición extra: con cromosoma siempre se leen al menos dos capacidades.

**Fichas 22 y 32.** Inocuo. En las 12 fichas de `main` que cambian, 22 y 32 incluidas, la única diferencia es `"copiasGen": "mejor"`. Es el valor por defecto que `validar` ya ponía al faltar.

**ADN basura con `suma`.** No afecta a ninguna cifra: ni `callejones.mjs` ni los guiones de análisis usan `genoma.js` ni `letrasUtiles`. Los niveles y el número de copias se miden aparte. Solo engaña a quien mire esa gráfica en la app con `suma`; la ficha lo dice.

**¿Basta lo que comprobó el autor?** Sí. Las huellas usan una semilla y 2 años, pero lo que garantiza la igualdad es el diff, y las huellas lo confirman.

## No comprobado

- Los 633 tests enteros. He pasado `visibles` y `experimentos` (59 bien, 0 mal) y los 14 de copias.
- Las huellas y la repetición de los bloques del 18, porque habría que simular. Me fío de las notas del autor.
- La app en el navegador. El autor tampoco la ha probado.
- El artículo de Kirsch: he cotejado la ficha con `bibliografia-pendientes.md`, no con el original.

---

# Segunda pasada

2026-12-27. Commit revisado: `9f6cbd4`. `origin/main` sigue en `8e9a83e`, ya contenido.

**Veredicto: se puede fusionar.** Las tres correcciones están bien puestas en todos los sitios. Queda una frase que conviene aclarar (punto 3) y no impide fusionar.

## 1. Las tres correcciones

- **18.7:** bien en la ficha (tabla, viñeta y hallazgo), `HALLAZGOS.md` (299 y 371), el script, `estatico.txt` y las notas. Ya no queda «barajadas» referido a estas tablas ni «difícil para salir». La columna nueva (157, 61, 992 y 809 por millón) coincide con mi cálculo. `estatico.txt` sale idéntico al volver a pasar el script.
- **Ampliación con la tabla 2:** bien en la ficha, `HALLAZGOS.md`, el traspaso y las notas.
- **Kirsch:** la ficha ya no le atribuye nada que la nota no respalde.
- También está corregido el «alrededor de un 10 %».

## 2. Lo que rechaza: tiene razón, y mi texto era incorrecto

Yo proponía escribir que la ampliación «puede desmentir» que mande pasar del techo. No puede. Con 0 salidas en la nota, su tasa puede ser tan baja como se quiera, y 70 veces casi nada sigue siendo casi nada. Pocas salidas, o ninguna, encajan con las dos explicaciones.

**Umbrales recalculados.** Salen de exigir que (13,5·T / (13,5·T + 1 400))ᵏ baje del 5 %, siendo T los años de linaje de la tabla 2 y contando 100 años por cada linaje que no sale:

| Salen de 24 | Año medio de salida por debajo del cual va en contra de «manda solo el código» |
|---|---|
| 18 o menos | imposible |
| 19 | 5,6 |
| 20 | 12,1 |
| 24 | 32,5 |

- Coinciden con la ficha («19 o más y pronto», «20 antes del año 12», «los 24 antes del 32»). De 10 a 18 no distingue nunca, tarden lo que tarden.
- Los factores también son correctos: 13,5 = 3 240 / 240 y 70 = 2,62 / 0,0376. Para las tablas 1 y 5, 1,5 y 10,8.
- **Fijados antes de correr: sí.** El commit es del 27 a las 03:24:55. A las 03:25 la ampliación seguía esperando en la cola, sin resultados ni carpeta de código copiada. Van marcados como añadidos ese día y no cambian los criterios ni las predicciones del 26.
- El guion aplica la misma fórmula. Tiene además un veredicto que la ficha no nombra, «no encaja con ninguna de las dos», para cuando también falla con 70. Pide que salgan casi todos en los primeros años. Es coherente; bastaría con citarlo.

## 3. El recuento de copias: bien calculado, y conviene una aclaración

Recontado desde `d10`, `largo`, `tabla-1` y `tabla-5` (pegado, `mejor`), como copias menos organismos:

| Tabla | Muestras con alguna copia de más | Media | Mediana |
|---|---|---|---|
| Nota (20 linajes) | 74 % | 48 | 12 |
| 1 | 99,8 % | 285 | 243 |
| 5 | 99 % | 186 | 161 |

- Las cifras de la ficha coinciden y está marcado como posterior a los datos. Los 20 linajes de la nota tuvieron copias de más en algún momento.
- **La frase es cierta, pero prueba poco.** Que no baste con el código se sigue de la regla: una copia con poco más que el código no pasa de 7,5. **No va en contra de «manda el código»**, que también supone que la copia mejora después. Al ir justo delante de las dos explicaciones, puede leerse así.
- «Unas 50 de media» esconde un reparto muy desigual: la mitad de las veces son 12 o menos. Y las copias de muestras seguidas son en buena parte las mismas heredadas, no intentos distintos.

Añadido propuesto al final de esa viñeta de la ficha:

> Es lo que se espera de la regla, y no decide entre las dos explicaciones de abajo: en las dos la copia tiene que mejorar después. La media engaña un poco: la mitad de las veces son 12 o menos.

En las notas, la misma frase está bajo «Calculado sin simular», y es un recuento de simulaciones ya hechas.

## 4. Test, herramienta y ayuda

- **Test:** correcto. En una copia temporal, deshacer solo `cifraDeGen` o solo `nivelesDe` hace fallar ahora 5 tests en cada caso; antes, ninguno. También fallan las otras tres variantes. Con el código entero pasan los 14.
- **`completar-parametros.mjs`:** correcto. Probado en una copia:
  - Con valores distintos avisa, no toca esa ficha (idéntica byte a byte) y termina con error.
  - Con las dos partes iguales quita las marcas, y con un parámetro que falta lo añade. Las dos fichas quedan como las originales.
  - Tampoco escribe si hay una línea que no entiende o un parámetro que sobra.
- **`js/`:** comprobado, solo cambia el texto de la ayuda de `copiasGen` en `parametros.js`. `cromosoma.js` es idéntico al de la primera pasada, así que vale todo lo dicho del motor.
- **Ayuda y `ESPECIFICACION.md`:** correctas; coinciden con `CON_TOPE`, incluidos los tipos de ataque 2 a 4.

**No comprobado:** los 633 tests enteros (he pasado los 14 de copias) y la app en el navegador.
