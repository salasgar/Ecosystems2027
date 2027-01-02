# Especificación del modelo

Este documento describe el modelo tal como está implementado en `js/motor/`. Si el código
y este texto no coinciden, es un fallo: avisa o corrige uno de los dos.

## Los experimentos

Un solo motor sirve para todos: cada experimento es un juego de parámetros. Las fichas, con
los parámetros exactos, las órdenes para repetirlos y lo que se ha encontrado, están en
[experimentos/](experimentos/).

1. **El coste de moverse.** ¿Qué costes compensa pagar por poder desplazarse? Se busca ver
   bajo qué condiciones los organismos evolucionan para resistir el invierno (almacenar
   energía) y bajo cuáles para seguir al verano. Una sola especie, que salta a ciegas.
2. **Dos especies.** A la anterior se le añade otra que avanza en línea recta. ¿Se extingue
   una de las dos?
3. **Herencia del rumbo.** Una tercera especie puede heredar el rumbo de su progenitor, con
   una probabilidad que es un gen. ¿Cuál de las tres tiene más éxito y hacia qué valor
   evoluciona ese gen?
4. **Plantas, herbívoros y carnívoros.** Las plantas viven de la luz, los herbívoros se las
   comen y los carnívoros se comen a los herbívoros. ¿Es más estable un ecosistema con
   carnívoros que sin ellos? Su modelo está descrito en la
   [ficha del experimento 4](experimentos/04-depredadores/EXPERIMENTO.md).
6. **Ataque, fotosíntesis y defensa.** Cada organismo reparte 100 unidades entre las tres
   capacidades y se come a un vecino si su ataque supera la defensa del otro. ¿Equilibrio,
   ciclos o autodestrucción? (El 5 está en otra rama.)
8. **Cromosoma circular.** Cada organismo lleva un cromosoma de letras y su fotosíntesis se lee de
   él. Si se siembran cromosomas al azar, ¿se enciende la vida sola? En su segunda parte se leen
   del cromosoma también el ataque, la defensa, la movilidad y la reproducción: si compiten por
   el sitio, ¿salen formas de vida distintas? En la tercera hay tóxicos en unas zonas del tablero
   y no en otras, y resistirlos es una capacidad más.
17. **Rutas metabólicas al azar.** El mundo tiene una tabla de rutas sorteada, y la luz solo
   llega a la reserva por las rutas que tenga cada organismo. Si se siembran organismos con
   rutas al azar, ¿se quedan con las que los hacen viables?
19. **La longitud del cromosoma.** Variante del 8: una mutación inserta o borra letras y cada letra
   cuesta energía. ¿Qué longitud es la óptima en cada ecosistema?
31. **Tamaño, superficie y volumen.** Lo que se capta crece con el cuadrado del tamaño y lo que se gasta, con el
   cubo. Si el tamaño se hereda, ¿en cuál se queda la población? ¿Es el que sale de una cuenta a mano?
32. **Rutas metabólicas con nutrientes y tóxicos.** Como el 17, pero el medio da sustancias distintas
   según el sitio y una de ellas es tóxica si se acumula. ¿Aparece un metabolismo propio de cada zona?

En los experimentos 1 a 3 todos los organismos son autótrofos: viven de la luz, no se comen ni
se matan entre ellos y solo compiten por el sitio. El 4 añade herbívoros y carnívoros, y el 6, la
depredación dentro de una sola especie; el 8, un cromosoma de letras del que se leen las
capacidades; el 17, rutas metabólicas. Los cuatro mecanismos están apagados por defecto (ver la
ficha del 4, «Ataque, fotosíntesis y defensa», «Cromosoma circular» y «Rutas metabólicas al azar»).

El experimento 16 (especialistas y generalistas) es otra forma de depredación dentro de una sola
especie: varias armas y una vulnerabilidad que se reparte entre ellas pero no se puede eliminar.
¿Conviven cazadores especialistas y generalistas? También está apagado por defecto (ver «Armas y
talones de Aquiles»).

## El mundo

- Tablero de `columnas` × `filas` casillas, con forma de cilindro: la última columna es
  vecina de la primera; las filas no dan la vuelta. La fila 0 es el polo norte.
- En cada casilla cabe un organismo como mucho.
- El tiempo avanza en ciclos de reloj. Un día son `ciclosPorDia` ciclos (100) y un año son
  `diasPorAnio` días (356).

## La luz

- Latitud de la fila `f`: `φ = 90° − (f + 0,5) · 180° / filas`. Son los centros de las
  casillas, así que nunca vale ±90°.
- Declinación solar el día `d`: `δ = inclinación · sen(2π · d / diasPorAnio)`. El día 0 es el
  equinoccio de marzo; el solsticio de junio (verano en el norte) cae en `diasPorAnio / 4`.
- Fracción del día con luz en una latitud: `arccos(−tan φ · tan δ) / π`, recortada a 0
  (noche polar) o a 1 (sol de medianoche).
- La hora local depende de la columna: el mediodía recorre el cilindro una vez al día. En el
  ciclo `t`, es mediodía en la columna `columnas · (0,5 − (t mod día) / día)`. Una casilla
  tiene luz si su distancia a esa columna es menor que `fracción · columnas / 2`.
- La luz se calcula una vez al día para cada fila.

Tres modos de luz (`modoLuz`):

- **Todo o nada** (`binaria`): cada ciclo con luz da `ganancia` unidades de energía.
- **Según la altura del sol** (`elevacion`): cada ciclo da
  `ganancia · (π/2) · máx(0, sen φ · sen δ + cos φ · cos δ · cos h)`, donde `h` es el ángulo
  horario. El factor `π/2` hace que el ecuador en el equinoccio reciba lo mismo al día que
  en el otro modo.
- **Uniforme, sin día ni noche** (`uniforme`): todas las casillas reciben en cada ciclo
  `ganancia / 2`, a cualquier hora, en cualquier latitud y en cualquier época del año; al día,
  lo mismo que el ecuador con luz todo o nada. Es la base de los experimentos 4 y 6.

**Luz que cambia con los años** (`aniosCambioLuz > 0`; vale con cualquier modo y en cualquier
experimento). La `ganancia` de cada día pasa a ser la del primer ciclo del día `d`, contado desde
el principio de la simulación: vale `ganancia` hasta el año `inicioCambioLuz`, pasa en línea
recta a `gananciaFinal` a lo largo de `aniosCambioLuz` años y se queda en ese valor. Con
`aniosCambioLuz = 0` (por defecto) no cambia.

Con luz todo o nada, **todas las latitudes tienen luz exactamente la mitad del año**; lo que
cambia con la latitud es cómo se reparte.

## El organismo

Variables:

- posición `(x, y)` en coma flotante; su casilla es `(⌊x + 0,5⌋, ⌊y + 0,5⌋)`;
- reserva energética `E`.

Genes (constantes durante su vida):

| Gen | Qué hace |
|---|---|
| velocidad `v` | tamaño de sus saltos; con `v = 0` es inmóvil |
| capacidad `C` | tope de su reserva |
| umbral | se reproduce cuando `E` lo supera |
| reserva al nacer | energía que da a cada cría |
| testigo de la velocidad | nada: es un gen de control |

