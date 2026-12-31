# Experimento 6: ataque, fotosíntesis y defensa que suman 100

**Característica:** 1, biodiversidad; también la 2, cooperación, por el gen de parentesco
([FILOSOFIA.md](../../FILOSOFIA.md)).

**Estado (2026-12-25): hecho. Motor, tests, herramienta, interfaz y resultados con la base sin
ciclos de luz (ver «Resultados» y «Hallazgos»).** Los experimentos 1-3 siguen dando lo mismo,
número a número. El motor, la herramienta y la interfaz están en `main` desde el 2026-12-24; los
resultados de la base nueva, en la rama `experimento-6`.

La idea es de una nota de 2009 (`DESCRIPCION DE EXPERIMENTOS/Experimento sencillo.txt`, recogida
en [IDEAS.md](../IDEAS.md)):

> Cada individuo tiene 3 variables: capacidad de ataque, capacidad fotosintética y capacidad de
> defensa. Entre las tres tendrán que sumar siempre 100 unidades […]. Un individuo podrá comerse
> a otro sencillamente si su capacidad de ataque es mayor que la capacidad de defensa del otro.

## Preguntas

1. ¿Se alcanza un equilibrio, hay evolución cíclica o el ecosistema se autodestruye?
2. ¿Cómo influye la intensidad de la luz (lo que rinde cada unidad de fotosíntesis)?
3. **Variante 1.** Si las tres cifras no son valores absolutos sino proporciones de la reserva de
   cada organismo (los pequeños son más vulnerables y producen menos), ¿qué cambia?
4. **Variante 2.** Con un gen de parentesco y un umbral por debajo del cual no se ataca, ¿a qué
   grado de parentesco se llega?

## En qué cambia el modelo

Todo lo de [ESPECIFICACION.md](../../ESPECIFICACION.md) sigue igual. Lo nuevo se enciende con el
parámetro `capacidades`; con `capacidades = no` (su valor por defecto) nada de esto interviene,
no se gasta ni un número al azar y el motor hace lo mismo que antes.

### Tres genes que suman 100

Cada organismo tiene tres genes más: `ataque` (A), `fotosintesis` (F) y `defensa` (D). Ninguno es
negativo y siempre `A + F + D = 100`.

**Mutación.** Al nacer una cría se elige al azar una de las tres parejas (A-F, D-F o A-D) y se
pasan `sigmaCapacidades · N(0,1)` unidades de una capacidad a la otra; la tercera no cambia. Si
una de las dos fuera a quedar por debajo de 0, rebota hacia dentro como una bola en una pared
(−3 queda en 3), igual que la fidelidad del experimento 3. Con este rebote, si los tres genes no sirvieran para nada, el reparto acabaría
uniforme sobre todas las combinaciones posibles, con media 33,3 cada uno: lo que se aparte de eso
es selección.

### La luz

En el paso 1 del turno, la energía que da la luz se multiplica por la fotosíntesis:

- `capacidades = absolutas`: recibe `ganancia · F / 100`. Una planta pura (0, 100, 0) recibe lo
  mismo que un organismo de los experimentos anteriores.
- `capacidades = proporcionales` (variante 1): recibe `ganancia · (F / 100) · (E / E₀)`, con `E`
  su reserva al empezar el turno y `E₀ = reservaReferencia`.

Como antes, no puede pasar de su capacidad de almacenamiento.

Con `capacidades = proporcionales` se puede poner un **freno al tamaño**, `costeReserva` (q):
además de los gastos de siempre, cada organismo paga en cada ciclo `q · (E / E₀)²`, con la misma
`E` del principio del turno. La luz crece como la reserva y este gasto como su cuadrado, así que a
partir de cierto tamaño siempre se pierde energía. Con `q = 0`, su valor por defecto, no hay freno.

### El ataque (paso 6b del turno)

Después del salto y antes de reproducirse, cada organismo vivo con `A > 0`:

1. Con probabilidad `frecuenciaAtaque` prueba **una** de las 8 casillas que lo rodean, al azar.
   Si se sale por un polo o está vacía, no pasa nada.
2. Si en ella hay otro organismo (un «encuentro»), y hay gen de parentesco, mira si lo respeta
   (ver más abajo). Si lo respeta, no pasa nada más.
3. Si no, compara su ataque con la defensa del otro:
   - `absolutas`: se lo come si `A > D′` (D′ = la defensa del otro). Estrictamente mayor: con
     `A = D′` no.
   - `proporcionales`: se lo come si `A · E > D′ · E′`, con `E` la reserva del atacante en ese
     momento (ya cobrada la luz y pagados los gastos del turno) y `E′` la del otro.
4. Si se lo come, la presa muere en el acto (muerte por depredación) y el atacante gana
   `aprovechamientoPresa · E′`, sin pasar de su capacidad. El resto se pierde. La presa deja
   libre su casilla en ese instante: nadie más puede encontrársela en ese ciclo.

Atacar no cuesta nada, se gane o se pierda, y el atacante no se cambia de casilla. Lo que cuesta
el ataque es la fotosíntesis a la que se renuncia.

Una presa comida antes de que le tocara actuar en ese ciclo ya no actúa. Una cría puede ser
comida en el mismo ciclo en que nace.

### El gen de parentesco (variante 2, `parentesco = si`)

- Cada organismo lleva una cadena de 32 bits (`parentesco`). A cada cría **le cambia un bit**,
  elegido al azar, respecto de la de su progenitor.
- El **grado de parentesco** entre dos organismos es el número de bits en que difieren sus
  cadenas: un entero de 0 a 32. Entre progenitor y cría es 1; entre hermanos, 2 (0 si les cambió
  el mismo bit); entre abuelo y nieto, 2; entre primos, 4 como mucho. Coincide con los grados
  del parentesco civil mientras no se repitan bits. Dos organismos sin relación difieren en unos
  16 bits (16 ± 2,8), así que la cadena distingue bien a los parientes cercanos y deja de
  distinguir a partir de unas 10-12 generaciones de separación.
- Cada organismo tiene además el gen `umbralParentesco`, un número decimal entre 0 y 33. **No
  ataca a nadie cuyo grado de parentesco con él sea menor que su umbral.** Con umbral 0 ataca a
  todos (también a sus copias exactas); con 0,5, a todos menos a los de grado 0; con 2,5 respeta
  a hijos, padres, hermanos y nietos; con más de 32 no ataca a nadie.
- El umbral muta sumándole `sigmaUmbralParentesco · N(0,1)`, y rebota en 0 y en 33. Sin
  selección acabaría uniforme entre 0 y 33.
- Los organismos sembrados reciben una cadena al azar (no son parientes entre sí) y un umbral
  uniforme entre `umbralParentescoInicialMin` y `umbralParentescoInicialMax`.

### Población inicial y fase de arranque

- Las capacidades de cada organismo sembrado: ataque uniforme entre `ataqueInicialMin` y
  `ataqueInicialMax`, defensa uniforme entre `defensaInicialMin` y `defensaInicialMax`,
  repitiendo el sorteo si suman más de 100; la fotosíntesis es el resto. Con los rangos enteros
  (0-100) el reparto sale uniforme sobre todas las combinaciones.
- **Fase de arranque con reposición** (idea de Juan Luis, 2026-12-24; `poblacionArranque > 0`).
  Al sembrar, la población se completa con organismos al azar (los mismos sorteos que la siembra,
  en casillas libres al azar) hasta `poblacionArranque`. Después, al principio de cada día, si
  hay menos organismos que `poblacionArranque` se vuelve a completar. La comprobación se hace
  en el primer ciclo de cada día (el día 0 incluido), antes de que actúe nadie. Cuando van
  `diasEstablesArranque` comprobaciones seguidas sin que haya hecho falta añadir a nadie, la
  población se mantiene sola: el arranque acaba y ya no se crea ningún organismo más.
  `mundo.arranque.diaFin` es el día de esa última comprobación: si la población nunca baja,
  `diasEstablesArranque − 1`. Mientras dura el
  arranque, quedarse sin organismos no es una extinción. Vale también sin capacidades.

### Contabilidad

Contadores nuevos en `mundo.cont`: `muertesDepredacion`, `encuentros` (intentos de ataque que
encontraron a alguien), `perdonados` (de ellos, los que no se atacaron por parentesco),
`ingresoPresas` (energía ganada comiendo de verdad, ya recortada por la capacidad), `repuestos` (organismos añadidos por el arranque, los
del instante 0 incluidos) y `energiaRepuestos` (la energía con la que entraron). La energía de la
presa va a `energiaMuertos`, como en las demás muertes. El balance queda:

```
energía total = energía sembrada por densidad + energiaRepuestos + ingreso + ingresoPresas
                − gastoFijo − movimiento − reproduccion − recorteCria − energiaMuertos
```

Escalares nuevos del registro, uno por día como los demás: `ataqueMedia`, `fotosintesisMedia`,
`defensaMedia` y `umbralParentescoMedia` (medias de la población en ese momento);
`muertesDepredacion` y `repuestos` (los de ese día); `perdonados` (fracción de los encuentros de
ese día en que no se atacó por parentesco) e `ingresoPresas` (por organismo y ciclo, como el
resto del presupuesto de energía).

### Ampliaciones: cinco opciones más

Propuestas por Juan Luis el 2026-12-24, después de ver los primeros resultados. Todas están
apagadas por defecto y, apagadas, el experimento da lo mismo que antes número a número (los
informes de `resultados/` anteriores a ellas se repiten letra a letra). Se pueden combinar entre
sí y con las variantes 1 y 2.

