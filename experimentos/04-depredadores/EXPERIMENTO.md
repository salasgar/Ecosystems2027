# Experimento 4: plantas, herbívoros y carnívoros

**Característica:** 6, complejidad ([FILOSOFIA.md](../../FILOSOFIA.md)).

**Estado (2026-12-25): fase 4 hecha; la medida principal no distingue nada en el punto base (ver
«Resultados»). Fase 5 (robustez) hecha: en ningún punto se cumple la hipótesis, y con día y noche y luz
3,6 ocurre lo contrario en las 40 parejas (ver «Fase 5: robustez» en «Resultados»).**
**En 128 × 64,** con día y noche y luz 3,6, los carnívoros acaban con los herbívoros (40 de 40). En 256 × 128 no pasa en 10 años (0 de 12). En 64 × 32 pasa también con luz uniforme, pero solo en parte: 14 de 24 con carnívoros y 3 de 24 sin ellos, y 4 y 3 de 14 quitando las que tienen extinciones el primer año. ([Comprobación](../comprobaciones-1-a-6/RESULTADOS.md), 30-12-2026.)
El motor tiene todo lo de esta ficha y pasa sus tests; los experimentos 1-3 siguen dando lo
mismo, número a número. Juan Luis fijó la medida principal y los parámetros de los carnívoros
(mantenimiento 0,5 y coste del intento 0,5) a propuesta de Claude, tras el punto 8 de la
calibración. El `parametros.json` de esta carpeta tiene esos parámetros. Para verlo en la app
lleva además los carnívoros al 1 % desde el principio y la semilla de calibración 101; en el
experimento, la base va con `densidadCarnivoros = 0` y los carnívoros solo entran en la rama
«con» (ver «Órdenes»). Resultados en `resultados/experimento/`.

## Pregunta e hipótesis

**Hipótesis de Juan Luis:** un ecosistema con carnívoros es más estable que uno sin
carnívoros. Sin carnívoros es más probable que se extinga alguna especie.

Preguntas secundarias, que salen del mismo montaje:

1. ¿Hacia qué valor evoluciona la `fidelidad` (probabilidad de heredar el rumbo) en
   herbívoros y en carnívoros? ¿Es el mismo en los dos?
2. ¿Qué exponente `k` del coste de la semilla hace que convivan plantas de semilla corta y
   plantas de semilla larga?
3. ¿Cuánto músculo (`fuerza`) les compensa a los carnívoros, sabiendo que les hace más
   pesados?
4. ¿Qué modalidad de movimiento prevalece sobre las otras, en herbívoros y en carnívoros?

## En qué cambia el modelo

### Dos capas

En cada casilla caben **una planta y un animal** (herbívoro o carnívoro). Sin esto, un
herbívoro no podría ponerse encima de la planta que se come. Herbívoros y carnívoros
compiten entre sí por el sitio en la capa animal; las plantas, entre ellas.

### Nueve especies

Las plantas, y cuatro modalidades de movimiento para los herbívoros y otras cuatro para los
carnívoros. Las dos últimas las pidió Juan Luis el 2026-12-09, para ver qué modalidad de
desplazamiento prevalece.

| Modalidad (`especie`) | Cómo se mueve | Gen propio |
|---|---|---|
| errante (0) | salta a ciegas: una normal de desviación `v` en cada eje | — |
| heredero (2) | en línea recta; nace con el rumbo de su progenitor con probabilidad `fidelidad`, y si no, con uno al azar | `fidelidad` ∈ [0, 1] |
| por tramos (3) | nace con un rumbo al azar; cada `tramo` ciclos sortea otro | `tramo` (ciclos); muta multiplicando, como la capacidad |
| con giro (4) | en cada ciclo su rumbo gira un ángulo normal de desviación `giro` | `giro` (radianes por ciclo); muta sumando `sigmaGiro · N(0,1)` y no baja de 0 |

Todas avanzan `v` casillas por ciclo y rebotan en los polos, salvo la errante: su salto mide de
media 1,25 · `v` (una normal de desviación `v` en cada eje) y paga lo mismo, así que, con la misma
`v`, recorre un 25 % más por el mismo precio. Casos límite: un heredero con fidelidad 0, uno «por
tramos» con tramo enorme y uno «con giro» con giro 0 se mueven igual que la especie «con rumbo»
del experimento 2; con giro muy grande, el rumbo de cada ciclo es casi independiente del anterior.
La especie se hereda sin cambios; la de cada animal sembrado se sortea con
`fraccionHerederosAnimales`, `fraccionTramosAnimales` y `fraccionGiroAnimales` (el resto,
errantes).

### Plantas

- Viven de la luz como los organismos del experimento 1, con un mantenimiento más bajo
  (`mantenimientoPlanta`).
- No tienen gen de velocidad.
- Gen nuevo, **distancia de la semilla** `d` (en casillas). Muta como la capacidad:
  se multiplica por `e^(sigmaLog · N(0,1))`.
- La semilla sale en una dirección al azar, uniforme en el ángulo, y cae en
  `(x + d·cos α, y + d·sen α)`.
- **Coste de una semilla:** el de una cría de ahora más `costeSemilla · d^expSemilla`.
  `expSemilla` es el exponente al que Juan Luis llama `k`. Se llama así en el código porque
  `k` ya es el coste del salto.
- **La semilla se paga siempre.** Si cae en una casilla con planta, en la casilla de la
  madre o fuera del tablero por un polo, se pierde y el coste ya está pagado. Esto es
  distinto de lo que hacen ahora los autótrofos, que no pagan si la casilla está ocupada.

### Herbívoros y carnívoros

- No reciben luz. Pagan mantenimiento, el coste de su capacidad y el del salto.
- **Coste del salto:** `costeMovimiento · v^α · peso^β`, con `α = 3` y `β = 2` por defecto
  (lo de ahora). Los dos exponentes pasan a ser parámetros. Con `α = 3` y velocidades por
  debajo de una casilla por ciclo, ir despacio sale casi gratis por casilla recorrida; ver
  la cuenta en «Por qué el exponente 3».
- **Rebote en los polos.** Si el paso de un heredero se sale por un polo, se invierte la
  componente norte-sur de su rumbo (`θ → −θ`) y da el paso con el rumbo nuevo. Un errante
  que se sale por un polo se queda donde está, como ahora.
- **Rumbo heredado:** la cría de un heredero recibe el rumbo que lleva su progenitor en ese
  momento, ya rebotado si ha rebotado.

**Herbívoros: comer.** Después del salto, si en su casilla hay una planta, **se la come
entera**: la planta muere (causa «comida») y el herbívoro gana `eficienciaHerbivoro · E_planta`,
recortado a su capacidad. Le pasa igual si no se ha movido o si acaba de nacer encima de
una planta.

