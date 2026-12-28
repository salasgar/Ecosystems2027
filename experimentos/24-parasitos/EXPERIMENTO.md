# Experimento 24: parásitos con un hospedador modelo

**Características:** 1 (biodiversidad) y 6 (complejidad), y la D (coevolución sin fin) de
[FILOSOFIA.md](../../FILOSOFIA.md#d-coevolución-sin-fin).

**Estado (2026-12-27):** tanda hecha (180 corridas) y analizada. **Resultados sin revisar por Juan Luis.**

**En resumen.** Con el umbral elegido para contestar (0,2), los parásitos se extinguieron en las 12 semillas, así que las tres preguntas principales
(si ser raro protege, si da biodiversidad y si hay carrera sin fin) quedan **sin contestar** con los criterios fijados. El robo sí se queda en un valor
intermedio. No sube con más mortalidad, y baja cuando el contagio llega más lejos.

**Mirado después de ver los datos**, así que son pistas: con umbral 0,2, los raros dejan más descendencia mientras hay parásitos, pero no hay más diversidad que sin ellos. Con umbrales más estrechos (0,05 a
0,15) sí hay más tipos de cromosoma los primeros años, de 1,3 a 1,8 veces los de sin parásitos. Con 0,1 y 0,15 la diferencia desaparece después; con 0,05 no se sabe, porque las corridas se cortaron antes.

La idea es de Juan Luis, del 2026-12-25 (está copiada literalmente en
[IDEAS.md](../IDEAS.md#parásitos-con-un-hospedador-modelo)). Los experimentos 6, 8 (segunda parte) y 16 buscaron
biodiversidad con las mismas reglas para todos y un tablero igual en todas partes, y no la encontraron.

**La hipótesis.** Si cada parásito solo puede infectar a organismos parecidos a su modelo, los parásitos abundan
allí donde abunda su tipo de hospedador. Entonces **ser raro protege**, y eso premia ser distinto de los vecinos
aunque todas las casillas sean iguales.

**No es una idea nueva: es una reproducción, con controles.** En Avida ya se ha visto que los parásitos digitales producen y mantienen
diversidad (Zaman, Devangam y Ofria, 2011) y que hacen más complejos a los hospedadores (Zaman y otros, 2014). Allí un parásito
infecta si comparte alguna función con el hospedador. Aquí lleva un cromosoma modelo que se hereda, y se compara la **secuencia
entera**, también las letras que no sirven para nada, que pasan a servir para esconderse. [Los antecedentes](#antecedentes), al final.

**Lo que este experimento no puede demostrar.** Solo hay una capacidad útil, la fotosíntesis. Aunque salga bien, dará muchos
cromosomas distintos que viven de lo mismo, y la característica 1 pide **formas de vida** distintas. Por eso se da también cuánto se
diferencian los organismos en su nivel de fotosíntesis, que es lo único en lo que pueden diferenciarse por fuera.

## Preguntas

1. ¿Se mantienen los parásitos, sin extinguirse ni extinguir a los hospedadores? ¿Con qué umbrales?
2. ¿Ser raro protege?
3. ¿Da biodiversidad?
4. ¿Hay una carrera sin fin entre los cromosomas de los hospedadores y los modelos de los parásitos?
5. ¿Se queda el robo en un valor intermedio? ¿En cuál, según la mortalidad de los hospedadores?

## En qué cambia el modelo

Base: el cromosoma circular del [experimento 8](../08-cromosoma-circular/EXPERIMENTO.md), con la fotosíntesis como
única capacidad útil y sin ataque entre organismos. Lo nuevo se enciende con `parasitos = si`; apagado, no se gasta
azar y todo da lo mismo número a número. El código está en `js/motor/parasitos.js`.

- **Un parásito no ocupa casilla: vive dentro de un organismo**, su hospedador. Cabe uno por hospedador
  (`parasitosPorHospedador = 1`).
- Lleva un **modelo**, que es una cadena de letras como un cromosoma, y sus genes: el **robo** (la parte de la energía
  de su hospedador que le quita en cada ciclo) y un **testigo del robo**, que muta igual y no hace nada.
- **Robar.** En cada ciclo, antes de los turnos de los organismos, cada parásito pasa a su reserva la parte de la
  energía de su hospedador que diga su gen.
- **Criar.** Cuando su reserva llega a `energiaCriaParasito` (50), la gasta en una cría. La cría lleva el modelo y los
  genes con sus mutaciones y busca un organismo en las 8 casillas vecinas que no tenga parásito y que **se diferencie
  de su modelo en menos de `umbralInfeccion`** (fracción de letras distintas, posición a posición). Si hay varios, entra
  en uno al azar. Si no hay ninguno, se pierde, y la energía se ha gastado igual.
- **Morir.** El parásito muere con su hospedador. Las crías del hospedador nacen sin parásitos.
- **Mutación.** Cada letra del modelo cambia con la misma probabilidad que las del cromosoma de los hospedadores. El
  robo se multiplica por exp(0,1 · normal).
- **Aparecen** en el año 5, sobre una población ya asentada: 100 organismos al azar reciben uno, con su propio
  cromosoma de modelo y el robo sorteado entre 0,0003 y 0,03 (uniforme en escala logarítmica).

Opciones apagadas: varios parásitos por hospedador, robar una cantidad fija (`tipoRobo = cantidad`), buscar hospedador
más lejos (`radioContagio`) y pasar a las crías del hospedador (`transmisionVertical`).

Dos cosas de la base que no son las del experimento 8:

- **Día y noche** (`modoLuz = binaria`, inclinación 0: doce horas de luz en todas partes, todo el año). Con luz constante,
  un parásito que se lleva un porcentaje no mata nunca a su hospedador: lo deja sin energía para criar, pero vivo. Con
  noches, el hospedador necesita reservas para llegar a la mañana. Calculado sin simular, con luz 6:

  | Nivel de fotosíntesis | No le deja criar si roba más de | Lo mata si roba más de |
  |---|---|---|
  | 8 | 0,005 | 0,017 |
  | 10 | 0,009 | 0,023 |
  | 12 | 0,013 | 0,028 |
  | 14 | 0,018 | 0,031 |

- **Todos mueren con la misma probabilidad, tengan o no vecinos** (parámetro nuevo `vecinasMinimas = 8`; con 0, como
  siempre). Con la regla de siempre, un organismo aislado no muere nunca por azar, y un piloto acabó en 250 organismos
  sueltos, todos infectados, que ni morían ni criaban.

## Pilotos

Semillas 1 y 101 a 106, casi siempre una por caso, de 8 a 18 años. No cuentan como resultado. Han servido para fijar la base:

- Con mutación de 0,005 por letra, los cromosomas se diversifican solos (distancia media 0,55 en 10 años, sin parásitos): no queda
  sitio para ver si los parásitos añaden algo. Con 0,0005, la distancia es 0,18 a los 17 años y **sigue subiendo**.
- Con umbral 0,05 y 0,1, los parásitos infectaron a casi todos, los hospedadores que se salían del umbral se multiplicaron y los
  parásitos se extinguieron en pocos años (en una semilla, con 0,1, seguían a los 10). Con 0,2 seguían allí a los 14.
- Con umbral 1, casi todos los hospedadores viven infectados, la fotosíntesis sube a su tope (14) y el robo a 0,016, justo por
  debajo de lo que no deja criar con ese nivel (0,018).
- **Los parásitos pueden acabar con todo.** Si todos empiezan robando 0,01, o si el contagio llega a 3 casillas o más, se mueren
  hospedadores y parásitos en pocos meses. Empezando en 0,001, con radio 4 se salvan y con todo el tablero no.
- Con luz constante y umbral 1, se extinguieron todos en meses.

Las predicciones de abajo están escritas **después** de ver estos pilotos y **antes** de la tanda.

## Revisión independiente, antes de la tanda

El 2026-12-26, con los pilotos ya vistos y **antes de que corriera la tanda**, un revisor independiente leyó la ficha, las herramientas y el
motor. No encontró fallos en el mecanismo. **Los criterios de abajo son los corregidos tras esa revisión**; los primeros están en el
commit `5bed1b8`. Lo que cambió:

- **Pregunta 2.** «Ser raro» se confundía con «tener mejor fotosíntesis»: en un piloto con umbral 1, donde ser raro no puede proteger, los raros
  ganaban por 1,75 en el año 6, mientras subía el nivel. Ahora decide la cuenta hecha solo entre los del mismo nivel.
- **Pregunta 4.** Un solo escape al principio podía pasar por carrera sin fin. Ahora se pide también en los años 31 a 50 por separado.
- **Extinciones.** En `u0.2` y `u0.1` la corrida sigue hasta el año 50 aunque se extingan los parásitos, porque a veces se extinguen
  justo cuando los hospedadores se han diversificado.
- **Semillas.** 12 en vez de 8 en las tres series que deciden.
- **Pregunta 5.** No había criterio para la mortalidad. Ahora lo hay, y `todos-m0.25` dura 50 años.

## Series

Tablero de 64 × 32, cromosoma de 150 letras, luz 6, mortalidad 10⁻⁴ por vecina (8 · 10⁻⁴ por ciclo: unos 12 días de
vida). El orden de la tabla es el de [lanza.sh](lanza.sh). Si la tanda llega a su tope de 170 minutos, falta lo último.

| Serie | Qué cambia | Semillas | Años |
|---|---|---|---|
| `sin` | control 1: sin parásitos | 12 | 50 |
| `todos` | control 2: umbral 1, el parásito infecta a cualquiera | 12 | 50 |
| **`u0.2`** | **serie principal: umbral 0,2** | 12 | 50 |
| `u0.2-fijo` | control 3: los modelos no mutan (el robo sí) | 8 | 50 |
| `u0.1`, `u0.15`, `u0.3`, `u0.05` | otros umbrales | 8 | 50 |
| `todos-poco` | umbral 1; todos los parásitos empiezan robando 0,001 | 6 | 30 |
| `todos-m0.25`, `-m4`, `-m0.5`, `-m2` | umbral 1 y la mortalidad por ese número | 6 | 30 (`-m0.25`, 50) |
| `todos-poco-r2`, `-r4`, `-tablero` | como `todos-poco`, y el contagio llega a 2 casillas, a 4 o a todo el tablero | 6 | 30 |
| `todos-r4` | umbral 1 y contagio a 4 casillas, con el robo inicial de siempre | 6 | 30 |
| `u0.2-r2` | umbral 0,2 y contagio a 2 casillas | 6 | 50 |
| `todos-mucho` | umbral 1; todos empiezan robando 0,01 | 6 | 30 |
| `todos-constante`, `todos-cantidad` | umbral 1; luz constante, o robo de una cantidad fija (0,05 a 2) | 6 | 30 |
| `u0.2-m0.25`, `u0.2-m4` | umbral 0,2 y la mortalidad por ese número | 6 | 30 |
| `u0.1-muta` | umbral 0,1 y el modelo muta cuatro veces más que el hospedador | 8 | 50 |
| `grande-sin`, `grande-u0.2` | tablero de 128 × 64, con cuatro veces más parásitos iniciales | 3 | 30 |

- **Semillas:** 2 a 13 donde hay doce, 2 a 9 donde hay ocho, 2 a 6 y 9 donde hay seis. Son las primeras, quitando la 1 (usada en pilotos),
  que acaban el arranque antes del año 4 con la mortalidad de su serie: la 7 y la 8 tardan más con alguna. No se cambia ninguna después.
- Las series con la misma semilla y la misma mortalidad son **el mismo mundo hasta el año 5**, así que se comparan por parejas.
- **Si los parásitos se extinguen, la corrida se corta 5 años después**, salvo en `u0.2` y `u0.1`, que siguen hasta el final. En todas
  cuenta como «no se mantienen» y sus demás medidas quedan en blanco, también la ventaja de los raros. Eso quita justo las corridas en
  las que los hospedadores escaparon del todo; por eso los tipos se dan **además** con todas las semillas, sin que decidan.
- **`u0.2` es la única serie con la que se contestan las preguntas 2, 3 y 4**, elegida antes de la tanda. Con cinco umbrales y
  tres medidas, alguna saldría por azar: lo que se vea en las otras es exploratorio y se dirá así.

## Medidas y criterios, fijados antes de la tanda

Las cuentas están en `herramientas/parasitos-analisis.mjs`, comiteado a la vez que esta ficha. Cada 90 días se mide el estado. Cada año
se hace una foto de toda la población y, con una marca que heredan las crías, se sabe de quién desciende cada organismo un año después.

**Regla común.** Las comparaciones son por semillas emparejadas. Una pasa si cumple dos cosas: la media llega al tamaño que se
pide, y el intervalo del 95 % (t de Student) deja fuera la igualdad. Hacen falta 6 parejas (5 en las series de seis semillas); con menos, la
pregunta queda **sin contestar**, que no es lo mismo que un no. En las preguntas 2, 3 y 4 hay que pasar
**frente a los dos controles**: `sin` dice si hacen algo los parásitos, y `todos` si es por estar especializados o solo por robar energía.

1. **Mantenerse.** Los parásitos siguen vivos al acabar en el 75 % de las semillas o más.
2. **Ser raro protege.** Raro es el tercio de la población con más distancia media a los demás; común, el que tiene menos. La **ventaja
   de los raros** es la descendencia un año después de los raros menos la de los comunes (1 es lo que toca de media), promediada en los
   años 11 en adelante que empiezan con un 5 % de infectados o más. **Decide la cuenta hecha solo entre los organismos del nivel de
   fotosíntesis más frecuente** de ese año, con los tercios hechos entre ellos, y en los años con 150 organismos de ese nivel y 150
   descendientes suyos, o más; hacen falta 10 años así. Se pide **0,3 más** que en cada control. Al lado se dan la misma cuenta con toda la población y el
   nivel medio de cada tercio. Los raros llevan más
   mutaciones, también dañinas, así que sin parásitos se espera un valor algo negativo: por eso no se compara con cero.
   - Como apoyo, lo mismo con otra definición de raro: el tercio cuyo tipo abunda menos. Dos organismos son del mismo **tipo** si se
     diferencian en menos del 15 % de las letras, corte igual para todas las series.
   - También se guarda qué parte de los parásitos encaja con cada tercio. Eso **no prueba nada**: sale casi solo de la
     regla. Sirve para comprobar que el mecanismo funciona.
3. **Diversidad.** **Tipos efectivos:** 1 / (probabilidad de que dos organismos al azar sean del mismo tipo), media geométrica
   de los años 25 a 50. Se pide **1,5 veces** la de cada control. **La comparación limpia es con `todos`**: los parásitos llevan antes la
   fotosíntesis a su tope, y en `sin` puede haber todavía mejoras que barran la diversidad entre los años 25 y 50. Aparte se dan, sin criterio, la distancia media, la variedad de las letras
   que no son de la fotosíntesis, los tipos con el doble de corte, los **linajes que conviven** (cuántos organismos de hace 10 años
   tienen hoy al menos el 5 % de la población cada uno) y la desviación del nivel de fotosíntesis.
4. **Carrera.** **Ritmo de cambio** de las letras que no son de la fotosíntesis: letras cambiadas a lo largo de cada línea de
   antepasados, por generación, partidas por lo que daría la mutación sola (0,0005 · 0,702). Vale 1 si esas letras no importan y más si
   conviene cambiar. Se pide **1,15 veces** el de cada control en los años 11 a 50, **y otra vez en los años 31 a 50 por separado**: un solo
   escape seguido de décadas neutras no es una carrera sin fin. En 40 años cambian unas 40 a 60 letras de la línea común, así que
   calculo un error del 15 % por semilla y del 6 % en la media de doce cocientes; en los 20 últimos años, del 9 %. Por eso una
   carrera tardía más floja que un 20 % no se podría ver. Aparte se dan el ritmo por décadas, el de los modelos y los **relevos**, que son los años en
   que casi todos descienden de menos de 5 organismos del año anterior (número efectivo).
5. **Virulencia.** Hay valor intermedio si, en `todos`, se cumplen las cuatro: el robo está parado (último tercio entre el del
   medio, de 0,8 a 1,25); las semillas coinciden (la que más entre la que menos, menos de 1,5); el testigo del robo, que no
   hace nada, se dispersa (más de 2); y empezando en 0,001 se acaba igual (a menos de un factor 1,5).
   **Según la mortalidad:** hay más robo a más mortalidad si `todos-m4` acaba con **1,1 veces** el de `todos-m0.25`. Solo se contesta si el
   robo está parado en las dos. Se da al lado el nivel de fotosíntesis, porque el robo que se aguanta depende de él.
6. **Alcance del contagio.** Boots y Sasaki (1999) predicen que, cuanto más lejos llega el contagio, más daña el parásito. Se compara el robo
   final con radio 2, 4 y todo el tablero con el de radio 1, todos empezando en 0,001. Se pide **1,1 veces**. Si se extinguen, se dice, y no
   cuenta ni a favor ni en contra del valor del robo.

## Predicciones

1. Los parásitos se extinguen con 0,05 y 0,1, y se mantienen con 0,2, 0,3 y 1. Con 0,15, dudo. **Con los modelos fijos se
   extinguen**, en cuanto escapa el primer hospedador.
2. Ser raro protege con 0,2 y no con `todos`.
3. Con 0,2 hay más tipos que con `todos`. Frente a `sin`, dudo, y apuesto a que **no** llega a 1,5 veces: sin parásitos los cromosomas se
   siguen separando solos por azar, y cada escape hace que casi todos desciendan de unos pocos. Menos linajes que convivan 10 años que en `sin`.
4. El ritmo de cambio de los hospedadores está entre 1,2 y 1,6 con 0,2, y cerca de 1 con `sin` y con `todos`.
5. Hay valor intermedio, entre 0,014 y 0,018 con `todos`, pegado al robo que no deja criar. Con parásitos especializados, menos: entre 0,004
   y 0,009. A más mortalidad, más robo.
6. Con todo el tablero se extinguen todos. Con radio 2 y 4, por el piloto, el robo sale parecido al de radio 1 o menor: **en contra** de
   Boots y Sasaki.

**Qué se vería si la hipótesis fuera falsa.** Con `u0.2`, la descendencia de los raros sería la misma que en los controles, habría los mismos
tipos o menos, y las letras que no sirven cambiarían al ritmo de la mutación. También puede pasar que ser raro proteja y aun así no haya
más diversidad, porque el raro que escapa se queda con todo el tablero: por eso las preguntas 2 y 3 van por separado.

## Límites conocidos de antemano

- **50 años no bastan para que `sin` llegue a su equilibrio**: su diversidad sigue subiendo. La pregunta 3 se contesta para los años 25 a
  50, no «a la larga».
- La fotosíntesis tiene un tope de 14 y, con parásitos, se llega a él. El robo que se alcance depende de ese tope.
- Un organismo raro del mismo nivel puede llevar también otras mutaciones que cuentan (perder la fotosíntesis, por ejemplo). Eso va en
  contra de los raros, y pasa igual en los controles.
- Raro y sano van juntos: la ventaja de los raros no separa «se infecta menos» de «desciende de alguien que escapó». Las dos cosas son
  efecto de los parásitos, y para eso están los controles.
- El umbral es el mismo para todos los parásitos y no evoluciona. Si pudiera, quizá todos se volvieran generalistas.

## Resultados

La tanda corrió entera el 2026-12-27 (180 corridas de 26 series, 186 minutos con 6 hilos). Todo lo de este apartado y los dos siguientes aplica
los criterios de arriba, sin cambiarlos. Entre paréntesis, el intervalo del 95 %. La salida literal está en
[resultados/criterios.txt](resultados/criterios.txt), y las cifras de cada semilla, en [semillas.csv](resultados/semillas.csv).

| Pregunta | Veredicto | Semillas |
|---|---|---|
| 1. ¿Se mantienen los especializados? | **No** con umbrales de 0,05 a 0,2 y la mortalidad normal, ni con 0,2 y la mortalidad por 4, ni con 0,3 (4 de 8, y hacían falta 6). **Sí** con 0,2 y la mortalidad partida por 4 (6 de 6), aunque en muchas menos generaciones | 12 en `u0.2`; 8 en los demás umbrales; 6 en las series de apoyo |
| 1. ¿Y los que infectan a cualquiera? | **Sí** en 11 de las 13 series. **No** con luz constante ni con contagio a 4 casillas y el robo inicial de siempre (4 de 6 en cada una: en las otras 2 mueren también los hospedadores) | 12 en `todos`; 6 en las demás |
| 2. ¿Ser raro protege? | **Sin contestar**: ninguna semilla de `u0.2` conserva los parásitos | 0 útiles de 12 (hacían falta 6) |
| 3. ¿Más diversidad? | **Sin contestar**, por lo mismo | 0 útiles de 12 |
| 4. ¿Carrera sin fin? | **Sin contestar**, por lo mismo | 0 útiles de 12 |
| 5. ¿Robo en un valor intermedio? | **Sí**: 1,64 % de la energía por ciclo | 12 |
| 5. ¿Más robo a más mortalidad? | **No** (0,91 veces; se pedía 1,1) | 5 y 6 |
| 6. ¿Más robo a más alcance? | **No: sale al revés** (0,93, 0,91 y 0,82 veces) | 6 en cada alcance |

### 1. Mantenerse

![Año en que se extinguen los parásitos según el umbral](imagenes/duracion.svg)

| Serie | Siguen al final | Año en que mueren los últimos parásitos: mediana (del primero al último) |
|---|---|---|
| `u0.05` | 0 de 8 | 10,9 (7,2 a 14,5) |
| `u0.1` | 0 de 8 | 15,2 (8,9 a 16,3) |
| `u0.1-muta` | 0 de 8 | 16,4 (11,2 a 19,8) |
| `u0.15` | 0 de 8 | 19,1 (11,9 a 23,3) |
| **`u0.2`** | **0 de 12** | 28,6 (15,3 a 33,1) |
| `u0.2-fijo` | 0 de 8 | 12,7 (8,2 a 16,9) |
| `u0.2-r2` | 0 de 6 | 27 (5,4 a 36,3); en 2 mueren también los hospedadores |
| `u0.2-m4` | 0 de 5 | 5,9 (5,5 a 6,6) |
| `grande-u0.2` | 0 de 3 | 23,5 (22,4 a 26,6) |
| `u0.3` | 4 de 8 | las otras 4, 44,9 (34,9 a 47,4) |
| `u0.2-m0.25` | 6 de 6 | — |
| `todos` | 12 de 12 | — |
| `todos-cantidad`, `-m0.25`, `-m0.5`, `-m2`, `-poco`, `-poco-r2`, `-poco-r4`, `-poco-tablero` | 6 de 6 en cada una | — |
| `todos-m4` | 5 de 5 | — |
| `todos-mucho` | 5 de 6 | 5,2; mueren también los hospedadores |
| `todos-constante` | 4 de 6 | 5,3 y 5,4; mueren también los hospedadores |
| `todos-r4` | 4 de 6 | 5,6 y 5,7; mueren también los hospedadores |

- En `u0.2-m4` y `todos-m4`, los hospedadores de la semilla 4 murieron **antes** de que entraran los parásitos: esa semilla no dice nada de ellos.
  El guion de los criterios la cuenta como «no se mantienen» (5 de 6 y 0 de 6); el veredicto es el mismo de las dos maneras.
- **Que `u0.2-m0.25` se mantenga no dice que con 0,2 puedan mantenerse.** Con cuatro veces menos mortalidad hay unas 7,5 generaciones por año en vez de 27: en
  sus 25 años con parásitos caben unas 190 generaciones, y en `u0.2` la primera extinción llegó a los 10 años de entrar, que son unas 280 (cuenta hecha después de ver los datos).
- **Tampoco está claro que con 0,3 se mantengan.** De las 4 semillas que llegan al año 50 con parásitos, en 3 el número de infectados estaba bajando
  (271, 694 y 1 400 de unos 2 040 organismos). Solo en la semilla 9 seguían infectados casi todos.
- Los parásitos pueden acabar con todo, y lo hacen deprisa: en las 7 corridas en las que murieron los hospedadores con parásitos dentro, fue antes de un año.

### 2, 3 y 4. Ser raro, diversidad y carrera

Los criterios solo cuentan las semillas de `u0.2` en las que los parásitos siguen vivos al final, y no hay ninguna. **Sin contestar no es un no**, ni un sí.

Lo que la ficha pedía dar al lado, sin que decida, son los **tipos efectivos de los años 25 a 50 con todas las semillas**, tengan parásitos o los hayan perdido:

| Comparación | Cociente de tipos | Semillas |
|---|---|---|
| `u0.2` frente a `sin` | 0,886 (0,803 a 0,978) | 12 |
| `u0.2` frente a `todos` | 1,38 (1,28 a 1,50) | 12 |
| `u0.1` frente a `sin` | 1,03 (0,885 a 1,20) | 8 |
| `u0.1` frente a `todos` | 1,56 (1,28 a 1,90) | 8 |

Ese 0,886 mezcla dos épocas (partido **después** de ver los datos): 0,65 veces (0,54 a 0,78) en los años 25 a 35, mientras se extinguen los parásitos, y 1,09 (0,97 a 1,23) en los años 35 a 50, cuando ya no
queda ninguno. Así que, con umbral 0,2, no se ha visto que haber tenido parásitos especializados deje a la larga más diversidad, ni menos, que no haberlos tenido nunca. Hay más que con parásitos que infectan a cualquiera, pero porque estos la bajan: 4,63 tipos frente a los 7,23 de `sin` (0,64 veces, de 0,587 a 0,698; 12 semillas; exploratorio).

![Tipos efectivos con los años](imagenes/tipos.svg)

La medida de la carrera funciona: en los dos controles el ritmo de cambio de las letras que no sirven es 1,00 y 1,01, que es lo que da la mutación sola.

### 5 y 6. Cuánto roban

![Robo según la mortalidad y el alcance del contagio](imagenes/robo.svg)

- **Hay valor intermedio** (`todos`, 12 semillas). El robo acaba en 0,0164 por ciclo. Está parado (último tercio entre el del medio, 1,00), las semillas coinciden
  (la mayor entre la menor, 1,01), el testigo se dispersa (200) y empezando en 0,001 se llega al mismo sitio (1,00). Queda justo por debajo de lo que no deja criar a un
  hospedador con la fotosíntesis en su tope (0,018).
- **A más mortalidad no hay más robo.** `todos-m4` acaba con 0,91 veces el robo de `todos-m0.25` (0,888 a 0,932; 5 semillas), y se pedía 1,1 o más. De menos a más mortalidad:
  0,0162, 0,0165, 0,0164, 0,0159 y 0,0147. Frente a la normal (mirado después), con menos mortalidad no se distingue (0,985, de 0,968 a 1,00, y 1,00, de 0,999 a 1,01); al doble es 0,970 (0,968 a 0,973) y al
  cuádruple, 0,897 (0,895 a 0,899). `todos-m0.25` pasa el criterio de «parado» (1,04), pero su robo aún subía: 0,0159, 0,0162 y 0,0164 en los tres últimos lustros. Por eso no hay que leer el 0,91 como una bajada continua. En todas, la fotosíntesis está en su tope, así que no es por eso.
- **Cuanto más lejos llega el contagio, menos roban**, al revés de lo que predicen Boots y Sasaki: 0,926 veces con radio 2 (0,922 a 0,930), 0,914 con radio 4
  (0,908 a 0,920) y 0,823 con todo el tablero (0,816 a 0,830). Son 6 semillas en cada caso, todas empezando en 0,001.

### Las predicciones

- **Acertadas:** la extinción con 0,05, con 0,1 y con los modelos fijos; que `todos` se mantiene; su robo entre 0,014 y 0,018; que el robo no sube con radio 2 y 4; y el ritmo cerca de 1 en los controles.
- **Falladas:** que se mantendrían con 0,2 (se extinguen en las 12) y con 0,3 (4 de 8); que a más mortalidad habría más robo; y que con todo el tablero se extinguirían todos (siguen en las 6).
- **Sin poder comprobarse con su criterio:** las de las preguntas 2, 3 y 4, y que los especializados roban entre 0,004 y 0,009. Visto después, en `u0.2` roban 0,005 cuando les faltan hospedadores y 0,016 cuando encajan con casi todos.
- Con 0,15 dudaba: se extinguen en 8 de 8.

La serie principal se eligió porque en un piloto con 0,2 los parásitos seguían a los 14 años. En la tanda también siguen a los 14 años en las 12 semillas; se extinguen después. **Los pilotos eran demasiado cortos.**

## Análisis posterior: pensado después de ver los datos

**Nada de este apartado decide un criterio.** Sirve para saber qué merece un experimento nuevo. Sale de `herramientas/parasitos-posterior.mjs`
([posterior.txt](resultados/posterior.txt)).

**Mientras hay parásitos.** Se cuentan los años a partir del 11 que empiezan con un 5 % de infectados o más, y se comparan con los mismos años de los
controles. Es la ventana del criterio 2, pero sin exigir que los parásitos lleguen vivos al final, y con 5 años así por semilla en vez de 10. En `u0.2`, con 10 años sale
exactamente lo mismo; con 3 entran las 12 semillas y la ventaja de los raros queda en +0,32 (0,16 a 0,49) y +0,37 (0,22 a 0,51).

| Serie y control | Semillas | Ventaja de los raros del mismo nivel | Ritmo de cambio | Tipos |
|---|---|---|---|---|
| `u0.2` frente a `sin` | 11 | +0,389 (0,287 a 0,491) | ×1,21 (1,12 a 1,30) | ×0,858 (0,696 a 1,06) |
| `u0.2` frente a `todos` | 11 | +0,409 (0,288 a 0,529) | ×1,19 (1,10 a 1,29) | ×1,89 (1,61 a 2,21) |
| `u0.3` frente a `sin` | 8 | +0,332 (0,251 a 0,413) | ×1,20 (1,15 a 1,24) | ×0,601 (0,494 a 0,732) |
| `u0.3` frente a `todos` | 8 | +0,345 (0,257 a 0,434) | ×1,18 (1,14 a 1,23) | ×1,08 (0,928 a 1,26) |
| `u0.15` frente a `sin` | 5 | +0,324 (0,071 a 0,576) | ×1,10 (1,03 a 1,17) | ×1,65 (1,28 a 2,13) |
| `u0.15` frente a `todos` | 5 | +0,405 (0,222 a 0,588) | ×1,08 (1,04 a 1,12) | ×3,88 (2,93 a 5,13) |
| `u0.2-m0.25` frente a `todos-m0.25` | 6 | +0,157 (0,040 a 0,273) | ×1,06 (0,999 a 1,13) | ×1,15 (0,876 a 1,52) |

![Ventaja de los raros mientras hay parásitos](imagenes/raros.svg)

- **Los raros dejan más descendencia y las letras que no sirven cambian más deprisa** que en los dos controles mientras hay parásitos especializados. En esos mismos años, con 0,2 no se
  ve más diversidad que sin parásitos, y con 0,3 hay menos. Con 0,15 hay más, pero son 5 semillas de 8 y siete filas con tres medidas cada una: alguna puede salir por azar (más abajo, los primeros años).
- Es una muestra sesgada: falta la semilla 10 de `u0.2`, que es justo donde antes escaparon los hospedadores, y en las otras entran los años en los que los parásitos ya iban a menos.

**Los primeros años, con umbrales estrechos, sí hay más tipos que sin parásitos.** Esta cuenta se añadió tras la revisión independiente de las conclusiones: la tabla de arriba empieza en el año 11 y no lo veía. Son cocientes de
tipos frente a las 12 semillas de `sin`, con muestras independientes y todas las semillas que llegan al final del tramo, tengan parásitos o no ([CSV](resultados/posterior-primeros-anios.csv)).

| Serie | Años 5 a 10 | Años 10 a 15 | Años 15 a 20 |
|---|---|---|---|
| `u0.05` | 1,36 (1,23 a 1,51; 8) | 1,56 (1,17 a 2,10; 5) | — |
| `u0.1` | 1,80 (1,27 a 2,54; 8) | 1,34 (0,88 a 2,05; 8) | 0,96 (0,68 a 1,34; 8) |
| `u0.1-muta` | 2,34 (1,87 a 2,93; 8) | 1,88 (1,41 a 2,51; 8) | 0,98 (0,60 a 1,61; 6) |
| `u0.15` | 1,30 (1,03 a 1,65; 8) | 1,41 (0,98 a 2,03; 8) | 1,04 (0,61 a 1,75; 5) |
| `u0.2` | 0,92 (0,84 a 1,00; 12) | 0,87 (0,63 a 1,20; 12) | 1,01 (0,69 a 1,48; 12) |
| `u0.3` | 0,89 (0,82 a 0,97; 8) | 0,43 (0,34 a 0,56; 8) | 0,38 (0,29 a 0,50; 8) |

- Contando solo las muestras con un 5 % de infectados o más (del año 6 en adelante), las 8 semillas de cada uno de los cuatro primeros casos quedan por encima de `sin`: 1,26, 1,83, 2,29 y 1,48 veces.
- **La diferencia se acaba sobre todo porque `sin` los alcanza:** de los años 10-15 a los 15-20, `sin` pasa de 2,39 a 4,35 tipos, y `u0.1`, de 3,19 a 4,15. En algunos mundos, además, se pierden tipos: bajan en 2 de 8
  semillas de `u0.1`, en 3 de 6 de `u0.1-muta` y en 3 de 5 de `u0.15` (en `sin`, en 1 de 12). Con `u0.05` no se sabe: ninguna corrida llega a cubrir los años 15 a 20.
- Son cromosomas que se separan poco. Con el doble de corte para decir que dos son del mismo tipo, en los años 5 a 10 no hay diferencia (de 1,00 a 1,08 veces); en los 10 a 15 la hay en `u0.15` (1,41) y en `u0.1-muta` (1,20).
- En `u0.05`, `u0.1-muta` y `u0.15`, las corridas se cortaban 5 años después de la extinción: en los últimos tramos faltan las semillas en las que antes se extinguieron.

**El modelo se queda atrás.** En `u0.2`, la distancia entre el modelo del parásito y su propio hospedador pasa de 0,75 veces el umbral (años 8 a 10) a 0,94 (el último año con 50 infectados).
La parte de los hospedadores a los que podría infectar un parásito medio baja del 90 % al 2,6 %. En `u0.3`, de 0,51 a 0,95 y del 100 % al 5,2 %.

**Los especializados roban menos cuando les faltan hospedadores.** En `u0.2`, 0,005 en las muestras en las que encajan con menos de la mitad de la población (12 semillas) y 0,016 en las que
encajan con el 90 % o más (4 semillas).

**Tablero grande.** Sin parásitos, en los años 15 a 30 hay 19,1 tipos con 8 192 casillas (3 semillas) y 5,92 con 2 048 (12 semillas).

## Qué puede estar pasando (interpretación, sin demostrar)

- **Por qué se extinguen.** Mientras el modelo encaje, nada lo empuja a parecerse más a su hospedador, y la mutación lo va alejando hasta el borde del umbral. Desde ahí, a un hospedador le basta un
  cambio pequeño para librarse. Además, esconderse es gratis: se hace con letras que no sirven para nada. En Avida, para librarse hay que cambiar de función.
- **Por qué, con umbral 0,2, los raros dejan más descendencia y aun así no hay más diversidad.** Quien escapa se multiplica y ocupa el tablero con sus descendientes, que se parecen entre sí. Es lo que la ficha apuntaba como posible antes de la tanda.
- **Por qué los umbrales estrechos sí dan más tipos al principio.** Quizá porque basta con cambiar pocas letras para librarse, y varios linajes escapan a la vez antes de que uno ocupe el tablero.
- **Por qué `todos` tiene menos tipos que `sin`.** Sus parásitos llevan la fotosíntesis al tope, y cada mejora que se impone barre a los demás linajes. En la gráfica, sus tipos no empiezan a subir hasta los años 15 a 20.
- **Por qué el robo baja al subir la mortalidad por encima de la normal, y con el alcance.** No lo sé. El modelo de Boots y Sasaki no es este: aquí el tablero está lleno, casi todos están infectados y los únicos hospedadores libres son los recién nacidos.

## Hallazgos

Todos **sin revisar por Juan Luis**. Valen para una tabla del código, 0,0005 mutaciones por letra, 64 × 32 casillas y 50 años como mucho.

- **24.1. Con la mortalidad normal y el contagio a una casilla, los parásitos que solo infectan a los parecidos a su modelo se extinguen con umbrales de hasta 0,2** (36 semillas de 36: 8, 8, 8 y 12), y tanto
  más tarde cuanto más ancho es el umbral. Con 0,3 siguen en 4 de 8 a los 50 años, y en 3 de esas 4 iban a menos. Con 0,2 y la mortalidad partida por 4 siguen en 6 de 6 a los 30 años, pero en muchas menos generaciones.
  Los que infectan a cualquiera siguen en 12 de 12.
- **24.2. No se sabe si ser raro protege, si da biodiversidad ni si hay carrera sin fin**: con el criterio fijado, sin contestar. Mirado después, con umbral 0,2 y mientras hay parásitos, los raros
  dejan más descendencia (+0,39 y +0,41 frente a los dos controles; 11 semillas de 12). La muestra está sesgada: falta la semilla en la que antes escaparon los hospedadores.
- **24.3. Con umbral 0,2 no se ha visto más diversidad que sin parásitos; con umbrales más estrechos sí, y solo los primeros años.** Con 0,2, los tipos son 0,65 veces los de `sin` en los años 25 a 35, mientras se van
  extinguiendo, y no se distinguen después (1,09; de 0,97 a 1,23; 12 semillas). Con umbrales de 0,05 a 0,15 hay de 1,3 a 1,8 veces los tipos de `sin` en los años 5 a 10, y 2,3 si además el modelo muta cuatro veces más (8 semillas en cada caso).
  Con 0,1 y 0,15, en los años 15 a 20 ya no se nota la diferencia, sobre todo porque los mundos sin parásitos los alcanzan; con 0,05 no se sabe, porque las corridas se cortaron antes. Todo esto se ha mirado después de ver los datos. Si infectan a cualquiera, 0,64 veces (0,59 a 0,70; 12 semillas; exploratorio).
- **24.4. El robo se queda en un valor intermedio:** 1,64 % de la energía por ciclo, el mismo en las 12 semillas y empezando de otra manera, justo por debajo del que no deja criar al hospedador (1,8 %).
- **24.5. Más mortalidad de los hospedadores no da más robo, y un contagio que llega más lejos da menos.** De un cuarto de la mortalidad normal a la normal no se nota diferencia; al doble baja un 3 % y al cuádruple, un 10 % (6 y 5 semillas,
  frente a 12; ese desglose, mirado después). Con el contagio a todo el tablero, 0,82 veces (6 semillas). La ficha predecía que subiría con la mortalidad, y Boots y Sasaki (1999), que subiría con el alcance.
- **24.6. Los parásitos pueden acabar con los hospedadores, y siempre ha sido en menos de un año:** en 7 corridas, con luz constante (2 de 6), contagio lejos (2 de 6 con radio 4; 2 de 6 con umbral 0,2 y radio 2) o robo inicial alto (1 de 6).

## Límites de los resultados

- **Una sola tasa de mutación, elegida baja.** Xue y Goldenfeld (2017) ven extinción con poca mutación y convivencia con mucha. Sin un barrido, solo se puede decir «con esta mutación se extinguen».
  La única pista es `u0.1-muta`: con el modelo mutando cuatro veces más, también se extinguen, en 8 de 8.
- **Una sola tabla del código**, un solo tamaño de tablero en casi todo (con el grande, 3 semillas) y 50 años como mucho.
- **«Siguen al final» depende de lo que dure la corrida.** Con más años, puede que tampoco se mantengan en `u0.3` ni en `u0.2-m0.25`.
- El valor del robo depende del tope de la fotosíntesis (14): con otro tope sería otro.
- Las series de apoyo tienen 6 semillas, y las comparaciones con otra mortalidad no son entre mundos emparejados: con la misma semilla ya son distintos desde el primer día. Con muestras independientes sale lo mismo (0,911, de 0,894 a 0,927).
- Solo hay una capacidad útil: aunque hubiera salido más diversidad, sería de cromosomas y no de formas de vida.

## Qué queda por hacer

1. **Barrer la mutación** (tres valores al menos) con corridas de 100 años: es lo que falta para saber si se extinguen siempre.
2. **Que el umbral sea un gen del parásito.** En Avida acaban siendo generalistas.
3. **Que esconderse cueste**: comparar solo las letras de los genes, o que haya varias capacidades útiles.
4. Contestar 2, 3 y 4 con un criterio nuevo, fijado antes y con semillas nuevas, que mida **mientras hay parásitos** en vez de exigir que lleguen al final. **Con umbrales estrechos** (0,05 a 0,15) y no solo con 0,2:
   ahí está la pista más clara de que los parásitos especializados diversifican.
5. Retirar los parásitos o apagar la mutación a mitad, como en Zaman y otros (2011 y 2014), y empezar con hospedadores ya diversos.

## Cómo repetirlo

```
node --test tests/parasitos.test.js
bash experimentos/24-parasitos/lanza.sh 6          # unas tres horas con 6 hilos; deja los datos en /tmp/eco-cola/exp24-crudos
node herramientas/parasitos-analisis.mjs /tmp/eco-cola/exp24-crudos
```

Las medidas con los cromosomas de las muestras (`crudos.tar.gz`, junto a esta ficha) y los mundos finales (`.eco`, en `/tmp/eco-cola/exp24-crudos`) **son temporales**: están solo en el Mac donde corrió la tanda, no en git, y `/tmp` se
borra al reiniciar. No hacen falta para rehacer ninguna cifra.

**Sin volver a simular**, desde las medidas guardadas en git (los 180 JSON de la tanda, sin los cromosomas de las muestras):

```
mkdir -p /tmp/exp24-medidas && tar -xzf experimentos/24-parasitos/resultados/medidas.tar.gz -C /tmp/exp24-medidas
node herramientas/parasitos-analisis.mjs /tmp/exp24-medidas     # criterios.txt, semillas.csv y anios.csv
node herramientas/parasitos-posterior.mjs /tmp/exp24-medidas    # posterior.txt y sus tres CSV
node herramientas/graficas-parasitos.mjs                        # las gráficas, desde los CSV de resultados/
```

Se puede cortar y volver a lanzar: no repite lo que ya está. Una semilla suelta:
`node herramientas/parasitos.mjs --parametros experimentos/24-parasitos/parametros.json --serie prueba --semillas 2 --anios 20 umbralInfeccion=0.2`.

## Decisiones tomadas

Todas de Claude, 2026-12-26, **sin revisar por Juan Luis** (la revisión independiente también la hizo Claude, en otra sesión).

| Decisión | Por qué | Alternativa |
|---|---|---|
| Día y noche | Con luz constante, robar un porcentaje no mata nunca | Robar una cantidad fija (`todos-cantidad`) |
| Todos mueren igual, con vecinos o sin ellos (`vecinasMinimas = 8`) | Los aislados e infectados no morían ni criaban | 0, la regla de siempre |
| Mutación de 0,0005 por letra, diez veces menos que en el primer piloto | Con más, la diversidad se satura sola | 0,005 |
| Un parásito por hospedador | Más simple; el que llega primero se queda | `parasitosPorHospedador` |
| Serie principal con umbral 0,2 | Es la única que se mantenía en los pilotos sin infectar a cualquiera | Otro umbral |
| Los parásitos aparecen en el año 5 | Con la población asentada, se compara con el mismo mundo sin ellos | `anioParasitos` |
| La app abre la semilla 10 con umbral 0,2 (27-12, con los datos vistos) | Es la de la tanda en la que antes se ve todo: se extinguen en el año 15. No es la típica. El año 15 es el de la tanda; con el código ya junto con `main` y los parámetros que carga la app se ha comprobado que da los mismos organismos e infectados hasta el año 11,9 (47 muestras), cuando quedan 627 infectados de 2 047 | Otra semilla de 2 a 13: se extinguen entre los años 23 y 33 |

## Antecedentes

Buscados en la jornada del 2026-12-26 por otros agentes. Entre corchetes, hasta dónde se ha leído cada uno; lo que pone «sin leer» solo se ha comprobado que existe.

- **Parásitos y diversidad en Avida.** Zaman, Devangam y Ofria (2011), *GECCO 2011*, 219-226, [doi](https://doi.org/10.1145/2001576.2001607) [entero]. Mundo mezclado de 14 400 casillas; el
  parásito infecta si comparte al menos una de nueve funciones con el hospedador. Con 50 réplicas, la diversidad de Shannon sube 1,784 (1,506 a 2,063). Quitaron 18 de 100 corridas por
  perder los parásitos. Aquí no sale ese aumento, pero cambian muchas cosas: se compara la secuencia entera, hay un tablero, una sola función útil y el robo evoluciona.
- **Lo mismo, con complejidad.** Zaman y otros (2014), *PLoS Biology* 12, e1002023, [doi](https://doi.org/10.1371/journal.pbio.1002023) [entero]. Los parásitos acaban generalistas. Con parásitos congelados
  el efecto es intermedio; aquí, con el modelo fijo, se extinguen antes (12,7 años frente a 28,6).
- **La diversidad depende de la mutación.** Xue y Goldenfeld (2017), *Physical Review Letters* 119, 268101, [doi](https://doi.org/10.1103/PhysRevLett.119.268101) [entero, sin el suplemento]. Extinción en cascada con poca
  mutación, ganadores que se turnan con una media y convivencia con mucha. De aquí sale el control `u0.2-fijo`.
- **Contagio de cerca o de lejos.** Boots y Sasaki (1999), *Proceedings of the Royal Society B* 266, 1933-1938, [doi](https://doi.org/10.1098/rspb.1999.0869) [resumen]. Cuanto más local, menos daña el parásito. De aquí salen las series del alcance.
- **Parásitos y socios.** Kelley y otros (2026), *Actas de ALIFE 2026*, [doi](https://doi.org/10.1162/isal.a.1024) [resumen]. Los socios que ayudan pueden reducir la diversidad y la complejidad de sus hospedadores.
- **Simbiosis digital, revisión.** Vostinar y otros (2021), *Frontiers in Ecology and Evolution* 9, 739047, [doi](https://doi.org/10.3389/fevo.2021.739047) [entero, salvo el final].
- **Ser raro protege:** «matar al ganador», Thingstad (2000), *Limnology and Oceanography* 45, 1320-1328, [doi](https://doi.org/10.4319/lo.2000.45.6.1320) [sin leer]; Janzen (1970), *The American Naturalist* 104,
  501-528, [doi](https://doi.org/10.1086/282687) [sin leer].
- **Cuánto conviene dañar:** Anderson y May (1982), *Parasitology* 85, 411-426, [doi](https://doi.org/10.1017/S0031182000055360) [sin leer]; Alizon y otros (2009), *Journal of Evolutionary Biology* 22, 245-259,
  [doi](https://doi.org/10.1111/j.1420-9101.2008.01658.x) [resumen].
- **Modelos de alelos que encajan:** Thrall y otros (2015), *Frontiers in Plant Science* 6, 1084, [doi](https://doi.org/10.3389/fpls.2015.01084) [resumen].

En lo leído no hay ningún trabajo que junte parecido de secuencia entera, un tablero y un robo que evoluciona. Eso no quiere decir que no exista.