**Combate al azar** (`combate = azar`; por defecto `determinista`). El ataque ya no lo gana
quien tiene la cifra mayor. El atacante saca un número al azar, uniforme entre 0 y su ataque, y
el atacado otro entre 0 y su defensa; **se lo come si el número del atacante es mayor**. Con
ataque `A` y defensa `D′`, el atacante gana con probabilidad `A / (2·D′)` si `A ≤ D′` y
`1 − D′ / (2·A)` si `A ≥ D′`: con cifras iguales, la mitad de las veces; con un ataque de 5
contra una defensa de 30, una de cada doce. En la variante 1 se sortea igual y luego cada número
se multiplica por la reserva de su dueño. Los dos números se sacan solo cuando el ataque llega a
resolverse (había alguien en la casilla y no se le perdonó por parentesco): primero el del
atacante, luego el del atacado.

**Luz que cambia con los años** (`aniosCambioLuz` mayor que 0; por defecto 0). La energía por
ciclo de luz vale `ganancia` hasta el año `inicioCambioLuz`, pasa **en línea recta** a
`gananciaFinal` a lo largo de `aniosCambioLuz` años y se queda en ese valor. Cambia de un día
para otro, no dentro de un día (se actualiza en el primer ciclo de cada día): el valor del día
`d`, contado desde el principio de la simulación (`diaInicial` no cuenta), es

```
avance = (d / diasPorAnio − inicioCambioLuz) / aniosCambioLuz
luz    = ganancia                                          si avance ≤ 0
       = gananciaFinal                                     si avance ≥ 1
       = ganancia + (gananciaFinal − ganancia) · avance    en otro caso
```

No depende de `capacidades`: vale para cualquier experimento. Es la función `gananciaEnDia(p, d)`
de `js/motor/mundo.js`.

**Dos tipos de ataque** (`tiposAtaque = dos`; por defecto `uno`). Las 100 unidades se reparten
entre cinco cifras: ataque 1 (`ataque`), defensa 1 (`defensa`), ataque 2 (`ataque2`), defensa 2
(`defensa2`) y fotosíntesis. La defensa 1 solo sirve contra el ataque 1 y la 2 contra el 2. Un
organismo intenta atacar si alguno de sus dos ataques es mayor que 0. Cuando el ataque llega a
resolverse (había alguien en la casilla y, mirado el parentesco, no se le perdonó), **se sortea
el tipo**: el 1 con probabilidad `probAtaque1` (por defecto 2/3: el doble de veces que el 2) y,
si no, el 2. Si le toca un tipo en el que su ataque vale 0, es una pelea perdida, no un intento
que no cuenta. Con combate al azar, el tipo se sortea antes que los dos números de la pelea. Con el tipo 1 se compara su `ataque` con la `defensa` del otro;
con el tipo 2, su `ataque2` con la `defensa2` del otro. Lo demás (parentesco, combate al azar,
lo que se gana) es igual. Con un solo tipo, `ataque2` y `defensa2` valen 0 en todos.

**El tipo de ataque lo decide un gen** (`eleccionAtaque = hereditaria`, solo con dos tipos; por
defecto `fija`). Cada organismo lleva el gen `preferenciaAtaque1`, entre 0 y 1: es su propia
probabilidad de usar el ataque 1. En la siembra se sortea uniforme entre 0 y 1; la cría hereda
la del progenitor más `sigmaProbAtaque1 · N(0,1)` (por defecto 0,05), rebotando en 0 y en 1.
`probAtaque1` deja de usarse. (Sin esta opción el gen no interviene en nada; cada organismo lo
lleva igualmente, con el valor de `probAtaque1` del momento en que se le colocó.)

**Característica sin efecto** (`caracteristicaNeutra = si`; por defecto `no`). Una cifra más,
`neutra`, que entra en el reparto de las 100 unidades y no hace nada: ni da energía, ni ataca, ni
defiende. Muta exactamente igual que las demás. Sirve de vara de medir: una cifra inútil no se
queda en 0, porque la mutación la repone sin parar y la selección solo la recorta por lo que
quita a las cifras útiles. **Si el ataque queda al mismo nivel que ella, es que el ataque se
mantiene solo por mutación; si queda por encima, es que atacar da ventaja.** Sin ella, `neutra`
vale 0 en todos.

Con más cifras, la **mutación** sigue la misma regla: se elige al azar una pareja entre todas las
cifras que haya (3 parejas con tres cifras, 6 con cuatro, 10 con cinco, 15 con seis) y se pasan
`sigmaCapacidades · N(0,1)` unidades de una a la otra, con rebote. Cada cifra entra en 2 de cada
`k` mutaciones si hay `k` cifras: con más cifras, cada una muta menos a menudo, así que los
niveles no se pueden comparar sin más entre repartos con distinto número de cifras. Sin
selección, la media de cada cifra sería 100 / `k`. La **siembra** sortea cada cifra nueva uniforme
entre 0 y 100 (detrás de ataque y defensa, en el orden ataque 2, defensa 2, sin efecto) y repite
el sorteo entero si entre todas pasan de 100; la fotosíntesis es siempre lo que falta hasta 100.

Contabilidad añadida en `mundo.cont`: `peleasTipo2` (ataques resueltos con el tipo 2) y
`muertesTipo2` (comidos por un ataque 2). Los ataques resueltos en total son
`encuentros − perdonados`, y los del tipo 1, la diferencia.

### Parámetros nuevos

| Parámetro | Por defecto | Qué es |
|---|---|---|
| `capacidades` | `no` | `no`, `absolutas` o `proporcionales` |
| `frecuenciaAtaque` | 0,05 | probabilidad por ciclo de probar una casilla vecina |
| `aprovechamientoPresa` | 0,5 | fracción de la energía de la presa que gana quien se la come |
| `reservaReferencia` | 100 | `E₀` de la variante 1 |
| `costeReserva` | 0 | `q`, el freno del tamaño en la variante 1: gasto extra por ciclo de `q · (E / E₀)²` (0 = sin freno) |
| `sigmaCapacidades` | 2 | desviación de la mutación del reparto, en unidades |
| `parentesco` | `no` | `si` enciende el gen de parentesco |
| `sigmaUmbralParentesco` | 0,5 | desviación de la mutación del umbral |
| `ataqueInicialMin/Max`, `defensaInicialMin/Max` | 0 y 100 | rangos de la siembra |
| `umbralParentescoInicialMin/Max` | 0 y 33 | rango del umbral en la siembra |
| `poblacionArranque` | 0 | población que mantiene la fase de arranque (0 = sin arranque) |
| `diasEstablesArranque` | 30 | días seguidos sin reponer para dar el arranque por acabado |
| `combate` | `determinista` | `azar`: el ataque se resuelve con un sorteo |
| `aniosCambioLuz` | 0 | años que dura el cambio de luz (0 = la luz no cambia) |
| `inicioCambioLuz` | 0 | año en que empieza el cambio |
| `gananciaFinal` | 2,4 | energía por ciclo de luz al acabar el cambio |
| `tiposAtaque` | `uno` | `dos`: dos ataques, cada uno con su defensa |
| `probAtaque1` | 2/3 | probabilidad de usar el ataque 1, igual para todos |
| `eleccionAtaque` | `fija` | `hereditaria`: esa probabilidad es un gen de cada organismo |
| `sigmaProbAtaque1` | 0,05 | desviación de la mutación de ese gen |
| `caracteristicaNeutra` | `no` | `si`: una cifra más en el reparto, sin efecto |

### Decisiones

