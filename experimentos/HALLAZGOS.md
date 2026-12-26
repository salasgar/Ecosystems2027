# Hallazgos

Lo que se ha encontrado hasta ahora, en orden. Cada hallazgo lleva la cifra que lo sostiene y la
ficha donde están los datos y la orden para repetirlo. Todo es con los parámetros por defecto
(tablero de 128 × 64, luz todo o nada) salvo que se diga otra cosa. Las cifras son medias de
varias semillas: 3 en el experimento 1 y en los hallazgos 13 y 14; 6 en los demás de los
experimentos 2 y 3. Los avisos «en revisión» y las correcciones del 26-12-2026 vienen de una
auditoría de los datos; la mayoría de las cifras que se han vuelto a calcular salen de
`herramientas/recalcula-auditoria.mjs` ([salida](RECALCULO-AUDITORIA-2026-12-26.txt)), y las
demás, de los guiones de los auditores: los intervalos de 6.8, 6.9, 6.11 y 8.4, los recuentos y
los ahorros de 8.1, 8.2 y 8.6, y lo que se dice de 64 × 32 en el 19. Las tandas `comprobaciones-…`
son las simulaciones, en marcha el 26-12-2026, que tienen que resolver los avisos. De la
característica 12 (callejones evolutivos) no hay hallazgos numerados: está en el artículo
[Callejones con puerta trasera](../articulos/callejones-evolutivos/index.html).

## Experimento 1: el coste de moverse

Ficha: [01-coste-de-moverse/EXPERIMENTO.md](01-coste-de-moverse/EXPERIMENTO.md)

1. **Un organismo acaba a menos de una casilla de donde nació.** Desplazamiento neto en vida:
   media 0,78 casillas, mediana 0,47. El 61 % muere en la casilla en que nació.
2. **Andan mucho para no ir a ningún sitio.** Suman 520 casillas de saltos de media para alejarse
   0,78 (medianas: 20,5 y 0,47).
3. **El tablero está lleno donde hay vida.** Solo el 1 % de los saltos a otra casilla la
   encuentran libre. Se alejan ocho veces menos de lo que les tocaría en un tablero vacío, según
   una cuenta con su velocidad y lo que viven (no se ha simulado).
4. **Hay selección en contra de moverse.** La velocidad queda en 0,058; el gen testigo, que
   muta igual y no hace nada, en 0,28.
5. **Moverse a ciegas perjudica incluso gratis.** Con el salto casi gratis la velocidad sigue
   por debajo del testigo: 0,146 frente a 0,252.
6. **El coste lo empeora.** Con el coste por defecto queda en 0,058, y con el salto casi gratis,
   en 0,146 (50 y 25 años de simulación). Moverse se lleva el 11 % de la energía que ingresan.
7. **La mayoría muere joven y de hambre.** Vida media de 92 días, mediana de 7; el 75 % muere
   de inanición.

## Experimento 2: dos especies

Ficha: [02-dos-especies/EXPERIMENTO.md](02-dos-especies/EXPERIMENTO.md)

8. **Los errantes pierden terreno, y en el tablero pequeño se extinguen.** En 60 años pasan del 50
   % al 10 %, bajando en las seis semillas. En un tablero de 64 × 32 desaparecen en las seis,
   entre el año 67 y el 149.
9. **Es un relevo lento: más rápido en la primera década y despacio después.** De una década a la
   siguiente pierden 16, 4, 7, 3, 6 y 3 puntos. Si siguieran al mismo ritmo, en el tablero por
   defecto el último errante desaparecería entre el año 190 y el 390 (proyección, no simulado).
10. **La ventaja viene de moverse.** En el control en que nadie se mueve no gana ninguna:
    a los 60 años los errantes son entre el 28 % y el 64 %, media del 51 %.
11. **Medio tablero se vacía y se repuebla cada año.** Por encima de 45° de latitud, la
    ocupación pasa de menos del 3 % en invierno al 100 % en verano.
12. **Los que tienen rumbo ganan colonizando esa tierra.** Son el 99,5 % y el 98,3 % de los
    casquetes polares en verano; los errantes resisten sobre todo cerca del ecuador. *En revisión:
    se apoya en el reparto por latitud; falta el control, la misma competencia sin estaciones.*
13. **Lo que distingue a los que tienen rumbo son unos pocos que llegan lejos, no el organismo
    típico.** La mediana del desplazamiento no llega a una casilla en ninguna especie, pero se
    aleja más de 10 casillas el 3,0 % de los que tienen rumbo y el 0,09 % de los errantes.
14. **Colonizar tiene un precio.** Los que tienen rumbo viven menos (88 días frente a 115) y
    mueren más de inanición (76 % frente a 69 %). *En revisión: los errantes solos del experimento
    1 dan casi lo mismo (92 días y 75 %), así que puede deberse al sitio en que vive cada uno y no
    a colonizar. Falta medir a cada especie sola en el mismo tablero (tanda
    `comprobaciones-1-a-6`).*
15. **Ninguna especie evoluciona hacia moverse más.** Las dos acaban con velocidad media de
    0,05 y un 20 % de inmóviles, como en el experimento 1.

## Experimento 3: herencia del rumbo

Ficha: [03-herencia-del-rumbo/EXPERIMENTO.md](03-herencia-del-rumbo/EXPERIMENTO.md)

16. **A la larga ganan los herederos, en el tablero pequeño.** En 64 × 32 quedan solos en las seis
    semillas (p = 0,03 si las dos especies con rumbo fueran equivalentes): los errantes
    desaparecen entre el año 30 y el 117, y los que tienen rumbo, entre el 255 y el 370. En el
    tablero por defecto no se ha simulado hasta el final.