**Carnívoros: cazar.** (Regla de Juan Luis, 2026-12-09.)

- Gen nuevo, **fuerza** `F ≥ 0`. Muta como la velocidad: se le suma
  `sigmaFuerza · N(0,1)` y, si sale negativa, queda en 0.
- El músculo pesa: `peso = E + pesoCapacidad · C + pesoBaseCarnivoro + pesoMusculo · F`.
  Con el coste del salto proporcional a `peso²`, más fuerza es más caro moverse.
- **Primero se mueve y luego ataca.** Puede atacar a cualquier herbívoro que esté en una de
  las 8 casillas que rodean la suya. Si hay varios, elige uno al azar.
- **Probabilidad de éxito:** `P = 1 − 1/(1 + F) = F/(1 + F)`. Con `F = 0` no caza nunca;
  con `F = 1` acierta la mitad de las veces; si `F` es muy grande, se acerca al 100 %.
- **Cada intento cuesta** `costeAtaque` de energía, tenga éxito o no.
- Si tiene éxito, el herbívoro muere (causa «cazado») y el carnívoro gana
  `eficienciaCarnivoro · E_herbívoro`, recortado a su capacidad. Se queda en su casilla.
- Como mucho, un ataque por ciclo. Ataca aunque esté lleno: lo que no le cabe se pierde.
- Un carnívoro no ataca a otro carnívoro ni come plantas. Si intenta saltar a una casilla
  ocupada por un animal, no salta, como ahora.

**Por qué hace falta el coste del ataque.** Un carnívoro con un herbívoro al lado lo ataca en
cada ciclo hasta que el herbívoro se aleja. Tras `n` intentos, la probabilidad de cazarlo es
`1 − 1/(1+F)ⁿ`. Si los herbívoros van despacio, `n` es grande y casi cualquier fuerza basta.
Sin coste por intento, el músculo solo añadiría peso y `F` evolucionaría hacia 0 por la forma
de la regla, no por la biología. Con el coste, el gasto esperado por presa cazada es
`costeAtaque · (1 + F)/F`: poca fuerza obliga a muchos intentos caros, y mucha fuerza pesa.
Hay un óptimo intermedio.

Se pensó también en que el herbívoro huyera tras un ataque fallido. Se prefirió el coste,
que es más sencillo. La huida queda como alternativa si `F` no se comporta como se espera.

## Turno de cada organismo

Todos los organismos, de los tres niveles, actúan en una sola lista sorteada en cada ciclo,
como ahora. Las crías no actúan en el ciclo en que nacen.

**Planta:** luz → gasto fijo → inanición → muerte al azar → semilla.

**Animal:** gasto fijo → coste del salto → inanición → muerte al azar → salto →
comer (herbívoros) o atacar (carnívoros) → reproducción.

## Decisiones tomadas

| Decisión | Quién | Por qué |
|---|---|---|
| Los herbívoros se comen la planta entera | Juan Luis | Es la misma regla que en los carnívoros, y los huecos que dejan favorecen la dispersión |
| La semilla se paga aunque se pierda | Juan Luis | La semilla ya está hecha. Si no se pagara, lanzar lejos casi no tendría riesgo |
| La fuerza es un gen | Juan Luis | Para ver a qué equilibrio llegan músculo y peso |
| El carnívoro ataca a un herbívoro de una casilla vecina, elegido al azar, con éxito `F/(1+F)` | Juan Luis | No tiene que acertar en la casilla exacta de la presa |
| Cada intento de caza cuesta energía | Juan Luis | Sin coste, los intentos repetidos hacen inútil la fuerza |
| Tras cazar, el carnívoro no se mueve; un ataque por ciclo; ataca aunque esté lleno | Claude, revisable | Lo más sencillo, y lo mismo que con el herbívoro lleno |
| El coste de la semilla es `c · d^k`, con `k` como exponente | Juan Luis | Lo que dijo: «la kª potencia de la distancia» |
| Los exponentes del salto, `α` y `β`, son parámetros, 3 y 2 por defecto | Claude, revisable | Así los experimentos 1-3 dan lo mismo, número a número |
| En el experimento 4, `α = 3` | Juan Luis, 2026-12-09 | Se probó `α = 1` en un modelo de juguete: la velocidad se queda por debajo de 1 casilla por ciclo, no en varias (ver «Prueba con `α = 1`») |
| La muerte al azar cuenta los vecinos de la misma capa | Claude, revisable | Una planta no se agobia por tener un animal encima |
| Las crías de los animales siguen la regla de ahora (se sondea una casilla; si está ocupada, no se paga nada) | Claude, revisable | Solo se cambia la regla en la semilla, que es lo que pidió Juan Luis |
| Comer va después del salto y vale también sin moverse | Claude, revisable | Así una cría que nace encima de una planta puede comérsela |
| Parámetros separados por nivel: mantenimiento, peso base, eficiencia | Claude, revisable | Es lo mínimo para que una planta gaste poco y un carnívoro pese más |
| Sin estaciones ni ciclo día/noche (luz «uniforme»: g/2 en cada ciclo y casilla) en el experimento principal; las estaciones, como prueba de robustez | Juan Luis, 2026-12-09 | El invierno sería otra causa de extinción que se confundiría con la falta de carnívoros |
| Se calibra solo con parámetros, sin reglas nuevas que estabilicen | Juan Luis, 2026-12-09 | La inestabilidad sin carnívoros es lo que la hipótesis dice que los carnívoros corrigen |
| No hay que estabilizar el sistema sin carnívoros: interesa que tienda a la extinción | Juan Luis, 2026-12-09 | Para ver si los carnívoros lo estabilizan. Lo que sí hace falta es que el hundimiento no sea instantáneo, para que los carnívoros tengan tiempo de actuar |
| Las parejas se separan en el instante 0 (misma siembra de plantas y herbívoros; carnívoros solo en una rama) | Claude, 2026-12-09, revisable | Un sistema que tiende a la extinción no aguanta un calentamiento |
| Rangos iniciales propios para los genes de los animales | Claude, 2026-12-09 | Compartían con las plantas capacidades de hasta 3000, que los hacían demasiado pesados para moverse |
| Reposición en el arranque: ≈30 días, hasta 10 por especie, en las dos ramas, con genes nuevos de los rangos iniciales | Juan Luis, 2026-12-09 | Que ninguna especie se extinga por la siembra antes de que el ecosistema eche a andar |
| Semillas del experimento: 201-240 (antes 1-40); las de calibración, 101 en adelante | Juan Luis, 2026-12-09 | La primera calibración usó por error las semillas 1-6. Así el experimento corre con semillas que no se han mirado |
| La reposición se comprueba una vez al día; el arranque de los carnívoros añadidos en marcha cuenta desde que se añaden | Claude, 2026-12-09, revisable | Comprobarlo en cada ciclo costaría un censo por ciclo y no cambia la idea. Con las parejas desde el instante 0, las dos ventanas coinciden |
| Medida principal: si la rama se queda sin ningún herbívoro antes de `T` | Juan Luis, 2026-12-09, a propuesta de Claude | La anterior (cuántas modalidades de herbívoros siguen vivas) tampoco distingue: en la calibración con reposición queda exactamente una en casi todas las ejecuciones, con y sin carnívoros (punto 8). Se decidió antes de correr ninguna semilla del experimento |
| Carnívoros: mantenimiento 0,5 y coste del intento 0,5 | Juan Luis, 2026-12-09, a propuesta de Claude | Sobreviven en 6 de 6 semillas de calibración con los dos costes; es el centro de la zona viable, y con un intento caro la pregunta de la fuerza sigue teniendo interés |
| `T` = 50 años, 40 parejas (semillas 201-240), tablero de 128 × 64, censo cada 10 días | Claude, 2026-12-09, dentro de lo aceptado por Juan Luis | Lo que ya decía la fase 4. Tarda menos de lo calculado (unos 7 s por pareja y año) |

