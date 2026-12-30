# Revisión del experimento 23: conclusiones y parche del motor

Fecha: 2026-12-27. Revisado: rama `experimento-23`, commit `b592ef0` (con `origin/main` = `714739a`). Solo lectura.

**Veredicto: se puede fusionar tras corregir 5 cosas: 4 de texto y 1 de un test.** El motor está bien y no hay que repetir ninguna simulación.

«Ficha» es `experimentos/23-sexo-en-el-cromosoma/EXPERIMENTO.md`. Las cuentas son mías, desde los 512 JSON de `/tmp/eco-cola/exp23-crudos` y desde
`resultados/laboratorio.json`.

## Lo que hay que corregir, por gravedad

### 1. El flujo del contacto tiene un suelo falso, y solo en las series giradas (ficha 286-294 y 336; HALLAZGOS 23.5)

La marca se da por presente con 10 letras de 17 en su sitio. Con el cromosoma girado, en 6 semillas (1, 7, 11, 12, 15 y 16) hay organismos que
«llevan la marca del otro lado» **el día 0, antes de cualquier cruce**: hasta el 9,8 % en la 16. Son letras que ya estaban ahí. En
`contacto-mismos`, el día 0 da 0 en las 16. En `contacto-girado-sin-sexo`, donde no puede haber intercambio, la semilla 16 llega al 21 % a los 8 años.
El «sin sexo, el 2,6 ± 1,5 %» de la ficha es ese suelo, y no se dice.

| Cociente girado / mismos sitios | Año 1 | Año 2 | Año 4 | Año 8 |
|---|---|---|---|---|
| Como está en la ficha | 0,52 | 0,48 | 0,44 | 0,48 [0,31 a 0,70] |
| Restando la serie sin sexo | 0,42 | 0,41 | 0,33 | 0,36 [0,25 a 0,48] |
| Solo las 10 semillas limpias | 0,40 | 0,35 | 0,30 | 0,33 [0,21 a 0,47] |

(Entre corchetes, intervalo del 95 % sorteando semillas.) El criterio se cumple igual, pero «por muy poco» y «no se puede decir que baje de la mitad» se
deben en buena parte al medidor. Contando solo a los que conservan alguna marca, las semillas limpias dan 0,66 [0,45 a 0,91]: esa duda sigue en pie.

**Texto propuesto (ficha 291-294):** «El criterio de barrera se cumple: 0,48, con el límite en 0,5. *Visto después:* la medida tiene un suelo falso en
las series giradas, porque en 6 semillas hay letras que se parecen a la marca desde el día 0. Restando la serie sin sexo sale 0,36 (0,25 a 0,48), y en las 10
semillas sin ese defecto, 0,33 (0,21 a 0,47). Entre los que conservan alguna marca, 0,66 a 0,69, con el 1 casi dentro del intervalo. El flujo baja
bastante, sin cortarse: no son dos especies.» Lo mismo, en corto, en 23.5, IDEAS (la idea de rechazar a la pareja), `descripcion.html` y las notas («más o menos la mitad» → «a la mitad o menos»).

### 2. «Dejan de cruzarse»: esas poblaciones nunca se cruzaron (ficha 282-283 y 335; HALLAZGOS 23.5; `descripcion.html`)

Las poblaciones de semillas distintas empiezan con organismos al azar distintos. No se han separado de una común: sus genes nacieron ya en sitios
distintos. Así que «ya no se cruzan bien» y «dejan de cruzarse» dicen algo que no se ha probado, que dos poblaciones hermanas se separen. Importa
porque la ficha lo une a la aparición de especies (característica A).

La causa que se da sí se sostiene. Por parejas de semillas (cuenta mía, posterior):

| Gen de la fotosíntesis | Parejas | Inviables | Peores que los dos |
|---|---|---|---|
| En el mismo sitio | 6 | 0,0 % | 38,5 % |
| A 1-16 letras | 96 | 17,4 % | 53,6 % |
| A 17 o más | 138 | 28,7 % | 61,4 % |

