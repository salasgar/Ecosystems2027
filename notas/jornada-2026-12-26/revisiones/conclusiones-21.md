# Revisión de las conclusiones y de la fusión del experimento 21

**Fecha:** 27-12-2026. **Revisado:** rama `experimento-21`, commit `f3c3368` (contiene `origin/main` = `716b338`).

**Veredicto: se puede fusionar tras corregir 6 cosas, todas de texto.** Las cifras salen de los datos, los criterios no se han movido y el
código está bien. Pero una frase de cabecera es falsa con sus propios datos, y tres hallazgos dicen más de lo que miden.

Rutas: «ficha» es `experimentos/21-fosiles-de-transicion/EXPERIMENTO.md`; «notas», `notas/jornada-2026-12-26/21-fosiles.md`.

## Hay que corregir

### 1. «La presión nueva solo hunde a la especie si llega de golpe»: falso
Está en la ficha, línea 9. Lo repiten, más suave, las notas (conclusión 1), `descripcion.html:12` («sin apenas hundirse») e `IDEAS.md:48` («cambia sin hundirse»).

En `limite` el tóxico también llega poco a poco, y se hunden (bajan del 75 %, el umbral de crisis de la ficha) o se extinguen **9 de 24** mundos medianos y **19 de 24** chicos.
En los medianos salvados el mínimo medio es el 77 %, y hay dos que bajan al 34 % y al 40 %. En `chico` la subida lenta extingue más (15 de 24) que el golpe (3 de 12).
Lo que no hunde a nadie es la subida lenta **hasta 1,5** (`lenta`: mínimo medio, 99,7 %).

El «83 %» de `limite` (ficha, línea 254; `descripcion.html:33-34`) es el mínimo de la curva media de los 22 salvados: suaviza hundimientos en fechas distintas y no incluye a los extinguidos.

> **Texto propuesto (ficha, línea 9):** «si la presión sube despacio y basta con mejorar lo que ya se tiene, la especie cambia sin hundirse; si llega de golpe, o si acaba exigiendo
> una capacidad nueva, puede hundirse y hasta extinguirse. Pero en los tramos de cambio rápido solo hay bastante menos población cuando llega de golpe.»
>
> **En la descripción, las notas e IDEAS:** «si sube poco a poco y no exige nada nuevo, cambia sin hundirse; si exige una capacidad nueva, se extinguen 2 de 24 mundos medianos y 15 de 24 pequeños».

### 2. El ×1,77 es el valor más alto de los que dan las ventanas de 90 días
La rejilla de ventanas empieza justo el día en que aparece el tóxico (`analizar-fosiles.mjs`, `t0`). He rehecho la cuenta desde los crudos, con un programa propio, moviendo la rejilla de 10 en 10 días:

| Desplazamiento (días) | 0 | 10 | 20 | 30 | 40 | 50 | 60 | 70 | 80 |
|---|---|---|---|---|---|---|---|---|---|
| Factor de la población en `golpe` | **1,77** | 1,41 | 1,21 | 1,26 | 1,35 | 1,35 | 1,44 | 1,54 | 1,77 |

- Con otra anchura y la rejilla desde el tóxico: 1,30 (30 días), 1,74 (60), 1,69 (180) y 1,31 (360).
- Siempre es mayor que 1 en más de dos errores típicos, salvo con 30 días. En una de las nueve posiciones (20 días) queda por debajo de 1,25, o sea, «despreciable». *(Corregido en la segunda pasada: aquí decía «dos», y era un error mío.)*
- El intervalo del 95 % del propio 1,77 va de 1,14 a 2,75: con 10 semillas no se distingue de «importante» ni, casi, de «despreciable».
- En `limite` no pasa: entre 1,036 y 1,041 en todas las posiciones.

El veredicto fijado, «secundaria», **se mantiene**, porque la rejilla estaba escrita antes. Lo que falta es decir cuánto depende de ella. La ficha (línea 224) solo avisa de la anchura.

> **Añadir en las líneas 224 y 285 de la ficha, y resumido en 21.1:** «El valor depende también de dónde empiezan las ventanas: moviéndolas de 10 en 10 días sale entre ×1,21 y ×1,77
> (posterior, del revisor). El efecto existe; su tamaño está mal determinado.»