| Decisión | Quién | Por qué |
|---|---|---|
| Las tres cifras suman 100; se come si ataque > defensa; variantes 1 y 2 | Juan Luis, nota de 2009 | Es el experimento |
| Fase de arranque: se repone hasta una población fija hasta que se mantiene sola | Juan Luis, 2026-12-24 | Que el ecosistema eche a andar desde organismos al azar |
| El umbral de parentesco es decimal aunque el grado sea entero | Juan Luis, 2026-12-24 | Que pueda mutar poco a poco |
| Mapa en color: rojo = ataque, verde = fotosíntesis, azul = defensa | Juan Luis, 2026-12-24 | Ver los tipos de organismo de un vistazo |
| Se ataca a una casilla vecina al azar, con una probabilidad por ciclo | Claude, revisable | El motor ya sondea así una casilla para criar; la probabilidad regula el ritmo de la caza |
| Atacar no cuesta energía | Claude, revisable | La nota solo pone el coste en el reparto de las 100 unidades |
| Quien come gana la mitad de la reserva de la presa | Claude, revisable | Es un parámetro |
| La mutación pasa unidades de una capacidad a otra, con rebote | Claude, revisable | Mantiene la suma exacta y da una referencia neutra clara (33,3 cada una) |
| Parentesco = bits distintos de una cadena de 32 bits; un bit cambia en cada nacimiento | Nota de 2009; los 32 bits, Claude | Así el grado coincide con el del parentesco civil entre parientes cercanos |
| «Población estable» = 30 días seguidos sin reponer; se comprueba una vez al día | Claude, revisable | Mismo criterio diario que la reposición del experimento 4; los sembrados aguantan hasta 4 días sin comer, y 30 lo supera de sobra |
| En la variante 1 el ataque y la defensa se comparan sin `E₀` (se simplifica) | Claude | `A·E/E₀ > D′·E′/E₀` equivale a `A·E > D′·E′` |
| Combate al azar, luz que cambia, dos tipos de ataque (el 1 el doble de veces), gen que elige el tipo y característica sin efecto | Juan Luis, 2026-12-24 | Son las cinco pruebas que propuso tras ver los primeros resultados |
| La luz cambia en línea recta entre dos valores, con un año de inicio y una duración | Claude, revisable | Lo más sencillo que permite subir y bajar; el ritmo se elige con la duración |
| El tipo de ataque se sortea cuando el ataque llega a resolverse, no antes | Claude | Así el sorteo no depende de si la casilla estaba vacía |
| La preferencia por el ataque 1 se siembra uniforme entre 0 y 1 y muta con σ = 0,05 | Claude, revisable | Sin sesgo de partida; es un parámetro |
| Con más cifras, la mutación elige una pareja al azar entre todas | Claude, revisable | Es la misma regla de siempre; todas las cifras quedan en igualdad de condiciones, que es lo que hace falta para comparar el ataque con la cifra sin efecto |
| La base no tiene ciclos de luz: ni día y noche, ni estaciones, ni latitud (`modoLuz = uniforme`). Lo demás se queda como estaba | Juan Luis, 2026-12-24 | En este experimento no hacen falta; cada casilla recibe en cada ciclo la mitad de `ganancia`, lo mismo al día que antes en el ecuador |
| La velocidad no entra en el reparto de las 100 unidades | Juan Luis, 2026-12-24 | Queda apuntada en `experimentos/IDEAS.md` como posibilidad para más adelante |
| Base sin estaciones (`inclinacion = 0`) y solo errantes | Claude, revisable | Que lo único que actúe sea el reparto; con estaciones es una variante a un `clave=valor` |
| Freno de la variante 1: que el gasto por seguir vivo crezca más deprisa que la reserva | Juan Luis, 2026-12-25 | Sin freno, la luz da `0,012 · E` por ciclo (luz 4, F 60) y guardar esa reserva cuesta `0,00002 · E`: crecer rinde unas 600 veces lo que cuesta y la reserva no para. Sustituye al freno que había apuntado Claude ese mismo día y que no se llegó a programar: que la luz no pasara de la que cae en la casilla, con `mín(1, E / E₀)` en vez de `E / E₀` |
| La fórmula del freno: `costeReserva · (E / E₀)²` de más por ciclo, solo con `capacidades = proporcionales` y apagado por defecto | Propuesta por Claude y aceptada por Juan Luis, 2026-12-25 | El cuadrado es lo más sencillo que crece más deprisa que la luz. Con un parámetro propio, los demás experimentos y los informes ya hechos no cambian |

## Cómo repetirlo

**En la app:** selector «Experimento» → «6 · Ataque, fotosíntesis y defensa». El mapa pasa al
modo de color RGB (rojo = ataque, verde = fotosíntesis, azul = defensa, salvo que se elijan
otras capacidades junto al triángulo de la leyenda) y la pestaña
«Capacidades» enseña las medias, las muertes por causa y el triángulo de la población.

**Sin interfaz**, con `herramientas/capacidades.mjs`. El `parametros.json` de esta carpeta es la
base: tablero de 128 × 64, sin ciclos de luz (`modoLuz = uniforme`), solo errantes, `capacidades = absolutas`,
`ganancia = 4`, sin siembra por densidad y arranque con 500 organismos. Casi todo se ha hecho en
un tablero de 64 × 32 (cuatro veces más rápido), con el arranque a 125 para mantener la misma
densidad:

```
P=experimentos/06-ataque-fotosintesis-defensa/parametros.json
PEQ="columnas=64 filas=32 poblacionArranque=125"
COMUN="--parametros $P --hilos 6 --semillas 1,2,3,4,5,6 --anios 40 --muestra 10 --media 10"
LARGO="--parametros $P --hilos 6 --semillas 1,2,3,4,5,6 --anios 110 --muestra 10 --media 10"
```

**Ojo con `zsh`** (la terminal por defecto de macOS): no parte `$PEQ`, `$COMUN` ni `$LARGO` en
palabras, la herramienta recibe un solo argumento que no entiende y **simula el tablero grande
sin avisar**. Hay que ejecutar las órdenes en `bash`, o escribir antes `setopt shwordsplit`. La
cabecera del informe dice el tablero que se ha simulado de verdad: conviene mirarla.

| Nº | Orden | Salida en `resultados/` |
|---|---|---|
| 1 | `node herramientas/capacidades.mjs $COMUN $PEQ ganancia=G`, con G = 2.4, 3, 4, 6, 10 y 20 | `luz-gG.txt` |
| 2 | `node herramientas/capacidades.mjs $COMUN $PEQ mortalidad=3.5e-5` | `mortalidad-x10-g4.txt` |
| 3 | `node herramientas/capacidades.mjs --parametros $P --hilos 6 --semillas 1,2,3,4 --anios 40 --muestra 10 --media 10 --salida tablero-grande-g4.csv` | `tablero-grande-g4.txt` y `.csv` |
| 4 | `node herramientas/capacidades.mjs --parametros $P --hilos 6 --semillas 1,2,3,4,5,6 --anios 5 --muestra 10 --media 1 --salida proporcionales-g4.csv $PEQ capacidades=proporcionales` | `proporcionales-g4.txt` y `.csv` |
| 5 | la 4 con `frecuenciaAtaque=0` (y `--salida proporcionales-sin-ataque-g4.csv`) | `proporcionales-sin-ataque-g4.txt` y `.csv` |
| 6 | `node herramientas/capacidades.mjs $COMUN $PEQ parentesco=si` y lo mismo con `ganancia=10` | `parentesco-g4.txt`, `parentesco-g10.txt` |
| 7 | `node herramientas/capacidades.mjs $COMUN $PEQ caracteristicaNeutra=si`, y lo mismo con `ganancia=` 3, 10 y 20 | `neutra-g4.txt`, `neutra-gG.txt` |
| 8 | la 7 (luz 4) con `frecuenciaAtaque=0`: control en que el ataque tampoco sirve para nada | `neutra-sin-ataque-g4.txt` |
| 9 | `node herramientas/capacidades.mjs $COMUN $PEQ combate=azar`, y lo mismo con `ganancia=10` y con `caracteristicaNeutra=si` (luz 4) | `azar-g4.txt`, `azar-g10.txt`, `azar-neutra-g4.txt` |
| 10 | `node herramientas/capacidades.mjs $COMUN $PEQ tiposAtaque=dos`, y lo mismo con `ganancia=10` y con `caracteristicaNeutra=si` (luz 4) | `dos-tipos-g4.txt`, `dos-tipos-g10.txt`, `dos-tipos-neutra-g4.txt` |
| 11 | la 10 con `eleccionAtaque=hereditaria` (luz 4 y luz 10) | `dos-tipos-gen-g4.txt`, `dos-tipos-gen-g10.txt` |
| 12 | `node herramientas/capacidades.mjs $LARGO $PEQ ganancia=20 gananciaFinal=2 inicioCambioLuz=20 aniosCambioLuz=80 --salida luz-baja-20a2.csv` | `luz-baja-20a2.txt` y `.csv` |
| 13 | `node herramientas/capacidades.mjs $LARGO $PEQ ganancia=3 gananciaFinal=20 inicioCambioLuz=20 aniosCambioLuz=80 --salida luz-sube-3a20.csv` | `luz-sube-3a20.txt` y `.csv` |
| 14 | `node herramientas/capacidades.mjs --parametros $P --hilos 6 --semillas 101,102,103,104,105,106 --anios 20 --muestra 10 --media 5 --salida freno-calibrado-qQ.csv $PEQ capacidades=proporcionales costeReserva=Q`, con Q = 0.01, 0.04 y 0.16 | `freno-calibrado-qQ.txt` y `.csv` |
| 15 | `node herramientas/capacidades.mjs $COMUN --salida proporcionales-freno-g4.csv $PEQ capacidades=proporcionales costeReserva=0.04` | `proporcionales-freno-g4.txt` y `.csv` |
| 16 | la 15 con `frecuenciaAtaque=0` (y `--salida proporcionales-freno-sin-ataque-g4.csv`) | `proporcionales-freno-sin-ataque-g4.txt` y `.csv` |

En un portátil de 2024, con el ordenador ocupado en otras cosas, cada orden de 40 años tardó
unos 5-6 minutos; la 12 y la 13 (110 años), 13-16; la 3, unos 20, y la 4 y la 5, medio minuto. La
15 y la 16, con 3 hilos y prioridad mínima, 11-13. Los
informes llevan en la cabecera todos los parámetros con que se obtuvieron.

Cómo leer los informes: «parejas comestibles» es la fracción de parejas de vecinos en que uno
podría comerse al otro (sin contar el parentesco); dice si hay paz porque nadie puede o porque
nadie quiere. Los tipos son solo una ayuda para leer: «planta» si F ≥ 80, «cazador» si A es la
mayor, «acorazado» si D es la mayor y «mixto» en otro caso. La etiqueta final de cada semilla
es «equilibrio» si la A media se mueve menos de 1 unidad (desviación típica en el tiempo) y la
población menos de un 10 %, «ciclos» si la autocorrelación tiene un máximo claro, y «oscilación
irregular» en otro caso. **El corte de 1 unidad se fijó después de ver las primeras
ejecuciones**: antes era un 5 % de la propia A media, que con una A media de 5 llamaba
oscilación a una deriva de medio punto. Con la luz cambiando (órdenes 12 y 13) la etiqueta no
sirve: la A media tiene tendencia y sale «oscilación irregular». Con combate al azar, «parejas
comestibles» se sigue contando con la regla determinista (A > D′), así que no dice quién puede
comerse a quién. Con las opciones nuevas encendidas el informe añade sus propios apartados: el
reparto con las cifras añadidas, el ataque frente a la característica sin efecto, las peleas,
los dos tipos de ataque y la evolución con la luz, cada uno con su explicación en el propio
informe.