**Texto propuesto (23.5):** «Dos poblaciones de origen distinto se cruzan mal, porque a cada una los genes le salieron en otro sitio. [cifras] No se ha
probado si dos poblaciones que vienen de una misma llegan a eso.»

### 3. El coste 100 con el ambiente que cambia pasa el criterio por 0,0005, y el 50 no «aguanta» tan claro (ficha 212, 222, 302 y 330; HALLAZGOS 23.2; IDEAS)

- **Coste 100:** −0,12385 ± 0,06191, es decir, −2,0005 errores típicos con el límite en 2. Su intervalo del 95 % (−0,256 a +0,008) toca el cero, y contra
  la nula son 11 semillas de 16. La condición «por debajo de 0,5 en 12 de 16» ayuda poco aquí, porque la propia nula lo está en 11. `descripcion.html` lo avisa; la ficha,
  HALLAZGOS y las notas, no.
- **Lo que lo apoya** son los años 1 y 2, que la ficha prometía dar (línea 131) y que solo están en `resumen.txt`, sin restar la nula: −0,09 ± 0,03 y −0,17 ± 0,04.
- **Coste 50, ambiente que cambia, año 2:** −0,086 ± 0,030 (−2,9 errores típicos; 14 de 16 por debajo de 0,5). Con el mismo criterio a los 2 años, **se perdería**.
  A los 4 da +0,05 ± 0,09. La ficha dice (232) que «la prueba de verdad dura uno o dos años», así que no puede callarlo.

**Texto propuesto (23.2):** «…el gen no se distingue del azar gratis ni con coste 50, y se pierde con 200. Con 100 se pierde en el ambiente estable; en el que
cambia cumple el criterio justo en el límite (−0,12 ± 0,06), aunque a los 2 años la pérdida es clara (−0,17 ± 0,04). A los 2 años también iba perdiendo con
coste 50 en el que cambia (−0,09 ± 0,03).» Cambiar «aguanta» por «no se distingue», y añadir a la ficha una tabla con los años 1, 2 y 8 menos la nula.

### 4. «El sexo ni acelera ni frena la adaptación» dice de más (HALLAZGOS 23.4; ficha 257 y 334; `descripcion.html`; IDEAS)

- −0,16 ± 0,15 (intervalo −0,48 a +0,17) permite decir «no acelera», que es el criterio. «Ni frena» no: no había una cifra fijada antes para decir «igual» (lección 1).
- En los otros dos ambientes **sí baja los niveles**: −0,74 ± 0,09 en el estable (16 de 16) y −0,33 ± 0,11 en el rápido (13 de 16). Está en la ficha (259) y falta en
  HALLAZGOS, IDEAS, la descripción y las notas.
- La causa («porque se hereda la mitad de un vecino al azar») va como hecho en `descripcion.html` y como razonamiento sin medir en la ficha (258). Debe ser lo segundo en todas partes.
- Ficha 256: «heredar medio cromosoma» no es lo que hace ese control. Con `entero` se hereda **entero**, de uno o del otro, a cara o cruz.

**Texto propuesto (23.4, final):** «En total, con ese ambiente no se ha visto que el sexo acelere la adaptación (−0,16 ± 0,15); en el estable y en el rápido, los
niveles bajan (−0,74 ± 0,09 y −0,33 ± 0,11). Todo esto es con una pareja tomada al azar entre los vecinos.»

### 5. El test de G3 solo vigila la mitad del arreglo (`tests/cromosoma-sexo.test.js`, «ambiente: si la capacidad de almacenar…»)

Quitando `derivar(mundo, i)` de `js/motor/ambiente.js:90`, los tests del archivo **siguen en verde**: el mundo del test no cobra por la capacidad y el gasto fijo no
cambia. Arreglo probado, que falla si se quita: añadir `costeCapacidad: 1e-4` a los parámetros de `mudo({...})` en ese test.