## Por qué el exponente 3

Juan Luis temía que `v³ · peso²` fuera demasiado duro para que el ecosistema fuera viable.
Es una cuenta aproximada, todavía sin simular.

Para un herbívoro que va en línea recta, el balance por ciclo es
`neto = a·v − K·v^α − m`, con `a = ρ · eficiencia · E_planta` y `K = k · peso^β`:

- `ρ` es la fracción de casillas con planta.
- `v` son las casillas nuevas que descubre por ciclo, como mucho una: un salto de 2 casillas
  se salta la de en medio.

Hay una velocidad óptima intermedia en cuanto `α > 1`. El herbívoro es viable si
`(1 − 1/α) · a · v* > m`.

Con `k = 5·10⁻⁴`, `m = 1` y un herbívoro de peso ≈250 (`K ≈ 31`):

| `α` | Viable si | Velocidad que evoluciona |
|---|---|---|
| 3 | `a > 5,9` | óptimo interior, ≈0,5 |
| 2 | `a > 11` | óptimo interior |
| 1 | `a > 31` | ninguno: todos van a la máxima |

Con eficiencia 0,5 y plantas de `E ≈ 100`, `a > 5,9` es lo mismo que una planta en el 12 % de
las casillas; las plantas solas llenan el 70-90 %. El riesgo real es el contrario: que los
herbívoros arrasen las plantas. Lo que castiga a los carnívoros pesados es `β`: con `α = 3`,
la mejor ganancia neta va como `1/peso`.

Reservas: `E_planta` y el peso del herbívoro son estimaciones. La cuenta supone plantas
repartidas por igual. El errante vuelve a pasar por casillas ya visitadas, así que necesitará
más; no está cuantificado.

### Prueba con `α = 1`

Juan Luis propuso bajar el exponente a 1 para que un herbívoro típico saltara varias
casillas. Se probó el 2026-12-09 en un modelo de juguete (`juguete/`, con su salida), aparte del motor, solo con
herbívoros.

- **El modelo:** plantas que rebrotan a ritmo fijo, sin luz ni estaciones. Las dos especies
  de herbívoros comen al aterrizar. 128 × 64 casillas, 100 000 ciclos, 2 semillas por
  configuración.
- **Lo que salió:**

  | Coste | Velocidad mediana | Extinciones al arrancar |
  |---|---|---|
  | `v¹`, k = 7,5·10⁻⁵ | 0,81–0,97 | 1 de 2 |
  | `v¹`, k = 2·10⁻⁴ | 0,66–0,80 | 1 de 2 |
  | `v³`, k = 5·10⁻⁴ | 0,29–0,34 | 0 de 2 |

- **Por qué no salen varias casillas.** Comiendo solo en la casilla donde cae, un salto largo
  se salta las de en medio: más de una casilla por ciclo cuesta más y no da más comida.
- **Los errantes se extinguieron en las seis ejecuciones,** en la hambruna que sigue a la
  explosión inicial (el campo empezaba lleno de plantas maduras). Sobre ellos no dice nada.
  En el experimento, los herbívoros se sueltan en pequeño número.
- **La fidelidad bajó a ≈0,1,** cuando sin selección estaría en torno a 0,5. Hipótesis sin
  comprobar: la cría que sigue el rumbo de su madre va por donde ya no quedan plantas.

## Cómo se pone a prueba la hipótesis

### Medidas, fijadas antes de mirar resultados

- **Principal (cambiada por segunda vez el 2026-12-09, decisión de Juan Luis a propuesta de
  Claude, antes de correr ninguna semilla del experimento):** si la rama se queda **sin ningún
  herbívoro** antes de los `T` = 50 años, comparado pareja a pareja (con y sin carnívoros,
  misma semilla) con la prueba exacta de McNemar. Las especies de carnívoros no cuentan: la
  rama con carnívoros tiene más especies que se pueden extinguir, y contarlas iría contra la
  hipótesis por la forma de contar, no por la biología.
  - Primera versión: «si se extingue alguna de las especies comunes». No distingue nada: los
    herbívoros errantes se extinguen en todas las ejecuciones de la calibración, en las dos
    ramas, en 4-8 días.
  - Segunda versión: cuántas de las **cuatro modalidades de herbívoros** siguen vivas a los
    `T` años. Tampoco distingue: con la reposición en el arranque queda exactamente una
    modalidad en 47 de las 48 ejecuciones con carnívoros y en todas las que no los tienen
    (punto 8 de la calibración). Pasa a dato secundario.
- **Secundaria:** cuántas modalidades de herbívoros siguen vivas a los `T` años, y cuáles.
- **Secundaria:** el día en que la rama se queda sin herbívoros, en las que pasa.
- **Secundaria:** cuánto oscilan las poblaciones de las especies comunes, medido con el
  coeficiente de variación del logaritmo de la población en los últimos años.
- **Secundaria:** el tiempo hasta la primera extinción.
- **Las extinciones se cuentan desde que acaba el arranque** (ver «Reposición en el arranque»).
- **Se anota aparte:** si los carnívoros se extinguen en el tratamiento con carnívoros. Esas
  ejecuciones **no se quitan** del análisis, porque quitarlas también sesgaría el resultado.
  Se cuentan en su tratamiento y se informa de cuántas son.

### Reposición en el arranque (decidida e implementada el 2026-12-09)

Idea de Juan Luis: durante el arranque, el motor repone individuos de cualquier especie que
baje de 10, para que ninguna se extinga antes de que el ecosistema eche a andar. Acordado así:

- El arranque dura **unos 30 días** (parámetro). Los 100-200 ciclos de la idea original son 1-2
  días, y en la calibración los errantes caen hacia el día 4-8 y los carnívoros hacia el 10-30.