## Resultados

Desde el 2026-12-24 la base no tiene ciclos de luz (`modoLuz = uniforme`). Todo lo de este
apartado se obtuvo con esa base; lo que se obtuvo antes, con día y noche, está resumido al final
(«La base anterior, con día y noche»), con su texto completo.

Todas las cifras son medias de los últimos 10 años de 40, en el tablero de 64 × 32 y con 6
semillas, salvo que se diga otra cosa. Entre paréntesis, el intervalo entre semillas. Cada
apartado dice de qué informes de `resultados/` sale.

### La luz (orden 1, `luz-gG.txt`)

| `ganancia` | Fin del arranque | Repuestos por semilla | A | F | D | Muertes por depredación, por organismo y año | Parejas comestibles |
|---|---|---|---|---|---|---|---|
| 2,4 | no acaba en 40 años | unos 675 000 | — | — | — | 45 a 46 | 61 % |
| 3 | día 53 a 85 | 597 a 1 758 | 4,4 | 75,6 | 20,0 | 0,035 a 0,24 | 0,0035 % a 0,025 % |
| 4 | día 35 a 40 | 120 a 268 | 6,42 | 63,8 | 29,7 | 0,020 a 0,079 | 0,002 % a 0,009 % |
| 6 | día 29 a 33 | 0 a 53 | 8,06 | 50,5 | 41,4 | 0,002 a 0,014 | hasta el 0,0014 % |
| 10 | día 29 (no hizo falta reponer) | 0 | 10,1 | 41,4 | 48,5 | 0,004 a 0,009 | hasta el 0,001 % |
| 20 | día 29 (no hizo falta reponer) | 0 | 12,4 | 32,8 | 54,8 | 0,003 a 0,016 | hasta el 0,002 % |

- Con `ganancia = 2,4` (la de los experimentos 1-3) ninguna población se mantiene sola: a los
  40 años quedan entre 73 y 85 organismos y se han repuesto unos 675 000 en cada semilla. Esa
  población, renovada sin parar con organismos al azar, tiene mucho ataque (A 25,8, F 46,7,
  D 27,5), el 61 % de las parejas de vecinos son comestibles y hay 46 muertes por depredación
  por organismo y año. Con esa luz solo cubre su mantenimiento con la luz quien tenga F > 83
  (hace falta `ganancia/2 · F/100 > mantenimiento = 1`).
- De 3 en adelante el tablero se llena (2 047 o 2 048 organismos en las 2 048 casillas, en las
  30 ejecuciones) y la depredación casi desaparece.
- Ninguna de las 30 se extingue ni tiene ciclos (la autocorrelación de la A media y de la
  población no tiene ningún máximo claro). Etiquetas: «equilibrio» en 29 y «oscilación
  irregular» en 1 (luz 20, semilla 5: la A media se mueve 1,16 unidades).
- Con más luz cambian los tipos. Con luz 3, entre el 14 % y el 18 % son plantas (F ≥ 80); con
  luz 4, entre el 0,3 % y el 1 %; de 6 en adelante, casi ninguno. Los acorazados (D la mayor)
  son del 24 % al 34 % con luz 6, del 57 % al 75 % con luz 10 y del 79 % al 91 % con luz 20.
  Cazadores (A la mayor), nunca más del 0,2 %.

### ¿Sirve el ataque? La característica sin efecto (órdenes 7 y 8)

| Informe | Luz | A | Sin efecto | A − sin efecto | D | F |
|---|---|---|---|---|---|---|
| `neutra-g3` | 3 | 3,66 | 3,72 | −0,06 ± 0,06 | 17,6 | 75,0 |
| `neutra-g4` | 4 | 5,18 | 5,03 | 0,15 ± 0,19 | 27,1 | 62,7 |
| `neutra-g10` | 10 | 8,29 | 6,95 | 1,34 ± 0,36 | 45,1 | 39,6 |
| `neutra-g20` | 20 | 14,0 | 8,38 | 5,64 ± 1,4 | 50,0 | 27,6 |
| `neutra-sin-ataque-g4` | 4, sin ataques | 7,59 | 9,16 | −1,57 ± 1,7 | 7,39 | 75,9 |
| `azar-neutra-g4` | 4, combate al azar | 3,84 | 2,66 | 1,18 ± 0,015 | 32,1 | 61,4 |

«A − sin efecto» es la media de las diferencias de cada semilla ± su error típico (desviación
entre semillas, con n − 1, partida por √6). **Los informes `.txt` dan un error un 9 % menor**:
dividen la varianza por n y no por n − 1. Corregido aquí el 26-12-2026
(`herramientas/recalcula-auditoria.mjs`).

- Con luz 3 y 4 el ataque queda al nivel de la cifra sin efecto: la diferencia no se distingue
  de 0 y cambia de signo de una semilla a otra (de −0,27 a 0,08 con luz 3; de −0,48 a 0,76 con
  luz 4). La defensa, en cambio, queda muy por encima (17,6 y 27,1 frente a 3,7 y 5,0).
- Con luz 10 y 20 el ataque queda por encima en las 12 semillas: de 0,42 a 2,42 unidades con
  luz 10 y de 2,31 a 11,4 con luz 20.
- El nivel de la cifra sin efecto sube con la luz: 3,7, 5,0, 7,0 y 8,4.
- En el control sin ataques (`frecuenciaAtaque = 0`) las tres cifras que no sirven (A, D y la
  sin efecto) quedan entre 5,2 y 13,4 según la semilla, con mucha diferencia entre semillas; la
  F, entre 71 y 83, y las plantas son del 16 % al 66 %. Nadie se come a nadie, y entre el 46 % y
  el 78 % de las parejas de vecinos serían comestibles.
- Con la cifra sin efecto hay menos ataque que sin ella (5,18 frente a 6,42 con luz 4): con
  cuatro cifras cada una muta menos a menudo (ver «Cuántas cifras hay en el reparto»).

### Combate al azar (orden 9)

| | Luz 4 (`azar-g4`) | Luz 10 (`azar-g10`) | Luz 4 con cifra sin efecto (`azar-neutra-g4`) |
|---|---|---|---|
| A / F / D | 4,66 / 62,6 / 32,8 | 6,30 / 31,6 / 62,1 | 3,84 / 61,4 / 32,1 (sin efecto 2,66) |
| Lo mismo con combate determinista (`luz-g4`, `luz-g10`, `neutra-g4`) | 6,42 / 63,8 / 29,7 | 10,1 / 41,4 / 48,5 | 5,18 / 62,7 / 27,1 (sin efecto 5,03) |
| Muertes por depredación, por organismo y año | 126 a 127 | 89 a 91 | 105 a 107 |
| Ataques resueltos que acaban en presa | 7,3 % a 7,4 % | 5,1 % a 5,3 % | 6,1 % a 6,2 % |
| Ocupación del tablero | 98,9 % a 99,6 % | 99,6 % a 99,8 % | 99,3 % a 99,8 % |

- La depredación no se apaga nunca, pero tampoco hay ciclos: «equilibrio» en las 18
  ejecuciones. Con luz 4 hay 126 muertes por depredación por organismo y año, unas mil veces más
  que las muertes por `mortalidad` (0,12), y un organismo vive de media menos de 3 días.
- Las seis semillas salen casi iguales (con luz 4, A entre 4,64 y 4,67).
- Aquí el ataque sí se selecciona: queda 1,18 ± 0,015 por encima de la cifra sin efecto (de 1,11 a
  1,21 en las seis semillas).
- Y, aun así, hay menos ataque que con el combate determinista, porque **todas** las cifras que
  no sirven quedan más bajas: la cifra sin efecto, en 2,66 frente a 5,03. Explicación probable
  (Claude, sin comprobar): hay muchísimas más muertes que dependen del reparto (126 por
  organismo y año frente a 0,04), así que la selección sobre él es mucho más fuerte que en la paz
  armada y deja menos puntos inútiles.
- Hay más defensa que con el combate determinista: 32,8 frente a 29,7 con luz 4, y 62,1 frente
  a 48,5 con luz 10.
- Los éxitos cuadran con la regla del sorteo: con A 4,66 y D 32,8, `A / (2·D)` da un 7,1 %.

### Dos tipos de ataque (órdenes 10 y 11)

| | Luz 4 | Luz 10 | Luz 4 con cifra sin efecto | Gen, luz 4 | Gen, luz 10 |
|---|---|---|---|---|---|
| Informe | `dos-tipos-g4` | `dos-tipos-g10` | `dos-tipos-neutra-g4` | `dos-tipos-gen-g4` | `dos-tipos-gen-g10` |
| A1 / A2 | 3,51 / 3,66 | 5,57 / 6,0 | 3,12 / 3,21 | 3,53 / 3,63 | 5,74 / 5,37 |
| D1 / D2 | 17,8 / 18,0 | 29,3 / 29,5 | 16,8 / 16,8 | 18,0 / 17,6 | 30,4 / 28,3 |
| F | 57,1 | 29,6 | 57,1 (sin efecto 2,96) | 57,3 | 30,2 |
| Peleas con el ataque 2 | 33,3 % | 33,3 % | 33,3 % | 33,8 % a 53,0 % | 35,7 % a 53,3 % |
| Comidos por el ataque 2 (media de las semillas) | 27,5 % a 64,9 % (47,6 %) | 15,5 % a 82,4 % (49,2 %) | 25,0 % a 72,6 % (40,4 %) | 36,4 % a 59,9 % (47,5 %) | 11,2 % a 87,2 % (57,6 %) |
| Muertes por depredación, por organismo y año | 0,08 a 0,27 | 0,02 a 0,13 | 0,11 a 0,33 | 0,08 a 0,41 | 0,04 a 0,27 |
| Preferencia media por el ataque 1 | — | — | — | 0,56 (0,47 a 0,66) | 0,54 (0,47 a 0,64) |