## Menores

- **Tope del sexo sin test:** quitando `'sexo'` de `CON_TOPE` (`js/motor/cromosoma.js`) no falla nada. Probado y sirve: dos genes enteros en 60 letras con `copiasGen: 'suma'` y
  comprobar `probSexo[0] === 1`.
- **`costeSexo` cobra algo más que el sexo:** la energía se mira antes de preguntar a la pareja (`js/motor/sexo.js`, `elegirPareja`). Quien lleva el gen y va justo espera aunque el
  vecino fuera a decir que no. Está en las reglas, pero conviene decirlo junto al umbral de 50-100: es el de esta regla.
- **+1,34, −1,50 y −0,16 no son tres pruebas:** la tercera es la suma de las otras dos.
- **`sexo = gen` con `umbralCromosoma`:** solo lo avisa la documentación. Podría ir en `avisos()` de `parametros.js`.
- **`genesLeidos[].secuencia`** (`prepararCromosomas`) se queda con la secuencia vieja al cambiar el ambiente. Hoy no la lee nadie en `js/` ni en `herramientas/`.
- **`origen-no` no está del todo asentado:** la suma sube de 20,9 a 21,5 entre los años 25-30 y 35-40. No afecta a ningún criterio. `sigue-cambia` sí lo está desde el año 5.

## Las preguntas del encargo

- **Criterios:** no se han movido. Entre `d054aec` y `b592ef0`, el apartado de criterios y predicciones de la ficha no cambia, y los criterios de `analizar-sexo.mjs` tampoco.
- **¿El gen con `cualquiera` se pierde por deriva?** No. El testigo es la serie nula, que sale del mismo mundo y del mismo reparto: a los 4 años sigue en 0,44 y 0,32, y con el sexo
  encendido hay 0 en las 16 semillas. Al año ya queda el 1,4 % frente al 48 %.
- **¿Hay un coste escondido por no encontrar pareja?** No. Sin vecino, la cría es asexual y no se pierde. Con coste 0, `elegirPareja` nunca impide criar, porque la energía ya está comprobada.
  Nacen los mismos al año (56 832 con sexo, 56 815 sin él, 56 657 sin mezcla), casi el 100 % de las crías de `siempre` son sexuales y solo el 0,5 % de los cruces tiene un progenitor inviable.
  Lo que hay es lo que dice la ficha: la mitad de los genes viene de alguien que no ha tenido que reunir la energía. Es una consecuencia de elegir la pareja al azar, no del sexo en general.
- **¿Lo posterior está marcado?** Sí: atascos, solape, intervalo del cociente, series `origen` como independientes y variantes.
- **¿La cuenta pendiente (`exp23-variantes`) cambia algo?** Ningún hallazgo depende de ella. Puede fusionarse sin ella si la ficha sigue diciendo que falta.
- **Entrega:** ficha, HALLAZGOS, README, IDEAS, descripción, selector, ESPECIFICACION y traspaso están y dan las mismas cifras, salvo lo dicho en 3 y 4.

## Recalculado y coincide

Las 14 diferencias de la competencia con su nula; el contraste principal (+0,1705 ± 0,1009; 11 de 16); −0,158 ± 0,152, +1,343 ± 0,211 y −1,501 ± 0,258 (sin la
semilla 11, que se extinguió: −0,14, +1,27 y −1,41); ambiente estable y rápido; flujos y cociente; atascos (3, 0 y 3 de 16).

## El parche del motor

- **Apagado es igual que `main`.** 18 configuraciones × 2 semillas: 11 fichas y 7 mundos con lo que las fichas usan poco (los cinco genes leídos, con y sin `copiasGen = suma`; longitud variable;
  cuatro ataques y movilidad; sustancias; sin herencia). El estado completo, incluido el azar, es idéntico en las 36. Un mundo guardado con `main` se carga en la rama y sigue igual, también en las 36.