- Se aplica **igual en las dos ramas**: los herbívoros se reponen en las dos; los carnívoros,
  solo en la suya.
- Los repuestos llevan **genes nuevos al azar de los rangos iniciales**, como inmigrantes (no
  copias de los supervivientes, que no sirven si la especie llega a 0).
- Su energía se apunta en `cont.introducido`, como la de los animales añadidos en marcha.

**Cómo está hecha** (parámetros `diasArranque`, 0 por defecto, y `minimoArranque`, 10):

- Se comprueba **al empezar cada día** del arranque: cada especie (nivel × modalidad) con menos
  de `minimoArranque` individuos se completa hasta ese número. Dentro de un día una especie
  puede llegar a 0; a la mañana siguiente vuelve a tener 10.
- Solo se reponen las modalidades que se siembran (fracción inicial mayor que 0) y los niveles
  que hay en ese mundo: en la rama sin carnívoros no aparece ninguno.
- El arranque de cada nivel cuenta desde que se siembra o, si se añade en marcha
  (`introducir`), desde ese momento. En las parejas desde el instante 0 es el mismo para
  herbívoros y carnívoros.
- **Desde el 2026-12-29, también las plantas** (Juan Luis: «hay que añadir organismos de cualquier especie que
  no llegue a un mínimo de individuos, da igual si son plantas o animales»). Antes solo se reponían animales.
- Los repuestos van a casillas libres de su capa (la de plantas o la de animales) elegidas al azar, con la energía de un
  sembrado (su umbral, recortado a su capacidad), y actúan ya en ese ciclo. Se cuentan en
  `cont.repuestos`.
- `herramientas/cadena.mjs` no da por extinguida una especie mientras dure el arranque de su
  nivel, y no para la simulación aunque se queden sin animales.

### Diseño por parejas

Cada semilla da una pareja:

1. Plantas solas durante unos años de calentamiento.
2. Se añaden los herbívoros y se dejan unos años más.
3. Se guarda ese estado y de él salen las dos ramas: una **sin carnívoros** y otra **con
   carnívoros**, añadidos en ese momento.

Las dos ramas parten del mismo mundo, así que la diferencia entre ellas solo puede deberse
a los carnívoros. Las extinciones se comparan con la **prueba exacta de McNemar** sobre las
parejas en las que una rama se extingue y la otra no.

Para que esto se pueda hacer, el motor tiene que poder **añadir organismos a un mundo ya en
marcha**. El guardar y cargar ya existe.

### Fases

1. **Plantas solas.** Barrido de `expSemilla` y `costeSemilla`. Para medir la diversidad se
   usan el reparto de `d` (histograma en escala logarítmica) y su rango intercuartílico en
   `log d`. Se busca la zona en la que el reparto tiene más de un pico, o es más ancho.
2. **Plantas y herbívoros.** Ajuste de eficiencia, mantenimiento y peso base del herbívoro,
   con **semillas de calibración** (101 en adelante), distintas de las del experimento. El
   objetivo es que los herbívoros vivan años, no que no se extingan nunca: si se ajusta
   hasta que no se extingan, la hipótesis ya no se puede poner a prueba.
3. **Se añaden los carnívoros.** Solo se ajustan los parámetros propios de los carnívoros,
   con semillas de calibración, hasta que sobrevivan con frecuencia. **Lo fijado en la fase 2
   no se vuelve a tocar.**
4. **El experimento.** Semillas de la 201 a la 240 (ver la decisión sobre las semillas), por
   parejas desde el instante 0, `T` = 50 años. Lanzado el 2026-12-09. Con 40 parejas se distingue, por ejemplo, un 20 % de extinciones de
   un 50 %.
5. **Robustez.** Se repite en 3 o 4 puntos de parámetros (más o menos luz, carnívoros más o
   menos eficientes), porque el resultado puede depender de dónde se esté. Los puntos y las
   medidas están en «Fase 5: plan».

### Qué se puede esperar, y por qué no está decidido

- **A favor:** un depredador que caza sobre todo al herbívoro abundante impide que este
  expulse al otro (depredación «clave»). En el experimento 2 los organismos con rumbo ya
  son el 85-95 %, así que es plausible.
- **En contra:** un depredador también puede amplificar las oscilaciones de las presas hasta
  la extinción, sobre todo con mucho alimento («paradoja del enriquecimiento»).

## Lo que se ha añadido al motor

Cada mecanismo nuevo es una opción que, apagada, **no cambia nada**: los experimentos 1-3
dan lo mismo, número a número (`tests/replicabilidad.test.js`). Hecho todo salvo, del 8, las
series y gráficas de la app (las medidas están en la herramienta `herramientas/cadena.mjs`) y,
del 9, enseñar las plantas que hay debajo de los animales: el mapa tiene un modo de color
«Cadena trófica» con un color por nivel y modalidad, y el animal tapa a la planta de su casilla. Tests en
`tests/cadena.test.js`.

1. Capa animal separada de la vegetal, y nivel trófico en cada organismo.
2. Semilla a distancia `d`, con su coste, y que se pague aunque se pierda.
3. Rebote del rumbo en los polos (en el experimento 2 el organismo se queda pegado).
4. Comer plantas; cazar herbívoros con la fuerza; el músculo en el peso.
5. Exponentes `α` y `β` del salto como parámetros.
6. Mantenimiento, peso base y eficiencia por nivel.
7. Añadir organismos a un mundo en marcha, para el diseño por parejas.
8. Medidas nuevas: población por especie, extinciones con su fecha, reparto de `d`, de la
   `fuerza` y de la `fidelidad` de cada nivel, y las nuevas partidas de energía (comida,
   cazada, perdida por la eficiencia), para que la contabilidad siga cuadrando.
9. Interfaz: el mapa tiene que enseñar las dos capas.
10. Reposición en el arranque (`diasArranque`, `minimoArranque`; `reponer` en `mundo.js`).

**Tiempo de cálculo estimado.** El experimento 2 tarda unos 25 s por año y semilla en
128 × 64. Las 40 parejas a 50 años, más el calentamiento, salen por unas 5 horas con 6 hilos,
y algo más con la segunda capa. En 64 × 32 sería la cuarta parte.

## Calibración (terminada el 2026-12-09)

Tablero de 64 × 32, luz uniforme, plantas con mantenimiento 0,4 y densidad inicial 0,5, cuatro
modalidades de movimiento a partes iguales. Archivos de trabajo fuera del repositorio hasta que
haya parámetros definitivos.

1. **Explosión y hundimiento muy rápidos.** Con eficiencia 0,2, diez herbívoros pasan a 116 en
   200 ciclos (se comen 1356 plantas) y desaparecen antes del ciclo 600. Con eficiencias de
   0,02 a 0,1 y mantenimientos de 0,5 a 2, los herbívoros se extinguen el primer año en 25 de
   27 ejecuciones (3 semillas por punto).