El testigo de la velocidad muta igual que ella pero no interviene en nada. Si la velocidad
cambia igual que él, es deriva; si se separan, es selección. Con `testigos = cinco` hay un
testigo por gen (ver «Genes testigo»).

### Genes testigo

El parámetro `testigos` dice cuántos hay:

- `uno` (por defecto): solo el de la velocidad, que no cuesta nada. Es el modelo de los
  experimentos 1-6, que se repiten número a número.
- `cinco`: uno por gen: velocidad `v'`, capacidad `C'`, umbral, reserva al nacer `r'` y
  fidelidad (este, solo en los herederos). Cada uno muta igual que su gen y, si
  `costeTestigos = si` (por defecto), paga lo mismo que pagaría su gen con ese valor, pero
  no hace nada.

| Testigo de | Qué paga (con `costeTestigos = si`) | Qué no hace |
|---|---|---|
| la velocidad `v'` | cada ciclo, el coste de un salto de tamaño `v'` (las plantas de la cadena trófica, nada) | no mueve al organismo |
| la capacidad `C'` | cada ciclo, `costeCapacidad · C'`, y pesa `pesoCapacidad · C'` en los saltos | no deja almacenar más |
| el umbral | nada, porque el umbral tampoco cuesta | no decide cuándo se reproduce |
| la reserva al nacer `r'` | en cada nacimiento, `costeCriaProporcional · r'` | no da nada a la cría |
| la fidelidad | nada, porque la fidelidad tampoco cuesta | no influye en el rumbo de la cría |

La regla es una sola: cada término del modelo en el que un gen aparece multiplicado por un
parámetro de coste se repite con su testigo. La reserva que recibe la cría no es un coste
sino un traspaso, y el testigo no lo repite.

Cómo se leen: un testigo sufre la misma deriva que su gen y, si paga, la misma selección en
contra por lo que cuesta. Lo que el gen se separe de su testigo se debe a lo que el gen
hace. Los del umbral y la fidelidad, que no cuestan nada, solo derivan. Con testigos
gratis, un gen que se separa de su testigo está bajo selección y no a la deriva; con
testigos de pago, un gen que se mantiene por encima de su testigo da un beneficio que
compensa lo que cuesta.

Con `testigos = cinco` cada cría sortea cuatro números al azar más que con `uno`, y la
siembra sortea los testigos al final de cada organismo. Por eso una simulación con cinco
testigos, aunque sean gratis, no es la misma que con uno: va por otro camino del azar.
Con `costeTestigos = no`, `C'`, `v'` y `r'` no cuentan en las fórmulas de abajo.

## Las especies

Hay tres especies. Son iguales en todo salvo en cómo se mueven. La especie se hereda sin
cambios: una cría es siempre de la especie de su progenitor.

| Especie | Cómo se mueve | Qué tiene de más |
|---|---|---|
| **errante** (0) | salta a ciegas: una normal en cada eje | nada |
| **con rumbo** (1) | avanza siempre en la misma dirección | `rumbo`, fijo de por vida y sorteado al nacer |
| **heredero** (2) | igual que la anterior | `rumbo` y el gen `fidelidad` |

- El **rumbo** es un ángulo `θ` en radianes: `0` es el este (columnas crecientes) y `π/2` el
  sur (filas crecientes). No es un gen: no muta. O se hereda exacto o se sortea, uniforme
  entre `0` y `2π`.
- La **fidelidad** es un gen entre 0 y 1: la probabilidad de que el heredero nazca con el
  mismo rumbo que su progenitor. Si no, se le sortea. Un heredero con fidelidad 0 se
  comporta exactamente como uno con rumbo.

Con `fraccionConRumbo = 0` y `fraccionHerederos = 0` solo hay errantes, y el motor hace
exactamente lo mismo que antes de que existieran las otras especies, número a número.

## Un ciclo de reloj

Cada ciclo actúan todos los organismos, uno detrás de otro. El orden se sortea en cada
ciclo: se recorre la lista desde un punto al azar y en un sentido al azar, de modo que para
cualquier pareja cada uno actúa antes que el otro la mitad de las veces. Las crías no actúan
en el ciclo en que nacen.

El turno de un organismo, en este orden:

1. **Luz.** Si tiene luz, `E` aumenta en la ganancia del ciclo, sin pasar de `C`.
2. **Gasto fijo.** `E` disminuye en `mantenimiento + costeCapacidad · C` (más
   `costeCapacidad · C'` si los testigos pagan).
3. **Coste del salto.** Si `v > 0`, `E` disminuye en `costeMovimiento · v³ · peso²`, con
   `peso = E + pesoCapacidad · C + pesoBase` (la `E` ya actualizada). Si los testigos pagan,
   `costeMovimiento · (v³ + v'³) · peso²`, con `pesoCapacidad · (C + C')` en el peso.
4. **Inanición.** Si `E < 0`, muere.
5. **Muerte al azar.** Muere con probabilidad `mortalidad · k`, donde `k` es el número de casillas
   ocupadas entre las 8 que lo rodean (en las filas de los polos solo hay 5: allí se muere y se es
   atacado algo menos, así que los polos son un pequeño refugio). Un organismo sin vecinos no
   muere por azar.
6. **Salto.** Si `v > 0`, su posición candidata es:
   - errante: `(x + v·N(0,1), y + v·N(0,1))`;
   - con rumbo y heredero: `(x + v·cos θ, y + v·sen θ)`, sin azar. Avanza `v` casillas por
     ciclo, siempre igual.

   Para todos:
   - Si cae en su misma casilla, se mueve dentro de ella.
   - Si cae en otra casilla y está libre, se cambia.
   - Si está ocupada, o se sale por un polo, se queda donde estaba. El coste ya está pagado.
7. **Reproducción.** Si `E > umbral` y además
   `E ≥ reserva + costeCriaFijo + costeCriaProporcional · reserva` (más
   `costeCriaProporcional · r'` si los testigos pagan), sondea una casilla al azar
   del cuadrado de radio `radioCria` a su alrededor (las 8 vecinas si el radio es 1).
   - Si está libre, nace ahí una cría. El progenitor pierde la reserva dada más el coste
     (incluido el del testigo); la cría recibe la reserva dada, recortada a su propia
     capacidad.
   - Si está ocupada o fuera del tablero, no pasa nada ni se cobra nada.
   - Como mucho una cría por ciclo.

## Mutación

Los genes de la cría son los del progenitor con una pequeña variación:

- velocidad y su testigo: se les suma `sigmaVelocidad · N(0,1)`; si el resultado es
  negativo, queda en 0. Así el 0 se puede alcanzar y abandonar.
- capacidad, umbral y reserva al nacer: se multiplican por `e^(sigmaLog · N(0,1))`.
- fidelidad (solo herederos): se le suma `sigmaFidelidad · N(0,1)`; lo que se salga de 0 o
  de 1 rebota hacia dentro (−0,02 queda en 0,02 y 1,02 en 0,98). Con este rebote, si el gen
  no sirviera para nada acabaría repartido por igual entre 0 y 1, con media 0,5: lo que se
  aparte de eso es selección.
- con `testigos = cinco`, cada testigo muta igual que su gen, con un número al azar
  distinto.

