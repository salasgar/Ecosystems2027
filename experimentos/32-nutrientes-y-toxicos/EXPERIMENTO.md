# Experimento 32: rutas metabólicas con nutrientes y tóxicos en el medio

**Característica:** 5, orden a partir del caos ([FILOSOFIA.md](../../FILOSOFIA.md)), con un pie en la 1, la biodiversidad.

**Estado (2026-12-26): programado y sin simular.** Juan Luis ha aprobado el diseño. El mecanismo está en la app, apagado por defecto. La tanda de 320 simulaciones no se ha lanzado.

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

## Cómo repetirlo

```
node herramientas/rutas-zonas.mjs --parametros experimentos/32-nutrientes-y-toxicos/parametros.json --salida corridas.jsonl --hilos 6   # la tanda; se puede cortar y seguir
node herramientas/rutas-zonas-informe.mjs corridas.jsonl                        # aplica los criterios

python3 experimentos/32-nutrientes-y-toxicos/previo/elige-tablas.py             # las tablas, a partir de previo/detalle-*.txt
node herramientas/rutas-medio.mjs --costes 0.2 --detalle si --tablas 1-100      # y 101-200, 201-300: previo/detalle-*.txt
node herramientas/rutas-medio.mjs --luz 2 --nutriente 2                         # y 4 2, 1 3, 0 4: previo/barrido.txt
node herramientas/rutas-medio.mjs --azar 5000 --prob 0.5 --costes 0.2           # y --prob 0.125: previo/al-azar.txt
```