17. **A los 60 años, la ventaja de heredar el rumbo no se distingue.** En el tablero por defecto
    hay un 50 % de organismos con rumbo y un 44 % de herederos: de los dos, los herederos son el
    47 % (intervalo del 95 %, del 36 % al 58 %).
18. **La fidelidad evoluciona hacia valores altos.** Con solo herederos pasa de 0,50 a 0,64 en 200
    años, subiendo en las seis semillas; en el tablero pequeño acaba entre 0,64 y 0,81. Se compara
    con 0,5, que es lo que daría la teoría sin selección: este experimento no lleva un gen testigo
    de la fidelidad.
19. **No se sabe dónde se detiene.** A los 200 años sigue subiendo una décima por siglo. *En
    revisión: en el tablero de 64 × 32 los datos guardados parecen pararse en torno a 0,70 desde
    el año 100, aunque no descartan que siga subiendo despacio. Falta ver si allí baja cuando
    empieza cerca de 1 (tanda `comprobaciones-1-a-6`) y alargar la simulación del tablero por
    defecto, que no está previsto.*
20. **Al principio baja.** En los primeros 10 años la fidelidad cae a 0,44 en las seis semillas, y
    luego se recupera. *En revisión: solo se ha visto en este montaje, con solo herederos en el
    tablero por defecto; en los otros tres no se puede decir, porque sus intervalos incluyen tanto
    el cero como una bajada parecida. Falta repetirlo con 12 semillas nuevas (tanda
    `comprobaciones-1-a-6`).*
21. **En 60 años, con las tres especies, el efecto no se ve.** La fidelidad no se distingue de la
    de un gen sin efecto (media 0,49; intervalo del 95 %, de 0,40 a 0,58; reparto plano). Hacen
    falta siglos.
22. **Sin estaciones, la fidelidad baja.** En el tablero de 64 × 32, con solo herederos, la
    fidelidad sube en todas las franjas de latitud, también en el ecuador (0,69 de media en el
    año 199). Sin estaciones (inclinación 0) baja a 0,40 en todas. La hace subir el ciclo de
    vaciarse y repoblarse, no la latitud.

## Experimento 4: plantas, herbívoros y carnívoros

Ficha: [04-depredadores/EXPERIMENTO.md](04-depredadores/EXPERIMENTO.md).
Parejas de mundos con la misma siembra, sin y con carnívoros, 50 años. Punto base: luz uniforme de
2,4, sin día y noche ni estaciones, 40 parejas. La robustez añade cuatro puntos, con 20 o 40 parejas
cada uno. Van numerados aparte (4.1, 4.2…). Las cifras son medianas de las parejas.

- **4.1. En los cinco puntos simulados a 50 años, los carnívoros no evitan ninguna extinción** (0
  de 160 parejas). La hipótesis era que un ecosistema con carnívoros es más estable. Pero casi no
  había qué evitar: en cuatro puntos los herbívoros no se extinguen nunca sin carnívoros, y en el
  quinto se extinguen siempre, con ellos y sin ellos. Así que no se ha podido ver si evitan
  extinciones; en el único punto de los cinco en que hay diferencia, va en contra de la hipótesis
  (4.2). En la calibración, más corta, hay una excepción entre las 264 parejas con datos
  guardados: con luz 1,2 y la semilla 111, los herbívoros se extinguen el día 40 sin carnívoros y
  con ellos queda uno a los diez años.
- **4.2. Con día y noche y luz 3,6, los carnívoros acaban con los herbívoros.** Se extinguen en
  las 40 parejas con carnívoros (hacia el día 710) y en ninguna sin ellos (p ≈ 7 · 10⁻¹²). Después
  mueren los carnívoros. Es un punto elegido sabiendo por la calibración que ahí se hundían: no
  dice lo frecuente que es. *En revisión: en la calibración, en un tablero de 64 × 32, también se
  hunden con luz uniforme (en 5 o 6 de 6 parejas con carnívoros y en 0 o 1 sin ellos); falta
  separar el efecto del día y la noche del del tamaño del tablero.*
- **4.3. Con carnívoros, los herbívoros oscilan más.** Pasa en 39 de las 40 parejas del punto base
  y en las 65 que se pueden medir con luz 4,8, con carnívoros que aprovechan toda la presa y con
  día y noche. En el punto base el efecto es pequeño (de 1,45 a 1,91, donde 1 es el azar de contar
  individuos). Con estaciones a 45° no se puede medir: los carnívoros mueren hacia el día 210 y
  casi toda la ventana de medida es posterior.
- **4.4. Con carnívoros, la luz de más casi no aumenta los herbívoros.** Al doblar la luz, pasan
  de 110 a 288 si están solos, pero solo de 91 a 111 con carnívoros; los que crecen son los
  carnívoros (de 52 a 129) y las plantas (de 3 920 a 6 243). Son números de organismos, no
  energía, y la comparación, entre semillas distintas, no estaba prevista en el plan.
- **4.5. Con carnívoros hay más plantas.** En el punto base, un 55 % más de plantas y un 17 % menos
  de herbívoros.
- **4.6. Queda una sola modalidad de movimiento de herbívoros**, hacia el día 40, con carnívoros y
  sin ellos. Ganan la que gira, la que va por tramos o la heredera; la errante, nunca.
- **4.7. En los herbívoros herederos la fidelidad baja a 0,085**, con carnívoros y sin ellos (21
  ramas en que ganan los herederos). Este experimento no tiene estaciones; en el experimento 3,
  sin estaciones, también bajaba, a 0,40 (hallazgo 22), y con ellas subía (hallazgo 18).