El rumbo de la cría se decide después de mutar: la cría de un heredero nace con el rumbo de
su progenitor con probabilidad igual a **su propia** fidelidad (la ya mutada).

## Población inicial

Cada casilla se ocupa con probabilidad `densidadInicial`. La velocidad y su testigo se
sortean uniformes en su rango; los otros tres genes, uniformes en escala logarítmica. Con
`testigos = cinco`, los demás testigos se sortean aparte, igual que su gen y en su mismo
rango, después de todo lo demás. Cada
organismo empieza con una energía igual a su umbral (o a su capacidad, si es menor).

Cada organismo sembrado es con rumbo con probabilidad `fraccionConRumbo`, heredero con
probabilidad `fraccionHerederos` y errante en otro caso. A los que no son errantes se les
sortea el rumbo, y a los herederos la fidelidad, uniforme entre `fidelidadInicialMin` y
`fidelidadInicialMax`. Si las dos fracciones suman más de 1, se recorta la de herederos.

## Ataque, fotosíntesis y defensa (experimento 6)

Apagado por defecto (`capacidades = no`): entonces nada de este apartado interviene ni se gasta
azar, y el motor hace lo mismo que sin él, número a número. La descripción completa, con las
decisiones y quién las tomó, está en la
[ficha del experimento 6](experimentos/06-ataque-fotosintesis-defensa/EXPERIMENTO.md). En resumen:

- **Tres genes más**, `ataque`, `fotosintesis` y `defensa`, no negativos y que suman 100. Al
  nacer, se pasan `sigmaCapacidades · N(0,1)` unidades de uno a otro de una pareja elegida al
  azar, rebotando en 0.
- **Luz** (paso 1): se multiplica por `fotosintesis / 100` (`absolutas`) o por
  `(fotosintesis / 100) · (E / reservaReferencia)` (`proporcionales`).
- **Freno del tamaño** (`costeReserva` > 0; solo con `proporcionales`): el gasto por seguir vivo
  (paso 2) sube en `costeReserva · (E / reservaReferencia)²`, con la `E` del principio del turno.
- **Ataque** (paso 6b, entre el salto y la reproducción): con probabilidad `frecuenciaAtaque`
  el organismo prueba una de las 8 casillas vecinas; si hay alguien y `ataque > defensa′`
  (`absolutas`) o `ataque · E > defensa′ · E′` (`proporcionales`), se lo come y gana
  `aprovechamientoPresa · E′`, sin pasar de su capacidad. La presa muere en el acto.
- **Gen de parentesco** (`parentesco = si`): una cadena de 32 bits a la que le cambia un bit en
  cada nacimiento. El grado de parentesco entre dos organismos es el número de bits distintos.
  Nadie ataca a otro cuyo grado sea menor que su gen `umbralParentesco` (decimal, de 0 a 33, que
  muta sumando `sigmaUmbralParentesco · N(0,1)` con rebote).
- **Fase de arranque** (`poblacionArranque > 0`; vale también sin capacidades): al sembrar y al
  principio de cada día la población se completa con organismos al azar hasta ese número. Acaba
  cuando pasan `diasEstablesArranque` días seguidos sin tener que añadir a nadie.
- **Cinco opciones más**, apagadas por defecto y combinables (con ellas apagadas, todo sale igual
  número a número):
  - `combate = azar`: el atacante saca un número uniforme entre 0 y su ataque, y el atacado otro
    entre 0 y su defensa; se lo come si el suyo es mayor.
  - La luz que cambia con los años (ver «La luz»).
  - `tiposAtaque = dos`: dos ataques, cada uno con su defensa (`ataque2`, `defensa2`). Al
    resolverse un ataque se sortea el tipo: el 1 con probabilidad `probAtaque1`.
  - `eleccionAtaque = hereditaria`: esa probabilidad es el gen `preferenciaAtaque1` de cada
    organismo, que muta con `sigmaProbAtaque1` y rebota en 0 y en 1.
  - `caracteristicaNeutra = si`: una cifra más, `neutra`, que entra en el reparto de las 100 y no
    hace nada; sirve de vara de medir para saber si el ataque se selecciona.

  Con más de tres cifras, la mutación elige la pareja entre todas las cifras que haya.
- Contabilidad: se añaden `muertesDepredacion`, `encuentros`, `perdonados`, `ingresoPresas`,
  `repuestos`, `energiaRepuestos`, `peleasTipo2` y `muertesTipo2`; el balance de energía suma
  `ingresoPresas` y `energiaRepuestos`.

## Cromosoma circular (experimento 8)

Apagado por defecto (`cromosoma = no`): entonces nada de este apartado interviene ni se gasta
azar, y el motor hace lo mismo que sin él, número a número. La descripción completa, con las
decisiones y quién las tomó, está en la
[ficha del experimento 8](experimentos/08-cromosoma-circular/EXPERIMENTO.md). En resumen:

- **El cromosoma.** Cada organismo lleva un cromosoma circular de `longitudCromosoma` letras
  (0 a 4). Al sortear una letra sale un 0 el 40 % de las veces, un 1 el 30 %, un 2 el 20 %, un 3
  el 9 % y un 4 el 1 %.
- **Las capacidades se leen de él.** Cada capacidad tiene un código de 4 letras y una secuencia
  de nivel de 13. Donde aparece el código (leyendo hacia delante y dando la vuelta), el nivel es
  1 más la prima por cada letra de nivel que coincide; la prima empieza en 1 y se reduce a la
  mitad con cada letra que no coincide, y se deja de contar cuando baja de 0,01. Sin el código,
  0; con las 17 letras, 14; con varias copias, la mejor.
- **Copias que se suman** (`copiasGen = suma`, experimento 18; por defecto, `mejor`): el nivel es la
  mayor suma de copias que no comparten letras (cada una ocupa 17). No pasa de 14,
  salvo en el ataque, la defensa y la movilidad.
- **Dos capacidades:** la fotosíntesis (`1024 1023100201103`), cuya cifra `fotosintesis` vale
  `100 · nivel / 14` y multiplica la luz como en el experimento 6, y una sin efecto
  (`4012 0130211002031`), cuya cifra `neutra` no interviene en nada. El ataque y la defensa
  valen 0. Las cifras no suman 100. `semillaCodigo` distinto de 0 sortea otras secuencias.
- **Cuatro capacidades más, que se encienden aparte** (apagadas, todo lo anterior va igual,
  número a número). Sus secuencias son las letras de la fotosíntesis en otro orden. Ninguna
  cuesta energía por tenerla.
  - `ataqueCromosoma = si`: las cifras `ataque` (`0214 0020011131230`) y `defensa`
    (`4210 1100103200123`) valen `100 · nivel / 14`, y se pelea como en el experimento 6.
    Con `tiposAtaqueCromosoma` de 2 a 4 (por defecto 1) hay otras dos capacidades por tipo, un ataque
    y su defensa, que solo sirve contra el ataque de su tipo. `usoAtaques` dice cuál usa quien tiene
    varios: `azar` (uno de los suyos, con la misma probabilidad; gasta un número al azar) o `mejor`
    (el de mayor diferencia con la defensa de la presa).
  - `movilidadCromosoma = si`: la velocidad vale `velocidadCromosoma · nivel / 14`
    (`1204 1303220100011`); la de la cría sale de su propio cromosoma. Moverse cuesta lo de
    siempre.
  - `reproduccionCromosoma = si`: en el paso 7 del turno, quien pasa de su umbral solo intenta
    criar con probabilidad `probCriaSinCodigo + (1 − probCriaSinCodigo) · nivel / 14`
    (`1240 3101001213020`); gasta un número al azar por organismo y ciclo en que pasa del umbral.
