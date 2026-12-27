# Experimento 23: reproducción sexual con recombinación en el cromosoma

**Característica:** 7, reproducción sexual ([FILOSOFIA.md](../../FILOSOFIA.md)). De paso, la A (la
aparición de las especies). Es la [variante f del cromosoma circular](../IDEAS.md#f-reproducción-sexual-con-recombinación),
idea de Juan Luis, sobre el motor del [experimento 8](../08-cromosoma-circular/EXPERIMENTO.md).

**Estado (2026-12-27): tanda principal terminada y analizada, sin revisar por Juan Luis.** Falta una medida añadida
después, [cuántas variantes buenas compiten a la vez](#lo-que-falta-por-medir). El diseño, las medidas y las predicciones se
escribieron antes de la tanda (commit `d054aec`); los resultados empiezan [aquí](#resultados). También antes de la tanda, una revisión independiente encontró cinco defectos y se corrigieron: [qué cambió](#cambios-tras-la-revisión-antes-de-la-tanda).

**La pregunta.** Si una cría puede llevar parte del cromosoma de otro organismo, ¿sirve de algo? ¿Se
queda en la población un gen que hace reproducirse con sexo? ¿Depende de que el ambiente cambie y de lo
que cueste? ¿Pueden cruzarse dos linajes que tienen los mismos genes en sitios distintos?

## En qué cambia el modelo

Todo son opciones apagadas por defecto. Apagadas, los experimentos anteriores dan lo mismo, número a
número. El código está en `js/motor/sexo.js` y `js/motor/ambiente.js`.

**Reproducción sexual (`sexo`: `no`, `siempre` o `gen`).** Cuando un organismo va a criar (ya tiene
energía de sobra y una casilla libre para la cría):

1. **¿Lo intenta con sexo?** Con `siempre`, siempre. Con `gen`, el sexo es una capacidad más del
   cromosoma, con su código de 4 letras y su nivel de 0 a 14, y lo intenta con probabilidad nivel/14. Sus
   letras son las de la capacidad sin efecto en otro orden: las dos son igual de probables por azar.
2. **Pareja:** un organismo vivo al azar de los que haya a `radioPareja` casillas (1) o menos. No hay
   sexos: cualquiera vale. Si no hay nadie, la cría es asexual. Con `parejaSexo` = `dispuesta`, y solo con el
   sexo como gen, la pareja además tiene que querer, con la probabilidad que le dé su nivel; si no
   quiere, la cría es asexual. Con `cualquiera` (por defecto) no se le pregunta.
3. **Coste:** `costeSexo` (0), energía que paga quien se reproduce por cada cría sexual, además de lo que
   cuesta cualquier cría (107 en la base). Si no le llega, no cría en ese ciclo, y se mira antes de
   preguntar a la pareja. La pareja no pone energía.
4. **Recombinación:** dos cortes al azar en el cromosoma circular. La cría lleva de la pareja el arco que
   hay entre los dos (de media, la mitad) y del progenitor el resto. Después, la mutación de siempre. Si los
   dos cromosomas tienen distinta longitud (experimento 19), no se recombina y la cría es asexual.

**Control sin mezcla (`mezclaSexo`: `arco` o `entero`).** Con `entero` todo es igual (intento, pareja, coste),
pero la cría lleva entero el cromosoma de uno de los dos, a cara o cruz. Hay pareja y no hay recombinación.

**Ambiente que cambia (`aniosAmbiente`, 0: nunca).** Cada tantos años cambian `letrasAmbiente` (1) de las
13 letras de nivel de cada capacidad útil: la letra que daba nivel deja de darlo y hay que dar con la
nueva. El código no cambia, así que nadie pierde una capacidad entera. No cambian la capacidad sin
efecto, la del sexo ni la movilidad. Los cambios dependen de la semilla y no gastan azar: con la misma
semilla, los mundos con sexo y sin él pasan por los mismos ambientes.

### El coste que nadie ha escrito

Con `parejaSexo` = `cualquiera`, el gen del sexo sale perdiendo aunque `costeSexo` sea 0, y se ve antes de
simular. Un organismo con el gen entrega medio cromosoma suyo a genes de su pareja: si la pareja no lo
tiene, la mitad de sus crías no lo heredan. A cambio no recibe nada, porque quien no lo tiene cría solo y
nunca lo usa a él de pareja. Si una parte p de los vecinos lo tiene, cada cría sexual lo lleva con
probabilidad (1 + p)/2 en vez de 1: cuando es raro pierde casi la mitad por generación. Es el «coste doble del
sexo» de los libros, por otro camino.

Con `dispuesta` ese coste desaparece: solo se cruzan los que tienen los dos el gen, y todas sus crías lo
llevan.

### Con pareja, la selección va a la mitad de velocidad

La pareja se elige al azar entre los vecinos, sin mirar si a ella le va bien, y pone la mitad de los genes. Quien
se reproduce sí ha tenido que reunir la energía. Así que solo la mitad de los genes de la cría han pasado por la
selección: una variante con ventaja s y frecuencia q sube más o menos ½·s·q·(1 − q) por generación, y no
s·q·(1 − q). Eso les pasa a los mundos con `siempre` y, en la competencia, a los que llevan el gen.

Por eso **`dispuesta` frente a la serie nula no mide solo la recombinación**: mide la recombinación y este freno
juntos. Si el sexo empata o pierde, no se podrá decir que recombinar no sirva. La recombinación se juzga
comparando `arco` con `entero`, que lleva el mismo freno.

### Lo que cuesta `costeSexo` en crías

Un coste en energía solo retrasa la cría lo que se tarde en reunirla. Cuenta aproximada, con la mortalidad y
el coste de la cría de la base, de cuánto baja la eficacia por generación de quien cría siempre con sexo:

| Ganancia neta por ciclo | coste 50 | coste 100 | coste 200 |
|---|---|---|---|
| 0,7 | −1 % | −6 % | −26 % |
| 1,5 | −0,2 % | −2 % | −13 % |

Con 10 y 25 no llega al 0,5 %, así que no se distinguirían de 0: por eso no se prueban.

## Base

`parametros.json`: tablero de 64 × 32, luz uniforme de 8, cromosoma de 75 letras (caben los dos genes
útiles, 34 letras, y sobra siempre una ventana de 17), mutación de 0,002 por letra y mortalidad 10⁻⁴, que
da unas 28 generaciones al año. Dos capacidades útiles, fotosíntesis y reproducción, y la que no hace
nada. Sin ataque, movilidad ni sustancias. Hace falta un nivel de fotosíntesis de 3,5 para vivir.

**Pilotos** (semilla 101, que no se usa en las series; hasta 12 años). Sirvieron para elegir esa base, un
cambio de una letra al año (la población cae y se recupera, sin extinguirse) y la duración de las series. En
ellos ya se vio desaparecer el gen del sexo con `cualquiera` y aguantar con `dispuesta`, y que los cruces
entre cromosomas girados dan muchas crías inviables: las predicciones 1, 2 y 6 no son a ciegas.

## Series

16 semillas (1 a 16). Todas con `bash experimentos/23-sexo-en-el-cromosoma/lanza.sh`, en este orden:

| Serie | Siembra | Años | Qué cambia |
|---|---|---|---|
| `origen-no`, `origen-siempre` | al azar | 40 | sin sexo; siempre con sexo |
| `comp-AMBIENTE-nulo` | competencia | 8 | control: `sexo = no`, así que el gen del sexo no hace nada |
| `comp-AMBIENTE-cualquiera-0` | competencia | 8 | `sexo = gen`, coste 0 |
| `comp-AMBIENTE-dispuesta-COSTE` | competencia | 8 | `sexo = gen`, `parejaSexo = dispuesta`, coste 0, 50, 100 y 200 |
| `comp-AMBIENTE-entero-0` | competencia | 8 | como `dispuesta-0`, sin mezcla |
| `sigue-AMBIENTE-no`, `-siempre` | seguir | 20 o 10 | ambiente que cambia (20 años) y estable (10) |
| `sigue-cambia-entero`, `origen-entero` | seguir, al azar | 20 y 40 | `sexo = siempre`, sin mezcla |
| `contacto-mismos`, `-girado`, `-girado-sin-sexo` | contacto | 8 | dos poblaciones, cada una en medio tablero |
| `cero-cualquiera`, `cero-dispuesta` | al azar | 20 | `sexo = gen` |
| `comp-rapido-*`, `sigue-rapido-*` | | 8 y 10 | una letra cada medio año (si queda tiempo) |

AMBIENTE es `estable` o `cambia` (una letra por capacidad al año).

- **Competencia.** Se toma la población final de `origen-no` con la misma semilla, ya adaptada. En una
  ventana de 17 letras que casi nadie usa se escribe a la mitad de los organismos, al azar, el gen del
  sexo entero, y a la otra mitad el que no hace nada. En lo demás son iguales.
- **Contacto.** La misma población final. En la mitad este se gira el cromosoma 37 letras: tienen los
  mismos genes con los mismos niveles, pero en otros sitios. En `contacto-mismos` no se gira nada.

**Un límite del coste.** Quien no llega a pagarlo no cría en ese ciclo, pero vuelve a probar en el siguiente. Un gen
de nivel intermedio puede sacar entonces «sin sexo» y criar gratis. Con los costes altos, eso favorece a los
niveles bajos del gen.

## Medidas y criterios, fijados antes de la tanda

Muestra cada 20 días. En cada serie, media de las semillas ± error típico; las comparaciones, por parejas
con la misma semilla.

1. **¿Se selecciona el sexo?** *Parte del sexo*: en la ventana de la competencia, organismos con el código
   del sexo entre los que tienen ese código o el de la capacidad sin efecto. Empieza en 0,5, y las
   mutaciones estropean los dos por igual. Se mira a los **4 años** (unas 110 generaciones). *Se selecciona* si
   su media pasa de la de la serie nula en más de 2 errores típicos y está por encima de 0,5 en 12 semillas de 16
   o más; *se pierde*, lo mismo al revés; si no, *no se distingue*. Se dan también los años 1, 2 y 8, porque el
   gen se va estropeando solo, y cuántas semillas de la nula acaban por azar por debajo de 0,1 o por encima de
   0,9. El coste que aguanta es el mayor probado con el que no se pierde. Además: nivel medio del gen y
   fracción de crías sexuales. Desde cero (`cero-*`): nivel del sexo menos nivel de la capacidad sin efecto en
   los años 10 a 20.
2. **¿Depende del ambiente?** La parte del sexo menos la de su nula, con el ambiente que cambia y con el
   estable. **Un solo contraste principal: `dispuesta` con coste 0.** *Depende* si la diferencia pasa de 2
   errores típicos y tiene el mismo signo en 12 de 16. Los demás costes, `cualquiera`, `entero` y el ambiente rápido
   son exploratorios: piden 3 errores típicos y la misma regla del signo. El criterio de FILOSOFIA («se
   mantiene en unos ambientes y en otros no») se cumple si con algún coste se selecciona en uno y se pierde en el otro.
3. **¿Acelera la adaptación?** Medida principal: en `sigue-cambia`, la suma de los niveles medios de fotosíntesis
   y reproducción en los años 5 a 20. *Acelera* si `siempre` supera a `no` en más de 2 errores típicos y con el
   mismo signo en 12 de 16. *Se debe a la recombinación* si además supera a `entero` con la misma regla. Los días
   que tarda en volver a la suma de antes de cada cambio solo son un apoyo: es más fácil volver a un nivel
   bajo. Desde cero: día en que acaba el arranque, año en que la suma llega a 10, 15 y 20, y suma en los años
   30 a 40.
4. **Crías inviables y especies.** De cada cruce de dos progenitores viables, antes de mutar: *inviable*, si
   su fotosíntesis no llega a 3,5; *peor*, si la suma de sus dos niveles es menor que la de los dos progenitores;
   *mejor*, si es mayor que la de los dos. Según la distancia genética entre ellos y según tengan los dos genes en
   los mismos sitios, solo el de reproducción en otro sitio, o el de fotosíntesis en otro sitio (el único que puede
   matar a la cría). Y con las poblaciones finales de `origen-no`, cruces de laboratorio (sin
   simular): dentro de cada población, con la misma población girada de 0 a 74 letras y entre poblaciones de
   semillas distintas. En el contacto, *flujo*: organismos que llevan la marca del lado contrario al de su línea
   de progenitores (10 letras o más de las 17), lleven o no la suya, entre todos. Se guarda también cuántos
   llevan solo una marca, las dos o ninguna. *Hay barrera* si el flujo a los 8 años con los cromosomas girados es
   menos de la mitad que con los genes en los mismos sitios.

**Qué se vería si recombinar no sirviera para nada:** la misma parte del sexo con `dispuesta-0` que con `entero-0`
en los dos ambientes, y los mismos niveles con `siempre` que con `entero`.

**Predicciones de Claude, antes de la tanda:**

1. Con `cualquiera`, el gen se pierde en los dos ambientes: menos del 5 % a los 4 años.
2. Con `dispuesta` y coste 0: en el ambiente que cambia se selecciona; en el estable no se distingue.
3. Con coste 50 pasa lo mismo que con 0. Con 200 se pierde en los dos ambientes. Con 100, aguanta solo en el que
   cambia.
4. Desde cero no aparece: el nivel del sexo no supera al de la capacidad sin efecto.
5. El sexo no adelanta el arranque (los vecinos de los primeros viables son basura). Después, los niveles
   suben antes con sexo, y con el ambiente que cambia la suma es mayor. En el año 40 estable, casi iguales.
6. Con los genes en los mismos sitios, casi ninguna cría inviable y tantas mejores como peores. En sitios
   distintos, alrededor de una cuarta parte inviables y más de la mitad peores. Hay barrera. (Esto último se
   escribió antes de corregir la medida del flujo. Con la corregida, el piloto de una semilla da a los 3 años 0,17
   con los cromosomas girados y 0,19 sin girar: no apunta a una barrera. Se deja la predicción como estaba.)
7. Sin mezcla (`entero`), el sexo pierde o no se distingue de la nula. Con el ambiente que cambia, los niveles
   son más altos con `siempre` que con `entero`. (Añadida con el control, antes de la tanda.)

## Cambios tras la revisión, antes de la tanda

La revisión la hizo otro agente leyendo el código y la ficha, con la tanda aún en la cola. Los cinco puntos eran
correctos y se aceptaron todos.

| Qué estaba mal | Qué se ha hecho |
|---|---|
| El flujo no medía lo mismo con los cromosomas girados que sin girar: girados, un organismo puede llevar las dos marcas | Flujo nuevo, que cuenta la marca del otro lado se lleve o no la propia, y recuento de las cuatro clases. Los cruces en «otros sitios» se separan según cuál de los dos genes se mueva |
| Los costes 10, 25 y 50 casi no cuestan nada | Costes 0, 50, 100 y 200, y la tabla de lo que cuestan en crías. Además, el pago se mira antes de preguntar a la pareja |
| «12 semillas de 16 por encima de la nula» era casi inalcanzable, porque la nula se dispersa por azar | Diferencia de medias con la nula, y signo respecto a 0,5 |
| «Depende si pasa en alguno de los costes» daba falsos positivos | Un solo contraste principal; los demás, exploratorios y con 3 errores típicos |
| «Con `dispuesta`, lo que pase se debe a la recombinación» no era cierto | Explicado arriba, y un control nuevo sin mezcla |

La predicción 3 se cambió porque hablaba de costes que ya no se prueban, y la 7 es nueva. Las demás son las de antes.

## Resultados

La tanda duró 117 minutos con 6 hilos: 32 series de 16 semillas, 512 simulaciones, todas completas. Se extinguieron
10, todas con el ambiente que cambia: 8 con el ritmo rápido y 2 con el normal (la semilla 11, una con sexo y otra
sin mezcla). Informes: [resumen.txt](resultados/resumen.txt) y [laboratorio.txt](resultados/laboratorio.txt).

«±» es siempre un error típico. Las series de competencia, de seguimiento y de contacto de una misma semilla
salen del mismo mundo guardado, y se comparan por parejas. Las que empiezan desde cero (`origen-*`) son
independientes aunque tengan la misma semilla, porque el azar se separa enseguida; el análisis las trata así
desde después de la tanda. Ningún criterio dependía de ellas.

### 1. ¿Se selecciona el sexo, y hasta qué coste?

Parte del gen del sexo a los 4 años menos la de la serie nula (16 semillas), con el veredicto del criterio:

| Pareja | Coste | Ambiente estable | | Ambiente que cambia | |
|---|---|---|---|---|---|
| cualquiera | 0 | −0,44 ± 0,03 | se pierde | −0,32 ± 0,06 | se pierde |
| dispuesta | 0 | −0,05 ± 0,05 | no se distingue | +0,12 ± 0,11 | no se distingue |
| dispuesta | 50 | −0,09 ± 0,07 | no se distingue | +0,05 ± 0,09 | no se distingue |
| dispuesta | 100 | −0,17 ± 0,05 | se pierde | −0,12 ± 0,06 | se pierde |
| dispuesta | 200 | −0,41 ± 0,03 | se pierde | −0,31 ± 0,06 | se pierde |
| dispuesta, sin mezcla | 0 | −0,05 ± 0,04 | no se distingue | +0,17 ± 0,10 | no se distingue |

![Competencia](imagenes/competencia.svg)

*Punto: media de 16 semillas. Raya: intervalo del 95 %.*

- **Con cualquier vecino de pareja, el gen desaparece aunque sea gratis**: a los 4 años no queda casi nadie con él
  en ninguna de las 16 semillas, en los dos ambientes.
- **Con pareja dispuesta, el coste que aguanta es 50**, el mayor probado con el que no se pierde.
- Con el ambiente rápido, un cambio cada medio año, sale lo mismo: gratis no se distingue (−0,09 ± 0,14; 15 semillas, porque una se extinguió
  antes) y con coste 100 se pierde (−0,22 ± 0,08).
- **«No se distingue» no es «da igual».** Con coste 0, el intervalo del 95 % va de −0,16 a +0,06 en el ambiente
  estable y de −0,12 a +0,35 en el que cambia: ahí caben una ventaja y una desventaja apreciables.
- **La serie nula tampoco se queda en 0,5**: a los 4 años está en 0,44 ± 0,03 (estable) y 0,32 ± 0,06 (cambia).
  La marca viaja con el resto del cromosoma y el reparto inicial es el mismo en todas las series de una semilla; por eso se
  resta. Ninguna semilla de la nula estable acaba por debajo de 0,1 ni por encima de 0,9; en la que cambia, 2 por debajo.
- **El gen se estropea solo muy deprisa.** Su nivel medio, también en la nula, pasa de 7 a 5 en un año, a 3,5 en dos y a 2
  en cuatro. Con `dispuesta` y coste 0, las crías sexuales son el 24 % el primer año y el 7 % en los años 3 y 4. La prueba de
  verdad dura uno o dos años, no cuatro.
- **Desde cero no aparece** en 20 años: su nivel medio en los años 10 a 20 es 0,003 (`cualquiera`) y 0,03 ± 0,03 (`dispuesta`), sobre
  14; el de la capacidad sin efecto, 0,014 y 0,007.

### 2. ¿Depende del ambiente?

**No se ha visto.** El contraste principal (`dispuesta-0`, ambiente que cambia menos estable) da +0,17 ± 0,10, con 11
semillas positivas de 16: no llega a los 2 errores típicos ni a las 12 semillas. Ninguno de los exploratorios pasa los 3.
El criterio de FILOSOFIA, que el sexo se mantenga en unos ambientes y en otros no, **no se cumple**: con ningún
coste se selecciona en uno y se pierde en el otro. Es un resultado poco concluyente, no una prueba de que el ambiente no importe.

### 3. ¿Acelera la adaptación?

Suma de los niveles medios de fotosíntesis y reproducción, con el ambiente que cambia, años 5 a 20 (16 semillas):

| | Media | Diferencia | Semillas | Criterio |
|---|---|---|---|---|
| sin sexo | 13,6 ± 0,4 | | | |
| siempre con sexo | 13,4 ± 0,4 | −0,16 ± 0,15 frente a sin sexo | 6 a favor, 10 en contra | **no acelera** |
| con pareja, sin mezcla | 12,1 ± 0,4 | −1,50 ± 0,26 frente a sin sexo | 0 a favor, 16 en contra | |
| | | **+1,34 ± 0,21, mezclar frente a no mezclar** | 16 a favor, 0 en contra | la mezcla ayuda |

![Niveles](imagenes/niveles.svg)

- **Mezclar sirve, y tener pareja estorba casi lo mismo.** Heredar medio cromosoma de un vecino al que nadie ha seleccionado
  baja los niveles 1,5 puntos; recombinar los devuelve casi enteros. Sumadas las dos cosas, el sexo no se nota.
  Es lo que se esperaba de la cuenta de arriba, con la selección a la mitad de velocidad, aunque esa velocidad no se ha medido.
- **En el ambiente estable, el sexo baja los niveles**: −0,74 ± 0,09 en los 10 años siguientes a encenderlo en una población ya
  adaptada (16 semillas de 16). Con el ambiente rápido, −0,33 ± 0,11 (13 de 16 negativas). Estas dos son de apoyo.
- **Los días que tarda en recuperarse de un cambio son los mismos**: 261 con sexo y 261 sin él.
- **Desde cero**, el arranque acaba igual de pronto (mediana, día 94 en los dos casos) y la suma de los años 30 a 40 no se distingue
  (22,3 ± 0,1 con sexo, 21,3 ± 0,7 sin él). Con sexo se llega antes a una suma de 20 (año 14,8 ± 1,3 frente a
  21,1 ± 2,5; diferencia de 2,2 errores típicos), pero no a una de 10 ni de 15: es una de varias comparaciones, no un resultado.
  Frente a la cría sin mezcla, la suma final es 2,1 ± 0,6 mayor.
- **En la competencia no se ve esa ventaja de mezclar**: la parte del sexo con mezcla menos sin mezcla es −0,01 ± 0,04
  (estable) y −0,05 ± 0,05 (cambia). Una explicación posible, sin comprobar, es que el gen se estropea antes de que mezclar
  dé fruto.

### 4. Crías inviables y especies

| Progenitores | Inviables | Peores que los dos | Mejores que los dos |
|---|---|---|---|
| de la misma población (laboratorio) | 0,0 % | 3,7 ± 0,3 % | 3,9 ± 0,3 % |
| de la misma, uno girado de 17 a 58 letras (laboratorio) | 29,2 ± 0,1 % | 65,3 ± 0,4 % | 1,5 ± 0,1 % |
| de poblaciones de semillas distintas (laboratorio) | 23,4 ± 0,5 % | 57,7 ± 0,7 % | 2,0 ± 0,1 % |
| en contacto y sin girar, genes en los mismos sitios | 0,01 % | 3,1 ± 0,2 % | 3,1 ± 0,2 % |
| en contacto y girados, la fotosíntesis en otro sitio | 14,5 ± 2,0 % | 37 ± 3 % | 4,0 ± 0,5 % |

![Cruces con el cromosoma girado](imagenes/giros.svg)

- **Dos poblaciones que han evolucionado por separado ya no se cruzan bien**, aunque sepan hacer lo mismo: los
  genes les han salido en sitios distintos. Entre semillas distintas, casi una cría de cada cuatro es inviable. (Las parejas de semillas no son independientes:
  ese error se queda corto.)
- **Basta girar una letra**: un 15 % de inviables y más de la mitad peores.
- **En el contacto, el flujo se queda en la mitad.** A los 8 años llevan la marca de la otra población el 10,4 ± 2,1 % de los organismos
  con los cromosomas girados y el 21,7 ± 1,3 % sin girar (14 semillas de 16 en el mismo sentido); sin sexo, el 2,6 ± 1,5 %.

![Contacto](imagenes/contacto.svg)

- **El criterio de barrera se cumple por muy poco**: el cociente es 0,48 y el límite era 0,5. Su intervalo del 95 % va de 0,31 a 0,70 (calculado
  después), así que no se puede decir que baje de la mitad. Y depende de cómo se cuente: el sexo también rompe las marcas, y entre los
  organismos que conservan alguna el cociente es 0,69 (también posterior). Lo que se sostiene es que **el flujo baja, sin cortarse**.
  No son dos especies.

### Las predicciones

| | Predicción | Qué ha salido |
|---|---|---|
| 1 | Con `cualquiera`, el gen se pierde en los dos ambientes | Sí |
| 2 | Con `dispuesta` gratis: se selecciona en el que cambia, no se distingue en el estable | La mitad: no se distingue en ninguno |
| 3 | Coste 50, como 0; 200, se pierde; 100, aguanta solo en el que cambia | Falla el 100: se pierde en los dos |
| 4 | Desde cero no aparece | Sí, en 20 años |
| 5 | No adelanta el arranque; luego los niveles suben antes, y más con el ambiente que cambia; al final, iguales | El arranque y el final, sí. Lo del ambiente que cambia, no |
| 6 | Mismos sitios: casi ninguna inviable. Otros sitios: una cuarta parte inviables y más de la mitad peores. Hay barrera | Sí en los mismos sitios y en el laboratorio. En el contacto, 14,5 % y 37 %. La barrera, por muy poco |
| 7 | Sin mezcla, el sexo pierde o no se distingue; los niveles, más altos con mezcla | Sí |

### Visto después: los que se atascan

*Análisis hecho después de ver los datos, para orientar otro experimento.*

Sin sexo, 3 de las 16 semillas (4, 8 y 14) llegan al año 40 con una reproducción de 6 a 8, cuando las demás están en 13,6. Son justo las
tres cuyos genes de fotosíntesis y reproducción comparten letras: 6, 10 y 9 de las 17. Es un callejón como los del
[experimento 18](../18-callejones/EXPERIMENTO.md). Con sexo no queda atascada ninguna de 16 (una lo estaba en el año 20 y salió), y los genes comparten 3 letras como mucho; con pareja y
sin mezcla se atascan 3 de 16. Encaja con lo que Misevic y otros (2006) cuentan de los organismos digitales con sexo, que
tienen menos solape. Pero 0 de 16 frente a 3 de 16 sale también por azar una de cada cuatro o cinco veces: es una pista.

### Lo que falta por medir

Un «no se ve ventaja del sexo» dice poco si las mutaciones buenas llegan de una en una, porque entonces no hay nada que
juntar (Cooper, 2007). Aquí mezclar sí sirve, pero no se ha contado cuántas compiten a la vez. Lo hace
`lanza-variantes.sh`, que repite los primeros años de los mismos mundos guardando más cosas: letras buenas en juego, parejas de
letras buenas que están en organismos distintos y en casi ninguno juntas, días que tarda cada una en imponerse, y si la pareja es peor
que quien cría. Es una medida **añadida después de la tanda** y está en la cola (`exp23-variantes`, 16 semillas).

## Hallazgos (sin revisar por Juan Luis)

- **23.1. Si la pareja puede ser cualquier vecino, el gen del sexo desaparece aunque el sexo sea gratis** (16 semillas de 16, en los dos ambientes).
  Entrega medio cromosoma a quien no hace lo mismo por él. Es un coste ya conocido.
- **23.2. Si los dos tienen que querer, el gen aguanta gratis o con un coste de 50, y se pierde con 100 y con 200**, en los dos ambientes. «Aguanta» es que
  a los 4 años no se distingue del azar: no se ha visto que se seleccione en ningún caso.
- **23.3. No se ha visto que un ambiente que cambia una letra por gen al año favorezca al sexo** (+0,17 ± 0,10; 11 de 16). No es concluyente.
- **23.4. Mezclar genes sirve, pero tener pareja estorba casi lo mismo.** Con el ambiente que cambia, recombinar sube la suma de niveles 1,34 ± 0,21 (16 de 16)
  frente a heredar entero el cromosoma de uno de los dos, y eso último la baja 1,50 ± 0,26 frente a criar solo. En total, el sexo no se nota.
- **23.5. Dos poblaciones que evolucionan por separado dejan de cruzarse bien porque los genes les salen en sitios distintos**: el 23 % de las crías
  entre semillas distintas es inviable, y el 58 %, peor que sus dos progenitores. En contacto, eso deja el intercambio en más o menos la mitad, sin cortarlo.

## Notas y límites

- **Una sola tabla del código, un tamaño de tablero (64 × 32), una mutación (0,002) y dos genes útiles.** Con más genes, mezclar podría valer más.
- **Todas las competencias empiezan a medias.** No separan invadir (empezar siendo raro) de mantenerse (empezar siendo mayoría), que en Misevic y otros (2010) dan
  resultados distintos.
- **El cambio de ambiente es suave**: cada año, una letra de cada gen deja de servir y sirve otra; las demás siguen igual. Según el resumen de Misevic y otros (2010),
  el sexo gana cuando el cambio es rápido y da la vuelta a lo que era bueno.
- **El cambio es igual en todo el tablero.** En el modelo de Szöllősi y otros (2006), el sexo se mantiene con muchas poblaciones y migración débil.
- **La pareja se elige sin mirar cómo le va.** Es una decisión del diseño y explica el freno. Con otra regla, el resultado puede cambiar.
- **Quien no llega a pagar el coste vuelve a probar al ciclo siguiente**, y un gen de nivel intermedio puede criar gratis sin sexo.
- **El contacto mide marcas, no eficacia**, y el sexo rompe las marcas: a los 8 años no lleva ninguna el 43 % (sin girar) o el 56 % (girados); sin sexo, el 3 %.
- `sexo = gen` y `umbralCromosoma` no conviene encenderlos juntos: sus dos secuencias se estorban.

**Lo publicado.** El coste escondido del gen que se entrega a otros es conocido (Redfield y otros, 1997, leído solo el resumen). Que juntar mutaciones buenas acelere la
adaptación lo midió Cooper (2007) en bacterias con el ambiente constante; aquí la mezcla ayuda frente a su control, y el efecto total es nulo.

## Lo que queda para después

- **Que la pareja no sea cualquiera**: que tenga también energía para criar, o elegir entre varias la que más tenga. Es la prueba directa de 23.4, y lleva a la
  elección de pareja y a la atracción sexual, que no entraron aquí.
- Empezar con el gen en el 5 % y en el 95 %; mutación más alta; cambios que den la vuelta a lo que era bueno; cambios por zonas a destiempo.
- Un gen del sexo que no se estropee, para que la competencia dure de verdad cuatro años.
- Atascos con sexo y sin él, partiendo de genes solapados (con el experimento 18).
- Rechazar a la pareja que sea genéticamente muy distinta: con genes en otros sitios, ¿se cierra la barrera?
- Dos sexos que inviertan distinto, y parásitos (con el experimento 24).

## Órdenes

```
bash experimentos/23-sexo-en-el-cromosoma/lanza.sh 6            # la tanda (117 min con 6 hilos)
node herramientas/analizar-sexo.mjs                             # resumen.txt, resumen.json y series.csv.gz
node herramientas/cruces-laboratorio.mjs                        # laboratorio.txt y laboratorio.json
node herramientas/graficas-sexo.mjs                             # imagenes/
bash experimentos/23-sexo-en-el-cromosoma/lanza-variantes.sh 6  # la medida añadida (unos 16 min, estimado)
node herramientas/analizar-variantes.mjs                        # variantes.txt y variantes.json
```

Los datos en bruto quedan en `/tmp/eco-cola/`, que se borra al reiniciar; repetir la tanda da lo mismo, número a número. Se ha comprobado después de juntar `main`
con 12 configuraciones de la tanda (una semilla, 1 o 2 años): iguales campo a campo.

## Decisiones tomadas

| Decisión | Quién | Por qué |
|---|---|---|
| Recombinar cromosomas en el experimento 8 | Juan Luis, 2026-12-25 | Es la idea |
| Sexo `no`, `siempre` o `gen`; pareja al azar entre los vecinos, sin sexos y sin poner energía; dos cortes; coste explícito; las cuatro preguntas | Claude (la sesión que coordina), 2026-12-26, sin revisar por Juan Luis | El mecanismo más sencillo |
| `parejaSexo` = `dispuesta`, además de `cualquiera` | Claude, 2026-12-26, sin revisar por Juan Luis | Con `cualquiera` el gen paga un coste escondido que tapa todo lo demás |
| Si no llega la energía para el coste, no se cría en ese ciclo (en vez de criar sin sexo) | Claude, 2026-12-26, sin revisar por Juan Luis | Que el gen no se libre del coste justo cuando es alto |
| Longitudes distintas: no se recombina | Claude, 2026-12-26, sin revisar por Juan Luis | La regla más simple |
| El ambiente cambia letras de las secuencias, en vez de la luz o un tóxico | Claude, 2026-12-26, sin revisar por Juan Luis | Obliga a buscar algo nuevo en los dos genes a la vez, sin matar a todos |
| Competencia entre mitades de una población ya adaptada | Claude, 2026-12-26, sin revisar por Juan Luis | Desde cero, el gen casi no aparece: no se podría saber si se selecciona |
| `mezclaSexo` = `entero`, como control | Claude, 2026-12-26, tras la revisión, sin revisar por Juan Luis | Separa la recombinación del freno a la selección |
| Costes 0, 50, 100 y 200; un solo contraste principal; criterio frente a la nula por diferencia de medias | Claude, 2026-12-26, tras la revisión, sin revisar por Juan Luis | Ver la tabla de cambios |
| Contar las variantes que compiten a la vez y comparar las series `origen` como independientes | Claude, 2026-12-27, después de la tanda, sin revisar por Juan Luis | La bibliografía y la auditoría del motor |