- **4.8. La fuerza de los carnívoros sube sin que se vea dónde para:** de 1,9 en el día 40 a 4,1 en el
  año 50.

El punto de estaciones a 45° no sirvió para poner a prueba la hipótesis: los herbívoros se
extinguen en las 80 ramas. Se había calibrado con 10 años y no con 50.

## Experimento 6: ataque, fotosíntesis y defensa

Ficha: [06-ataque-fotosintesis-defensa/EXPERIMENTO.md](06-ataque-fotosintesis-defensa/EXPERIMENTO.md).
Base sin ciclos de luz (ni día y noche, ni estaciones), tablero de 64 × 32 salvo que se diga otra
cosa, 6 semillas y 40 años. Los hallazgos 6.1-6.8 que había aquí hasta el 2026-12-24 eran de la
base anterior, con día y noche; están en el apéndice de la ficha, y la comparación de las dos
bases, en su apartado «La base anterior, con día y noche». Van numerados aparte (6.1, 6.2…).

- **6.1. Con la luz fija, ni ciclos ni autodestrucción.** En 130 ejecuciones de 40 años no hay
  ninguna extinción ni ningún ciclo que el análisis detecte (120 en «equilibrio» y 10 con
  «oscilación irregular»). Se le escaparían ciclos de varios años o de poca amplitud, por debajo
  de una unidad y media de ataque.
- **6.2. Paz armada: se selecciona la defensa, no el ataque.** Con el combate determinista el
  tablero se llena y casi nadie puede comerse a su vecino (menos del 0,03 % de las parejas con luz
  3 o más). Con luz 3 y 4 el ataque queda al nivel de una cifra que no sirve para nada (diferencia
  0,15 ± 0,19 con luz 4; intervalo del 95 %, de −0,33 a 0,64) y la defensa muy por encima (27,1
  frente a 5,0): el ataque que queda lo repone la mutación.
- **6.3. Con mucha luz el ataque sí queda por encima de esa cifra** (1,34 ± 0,36 con luz 10;
  5,64 ± 1,4 con luz 20). Sin saber aún si es selección de ahora o un resto de los primeros años.
- **6.4. Con más luz, menos fotosíntesis y más defensa.** De luz 3 a luz 20 la fotosíntesis
  media baja de 75,6 a 32,8 y la defensa sube de 20,0 a 54,8.
- **6.5. Arrancar exige más luz que mantenerse.** Con luz 2,4 no arranca desde el azar en 40 años;
  con la luz bajando, una población ya formada sigue llena cuando la luz pasa por 2,43 (no se ha
  dejado quieta ahí) y se extingue a 2,00-2,03, cuando ni un organismo con toda la fotosíntesis
  cubre ya sus gastos.
- **6.6. El reparto va por detrás de la luz y depende de la historia.** Al subir la luz de 3 a 20,
  el reparto cambia a saltos, con brotes de depredación, y se queda atrás: en los diez años
  siguientes a llegar a 20, fotosíntesis 43,8 de media, frente a 32,8 con luz 20 desde el
  principio. No se sabe si acabaría alcanzándola.
- **6.7. Con el combate al azar no hay paz, pero sí equilibrio, y el ataque se selecciona**
  (1,18 ± 0,015 por encima de la cifra sin efecto), aunque queda más bajo que con el combate
  determinista, probablemente porque la selección es mucho más fuerte y baja todas las cifras
  inútiles (sin comprobar).
- **6.8. Con dos tipos de ataque, las dos defensas no se distinguen** aunque un ataque se use el
  doble que el otro (la diferencia es menor de 1,4 unidades con luz 4 y de 3,1 con luz 10), y
  defenderse de dos cuesta fotosíntesis (de 63,8 a 57,1 con luz 4).
- **6.9. Sin día y noche, también hay paz en el tablero grande y con más recambio.** En el de
  128 × 64 (4 semillas) la depredación cae a unos cientos de muertes al año en 3-5 años, pero en
  dos de las cuatro semillas rebrota entre los años 28 y 35, hasta 6 059 muertes en un año (0,74
  por organismo). Con cuatro semillas no se puede decir si depende del tamaño: por organismo hay
  1,3 veces la del tablero pequeño, con un intervalo de 0,35 a 4,9. Con diez veces más muerte al
  azar es nueve veces mayor, y sigue siendo poca (0,36 por organismo y año). Con día y noche
  duraba mucho más en los dos casos.
- **6.10. Si las capacidades son proporcionales a la reserva, hay una carrera de tamaño sin
  techo.** La reserva media llega a entre 6 · 10⁹ y 1,4 · 10¹² en cinco años (no se ha simulado
  más); sin ataques, entre 500 y 1 500. Con un gasto que crece como el cuadrado de la reserva sí
  hay techo: la reserva media se queda entre 2 380 y 2 590 durante 40 años, muy cerca de lo máximo
  que se puede mantener, y acaba en otra paz armada. Sin ataques, la reserva media no pasa del
  39 % de ese techo en 40 años, aunque en cuatro de las seis semillas aún crecía. El tamaño y el
  reparto dependen de lo fuerte que sea el freno.
- **6.11. El umbral de parentesco no llega a un grado concreto, y parte de la paz es porque no se
  quiere.** Hay menos organismos que no atacan a nadie que sin selección (29,6 % con luz 4, frente
  a 39,4 %), y entre el 30 % y el 75 % de los encuentros acaban sin ataque por parentesco. El
  umbral medio no es robusto: con día y noche salía al revés según la luz. *En revisión: con luz 4
  el umbral medio (15,2; intervalo de 10,2 a 20,2) no se distingue del que daría el azar (16,5), y
  falta el control sin ataques. Y el 30-75 % de encuentros no mide la paz, porque el parentesco se
  mira antes que las cifras; la mide mejor que con el gen haya entre un 0,4 % y un 3,3 % de
  parejas comestibles con luz 4, frente a menos del 0,01 % sin él.*