- **Cinco genes que se pueden leer del cromosoma**, cada uno con su opción (apagadas, todo va igual,
  número a número). El valor va en línea recta del de «sin el código» al del nivel 14 y sustituye al
  gen de siempre, que deja de heredarse como cifra y de mutar con `sigmaLog`:

  | Opción | Qué pone el nivel | Sin el código → nivel 14 (por defecto) | Secuencia |
  |---|---|---|---|
  | `almacenCromosoma` | la capacidad `cap` (reserva máxima) | `almacenSinCodigo` 500 → `almacenNivelMaximo` 3000 | `0124 3322000100111` |
  | `umbralCromosoma` | el umbral de reproducción | `umbralSinCodigo` 400 → `umbralNivelMaximo` 110 | `2104 0302210001311` |
  | `reservaCromosoma` | la energía que recibe la cría | `reservaSinCodigo` 30 → `reservaNivelMaximo` 150 | `3133 2020011030113` |
  | `distanciaCromosoma` | la distancia de nacimiento (la regla de `distanciaHeredable`) | `distanciaSinCodigo` 1 → `distanciaNivelMaximo` 8 | `1333 2030110231001` |
  | `longevidadCromosoma` | por cuánto se multiplica la probabilidad `k/8` del paso 5 | 1 → `riesgoNivelMaximo` 0,1 | `3331 0110003311220` |

  Con las cuatro letras del código de la nota solo cabían dos códigos más. Los demás usan otras
  letras: se toman los de probabilidad más parecida a la del de la fotosíntesis (con
  `semillaCodigo = 0`, 0,91 veces la suya). Los organismos al azar siguen entrando con la energía
  sorteada en el rango inicial del umbral, sin pasar de su capacidad. La longevidad no protege del
  hambre ni de los ataques.
- **Al encenderlo**, `capacidades` pasa a `absolutas` y `caracteristicaNeutra` a `si`, y se
  apagan los dos tipos de ataque y la cadena trófica. `parentesco` se apaga salvo con
  `ataqueCromosoma = si`.
- **Tóxicos y nutrientes** (`toxicos` y `nutrientes`, de 0 a 2; por defecto 0). El tóxico 1 está en la
  mitad este, el 2 en la mitad sur, el nutriente 1 en la mitad oeste y el 2 en la mitad norte (con
  `repartoSustancias = uniforme`, la mitad de cada uno en todas las casillas). Resistir cada tóxico
  (`1042 0320030101121` y `0412 1001200230113`) y absorber cada nutriente (`4021 0230123010110` y
  `2014 2331111200000`) son capacidades del cromosoma. En cada ciclo, un tóxico quita
  `costeToxico · (1 − nivel / 14)` y un nutriente da `gananciaNutriente · nivel / 14`, que se suma a la
  luz y tiene el mismo tope. Contabilidad: `gastoToxicos` (parte del gasto fijo) e
  `ingresoNutrientes` (parte del ingreso).
- **Gen de parentesco con cromosoma** (`parentesco = si` y `ataqueCromosoma = si`): la regla del
  experimento 6. La cadena y el umbral se sortean al sembrar y se heredan con su mutación aparte
  del cromosoma, sin ocupar letras. El clon del arranque lleva la cadena de su original con un bit
  cambiado y su mismo umbral.
- **Herencia y mutación.** La cría lleva el cromosoma del progenitor, y cada letra cambia con
  probabilidad `mutacionLetra` (la nueva se sortea con las frecuencias). Con
  `herenciaCromosoma = no` (control), recibe uno nuevo al azar.
- **Longitud que cambia** (`mutacionLongitudCiclo`, por defecto 0; experimento 19). Al empezar cada ciclo,
  antes de los turnos, cada organismo vivo tiene esa probabilidad de que su cromosoma cambie en una letra,
  tenga las que tenga: la mitad de las veces se inserta una al azar en un sitio cualquiera y la otra mitad se
  borra una de las suyas, elegida al azar. Cambia el propio organismo (sus capacidades y su gasto se vuelven a
  calcular en ese momento) y lo heredan las crías que tenga después. Si con ello baja su capacidad de almacenar
  (`almacenCromosoma`), la energía que ya no le cabe se pierde, como en los cambios de ambiente. Al nacer no hay
  cambios de longitud.
  Los organismos al azar nacen con `longitudCromosoma` letras; nadie baja de 4 ni pasa de `longitudMaxima`:
  lo que se saldría no se hace. Un cromosoma de menos de 17 letras se lee dando más de una vuelta.
- **Regla antigua de la longitud** (`mutacionLongitud`, por defecto 0), con la que se hicieron las corridas del
  experimento 19 del 2026-12-26. En cada nacimiento y en cada clon, después de las mutaciones de letra, cada
  letra tiene esa probabilidad de provocar un cambio: la mitad de las veces se borra y la otra mitad se
  inserta delante de ella una letra al azar. Los límites son los mismos.
- **Coste por letra** (`costeLetra`, por defecto 0). El gasto fijo de cada ciclo sube en `costeLetra` por
  cada letra del cromosoma, haga algo o no. Vale también con la longitud fija.
- **Reposición con clones** (`clonesArranque = si`, sobre la fase de arranque): cada día, si
  faltan `n` organismos, además de `n` al azar entran `n` clones de organismos vivos elegidos al
  azar, con sus mutaciones. Con cromosoma, el arranque no acaba mientras no haya nacido alguien
  desde la última reposición.
- Contabilidad: se añade `clonados`; cada organismo lleva `fundador`, el organismo al azar del
  que desciende.
- **Reparto del genoma** (solo se mide si la longitud cambia; `js/motor/genoma.js`). Una letra codifica una
  capacidad si está en las 17 de la copia que cuenta, la de más nivel, aunque no coincida con la secuencia.
  Los genes pueden solaparse, así que puede codificar varias. Es **ADN basura** la que no codifica ninguna:
  también las copias peores de un gen repetido y el gen de la capacidad sin efecto. Se da la fracción del
  cromosoma que codifica 0, 1, 2 y 3 capacidades o más, de media entre los organismos.

## Rutas metabólicas al azar (experimento 17)

Apagado por defecto (`rutas = no`): entonces nada de este apartado interviene ni se gasta azar,
y el motor hace lo mismo que sin él, número a número. La descripción completa, con las decisiones
y quién las tomó, está en la
[ficha del experimento 17](experimentos/17-rutas-metabolicas/EXPERIMENTO.md). En resumen:

- **Sustancias.** `sustancias` en total: la luz, la energía (la reserva de siempre) y las
  intermedias (A, B, C…), todas medidas en unidades de energía. De cada intermedia el organismo
  lleva una reserva, que empieza en 0 y no pasa de su capacidad.
