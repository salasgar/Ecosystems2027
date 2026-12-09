# Experimento 4: plantas, herbívoros y carnívoros

**Estado: diseño.** No hay motor ni resultados todavía. Esta ficha se escribió el 2026-12-08,
antes de que el experimento 2 estuviera en `main`; el motor se construye sobre el de los
experimentos 2 y 3 (especies errante y heredera, gen `fidelidad`).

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

## En qué cambia el modelo

### Dos capas

En cada casilla caben **una planta y un animal** (herbívoro o carnívoro). Sin esto, un
herbívoro no podría ponerse encima de la planta que se come. Herbívoros y carnívoros
compiten entre sí por el sitio en la capa animal; las plantas, entre ellas.

### Cinco especies

| Nivel | Especie | Cómo se mueve | De qué vive |
|---|---|---|---|
| Planta | planta | no se mueve | luz |
| Herbívoro | errante | salta a ciegas | plantas |
| Herbívoro | heredero | en línea recta; hereda el rumbo con probabilidad `fidelidad` | plantas |
| Carnívoro | errante | salta a ciegas | herbívoros |
| Carnívoro | heredero | en línea recta; hereda el rumbo con probabilidad `fidelidad` | herbívoros |

La especie se hereda sin cambios. Un heredero con fidelidad 0 se comporta como la especie
«con rumbo» del experimento 2.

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

- **Principal:** si se extingue alguna de las **tres especies comunes** (planta, herbívoro
  errante, herbívoro heredero) en los `T` años que siguen a la introducción de los
  carnívoros. Las especies de carnívoros no cuentan: el tratamiento con carnívoros tiene
  dos especies más que se pueden extinguir, y contarlas iría contra la hipótesis por la
  forma de contar, no por la biología.
- **Secundaria:** cuánto oscilan las poblaciones de las tres especies comunes, medido con el
  coeficiente de variación del logaritmo de la población en los últimos años.
- **Secundaria:** el tiempo hasta la primera extinción.
- **Se anota aparte:** si los carnívoros se extinguen en el tratamiento con carnívoros. Esas
  ejecuciones **no se quitan** del análisis, porque quitarlas también sesgaría el resultado.
  Se cuentan en su tratamiento y se informa de cuántas son.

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
4. **El experimento.** Semillas de la 1 a la 40, por parejas, `T` = 50 años. Con 40 parejas
   se distingue, por ejemplo, un 20 % de extinciones de un 50 %.
5. **Robustez.** Se repite en 3 o 4 puntos de parámetros (más o menos luz, carnívoros más o
   menos eficientes), porque el resultado puede depender de dónde se esté.

### Qué se puede esperar, y por qué no está decidido

- **A favor:** un depredador que caza sobre todo al herbívoro abundante impide que este
  expulse al otro (depredación «clave»). En el experimento 2 los organismos con rumbo ya
  son el 85-95 %, así que es plausible.
- **En contra:** un depredador también puede amplificar las oscilaciones de las presas hasta
  la extinción, sobre todo con mucho alimento («paradoja del enriquecimiento»).

## Lo que hay que añadir al motor

Cada mecanismo nuevo es una opción que, apagada, **no cambia nada**: los experimentos 1-3
tienen que dar lo mismo, número a número (`tests/replicabilidad.test.js`).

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

**Tiempo de cálculo estimado.** El experimento 2 tarda unos 25 s por año y semilla en
128 × 64. Las 40 parejas a 50 años, más el calentamiento, salen por unas 5 horas con 6 hilos,
y algo más con la segunda capa. En 64 × 32 sería la cuarta parte.

## Órdenes

Pendientes: se escriben cuando exista el motor.

## Resultados

Ninguno todavía.