- Las dos defensas no se distinguen aunque el ataque 1 se use el doble que el 2: 17,8 y 18,0 con
  luz 4 (diferencia −0,2; intervalo del 95 %, de −1,4 a 1,0); 29,3 y 29,5 con luz 10 (de −3,1 a
  2,8).
- Defenderse de dos ataques cuesta fotosíntesis: las dos defensas suman 35,8 con luz 4 (29,7
  con un solo tipo) y 58,8 con luz 10 (48,5), y la F baja de 63,8 a 57,1 y de 41,4 a 29,6.
- Los dos ataques quedan al nivel de la cifra sin efecto o muy poco por encima (luz 4): A1 − sin
  efecto = 0,16 ± 0,10 y A2 − sin efecto = 0,25 ± 0,11. Paz armada otra vez: en todas las
  ejecuciones, entre el 99,5 % y el 100 % de los organismos no tiene ningún ataque que supere la
  mediana de la defensa de ese tipo.
- Las muertes por cada tipo varían mucho de una semilla a otra, porque hay muy pocas (menos de
  0,5 por organismo y año). De media, el ataque 2 causa la mitad de las muertes (47,6 % y
  49,2 %) aunque se use en un tercio de las peleas, y por pelea acierta más que el 1 en 10 de las
  12 semillas de las dos primeras columnas. Sin explicar.
- La correlación entre el ataque 1 y el 2 de cada organismo es un poco negativa en todas las
  ejecuciones (de −0,055 a −0,21). No basta para hablar de especialistas: la suma fija y la
  mutación, que pasa unidades de una cifra a otra, ya la hacen negativa.
- Cuando la preferencia es un gen, se queda cerca de 0,5, que es la media de la siembra y a la
  que llevaría la mutación sin selección. Con tan poca depredación no hay presión sobre ella.

### La luz que cambia (órdenes 12 y 13)

La luz cambia en línea recta entre los años 20 y 100: de 20 a 2 en `luz-baja-20a2` y de 3 a 20 en
`luz-sube-3a20`, unas 0,2 unidades al año. La tabla compara el reparto medio de un tramo de 5,5
años de la tabla «Evolución con la luz» de cada informe con el que se alcanza con esa luz fija
desde el azar (`luz-gG`, años 30-40). En cada casilla, A / F / D.

| Luz | Luz fija desde el azar | Bajando: tramo (luz media) | Subiendo: tramo (luz media) |
|---|---|---|---|
| ≈ 3 | 4,4 / 75,6 / 20,0 | años 93,5-99 (2,84): 3,73 / 74,6 / 21,7 | años 16,5-22 (3,08): 4,38 / 75,7 / 20,0 |
| ≈ 4 | 6,42 / 63,8 / 29,7 | años 88-93,5 (4,08): 6,98 / 56,1 / 36,9 | años 22-27,5 (4,01): 4,38 / 71,9 / 23,7 |
| ≈ 6 | 8,06 / 50,5 / 41,4 | años 77-82,5 (6,55): 9,68 / 43,2 / 47,1 | años 33-38,5 (6,35): 5,38 / 57,5 / 37,1 |
| ≈ 10 | 10,1 / 41,4 / 48,5 | años 60,5-66 (10,3): 11,3 / 37,3 / 51,4 | años 49,5-55 (9,86): 7,32 / 54,9 / 37,8 |
| 20 | 12,4 / 32,8 / 54,8 | años 5,5-11 (20): 13,4 / 32,5 / 54,0 | años 105-110 (20): 10,4 / 43,6 / 46,0 |

- **El reparto va con retraso en los dos sentidos.** Al bajar la luz, la F queda por debajo de
  la que se alcanza con la luz fija (37,3 frente a 41,4 con luz 10; 56,1 frente a 63,8 con
  luz 4); al subir, por encima (54,9 frente a 41,4 con luz 10).
- **Al subir, el retraso no se recupera.** En los diez años después de que la luz llegue a 20,
  la F media es 43,8 (de 41,5 a 50,0 según la semilla), cuando con luz 20 desde el principio
  queda en 32,8, y apenas baja ya.
- **Al subir, el cambio va a saltos.** En cada semilla hay uno o dos brotes de depredación, de
  uno a tres años, cuando la luz pasa de 3,8 a 6 (entre los años 23 y 33). En el año más fuerte
  de cada brote hay de 7 a 16 muertes por organismo, cuando en los cinco años de antes del primero
  no había más de 0,5 en ninguno. En cada brote la F baja de 9 a 19 puntos (del final del año
  anterior al final del último año del brote). Después, salvo un año (semilla 1, año 85: 1,2 muertes por
  organismo), ninguno pasa de una muerte por organismo, y la F baja despacio. (Sumando por años
  las muestras de `luz-sube-3a20.csv`; los años se cuentan desde 0.)
- **Al bajar, no hay brotes**: pasado el arranque, la depredación queda por debajo de 0,03
  muertes por organismo y año, de media en cada tramo, desde el año 5,5 hasta el 93,5.
- **Una población ya formada aguanta con menos luz de la que necesita para arrancar.** Con luz
  2,4 fija no arranca desde el azar, pero con la luz bajando el tablero sigue lleno en las seis
  semillas cuando la luz pasa por 2,43 (año 98,1: de 2 043 a 2 047 organismos). La población
  empieza a caer hacia 2,35 (en el año 99,4, con luz 2,13, quedan de 473 a 873) y se extingue en las seis
  entre los años 99,8 y 100,0, con la luz entre 2,03 y 2,00.
- **Ese final es el límite físico.** Con `mantenimiento = 1` por ciclo, un organismo solo cubre
  gastos con la luz si `ganancia/2 · F/100 > 1` (más lo que gasta por capacidad y por moverse),
  o sea, si F > 200 / luz: 83 con luz 2,4, 91 con 2,2 y 100 con 2. Mientras la población cae, la
  F media va justo por encima de ese mínimo (de 89,2 a 89,7 con luz 2,28, cuando hace falta 87,8;
  de 94,4 a 94,8 con luz 2,13, cuando hace falta 94,1; `luz-baja-20a2.csv`), y se extingue
  cuando ya no puede subir más.
- Los primeros 20 años de `luz-sube-3a20` son la misma simulación que `luz-g3` (mismas semillas y
  misma luz hasta entonces), y salen el mismo fin del arranque y los mismos repuestos; los de
  `luz-baja-20a2` son la de `luz-g20`.
- Las etiquetas del final del informe no sirven aquí: con la luz cambiando, la A media tiene
  tendencia, y por eso las seis semillas de la luz que sube salen «oscilación irregular».

### Más muerte al azar (orden 2, `mortalidad-x10-g4`)

Con diez veces más muerte al azar (`mortalidad = 3,5e-5`) el reparto es casi el de la base:
A 6,13, F 65,8, D 28,1. La depredación crece casi en la misma proporción que la mortalidad: de
0,039 a 0,36 muertes por organismo y año de media entre semillas (de 0,27 a 0,62; en la base, de
0,020 a 0,079), con entre el 0,8 % y el 1,6 % de plantas. «Equilibrio» en las seis.

### Tablero de 128 × 64 (orden 3, `tablero-grande-g4`; 4 semillas)

El reparto es el mismo que en el tablero pequeño (A 6,14, F 63,9, D 30,0), y la depredación se
apaga igual de pronto. Muertes por depredación al año en todo el tablero (8 192 organismos),
sumando las muestras de `tablero-grande-g4.csv`, con los años contados desde 0:

| Semilla | Año 0 | Año 1 | Menos de 1 000 al año desde | Después, cada año | Años con más de 1 000 después |
|---|---|---|---|---|---|
| 1 | 242 516 | 65 515 | el año 5 | 116 a 550 | 28 (1 860) y 33 (4 616) |
| 2 | 274 858 | 20 380 | el año 5 | 78 a 995 | 34 (1 692) y 35 (6 059) |
| 3 | 211 725 | 39 615 | el año 3 | 62 a 321 | ninguno |
| 4 | 188 642 | 27 283 | el año 4 | 91 a 399 | ninguno |

En los últimos 10 años, de 0,020 a 0,114 muertes por organismo y año. El brote más fuerte (semilla
2, año 35) es de 0,74 por organismo, y se apaga al año siguiente. Por organismo hay 1,3 veces la
depredación del tablero pequeño, pero con 4 semillas frente a 6 el intervalo va de 0,35 a 4,9.

### Variante 1: cifras proporcionales a la reserva (órdenes 4 y 5; 5 años)

- **Con ataques**, la reserva media acaba el quinto año entre 6,0 · 10⁹ y 1,4 · 10¹² en las seis
  semillas (al final del primero ya estaba entre 6,5 · 10⁴ y 1,5 · 10⁷), y la velocidad media
  cae por debajo de 10⁻⁴. La depredación sigue viva: entre 20 y 89 muertes por organismo y año
  en el último año, con entre el 2,2 % y el 10 % de parejas comestibles.
- **Sin ataques** (`frecuenciaAtaque = 0`), la reserva media se queda entre 498 y 1 530, sin
  tendencia, los cinco años, y la velocidad media entre 0,11 y 0,18.
- Por eso esta variante solo se ha simulado 5 años: con ataques las cifras crecen sin límite.
  (Sale de `proporcionales-g4.csv` y `proporcionales-sin-ataque-g4.csv`, última muestra de cada
  año.)