### 3. 21.1: ni de golpe hay «menos fósiles», y «dura poco» no va contra la hipótesis
Ficha, líneas 9, 207 y 266; `HALLAZGOS.md:387`. Dos problemas:

- **El título dice «deja menos fósiles por falta de población».** Lo medido es que hay menos *organismos*. Con la mortalidad (×0,58), los muertos por año son los mismos: ×1,02, con intervalo del 95 % de 0,90 a 1,16.
  Moviendo la rejilla sale entre 0,90 y 1,13. No son dos causas separables: la población baja *porque* mueren más. El autor lo cuenta en 21.2, pero el título de 21.1 dice lo contrario.
- **La duración es años por unidad de cambio, o sea, la velocidad al revés.** La segunda parte de la hipótesis dice justamente que se cambia más deprisa porque quedan pocos. Que la escasez sea «duración, no población»
  no la contradice: puede ser su efecto indirecto, y este diseño no lo separa. La ficha no lo dice en ningún sitio.

Qué parte es definición y qué parte es resultado: ×3 sale también sin tóxico, por elegir los tramos rápidos. Lo que añade el tóxico es ×64 / ×3 ≈ 21 en `golpe` y ×5,2 / ×3 ≈ 1,8 en `limite`. En `golpe` el ×64 está
además inflado, porque después del hundimiento la fotosíntesis ya está cerca de 14 y los tramos quietos casi no cambian. La ficha lo avisa para las crisis (línea 283), pero no para este factor.

> **Título propuesto de 21.1:** «En los tramos de cambio rápido solo hay bastante menos población si la presión llega de golpe (×1,77; entre ×1,21 y ×1,77 según dónde empiecen las ventanas), y ni así mueren menos al año.»
>
> **Y al final:** «Que el cambio dure poco es lo mismo que decir que va deprisa, y eso también lo predice la hipótesis; aquí no se sabe si va deprisa por quedar pocos o por la presión.»

### 4. 21.5: «22 de 22 salvados» sale por construcción
Ficha, líneas 210 y 274; `HALLAZGOS.md:396`; notas, conclusión 5. El tóxico de `limite` llega a su coste entero el año 35 y la medida mira del 35 al 40. Quien sigue vivo esos cinco años **tiene** que tener una forma que cubre gastos, y con ese
coste hace falta resistencia ≥ 3 (lo dice la propia ficha, línea 44). Por eso sale en el 100 % de los salvados de todas las series: 22 de 22, 9 de 9, 6 de 6 y 5 de 5. El control tampoco podía dar que sí, salvo por deriva hasta resistencia 3.

La medida estaba definida antes y el programa la aplica bien. El resultado de verdad es **cuántos mundos se salvan**, que es el mismo dato que 21.4.

> **Texto propuesto:** «Con una presión que crece hasta exigir una capacidad nueva, 22 de 24 mundos medianos la consiguen y siguen vivos cinco años después; los otros 2 se extinguen. (Que los salvados tengan la forma nueva
> es obligado: sin ella no se vive.)»

### 5. 21.4: es el tamaño del tablero, y el grande no añade nada
Ficha, líneas 10, 211 y 273; `HALLAZGOS.md:394`; `descripcion.html`.

- El p = 0,0002 (recalculado: 0,00018) es de la prueba fijada antes, `chico` frente a `mediano`, y vale.
- `grande` son 6 semillas: 6 de 6 frente a 22 de 24 da p = 1. Aunque se salvara igual que `mediano`, 6 de 6 saldría el 59 % de las veces. Las semillas 1 a 6 de `mediano` también se salvan todas. Los mismos números de semilla en tableros distintos no son parejas.
- «La población grande» se lee como respuesta a la hipótesis, que habla de poblaciones *hundidas*. La ficha lo advierte (líneas 144 y 287), pero 21.4, HALLAZGOS y la descripción no.