2. **Las plantas evolucionan hacia ser mala comida.** Con herbívoros (eficiencia 0,1,
   mantenimiento 0,5, densidad 0,02), en 30 000 ciclos la mediana del umbral de las plantas
   baja de 175 a 35, la de la reserva que dan a la semilla de 70 a 7 y la de la distancia de
   la semilla de 4,3 a 2,2; la energía mediana de una planta, de 148 a 26. Sin herbívoros no
   cambia nada de eso en 60 000 ciclos (energía mediana ≈ 119). Con plantas tan pobres, los
   pocos herbívoros que quedan no llegan a su umbral y dejan de reproducirse. Una semilla.
3. **Primera pareja (eficiencia 0,2, carnívoros al 1 %, 2 semillas):** en las dos ramas se
   extingue todo animal entre el día 2 y el 10.
4. **Escala de tiempo de los herbívoros** (parejas desde el instante 0, carnívoros al 2 %;
   velocidad inicial máxima 0,1/0,2/0,5, umbral inicial 100-400 o 300-1000, eficiencia 0,2 o 0,5;
   3 semillas): sin carnívoros, los errantes caen siempre en pocos días, pero a menudo quedan
   restos de herbívoros de otras modalidades (1-43) a los 2 años. **Los carnívoros mueren en
   todas las ejecuciones**, entre el día 2 y el 64.
5. **Por qué mueren los carnívoros.** Cazan bien al principio (32 herbívoros en los primeros
   100 ciclos) pero lo que cazan solo cubre su gasto (≈1 por ciclo) y no llegan a su umbral
   de reproducción, sorteado en el mismo rango que el de los herbívoros (300-1000).
6. **Parámetros propios de los carnívoros** (mantenimiento 0,2/0,4/0,7, coste del intento
   0,1/0,5, densidad 0,005/0,02; rangos iniciales de los animales ampliados a umbral 50-1000 y
   reserva 20-300; 3 semillas, 2 años). Con mantenimiento 0,2 los carnívoros acaban con los
   herbívoros en pocos días y mueren después; con 0,7 mueren de hambre. **Con 0,4, en 3 de 12
   ejecuciones con carnívoros conviven herbívoros y carnívoros a los 2 años**; en dos de ellas
   (semilla 2) la rama sin carnívoros había perdido todos sus herbívoros antes del día 36.
   Son 1 o 2 carnívoros supervivientes en un tablero de 64 × 32: manda el azar demográfico.
7. **Tablero de 128 × 64, 6 semillas, 3 años**, parejas desde el instante 0 con carnívoros al
   1 %; herbívoros al 2 %, eficiencia 0,5, velocidad inicial 0-0,2, umbral 50-1000, reserva
   20-300. Configuración en `resultados/calibracion/base.json` más lo que dice cada archivo;
   salida tal cual en `resultados/calibracion/` (un `.txt` de resumen y un `.csv` por punto).

   | Mantenimiento carnívoros | Coste del intento | Semillas con carnívoros vivos a los 3 años |
   |---|---|---|
   | 0,3 | 0,1 | 1 de 6 |
   | 0,3 | 0,5 | 3 de 6 |
   | 0,4 | 0,1 | 2 de 6 |
   | 0,4 | 0,5 | 2 de 6 |
   | 0,5 | 0,1 | 5 de 6 |
   | 0,5 | 0,5 | 5 de 6 (en una, solo 2 carnívoros) |

   - Cuanto más gastan los carnívoros, más a menudo sobreviven: los que gastan poco se
     multiplican deprisa, acaban con los herbívoros en 1-4 semanas y mueren después. Cuando
     eso pasa, la rama con carnívoros pierde todos sus herbívoros **antes** que la rama sin
     ellos.
   - Sin carnívoros, a los 3 años quedan herbívoros en 5 de las 6 semillas (en una, uno solo);
     casi siempre de una única modalidad, «con giro» o «por tramos».
   - **Los errantes se extinguen en todas las ejecuciones, en las dos ramas, en 4-8 días**, y
     de las cuatro modalidades de herbívoros se pierden casi siempre tres. Ver la pregunta
     sobre la medida principal.

8. **Tablero de 128 × 64 con reposición en el arranque** (30 días, hasta 10 por especie), 2026-12-09.
   Semillas de calibración 101-106, 3 años, parejas desde el instante 0 con carnívoros al 1 %, censo
   cada 2 días. Configuración en `resultados/calibracion-arranque/base.json` (la del punto 7 más el
   arranque) y `barrido.sh`; salida en esa carpeta y resumen en `resumen.txt` (`resume.mjs`).

   | Mantenimiento carnívoros | Coste del intento | Carnívoros vivos a los 3 años | De ellos, con 10 o más |
   |---|---|---|---|
   | 0,4 | 0,1 | 6 de 6 | 6 |
   | 0,4 | 0,5 | 5 de 6 (en la otra se acaban los herbívoros hacia el día 34 y los carnívoros el 44) | 5 |
   | 0,5 | 0,1 | 6 de 6 | 5 |
   | 0,5 | 0,5 | 6 de 6 | 5 |
   | 0,6 | 0,1 | 5 de 6 | 3 |
   | 0,6 | 0,5 | 5 de 6 | 0 |
   | 0,7 | 0,1 | 2 de 6 | 0 |
   | 0,7 | 0,5 | 3 de 6 | 0 |

   - **Medido:** sin carnívoros, a los 3 años quedan herbívoros en las 6 semillas, **siempre de
     una sola modalidad** (con giro en 3, heredera en 2, por tramos en 1). Las otras tres se
     extinguen entre el día 32 y el 54, es decir, en las tres semanas que siguen al arranque. Los
     errantes, entre el 32 y el 36, en todas las ejecuciones y en las dos ramas.
   - **Medido:** con carnívoros pasa lo mismo: en 47 de las 48 ejecuciones queda exactamente una
     modalidad de herbívoros (en la otra, ninguna). En la medida principal, las 48 parejas dan
     empate o pierde la rama con carnívoros (1 pareja).
   - **Medido:** con mantenimiento 0,4, en la rama con carnívoros hay más plantas (3700-5050 frente
     a 1870-2750 sin carnívoros, en las 6 semillas con coste 0,1): los carnívoros rebajan a los
     herbívoros y las plantas se recuperan.
   - **Hipótesis:** la reposición retrasa la exclusión entre modalidades, pero no la evita: en
     cuanto se deja de reponer, gana una en pocos días, haya carnívoros o no. Un carnívoro que
     ataca a un vecino al azar caza a cada modalidad en proporción a lo que abunda, así que no
     tiene por qué frenar a la que gana (la depredación «clave» suele pedir que el depredador
     prefiera a la presa abundante).
   - **Reservas:** 6 semillas y 3 años; la medida principal se fijó para `T` = 50 años.