- **La tabla de rutas.** `numeroRutas` rutas sorteadas con `semillaRutas` (un generador propio):
  de cada una, el reactivo, el producto (otra sustancia) y el rendimiento, uniforme entre 0 y 1.
  Hay además `rutasTestigo` rutas que cuestan lo mismo y no hacen nada.
- **El genoma** es qué rutas y testigos tiene el organismo (una máscara de hasta 32 bits). Al
  sembrar, cada una entra con probabilidad `probRutaInicial` (1/2 por defecto).
- **Metabolismo.** Al principio de cada ciclo, antes de los turnos, cada ruta de cada organismo
  transforma hasta `capacidadRuta` unidades de su reactivo en `rendimiento` veces esa cantidad de
  su producto; si varias piden la misma sustancia y no hay para todas, se la reparten a partes
  iguales. Todas actúan a la vez sobre la luz de ese ciclo (la que el organismo recibiría sin
  rutas), la reserva y las reservas de intermedias. La energía producida va a la reserva (con el
  tope de la capacidad); la luz no usada y la producida se pierden. En el turno no hay ingreso de
  luz.
- **Coste.** `costeRuta` por ciclo por cada ruta y cada testigo que se tiene, dentro del gasto
  fijo.
- **Herencia y mutación.** La cría lleva las rutas del progenitor y cada una se gana o se pierde
  con probabilidad `mutacionRuta`; no hereda las reservas de intermedias. Con
  `herenciaRutas = no` (control), recibe un genoma nuevo al azar.
- **Reposición con clones**, como con cromosoma: `clonesArranque` vale también aquí, y el
  arranque no acaba mientras no haya nacido alguien desde la última reposición.
- Contabilidad: `ingreso` es la energía que las rutas dejan en la reserva; se añaden
  `quemaRutas` (lo que gastan de la reserva las rutas que la tienen de reactivo, que se resta en
  el balance) y `gastoRutas` (la parte de `gastoFijo` debida a `costeRuta`). Cada organismo
  lleva `fundador`, como con cromosoma.

### Sustancias en el medio (experimento 32)

Con `medio = no` (por defecto) nada de esto interviene. No gasta azar en ningún caso. La
[ficha del experimento 32](experimentos/32-nutrientes-y-toxicos/EXPERIMENTO.md) da las razones.

- **Qué hay en cada casilla.** Con `medio = zonas`, A en la mitad oeste, B en la este y, además, C en
  la mitad sur. Con `uniforme`, la mitad de cada una en todas las casillas: en total, lo mismo.
- **Entran solas.** Al final del metabolismo de cada ciclo, cada organismo recibe en sus reservas
  `aporteNutriente` unidades de A o de B y `aporteToxico` de C, según su casilla, tenga o no rutas que
  las gasten. Las usa en el ciclo siguiente. Lo que pasa de su capacidad se pierde. El medio no se agota.
- **El tóxico.** En cada ciclo se pierde `toxicidad` × la C que se llevaba al empezarlo, venga del medio
  o de las propias rutas, y como mucho toda la energía que quede. Se anota en `danoToxico`, aparte del gasto fijo.
- Hacen falta al menos 5 sustancias; si se piden menos, se ponen 5.

## Uniones entre madre e hija (experimento 25)

Se encienden con `uniones = si`; apagadas (por defecto) no gastan azar ni cambian nada. No funcionan con la cadena trófica ni con la
distancia de nacimiento heredable (sea un gen o se lea del cromosoma): en esos casos se apagan. El código está en `js/motor/uniones.js`.

- Cada organismo lleva el gen `apego`, entre 0 y 1, y su testigo `testigoApego`. Los dos mutan sumándoles `sigmaApego` · normal, con rebote en 0 y en 1.
- En cada intento de criar, y antes de mirar la casilla, se sortea con probabilidad `apego` de la madre si la hija nacerá unida. Si sale que sí, se prueba una de las 8
  casillas vecinas; si no, una del cuadrado de radio `radioCria`.
- Una unión se deshace al morir uno de los dos o al cambiar uno de casilla. Una colonia es un grupo conectado por uniones.
- `defensaUnida = si`: el atacante que ha ganado a la presa tiene que superar además la mayor de las defensas de los que están unidos directamente a ella, sin contarse
  él. Con combate al azar cada uno saca su número, y con capacidades proporcionales se multiplica por su reserva. No hay reconocimiento de colonia.
  Con `probDefensaUnida` menor que 1, en cada ataque se sortea antes, para cada unido, si defiende.
- `anclaUnida = si`: quien está unido a alguien ni salta ni paga el salto.
- `apegoInicialMin` y `apegoInicialMax`: rango del gen y del testigo en la siembra (por defecto, 0 y 0).

Contadores: `nacidosUnidos` y `defendidos` (ataques que habrían ganado a la presa sola).

## Competencia por la luz (experimento 27)

Se enciende con `zonasLuz = si`; apagada (por defecto) no gasta azar ni cambia nada. Con rutas metabólicas se apaga; en la cadena trófica solo
cuenta para las plantas. El código está en `js/motor/luz.js`.

- El tablero se parte en zonas de `ladoZona` × `ladoZona` casillas. En cada ciclo, antes de los turnos, llega a cada zona la suma de la luz de todas
  sus casillas, ocupadas o no, y se reparte por orden: cada uno captura su fracción (el gen `captura`, o `capturaFija` si es mayor que 0) de la que queda.
- De lo capturado aprovecha como mucho `aprovechamientoLuz`. El exceso se pierde (`excesoLuz = pierde`) o queda para los siguientes (`vuelve`).
- El orden (`ordenLuz`): de más a menos `altura + suerteAltura · s`; por edad, el más viejo primero; o por sorteo, de más a menos `s`. `s` es un número entre 0 y 1 que
  se saca al nacer y no se hereda; también deshace los empates.
- Los dos genes cuestan por ciclo `costeCaptura · captura + costeAltura · altura` (partida `gastoLuz`, dentro de `gastoFijo`).
- La captura muta con una normal de desviación `sigmaCaptura` y rebota en 0 y en 1; la altura, con `sigmaAltura`, y rebota en 0. Cada una lleva un testigo gratis
  que muta igual. Los rangos de la siembra son `capturaInicialMin/Max` y `alturaInicialMin/Max`.
- Con capacidades, lo aprovechado se multiplica después por la fotosíntesis, como la luz de siempre.

Contadores: `luzLlega`, `luzCapturada`, `luzAprovechada` y `gastoLuz`.

## Carroña (experimento 28)

Se enciende con `carrona = si`; apagada (por defecto) no gasta azar ni cambia nada. Necesita el reparto de 100 unidades (`capacidades`), y se
apaga sola con el cromosoma circular y con la cadena trófica. El código está en `js/motor/carrona.js`.

- Cada casilla guarda carroña (energía), aparte de quien la ocupe. Al morir alguien queda en su casilla `fraccionCarrona` · (reserva sin aprovechar +
  `cuerpoCarrona`). La reserva sin aprovechar es toda si muere al azar, lo que no gana quien se lo come si lo comen, y 0 si muere de hambre. Quien se
  come a otro gana lo mismo que sin carroña.
