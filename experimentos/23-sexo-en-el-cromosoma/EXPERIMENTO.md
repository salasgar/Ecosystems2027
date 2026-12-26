# Experimento 23: reproducción sexual con recombinación en el cromosoma

**Característica:** 7, reproducción sexual ([FILOSOFIA.md](../../FILOSOFIA.md)). De paso, la A (la
aparición de las especies). Es la [variante f del cromosoma circular](../IDEAS.md#f-reproducción-sexual-con-recombinación),
idea de Juan Luis, sobre el motor del [experimento 8](../08-cromosoma-circular/EXPERIMENTO.md).

**Estado (2026-12-26): diseño, medidas y predicciones escritos antes de la tanda principal.** También antes de
la tanda, una revisión independiente encontró cinco defectos y se corrigieron: [qué cambió](#cambios-tras-la-revisión-antes-de-la-tanda).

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