## Experimento 8: cromosoma circular

Ficha: [08-cromosoma-circular/EXPERIMENTO.md](08-cromosoma-circular/EXPERIMENTO.md). Cada
organismo lleva un cromosoma de 150 letras sorteadas, del que se lee su nivel de fotosíntesis (de
0 a 14); se siembran al azar y se repone cada día con más sorteados y con clones de los vivos
hasta que la población se mantiene sola. Sin ciclos de luz, tablero de 64 × 32 y 6 semillas salvo
que se diga otra cosa. Las cifras son medianas.

- **8.1. La vida se enciende sola.** Con luz 4, en las 6 semillas (y en las 4 del tablero de
  128 × 64): aparece una población que cría y se mantiene sin reponer. Las cuatro que se siguieron
  40 años, en el tablero pequeño, duraron todo ese tiempo. Un cromosoma al azar cubre gastos 1 vez
  de cada 99 600; hicieron falta 6 551 organismos de mediana (10 462 en el tablero grande), entre
  10 y 13 veces menos que sorteando si se compara media con media o mediana con mediana.
- **8.2. Cuanto más improbable, más se nota la selección.** Con luz 3 hacen falta unas 90 veces
  menos organismos que sorteando; con luz 2,4, unas 700 (medias entre medias). Con luz 2,1, que
  exige las 17 letras exactas del gen (1 cromosoma de cada 1 030 millones), se enciende en 3 de 6
  semillas en 20 años, tras crear unos 100 000 organismos; contando también las que no, sale un
  encendido por cada 330 000 organismos creados, unas 3 100 veces menos que sorteando.
- **8.3. Hace falta herencia.** Sin ella, con luz 6 o menos no se enciende en ninguna semilla en
  20 años. Con luz 20 y 10 queda una población, porque salen muchos cromosomas válidos por azar,
  pero no mejora: nivel medio 1,9 y 3,0, frente a 3,3 y 4,1 con herencia.
- **8.4. La clonación no es imprescindible, y ahorra unas diez veces cuando el cromosoma bueno es
  raro.** Sin clones también se enciende con luz 4, con 65 590 organismos en vez de 6 551
  (intervalo del 95 % del cociente, de 3,5 a 29). Con luz 6 o más no se nota diferencia. Con
  clones, el linaje que acaba criando pasa antes 275 días sin criar, mejorando por mutación
  mientras la clonación lo mantiene.
- **8.5. Cuando el cromosoma viable es muy raro, toda la población desciende de un solo organismo
  al azar:** un único fundador en todas las semillas con luz 4 o menos, con clones y la secuencia
  de la nota. Sin clones, o con secuencias más fáciles, a veces quedan dos o más.
- **8.6. Lo que no sirve no se selecciona.** Una capacidad sin efecto, igual de probable que la
  fotosíntesis, solo está en la población cuando la traía el fundador (1 semilla de 39). Con otras
  secuencias, más corrientes, la lleva más del 80 % de la población en 23 de 36 semillas, pero su
  nivel se queda entre 1 y 4,4 mientras el de la fotosíntesis pasa de 7 (un año después de
  encenderse).
- **8.7. Con el tablero lleno la mejora se para, salvo que haya recambio.** Con la mortalidad de
  la base el nivel medio se queda en 9,1 del año 2 al 40. Con diez veces más, y por tanto unas
  nueve veces más nacimientos, sube de 8,2 a 11,5. Organismos con la secuencia entera aparecen en
  los dos casos (en 2 y en 3 de 4 semillas); lo que cambia es que se extiendan.
- **8.8. El gen se conserva y el resto del cromosoma deriva.** A los 40 años con más mortalidad,
  dos organismos difieren en el 44 % de sus letras y las cinco primeras letras de nivel del gen
  las tiene el 99 % o más.
- **8.9. Se enciende con todas las secuencias y mutaciones probadas, pero el esfuerzo cambia
  mucho.** Con siete secuencias, de 125 a 19 384 organismos creados (medianas); con mutaciones de
  0,0005 a 0,03 por letra, de 17 202 a 3 193: con más mutación, antes. Con las secuencias más
  fáciles, el ahorro frente al azar no se distingue.

**Segunda parte.** Del mismo cromosoma se leen además el ataque, la defensa, la movilidad y la
reproducción, cada una con su secuencia de 17 letras. Ninguna cuesta energía: lo que cuesta es el
sitio. Se cambia la longitud del cromosoma (34, 51, 68, 102, 150 y 300 letras; en 34 caben dos
capacidades enteras y en 102, todas). Mortalidad diez veces la de la base, 40 años, 6 semillas;
las cifras son medias de los años 20 a 40 ± error típico. Con 102 letras son 5 semillas, porque la
2 se extingue el día 1 126. Todo es con una sola tabla de código. Las muertes por depredación se
han vuelto a calcular el 26-12-2026 como cociente de los totales, no como media de los cocientes
de cada muestra, que las rebajaba.

- **8.10. Las capacidades compiten por el sitio del cromosoma.** La suma de los niveles de las
  cinco va de 15 con 34 letras a 37 con 300. Al quitar el ataque y la defensa de un cromosoma de
  51 letras, la reproducción sube de 5,4 a 10,9; en uno de 150, de 8,1 a 10,1. *En revisión:
  alargar el cromosoma da más sitio y también más posiciones donde puede aparecer un código, y no
  está separado; falta repetirlo con otras tablas de código.*