### Variante 1 con freno del tamaño (órdenes 14, 15 y 16)

**Calibración** (orden 14: semillas 101-106, distintas de las del experimento; 20 años). El
criterio se fijó antes de simular: en ninguna de las seis semillas la reserva media de los años
16-20 podía superar en más de un 10 % la de los años 11-15, y ninguna podía extinguirse. Si valían
varios valores, se tomaba 0,04. Valieron los tres:

| `costeReserva` | Reserva media (años 16-20) | Cambio respecto a los años 11-15 | A | F | D | Muertes por organismo y año |
|---|---|---|---|---|---|---|
| 0,01 | 8 600 a 10 100 | −1,0 % a +1,5 % | 6,93 | 51,8 | 41,3 | 0,24 a 0,34 |
| **0,04** | 2 220 a 2 590 | −1,2 % a +1,0 % | 6,35 | 55,6 | 38,0 | 0,20 a 0,38 |
| 0,16 | 659 a 721 | −1,6 % a +1,3 % | 4,64 | 64,7 | 30,7 | 0,23 a 0,66 |

**Con `costeReserva = 0,04`** (semillas 1-6; 40 años; medias de los últimos 10):

| | Con ataques (`proporcionales-freno-g4`) | Sin ataques (`proporcionales-freno-sin-ataque-g4`) |
|---|---|---|
| Reserva media | 2 380 a 2 590 | 743 a 1 580 |
| Cambio respecto a los 10 años anteriores | −1,0 % a +2,5 % | −4,4 % a +14,6 % |
| Ataque / fotosíntesis / defensa | 5,78 / 56,0 / 38,2 | 8,89 / 79,1 / 12,1 |
| Fotosíntesis, según la semilla | 53,8 a 57,8 | 61,0 a 86,5 |
| Velocidad media | 0,040 a 0,046 | 0,094 a 0,15 |
| Muertes por depredación, por organismo y año | 0,19 a 0,32 | 0 |
| Etiqueta | 6 de 6 «equilibrio» | 6 de 6 «equilibrio» |

- **Con ataques, el tamaño se para enseguida.** En el segundo año la reserva media ya está entre
  el 88 % y el 108 % de la de los últimos 10.
- **Viven pegados al techo.** El techo de un organismo solo es la reserva a la que la luz que
  recibe iguala lo que gasta: con `r = E / E₀`, la mayor solución de `2 · (F/100) · r − 1 − q · r² = 0`
  (luz 4, sin contar el gasto de la capacidad ni el de moverse). Con la F media de cada semilla,
  la reserva media es el 90-93 % de ese techo con ataques, y solo el 17-39 % sin ellos.
- **La depredación se apaga.** De 50-102 muertes por organismo en el primer año a 0,19-0,32 al
  año en los últimos 10, con menos del 0,04 % de parejas comestibles.
- **Sin ataques, la reserva no está quieta del todo.** En las semillas 2 a 5 sigue subiendo a los
  40 años (la 3, un 14,6 % de una década a la siguiente); en la 1 y la 6 baja. Todas quedan
  muy por debajo del techo.

### Variante 2: gen de parentesco (orden 6)

| | Luz 4 (`parentesco-g4`) | Luz 10 (`parentesco-g10`) | Sin selección |
|---|---|---|---|
| Umbral medio | 15,2 (8,7 a 22,1) | 12,2 (6,8 a 15,8) | 16,5 |
| Umbral menor que 2,5: ataca a sus hermanos (y por debajo de 1,5, también a padres e hijos) | 3,7 % | 11,6 % | 7,6 % |
| De 2,5 a 8 | 19,3 % | 25,6 % | 16,7 % |
| De 8 a 20 | 47,4 % | 41,3 % | 36,4 % |
| 20 o más: no ataca a nadie | 29,6 % | 21,6 % | 39,4 % |
| Encuentros en que no se ataca por parentesco | 38 % a 75 % | 30 % a 69 % | |
| Parejas comestibles | 0,37 % a 3,3 % | 0,001 % a 2,7 % | |
| Muertes por depredación, por organismo y año | 0,008 a 0,98 | 0 a 0,48 | |
| A / F / D | 6,26 / 58,6 / 35,2 | 10,4 / 32,7 / 56,9 | |
| A / F / D sin el gen (`luz-g4`, `luz-g10`) | 6,42 / 63,8 / 29,7 | 10,1 / 41,4 / 48,5 | |

«Sin selección» es el reparto uniforme entre 0 y 33 al que llevaría la mutación con rebote si
el umbral no sirviera para nada. Los porcentajes de los tramos son de todos los organismos de
las seis semillas al final.

- El umbral no se fija en un grado concreto y cambia mucho de una semilla a otra.
- Con las dos luces hay menos organismos que no atacan a nadie que sin selección (29,6 % y
  21,6 % frente a 39,4 %). Con luz 4 casi nadie ataca a sus parientes más cercanos (3,7 % frente a
  7,6 %); con luz 10, más que sin selección (11,6 %).
- Parte de la paz es porque no se quiere: hay muchas más parejas comestibles que sin el gen
  (hasta el 3,3 % con luz 4, frente a menos del 0,009 %). El porcentaje de encuentros sin ataque
  por parentesco no mide la paz, porque el parentesco se mira antes que las cifras.
- Comprobado con 18 semillas por serie ([comprobaciones](../comprobaciones-1-a-6/RESULTADOS.md),
  30-12-2026): con el gen y sin ataques el umbral queda como al azar; con ataques baja 6,2 puntos
  [4,4 a 8,1] (luz 4 y 10). Con luz 4 no ataca a nadie el 10,7 % (29,6 % en las seis semillas de
  la tabla), frente al 42,9 % sin ataques; la mediana de parejas comestibles es del 1,07 %. El
  10,7 % no coincide con el 29,6 % y no se sabe por qué.
- Con parentesco hay más defensa y menos fotosíntesis, con las dos luces y sin que los intervalos
  entre semillas se solapen: D de 33,7 a 37,1 (sin el gen, de 28,7 a 30,2) con luz 4, y de 53,3 a
  59,3 (de 45,4 a 50,3) con luz 10. Con luz 10 hay también más cazadores: del 0,03 % al 5,2 %,
  frente al 0,01-0,07 % sin el gen. Sin explicar; una posibilidad (Claude, sin comprobar): un
  linaje con mucho ataque que respeta a sus parientes no se devora a sí mismo, y su presencia
  hace rentable defenderse.
- Con luz 10, cuatro de las seis semillas salen «oscilación irregular» (la A media se mueve de
  1,05 a 2 unidades); con luz 4, una.

### Cuántas cifras hay en el reparto

Con luz 4 y combate determinista, la cifra sin efecto queda en 5,03 con cuatro cifras
(`neutra-g4`) y en 2,96 con seis (`dos-tipos-neutra-g4`). El ataque, que en esos dos casos queda
al nivel de la cifra sin efecto, va de 6,42 con tres cifras (`luz-g4`) a 5,18 con cuatro, 3,5-3,7
con cinco (`dos-tipos-g4`) y 3,1-3,2 con seis. Con *k* cifras, cada una entra en 2 de cada *k*
mutaciones: con más cifras, cada una muta menos y queda más baja. **Los niveles no se pueden
comparar entre repartos con distinto número de cifras**; para eso está la cifra sin efecto, que
mide en cada reparto el nivel que daría la mutación sola.

### La base anterior, con día y noche

Hasta el 2026-12-24 la base tenía día y noche (`modoLuz = binaria`); lo demás era igual. Sus
informes están en `resultados/con-dia-y-noche/` y se repiten añadiendo `modoLuz=binaria` a las
órdenes 1 a 6. Comparación:

| | Con día y noche | Sin ciclos de luz (la base actual) |
|---|---|---|
| Reparto con luz 4 (A / F / D) | 5,9 / 64,0 / 30,1 | 6,42 / 63,8 / 29,7 |
| Reparto con luz 20 | 12,5 / 32,4 / 55,1 | 12,4 / 32,8 / 54,8 |
| Luz 3: fin del arranque | día 94 a 195 | día 53 a 85 |
| Luz 3: semillas con depredación al final | 2 de 6 (4,9 y 11,4 muertes por organismo y año) | ninguna (0,24 como mucho) |
| Diez veces más muerte al azar: muertes por depredación, por organismo y año | 7,7 a 22 | 0,27 a 0,62 |
| Tablero de 128 × 64 | oleadas de depredación durante décadas; dos de cuatro semillas siguen con ellas a los 40 años | se apaga en 3-5 años |
| Variante 1 | la reserva crece sin techo en 5 de 6 semillas | en las 6 |
| Variante 2: umbral medio con luz 4 y con luz 10 | 11,5 y 15,1 | 15,2 y 12,2 |

El reparto medio es el mismo en las dos bases. Lo que cambia es cuánto dura la depredación: con
día y noche se apagaba mucho más despacio, y con más recambio no se apagaba. No sé por qué. El
umbral de parentesco sale al revés en una base y en la otra, así que ese resultado no es robusto.

El texto de resultados y hallazgos de la base anterior, tal como estaba, va al final de la ficha
(«Apéndice: resultados con día y noche»).

## Hallazgos

1. **Con la luz fija, ni ciclos ni autodestrucción.** En las 130 ejecuciones con cifras absolutas
   y luz fija en que el ecosistema arranca (órdenes 1-3 y 6-11), ninguna se extingue y ninguna
   tiene ciclos que el análisis detecte: «equilibrio» en 120 y «oscilación irregular» (una deriva
   de la A media de más de 1 unidad) en 10. Ninguna tiene un ciclo de más de 1,4 unidades de
   amplitud; los de varios años no se pueden descartar.