> **Texto propuesto:** «la consigue mejor el tablero grande (lleno): 9 de 24 con 512 casillas y 22 de 24 con 2 048 (p = 0,0002). Con 8 192, 6 de 6, que no contradice la tendencia pero no la prueba. No dice nada de una población hundida.»

### 6. 21.2 solo vale para `golpe`
Ficha, línea 269; `HALLAZGOS.md:390`; notas, conclusión 2. El ×0,84 es de `golpe` (intervalo del 95 %: de 0,63 a 1,13). En `limite` es ×0,61 (de 0,53 a 0,69): ahí sí hay menos muertos, aunque no llega al «menos de la mitad» fijado y son 7 crisis, así que
queda sin concluir. La tabla de la línea 209 lo dice; el hallazgo, no.

> **Añadir:** «si llega de golpe» en el título, y «hasta exigir resistencia, ×0,61 con 7 crisis: no concluyente».

## Menor

- **Semillas salvadas.** Quitar las extinguidas sesga a la baja el hundimiento, porque son las crisis más fuertes. La ficha dice que no entran (línea 284), pero no hacia dónde empuja. Para la pregunta es correcto: sin supervivientes no hay transición.
- **Ficha, línea 251:** «el 8 % de media en `mediano` y el 13 % en `chico`» es la media de las que se salvan. Decirlo.
- **Ficha, línea 234:** en la línea de `golpe` se predijo «despreciable» y salió ×1,28, que con sus umbrales es «secundario». Decir que esa parte también falla.
- **21.3** está bien acotado: solo `golpe`, `limite` «no concluyente» con 7 de 8, lo posterior marcado y la causa sin atribuir. Con cambio por muerte selectiva, «por generación» significa poco; ya lo insinúa la línea 282.
- Al fusionar, actualizar `traspaso-experimento-21.md:3` («Falta la revisión»).
- No hay informe de la revisión del diseño en `revisiones/`. Lo que la ficha cuenta de ella solo se puede comprobar por el historial de git.

## Comprobado y bien

**Conclusiones**
- **Criterios:** entre `4cc471a` y `f3c3368` la ficha solo pierde el párrafo de «Estado» y una línea de «Cómo repetirlo». Preguntas, medidas, umbrales y predicciones, intactos. `analizar-fosiles.mjs`, `fosiles.mjs` y `medidas-fosiles.mjs` no han cambiado. La
  tanda se lanzó desde `4cc471a` (`registro.txt`).
- **Se rehace igual:** con los crudos y sus programas salen idénticos, byte a byte, `resumen.txt`, `corridas.csv`, `ventanas.csv`, `posterior.txt` y `curvas.json`.
- **Con programa propio** desde los crudos, en `mediano`: los factores de población, mortalidad y duración de `golpe`, `lenta` y `limite` coinciden.
- **Desde `corridas.csv`:** 180 y 157 simulaciones, los salvados de cada serie, los ×1,68, ×1,07, ×1,04, ×1,28, ×1,02 y ×1,16 de las otras, Fisher, las formas nuevas y los ×0,84 y ×0,61.
- 5 de 5 extinguidas sin nadie que pudiera pagar y 18 de 19 salvadas con alguno; `chico` semilla 1 baja a un organismo. Marcado como posterior en la ficha y en HALLAZGOS.
- README, selector, ESPECIFICACION y `parametros.json` (semilla 1, coste 2,4, año 15, subida de 20) concuerdan con la ficha. Las cifras de HALLAZGOS son las de la ficha.

**Fusión con `main`**
- **Apagado = `main`:** los 15 `parametros.json` de `experimentos/`, con la semilla 9 y 0,12 años, dan el mismo estado que `716b338`, incluidos el generador de azar y la contabilidad (el del 21, con `toxicos = 0`). También un mundo con tóxico desde el principio.
- **Guardar y cargar** da lo mismo que seguir en los 15, y a media subida del tóxico en cuatro casos, con cortes a mitad de día y años no enteros.
- **`ciclo.js`:** la resolución conserva las dos partes: `genesLeidos`, `riesgo`, `conSexo`, `ambienteAlDia` y `elegirPareja` de `main`, y `parteDeToxicos`, `desdeToxicos` y `subenToxicos` del 21. Es la que pedía `ensayo-fusion.md` (línea 282). No se gasta azar nuevo.
- **`validar`** cubre los dos parámetros (un valor no válido vuelve a 0). No hay campos nuevos por organismo, así que `clonarVivos` y `serializar.js` no necesitan nada.
- **Panel:** están las dos reglas que pedía el ensayo (G4). **`npm test`: 687 de 687.**