- **8.11. Con poco sitio, todos conservan la fotosíntesis y casi pierden la defensa; la
  reproducción depende de la semilla.** La fotosíntesis se queda entre 10,2 y 11,4 con todas las
  longitudes; la defensa baja de 12,0 (300 letras) a 1,1 (34), y la reproducción, de 10,0 a 3,5.
  Con 34 letras, la reproducción sale 9,9, 4,3, 0, 5,7, 0,9 y 0 según la semilla. *En revisión:
  falta repetirlo con otras tablas de código.*
- **8.12. Esa competencia no da formas de vida distintas que duren.** El 99,9 % de los organismos
  tiene el código de la fotosíntesis con todas las longitudes, y el 99 % o más cubre sus gastos
  con la luz. El criterio de biodiversidad fijado (dos tipos con el 10 % o más) se cumple con
  cinco de las seis longitudes, pero esos tipos son la misma planta con el código del ataque o sin
  él. Los cazadores (con ataque y sin luz bastante) son de media el 0,7 % o menos; hay oleadas
  cortas en que pasan del 20 %, en 10 de 40 simulaciones, y no se mantienen. *En revisión: falta
  repetirlo con otras tablas de código.*
- **8.13. Hay más tipos con el cromosoma largo que con el corto,** al revés de lo esperado: número
  efectivo de tipos 1,57 ± 0,07 con 34, 51 y 68 letras y 2,14 ± 0,19 con 150 y 300. *En revisión:
  la medida cuenta códigos, y en un cromosoma largo aparecen más aunque apenas sirvan; la
  diferencia la sostienen los extremos, 34 y 300 letras. Falta repetirlo con otras tablas de
  código.*
- **8.14. Con 51 y 150 letras, todos los tipos salen del ataque y la defensa.** Sin ellos hay un
  solo tipo. Con otras longitudes, que no se han probado sin ataque, hay también tipos que se
  diferencian en la movilidad (68 y 300 letras) o en la reproducción (34).
- **8.15. Se seleccionan la reproducción y la defensa; el ataque, a medias; la movilidad, solo en
  un caso.** El ataque lo lleva entre el 20 % y el 52 % de la población. Con 34 letras la
  reproducción es dudosa (3,5 ± 1,6 por encima de la capacidad sin efecto, en 4 de 6 semillas). La
  movilidad solo se ve seleccionada con el combate al azar y 150 letras (1,59 ± 0,41 por encima);
  con 300 letras, y con 51 y combate al azar, los datos no permiten decidir.
- **8.16. Hay dos estados: paz y todos contra todos.** En el segundo, un solo tipo que hace la
  fotosíntesis se come a sus vecinos, el tablero se queda de media entre un tercio y dos tercios
  (del 19 % al 92 % según la simulación) y casi todas las muertes (más del 90 %) son por
  depredación. Con el combate determinista dura más de diez años seguidos en 3 simulaciones de 36
  (umbral elegido después de ver los datos). Las tres tienen entre 34 y 68 letras, pero son pocas
  para decir que dependa de la longitud (p = 0,23). Con el combate al azar es lo normal (11 de
  12).
- **8.17. Con el combate al azar hay menos tipos y mejor fotosíntesis.** Comparado con el
  determinista, el número efectivo de tipos baja de 1,60 a 1,17 (51 letras) y de 1,89 a 1,40
  (150), y la fotosíntesis sube de 11 a 13.
- **8.18. Puede extinguirse.** En 1 de las 52 simulaciones con ataque, un linaje con ataque y
  fotosíntesis justo por debajo de lo que hace falta para vivir se come a toda la población y
  muere de hambre. (En el experimento 6 no hubo ninguna en 130 ejecuciones, pero con un solo caso
  la diferencia no dice nada: p = 0,29.)

**Tercera parte** (hallazgos sin revisar por Juan Luis). Dos tóxicos repartidos por mitades
cruzadas del tablero (el 1 al este y el 2 al sur), y dos capacidades más en el cromosoma: resistir
a cada uno. Sin resistencia, estar en una casilla con un tóxico cuesta 1 de energía por ciclo, lo
mismo que seguir vivo. Cromosomas de 34 a 300 letras, mutación de 0,005 por letra, 100 años, 6
semillas; medias de los años 50 a 100. Una sola tabla de código. *Nicho*: las zonas en las que un
organismo ganaría energía sin cazar.

- **8.19. Un tablero desigual da formas de vida distintas.** Con 75 letras o más, en 5 o 6
  semillas de 6 conviven organismos que pueden vivir en zonas distintas (dos nichos o más). Los
  especialistas de los dos tóxicos a la vez, durante más de la mitad del tiempo, están en 3
  semillas de 6 con 75 y 102 letras, en 4 con 150 y en 5 con 300 (en 1 con 51). *En revisión:
  leído de forma estricta, el criterio fijado de antemano se cumple con 150 y 300 letras, y no con
  75 ni 102; falta repetirlo con otras tablas de código.*
- **8.20. Lo que la da es que el tablero sea desigual, no que haya más capacidades.** Con los
  mismos tóxicos repartidos por igual hay un solo nicho en las 12 simulaciones. *En revisión: esa
  medida no podía dar otra cosa, porque con los tóxicos por igual las cuatro zonas son iguales y
  solo caben dos nichos, «todas» o «ninguna». La idea se apoya en otras cifras, miradas después de
  ver los datos: con 75 letras, la resistencia cambia de unas zonas a otras 2,3 ± 0,9 y 2,5 ± 0,7
  puntos si el tablero es desigual y 0,00 ± 0,04 y −0,05 ± 0,13 si es igual, y hay más clases de
  organismos (2,30 frente a 1,36), aunque en el tablero igual tampoco hay una sola. Falta medir
  con otras tablas de código cuánto se especializan las zonas (tanda `comprobaciones-8`); el
  tablero igual solo puede decir cuánto ruido tiene esa medida.*
