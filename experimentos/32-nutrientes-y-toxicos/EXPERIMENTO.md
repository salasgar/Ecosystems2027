# Experimento 32: rutas metabólicas con nutrientes y tóxicos en el medio

**Característica:** 5, orden a partir del caos ([FILOSOFIA.md](../../FILOSOFIA.md)), con un pie en la 1, la biodiversidad.

**Estado (2026-12-31): hecho; resultados sin revisar por Juan Luis.** 320 simulaciones. Donde hay vida, cada zona acaba casi siempre con el metabolismo que mejor le va, pero el cálculo previo no acierta en qué tablas se separan ([resultados](#resultados)). El mecanismo está en la app, apagado por defecto. Juan Luis aprobó el diseño.

La idea es de Juan Luis, del 2026-12-26, después de probar el [experimento 17](../17-rutas-metabolicas/EXPERIMENTO.md):

> Las rutas metabólicas sobre todo tienen sentido cuando hay varios nutrientes diferentes en el medio y/o sustancias tóxicas que procesar.

En el 17 solo entra luz, igual en todas partes. Hay una cadena mejor que las demás y casi todas las poblaciones acaban en ella: nada pide un
metabolismo distinto. Aquí el medio da sustancias diferentes según el sitio.

## Preguntas

1. ¿Aparecen metabolismos distintos en cada zona, adaptados a lo que hay en ella? ¿O gana un generalista en todas partes?
2. ¿Se puede predecir desde la química, sin simular, en qué mundos pasa cada cosa?
3. ¿Qué hacen con el tóxico: evitar su zona, gastar energía en destruirlo o comérselo?
4. (Segunda fase) Si lo que uno desecha queda en el suelo, ¿acaba alguien viviendo de los residuos de otro?

## El modelo

Todo lo del 17 sigue igual: 6 sustancias (luz, energía, A, B, C y D), 24 rutas sorteadas y 4 testigos, y el genoma es qué rutas se tienen. Lo nuevo
está apagado por defecto.

- **El medio.** En cada ciclo, además de luz, entran en el organismo las sustancias que haya en su casilla. No se eligen ni cuestan: quien vive en un
  sitio traga lo que hay. Lo que no se absorbe se pierde, como la luz.
- **Cuatro zonas**, como en la tercera parte del [experimento 8](../08-cromosoma-circular/EXPERIMENTO.md):

  | | Oeste | Este |
  |---|---|---|
  | **Norte** | A | B |
  | **Sur** | A y C | B y C |

- **Tóxicos.** C hace daño al acumularse: en cada ciclo cuesta `toxicidad` × la cantidad de C que se lleva dentro. Da igual que venga del medio o de
  las propias rutas. Quien tiene una ruta que gaste C lo elimina según entra y casi no lo nota; quien no la tiene lo acumula hasta morir.
- **Nadie dice qué es comida y qué es veneno.** El tóxico es una sustancia como las demás: con la ruta adecuada, alimenta. Depende de la tabla sorteada.

| Parámetro nuevo | Valor en el 32 | Qué es |
|---|---|---|
| `medio` | `zonas` | `no` (como el 17), `zonas` o `uniforme` (control: en todas las casillas, la mitad de cada sustancia) |
| `aporteNutriente` | 2 por ciclo | A al oeste y B al este |
| `aporteToxico` | 1 por ciclo | C en la mitad sur |
| `toxicidad` | 0,02 | sin ruta que lo gaste, a los 50 ciclos cuesta lo mismo que seguir vivo (1 por ciclo) |
| `probRutaInicial` | 1/8 | al sembrar, probabilidad de tener cada ruta (en el 17, 1/2) |

Cambian además tres valores del 17: luz 2 en vez de 4 (`ganancia = 4`), `costeRuta` 0,2 en vez de 0,1 y mortalidad 0,002 en vez de 0,0000035. El porqué está abajo.

## Lo que dice el cálculo, sin simular

`herramientas/rutas-medio.mjs` recorre, en cada tabla, todos los conjuntos de hasta 5 rutas. El **especialista** de una zona es el conjunto
al que más energía le sobra en ella. El **generalista** es el que puede vivir en todas y tiene más margen medio. La **ventaja** del especialista es qué parte
de su margen perdería por ser generalista, en la zona donde menos pierde.

**1. Que el medio cambie no basta.** Tablas, de las 100 primeras, en las que la ventaja es del 20 % o más en todas las zonas (luz 2, nutriente 2, tóxico 1):

| `costeRuta` | Solo nutrientes | Solo tóxico | Las dos cosas |
|---|---|---|---|
| 0,1 (el del 17) | 4 | 2 | 5 |
| 0,2 | 9 | 9 | 8 |
| 0,3 | 14 | 9 | 18 |

Con rutas baratas compensa llevarlas todas. El tóxico solo, además, muchas veces se arregla con una ruta que sirve en todas partes. Se propone 0,2: con
0,3, de las 100 tablas solo 48 admiten vida en las cuatro zonas (con 0,2, 57).

**2. Hay tablas en las que no existe el generalista:** ningún conjunto de hasta 5 rutas vive en las cuatro zonas. Son las interesantes. En la 60, por ejemplo:

| Zona | Mejor conjunto | Le sobra por ciclo |
|---|---|---|
| A | luz → energía, A → energía | 0,31 |
| B | luz → energía, B → energía | 0,56 |
| A con tóxico | lo de A, y C → energía | 0,71 |
| B con tóxico | lo de B, y C → energía | 0,96 |

Aquí el tóxico es una comida para quien sabe procesarlo: la zona envenenada es la que más da.

**3. Con la siembra del 17 no nacería casi nadie.** Con cada ruta a 1/2 y `costeRuta` 0,2, un organismo al azar lleva 14 rutas, que cuestan 2,8 por ciclo. Con 1/8 lleva 3 o 4 y es
viable, según la zona, entre el 0,3 % y el 0,5 % de las veces (medianas de 100 tablas; `previo/al-azar.txt`). El arranque será fácil: **aquí la pregunta ya no es si se enciende la vida**, que es la del 17.

## Lo que dicen los pilotos

Son del mundo del 17 (tabla 88, una sola semilla), cambiando la mortalidad (`previo/pilotos-mortalidad.txt`). **No cuentan como resultado.**

| Mortalidad | `costeRuta` | Años tras el arranque | Organismos (de 2048) | Rutas (necesita 3) | Testigos, de 4 |
|---|---|---|---|---|---|
| 0,0000035 (la del 17) | 0,1 | 3 | 2048 | 7,62 | 1,29 |
| 0,0001 | 0,1 | 3 | 2047 | 6,04 | 1,66 |
| 0,0004 | 0,1 | 3 | 2029 | 5,66 | 1,41 |
| **0,002** | 0,1 | 1 | 1160 | 4,33 | 0,78 |
| 0,004 | 0,1 | 1 | 557 | 4,91 | 1,07 |
| **0,002** | **0,2** | 1 | 987 | 3,77 | 0,25 |

Con el tablero lleno, que sobre más energía casi no da más crías: todos esperan un hueco. Por eso el 17 arrastra rutas inútiles, y por eso aquí un especialista no
desplazaría a un generalista aunque le fuera mejor. **Hace falta sitio libre.** Con 0,002 queda la mitad del tablero y la selección se nota.

## Qué se va a comparar

**Dos grupos de tablas**, elegidos con una regla entre las 300 primeras. En los dos, al mejor conjunto de cada zona le tiene que sobrar 0,15 o más (lo cumplen 162 tablas).

- **De especialistas:** no hay generalista, o pierde el 20 % o más en todas las zonas, con nutrientes solos y con las dos cosas. Son todas las que hay: **23, 60, 87, 168 y 203**. En las cinco, el
  mejor conjunto del oeste no puede vivir en el este, ni al revés.
- **De contraste:** el generalista vive en las cuatro zonas y en ninguna pierde el 20 %. Hay 22; se toman las cinco primeras: **2, 8, 14, 71 y 81**. Es un contraste modesto: en ninguna de las 300 tablas
  pierde menos del 10 % en todas.

La elección la hace `previo/elige-tablas.py`.

| Mundo | Qué tiene | Para qué |
|---|---|---|
| **`completo`** | las cuatro zonas | el experimento |
| `uniforme` | la mitad de cada sustancia en todas partes | control: lo mismo en total, sin sitios distintos |
| `nutrientes` | A y B, sin C | qué pone cada ingrediente |
| `toxico` | solo C, en el sur | qué pone cada ingrediente |

Son 10 tablas × 4 mundos × 8 semillas = 320 simulaciones de 5 años, en un tablero de 64 × 32. Con el tablero medio vacío, un año tarda alrededor de medio segundo: menos de una hora de procesador en total.

## Medidas y criterios

Se fijaron antes de programar. Las precisiones posteriores están en «Lo que se ha precisado antes de la tanda».

1. **Adaptación local (la que decide).** Al final se toman los organismos de cada zona y se calcula cuánto le sobraría a cada uno en las otras. Una simulación pasa si hay **dos zonas**, con 20 organismos o más cada
   una, en las que los de casa ganan a los de la otra: en las dos, de media, les sobra al menos un 20 % más. No se pide en las cuatro porque dos zonas pueden compartir el mejor conjunto (en la tabla 23, con y
   sin tóxico es el mismo). Una tabla da **sí** con 7 semillas de 8 o más y con 1 o menos en `uniforme`; **no**, con 1 o menos; si no, **a veces**.
2. **¿Acierta el cálculo?** Sí, si dan «sí» 4 de las 5 tablas de especialistas o más y 1 o ninguna de las de contraste.
3. **Ocupación de cada zona:** cuántos viven en ella y qué día se llena. Una zona vacía es un resultado.
4. **Qué se hace con el tóxico:** en la mitad sur, qué parte de la energía viene de C y qué parte de los organismos lo destruye sin sacar nada.
5. **Testigos:** cuántos llevan. Dicen si la selección ha tenido fuerza. Si pasan de 1 de 4, un «no» en la medida 1 no se interpreta.

## Predicciones

1. En las tablas de especialistas, «sí» en 4 o 5. En las de contraste, «sí» en 1 o ninguna; de esto estoy menos seguro, porque allí el generalista también pierde algo.
2. En `uniforme` gana un solo conjunto, y no se distinguen las zonas.
3. Con `toxico` solo habrá menos diferencias que con `nutrientes` solos.
4. En las tablas 23, 60, 168 y 203 vive más gente en el sur que en el norte: el tóxico les da de comer.
5. No todas las zonas se llenarán a la vez: la primera población ocupará la suya, y las otras tendrán que esperar a un mutante que pueda entrar.

**Qué se vería si la idea fuera falsa:** el mismo conjunto de rutas en todas las zonas, o zonas vacías durante los 5 años en las tablas de especialistas.

## Límites conocidos de antemano

- **Las zonas están puestas a mano.** Un «sí» querrá decir que la química y el sitio bastan para que se separen metabolismos, no que los sitios distintos salgan solos.
- **Las tablas de especialistas son raras:** 5 de 300. El resultado no dice qué pasa en una química cualquiera.
- **El medio no se agota.** Ser raro no da ventaja, así que dentro de una zona no se espera que convivan varios metabolismos. Eso lo estudia el experimento 29 (recursos que se agotan), en su rama.
- El cálculo solo mira hasta 5 rutas: podría haber un generalista de 6 o más. Con 0,2 por ruta es poco probable, pero no está descartado.

## Segunda fase: los residuos

Solo si la primera sale bien, y con su propio diseño. Lo que un organismo no gasta pasaría al suelo de su casilla y se extendería a las vecinas, de donde
entraría en otros. Así, lo que desecha uno puede ser comida o veneno para otro, y el medio lo harían ellos, no nosotros. Con luz como única entrada, la
pregunta es si sale una cadena en la que unos viven de los residuos de otros, y si se cierra el ciclo (característica C de «Otras características posibles» de la filosofía).

## Lo que ha decidido Juan Luis (2026-12-26)

1. **Las sustancias entran solas:** se traga lo que hay, y el tóxico no se puede evitar.
2. **El tóxico puede ser comida,** si la tabla da una ruta para ello.
3. **Los residuos, después,** en una segunda fase: con todo a la vez no se sabría qué causa qué.
4. **Más mortalidad y rutas más caras que en el 17.** Sin sitio libre la selección apenas actúa.

Lo demás (cantidades, zonas, tablas, criterios) es de Claude y revisable.

**Para más adelante, idea suya:** que cada sustancia tenga su manera de entrar. Unas entrarían de forma natural, y el organismo que quisiera cerrarles el paso necesitaría un gen
que las bloquee. Con otras sería al revés: haría falta un gen para que entrasen. Está apuntada en [IDEAS.md](../IDEAS.md) y no se programa ahora.

## Cómo está programado

El motor está en `js/motor/rutas.js` y la descripción completa en [ESPECIFICACION.md](../../ESPECIFICACION.md), «Sustancias en el medio». Lo que el diseño no concretaba:

- Lo que entra en un ciclo se usa en el siguiente. Primero actúan las rutas, después se cobra el daño y al final entran las sustancias de la casilla.
- El daño de un ciclo se calcula con la C que se llevaba al empezarlo, y como mucho quita toda la energía que quede.
- Cada sustancia tiene su propio tope, la capacidad del organismo. Lo que no cabe se pierde.
- `parametros.json`, el que abre la app, lleva la tabla 23 y la semilla 101, que no está entre las de la tanda.

## Lo que se ha precisado antes de la tanda

Al escribir la herramienta que mide, con el mecanismo ya programado y sin haber lanzado la tanda:

- **Medida 1, mediana en vez de media.** A un mutante recién nacido que no pueda gastar el tóxico le faltan unas 10 unidades por ciclo, cuando a los demás les sobran unas décimas: unos pocos moverían la media de toda la zona.
- **Medida 1, qué es «un 20 % más».** A los de casa tiene que sobrarles energía, y los de la otra zona tienen que perder al menos el 20 % de ese margen.
- **Medida 1, en `uniforme`.** Allí todas las casillas son iguales y nadie podría ganar a nadie: el control saldría bien por construcción. Por eso sus organismos se evalúan como si viviesen en las zonas de `completo`.
- **Medida 3, día en que se ocupa una zona.** Es el primero en que hay en ella 20 organismos que pueden vivir allí, es decir, a los que les sobra energía. Contando a todos, los 125 al azar de la siembra la ocupaban desde el primer día.
- **Medida 4.** La parte de la energía que viene de C es lo que dejarían de ganar sus rutas si C no entrase. «Lo destruye sin sacar nada» es tener una ruta que gasta C y no salir ganando con que entre.

**Lo que se ha visto antes de fijar esto.** Para comprobar que el programa funcionaba se han mirado las cinco tablas de especialistas en el mundo `completo`, uno o dos años y con las semillas 101 y 102, que
no están en la tanda, y la tabla 23, además, 20 años en la app. No cuentan como resultado, pero conviene saberlo: había zonas con menos de 20 organismos en las cinco. No se ha cambiado ningún umbral.

## Resultados

Tanda del 2026-12-30, 320 simulaciones de 5 años, con los criterios de arriba sin cambiarlos. El informe completo está en `resultados/informe.md`. Seis de ellas,
repetidas con el motor de `main` del 31, salen idénticas.

### Lo que dicen los criterios

Semillas, de 8, en las que hay dos zonas donde los de casa ganan a los de la otra:

| Tabla | Grupo | `completo` | `uniforme` | `nutrientes` | `toxico` | Veredicto | Simulaciones con las cuatro zonas ocupadas |
|---|---|---|---|---|---|---|---|
| 23 | especialistas | 8 | 0 | 0 | 0 | **sí** | 0 |
| 60 | especialistas | 2 | 0 | 0 | 0 | a veces | 0 |
| 87 | especialistas | 4 | 0 | 0 | 0 | a veces | 0 |
| 168 | especialistas | 4 | 0 | 0 | 0 | a veces | 0 |
| 203 | especialistas | 7 | 0 | 0 | 0 | **sí** | 0 |
| 2 | contraste | 8 | 0 | 6 | 0 | **sí** | 8 |
| 8 | contraste | 8 | 0 | 0 | 0 | **sí** | 8 |
| 14 | contraste | 0 | 0 | 0 | 0 | no | 3 |
| 71 | contraste | 8 | 0 | 0 | 0 | **sí** | 8 |
| 81 | contraste | 5 | 0 | 0 | 0 | a veces | 8 |

- **Medida 1. Hay adaptación local en 5 tablas de 10, a veces en 4 y en una no.** En el control, con lo mismo en todas partes, no la hay en ninguna de 80.
- **Medida 2. El cálculo NO acierta.** Pedía «sí» en 4 o más de especialistas y en 1 o ninguna de contraste; salen 2 y 3.
- **Medida 3. En las tablas de especialistas siempre queda alguna zona vacía** (menos de 20 organismos al acabar): 40 simulaciones de 40. En las de contraste se
  ocupan las cuatro en 35 de 40.
- **Medida 4. El tóxico se come.** En el mundo `completo`, entre el 95 y el 99 % de los del sur, según la tabla, sacan energía de C, que da entre el 11 y el 30 % de la que ganan.
- **Medida 5. La selección ha tenido fuerza:** de 0,29 a 0,46 testigos de 4. El «no» de la tabla 14 se puede interpretar.

### Las predicciones

1. *«Sí» en 4 o 5 de especialistas y en 1 o ninguna de contraste:* **fallada** en las dos.
2. *En `uniforme` gana un solo conjunto y no se distinguen las zonas:* **a medias.** No se distinguen (0 de 80), pero el conjunto más corriente es el mismo en todas las zonas ocupadas solo en 46 de las 74
   que se encendieron.
3. *Con `toxico` solo, menos diferencias que con `nutrientes` solos:* **no se puede decir.** Con C como único alimento, 64 de 80 simulaciones no se encendieron en 5 años: lo que hay en ellas son organismos de la siembra. Solo se
   encienden las tablas 2 y 8. Con nutrientes solos pasa la medida 1 la tabla 2, en 6 semillas, y ninguna otra.
4. *En las tablas 23, 60, 168 y 203 vive más gente en el sur:* **acertada**, en 32 simulaciones de 32.
5. *No todas las zonas se llenan a la vez:* **acertada, y se quedó corta.** Algunas no se llenan nunca.

**De lo que se vería si la idea fuera falsa, una cosa ha pasado:** zonas vacías durante los 5 años en las tablas de especialistas. La otra, el mismo conjunto en todas partes, no.

### Por qué falla el cálculo

**Mirado después de ver los datos, sin criterio previo** (`posterior/pares-y-genomas.mjs`).

**Lo que vive en cada zona lo acierta.** En 214 de las 241 zonas ocupadas del mundo `completo` (89 %), el conjunto de rutas más corriente es justo el mejor de los que daba el cálculo para esa zona, entre los 55 454
posibles de hasta 5 rutas. Lo que falla es otra cosa, y son dos:

1. **Los dos grupos no medían lo mismo que la medida 1.** Una tabla era de contraste si el generalista perdía poco en *alguna* zona; la medida 1 se conforma con que *dos* zonas se distingan. Haciendo la cuenta de la medida 1 con los mejores conjuntos del cálculo, sin
   simular, tres de las cinco de contraste (2, 8 y 81) ya tenían pares de zonas que se separan. En la 71 el cálculo da un 18 % de pérdida, casi en el 20 % del
   umbral, y lo pasa porque los organismos llevan alguna ruta de más. Solo la 14 era un contraste de verdad, y es la única que da «no».
2. **En las de especialistas hay zonas demasiado pobres para poblarse.** Las parejas de zonas que deberían distinguirse no aparecen porque falta una de las dos. En el mundo `completo`, si al mejor conjunto de una zona le sobra 0,8 o más por ciclo, la zona se ocupa en 223
   casos de 224; si le sobra menos de 0,5, en 3 de 56. Cuadra con una cuenta aproximada: la muerte al azar crece con las vecinas y la cría nace al lado, así que un organismo tiene al menos una; con una, tiene que sobrarle 0,31 para dejar de media una cría, y con dos, 0,63. Las cinco tablas de especialistas tienen alguna zona por debajo de 0,31 o justo ahí. **El 0,15 que se pidió al elegir las
   tablas era poco.**

**Se ha puesto a prueba con semillas nuevas,** con el criterio escrito antes de simular ([PLAN-zonas-vacias.md](posterior/PLAN-zonas-vacias.md)): 80 simulaciones más de las cinco tablas de especialistas. La otra explicación era que nadie pudiera cruzar, porque lo que sirve allí está a varios cambios de ruta.

| Serie (mundo `completo`) | Límite para dejar una cría, con una vecina y con dos | Zonas pobres ocupadas | Tablas 23, 60, 87, 168 y 203: semillas, de 8, con adaptación local |
|---|---|---|---|
| La tanda: 5 años, mortalidad 0,002 | 0,31 y 0,63 | 0 de 48 | 8, 2, 4, 4, 7 |
| 25 años, mortalidad 0,002 | 0,31 y 0,63 | 0 de 48 | 8, 2, 6, 3, 7 |
| 5 años, mortalidad 0,0005 | 0,08 y 0,16 | **41 de 48** | **8, 8, 8, 8, 8** |

**Es la pobreza.** Dar más tiempo no sirve de nada y bajar la mortalidad las puebla, así que cruzar se puede. Tampoco es que con menos mortalidad haya más intentos: en 25 años nacen más organismos en cuatro de las cinco tablas (todas menos la 60). Y con las zonas pobladas, las cinco tablas de especialistas dan adaptación local en todas las semillas, como decía el cálculo. Falta hacer lo mismo con las de contraste y con `uniforme`: sin ellas no se puede
decir que, con esa mortalidad, el cálculo acierte.

**¿Depende del 20 %?** Qué tablas pasan, sí; el veredicto de la medida 2, no. Con el 10 % darían «sí» 3 de especialistas y 4 de contraste; con el 30 %, 1 y 1. El control da 0 de 80 con todos los umbrales probados, hasta el 50 %.

### Qué no dice

- Tableros de 64 × 32, con entre 125 y 1 336 organismos de media según la tabla. Quién se separa depende de la mortalidad, y solo se han probado dos.
- El reparto que haría un cálculo mejor (el de la medida 1 hecho por pares) se ha visto después: habría que comprobarlo con tablas nuevas.
- Las zonas están puestas a mano, como se advertía.

## Hallazgos

- **32.1. Si el suelo cambia de un sitio a otro, se separan metabolismos por zonas en la mitad de las químicas probadas.** «Sí» en 5 tablas de 10, a veces en 4 y «no» en una. Con las mismas sustancias
  repartidas por igual, en ninguna de 80 simulaciones.
- **32.2 (descripción posterior a los datos). Donde hay vida, gana el metabolismo que mejor le va al sitio.** En 214 de 241 zonas ocupadas (89 %), el conjunto más corriente es el mejor de los calculados sin simular.
- **32.3. Una zona se queda vacía si es demasiado pobre para criar en ella, no porque nadie sepa llegar.** Las seis zonas en que menos energía sobra (0,31 o menos por ciclo) siguen vacías a los 25 años (0 de 48); con la cuarta parte de mortalidad se pueblan (41 de 48).
  Entonces las cinco tablas en que más debían separarse los metabolismos lo hacen en las 8 semillas. La prueba es posterior a la tanda, con semillas nuevas y el criterio escrito antes.
- **32.4. El veneno acaba siendo comida.** El 95 % o más de los que viven donde lo hay sacan energía de él, y en las cuatro tablas en que se predijo vive más gente en la mitad envenenada (32 de 32). En parte sale de las reglas: quien no lo gasta, muere.
- **32.5. El cálculo previo no predijo en qué tablas se separarían.** «Sí» en 2 de 5 de las que decía y en 3 de 5 de las que no.

## Lo que queda

1. **La tanda entera con mortalidad 0,0005,** con las tablas de contraste y los controles: ¿acierta entonces el cálculo? Son unos minutos.
2. **Repetir la medida 2 con tablas nuevas,** elegidas por pares de zonas.
3. La segunda fase, los residuos: el diseño la dejaba para cuando la primera saliera bien. Es decisión de Juan Luis.

## Cómo repetirlo

```
bash experimentos/32-nutrientes-y-toxicos/lanza.sh                             # la tanda y el informe con los criterios; se puede cortar y seguir

python3 experimentos/32-nutrientes-y-toxicos/previo/elige-tablas.py             # las tablas, a partir de previo/detalle-*.txt
node herramientas/rutas-medio.mjs --costes 0.2 --detalle si --tablas 1-100      # y 101-200, 201-300: previo/detalle-*.txt
node herramientas/rutas-medio.mjs --luz 2 --nutriente 2                         # y 4 2, 1 3, 0 4: previo/barrido.txt
node herramientas/rutas-medio.mjs --azar 5000 --prob 0.5 --costes 0.2           # y --prob 0.125: previo/al-azar.txt
node experimentos/32-nutrientes-y-toxicos/posterior/pares-y-genomas.mjs         # lo mirado después: posterior/pares-y-genomas.txt
node experimentos/32-nutrientes-y-toxicos/posterior/zonas-vacias.mjs            # la prueba de las zonas vacías: posterior/zonas-vacias.txt
```