## Fase 5: plan (fijado el 2026-12-25, antes de lanzar los lotes)

Propuesto por Claude y aprobado por Juan Luis el 2026-12-25, tras la calibración y antes de correr
ninguna semilla de esta fase.

### Calibración

30 puntos de parámetros, 6 parejas en cada uno (semillas 111-116), 10, 12 o 30 años. Todo lo demás,
como en la fase 4. Salida, órdenes y resumen en `resultados/calibracion-robustez/` (`resumen.txt`,
`tandas.sh`).

**Criterio de elección, escrito antes de ver los números:** puntos en los que los herbívoros sin
carnívoros se extingan en algunas semillas pero no en todas, y en los que los carnívoros
sobrevivan al arranque. No elegir por la diferencia entre ramas. **Ningún punto cumple las dos
condiciones**, así que los cuatro elegidos no salen de aplicar el criterio, sino de lo que puede
enseñar cada uno.

Extinciones de herbívoros en la calibración (de 6 parejas):

| Punto | Sin carnívoros | Con carnívoros | Se extinguen los carnívoros |
|---|---|---|---|
| Base (luz 2,4 uniforme) | 0 | 0 | 0 |
| Luz 1,2 / 1,6 | 5 / 1 | 4 / 3 | 6 / 6 |
| Luz 3,6 / 4,8 / 7,2 | 0 / 0 / 0 | 0 / 0 / 0 | 0 / 0 / 0 |
| Eficiencia de los carnívoros 0,5 / 0,65 / 1 | 0 / 0 / 0 | 0 / 0 / 0 | 6 / 2 / 0 |
| Día y noche, luz 2,4 / 3,6 / 4,8 | 1 / 0 / 0 | 2 / 6 / 6 | 6 / 6 / 6 |
| Estaciones 23°, luz 2,4 / 3 / 3,6 / 4,8 | 0 / 0 / 0 / 0 | 0 / 0 / 6 / 6 | 6 / 4 / 6 / 6 |
| Estaciones 45°, luz 2,4 / 3 / 3,6 / 4,8 | 3 / 0 / 0 / 0 | 5 / 2 / 5 / 6 | 6 / 4 / 5 / 6 |
| Tablero 64 × 32, luz 2,4 / 3,6 / 4,8 / 7,2 | 1 / 0 / 0 / 0 | 5 / 6 / 6 / 6 | 6 / 6 / 6 / 6 |
| Tablero 48 × 24, luz 4,8 / 7,2 | 0 / 0 | 6 / 6 | 6 / 6 |
| Eficiencia de los herbívoros 0,8 / 1 | 0 / 0 | 1 / 2 | 1 / 2 |
| Mantenimiento de los herbívoros 0,5 | 0 | 0 | 0 |
| Estaciones 45° y eficiencia de los herbívoros 1 | 5 | 6 | 6 |

- Las estaciones llevan también día y noche (`modoLuz = binaria`). Con más luz, basta el día y la
  noche para el hundimiento: no hacen falta las estaciones.
- En los tableros pequeños, muchas extinciones caen justo al acabar el arranque (días 30-60). Por
  eso no se ha elegido ninguno.
- Los puntos con herbívoros más voraces o que gastan menos se probaron buscando un régimen
  favorable a la hipótesis. No apareció.

### Los cuatro puntos

| Punto | Cambia respecto a la base | Para qué | Parejas (semillas) |
|---|---|---|---|
| `luz4.8` | `ganancia = 4.8` | Si el doble de luz desestabiliza | 20 (241-260) |
| `carnivoros-100` | `eficienciaCarnivoro = 1` | Si cazar con más provecho desestabiliza | 20 (241-260) |
| `dia-noche-luz3.6` | `modoLuz = binaria`, `ganancia = 3.6` | Confirmar el hundimiento con lo mínimo que lo provoca | 40 (241-280) |
| `estaciones45-luz2.4` | `modoLuz = binaria`, `inclinacion = 45` | El único de los cuatro en que los herbívoros solos se extinguen a menudo, así que la hipótesis tiene margen para ganar | 40 (241-280) |

En los dos primeros se espera empate en la medida principal, y lo que interesa es la oscilación. En
`estaciones45-luz2.4`, los carnívoros de la calibración murieron entre los días 190 y 390: ese punto
mide sobre todo el efecto de su paso.

`T` = 50 años, tablero de 128 × 64, parejas desde el instante 0, carnívoros al 1 %, arranque de 30
días y censo cada 10 días, como en la fase 4.

### Medidas

- **Principal**, en cada punto: si la rama se queda sin ningún herbívoro antes de `T`, contando
  desde que acaba el arranque. McNemar exacto bilateral, con la corrección de Holm por ser cuatro
  puntos, al 5 %. **A favor de la hipótesis:** se extinguen significativamente más ramas sin
  carnívoros. **En contra:** más con ellos. **Sin diferencia significativa:** no concluyente.
- **Control del arranque:** la misma cuenta, sin las parejas en que alguna rama pierde los
  herbívoros antes del año 1 (día 356).
- **Oscilación:** desviación típica de `ln H` por la raíz de la media de `H` (`H` = herbívoros). Vale
  ≈1 si la población solo varía por el azar de contar individuos. La medida de la fase 4 dividía
  por la media del logaritmo y mezclaba oscilación con tamaño. Se usa la misma ventana en las dos
  ramas: del día 100 a 100 días antes de la primera extinción de la pareja, o al final. Hacen falta
  20 censos; se informa de cuántas parejas se quedan fuera. Prueba de los signos, sin corregir.
- **Otras secundarias:** mínimo de herbívoros en esa ventana, día de extinción, si los carnívoros
  se extinguen antes o después que los herbívoros, y poblaciones finales.

Programa de análisis, escrito y probado con la calibración antes de lanzar:
`resultados/robustez/analiza.mjs`.

### Paradas

Cada rama para a los 50 años o al quedarse sin animales; cada tanda de 6 parejas se mata a los 90
minutos; pasadas 9 horas no empieza ninguna más. El lanzador usa una copia congelada del motor
(commit `a0b8be5`).

## Órdenes

```
# El experimento (fase 4), en tandas de 6 semillas; luego el análisis, fijado de antemano:
zsh experimentos/04-depredadores/resultados/experimento/lanza.sh
node experimentos/04-depredadores/resultados/experimento/analiza.mjs
# La fase 5 (robustez): los lotes y su análisis, también fijado de antemano:
zsh experimentos/04-depredadores/resultados/robustez/lanza.sh
node experimentos/04-depredadores/resultados/robustez/analiza.mjs
# Una ejecución por semilla, año a año (censo de las 9 especies, genes, extinciones):
node herramientas/cadena.mjs --parametros experimentos/04-depredadores/parametros.json \
     --semillas 1,2,3,4,5,6 --anios 20 --salida cadena.csv
# Diseño por parejas: calentamiento de Y años y dos ramas, sin y con carnívoros:
node herramientas/cadena.mjs --parametros … --pareja-anio 0 --pareja-densidad 0.01 --anios 50 --censo-dias 5
```