- Al principio de cada ciclo, antes de los turnos, cada casilla pierde la parte `descomposicion` de la suya.
- `carronero` (G) es una cifra más del reparto: se siembra, muta y suma 100 con las demás.
- Paso 6c del turno, después de atacar y antes de criar: quien tiene G > 0 prueba una casilla al azar entre la suya y las 8 vecinas (gasta un número al
  azar, haya carroña o no) y se come la parte (G/100)^`exponenteCarronero` de la que haya, sin pasar de su capacidad. No importa que la casilla esté ocupada.
- Con recursos que se agotan (experimento 29) encendidos a la vez, de los recursos se come antes de los turnos y la carroña, en el turno, si queda sitio en la
  reserva. Lo comido de los recursos no se apunta en `luzGanada`; al morir cuenta como el resto de la reserva.
- Anotaciones por organismo, solo para medir: `luzGanada`, `cazaDe` y `carronaDe` (lo ingresado en su vida por cada vía), `marcaCarrona` (se hereda) y de quién
  era la carroña que ha comido: `propiaDe` (de presas suyas), `dudosaDe` (de presas que ya no se sabe quién mató), `restosDe` (de comidos por cualquiera) y
  `altosDe` (de comidos por alguien con G de 25 o más). Para eso cada casilla lleva qué parte de su carroña es de cada clase.

Contadores: `carronaGenerada` = `ingresoCarrona` (la comida) + `carronaDescompuesta` + la que hay en el tablero. `ingresoCarrona` entra en el balance como un
ingreso más. Si `cuerpoCarrona` no pasa de `costeCriaFijo`, la carroña no crea energía: el cuerpo es una parte de lo que costó criarlo.

## Recursos que se agotan (experimento 29)

Con `recursos` = 0 (por defecto) nada de esto interviene y no se gasta azar. Con K de 1 a 4 recursos:

- **Existencias.** Cada casilla tiene existencias de los K recursos, en unidades de energía. Se reponen a
  ritmo fijo, `reposicionRecurso` por ciclo, hasta `topeRecurso`, y empiezan llenas. Todas las casillas son
  iguales. Con `agotamientoRecursos = no` comer no las baja: están siempre en el tope. Con `comun` (control), lo que
  come cada uno se descuenta a partes iguales de los K recursos de la casilla, coma de lo que coma.
- **Aptitudes.** Cada organismo reparte una unidad entre los K recursos (`a₁ + … + a_K = 1`). Al nacer una
  cría se pasa `sigmaRecursos · N(0,1)` de un recurso a otro, elegidos al azar; lo que se salga rebota.
  Lleva además un reparto testigo que muta igual y no hace nada.
- **Comer.** Una vez por ciclo, antes de los turnos y en el orden de ese ciclo, cada organismo prueba una
  casilla al azar del cuadrado de radio `radioRecurso` alrededor de la suya (ella incluida) y se come la
  parte `voracidadRecurso · a_k^exponenteRecursos` de lo que haya de cada recurso, sin pasar de su
  capacidad (si no le cabe todo, de cada uno en proporción). Con exponente 1, repartirse no cuesta nada;
  con más de 1, un generalista come menos que un especialista si hay lo mismo de todo.
- **Polos.** El cuadrado se dobla hacia dentro (la fila −1 es la 0), de modo que todas las casillas reciben
  las mismas visitas.
- **Control.** Con `efectoRecursos = no`, las aptitudes se heredan y mutan igual, pero todos comen la parte
  `voracidadRecurso / K` de cada recurso.

Lo comido se suma a la luz y cuenta como `ingreso`. No funciona con la cadena trófica. Cada organismo gasta un
número al azar por ciclo al comer, y ocho por nacimiento (con dos recursos o más).

## Detalles de implementación que afectan a los resultados

- **Sin coste no hay salto.** El salto solo se da si su coste es mayor que 0. Con
  `costeMovimiento = 0` nadie se mueve, tenga la velocidad que tenga. Para probar un salto
  casi gratis hay que poner un coste ínfimo pero no nulo (por ejemplo, `1e-9`).
- **Con rumbo, el avance es exacto.** Un organismo con rumbo que no puede dar su paso
  (casilla ocupada o fuera del tablero) se queda donde está, paga igual y lo vuelve a
  intentar en el ciclo siguiente. Uno que apunta a un polo acaba pegado a él.
- **Normales del salto.** Salen de una tabla de 65 536 cuantiles de N(0, 1) reescalada a
  varianza 1. La cola queda cortada en ±4,3σ. Las mutaciones usan normales exactas.
- **Muerte al azar.** No se tira un dado por organismo y ciclo. A cada organismo se le
  sortea su próximo «ciclo candidato» con una geométrica de parámetro `8 · mortalidad`; al
  llegar, cuenta sus vecinos `k` y muere con probabilidad `k/8`. Si no, se sortea otro
  candidato. La probabilidad por ciclo es exactamente `mortalidad · k`.
- **Vecinos en el momento de actuar.** Las muertes de un ciclo son sucesivas, no
  simultáneas: un vecino que ya ha muerto en ese ciclo no cuenta.
- **Generador aleatorio.** sfc32, con semilla. La misma semilla y los mismos parámetros dan
  exactamente la misma simulación, y una simulación guardada continúa idéntica.
- **Sondeo único.** En la reproducción se prueba una sola casilla por ciclo. En una zona
  medio llena, la tasa de nacimientos es proporcional a la fracción de casillas libres.

## Armas y talones de Aquiles (experimento 16)

Apagado por defecto (`armas = 0`): entonces nada de este apartado interviene ni se gasta azar, y
el motor hace lo mismo que sin él, número a número. Con `armas > 0` quedan apagados el reparto
del experimento 6, la cadena trófica, el cromosoma, las rutas metabólicas y las uniones. La descripción completa, con las decisiones y quién las
tomó, está en la
[ficha del experimento 16](experimentos/16-especialistas-y-generalistas/EXPERIMENTO.md). En resumen,
con `armas = n`:

- **Dos repartos** de cifras no negativas por organismo: fotosíntesis y armas,
  `F + w₁ + … + wₙ = 100`, y vulnerabilidades, `v₁ + … + vₙ = 100`. Al nacer, en cada uno se pasan
  unidades entre una pareja de cifras elegida al azar (`sigmaCapacidades · N(0,1)` en el primero y
  `sigmaVulnerabilidad · N(0,1)` en el segundo), rebotando en 0.
- **Luz** (paso 1): se multiplica por `(F / 100)^γF` (`γF` = `exponenteFotosintesis`).
- **Eficacia** del arma `i`: `eᵢ = (W / 100)^γF · (wᵢ / W)^γ`, con `W` el armamento total y `γ` =
  `exponenteArmas`.
- **Ataque** (paso 6b): con probabilidad `frecuenciaAtaque`, el organismo con `W > 0` prueba una
  de las 8 casillas vecinas; si hay alguien, se lo come con probabilidad `Σ eᵢ · v′ᵢ / 100` y gana
  `aprovechamientoPresa · E′`, sin pasar de su capacidad. La presa muere en el acto.