**No comprobado:** la app en el navegador, las 8 simulaciones repetidas de la tanda, el año entero con la semilla 7 y las referencias bibliográficas (no las he abierto).

**Aviso:** al rehacer el análisis se me escribió por error `re_resumen.txt` en la raíz del worktree. Lo saqué enseguida; `git status` está limpio.

---

# Segunda pasada

**Fecha:** 27-12-2026. **Revisado:** `git diff f3c3368 804ce3c` (commits `1c41edf` y `804ce3c`), con `origin/main` en `716b338`.

**Veredicto: se puede fusionar.** Las seis correcciones están bien en todos los sitios y no queda nada pendiente que lo impida.

## Las correcciones, sitio a sitio
| | Ficha | HALLAZGOS | Descripción | IDEAS | Notas |
|---|---|---|---|---|---|
| 1. Cuándo se hunde | sí (resumen y análisis posterior 3) | no lo repetía | sí | sí | sí |
| 2. El ×1,77 y las ventanas | sí (comprobaciones, posterior 4 y límites) | sí | sí | no da la cifra | sí |
| 3. Organismos, no fósiles; durar poco es ir deprisa | sí | sí | sí | sí | sí |
| 4. Forma nueva obligada en los salvados | sí (tabla y 21.5) | sí | no lo decía | no lo decía | se queda con «22 de 24 la consiguen», correcto |
| 5. Tablero, no población hundida | sí | sí | sí («tablero grande (lleno)») | no lo decía | sí |
| 6. 21.2 solo en `golpe` | sí | sí | no lo decía | no lo decía | sí |

También están las observaciones menores: sesgo de los extinguidos, «de media en las semillas que se salvan», la predicción de la línea y el ×64 inflado. Los rótulos de `golpe.svg` y `limite.svg` dicen ya
que son medias de los que se salvan. README y ESPECIFICACION, en efecto, no repetían esas frases.

## Las dos discrepancias: tiene razón el autor en las dos
- **(a) Una posición, no dos.** Solo la de 20 días (1,207) baja de 1,25; la de 30 días da 1,260. Conté mal, y lo he corregido arriba.
- **(b) «Casi las mismas» es lo correcto si se incluye `limite`.** Es ×1,055 (logaritmo 0,054 ± 0,016): un 5 % menos, pequeño pero a más de tres errores típicos de cero. «Las mismas» vale solo para `golpe` (×1,02 ± 0,06), y así lo escriben.

## La cuenta de ventanas nueva
Bien calculada. `posterior-fosiles.mjs`, ejecutado aparte, da `posterior.txt` y `curvas.json` idénticos byte a byte, y los 26 valores del punto 5 coinciden con los de mi programa, escrito por separado. Está marcada
como posterior en la cabecera del programa, en la ficha y en 21.1. No cambia el veredicto fijado.

## Lo que no debía cambiar
- `js/`, `tests/` e `index.html`: sin ninguna diferencia frente a `f3c3368`.
- De «Preguntas» a «Resultados» (medidas, umbrales, predicciones y qué cambió tras la revisión), la ficha es idéntica a la de `4cc471a`. `analizar-fosiles.mjs`, `fosiles.mjs` y `medidas-fosiles.mjs`, también.
- No he repetido `npm test`: el motor y las pruebas son los mismos que pasé en la primera pasada (687 de 687).

## Opcional
La ficha da dos cifras para ventanas de casi un año: ×1,12 (comprobación fijada, rejilla desde el año 10) y ×1,31 (posterior, rejilla desde el tóxico). Las dos son correctas; bastaría añadir «la rejilla empieza en otro día».

Al fusionar, quitar «Falta su segunda pasada» de `traspaso-experimento-21.md` y de las notas.