## Resultados

### El experimento (fase 4, 2026-12-09)

40 parejas (semillas 201-240), 50 años, tablero de 128 × 64, parejas desde el instante 0,
carnívoros al 1 % con mantenimiento 0,5 y coste del intento 0,5. Salida en
`resultados/experimento/`: un `.txt` de resumen y un `.csv.gz` por tanda de semillas, y el
análisis fijado de antemano en `resumen.txt` (`analiza.mjs`). Tardó 76 minutos con 6 hilos.

**Medida principal:** ninguna rama se queda sin herbívoros, ni con carnívoros ni sin ellos:
40 parejas de 40 empatan. McNemar, p = 1. La hipótesis no se puede poner a prueba con esta
configuración, porque el sistema sin carnívoros no tiende a la extinción.

| Medida (mediana de las 40 parejas) | Sin carnívoros | Con carnívoros |
|---|---|---|
| Herbívoros a los 50 años | 110 | 91 |
| Plantas a los 50 años | 2520 | 3920 |
| Carnívoros a los 50 años | — | 52 |
| Modalidades de herbívoros vivas al final | 1 en las 40 | 1 en las 40 |
| Oscilación de los herbívoros (últimos 10 años) | 0,030 | 0,047 |
| Oscilación de las plantas (últimos 10 años) | 0,0093 | 0,0090 |

(Oscilación: desviación típica del logaritmo de la población dividida por su media, con un censo
cada 10 días. **No es la misma medida que la de la fase 5**, que no depende del tamaño de la
población: con aquella, en estas 40 parejas sale 1,48 sin carnívoros y 1,94 con ellos en los
últimos 10 años, también más con carnívoros en 39 de 40.)

- **Medido:** en las dos ramas queda una sola modalidad de herbívoros hacia el día 40, diez días
  después del arranque (como mucho, el día 120 sin carnívoros y el 60 con ellos). Gana «con
  giro» en 17 ramas sin carnívoros y 14 con ellos, «por tramos» en 15 y 13, y la heredera en 8 y
  13. Los errantes no ganan nunca.
- **Medido:** los carnívoros sobreviven en 39 de las 40 ramas. En la semilla 219 se extinguen el
  día 6280 (año 17), después de pasar años con un solo individuo. En la 222 y la 234 quedan 1 y 2
  a los 50 años. Las poblaciones son estables desde el año 5: herbívoros, plantas y carnívoros
  cambian poco entre el año 5 y el 50.
- **Medido:** con carnívoros, **los herbívoros oscilan más** en 39 de las 40 parejas (prueba de
  los signos, p < 10⁻⁹). Las plantas oscilan igual (más en 15 parejas, menos en 25).
- **Medido:** con carnívoros hay un 55 % más de plantas y un 17 % menos de herbívoros.
- **Medido, preguntas secundarias:**
  - **Fidelidad:** en los herbívoros herederos baja a ≈0,085, tanto con carnívoros (13 ramas en
    que ganan) como sin ellos (8), como en el modelo de juguete (≈0,1). En los carnívoros
    herederos, a 0,066.
  - **Fuerza de los carnívoros:** sube sin pararse: de 1,9 en el día 40 a 2,6 en el año 5, 3,5 en
    el 25 y 4,1 en el 50. Todavía no se ve dónde se detiene.
  - **Velocidad de los herbívoros:** sube de 0-0,2 al sembrarlos a ≈0,79 casillas por ciclo,
    con carnívoros y sin ellos.
  - **Distancia de la semilla:** baja a 1,8 en las dos ramas; la siembra iba de 1 a 8.
- **Hipótesis:** sin estaciones, con la luz uniforme, no hay nada que empuje a los herbívoros
  a extinguirse una vez que queda la modalidad ganadora. El sistema planta-herbívoro es estable
  por sí solo, y lo que harían los carnívoros es estabilizar algo que ya lo está.
- **Hipótesis:** que los herbívoros oscilen más con carnívoros va en la línea de la «paradoja del
  enriquecimiento»: el depredador añade un ciclo a la presa. Es lo contrario de lo que pedía la
  hipótesis, pero el efecto es pequeño (0,047 frente a 0,030) y no acerca a nadie a la
  extinción.
- **Reservas:** es un único punto de parámetros, con luz uniforme. La calibración (punto 8) ya
  apuntaba a que los herbívoros sin carnívoros aguantan 3 años en las 6 semillas; ahora se sabe
  que aguantan 50. La fase 5 prueba otros cuatro puntos (ver abajo).

### Fase 5: robustez (2026-12-25)

120 parejas, 50 años, semillas 241 en adelante, con los puntos, las medidas y el análisis de «Fase 5:
plan». Todas las tandas acabaron. Salida en `resultados/robustez/` (una carpeta por punto) y análisis
en `resumen.txt`. Tardó 5 horas con 6 hilos.

**Medida principal** (la rama se queda sin herbívoros antes de 50 años):

| Punto | Parejas | Solo sin carnívoros | Solo con carnívoros | Las dos | Ninguna | p (Holm) | Lectura |
|---|---|---|---|---|---|---|---|
| Día y noche, luz 3,6 | 40 | 0 | 40 | 0 | 0 | 7·10⁻¹² | en contra de la hipótesis |
| Estaciones 45°, luz 2,4 | 40 | 0 | 0 | 40 | 0 | 1 | no concluyente |
| Carnívoros al 100 % | 20 | 0 | 1 | 0 | 19 | 1 | no concluyente |
| Luz 4,8 uniforme | 20 | 0 | 0 | 0 | 20 | 1 | no concluyente |

**Oscilación** de los herbívoros, con la medida de «Fase 5: plan», distinta de la de la fase 4 (≈1
= solo azar de recuento; medianas):

| Punto | Parejas con ventana | Sin carnívoros | Con carnívoros | Más con carnívoros | p (signos) |
|---|---|---|---|---|---|
| Día y noche, luz 3,6 | 26 de 40 | 2,42 | 5,66 | 26 de 26 | 3·10⁻⁸ |
| Estaciones 45°, luz 2,4 | 28 de 40 | 3,05 | 3,09 | 14 de 28 | 1 |
| Carnívoros al 100 % | 19 de 20 | 1,42 | 2,20 | 19 de 19 | 4·10⁻⁶ |
| Luz 4,8 uniforme | 20 de 20 | 1,18 | 1,97 | 20 de 20 | 2·10⁻⁶ |