- **G2:** completo; el test falla si se deshace. **G4:** completo; quitando una regla falla `visibles.test.js`.
- **G3:** el código está completo. Con cuatro o cinco de esos genes y el ambiente cambiando cada 36 días, sin sexo, con `siempre` y con `gen` (6 corridas de 120 días), nadie pasa de su capacidad ningún día, los invariantes se cumplen y guardar y cargar da lo mismo. Falta la mitad del test (punto 5).
- **El sexo sigue `copiasGen`:** apagado no cambia nada, porque `nivelLeido` llama a `nivelDe`. Encendido va por el mismo camino que los demás genes, con tope de 14, que es lo coherente para una probabilidad. El test falla si se deshace.
- **`clonarVivos`** no necesita cambios: el clon relee su cromosoma al colocarse, y de ahí sale el sexo. **`validar`** toma los siete parámetros de su definición.
- **`npm test`:** 673 de 673.
- **Las huellas del autor bastan** para lo apagado, junto con estas. Las 12 configuraciones de la tanda iguales campo a campo no las he repetido.

## Sin comprobar

La app en un navegador, las gráficas a la vista, los artículos citados (solo las notas de bibliografía) y la medida `exp23-variantes`.

# Segunda pasada (2026-12-27, commit `ab6d6f2`)

**Veredicto: se puede fusionar.** Las cinco correcciones están hechas. Quedan tres retoques de texto en la ficha, que no piden otra revisión.

## Retoques en la ficha

1. **Línea 391** (Notas y límites): «Es una decisión del diseño **y explica el freno**». Contradice la 284, que dice que es un razonamiento sin medir. → «y puede explicar el freno (sin medir)».
2. **Línea 285:** «**Es** consecuencia de elegir la pareja al azar, no del sexo en general» se afirma justo detrás de decir que no se ha medido (la frase salió de mi primer informe,
   y allí también sobraba). → «**Sería** consecuencia de…».
3. **Tabla por distancia del gen** (ficha, «Visto después», y `laboratorio.txt`): las «6 parejas» en el mismo sitio son **3 parejas de semillas** (3-15, 4-5 y 10-11), cruzadas en los dos sentidos.
   Las 96 y las 138 son 48 y 69. En mi tabla de arriba pasa lo mismo. → «3 parejas de semillas, en los dos sentidos».

Opcional: en la tabla de los años 1, 2, 4 y 8, decir que el año 8 con el ambiente que cambia sale de 11 a 14 semillas, porque en las demás faltan las dos marcas en una de las dos series.

## 1. Las cinco correcciones

Están en la ficha, HALLAZGOS, IDEAS, la descripción y las notas, con las mismas cifras. El traspaso no repite conclusiones. En el flujo, lo fijado antes (0,48) va separado
de lo posterior (0,36 y 0,33), también en HALLAZGOS. Respecto a `d054aec`, de la ficha solo se ha quitado el párrafo de estado: criterios y predicciones siguen idénticos.

## 2. Lo nuevo

- **«No son dos especies», con 0,66-0,69.** Bien calculado (0,69; 0,66 con las semillas limpias, 0,44 a 0,90) y puesto como duda. La frase se sostiene sin ese dato: quitando el suelo, el flujo sigue en un tercio del normal.
  Ese cociente mira solo a los que conservan marca, así que no prueba nada por sí mismo, y el texto no lo usa como prueba. En la ficha, el 0,69 va sin decir que es posterior; `resumen.txt` sí lo dice.