2. **Con el combate determinista hay paz armada, y lo que se selecciona es la defensa, no el
   ataque.** El tablero se llena y casi nadie puede comerse a sus vecinos: menos del 0,03 % de las
   parejas, con luz 3 o más (`luz-gG.txt`). Con luz 3 y 4 el ataque queda al nivel de una cifra
   que no sirve para nada (diferencia −0,06 ± 0,06 y 0,15 ± 0,19), mientras la defensa queda muy
   por encima (17,6 y 27,1 frente a 3,7 y 5,0; `neutra-g3.txt`, `neutra-g4.txt`): el ataque que
   queda lo repone la mutación.
3. **Con mucha luz, el ataque sí queda por encima de esa cifra**: 1,34 ± 0,36 unidades con luz 10
   y 5,64 ± 1,4 con luz 20, en las 12 semillas (`neutra-g10.txt`, `neutra-g20.txt`). Falta saber
   si es selección de ahora o un resto de los primeros años (ver «Notas y límites»).
4. **Con más luz, menos fotosíntesis, más defensa y más cifras inútiles.** De luz 3 a luz 20 la
   F baja de 75,6 a 32,8 y la D sube de 20,0 a 54,8 (`luz-gG.txt`), y la cifra sin efecto sube
   de 3,7 a 8,4 (`neutra-gG.txt`): con luz de sobra, un punto que no sirve cuesta menos.
5. **Arrancar exige más luz que mantenerse.** Con luz 2,4 fija el ecosistema no arranca desde el
   azar en 40 años (`luz-g2.4.txt`). Con la luz bajando desde 20, el tablero sigue lleno cuando
   pasa por 2,43 (no se ha dejado quieta ahí) y la población se extingue en las seis semillas con
   la luz entre 2,03 y 2,00, cuando ni un organismo con toda la fotosíntesis cubre ya sus gastos
   (`luz-baja-20a2.txt` y `.csv`).
6. **El reparto va por detrás de la luz, y depende de la historia.** Con la luz cambiando unas 0,2
   unidades al año, el reparto se retrasa en los dos sentidos. Al subir de 3 a 20 cambia a saltos,
   con uno o dos brotes de depredación por semilla (de 7 a 16 muertes por organismo en el peor
   año) cuando la luz pasa de 3,8 a 6, y después se queda atrás: en los diez años después de
   llegar a 20, F 43,8, frente a 32,8 con luz 20 desde el principio (`luz-sube-3a20.txt` y
   `.csv`). Los 43,8 son la media de esos diez años (43,0 en el último): no se sabe si acabaría
   alcanzándola.
7. **Con el combate al azar no hay paz, pero sí equilibrio, y el ataque se selecciona.** Con luz 4
   hay 126 muertes por depredación por organismo y año, sin ciclos en ninguna de las 18
   ejecuciones, y el ataque queda 1,18 ± 0,015 por encima de la cifra sin efecto. Hay menos ataque
   que con el combate determinista, y también quedan más bajas las cifras inútiles: la sin efecto,
   en 2,66 frente a 5,03 (`azar-*.txt`, `neutra-g4.txt`).
8. **Con dos tipos de ataque, las dos defensas no se distinguen** aunque un ataque se use el doble
   que el otro (17,8 y 18,0 con luz 4; 29,3 y 29,5 con luz 10), y defenderse de dos cuesta
   fotosíntesis: la F baja de 63,8 a 57,1 con luz 4 y de 41,4 a 29,6 con luz 10. Los dos ataques
   quedan al nivel de la cifra sin efecto, y si el tipo lo decide un gen, se queda cerca de 0,5
   (`dos-tipos-*.txt`).
9. **Sin día y noche, también hay paz en el tablero grande y con más recambio.** En el de 128 × 64
   (4 semillas) el reparto es el mismo y la depredación cae a unos cientos de muertes al año en
   3-5 años, con rebrotes de hasta 6 059 en dos de las cuatro semillas (`tablero-grande-g4.csv`);
   no se puede decir si depende del tamaño; con diez veces más muerte al azar crece casi en la
   misma proporción (de 0,039 a 0,36 muertes por organismo y año) y sigue siendo poca
   (`mortalidad-x10-g4.txt`). Con día y noche, en los dos casos la depredación duraba mucho más.
10. **Variante 1: carrera de tamaño sin techo.** Con las tres cifras proporcionales a la reserva
    y ataques, la reserva media llega en cinco años a entre 6 · 10⁹ y 1,4 · 10¹² en las seis
    semillas; sin ataques se queda entre 498 y 1 530 (`proporcionales-*.csv`). Ser grande da a la
    vez más luz, más ataque y más defensa, y nada lo frena.

    **Con un gasto que crece como el cuadrado de la reserva, la carrera tiene techo** y acaba en
    otra paz armada: con `costeReserva = 0,04` la reserva media se queda entre 2 380 y 2 590 en
    las seis semillas durante 40 años, al 90-93 % de lo máximo que un organismo solo podría
    mantener, y la depredación baja a 0,19-0,32 muertes por organismo y año. Sin ataques la
    reserva media se queda lejos de ese techo (17-39 %), aunque en cuatro semillas aún crecía a
    los 40 años: son los ataques los que empujan a ser grande (`proporcionales-freno-*.csv`). El
    reparto depende de lo fuerte que sea el freno: de F 52 y D 41 con 0,01 a F 65 y D 31 con 0,16
    (`freno-calibrado-*.txt`).
11. **Variante 2: el umbral de parentesco no llega a un grado concreto, pero los ataques lo bajan,** y parte de
    la paz es porque no se quiere. Con el gen y sin ataques queda como al azar; con ataques baja 6,2
    puntos [4,4 a 8,1] (18 semillas por serie, luz 4 y 10). Con luz 4 no ataca a nadie el 10,7 %
    (29,6 % en las seis semillas primeras), frente al 42,9 % sin ataques. Y hay parejas vecinas en
    que uno podría comerse al otro (mediana 1,07 % con luz 4) donde sin el gen había como mucho el
    0,009 %. El umbral medio no es robusto: con día y noche salía al revés según la luz
    (11,5 con luz 4 y 15,1 con luz 10; sin día y noche, en las seis semillas primeras, 15,2 y 12,2).
    Con el gen hay más defensa (D 35,2 frente a 29,7 con luz 4; 56,9 frente a 48,5 con luz 10;
    `parentesco-g*.txt`). ([Comprobaciones](../comprobaciones-1-a-6/RESULTADOS.md).)

## Notas y límites

- **Casi todo es en un tablero de 64 × 32.** El de 128 × 64 da el mismo reparto con luz 4
  (hallazgo 9); las demás opciones no se han probado en él.
- **40 años son pocas generaciones en la paz armada**, y con mucha luz la A media sigue
  derivando: 5 de las 12 ejecuciones de `luz-g20` y `neutra-g20` salen «oscilación irregular».
- **El hallazgo 3 está sin resolver.** Con mucha luz la selección es floja (la cifra sin efecto
  queda más alta), y la siembra da al ataque y a la cifra sin efecto el mismo reparto de
  partida. Si atacar fue útil en los primeros años, el ataque puede tardar más en bajar, y la
  diferencia sería un resto y no selección de ahora. Lo diría una simulación más larga, o
  guardar la serie (`--salida`) de `neutra-g20` y ver si la diferencia se cierra.
- **Con combate al azar, «parejas comestibles» no dice lo que parece**: se cuenta con la regla
  determinista (A > D′), y con el sorteo cualquiera con ataque puede comerse a cualquiera.
- **Sin explicar**: por qué con dos tipos de ataque el 2 causa la mitad de las muertes; por qué
  con parentesco hay más defensa; por qué con día y noche la depredación duraba tanto más.
- **El umbral de parentesco puede ser en parte un recuerdo de los primeros años**: cuando llega
  la paz casi no hay selección sobre él. Además, la cadena de 32 bits deja de distinguir a
  partir de unas 10-12 generaciones de separación, así que un umbral de 12 y uno de 16 hacen
  casi lo mismo.
- **La variante 1 no tiene equilibrio posible sin freno**: la ganancia por la luz
  y el coste de la capacidad crecen los dos en proporción al tamaño, así que o compensa ser
  cada vez mayor o no compensa vivir. Con el freno (`costeReserva`) sí lo hay, pero **el tamaño
  y el reparto a los que se llega dependen del valor elegido**: 0,04 es una elección, no una
  medida, así que las cifras de la orden 15 valen para ese valor y no para la variante en general.
- **El freno no quita la energía sacada de la nada.** En la variante 1 la luz que recibe un
  organismo es proporcional a su reserva, no a su casilla. Con E = 2 500 y F = 56, lo corriente en
  la orden 15, recibe unas 28 unidades por ciclo cuando en su casilla caen 2.
- **Falta la cifra sin efecto en la variante con freno**: no se sabe si el ataque que queda (5,8)
  es selección o solo mutación, como en la base.
- **No se ha variado** `frecuenciaAtaque`, `aprovechamientoPresa` ni `sigmaCapacidades`, ni se
  ha probado con estaciones (`inclinacion=23.44`), con las otras especies ni con la luz según
  la altura del sol. La luz que cambia solo se ha probado a un ritmo (80 años de cambio).
- **El análisis de ciclos tiene un límite:** no vería uno de menos de 1,4 unidades de amplitud en
  la A media ni uno cuyo periodo no quepa varias veces en los 40 años.