- **8.21. La falta de sitio en el cromosoma no la favorece: es al revés.** El número efectivo de
  nichos sube de 1,02 ± 0,01 con 34 letras a 3,42 ± 0,28 con 300. Con 34 letras nadie sale de la
  zona sin tóxicos en 100 años. *En revisión: con 75, 102 y 150 letras no se distingue. Y no se
  sabe si es por el sitio, porque en un cromosoma corto cuesta más encontrar un código nuevo o
  porque 100 años son pocos. Falta repetirlo con tablas en que los códigos sean más corrientes
  (tanda `comprobaciones-8`); más años no se han previsto.*
- **8.22. Hay especialistas aunque quepa todo.** Con 300 letras, entre los años 50 y 100, solo el
  23 ± 8 % lleva las dos resistencias, y esa parte ha ido creciendo (3, 9, 20 y 25 % en los cuatro
  cuartos de siglo). Lo más probable es que en cada zona se pierda por mutación la que no sirve;
  no está medido.
- **8.23. El cuarto con los dos tóxicos solo se puebla con el cromosoma más largo:** en 2 semillas
  de 6 con 300 letras. Con 150 o menos no pasa del 5 % de media. *En revisión: dos de seis es poco
  (intervalo del 95 %, del 4 % al 78 %), y son 100 años. Falta ver si con otras tablas de código
  se puebla también con 75 o 150 letras (tanda `comprobaciones-8`); con 300 harían falta más
  semillas, que no están previstas.*
- **8.24. La depredación puede deshacer la diversidad.** Con ataque, en 8 de las 24 simulaciones
  en que se puebla alguna zona con un tóxico se vacía después al menos una (13 de 47 zonas), casi
  siempre tras una época de mucha depredación, y a veces se repuebla; sin ataque, en ninguna de 12
  (p = 0,03). Pero el control solo tiene 75 y 150 letras, y con esas longitudes son 3 de 11 frente
  a 0 de 12 (p = 0,09): hacen falta más semillas. Análisis pensado después de ver los datos.
- **8.25. Hace falta tiempo.** Las zonas con tóxico empiezan a poblarse entre los años 6 y 99.
  Mirado después de ver los datos.

**Varios tipos de ataque, cada uno con su defensa** (hallazgos sin revisar por Juan Luis). De 1 a
4 tipos, con cromosomas de 150 y de 300 letras, mutación de 0,005 por letra, 100 años, 6 semillas
(con cuatro tipos, las medias son de las 5 y 4 que no se extinguen); medias de los años 50 a 100.
Una sola tabla de código. *Arma*: un ataque que supera la defensa de al menos el 10 % de la
población. Los criterios, fijados en git antes de simular, cubren 8.26 y 8.27; 8.28, 8.29 y 8.30
son lecturas hechas después de ver los datos.

- **8.26. Cada tipo de ataque añade depredación.** Con cuatro tipos, los comidos por día se
  multiplican por 15 con 150 letras y por 7 con 300, y las demás muertes no cambian. La parte de
  las muertes que son por depredación pasa del 6-7 % a cerca del 46 % y del 36 % (todo ello,
  estimado con una muestra de cada 20). Casi todos, el 99 %, siguen viviendo de la luz. *En
  revisión: esos porcentajes son una estimación. Los publicados al principio, del 5-6 % al
  31 ± 3 % y al 25 ± 1 %, eran medias de los cocientes de cada muestra y estaban rebajados. Falta
  la cifra con todas las muestras: repetir las series de 1 y 4 tipos con `--cadaCsv 1`, pendiente
  de encolar en `comprobaciones-8`.*
- **8.27. No dan una biodiversidad de armas que dure.** Con cuatro tipos conviven organismos con
  armas distintas en el 24 ± 3 % (150 letras) y el 15 ± 2 % (300) de las muestras; el criterio
  pedía más de la mitad, y ninguna simulación pasa del 32 %. Con 300 letras, además, no se ven más
  armamentos que en el control sin ataques. Lo que sí conviven son los códigos: de 9 a 10 tipos
  efectivos, frente a 2 o 3 en el control, casi todos la misma planta con distintos ataques y
  defensas.
- **8.28. Se reparten la defensa.** Con cuatro tipos, el 71 % (150 letras) y el 84 % (300) tienen
  el código de las cuatro. En total llevan el doble de defensa que con un tipo (de 11 a 21 y a
  24), pero cada una se queda en la mitad: de 11 a 5 y a 6 sobre 14.
- **8.29. La falta de sitio no lo explica todo.** Con 300 letras caben enteras todas las
  capacidades, y aun así cada defensa baja de 10,5 a 6,1 y la reproducción de 12,8 a 10,1. No se
  sabe por qué: puede ser la mutación, que cuesta más de compensar con más genes, o que cada
  defensa sirve contra menos ataques.
- **8.30. Una población ya asentada puede extinguirse por la depredación,** como en 8.18: con
  cuatro tipos y 150 letras, un tablero que llevaba diez años lleno se vacía en cuatro. Es un caso
  entre 22 simulaciones con cuatro tipos (con las dos reglas de uso), sin contar dos que no
  llegaron a arrancar. Un solo caso no da una frecuencia.

## Experimento 17: rutas metabólicas al azar

