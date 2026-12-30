# Experimento 17: rutas metabólicas al azar

**Característica:** 5, orden a partir del caos ([FILOSOFIA.md](../../FILOSOFIA.md)).

**Estado (2026-12-26): programado, simulado y juzgado con los criterios fijados de antemano** (en
git no se puede comprobar: diseño y resultados entraron en el mismo commit, `d36fb52`). La vida se
enciende en 46 de 48 ejecuciones y dura 20 años sin siembra en las 46. Se enciende antes que
sorteando (de 5 a 15 veces menos organismos), pero con estas semillas no se puede decir si se
llega a las 10 veces que pedía el criterio. Aparecieron organismos que ni mueren ni crían y que a
veces atascan el arranque; Juan Luis decidió el 2026-12-26 dejar la regla como está y contarlo
como resultado (ver «Lo que no estaba previsto»). Los resultados están en
[«Resultados»](#resultados).

La idea es de Juan Luis, del 2026-12-25, sobre su nota de 2011
(`DESCRIPCION DE EXPERIMENTOS/Sustancias.doc`, apartado 3, resumida en
[IDEAS.md](../IDEAS.md#rutas-metabólicas-al-azar)):

> Se establece una serie de rutas metabólicas al azar (el caos). Los organismos, al principio
> inviables, terminan por escoger aquellos subconjuntos de rutas metabólicas que los hacen viables.

Es el mismo experimento que el [8](../08-cromosoma-circular/EXPERIMENTO.md), con el caos en la
química del mundo en vez de en el genoma.

## Preguntas

1. ¿Qué fracción de los organismos al azar es viable? Tiene que ser muy baja, o no hay nada que
   explicar.
2. ¿Se enciende la vida, y cuánto tarda, comparado con lo que tardaría sorteando?
3. ¿Dura la población cuando se deja de sembrar?
4. ¿Llegan ejecuciones distintas al mismo subconjunto de rutas? ¿Es el mejor, o el primero que
   encontraron?

## El modelo

Todo lo de [ESPECIFICACION.md](../../ESPECIFICACION.md) sigue igual. Lo nuevo se enciende con el
parámetro `rutas`; con `rutas = no` (por defecto) nada de esto interviene, no se gasta ni un número
al azar y el motor hace lo mismo que antes. El código está en `js/motor/rutas.js`.

### Sustancias

Hay 6: la **luz**, la **energía** (la reserva `E` de siempre) y cuatro **intermedias**, A, B, C y D.
Todas se miden en unidades de energía.

- La luz llega de fuera en cada ciclo y no se guarda: la que no se usa se pierde.
- De cada intermedia el organismo lleva una reserva, que empieza en 0 y no pasa de su capacidad
  `C`. La cría no hereda las reservas de intermedias de su progenitor.
- Fuera del organismo no hay sustancias: del mundo solo se toma luz.

### La tabla de rutas: el caos

El mundo tiene una tabla de 24 rutas, sorteada con `semillaRutas` y un generador propio, que no
toca el de la simulación. De cada ruta se sortean:

- el **reactivo**, entre las 6 sustancias;
- el **producto**, entre las otras 5;
- el **rendimiento**, uniforme entre 0 y 1.

Una ruta transforma `x` unidades de su reactivo en `rendimiento · x` de su producto. El resto se
pierde como calor, así que ninguna ruta crea energía de la nada. No hay más condiciones, y por eso
salen rutas de todo tipo: las que dan luz (que se pierde), las que queman la reserva para dar una
intermedia y las que llevan una intermedia a otra que nadie aprovecha.

Hay además 4 **rutas testigo**, que cuestan lo mismo que las demás y no hacen nada.

### El genoma

Es qué rutas tiene el organismo: 28 síes o noes (24 rutas y 4 testigos).

- **Siembra:** cada una entra con probabilidad 1/2. Un organismo al azar es un subconjunto
  cualquiera, todos igual de probables.
- **Herencia:** la cría lleva las rutas de su progenitor. Después, cada una se gana o se pierde con
  probabilidad `mutacionRuta`.
- **Control sin herencia:** la cría recibe un subconjunto nuevo al azar.

Lo demás del organismo es fijo e igual para todos, como en el experimento 8: inmóvil, capacidad
500, umbral de reproducción 180 y reserva al nacer 70.

### El ciclo

La luz ya no va directa a la reserva.

1. **Metabolismo, al principio de cada ciclo y antes de los turnos.** Cada ruta que tiene el
   organismo transforma hasta `capacidadRuta` unidades de su reactivo. Si varias piden la misma
   sustancia y no hay para todas, se la reparten a partes iguales. Todas actúan a la vez sobre lo
   que había al empezar el ciclo (la luz de ese ciclo, la reserva y las reservas de las
   intermedias): lo que produce una ruta lo puede usar otra en el ciclo siguiente.
   - La energía producida va a la reserva; lo que no cabe en la capacidad se desperdicia.
   - Cada intermedia producida va a su reserva; lo que pasa de la capacidad se pierde.
   - La luz que no se usa y la que producen las rutas se pierden.
2. **El turno de siempre**, sin ingreso de luz. En el gasto fijo se paga además `costeRuta` por
   cada ruta y cada testigo que se tiene.

Como un organismo solo depende de sí mismo, da igual hacer el metabolismo al principio del ciclo
que al principio de su turno. Se hace al principio para no tocar el bucle de los turnos: con las
rutas apagadas el motor no ejecuta ni una instrucción más por organismo.

**Qué hace viable a un organismo.** En régimen estacionario saca de la luz una energía neta por
ciclo: la que le llega a la reserva menos la que sus rutas queman. Es viable si esa energía supera
el gasto fijo: `neta > 1,01 + costeRuta · (rutas + testigos)`. Para eso necesita una cadena completa
de la luz a la energía y pocas rutas más. Las que le sobran cuestan, las que usan luz o una
intermedia de la cadena le quitan parte del flujo, y las que queman reserva gastan `capacidadRuta`
por ciclo.

### La reposición

La del experimento 8: mientras la población no llegue a `poblacionArranque`, al principio de cada
día entran los que faltan como organismos al azar y, con `clonesArranque = si`, otros tantos clones
de los que siguen vivos, con las mutaciones de un nacimiento. El arranque acaba tras 30 días
seguidos sin reponer y con algún nacimiento desde la última reposición. Desde ahí no se siembra más.

### Parámetros nuevos

| Parámetro | Por defecto | Qué es |
|---|---|---|
| `rutas` | `no` | `si` enciende todo lo de esta ficha |
| `semillaRutas` | 1 | la tabla de rutas |
| `sustancias` | 6 | luz, energía e intermedias |
| `numeroRutas` | 24 | rutas de la tabla |
| `rutasTestigo` | 4 | rutas que cuestan y no hacen nada |
| `capacidadRuta` | 4 | unidades de reactivo que transforma cada ruta por ciclo, como mucho |
| `costeRuta` | 0,1 | gasto por ciclo de cada ruta que se tiene |
| `mutacionRuta` | 0,01 | probabilidad de ganar o perder cada ruta en un nacimiento o en un clon |
| `herenciaRutas` | `si` | `no`: la cría y el clon reciben un subconjunto al azar (control) |

Con 28 rutas y `mutacionRuta = 0,01` cambia una ruta cada 3 o 4 nacimientos, como las letras del
experimento 8. Entre rutas y testigos no pueden pasar de 32 (el genoma se guarda en 32 bits).

En la contabilidad, con rutas: `ingreso` es la energía que las rutas dejan en la reserva;
`quemaRutas`, la que gastan de la reserva las rutas que la tienen de reactivo; `gastoRutas`, la
parte del gasto fijo que se debe a `costeRuta`.

### Decisiones

| Decisión | Quién | Por qué |
|---|---|---|
| Rutas al azar y organismos que se quedan con las que los hacen viables | Juan Luis, 2026-12-25, sobre su nota de 2011 | Es el experimento |
| Rutas de un reactivo y un producto con un rendimiento; solo se conserva la energía. Sin sustancias elementales ni núcleo de la matriz de composición | Juan Luis, 2026-12-25, a propuesta de Claude | Es lo más sencillo. El núcleo de la matriz solo aporta algo con dos o más elementales, y eso pide materias primas del suelo |
| El genoma es tener o no tener cada ruta, no una capacidad graduable por ruta | Juan Luis, 2026-12-25, a propuesta de Claude | Lo que se quiere ver es qué subconjunto queda |
| Al sembrar, cada ruta con probabilidad 1/2 | Juan Luis, 2026-12-25, a propuesta de Claude | El caos más puro: todos los subconjuntos, igual de probables. La selección poda |
| La energía puede ser reactivo | Juan Luis, 2026-12-25, a propuesta de Claude | Las rutas que queman reserva son parte del caos |
| Reposición con clones, como en el 8, y sin clones como control | Juan Luis, 2026-12-25, a propuesta de Claude | Para poder comparar los dos experimentos |
| 6 sustancias, 24 rutas, 4 testigos | Claude, revisable | Las de la propuesta. Con más rutas el recuento exacto deja de ser posible (2²⁴ subconjuntos por tabla) |
| Rendimiento uniforme entre 0 y 1 | Claude, revisable | Lo menos arbitrario |
| Todas las rutas actúan a la vez y se reparten el reactivo a partes iguales | Claude, revisable | No depende del orden de la tabla ni gasta azar |
| Luz 4 por ciclo (`ganancia = 8`), el doble que en el experimento 8 | Claude, revisable | Ver «Lo que da el azar solo»: con luz 2 casi solo vale tener una ruta directa de luz a energía |
| `capacidadRuta = 4` | Claude, revisable | Lo justo para que una sola ruta aproveche toda la luz de la base |
| `costeRuta = 0,1` | Claude, revisable | Ver «Lo que da el azar solo» |
| Las rutas testigo cuestan | Claude, revisable | [FILOSOFIA.md](../../FILOSOFIA.md): la vara de medir tiene que ser igual de cara |
| Los organismos que ni mueren ni crían se dejan como salen; no se cambia la reposición ni la química | Juan Luis, 2026-12-26 | Es un resultado del experimento. Ver «Lo que no estaba previsto» |

## Lo que da el azar solo

Es un cálculo, sin simular (`resultados/al-azar.txt.gz`):

```
node herramientas/rutas-al-azar.mjs --detalle 2 --muestra 20000
```

Para cada una de las tablas 1 a 100 recorre los 16,7 millones de subconjuntos de rutas y calcula la
energía neta de cada uno en régimen estacionario, con luz de 2 a 6 por ciclo y `costeRuta` de 0,05,
0,1 y 0,2. Dos comprobaciones:

- La fórmula del régimen estacionario coincide con una simulación ciclo a ciclo de las reservas en
  24 000 casos de 20 tablas (diferencia máxima, 6 · 10⁻¹¹).
- La fracción viable del recuento coincide con la de 20 000 organismos sorteados por tabla donde
  hay casos bastantes (tabla 3, luz 6, coste 0,05: 13,4 % y 13,5 %).

Una **manera mínima** de vivir es un subconjunto viable que no contiene a otro viable. Una tabla
tiene **atajo** si alguna manera mínima es una sola ruta (de luz a energía, directa).

### Con la base (luz 4, `costeRuta` 0,1)

| Tablas | Cuántas de 100 | Organismos al azar viables |
|---|---|---|
| Sin ningún subconjunto viable | 21 | ninguno |
| Con atajo | 47 | en 40, más de 1 de cada 10 000 |
| Solo cadenas de dos o más rutas | 32 | de 1 de cada 98 a 1 solo genoma de los 268 millones |

De las 32 que solo admiten cadenas, 4 tienen tres o más maneras mínimas y una fracción viable entre
1 de cada 10 000 y 1 de cada 10 millones:

| Tabla | Viables | Maneras mínimas | La de más margen | Otras |
|---|---|---|---|---|
| 4 | 1 de cada 38 800 | 3, de 2 a 4 rutas | luz → B → energía (0,53) | por C y B (0,18); por C, A y D (0,10) |
| 7 | 1 de cada 20 800 | 3, de 2 a 3 rutas | luz → B → energía (0,95) | por B y C (0,89); por B y A (0,21) |
| 14 | 1 de cada 15 500 | 3, de 3 rutas | luz → C → B → energía (1,03) | por A y B (0,42); por C y D (0,06) |
| 88 | 1 de cada 18 600 | 5, de 2 a 4 rutas | luz → B → C → energía (1,88), de 3 rutas | dos de 2 rutas por C (0,45 y 0,18) y dos más |

Entre paréntesis, el margen: la energía que sobra por ciclo después de pagar los gastos. En la
tabla 88 la mejor manera pide 3 rutas y hay otras dos más cortas, de 2, con cuatro y diez veces
menos margen. Aun así, la mejor es también la que más genomas viables contienen: por azar se
caería en ella el 55 % de las veces, y en las de 2 rutas, el 24 y el 15 %.

### Lo que cambia con la luz y con el coste

| Luz | `costeRuta` | Tablas con algún viable | Viables (mediana de esas) | Solo cadenas, con 3 o más maneras y entre 10⁻⁴ y 10⁻⁷ |
|---|---|---|---|---|
| 2 | 0,1 | 41 | 1 de cada 131 000 | 1 |
| 3 | 0,1 | 68 | 1 de cada 9 200 | 2 |
| 4 | 0,05 | 84 | 1 de cada 986 | 2 |
| **4** | **0,1** | **79** | **1 de cada 2 620** | **4** |
| 4 | 0,2 | 73 | 1 de cada 24 600 | 5 |
| 6 | 0,1 | 83 | 1 de cada 1 160 | 4 |

- **Con la luz del experimento 8 (2 por ciclo) casi no hay cadenas viables.** Con coste 0,1, 59 de
  las 100 tablas no admiten vida, y de las 41 que la admiten, 31 tienen atajo: basta una ruta
  directa de luz a energía. Con dos pasos de rendimiento al azar se pierde demasiado.
- **La luz gradúa la improbabilidad dentro de una misma tabla**, como en el experimento 8. Tabla
  88, coste 0,1: 1 de cada 2 630 con luz 6, 6 530 con luz 5, 18 600 con luz 4, 91 300 con luz 3,
  179 000 con luz 2,5 y 4 millones con luz 2.
- **El coste decide cuántos organismos al azar llegan vivos al día siguiente**, que son los que la
  reposición puede clonar: con luz 4, el 6 % con coste 0,05, el 1,6 % con 0,1 y el 0,13 % con 0,2
  (medianas de las 100 tablas; varía mucho de una tabla a otra: con 0,1, del 0,02 % al 21 %). Los
  demás mueren antes, por llevar alguna ruta que quema reserva o por llevar demasiadas rutas: con
  coste 0,1 y 14 rutas, que es lo corriente, el gasto es de 2,41 por ciclo y la reserva dura 75
  ciclos. Con 0,2 la clonación apenas tendría a quién copiar; con 0,05, en las tablas que solo
  admiten cadenas la fracción viable sube a más de 1 de cada 10 000 en 19 de 37. Por eso la base
  lleva 0,1.

## Qué se va a medir

Fijado antes de simular, y aprobado por Juan Luis el 2026-12-25.

Tablero de 64 × 32 con arranque de 125, como el experimento 8. «Se enciende» quiere decir que acaba
el arranque. Cada ejecución para al acabar el arranque o a los 20 años, lo que llegue antes.

**Qué tablas.** Las cuatro de arriba (4, 7, 14 y 88): son todas las que, de las 100 primeras y con
la base, solo admiten cadenas, tienen tres o más maneras mínimas y una fracción viable entre 10⁻⁴ y
10⁻⁷. La regla se fijó antes de simular ninguna.

| Nº | Medida | Criterio | Control |
|---|---|---|---|
| 1 | Fracción de los organismos al azar que es viable | Menos de 1 de cada 10 000 con la base. Hecho: de 1 de cada 15 500 a 1 de cada 38 800 | La muestra sorteada de la herramienta, y la cabecera de cada ejecución: cuántos de los sembrados tienen balance positivo |
| 2 | Cuánto tarda en encenderse: día del primer nacimiento y organismos creados hasta entonces (al azar y clones), mediana de 6 semillas por tabla | Hay selección si hacen falta menos de la décima parte de los que harían falta sorteando (0,69 / fracción viable), en 3 de las 4 tablas al menos | **Sin clones:** tiene que parecerse a sortear. **Sin herencia:** no se enciende, o se queda en lo que da el azar |
| 3 | Si dura sin siembra | Población viva 20 años después de acabar el arranque, en todas las semillas (2 por tabla) | Sin herencia |
| 4 | Si se llega al mismo subconjunto: la manera mínima que lleva la mayoría de la población, un año después de encenderse y a los 20 años, en 12 semillas por tabla | Parejas de ejecuciones de la misma tabla con la misma manera, y cuántas ejecuciones acaban en la de más margen | **El azar:** la coincidencia esperada si cada ejecución cayera en una manera con probabilidad proporcional al número de genomas viables que la contienen (se calcula antes de simular). **Los testigos:** qué parte de la población lleva cada ruta testigo |

**La manera de una población** (regla fijada antes de simular): la manera mínima que contienen más
de la mitad de sus organismos. Si son varias, la que contienen más organismos y, a igualdad, la de
más margen. Si ninguna pasa de la mitad, «mezcla», que no coincide con nada.

**La coincidencia por azar** (calculada antes de simular, con `herramientas/rutas-maneras.mjs`):
a cada manera mínima se le da una probabilidad proporcional al número de genomas viables que la
contienen, y la probabilidad de que dos ejecuciones caigan en la misma es la suma de los cuadrados.

Además, sin criterio: cuántas rutas lleva de media un organismo frente a las de su manera mínima, y
la improbabilidad graduada con la luz en la tabla 88 (luz 6, 5, 4, 3, 2,5 y 2; 6 semillas).

Las semillas del experimento son de la 1 a la 12. Si hace falta calibrar algo (la mutación, por
ejemplo), se hace con las tablas 101 en adelante y las semillas 101 en adelante.

## Resultados

Simulado el 2026-12-25 y el 2026-12-26, con la base y sin retocar nada después de ver los números.
Las salidas están en `resultados/`: cada `.txt` es el informe y cada `.csv`, la población de cada
ejecución muestreada cada 20 días.

```
P=experimentos/17-rutas-metabolicas/parametros.json
R=experimentos/17-rutas-metabolicas/resultados
S=1,2,3,4,5,6,7,8,9,10,11,12

# Tanda principal: 4 tablas, 12 semillas, 20 años después del arranque
node herramientas/rutas.mjs --parametros $P --semillas $S --despues 20 --hilos 6 --salida $R/corridas.csv > $R/corridas.txt
# Controles: 4 tablas, 6 semillas
node herramientas/rutas.mjs --parametros $P --semillas 1,2,3,4,5,6 --hilos 2 --salida $R/sin-clones.csv clonesArranque=no > $R/sin-clones.txt
node herramientas/rutas.mjs --parametros $P --semillas 1,2,3,4,5,6 --hilos 2 --salida $R/sin-herencia.csv herenciaRutas=no > $R/sin-herencia.txt
# Luz graduada en la tabla 88 (ganancia 12, 10, 6, 5 y 4: luz 6, 5, 3, 2,5 y 2)
node herramientas/rutas.mjs --parametros $P --tablas 88 --semillas 1,2,3,4,5,6 --hilos 2 --salida $R/luz-g12.csv ganancia=12 > $R/luz-g12.txt
# Organismos al azar que ni mueren ni crían
node herramientas/rutas-ni-mueren.mjs > $R/ni-mueren-ni-crian.csv
```

Las tablas 4, 7, 14 y 88 son las que toma `herramientas/rutas.mjs` si no se le dice otra cosa. Las
rutas se numeran desde 0, como en `al-azar.txt.gz`.

### Lo medido, frente a los criterios

| Nº | Criterio | Resultado | ¿Se cumple? |
|---|---|---|---|
| 1 | Menos de 1 de cada 10 000 organismos al azar es viable | De 1 de cada 15 500 a 1 de cada 38 800. En las 48 ejecuciones, ninguno de los 125 sembrados es viable | Sí |
| 2 | Hasta el primer nacimiento, menos de la décima parte de los organismos que harían falta sorteando, en 3 de las 4 tablas | 0,064, 0,13, 0,19 y 0,14 (tablas 4, 7, 14 y 88; semillas 1 a 6) | **No:** solo en 1 de 4. Hay selección, de 5 a 15 veces; si son 10 o más no se puede decir (ver los intervalos en «Medida 2») |
| 2, controles | Sin clones, como sortear; sin herencia, no se enciende | Sin clones: 1,29, 1,32, 0,96 y 1,26 veces lo de sortear. Sin herencia: 0 de 24 se encienden en 20 años | Sí, los dos |
| 3 | Población viva 20 años después del arranque | 46 de 46 de las que se encienden | Sí |
| 4 | Parejas de ejecuciones con la misma manera, frente al azar, y cuántas acaban en la de más margen | 42 de 46 acaban en la de más margen. Solo en la tabla 88 se distingue del azar | Ver abajo |

### Medida 2: cuánto tarda en encenderse

Organismos creados hasta el primer nacimiento (al azar y clones), mediana. Entre paréntesis, el
cociente con los que harían falta sorteando.

| Tabla | Sorteando | Con clones, semillas 1 a 6 | Con clones, las 12 | Sin clones | Sin herencia |
|---|---|---|---|---|---|
| 4 | 26 880 | 1 733 (0,064) | 1 958 (0,073) | 34 617 (1,29) | 14 639 (0,54) |
| 7 | 14 386 | 1 840 (0,13) | 1 263 (0,088) | 18 991 (1,32) | 14 291 (0,99) |
| 14 | 10 752 | 2 004 (0,19) | 1 887 (0,18) | 10 290 (0,96) | 7 968 (0,74) |
| 88 | 12 873 | 1 777 (0,14) | 1 530 (0,12) | 16 229 (1,26) | 7 961 (0,62) |

- **Con clones se enciende antes que sorteando, de 5 a 15 veces.** El primer nacimiento llega entre
  los días 9 y 18 (medianas) y el arranque acaba entre los días 47 y 81.
- **El criterio no se cumple.** Pedía la décima parte en 3 de las 4 tablas, y con las semillas 1 a
  6 solo baja de ahí la tabla 4. Con las 12 semillas bajan dos (la 4 y la 7). Pero no llegar a
  cumplirlo no es lo mismo que demostrar que la ventaja sea menor: los intervalos del 95 % de los
  cocientes con 12 semillas (remuestreo, `herramientas/recalcula-auditoria.mjs`) son [0,05; 0,17],
  [0,06; 0,13], [0,08; 0,25] y [0,06; 0,20], y los cuatro contienen el 0,1. Que se adelanta sí
  está claro: 46 de las 48 ejecuciones quedan por debajo de la mediana del sorteo.
- **Los controles salen como tenían que salir.** Sin clones hace falta crear lo mismo que sorteando
  (se encienden 24 de 24, pero tarde: el primer nacimiento, entre los días 85 y 286). Sin herencia
  hay algún nacimiento, cuando el sorteo da con un viable, pero la cría es otro organismo al azar y
  la población nunca se mantiene: 0 de 24 en 20 años.
- **Se encienden 46 de 48.** Las dos que no (tabla 7, semilla 9; tabla 14, semilla 10) se quedan
  atascadas: ver «Lo que no estaba previsto».

### Medida 3: si dura sin siembra

Las 46 poblaciones que se encienden siguen vivas 20 años después de acabar el arranque, con el
tablero lleno (2 047 o 2 048 organismos de 2 048 casillas) y entre el 95,8 % y el 99,5 % de
organismos viables. El criterio pedía 2 semillas por tabla; se hizo con las 12.

### Medida 4: si se llega al mismo subconjunto

M1 es la manera de más margen de cada tabla. «Por azar» es lo que saldría si cada ejecución cayera
en una manera con probabilidad proporcional al número de genomas viables que la contienen.

| Tabla | Maneras | Al año y a los 20 años | Parejas con la misma manera | Por azar | En M1 | En M1 por azar |
|---|---|---|---|---|---|---|
| 4 | 3 | M1 × 12 | 66 de 66 (1) | 0,993 | 12 de 12 | 12,0 |
| 7 | 3 | M1 × 9, M2 × 2 | 37 de 55 (0,67) | 0,54 | 9 de 11 | 7,4 |
| 14 | 3 | M1 × 10, M3 × 1 | 45 de 55 (0,82) | 0,86 | 10 de 11 | 10,2 |
| 88 | 5 | M1 × 11, M5 × 1 | 55 de 66 (0,83) | 0,38 | 11 de 12 | 6,6 |

- **La mayoría acaba en la manera de más margen: 42 de 46.** Pero en tres de las cuatro tablas eso
  no dice nada, porque la de más margen es también la que más genomas viables contienen (el 99,7 %
  en la tabla 4, el 92,5 % en la 14, el 67 % en la 7): es donde se cae por azar. En la tabla 7, 9
  de 11 frente a 7,4 esperadas sale así o más por azar una vez de cada cuatro.
- **Solo la tabla 88 deja distinguirlo, y ahí sí se va a la mejor:** 11 de 12 en M1, cuando por
  azar se esperaban 6,6 (probabilidad de 11 o más por azar: 0,008). Las dos maneras de 2 rutas (M2
  y M4), que juntas se llevarían por azar 4 de cada 10 ejecuciones, no quedan en ninguna. Es una
  sola tabla: no da para decir que pase siempre. M1 es también la más fácil por azar en la 88; lo
  que ocurre es que el azar la da menos veces que en las otras y queda sitio para ver una
  diferencia. Los controles sin clones acaban también en M1 (6 de 6 en la 88 y 24 de 24 en total),
  así que no se debe a la clonación del arranque.
- **La manera se decide durante el arranque y no cambia después.** En las 46, la manera al año es
  la misma que a los 20 años. Durante el arranque sí cambia en 6: en la tabla 88, las semillas 1, 5
  y 10 llevaban el día 20 una manera de 2 rutas (M4, M2 y M2) y el día 40 ya llevaban M1; en la
  tabla 7, la semilla 7 pasó de M2 a M1; y dos cambiaron y volvieron (tabla 4, semilla 2; tabla 88,
  semilla 9). El muestreo es cada 20 días: no se ve si cambió la población o si otro linaje la
  sustituyó.
- **No siempre es la mejor: dos poblaciones llevan 20 años en la peor manera de su tabla.** Tabla
  14, semilla 2, en M3 (margen 0,065, frente a 1,03 de M1); tabla 88, semilla 9, en M5 (margen
  0,034, frente a 1,88). Son también las dos que más tardaron en acabar el arranque de sus tablas
  (días 381 y 201). Las otras dos que no están en M1 (tabla 7, semillas 4 y 12) llevan M2, que da
  casi lo mismo (0,89 frente a 0,95).

**Los testigos y las rutas de sobra.** Al final, un organismo lleva más del doble de las rutas que
necesita, y de las rutas testigo, que solo cuestan, entre 1 y 1,6 de las 4 (al azar llevaría 2):

| Tabla | Rutas por organismo | Las que pide su manera | Testigos por organismo, de 4 |
|---|---|---|---|
| 4 | 4,73 | 2 | 0,96 |
| 7 | 6,05 | 2,18 | 1,62 |
| 14 | 7,15 | 3 | 1,53 |
| 88 | 6,32 | 3 | 1,33 |

En 20 años, la selección no limpia lo que sobra mientras haya margen para pagarlo. Donde no lo
hay, sí: las dos poblaciones que viven en la peor manera llevan 3,04 rutas (las 3 de su manera) y
0,016 y 0,006 testigos por organismo. Cada ruta de sobra cuesta 0,1 por ciclo, más que todo su
margen.

Como cada testigo lo lleva entre el 14 % y el 51 % de la población (media de las ejecuciones de
una tabla), que una ruta de la tabla aparezca en más de la mitad de una población no quiere decir
que sirva. Las que aparecen en casi todas las ejecuciones de una tabla son las de la manera; las
demás aparecen en unas pocas, como los testigos (lista en `corridas.txt`).

### La luz, en la tabla 88

Semillas 1 a 6. La fila de luz 4 es la base, de la tanda principal.

| Luz | Viables al azar | Se encienden | Creados hasta el primer nacimiento (mediana) | Sorteando | Cociente |
|---|---|---|---|---|---|
| 6 | 1 de cada 2 630 | 3 de 6 | 561 (*) | 1 826 | 0,31 |
| 5 | 1 de cada 6 530 | 4 de 6 | 551 (*) | 4 529 | 0,12 |
| 4 | 1 de cada 18 600 | 6 de 6 | 1 777 | 12 873 | 0,14 |
| 3 | 1 de cada 91 300 | 5 de 6 | 1 599 (*) | 63 309 | 0,025 |
| 2,5 | 1 de cada 179 000 | 6 de 6 | 2 377 | 124 044 | 0,019 |
| 2 | 1 de cada 4 millones | 6 de 6 | 9 446 | 2 777 094 | 0,0034 |

(*) Mediana solo de las que se encienden. Las otras no crían en 20 años; contándolas, con luz 6 la
mediana no existe.

- **Cuanto más improbable es la vida, más se nota la selección.** De luz 6 a luz 2,5, lo que haría
  falta sorteando se multiplica por 68 y lo que de verdad hace falta crear, por 4. Con luz 2 se
  enciende en las 6 semillas con 9 446 organismos creados (día 129), 294 veces menos que sorteando
  (intervalo del 95 %, de 145 a 675). El criterio de la décima parte se cumple de sobra con luz 3
  o menos; la base, con luz 4, se queda en el borde. Es una sola tabla.
- **Con más luz se encienden menos**, y no por improbabilidad: las que no se encienden se atascan.
  Es lo que sigue.

### Lo que no estaba previsto: organismos que ni mueren ni crían

Las ejecuciones que no se encienden no se quedan vacías: el arranque está lleno, con sus 125
organismos, todos del mismo linaje, ninguno viable según la fórmula y ninguno que muera. En la
tabla 88 con luz 6 y semilla 1, a los 712 días son 125 organismos de un solo linaje, la mitad con
más de 708 días de edad, y con 0,086 de reserva (mediana).

**Qué son.** Llevan una cadena completa de la luz a la energía y, además, alguna ruta que quema
reserva. Una ruta solo puede quemar lo que hay: en cada ciclo se lleva la reserva entera, la cadena
vuelve a dejar algo y de ahí se paga el gasto fijo. La reserva se queda en un equilibrio muy bajo y
no llega nunca al umbral de reproducción. La fórmula del régimen estacionario del cálculo previo
supone que esas rutas gastan siempre `capacidadRuta`, y por eso da a estos organismos un margen muy
negativo; para criar acierta, para morir no. Este caso faltaba en la ficha y en el cálculo: se
daba por hecho que quien no era viable moría.

**Cuántos hay.** De 200 000 organismos al azar seguidos uno a uno durante 200 días
(`ni-mueren-ni-crian.csv`); de los 1 236 que ni mueren ni crían, todos menos 2 llevan alguna ruta
que quema reserva:

| Tabla | Luz | Crían | Ni mueren ni crían |
|---|---|---|---|
| 4 | 4 | 2 | 3 |
| 7 | 4 | 7 | 38 |
| 14 | 4 | 12 | 80 |
| 88 | 2 | 0 | 1 |
| 88 | 2,5 | 1 | 5 |
| 88 | 3 | 1 | 26 |
| 88 | 4 | 18 | 94 |
| 88 | 5 | 21 | 246 |
| 88 | 6 | 61 | 743 |

Salvo en la tabla 4, son varias veces más corrientes que los que crían, y con más luz, más.

**Por qué atascan.** La reposición con clones copia a los que siguen vivos. Si un linaje de estos
llega a 125 antes de que un clon suyo pierda lo que le estorba, ya no muere nadie, no se repone y
no entra nadie más. Pasa en 2 de 48 ejecuciones con la base, y en la tabla 88 en 3 de 6 con luz 6
(intervalo del 95 %, del 12 al 88 %), 2 de 6 con luz 5, 1 de 6 con luz 3 y ninguna con menos.

**El camino a la vida pasa por organismos parecidos** (medido en parte, interpretado en parte). Lo
medido: el día 20, 15 de las 48 ejecuciones de la tanda principal aún no han tenido ningún
nacimiento. En 14 de ellas un solo linaje es ya más de la mitad de la población, y en 10 más de la
mitad de los organismos contiene una manera mínima completa sin ser viable ninguno. La
interpretación: quien lleva una cadena completa y algo que le estorba dura más que los demás, la
reposición lo copia, y a un clon le basta perder lo que estorba para ser viable. Eso explicaría que
con clones se encienda antes que sorteando aunque una cadena a medias no dé nada. No se ha seguido
la genealogía del primero que cría, así que no está comprobado.

**Decisión de Juan Luis (2026-12-26): la regla se queda como está** y esto se cuenta como
resultado: la reposición premia a quien sobrevive, y aquí sobrevivir no es lo mismo que criar. Se
descartaron dos cambios, que habrían obligado a repetir las corridas: que la reposición sustituya a
los más viejos cuando el arranque se llena sin nacimientos (toca una regla compartida con el
experimento 8), y que las rutas que queman reserva puedan dejarla en cero (para que esos organismos
mueran).

### Respuestas a las preguntas

1. **¿Qué fracción al azar es viable?** De 1 de cada 15 500 a 1 de cada 38 800 en las cuatro
   tablas, con la base.
2. **¿Se enciende, y cuánto tarda?** Sí, en 46 de 48, con entre 5 y 15 veces menos organismos que
   sorteando. No se puede decir si se llega a las 10 veces del criterio. Con menos luz, en la
   tabla 88, la ventaja crece hasta 294 veces.
3. **¿Dura sin siembra?** Sí: 46 de 46, 20 años.
4. **¿Se llega al mismo subconjunto?** A la misma manera mínima, casi siempre (42 de 46 en la de
   más margen), pero solo la tabla 88 permite decir que es más que el azar. Al mismo subconjunto
   exacto, no: cada población arrastra rutas de sobra distintas. Y dos poblaciones se quedan 20
   años en la peor manera: la primera que encontraron.

## Límites conocidos antes de empezar

- **Puede que no se encienda antes que sorteando.** Una cadena a medias cuesta y no da nada, así
  que la clonación no tiene por dónde premiarla; lo que sí premia es tener pocas rutas y ninguna
  que queme reserva. Si sale así, es un resultado negativo y se anota igual. *(Después de simular:
  se enciende antes, pero menos de lo fijado; y lo de «ninguna que queme reserva» era al revés: ver
  «Lo que no estaba previsto».)*
- **Las tablas del experimento no son una muestra de todas.** Son el 4 % que cumple la regla. De
  las demás, una de cada cinco no admite vida y casi la mitad tiene atajo.
- **La química es solo de energía.** No hay materia que se conserve, ni nada que un organismo
  pueda tomar de otro o del suelo.

## Lo que queda para después

- **Seguir la genealogía del primer organismo que cría**, para comprobar si desciende de uno de los
  que ni mueren ni crían.
- **Más tablas como la 88**, en las que por azar se caiga poco en la manera de más margen, y mejor
  aún si no es la que más genomas contienen (en la 88 sí lo es, con el 55 %): es la única forma de
  saber si lo de la medida 4 pasa siempre.
- **Mezclarlo con el cromosoma circular del experimento 8** (apunte de Juan Luis, 2026-12-25): que
  tener una ruta dependa de que su código aparezca en el cromosoma, y su capacidad, del nivel.
- **Sustancias elementales y núcleo de la matriz de composición**, como en la nota de 2011: rutas
  con varios reactivos y productos que conservan la materia, y catalizadores. Pide materias primas
  fuera del organismo. `js/motor/rutas.js` guardaría entonces cada ruta como en la nota, con las
  cantidades de reactivos y de productos por sustancia.
- **Sustancias en el suelo**, absorción y secreción: lo que desecha un organismo lo aprovecha otro
  (característica C de «Otras características posibles» de [FILOSOFIA.md](../../FILOSOFIA.md)).
- **Capacidad graduable por ruta**, en vez de tenerla o no.
- **Las acciones como rutas:** moverse o criar gastando una sustancia.
- **Tablas con más rutas o más sustancias.** El recuento exacto deja de ser posible por encima de
  unas 28 rutas; habría que estimar con muestras.