- **Tabla por distancia.** Repetida con el guion: sale igual (0, 17,4 y 28,7 %). Está marcada como posterior y apoya la causa. Solo falta el retoque 3.
- **La causa, como razonamiento sin medir.** Bien en la descripción, IDEAS, las notas y la línea 284. Faltan los retoques 1 y 2.
- **Tabla de los años 1, 2, 4 y 8.** Coincide con mis cuentas. Dice que el criterio mira solo el año 4.
- **Resultados.** He vuelto a pasar `analizar-sexo.mjs` y `cruces-laboratorio.mjs` con los datos en bruto: `resumen.txt`, `resumen.json` y `laboratorio.txt` salen idénticos. En `resumen.json` solo se ha añadido `porAnio`.

## 3. Los tests y el motor

- Sin `derivar` falla el test de G3, y sin `'sexo'` en `CON_TOPE` falla el nuevo del tope. Intacto, 21 de 21 en ese archivo.
- `git diff b592ef0 ab6d6f2 -- js/ index.html package.json` está vacío: el motor es el que ya se revisó.
- Los 674 tests, en mi copia: 672 bien y 2 mal, los dos del experimento 20, porque no copié `automatas.html`. No es un fallo de la rama.

## 4. Lo que se deja sin arreglar

- **`genesLeidos[].secuencia`: sin riesgo.** Puse una trampa que da error si alguien la lee y pasé los tests: no salta. La interfaz usa `genesLeidos` en un solo sitio (`js/trabajador/capacidades.js:111`), que llama a
  `cifraDeGen`, y esta usa el valor del gen o la tabla vigente. `js/motor/genoma.js:24`, que viene de `main`, también lee `mundo.tablaCodigo`. Tampoco la lee ninguna otra rama local. Lo limpio, algún día, es quitar el campo.
- **`sexo = gen` con `umbralCromosoma`: sin riesgo para fusionar.** Los dos vienen apagados y ninguna ficha los junta. Encenderlos a la vez no rompe nada: las dos secuencias se estorban y los resultados serían difíciles de leer.
  Está en la ficha, en ESPECIFICACION y en el traspaso.

# Añadido: cuenta de Cooper (2026-12-27, commits `08e8374` y `3e76cb2`)

**Veredicto: falta corregir tres cosas de texto; después se puede subir.** Las cifras están bien y los criterios 1 y 2 dan lo que dice la ficha. `js/`, `index.html` y `tests/` no cambian respecto a `716b338`.

## Qué corregir

### 1. «Con sexo se imponen menos letras buenas» depende del corte del 95 % (ficha, «Sin criterio previo», y notas, línea 13)

Una letra «se impone» si pasa del 5 % al 95 % de los organismos. He repetido la cuenta con otros cortes (posterior, desde `variantes-datos.json.gz`; letras por año, semilla a semilla):

| Corte | Mezclar menos no mezclar | Con mezcla menos sin sexo |
|---|---|---|
| 95 % (el de la ficha) | +0,02 ± 0,03 (7 a favor, 5 en contra) | **−0,13 ± 0,04** (2 y 12) |
| 90 % | +0,06 ± 0,05 (9 y 5) | −0,06 ± 0,04 (3 y 7) |
| 80 % | +0,06 ± 0,05 (9 y 4) | −0,05 ± 0,04 (5 y 6) |
| 70 % | +0,11 ± 0,05 (11 y 3) | −0,02 ± 0,04 (4 y 5) |
| 50 % | **+0,14 ± 0,04** (11 y 2) | −0,01 ± 0,03 (6 y 6) |

- El «menos que sin él» desaparece al bajar el corte. No sirve como apoyo de un freno a la selección: lo que se ve es que con mezcla las letras no terminan de llegar al 95 %.
- El criterio 2 sigue sin cumplirse con ningún corte, porque pide 12 semillas de 16. Pero con cortes bajos mezclar va por delante, y eso encaja con los niveles más altos de 23.4.
  Por eso «lo que no se ve es que **ninguna** llegue antes a toda la población» dice de más.