Ficha: [17-rutas-metabolicas](17-rutas-metabolicas/EXPERIMENTO.md). Tablero de 64 × 32, cuatro
tablas de rutas (4, 7, 14 y 88), 12 semillas por tabla y 20 años después del arranque. Las cuatro
son las que, de 100 sorteadas, cumplen una regla: solo cadenas de dos o más rutas, tres maneras de
vivir o más y muy pocos organismos viables al azar. Los criterios se fijaron antes de simular,
según la ficha; en git no se puede comprobar, porque diseño y resultados entraron en el mismo
commit (`d36fb52`).

- **17.1. En las 4 tablas de cada 100 que exigen cadenas y donde vivir es muy improbable, la vida
  se enciende.** En 46 de 48 ejecuciones, cuando solo es viable 1 de cada 15 500 a 38 800
  organismos al azar. Las 46 poblaciones siguen vivas 20 años después de dejar de sembrar. De las
  100 tablas, 21 no admiten vida y 47 tienen un atajo de una sola ruta.
- **17.2. Se enciende antes que sorteando, de 5 a 15 veces antes; no se puede decir si se llega a
  las 10 que pedía el criterio.** Con las seis semillas fijadas lo cumple una tabla de las tres
  que se pedían; con las 12, dos. Los cuatro intervalos del 95 % incluyen la décima parte: 0,073
  [0,05; 0,17], 0,088 [0,06; 0,13], 0,176 [0,08; 0,25] y 0,119 [0,06; 0,20] (tablas 4, 7, 14 y
  88). Sin clonar a los vivos tarda como sorteando (de 0,96 a 1,32 veces) y sin herencia no se
  enciende ninguna de 24.
- **17.3. Cuanto más improbable es la vida, más pesa la selección.** En la tabla 88, con luz 2 es
  viable 1 de cada 4 millones y se enciende con 9 446 organismos creados, 294 veces menos que
  sorteando (intervalo del 95 %, de 145 a 675); con luz 4, unas 8 veces menos. Con luz 5 o 6
  también se adelanta cuando se enciende (8 y 3 veces), pero 2 y 3 de cada 6 ejecuciones se
  atascan. Es una sola tabla.
- **17.4. Casi todas acaban en la cadena de más margen, pero solo una tabla lo distingue del
  azar.** 42 de 46. En las cuatro tablas esa cadena es también la más fácil de encontrar por azar.
  En tres, el azar ya la da entre el 67 y el 99,7 % de las veces y no se distingue; en la 88 la
  daría el 55 % y la llevan 11 de 12 (p = 0,008). Sin clonar en el arranque sale igual, 6 de 6.
- **17.5. La cadena se decide durante el arranque y no cambia después.** En las 46, la del primer año es la de
  los 20 años. Dos poblaciones llevan 20 años en la peor cadena de su tabla (margen 0,065 frente a 1,03, y 0,034
  frente a 1,88).
- **17.6. Lo que sobra no se limpia en 20 años mientras haya margen para pagarlo.** Los organismos
  llevan de 4,7 a 7,2 rutas cuando su cadena pide 2 o 3, y de 1 a 1,6 rutas testigo de 4. Las dos
  poblaciones sin margen llevan 3,04 rutas y casi ningún testigo.
- **17.7. Hay organismos que ni mueren ni crían, y pueden atascar el arranque.** Llevan una cadena
  completa y una ruta que quema la reserva. En la tabla 88 son 94 de cada 200 000 al azar, frente
  a 18 que crían. Si llenan la población de arranque, nadie muere y no entra nadie más: pasa en 2
  de 48 ejecuciones, y en 3 de 6 con luz 6 (con tan pocas, el intervalo del 95 % va del 12 al
  88 %). Juan Luis decidió el 2026-12-26 dejar la regla como está.

## Experimento 19: la longitud del cromosoma

Ficha: [19-longitud-del-cromosoma](19-longitud-del-cromosoma/EXPERIMENTO.md). Seis semillas y 40
años por ecosistema; 120 en cuatro series, de las que salen 19.1 y 19.4. Una sola tabla de código.
Entre corchetes, el intervalo del 95 %. Sin revisar por Juan Luis.

- **19.1. No se ha encontrado una longitud óptima única, ni en 120 años.** Con cinco capacidades,
  desde 20, 40 y 80 letras se llega a 57, 71 y 84. La diferencia está sobre todo en las letras de
  más. *En revisión: que la longitud de partida deje huella no está demostrado. Las series de 40 y
  80 letras coinciden en los años 50 a 60 (diferencia, 0,6 [−12,8; 14,0]) y se separan después
  (11,9 [0,7; 23,1] en los años 110 a 120); la de 20 sigue más corta que la de 40, pero la
  distancia ha bajado a la mitad (de 31,4 a 14,1 [1,6; 26,5]). Falta repetir las tres con 12
  semillas nuevas (tanda `comprobaciones-16-19`).*
- **19.2. Con un solo gen que sirva, cuanto más cuesta la letra, más corto el cromosoma.** A los
  40 años, 43, 32 y 23 letras con gastos de 0, 0,01 y 0,02. No son cifras de equilibrio: con gasto
  seguían bajando.
- **19.3. Con cinco capacidades y partiendo de 40 letras, el cromosoma crece en 40 años con
  cualquier gasto probado.** Los organismos se quedan con tres genes y compensan el gasto con más
  fotosíntesis (del nivel 8,4 al 12,2). Con el gasto de 0,02 queda más corto que con 0,005 y 0,01.
  El efecto de los gastos menores no se puede medir con seis semillas: entre gratis y 0,01 hay
  −4,9 letras [−19,8; 10,0], y con 0,005 sale más corto que con 0,01 (8,6 [1,6; 15,6]), al revés
  de lo que haría el gasto.