- **Medido, día y noche con luz 3,6:** sin carnívoros, los herbívoros llegan a los 50 años en las 40
  parejas (mediana, 123). Con ellos se extinguen en las 40, entre los días 40 y 2520 (mediana, 710).
  En 37 ramas los herbívoros desaparecen antes que los carnívoros, y en las otras 3, en el mismo
  censo. No se debe solo al arranque: sin las 13 parejas con extinciones el primer año, quedan 27
  de 27 (p = 1·10⁻⁸).
- **Medido, luz 4,8 y carnívoros al 100 %:** conviven los tres niveles hasta el final en 39 de 40
  ramas. En la otra (carnívoros al 100 %), los herbívoros se extinguen el día 50. El mínimo de
  herbívoros baja mucho con carnívoros: de 209 a 46 con luz 4,8, y de 65 a 21 con carnívoros al
  100 % (medianas).
- **Medido, el doble de luz (frente a la fase 4):** sin carnívoros, los herbívoros pasan de 110 a
  288. Con ellos, de 91 a 111, mientras los carnívoros pasan de 52 a 129 y las plantas, de 3 920 a
  6 243 (sin carnívoros, las plantas se quedan en 2 520). Son medianas del número de organismos,
  no energía; esta comparación no estaba en el plan y usa semillas distintas.
- **Medido, estaciones a 45°:** los herbívoros se extinguen en las 80 ramas, así que la medida
  principal no puede distinguir nada. Los carnívoros duran poco (mediana, día 210; como mucho, el
  760). Por eso la oscilación de la tabla tampoco compara nada en este punto: los carnívoros están
  vivos en el 4,8 % de la ventana de medida (mediana; como mucho, en el 37 %).
- **Fallo de diseño en ese punto:** se eligió porque en la calibración, de 10 años, solo se
  extinguían 3 de 6 ramas sin carnívoros. A 50 años se extinguen todas. Había que haber calibrado
  con el mismo plazo que el experimento.
- **Análisis añadido después de ver los datos** (no estaba en el plan): en ese punto, la extinción
  llega antes con carnívoros en 22 parejas y antes sin ellos en 18 (signos, p = 0,64). El primer
  año, sin embargo, se extinguen 6 ramas con carnívoros y ninguna sin ellos.
- **Hipótesis, sin comprobar:** los carnívoros amplifican las oscilaciones de los herbívoros. En
  128 × 64, con luz uniforme no bastan para llevarlos a cero; con día y noche, que ya los hacen oscilar más, sí.
  Que con más luz crezcan los carnívoros y casi nada los herbívoros encaja con la «paradoja del
  enriquecimiento».
- **Reservas:**
  - Son cuatro puntos elegidos a mano, y el de día y noche se eligió sabiendo por la calibración
    que ahí se hundían. El resultado confirma el efecto en ese punto, no dice lo frecuente que es.
  - **En 128 × 64,** con día y noche y luz 3,6, los carnívoros acaban con los herbívoros (40 de 40). En 256 × 128 no pasa en 10 años (0 de 12). En 64 × 32 pasa también con luz uniforme, pero solo en parte: 14 de 24 con carnívoros y 3 de 24 sin ellos, y 4 y 3 de 14 quitando las que tienen extinciones el primer año. ([Comprobación](../comprobaciones-1-a-6/RESULTADOS.md), 30-12-2026.)
  - «Más estable» se mide aquí por la extinción de los herbívoros y por su oscilación. Otras
    definiciones podrían dar otra cosa; por ejemplo, con carnívoros hay más plantas.
  - No hay un punto en que los herbívoros solos se extingan a veces y los carnívoros duren, que
    sería la prueba más justa para la hipótesis. En la calibración (30 puntos) no apareció
    ninguno. Sí hay parejas sueltas en que los herbívoros se extinguen solo sin carnívoros: una de
    las 264 con datos guardados (luz 1,2, semilla 111: día 40 sin ellos; con ellos queda uno a los
    diez años) y dos de las primeras pruebas, sin datos guardados (punto 6 de la calibración).

### Primera prueba del motor (2026-12-09, parámetros provisionales)

Tablero de 48 × 24, plantas al 50 % y herbívoros al 5 %, sin carnívoros, una semilla. En los
primeros 100 ciclos los 55 herbívoros se comen 592 plantas (todas las que había y las que
nacen) y tienen 324 crías; después mueren de hambre y en el ciclo 500 no queda ninguno. Las
plantas solo se recuperan con las semillas de las supervivientes, así que una zona arrasada
tarda en repoblarse. En el modelo de juguete esto no pasaba porque las casillas vacías se
colonizaban solas. Es lo que tiene que resolver la calibración de la fase 2.

### La fidelidad en herbívoros (modelo de juguete, 2026-12-09)

En el modelo de juguete la fidelidad de los herbívoros herederos bajaba a ≈0,1, al revés que en
los autótrofos del experimento 3 (que sube). Se investigó con 7 variantes × 8 semillas ×
400 000 ciclos, con un gen testigo (muta igual y no hace nada) como control de deriva. Scripts y
salida en [juguete/fidelidad/](juguete/fidelidad/) (`analiza.mjs` saca las cifras).

| Variante | Fidelidad final | Testigo final | Hijos por cría: heredó / sorteó el rumbo |
|---|---|---|---|
| Base | 0,11 [0,09-0,13] | 0,40 [0,24-0,65] | 0,78 / 1,03 |
| Sin atasco entre animales | 0,10 [0,07-0,15] | 0,35 [0,14-0,73] | 0,77 / 1,03 |
| Comida que no se agota | 0,42 [0,31-0,52] | 0,53 [0,44-0,65] | 0,84 / 0,83 |

(Media entre semillas y, entre corchetes, el rango.)

- **Medido:** es selección, no deriva. La fidelidad cae a 0,07-0,15 en las 40 ejecuciones con
  comida que se agota, mientras el testigo queda repartido entre 0,14 y 0,90. Dentro de cada
  banda de fidelidad, la cría que hereda el rumbo deja entre un 15 y un 25 % menos hijos.
- **Medido:** el atasco detrás de la madre no es la causa: quitarlo no cambia nada. Con comida
  que no se agota, heredar y sortear dan lo mismo y la fidelidad deja de bajar.
- **Hipótesis, sin medir directamente:** la cría que sigue el rumbo de su madre recorre una
  franja pegada a la suya, donde la madre y las hermanas ya se han comido las plantas.
- **Reservas:** un solo juego de parámetros; la variante de comida inagotable es otro régimen
  (casi no hay muertes) y no es un control limpio; no se ha medido la comida que encuentra cada
  cría. No explica por qué en los autótrofos, con estaciones, la fidelidad sube. Falta repetirlo
  con el motor.