- **Defensa de pago** (`defensaDePago = si`): el gen `gasto` (`m ≥ 0`) es energía que se paga en
  cada ciclo (paso 2), y la probabilidad de ser comido se multiplica por
  `1 / (1 + m / costeDefensaMitad)`. Muta sumando `sigmaGastoDefensa · N(0,1)`, con rebote en 0.
- **Gen de parentesco** (`parentesco = si`, apagado por defecto): el del experimento 6, con sus
  mismos parámetros. No se ataca a quien tenga un grado menor que el umbral propio.
- **Repartos testigo** (`testigosArmas = si`): dos repartos más de `n` cifras que mutan igual y no
  hacen nada.
- **Siembra**: los repartos, uniformes sobre todas las combinaciones; con `siembraArmas = plantas`,
  todos sin armas.
- Contabilidad: usa `encuentros`, `muertesDepredacion` e `ingresoPresas`, y añade `gastoDefensa`
  (que va también dentro del gasto fijo).

## Reproducción sexual y ambiente que cambia (experimento 23)

Dos opciones del cromosoma circular, apagadas por defecto. El porqué está en la
[ficha del experimento 23](experimentos/23-sexo-en-el-cromosoma/EXPERIMENTO.md). En resumen:

- **`sexo`.** Al criar, con la energía y la casilla ya aseguradas, un organismo puede cruzarse con otro: siempre
  (`siempre`) o con probabilidad nivel/14 de una capacidad más del cromosoma (`gen`). La pareja es un organismo
  vivo al azar del cuadrado de radio `radioPareja`; sin nadie, o con un cromosoma de otra longitud, la cría es
  asexual y no paga. Con `gen` y `parejaSexo = dispuesta`, la pareja acepta con la probabilidad que le dé su nivel.
- **Recombinación.** Se sortean dos cortes distintos: la cría lleva de la pareja el arco que va del primero al
  segundo (de 1 a L − 1 letras, todas igual de probables) y del progenitor el resto. Después muta. Con
  `mezclaSexo = entero` (control), lleva el cromosoma entero de uno de los dos, a cara o cruz.
- **`costeSexo`.** Lo paga el progenitor por cada cría sexual y va a la partida `reproduccion`. Si no le llega, no
  cría en ese ciclo; se mira antes de preguntar a la pareja si quiere. Con el sexo encendido hay dos contadores más: `nacimientosSexuales` y `gastoSexo`.
- **`aniosAmbiente` y `letrasAmbiente`.** Cada tantos años cambian esas letras de la secuencia de nivel de cada
  capacidad útil encendida (ni la capacidad sin efecto, ni la del sexo, ni la movilidad), y se releen todos los
  cromosomas. El sorteo depende de la semilla y del número del cambio, y no gasta azar de la simulación. Si la
  capacidad de almacenar también sale del cromosoma y baja con el cambio, la energía que ya no cabe se pierde y va a
  la partida `recorteCria`.
- **Con otras opciones.** El nivel del sexo sigue la regla de `copiasGen`, sin pasar de 14. Su secuencia no esquiva las de
  los cinco genes opcionales (almacén, umbral, reserva, distancia y longevidad) y se estorba con la del umbral: mejor no
  encender a la vez `sexo = gen` y `umbralCromosoma`.

## Tóxicos que aparecen un año (experimento 21)

Dos parámetros del cromosoma circular, a 0 por defecto (los tóxicos están desde el principio, con todo su coste). El porqué está en la
[ficha del experimento 21](experimentos/21-fosiles-de-transicion/EXPERIMENTO.md).

- **`inicioToxicos`.** Hasta que empieza ese año, los tóxicos no cuestan nada. Las capacidades de resistirlos ya existen, pero no sirven.
- **`aniosSubidaToxicos`.** Desde ese año, el coste sube en línea recta, de 0 al entero, durante esos años. Se recalcula al empezar cada día; con 0, llega de golpe.
- No gastan azar. Valen a la vez para los dos tóxicos, y se multiplican por lo que cueste el tóxico en cada casilla y por lo que no se resista.

## Parásitos con un hospedador modelo (experimento 24)

Apagados por defecto (`parasitos = no`); solo con el cromosoma circular. El porqué está en la
[ficha del experimento 24](experimentos/24-parasitos/EXPERIMENTO.md), y el código, en `js/motor/parasitos.js`.

- **Un parásito no ocupa casilla:** vive dentro de un organismo y muere con él. Caben `parasitosPorHospedador`. Lleva un modelo (una cadena de letras tan larga como el cromosoma), el
  gen del robo, un testigo del robo y una reserva.
- **En cada ciclo, antes de los turnos de los organismos,** pasa a su reserva la parte de la energía de su hospedador que diga su gen (`tipoRobo = fraccion`) o esa cantidad
  (`cantidad`), sin pasar de la que haya. Con `energiaCriaParasito` en la reserva, la gasta en una cría.
- **La cría** muta el modelo (`mutacionModelo` por letra) y el robo (`sigmaRobo`). Entra en un organismo al azar, de los que haya a `radioContagio` casillas o menos con sitio y que se
  diferencien de su modelo en menos de `umbralInfeccion` de las letras, posición a posición. Si no hay ninguno, se pierde, y la energía también.
- **Aparecen** al empezar el año `anioParasitos`, o al acabar el arranque si es más tarde: `parasitosIniciales`, cada uno con el cromosoma de su hospedador de modelo.
- **`transmisionVertical`.** Probabilidad de que cada parásito pase a la cría de su hospedador, sin gastar energía. Con 0, las crías nacen sanas.
- **`vecinasMinimas`** (en «mortalidad», y vale sin parásitos): cuántas vecinas se cuentan como mínimo para la muerte al azar. Con 8, todos mueren con la misma probabilidad.
- **Energía.** Lo robado (`robado`) se resta de la energía de los organismos. Se queda en las reservas de los parásitos, se gasta en sus crías (`gastoCriasParasitos`) o se pierde cuando
  mueren (`energiaParasitosMuertos`).

## Tamaño del cuerpo (experimento 31)

Se enciende con `tamano = si`; apagado (por defecto) no gasta azar ni cambia nada. No actúa con la cadena trófica ni con las rutas
metabólicas. El código está en `js/motor/tamano.js`.

- Cada organismo lleva el gen `tamano`, *s*, y su testigo `testigoTamano`. Los dos se siembran con el logaritmo uniforme entre `tamanoInicialMin` y
  `tamanoInicialMax`, y mutan al nacer multiplicándose por *e* elevado a una normal de desviación `sigmaTamano`. No cambian en vida.
- La luz recibida se multiplica por *s*^`expCaptacion`. Se aplica al final: después de la fotosíntesis y del suelo y, con `zonasLuz`, a lo que ya le ha tocado en el
  reparto de su zona (los contadores de la luz por zonas no lo incluyen).
- El mantenimiento se multiplica por *s*^`expMantenimiento`.
- La reserva de la cría es `reservaCriaTamano` · *s*^`expCria`. El umbral es lo que cuesta una cría, K(*s*) = `costeCriaFijo` + (1 + `costeCriaProporcional`) ·
  reserva, y la capacidad, `almacenTamano` · K(*s*). Los tres sustituyen a los genes sueltos, que siguen existiendo pero no actúan. Si el
  cromosoma los leía, sus lecturas se apagan (`almacenCromosoma`, `umbralCromosoma`, `reservaCromosoma`).