- **19.4. Con un solo gen que sirva, el cromosoma puede acabar más corto que el gen.** A los 120 años la media es de
  unas 18 letras y sigue bajando; una semilla está en 15. Se lee dando más de una vuelta. (A los 40 años parecía
  que siempre sobraban letras.)
- **19.5. Con tóxicos, el cromosoma es más corto:** 44 letras frente a 62. Aguantarlos pide una
  fotosíntesis de casi 13, y puede que quede poca energía para letras; no está comprobado. *En
  revisión: con dos nutrientes, que apenas se usan, también sale más corto (51; diferencia en los
  años 20 a 40, 10,3 [3,5; 17,2]), y no se sabe por qué. Tener dos capacidades más en el código no
  acorta nada por sí solo: con tóxicos que no cuestan, la simulación sale idéntica a la base.
  Falta repetirlo con semillas nuevas y ver si basta un gasto parecido que nadie pueda resistir
  (tanda `comprobaciones-16-19`).*

## Sobre el propio simulador

23. **Con `costeMovimiento = 0` nadie salta**, tenga la velocidad que tenga. La
    especificación decía otra cosa y se ha corregido el texto, no el código. Para probar un
    salto gratis hay que poner un coste ínfimo, como `1e-9`.
24. **Los experimentos son replicables al número.** Repetir el experimento 2 dio los mismos
    recuentos año a año en las seis semillas (la segunda ejecución no está guardada; desde
    entonces lo vigila `tests/replicabilidad.test.js`), y la herramienta del repositorio reprodujo
    las cifras del experimento 1 obtenidas antes con una copia instrumentada del motor.

## Preguntas abiertas

- **¿Por qué heredar el rumbo ayuda?** Lo más natural es que el rumbo de quien ha criado en
  tierra recién liberada apunte hacia donde sigue habiendo tierra libre, pero no está medido, y
  los rumbos de los supervivientes no muestran ninguna preferencia. Sí se sabe que sin
  estaciones, y por tanto sin tierra que se vacíe, la fidelidad baja (hallazgo 22). Los rumbos
  se miden juntando los dos hemisferios y siempre en marzo; falta mirarlos respecto al polo más
  cercano, por hemisferio y por estación.
- **¿Hasta dónde sube la fidelidad?** ¿Hasta 1 o hasta un valor intermedio? En el tablero de 64 ×
  32 parece pararse en torno a 0,70 desde el año 100; en el tablero por defecto hacen falta más de
  200 años de simulación (en revisión).
- **¿Por qué baja la fidelidad al principio?**
- **¿Por qué perjudica el salto a ciegas aunque sea gratis?** Lo más probable es que aleje a
  las crías del sitio donde su progenitor ha demostrado que se puede vivir; no está medido.
- **¿Cuántas crías deja el que llega primero a tierra vacía?** Sería la prueba directa del
  hallazgo 12, que por ahora se apoya en el reparto por latitud.
- **¿Qué pasa con la luz según la altura del sol**, con otros costes o con otro tamaño de
  día? Todo lo anterior es con los parámetros por defecto.
- **¿Hay algún caso, en el experimento 4, en que los carnívoros eviten la extinción de los
  herbívoros?** Haría falta un punto en que los herbívoros solos se extingan a veces y los
  carnívoros duren. Ninguno de los 30 de la calibración cumplía las dos cosas (hay una pareja
  suelta en que sí pasa: hallazgo 4.1); habría que buscarlo a 50 años.
- **¿Por qué, en el experimento 4, los carnívoros hunden a los herbívoros con día y noche y no con
  luz uniforme, en el tablero de 128 × 64?** (En el de 64 × 32 los hunden también con luz
  uniforme: hallazgo 4.2.) Lo más natural es que amplifiquen una oscilación que el día y la noche
  ya hacen mayor; no está comprobado.
- **¿Por qué, en el experimento 6 con mucha luz, el ataque queda por encima de la cifra sin
  efecto?** ¿Selección de ahora o un resto de los primeros años que se borra despacio? Con poca
  luz ya se sabe que es solo mutación (hallazgo 6.2).
- **¿Por qué, en el experimento 6, la depredación duraba tanto más con día y noche?**
- **¿Es definitiva la paz armada?** A los 40 años la evolución sigue; no se ha mirado a 200 ni
  a 1 000 años.
- **En la variante de capacidades proporcionales con freno, ¿el ataque que queda es selección o
  solo mutación?** Falta simularla con la característica sin efecto.
- **En la segunda parte del experimento 8, ¿qué mantiene juntos a los que llevan el código del
  ataque y a los que no?** No es solo deriva (lo lleva del 20 % al 52 %, y el de la capacidad sin
  efecto, del 1 % al 12 %). Lo más probable es que vivan en parte de los que pierden la defensa
  por mutación; no está medido.
- **¿Por qué, en la tercera parte del experimento 8, los cromosomas cortos no pueblan las zonas con
  tóxico?** Un especialista cabe en unas 22 letras y el código de la resistencia aparece también con 34.
  Quizá falten letras libres donde ensayar un código nuevo, o quizá solo tarden más de 100 años. No
  está medido.
- **¿Pasa lo mismo con nutrientes repartidos de forma desigual?** Solo hay pilotos de 20 años, en los
  que se usaban poco.
- **En el experimento 19, ¿se juntan a la larga los cromosomas que empiezan con 20, 40 y 80
  letras?** A los 120 años, no; pero la de 20 se va acercando, y entre las de 40 y 80 la
  diferencia va y viene (hallazgo 19.1). Harían falta más semillas o corridas más largas.