**Texto propuesto:** «Con el corte del 95 % se imponen menos letras con sexo que sin él (−0,13 ± 0,04), pero con un corte del 90 % o menos la diferencia ya no se distingue de cero. Y mezclar frente a no mezclar
pasa de +0,02 ± 0,03 con el 95 % a +0,14 ± 0,04 con el 50 %: con mezcla suben más letras, pero no acaban de llegar a todos.» En HALLAZGOS y en las notas, añadir «al 95 % de los organismos» a «no se ha visto que se impongan antes»,
y quitar de las notas «con sexo se imponen menos al año que sin él».

### 2. «Se quita el primer año» solo se aplicó al criterio 1

La regla lo dice en general. En el 2 y en el 3 cuenta toda la simulación, y solo lo avisa la cabecera de `variantes.txt`, añadida con los resultados. El guion comiteado con la regla ya lo hacía así: es un desajuste entre el texto y el
código, no un cambio al ver los datos. El 2 sale igual sin ese año (+0,018 ± 0,039; 7 y 5). El 3 no se puede rehacer, porque solo se guardaron los totales. **Decirlo en la ficha.**

### 3. El criterio 3 comprueba la premisa, no la explicación

Que quien cría tenga más nivel que un vecino al azar es lo que pasa siempre que hay selección: el «sí» estaba casi asegurado. El −0,30 da el tamaño de esa ventaja, y eso es útil. La ficha ya dice que no prueba que lo explique todo, pero «medido a medias» se
lee como media explicación. **Texto propuesto:** «La premisa está medida (la pareja es algo peor que quien cría, como se espera si hay selección); cuánto del freno viene de ahí, no.»

## Lo que se ha preguntado

- **¿La regla va antes?** En git, sí: `08e8374` (08:48:24) va antes que `3e76cb2` (08:49:53), y los límites, las definiciones y las cuentas de los criterios no cambian entre los dos. Pero la tanda acabó a las 08:47:12, había archivos
  desde las 08:33 y entre los dos commits pasan 89 segundos. Git no puede probar que no se miraran antes: eso es la palabra del autor. Sus límites no parecen hechos a medida: el 76 % queda lejos del 50 %, y el 2 le salió que no.
  El piloto que cita es correcto: una semilla, 4 años, el 49 % de las muestras.
- **¿Las cifras salen del archivo?** Sí. El informe repetido desde `variantes-datos.json.gz` es idéntico, y los 128 mundos del archivo coinciden con los JSON en bruto. Con cuentas propias: 75,7 % y 15 de 16; 2,8, 3,6 y 1,4 parejas; +0,016 ± 0,034; −0,133 ± 0,037.
- **¿Mide lo de Cooper?** Bastante, con matices:
  - «Letra buena» es la que coincide con la secuencia vigente, así que sigue los cambios de ambiente. «Compiten» exige que casi nadie tenga las dos, y eso deja fuera las letras que solo están perdiendo copias por mutación.
  - No exige que las dos estén subiendo, que es lo de Cooper. La ficha lo dice en *Límites*. Lo he mirado por otro lado (posterior): sin sexo, en el 74 % de las muestras hay dos o más letras en juego que suben 5 puntos o más en los 200 días siguientes. Apoya el criterio 1.
  - Tres semillas (4, 8 y 14) tienen los genes solapados, y ahí algunas parejas de letras podrían no poder juntarse nunca. Sin ellas sale igual: 73,5 % y 12 de 13.
  - Las parejas no son independientes: dos linajes con dos letras propias cada uno dan cuatro. El número de parejas exagera; el porcentaje de muestras, no.
  - Que mezclar baje las parejas de 3,6 a 1,4 es casi mecánico: recombinar crea a quienes tienen las dos.
- **¿Lo que no tenía criterio está marcado?** Sí, en la ficha. Los días que tardan van como apoyo, como decía la regla.
- **Coherencia:** ficha, HALLAZGOS, IDEAS, descripción y traspaso dan las mismas cifras. No quedan enlaces al apartado viejo ni frases que digan que la medida falta.

No he pasado los tests esta vez: `js/` y `tests/` no cambian.