- Con capacidades, el ataque y la defensa se multiplican por *s*^`expFuerza` al compararlos. La defensa que prestan los unidos (`defensaUnida`)
  no se multiplica.
- En cada ciclo se cobra primero la luz, hasta la capacidad, y después se paga el gasto. Por eso, si `almacenTamano` es pequeño, quien gasta por
  ciclo más de (`almacenTamano` − 1) · K(*s*) no llega nunca al umbral y no cría.

## Contabilidad de energía

`mundo.cont` acumula cada partida. Siempre se cumple:

```
energía total = energía inicial + ingreso − gastoFijo − movimiento − testigos
                − reproduccion − recorteCria − energiaMuertos − robado
```

- `ingreso`: luz realmente almacenada. `desperdicio`: luz que no cupo.
- `gastoFijo`: mantenimiento más capacidad más freno del tamaño. `gastoCapacidad`: la parte debida
  a la capacidad. `gastoReserva`: la parte debida al freno del tamaño (`costeReserva`).
- `movimiento`: lo que costarían los saltos si no hubiera testigos.
- `testigos`: todo lo que se paga por los genes testigo (0 con `testigos = uno` o si son
  gratis): el gasto del de la capacidad, el salto del de la velocidad, el sobrecoste de los
  saltos por el peso del de la capacidad y la parte del de la reserva en cada nacimiento.
- `reproduccion`: el coste de reproducirse, sin contar lo que recibe la cría ni el testigo.
- `recorteCria`: reserva dada que no cupo en la cría.
- `energiaMuertos`: la energía que tenía cada organismo al morir (negativa en la inanición).

## Qué se mide

Una muestra por día simulado. Las series tienen tamaño fijo: cuando se llenan, promedian
sus puntos de dos en dos y siguen, así que cubren toda la historia sin crecer.

- Población, nacimientos y muertes por causa.
- Reparto de cada gen a lo largo del tiempo (histograma en escala logarítmica).
- Ocupación, velocidad media y capacidad por latitud a lo largo del tiempo.
- Presupuesto de energía por organismo y ciclo.
- **Desplazamiento de los linajes.** Cada organismo hereda la posición que tenía su línea
  en el último solsticio (`yRef`) y el desplazamiento en latitud acumulado por los saltos de
  esa línea desde entonces (`movAcum`). La media de `y − yRef` es lo que se han movido los
  linajes supervivientes; la de `movAcum` es la parte debida a saltos; la diferencia se debe
  a dónde nacieron las crías. Ambas se reinician en cada solsticio.

- **Rastro de linaje** (opcional, para análisis; `activarRastro` y `anotarRastro` en
  `mundo.js`). Cada organismo lleva una tira de anotaciones que sus crías heredan tal cual.
  Anotando la fila de todos en instantes sucesivos, cada organismo vivo acaba con la
  trayectoria en latitud de su línea de antepasados. No altera la simulación ni se guarda
  con ella. No dice nada de los linajes extinguidos ni distingue antepasados entre sí.

- **Las especies.** Organismos y velocidad media de cada una, y fidelidad media de los
  herederos.
- **Seguimiento de vida** (opcional, para análisis; `activarSeguimiento` en `mundo.js`). De
  cada organismo se acumula lo que se mueve él mismo desde que nace: desplazamiento neto,
  camino recorrido y cambios de casilla. Al morir se avisa con sus datos. No altera la
  simulación ni se guarda con ella.

Con el salto a ciegas, ningún individuo puede seguir al sol a propósito. Lo que se observa
es migración de linaje: sobreviven y se reproducen los que casualmente fueron hacia la luz.

## Dos minerales y trueque (experimento 26)

Con `trueque = si` (por defecto, `no`: nada cambia y no se gasta azar). El código está en `js/motor/trueque.js`.

- **Minerales.** Hay dos, A y B. El tablero se parte en `2 · franjasMinerales` zonas de columnas que se alternan. En cada
  ciclo, antes de los turnos, cada organismo recoge de su casilla `aporteMineral · (1 + c)` del mineral de su zona y
  `aporteMineral · (1 − c)` del otro, con c = `contrasteMinerales`. Guarda hasta `reservaMineral` de cada uno.
- **Criar** gasta `mineralPorCria` de A y otro tanto de B, además de la energía de siempre. Sin los dos no se cría. La cría
  nace sin nada guardado. Los minerales no se devuelven al morir ni se agotan en la casilla.
- **Gen `disposicion`**, entre 0 y 1, con su testigo. Muta con una normal de desviación `sigmaTrueque` y rebota en 0 y en 1.
- **Trueque.** Después de recoger y antes de los turnos, en el orden de los turnos, cada organismo ofrece con probabilidad
  `frecuenciaTrueque · disposición` a una de sus 8 vecinas al azar. Si `turnoTrueque = si`, en ese ciclo ya no puede criar. El vecino acepta con
  probabilidad igual a su disposición. Hay trato si a uno le sobra A (tiene más A que B) y al otro le sobra B, los dos tienen para
  dar y a los dos les cabe lo que reciben. Se cambian `loteTrueque` por `loteTrueque`.
- **`tipoCambio = heredable`** añade el gen `precio`, con su testigo: lo que pide por cada unidad que da. Hay trato si el producto
  de los dos precios no pasa de 1. Se cierra en la media geométrica de lo que pide uno y lo máximo que daría el otro.
- **`truequeMueve = no`** es un control: los tratos se hacen y se cuentan, pero nada cambia de manos.

## Suelo que hacen los muertos (experimento 30; `suelo = si`)

Con `suelo = no` (por defecto) nada de esto interviene ni gasta azar. El código está en `js/motor/suelo.js`.

- Cada casilla tiene una cantidad de suelo. La roca suelta `rocaPorCiclo` por casilla y ciclo; lo que no coge el ocupante en ese ciclo se pierde.
- Cada organismo hereda `pide`, lo que intenta coger por ciclo (mutación normal de desviación `sigmaPedir`, con rebote en 0). Coge primero de la roca y
  después del suelo de su casilla, y nada que no le sirva. Un gen testigo se sortea y muta igual, no cuesta y no hace nada.
- De la luz que llega, L, aprovecha `luzSinSuelo`·L + `rendimientoSuelo`·(lo cogido), como mucho L.
- Paga `costePedir`·`pide` por ciclo, encuentre suelo o no. Va en `gastoFijo`, y aparte en `gastoPedir`.
- Lo cogido se queda en el cuerpo. Al acabar el ciclo en que muere, por la causa que sea, `restosSuelo` de ello (`restosTierraNueva` en la tierra nueva) pasa al suelo de su
  casilla y el resto se pierde. Quien pide menos que `restosDesde` no deja nada. Las crías nacen sin nada.
- La tierra nueva son las últimas `tierraNueva`·columnas: no se siembra en ella y su suelo empieza en `sueloTierraNueva`; el del resto, en `sueloInicial`.
- Cuenta: suelo + cuerpos = suelo inicial + cogido de la roca − perdido al morir (`comprobarInvariantes`).
