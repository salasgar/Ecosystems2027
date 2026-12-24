# Experimento 6: ataque, fotosíntesis y defensa que suman 100

**Estado (2026-12-24): hecho. Motor, tests, herramienta, interfaz y una primera tanda de
resultados (ver «Resultados» y «Hallazgos»).** Los experimentos 1-3 siguen dando lo mismo, número
a número. Está en la rama `experimento-6`, sin fusionar con `main`.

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

## Cómo repetirlo

**En la app:** selector «Experimento» → «6 · Ataque, fotosíntesis y defensa». El mapa pasa al
modo de color RGB (rojo = ataque, verde = fotosíntesis, azul = defensa) y la pestaña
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

Cada orden tarda hasta 5 minutos en un portátil de 2024 (la 3, 15; la 4 y la 5, medio
minuto). Los informes llevan en la cabecera todos los parámetros con que se obtuvieron.

Cómo leer los informes: «parejas comestibles» es la fracción de parejas de vecinos en que uno
podría comerse al otro (sin contar el parentesco); dice si hay paz porque nadie puede o porque
nadie quiere. Los tipos son solo una ayuda para leer: «planta» si F ≥ 80, «cazador» si A es la
mayor, «acorazado» si D es la mayor y «mixto» en otro caso. La etiqueta final de cada semilla
es «equilibrio» si la A media se mueve menos de 1 unidad (desviación típica en el tiempo) y la
población menos de un 10 %, «ciclos» si la autocorrelación tiene un máximo claro, y «oscilación
irregular» en otro caso. **El corte de 1 unidad se fijó después de ver las primeras
ejecuciones**: antes era un 5 % de la propia A media, que con una A media de 5 llamaba
oscilación a una deriva de medio punto.

## Resultados

**Aviso (2026-12-24): todo lo que sigue se obtuvo con la base anterior, con día y noche**
(`modoLuz = binaria`). Desde ese día la base del experimento no tiene ciclos de luz
(`modoLuz = uniforme`: ni día y noche, ni estaciones, ni latitud; lo decidió Juan Luis). Estos
resultados y los hallazgos de abajo están **pendientes de repetir con la base nueva**; una
prueba corta (3 semillas, 6 años, luz 4) da un reparto parecido: A 4,4–5,7, F 64–67, D 28–31.
Los informes de la base anterior (órdenes 1 a 6) están en `resultados/con-dia-y-noche/`; para
repetirlos letra a letra hay que añadir `modoLuz=binaria` a cada orden.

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

## Hallazgos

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

## Notas y límites

- **Casi todo es en un tablero de 64 × 32.** El hallazgo 5 dice que el tamaño cambia cuánto dura
  la depredación; el reparto medio entre A, F y D es el mismo en los dos tamaños.
- **40 años son pocas generaciones en la paz armada.** Con el tablero lleno un organismo vive
  alrededor de un año, así que la evolución es lenta y la A media sigue derivando. No está
  comprobado qué pasa a los 200 o a los 1 000 años; el rebrote del hallazgo 5 sugiere que la
  paz no es definitiva.
- **No está explicado por qué queda ataque** (hallazgo 2): puede ser selección (comerse a los
  mutantes poco defendidos) o solo deriva lenta desde la siembra. Falta compararlo con un gen
  testigo o empezar con todos como plantas puras (`ataqueInicialMax=0 defensaInicialMax=0`).
- **El umbral de parentesco puede ser en parte un recuerdo de los primeros años**: cuando llega
  la paz casi no hay selección sobre él. Además, la cadena de 32 bits deja de distinguir a
  partir de unas 10-12 generaciones de separación, así que un umbral de 12 y uno de 16 hacen
  casi lo mismo.
- **Con parentesco y luz 10 hay más defensa y menos fotosíntesis que sin él** (D 57,6 frente a
  49,0; los intervalos entre semillas no se solapan). No sé por qué.
- **La variante 1 no tiene equilibrio posible tal como está definida**: la ganancia por la luz
  y el coste de la capacidad crecen los dos en proporción al tamaño, así que o compensa ser
  cada vez mayor o no compensa vivir. Para estudiarla haría falta un freno (por ejemplo, que el
  gasto por seguir vivo crezca con la reserva, o que la luz crezca menos que la reserva). Es
  una decisión de diseño pendiente de Juan Luis.
- **No se ha variado** `frecuenciaAtaque`, `aprovechamientoPresa` ni `sigmaCapacidades`, ni se
  ha probado con estaciones (`inclinacion=23.44`), con las otras especies ni con la luz según
  la altura del sol.
- Con el mecanismo apagado, el motor va igual de rápido en tres de los cuatro casos de
  `herramientas/rendimiento.mjs` y un 7 % más lento en el cuarto (móviles con el tablero lleno:
  64 ns por paso frente a 60).