- La tabla «Evolución con la luz» del informe da la población con tres cifras significativas
  (2 050 en un tablero de 2 048 casillas).
- Con el mecanismo apagado, el motor iba igual de rápido en tres de los cuatro casos de
  `herramientas/rendimiento.mjs` y un 7 % más lento en el cuarto (móviles con el tablero lleno:
  64 ns por paso frente a 60). Medido antes de las cinco opciones y de la fusión con `main`;
  sin repetir.

## Apéndice: resultados con día y noche

Texto de «Resultados» y «Hallazgos» tal como estaba el 2026-12-24, obtenido con la base anterior (`modoLuz = binaria`); solo cambia el título de los hallazgos. Los informes están en `resultados/con-dia-y-noche/`, y para repetirlos letra a letra hay que añadir `modoLuz=binaria` a cada orden. La comparación con la base actual está en «La base anterior, con día y noche».

Todas las cifras son medias de los últimos 10 años de 40, salvo que se diga otra cosa. Entre
paréntesis, el intervalo entre semillas.

### La luz (orden 1; 64 × 32, 6 semillas)

| `ganancia` | Arranque | A | F | D | Muertes por depredación, por organismo y año | Parejas comestibles |
|---|---|---|---|---|---|---|
| 2,4 | no acaba en 40 años | — | — | — | — | — |
| 3 | acaba entre el día 94 y el 195 | 3,9 | 77,0 | 19,0 | 0,05 a 11 | 0,005 % a 1,4 % |
| 4 | día 43 a 59 | 5,9 | 64,0 | 30,1 | 0,009 a 0,05 | menos del 0,006 % |
| 6 | día 29 a 34 | 7,9 | 51,1 | 41,0 | 0,005 a 0,013 | menos del 0,0012 % |
| 10 | día 29 (no hizo falta reponer) | 9,2 | 41,9 | 49,0 | 0,001 a 0,02 | menos del 0,003 % |
| 20 | día 29 (no hizo falta reponer) | 12,5 | 32,4 | 55,1 | 0,001 a 0,013 | menos del 0,002 % |

- Con `ganancia = 2,4` (la de los experimentos 1-3) ninguna población se mantiene sola: a los
  40 años sigue habiendo unos 80 organismos de los 125 del arranque y se han repuesto unos
  709 000 en cada semilla. Con esa luz solo vive de ella quien tenga F > 83, y a esos se los
  comen los demás sembrados antes de que se multipliquen.
- De 3 en adelante el tablero se llena (ocupación del 99,6 % o más en 29 de las 30 ejecuciones)
  y la depredación casi desaparece: nadie puede comerse a casi nadie.
- Ninguna de las 30 ejecuciones se extingue ni muestra ciclos (la autocorrelación de la A media
  y de la población no tiene ningún máximo claro). Etiquetas: «equilibrio» en 28;
  «oscilación irregular» en 2 (una con luz 6 y otra con luz 20, por una deriva de la A media de
  algo más de 1 unidad).
- Con luz 3, dos de las seis semillas siguen con depredación al final (4,9 y 11,4 muertes por
  organismo y año).

### Diez veces más muerte al azar (orden 2; `mortalidad = 3,5e-5`)

A 5,3, F 67,6, D 27,2. La depredación no se apaga en ninguna de las seis semillas: entre 7,7 y
22 muertes por organismo y año, con entre el 0,9 % y el 2,6 % de parejas comestibles y entre un
5 % y un 10 % de plantas (F ≥ 80). Sin ciclos: «equilibrio» en las seis.

### Tablero de 128 × 64 (orden 3; 4 semillas)

El reparto es el mismo que en el tablero pequeño (A 5,0, F 63,8, D 31,2), pero la depredación
dura mucho más. Muertes por depredación al año, en miles, a lo largo de los 40 años
(`tablero-grande-g4.csv`):

| Semilla | Año 1 | Mínimo intermedio | Repunte | Últimos años |
|---|---|---|---|---|
| 1 | 229 | 29 (año 22) | 173 (año 37) | 110 (sigue) |
| 2 | 270 | 10 (años 33-34) | 52 (año 39) | 31 (sigue) |
| 3 | 220 | 11 (año 9) | 218 (año 18) | 0 desde el año 39 |
| 4 | 233 | 0 (años 23 a 36) | 9 (año 37) | 0 |

La fracción de plantas sube y baja con la depredación (del 15 % al 1 %).

### Variante 1: cifras proporcionales a la reserva (órdenes 4 y 5; 5 años)

- **Con ataques**, la reserva media pasa de unos cientos a entre 4 · 10¹⁰ y 2 · 10¹¹ en cinco
  años en cinco de las seis semillas (cada año se multiplica por entre 1,5 y 100), y la velocidad
  cae a menos de 0,0001. La sexta semilla, en la que casi no hay depredación (2,1 muertes por
  organismo y año), se queda en unos 700. En las otras cinco la depredación sigue viva: entre 20
  y 54 muertes por organismo y año.
- **Sin ataques** (`frecuenciaAtaque = 0`), la reserva media se queda entre 620 y 1 280 los
  cinco años.
- Por eso esta variante solo se ha simulado 5 años: con ataques las cifras crecen sin límite y
  en unas décadas desbordarían los números del ordenador.

### Variante 2: gen de parentesco (orden 6)

| | Luz 4 | Luz 10 | Sin selección |
|---|---|---|---|
| Umbral medio (entre semillas) | 11,5 (9,3 a 14,3) | 15,1 (8,6 a 18,8) | 16,5 |
| Umbral menor que 2,5: ataca a sus hermanos (y por debajo de 1,5, también a padres e hijos) | 5,2 % | 6,5 % | 7,6 % |
| De 2,5 a 8 | 25,0 % | 18,7 % | 16,7 % |
| De 8 a 20 | 63,6 % | 45,9 % | 36,4 % |
| 20 o más: no ataca a nadie | 6,3 % | 28,9 % | 39,4 % |
| Encuentros en que no se ataca por parentesco | 42 % a 60 % | 37 % a 78 % | |
| Parejas comestibles | 0,2 % a 4,9 % | 0,004 % a 0,45 % | |
| A / F / D | 6,2 / 61,0 / 32,7 | 8,3 / 34,1 / 57,6 | |

«Sin selección» es el reparto uniforme entre 0 y 33 al que llevaría la mutación con rebote si
el umbral no sirviera para nada.

### Hallazgos de la base anterior

1. **Ni ciclos ni autodestrucción: paz armada.** En las 52 ejecuciones con cifras absolutas en
   que el ecosistema arranca (órdenes 1, 2, 3 y 6) no hay ninguna extinción ni ningún ciclo. El tablero se llena y
   la defensa de cada uno queda por encima del ataque de sus vecinos: menos del 0,006 % de las
   parejas de vecinos son comestibles con luz 4 (`luz-g4.txt`).
2. **El ataque no desaparece, pero casi no se usa.** Queda una A media de entre 4 y 12 unidades
   según la luz, y 0,05 muertes por depredación por organismo y año, o menos, con luz 4 o más
   en el tablero pequeño.
3. **Con más luz, menos fotosíntesis y más defensa.** De luz 3 a luz 20 la fotosíntesis baja
   de 77 a 32 y la defensa sube de 19 a 55 (`luz-g*.txt`). Lo que sobra de luz se gasta en
   armarse.
4. **Por debajo de cierta luz el ecosistema no arranca.** Con `ganancia = 2,4` ninguna población
   se mantiene sola en 40 años; con 3 tarda entre 94 y 195 días; con 10 o más no hay que reponer
   a nadie.
5. **La paz tarda décadas en llegar y depende del tamaño.** En el tablero de 64 × 32 las seis
   semillas están en paz a los 40 años; en el de 128 × 64, dos de cuatro siguen con oleadas de
   depredación que suben y bajan sin periodo fijo (de 229 000 muertes al año a 29 000 y vuelta a
   173 000, `tablero-grande-g4.csv`), y en otra hubo un rebrote después de 14 años sin ninguna.
6. **Con más recambio la depredación no se apaga.** Con diez veces más muerte al azar se
   mantiene entre 8 y 22 muertes por depredación por organismo y año en las seis semillas, sin
   ciclos, con un 5-10 % de plantas poco defendidas (`mortalidad-x10-g4.txt`).
7. **Variante 1: carrera de tamaño sin techo.** Si las tres capacidades son proporcionales a la
   reserva y hay ataques, la reserva media se multiplica por unos 10⁸ en cinco años
   (`proporcionales-g4.csv`); sin ataques no crece (`proporcionales-sin-ataque-g4.csv`). Ser
   grande da a la vez más luz, más ataque y más defensa, y nada lo frena.
8. **Variante 2: no se llega a un grado concreto, pero pocos renuncian a atacar y pocos atacan
   a los suyos.** Con luz 4, el umbral medio es 11,5 y el 64 % de los organismos lo tiene entre
   8 y 20; los que no atacan a nadie (20 o más) son el 6 %, cuando sin selección serían el 39 %;
   los que atacan a sus hermanos o a parientes más cercanos (menos de 2,5), el 5,2 % frente al 7,6 %
   (`parentesco-g4.txt`).
9. **Con parentesco, parte de la paz es porque no se quiere.** Entre el 42 % y el 60 % de los
   encuentros acaban sin ataque por parentesco, y hay muchas más parejas comestibles que sin
   el gen: del 0,2 % al 4,9 %, frente a menos del 0,006 % (luz 4).
10. **Con luz 10 el umbral se parece más al de un gen sin efecto** (media 15,1; 29 % no ataca a
    nadie): hay tan poca depredación que apenas hay selección sobre él.
