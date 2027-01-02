# Hallazgos

Lo que se ha encontrado hasta ahora, en orden. Cada hallazgo lleva la cifra que lo sostiene y la
ficha donde están los datos y la orden para repetirlo. Todo es con los parámetros por defecto
(tablero de 128 × 64, luz todo o nada) salvo que se diga otra cosa. Las cifras son medias de
varias semillas: 3 en el experimento 1 y en los hallazgos 13 y 14; 6 en los demás de los
experimentos 2 y 3, salvo donde un hallazgo diga otra cosa. Las correcciones del 26-12-2026 y los avisos «en revisión» que se pusieron entonces vienen de una
auditoría de los datos; la mayoría de las cifras que se han vuelto a calcular salen de
`herramientas/recalcula-auditoria.mjs` ([salida](RECALCULO-AUDITORIA-2026-12-26.txt)), y las
demás, de los guiones de los auditores: los intervalos de 6.8, 6.9 y 8.4, los recuentos y
los ahorros de 8.1, 8.2 y 8.6. Las tandas `comprobaciones-…`
son las simulaciones que tenían que resolver los avisos: ya están hechas, sus cambios están
aplicados (los de los experimentos 1 a 6 y el del 8.26, el 31-12-2026) y no queda ningún aviso. De la
característica 12 (callejones evolutivos) están los hallazgos 18.1 a 18.7 y 8.P1 a 8.P5, y el artículo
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
12. **Los que tienen rumbo ganan también sin tierra que se vacíe.** Los casquetes polares
    son casi solo suyos (99,5 % y 98,3 %), pero no hace falta que se vacíe una franja entera: en 64 × 32 y 60 años (12 semillas), los
    errantes pierden también sin estaciones, aunque menos (−1,40 frente a −2,97 en el cambio del
    logaritmo de la razón; no se sabe si más o menos de la mitad), y con la muerte al azar subida
    para dejar huecos sueltos desaparecen antes del año 60 en las 12 (entre el 17 y el 57). En verano, los errantes resisten
    sobre todo cerca del ecuador
    ([comprobación](comprobaciones-1-a-6/RESULTADOS.md)).
13. **Lo que distingue a los que tienen rumbo son unos pocos que llegan lejos, no el organismo
    típico.** La mediana del desplazamiento no llega a una casilla en ninguna especie, pero se
    aleja más de 10 casillas el 3,0 % de los que tienen rumbo y el 0,09 % de los errantes.
14. **No está claro que colonizar tenga un precio.** En el tablero por defecto, los que tienen rumbo
    viven menos (88 días frente a 115; 3 semillas). En 64 × 32, con 12 semillas nuevas, la
    diferencia no aparece: 84,9 frente a 85,8 (−0,8 [−6,4, 4,8]); y cada especie sola, los de rumbo
    viven más (85,5 frente a 75,8). Tampoco sale que mueran más de hambre (77,0 % frente a 77,3 %)
    ([comprobación](comprobaciones-1-a-6/RESULTADOS.md)).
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
19. **No se sabe dónde se detiene.** En el tablero por defecto, a los 200 años sigue subiendo una
    décima por siglo. En 64 × 32, empezando arriba baja a 0,75 [0,72 a 0,78] en 150 años, por
    encima de lo que daría la mutación sola según una cuenta aproximada, sin simular; empezando
    abajo sube más despacio y va por 0,34. No se han juntado
    ([comprobación](comprobaciones-1-a-6/RESULTADOS.md)).
20. **No está confirmado que baje al principio.** En las seis primeras semillas cae a 0,44 en 10
    años; con 12 nuevas el cambio es de −0,023 [−0,055, 0,009] y baja en 9
    ([comprobación](comprobaciones-1-a-6/RESULTADOS.md)).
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
- **4.2. En 128 × 64, con día y noche y luz 3,6, los carnívoros acaban con los herbívoros (40 de 40).**
  Se extinguen en las 40 parejas con carnívoros (hacia el día 710) y en ninguna sin ellos
  (p ≈ 7 · 10⁻¹²). Después mueren los carnívoros. Es un punto elegido sabiendo por la calibración
  que ahí se hundían: no dice lo frecuente que es. En 256 × 128 no pasa en 10 años (0 de 12). En 64 × 32 pasa también con luz uniforme, pero solo en parte: 14 de 24 con carnívoros y 3 de 24 sin ellos, y 4 y 3 de 14 quitando las que tienen extinciones el primer año
    ([comprobación](comprobaciones-1-a-6/RESULTADOS.md)).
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

## Experimento 5: barreras geográficas

Ficha: [05-barreras-geograficas/EXPERIMENTO.md](05-barreras-geograficas/EXPERIMENTO.md).
El tablero se divide en una cuadrícula de regiones unidas solo por unos pocos huecos. 6 semillas y
40 años en dos mundos: uno sin estaciones (128 × 64) y otro con estaciones (228 × 164), en el que
también cambian el parentesco y los tipos de ataque, así que no se sabe cuál de esas diferencias
pesa más. Conclusiones redactadas por Claude y dadas por buenas el 30-12-2026 por encargo de Juan
Luis.

- **5.1. Las barreras separan las regiones, sobre todo por los fundadores.** En los genes que no
  hacen nada, las regiones acaban más distintas con barreras en las 60 parejas de simulaciones. La
  mayor parte de la diferencia está ya en el año 1.
- **5.2. Con estaciones, además conservan esa separación.** Sin barreras baja a 0,37-0,47; con
  ellas se queda en 0,91-0,95, en las seis semillas.
- **5.3. Que haya más o menos variedad depende del mundo.** Sin estaciones, un 6 % más de
  estrategias en el tablero, y solo con regiones de 8 y hueco del 8 %. Con estaciones, menos: 5,0
  en vez de 8,2 con regiones de 16 (seis de seis semillas) y 5,2 con regiones de 8 (cinco de seis).
- **5.4. Cuanto más aíslan, más separan.** Con regiones más pequeñas o menos huecos hay más
  separación en casi todas las comparaciones de la primera tanda. El tamaño pesa más que el hueco.
- **5.5. Las barreras suavizan la guerra.** Con regiones de 8 hay 0,23 muertes por depredación por
  organismo y año en vez de 0,92 sin estaciones, y 11 en vez de 43 con ellas, en las seis semillas
  de los dos mundos.
- **5.6. Las regiones acaban con estrategias distintas, pero no hay señal clara de que sea por
  adaptarse a su clima.** El ataque y la defensa se separan casi lo mismo que los genes que no
  hacen nada (exploratorio).
- **5.7. No se ha podido medir si con barreras se tarda más en extinguirse:** en 40 años no se
  extingue nada en ningún tablero.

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
- **6.11. El umbral de parentesco no llega a un grado concreto, pero los ataques lo bajan,** y parte de
  la paz es porque no se quiere. Con el gen y sin ataques queda como al azar; con ataques baja 6,2
  puntos [4,4 a 8,1] (18 semillas por serie, luz 4 y 10). Con luz 4 no ataca a nadie el 10,7 %
  (29,6 % en las seis semillas primeras), frente al 42,9 % sin ataques. Y hay parejas vecinas en
  que uno podría comerse al otro (mediana 1,07 % con luz 4) donde sin el gen había como mucho el
  0,009 %. El umbral medio no es robusto: con día y noche salía al revés según la luz
  ([comprobación](comprobaciones-1-a-6/RESULTADOS.md)).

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
2 se extingue el día 1 126. Todo es con la tabla de código de la nota (la 0) salvo que se diga otra. Las muertes por depredación se
han vuelto a calcular el 26-12-2026 como cociente de los totales, no como media de los cocientes
de cada muestra, que las rebajaba.

- **8.10. Las capacidades compiten por el sitio del cromosoma.** La suma de los niveles de las
  cinco va de 15 con 34 letras a 37 con 300. Al quitar el ataque y la defensa de un cromosoma de
  51 letras, la reproducción sube de 5,4 a 10,9; en uno de 150, de 8,1 a 10,1. Con otras dos
  tablas, de códigos más corrientes, también crece: 15,7 [12,4 a 19,1] y 10,9 [8,6 a 13,2] puntos
  de 34 a 150 letras. Pero con 34 solo caben dos genes enteros, así que tenía que crecer. Alargar
  el cromosoma da más sitio y también más posiciones donde puede aparecer un código, y no está
  separado.
- **8.11. Con poco sitio se conserva la fotosíntesis, y lo demás que se pierde depende de la tabla
  de código.** Con la de la nota, la fotosíntesis se queda entre 10,2 y 11,4 con todas las
  longitudes; la defensa baja de 12,0 (300 letras) a 1,1 (34), y la reproducción, de 10,0 a 3,5.
  Con 34 letras queda, de la defensa que hay con 150, el 11 % con la tabla de la nota, el 29 % con
  la 1 y el 74 % con la 2. La reproducción la conservan las 8 poblaciones con la tabla 1; con las
  otras varía mucho de unas a otras (con la de la nota, 9,9, 4,3, 0, 5,7, 0,9 y 0 según la
  semilla). El 74 % sale de 7 simulaciones, sin una que se extinguió; con ella no se puede
  decidir. La tabla 2 cambia también lo fácil que es subir de nivel. Los porcentajes se han
  calculado después de ver los datos.
- **8.12. Esa competencia no da formas de vida distintas que duren, salvo excepción.** El 99,9 %
  de los organismos tiene el código de la fotosíntesis con todas las longitudes, y el 99 % o más
  cubre sus gastos con la luz. El criterio de biodiversidad fijado (dos tipos con el 10 % o más)
  se cumple con cinco de las seis longitudes, pero esos tipos son la misma planta con el código
  del ataque o sin él. Los cazadores (con ataque y sin luz bastante) son de media el 0,7 % o
  menos; hay oleadas cortas en que pasan del 20 %, en 10 de 40 simulaciones, y no se mantienen.
  Con otras dos tablas se mantienen en 1 de 48 simulaciones (de 0 a 11 %): fueron la cuarta parte
  de la población durante 24 años y desaparecieron.
- **8.13. Hay más tipos con el cromosoma largo que con el corto,** al revés de lo esperado: número
  efectivo de tipos 1,57 ± 0,07 con 34, 51 y 68 letras y 2,14 ± 0,19 con 150 y 300. La diferencia
  la sostienen los extremos, 34 y 300 letras. Se repite con otras dos tablas: de 34 a 150 letras,
  0,78 [0,27 a 1,30] y 0,99 [0,57 a 1,41] tipos más. La medida cuenta códigos, y en un cromosoma
  largo aparecen más aunque no sirvan.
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
semillas; medias de los años 50 a 100. Tabla de código de la nota salvo que se diga otra. *Nicho*: las zonas en las que un
organismo ganaría energía sin cazar.

- **8.19. Un tablero desigual da formas de vida distintas.** Con dos tóxicos por mitades cruzadas
  y 75 letras o más, en 5 o 6 semillas de 6 conviven organismos que pueden vivir en zonas
  distintas (dos nichos o más). Los especialistas de los dos tóxicos están a la vez, cada uno en
  su zona, más de la mitad del tiempo en 3 de 6 simulaciones con 75 y 102 letras, en 4 con 150 y
  en 5 con 300 (en 1 con 51). Con otras dos tablas, de códigos más corrientes, es lo normal: 14 de
  16 con 75 letras (62-98 %) y 15 de 16 con 150 (70-100 %). Leído de forma estricta, el criterio
  fijado de antemano se cumple con 150 y 300 letras, y no con 75 ni 102.
- **8.20. El tablero desigual da especialistas de cada zona.** Con 150 letras y otras dos tablas,
  cada resistencia es de media 4,45 [3,91 a 5,00] y 3,87 [3,19 a 4,54] niveles más alta donde
  sirve que donde sirve la otra. Con los tóxicos por igual, −0,07 [−0,27 a 0,13] y −0,35 [−0,95 a
  0,25]: ahí las zonas son idénticas, no puede haber especialistas de zona y solo se ve el ruido.
  Por eso el «un solo nicho» de ese control tenía que salir. Tampoco entonces son todos iguales:
  conviven varias clases. Con la tabla de la nota y 75 letras pasa lo mismo: 2,3 ± 0,9 y 2,5 ± 0,7
  puntos de diferencia entre zonas con el tablero desigual, y 0,00 ± 0,04 y −0,05 ± 0,13 con el
  igual (mirado después de ver los datos).
- **8.21. Con más letras hay más nichos, pero no se sabe si es por el sitio.** Con la tabla de la
  nota, el número efectivo de nichos sube de 1,02 ± 0,01 con 34 letras a 3,42 ± 0,28 con 300;
  entre 75, 102 y 150 letras no se distingue. De 34 a 150 letras hay 1,67, 1,60 y 1,95 nichos más
  con las tablas 0 (la de la nota), 1 y 2, sin contar a quienes no vivirían en ninguna zona.
  Alargar da más sitio y también más ocasiones de encontrar un código. Con la tabla de la nota,
  con 34 letras nadie sale de la zona sin tóxicos en 100 años (0 de 6); con códigos más corrientes
  salen en 6 de 8 (35-97 %) y 5 de 8 (24-91 %), con la fotosíntesis casi entera y poco más que el
  código de la resistencia (esto último, visto después). Cien años pueden ser pocos.
- **8.22. Hay especialistas aunque quepa todo.** Con 300 letras, entre los años 50 y 100, solo el
  23 ± 8 % lleva las dos resistencias, y esa parte ha ido creciendo (3, 9, 20 y 25 % en los cuatro
  cuartos de siglo). Lo más probable es que en cada zona se pierda por mutación la que no sirve;
  no está medido. Con otras dos tablas y 150 letras lleva los dos códigos, aunque sea con
  poco nivel, el 29 % y el 53 % de la población, frente al 3 % con la de la nota (visto después).
- **8.23. El cuarto con los dos tóxicos es el que más cuesta poblar.** Con la tabla de la nota
  solo pasa con 300 letras, en 2 de 6 (del 4 % al 78 %, son pocas); con 150 o menos no pasa del 5
  % de media. Con otras dos, de códigos más corrientes, se puebla en 8 de 16 con 150 letras (25-75
  %) y en 1 de 16 con 75 (0-30 %). Con estas tablas y 150 letras, cada zona con un solo tóxico se
  puebla en las 16. Todo en 100 años. Que sea el que más cuesta se ha mirado después de ver los
  datos.
- **8.24. La depredación puede deshacer la diversidad.** Con ataque, en 8 de las 24 simulaciones
  en que se puebla alguna zona con un tóxico se vacía después al menos una (13 de 47 zonas), casi
  siempre tras una época de mucha depredación, y a veces se repuebla; sin ataque, en ninguna de 12
  (p = 0,03). Pero el control solo tiene 75 y 150 letras, y con esas longitudes son 3 de 11 frente
  a 0 de 12 (p = 0,09): hacen falta más semillas. Análisis pensado después de ver los datos.
- **8.25. Hace falta tiempo.** Las zonas con tóxico empiezan a poblarse entre los años 6 y 99.
  Mirado después de ver los datos.

**Varios tipos de ataque, cada uno con su defensa** (hallazgos sin revisar por Juan Luis). De 1 a
4 tipos, con cromosomas de 150 y de 300 letras, mutación de 0,005 por letra, 100 años, 6 semillas
(con cuatro tipos, las medias son de las 5 y 4 que no se extinguen; el 8.26 usa las de una comprobación aparte: 8 semillas con un tipo y 12 con cuatro); medias de los años 50 a 100.
Una sola tabla de código. *Arma*: un ataque que supera la defensa de al menos el 10 % de la
población. Los criterios, fijados en git antes de simular, cubren 8.26 y 8.27; 8.28, 8.29 y 8.30
son lecturas hechas después de ver los datos.

- **8.26. Cada tipo de ataque añade depredación.** De uno a cuatro tipos, las muertes por depredación
  pasan del 6 % al 44 % [39 a 50] con 150 letras, y del 6 % al 42 % [34 a 51] con 300. Los comidos
  por día se multiplican por 12 [10 a 16] y por 11 [7 a 15], y las demás muertes no cambian. Casi
  todos, el 99 % de media, siguen viviendo de la luz, y las presas dan de media el 1,4 % de la
  energía. Son medias de las simulaciones que sobreviven (con un tipo, 8 de 8 y 7 de 8; con cuatro,
  11 de 12 y 12 de 12), y las que se extinguen pueden ser las de más depredación. Una sola tabla de
  código, años 50 a 100. Los pasos de dos y tres tipos solo se han medido en las primeras series;
  con 300 letras, el de tres a cuatro no se distingue. (Las cifras publicadas al principio, 31 % y
  25 %, promediaban porcentajes y se quedaban cortas.)
- **8.27. No dan una biodiversidad de armas que dure.** Con cuatro tipos conviven organismos con
  armas distintas en el 24 ± 3 % (150 letras) y el 15 ± 2 % (300) de las muestras; el criterio
  pedía más de la mitad, y ninguna simulación pasa del
  32 %. En una comprobación con semillas nuevas, una superviviente llega al 36 %, y 150 y 300 letras dan lo mismo. Con 300 letras, además, no se ven más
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
  cuatro tipos y 150 letras, un tablero que llevaba diez años lleno se vacía en cuatro. Van dos casos: uno entre 22 simulaciones y otro entre las 24 de una comprobación con semillas nuevas, los dos con 150 letras y la regla `azar`. Son pocos para dar una frecuencia.

## Experimento 16: especialistas y generalistas

Ficha: [16-especialistas-y-generalistas/EXPERIMENTO.md](16-especialistas-y-generalistas/EXPERIMENTO.md). **Cerrado con resultado negativo** (Juan Luis, 29-12-2026).
Cada organismo reparte 100 puntos entre la fotosíntesis y varias armas, y otros 100 de vulnerabilidad entre esas mismas armas: puede concentrarla en una (un talón de Aquiles) o repartirla, pero no quitársela. γ es lo que se pierde por repartir el armamento: con 1, nada; con más de 1, repartir se castiga.
«Cazador» es quien tiene 50 puntos o más en armas; «especialista», el cazador con el 80 % en una sola, y «generalista», el que las tiene casi igualadas. El testigo es un reparto que muta igual y no hace nada. Son 3 y 5 armas con cinco valores de γ, 6 semillas y 40 años, en 64 × 32 casillas.
Los textos se corrigieron con una auditoría y Juan Luis los aprobó el 28-12-2026; 16.2 es posterior y no lo ha revisado con detalle.

- **16.1. La selección no favorece a la vez a especialistas y generalistas** en ninguna de las diez combinaciones (0 semillas de 6 en todas). Al subir γ ganan unos y pierden otros. Con 3 armas, los especialistas pasan del 6 % (γ = 0,5) al 18 % (1) y al 31 % (1,5), con un 11-12 % en el testigo; los generalistas, del 34 al 20 y al 12 %, con un 30-31 %. Con γ de 1 a 1,5 los dos están presentes (más del 10 % de los cazadores cada uno en casi todas las semillas), pero hay menos generalistas de los que habría sin selección.
- **16.2 (cuenta posterior a los datos). Con estas reglas, el criterio casi no se podía cumplir.** Según un modelo sencillo, en el que la ventaja de un arma es solo lo que caza, con γ ≥ 1 (8 de las 10 combinaciones) los generalistas no pueden superar a su testigo. Con γ entre 0,5 y 1 es posible, pero con una selección como la de las corridas saldría casi lo mismo que por azar. El resultado negativo dice más de las reglas que de si pueden convivir los dos.
- **16.3. Las armas persiguen a los talones,** con 3 armas y γ = 1 o 1,5 (12 semillas nuevas cada uno): el arma sube después de que suba el talón que aprovecha. El giro, que vale 0 si no hay orden en el tiempo, es de 0,70 y 0,69; en los testigos, −0,01 y 0,00. En las otras ocho combinaciones no se ha comprobado.
- **16.4. Los cazadores tienden a no tener el talón en su propia arma:** correlación de −0,36 a −0,69, negativa en las 60 simulaciones.
- **16.5. No hay señal de niveles tróficos.** A los cazadores se los comen en proporción a los que hay: razones de 0,81 a 1,16; con 12 semillas nuevas, 1,00 [0,99, 1,01] con γ = 1 y 0,94 [0,92, 0,95] con 1,5.
- **16.6. La caza aporta más del 10 % de la energía en todas las semillas solo con γ ≤ 1.** Con γ = 0,5 la hacen casi toda plantas armadas: solo hay un 2 % de cazadores.

## Experimento 17: rutas metabólicas al azar

Ficha: [17-rutas-metabolicas](17-rutas-metabolicas/EXPERIMENTO.md). Tablero de 64 × 32, cuatro
tablas de rutas (4, 7, 14 y 88), 12 semillas por tabla y 20 años después del arranque. Las cuatro
son las que, de 100 sorteadas, cumplen una regla: solo cadenas de dos o más rutas, tres maneras de
vivir o más y muy pocos organismos viables al azar. Los criterios se fijaron antes de simular,
según la ficha; en git no se puede comprobar, porque diseño y resultados entraron en el mismo
commit (`d36fb52`).

- **17.1. En las 4 tablas de 100 que solo admiten cadenas de varias rutas, tienen tres o más
  maneras de vivir y en las que es viable menos de 1 de cada 10 000 organismos al azar, la vida se
  enciende en 46 de 48 ejecuciones.** En esas tablas es viable 1 de cada 15 500 a 38 800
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

**Réplica de la «puerta trasera»** (hallazgos sin revisar por Juan Luis). Ficha:
[REPLICA.md](08-cromosoma-circular/replica-puerta-trasera/REPLICA.md). El artículo «Callejones con puerta trasera» vio, después de mirar los datos,
que algunas plantas salían del tope que les pone el solape de dos genes descendiendo de cazadoras que habían perdido la fotosíntesis. Aquí los criterios se
escribieron antes: 25 mundos nuevos con la mitad de la población topada, seguidos 10 años (o hasta dos años después de escapar). *Escapar*: que el 5 % de la población
tenga más defensa de la que permitía el tope de sus antepasadas. Un solo juego de parámetros y una tabla de código, cromosomas de 30 letras. Del artículo solo se comprueba esa salida, con los parámetros de las 02:57: ni la convivencia de
tres formas de vida, ni los linajes duraderos de cazadores, ni los parámetros de las 02:23.

- **8.P1. La puerta trasera existe en mundos nuevos.** En 10 de 25 (del 23 al 59 %) se escapa pasando por la caza.
- **8.P2. Tapiarla reduce los escapes.** Matando a quien vuelve de la caza a ser planta con más techo, escapan 7 de 25 en vez de 15. En 8 mundos solo se escapa con la
  puerta abierta, y en ninguno solo tapiada (p = 0,004). Lo que enseña es que los otros caminos no la sustituyen en diez años. Depende del listón: era el 5 % de la población; con el 10 % (6 mundos frente a 1; p = 0,06) y el
  20 % (4 frente a 1; p = 0,19) la diferencia no es significativa (visto después de mirar los datos).
- **8.P3. No se ha demostrado que sea el camino habitual ni que haga falta.** Son 10 de los 15 escapes (p = 0,15); los otros 5 lo hacen sin dejar de ser plantas, y tapiada
  sigue escapando el 28 %.
- **8.P4. Con la regla escrita antes cuenta como cruzar un valle, pero no se sabe si a los linajes que cruzaron les costó algo.** Contando a todos los que pierden la fotosíntesis, la etapa deja menos organismos vivos a los diez días (ellos incluidos) que quedarse topada: en 24 de 25
  mundos; mediana, 0,91. Lo caro es la entrada (0,23). Tres salvedades: contando solo los nacidos es al revés (1,22; más en 19 mundos de 25, recuento posterior), porque las cazadoras crían más y mueren más; en los 10 mundos en que se escapa por ella la mediana es 0,98 (posterior); y casi todos los linajes que cruzaron
  cazaban ya antes de perderla: 60 de 68 aperturas venían de topadas con un ataque de 2 o más (en 9 de los 10 mundos; en el otro, ninguna) (posterior).
- **8.P5. Sin ataques no escapó nadie:** 0 de 8 mundos (el intervalo del 95 % llega al 32 %), frente a 6 de esos 8 con ataques. No dice por cuál de las dos cosas: sin ataques no hay puerta, pero tampoco motivo para defenderse.

## Experimento 18: callejones evolutivos en el cromosoma

Ficha: [18-callejones](18-callejones/EXPERIMENTO.md). De 4 a 24 semillas según la corrida, de 40 a 100 años. Sin revisar por Juan Luis.

- **18.1. Un gen pegado a otro se queda en el techo que le pone el solape.** A 10 letras, la fotosíntesis pegada no pasa de
  7,5 y la libre llega a 11,1 en 40 años y a 11,8 en 100.
- **18.2. Con la tabla de la nota, a 10 letras y con unos 2 000 organismos, el callejón no se abrió en 1 400 años de
  linaje:** 0 salidas de 20, menos de un 0,21 % por año.
- **18.3. Que las copias se sumen abre la salida, a 10 y a 12 letras.** A 10 salen los 10 linajes en menos de siete años. A 12 va mucho
  más despacio: de 12 linajes, 3 habían salido a los 40 años y los 12 a los 100, entre los años 13 y 74 (contando solo la mejor
  copia, 0 de 12; a 12 letras solo se ha probado la tabla de la nota). Con otras tres tablas, a 10 letras, salen 12 de 12. *(Cambiado el 30-12 con la ampliación; sin revisar por Juan Luis.)*
- **18.4. El hueco es lo que falta desde el techo del solape hasta donde llega el gen libre.** Se cumple a 10 y a 12 letras. A 14
  la prueba no informa, porque el libre no llega al techo.
- **18.5. Con la tabla de código 2 el callejón sí se abre, aunque solo cuente la mejor copia:** salen 21 de 24 linajes en 100 años (1,9 %
  por año; intervalo del 95 %, de 1,2 a 2,8), frente a 0 salidas en 1 400 años de linaje con la tabla de la nota. A 10 letras. Así que lo
  cerrado que está un callejón depende de la tabla de código; no se sabe por qué. Con las tablas 1 y 5 no salió ninguno de 4 en cada una,
  en 40 años: el estorbo se ve, pero son pocos para hablar de su tasa. *(Cambiado el 30-12 con la ampliación; sin revisar por Juan Luis.)*
- **18.6. Sembrando al azar, los callejones salen solos en 5 de 16 semillas.** En 4 de las 5 el gen que se queda corto es la
  reproducción, que es el que va delante.
- **18.7. (Calculado sin simular, después de ver los datos.) Con la tabla de la nota, un gen nuevo que pase del techo aparece por azar menos a menudo
  que en 94 de 100 tablas sorteadas.** Es sobre todo porque su código lleva un 4, la letra más rara. El 18.2 no vale para la tabla 2 (18.5); que sea por
  esto es una hipótesis que la ampliación no decide.

## Experimento 19: la longitud del cromosoma

Ficha: [19-longitud-del-cromosoma](19-longitud-del-cromosoma/EXPERIMENTO.md). Seis semillas y 40
años por ecosistema (19.1, 19.3 y 19.5 llevan además 12 semillas nuevas); 19.1 y 19.4 son de 120 años.
Una sola tabla de código.
Entre corchetes, el intervalo del 95 %. Sin revisar por Juan Luis.

Los hallazgos 19.1 a 19.8 son de la regla antigua (letras insertadas o borradas al nacer, con probabilidad por letra). Con la nueva,
por individuo y ciclo, que es la que usa ahora la web, se repitieron el 30-12-2026 las series de los cinco primeros, con seis semillas ([resultados](19-longitud-del-cromosoma/EXPERIMENTO.md#resultados-con-la-regla-nueva)):

- **19.R1. Con la regla nueva, el cromosoma queda más largo, sobre todo si solo sirve un gen.** Con solo fotosíntesis, 57 letras en vez de 32 a los 40 años, y 72 en vez de 19,5 a los 120. Lo que se gana son letras
  que no hacen nada. Cuadra con que protegen a los genes, porque se llevan parte de los cambios; se había calculado antes, pero falta un control en que no protejan.
- **19.R2. Se mantienen el 19.1, el orden del 19.2 y el 19.3.** Desde 20, 40 y 80 letras se llega a 86, 77 y 109 en los años 90 a 120, y las tres siguen subiendo. Con un solo gen, 71, 57 y 43,5 letras con gastos de 0, 0,01 y 0,02.
- **19.R3. El 19.4 deja de pasar:** con un solo gen, la semilla más corta se queda en 63 letras. **El 19.5 sigue sin confirmar:** con tóxicos, 7,8 letras menos [−0,5, 16,1].

- **19.1. No se ha encontrado una longitud óptima única, ni en 120 años.** Con cinco capacidades,
  empezando en 20, 40 y 80 letras, en los años 90 a 120 hay 59, 74 y 85 (18 semillas por partida:
  las 6 de antes y 12 nuevas), y las dos primeras siguen creciendo. La diferencia está sobre todo
  en las letras de más. La de partida deja huella de 20 a 40; la de 80 se va acercando a las
  otras, y no se sabe si acaban juntándose.
- **19.2. Con un solo gen que sirva, cuanto más cuesta la letra, más corto el cromosoma.** A los
  40 años, 43, 32 y 23 letras con gastos de 0, 0,01 y 0,02. No son cifras de equilibrio: con gasto
  seguían bajando.
- **19.3. Con cinco capacidades y partiendo de 40 letras, el cromosoma crece en 40 años con
  cualquier gasto probado.** Los organismos se quedan con tres genes y compensan el gasto con más
  fotosíntesis (del nivel 8,4 al 12,2). Con 0,02 queda más corto que con 0,01: 8,8 letras [1,3;
  16,3] con las 18 semillas de la base, pero 5,4 [−2,3; 13,1] solo con las 12 nuevas, que no se
  distingue de cero. Con gastos menores no se ve que se acorte.
- **19.4. Con un solo gen que sirva, el cromosoma puede acabar más corto que el gen.** A los 120 años la media es de
  unas 18 letras y sigue bajando; una semilla está en 15. Se lee dando más de una vuelta. (A los 40 años parecía
  que siempre sobraban letras.)
- **19.5. No está confirmado que con tóxicos el cromosoma sea más corto.** Salió con las semillas
  1 a 6 (44 letras frente a 62), pero con otras 12 la diferencia es de 3 letras, y puede ser cero
  (48 frente a 51; 3,3 [−2,5; 9,1]). Sí hace falta más fotosíntesis: 13 frente a 10,5. Tener dos
  capacidades más en el código no acorta nada por sí solo: con tóxicos que no cuestan, la
  simulación sale idéntica a la base.

Ampliación del 2026-12-27 ([longitud según el gasto](19-longitud-del-cromosoma/optimo-por-gasto/PLAN.md)): otro mundo,
tres semillas por partida y 8000 generaciones. Sin revisar por Juan Luis.

- **19.6. Con letras caras hay una longitud óptima, y es más corta cuanto más cuesta la letra.** En un mundo de más
  recambio (mortalidad 0,001, luz 12, mutación de longitud 0,02), desde 20 y desde 80 letras se llega a 100, 71, 47,5 y
  32 letras con gastos de 0,01, 0,02, 0,04 y 0,08. Se ajusta a unas 8 × gasto^−0,55. Con 0,005 o menos, en 8000
  generaciones no se juntan y siguen creciendo.
- **19.7. El gasto quita sobre todo letras de más:** de 231 a 2. Las útiles bajan de 55 a 30, porque los genes se
  solapan más y se pierden en parte la defensa y el ataque.
- **19.8. Con más mutación de longitud, el cromosoma queda más corto, no más largo:** con 0,05 por letra, 51 letras
  frente a 100, y con menos letras útiles y menos organismos. Con luz 6 también queda más corto (46). Por qué, no está
  comprobado.

## Comprobaciones de los hallazgos 4.2, 6.11, 12, 14, 19 y 20

Informe: [RESULTADOS.md](comprobaciones-1-a-6/RESULTADOS.md). Simuladas el 28-12-2026 con semillas nuevas y los criterios escritos antes de simular, y redactadas el 30-12-2026. Juan Luis aprobó el 31-12-2026 los cambios que proponía el informe, y los hallazgos de arriba ya los llevan. Entre corchetes, intervalos del 95 %.

- **12. No hace falta que se vacíe una franja entera.** En 64 × 32 y 60 años, los errantes pierden también sin estaciones, aunque menos (−1,40 frente a −2,97; no se sabe si más o menos de la mitad); con la muerte al azar subida para igualar las muertes por organismo desaparecen en las 12 semillas (entre
  el año 17 y el 57: el mundo se queda con una sola especie, y el cambio deja de poder medirse como velocidad). Frase cambiada.
- **14. No concluyente.** En 64 × 32, con 12 semillas, los de rumbo no viven menos que los errantes cuando compiten (84,9 frente a 85,8 días).
- **4.2. En 256 × 128 no se hunden en 10 años** (0 de 12 parejas; frase cambiada). En 64 × 32 con luz uniforme, no concluyente: 14 de 24 con carnívoros y 3 de 24 sin ellos; quitando las parejas con extinciones el primer año, 4 y 3 de 14 (al comprobar las simulaciones se vio parte de este
  resultado antes de leer el informe, con los criterios ya fijados).
- **6.11. Los ataques bajan el umbral de parentesco: confirmado,** 6,2 puntos [4,4 a 8,1] menos que con el gen y sin ataques (18 semillas por serie). Que parte de la paz sea porque no se quiere, confirmado con luz 4 y 10.
- **19. En 64 × 32, empezando arriba la fidelidad baja a 0,75** [0,72 a 0,78] en 150 años y, según una cuenta aproximada de la mutación sola, sin simular, la selección la sostiene; empezando abajo va por 0,34. No se han juntado, y no se sabe dónde se detiene.
- **20. Que la fidelidad baje al principio no está confirmado:** −0,023 [−0,055, 0,009] con 12 semillas nuevas.

## Comprobaciones de los hallazgos 19.1 y 19.5, del experimento 16 y del artículo de los callejones

Informe: [RESULTADOS.md](comprobaciones-16-19/RESULTADOS.md). Hechas el 27 y el 28-12-2026 con semillas nuevas y los criterios escritos antes de simular. Juan Luis aprobó el 28-12-2026 los cambios
que proponía el informe, y los hallazgos de arriba ya los llevan.

- **C1. No está confirmado que con tóxicos el cromosoma sea más corto (19.5).** Con 12 semillas nuevas por serie, 48 letras frente a 51: 3,3 menos [−2,5, 9,1]. No concluyente. Si es más corto, es por 9 letras
  como mucho, no por las 17,5 publicadas: la base de aquellas seis semillas era más larga de lo normal, y eso afecta también a las otras comparaciones del 19 con ella (visto después).
- **C2. La convivencia prolongada del mundo de las 03:32 no se repite:** 0 de 12 mundos con sus mismos parámetros (el intervalo llega al 26 %), se decida quién vive de la luz con lo que hace falta en su
  latitud o, como en el artículo, en el ecuador. El que más, convivió el 24 % y el 4 % del tiempo. El de las 02:57, casi igual, tampoco cumple en ninguna de sus 8 semillas (como mucho, el 46 % y el 15 %). No está claro que las plantas expuestas
  y las protegidas sean dos grupos: lo parecen en 2 de 11 mundos con el umbral de latitud y en 1 de 8 con el del ecuador. Lo que sí se repite son los linajes duraderos de cazadores, en 4 de 12.
- **C3. Con otras tres tablas de código es, como mucho, poco frecuente:** con el umbral de latitud, el del plan, pasa en 1 de 12 mundos y por poco (51 % del tiempo); con el del ecuador, el del artículo, en ninguno (como mucho, el 37 %).
  Con el de latitud tampoco cumple el propio mundo del artículo (47 %). Si depende de la tabla, no se sabe: son cuatro mundos por tabla.
- **C4. En 120 años no se llega a una longitud única (19.1): confirmado,** con 12 semillas nuevas por partida. Empezando en 20, 40 y 80 letras, en los años 90 a 120 hay 60, 75 y 86, y las dos primeras siguen creciendo. La de partida deja huella de 20 a 40; de 40 a 80 no
  es concluyente, y la distancia se va reduciendo.
- **C5. En el experimento 16 hay persecución entre armas y talones,** con 3 armas y γ = 1 o 1,5 (12 semillas en cada caso): el arma sube después de que suba el talón que aprovecha, y en los repartos que no hacen nada no pasa. Va
  más deprisa que un año. Las otras ocho combinaciones no se han comprobado.

C1 y C4 son con la regla publicada de mutación de longitud (al nacer y por letra).

## Comprobaciones de los hallazgos 8.10 a 8.13 y 8.19 a 8.23 con otras tablas de código

Informe: [RESULTADOS.md](comprobaciones-8/RESULTADOS.md). Hechas el 28-12-2026 con las tablas de código 1 y 2, en las que los códigos son 9 y 13,5 veces más corrientes que en la de la nota, ocho semillas nuevas por condición y los criterios escritos antes de simular. Juan Luis aprobó el 28-12-2026 los cambios
que proponía el informe, y los hallazgos de arriba ya los llevan. Entre corchetes o paréntesis, intervalos del 95 %.

- **Con 34 letras sí se puede salir de la zona sin tóxicos (8.21).** Con la tabla de la nota no pasa en ninguna de 6 simulaciones; con la 1, en 6 de 8 (35-97 %), y con la 2, en 5 de 8 (24-91 %). El criterio pedía 6 con las dos, así que en conjunto es no concluyente, pero «con 34 letras nadie sale» no vale como regla general.
- **Con más letras hay más nichos (8.21): confirmado,** 1,60 [0,86 a 2,35] y 1,95 [1,11 a 2,79] más con 150 letras que con 34; con la de la nota, 1,67 [1,11 a 2,22]. No se sabe si es por el sitio: alargar el cromosoma da también más ocasiones de encontrar un código.
- **Que convivan los especialistas de los dos tóxicos (8.19) es lo normal con estas tablas:** más de la mitad del tiempo en 14 de 16 simulaciones con 75 letras (62-98 %) y en 15 de 16 con 150 (70-100 %). Con la de la nota y esta misma medida, más estricta que la del 8.19, eran 3 y 4 de 6.
- **La especialización por zonas sale con el tablero desigual (8.20): confirmado.** Cada resistencia es de media 4,45 [3,91 a 5,00] y 3,87 [3,19 a 4,54] niveles más alta donde sirve que donde sirve la otra. Con los tóxicos por igual no hay diferencia, pero no podía haberla: ese control solo mide el ruido.
- **El cuarto con los dos tóxicos no necesita 300 letras (8.23).** Con estas tablas se puebla en 8 de 16 simulaciones con 150 letras (25-75 %) y en 1 de 16 con 75 (0-30 %).
- **Qué se pierde con poco sitio depende de la tabla (8.11).** Con la 1, más de la mitad de la defensa, y las 8 poblaciones conservan la reproducción; con la 2, menos de la mitad de la defensa, y sobre la reproducción no se puede decidir. Lo de la defensa con la tabla 2 sale de 7 simulaciones y depende de excluir, como mandaba el plan, otra que se extinguió: con ella no se puede decidir. Además, esa tabla cambia también lo fácil que es subir de nivel.
- **Los cazadores no se mantienen (8.12), salvo en 1 de 48 simulaciones** (0-11 %): no concluyente. **Hay más tipos con el cromosoma largo (8.13): confirmado,** aunque la medida cuenta códigos.
- **Cada tipo de ataque añade depredación (8.26), más de lo que se publicó al principio** (30-12-2026; 40 simulaciones aparte, con semillas nuevas y la tabla de la nota). De uno a cuatro tipos, las muertes por depredación pasan del 6,1 al 44,3 % [38,5 a 50,1] con 150 letras y del 6,4 al 42,4 % [34,3 a 50,5] con 300, y las demás muertes no cambian. Son medias de las simulaciones que sobreviven (con cuatro tipos, 11 de 12 y 12 de 12), y las que se extinguen pueden ser las de más depredación. Las cifras de 31 % y 25 % se quedaban cortas. Una simulación de 24 con cuatro tipos se extinguió ya asentada (8.30). Juan Luis aprobó el 31-12-2026 el cambio de redacción, y el 8.26 de arriba ya lo lleva ([informe](comprobaciones-8/RESULTADOS.md#cuarta-comprobación-la-depredación-con-uno-y-con-cuatro-tipos-de-ataque-826)).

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
- **¿Hasta dónde sube la fidelidad?** ¿Hasta 1 o hasta un valor intermedio? En el tablero por
  defecto, a los 200 años sigue subiendo. En 64 × 32, a los 150 años, empezando arriba va por 0,75
  y empezando abajo por 0,34: no se han juntado (hallazgo 19).
- **¿Baja la fidelidad al principio y, si baja, por qué?** Con 12 semillas nuevas no está
  confirmado (hallazgo 20).
- **¿Por qué perjudica el salto a ciegas aunque sea gratis?** Lo más probable es que aleje a
  las crías del sitio donde su progenitor ha demostrado que se puede vivir; no está medido.
- **¿Cuántas crías deja el que llega primero a tierra vacía?** Sería una prueba directa de cuánto
  pesa llegar el primero, que por ahora se apoya en el reparto por latitud. No hace falta que se
  vacíe una franja entera (hallazgo 12): también cuentan los huecos sueltos.
- **¿Qué pasa con la luz según la altura del sol**, con otros costes o con otro tamaño de
  día? Todo lo anterior es con los parámetros por defecto.
- **¿Hay algún caso, en el experimento 4, en que los carnívoros eviten la extinción de los
  herbívoros?** Haría falta un punto en que los herbívoros solos se extingan a veces y los
  carnívoros duren. Ninguno de los 30 de la calibración cumplía las dos cosas (hay una pareja
  suelta en que sí pasa: hallazgo 4.1); habría que buscarlo a 50 años.
- **¿Por qué, en el experimento 4, los carnívoros hunden a los herbívoros con día y noche y no con
  luz uniforme, en el tablero de 128 × 64?** (En el de 64 × 32, con luz
  uniforme, unas veces sí y otras no, y buena parte en el primer año: hallazgo 4.2.) Lo más natural es que amplifiquen una oscilación que el día y la noche
  ya hacen mayor; no está comprobado. Y depende del tamaño: en 256 × 128 tampoco los hunden
  con día y noche (10 años).
- **¿Por qué, en el experimento 6 con mucha luz, el ataque queda por encima de la cifra sin
  efecto?** ¿Selección de ahora o un resto de los primeros años que se borra despacio? Con poca
  luz ya se sabe que es solo mutación (hallazgo 6.2).
- **¿Por qué, en el experimento 6, la depredación duraba tanto más con día y noche?**
- **¿Es definitiva la paz armada?** A los 40 años la evolución sigue; no se ha mirado a 200 ni
  a 1 000 años.
- **En la variante de capacidades proporcionales con freno, ¿el ataque que queda es selección o
  solo mutación?** Falta simularla con la característica sin efecto.
- **¿Qué reglas hacen que convivan especialistas y generalistas?** Las del experimento 16, no (16.1 y 16.2). La continuación, en
  [IDEAS.md](IDEAS.md#premiar-ser-distinto-especialistas-y-generalistas-segundo-intento).
- **En la segunda parte del experimento 8, ¿qué mantiene juntos a los que llevan el código del
  ataque y a los que no?** No es solo deriva (lo lleva del 20 % al 52 %, y el de la capacidad sin
  efecto, del 1 % al 12 %). Lo más probable es que vivan en parte de los que pierden la defensa
  por mutación; no está medido.
- **¿Por qué, en la tercera parte del experimento 8, los cromosomas cortos no pueblan las zonas con
  tóxico?** Un especialista cabe en unas 22 letras y el código de la resistencia aparece también con 34.
  Con códigos más corrientes sí las pueblan, en 11 de 16 simulaciones en 100 años. Con la tabla de la
  nota el código llega a aparecer, pero no prospera. No está separado si lo que falta son ocasiones de
  encontrarlo, sitio o las dos cosas.
- **¿Pasa lo mismo con nutrientes repartidos de forma desigual?** Solo hay pilotos de 20 años, en los
  que se usaban poco.
- **En el experimento 18, ¿por qué con la tabla 2 se sale del callejón y con la de la nota no?** Salen 21 linajes de 24 frente a 0 de 20
  (hallazgo 18.5). Puede deberse a lo a menudo que aparece el código por azar, a lo difícil que es que la copia nueva pase del techo, o a
  las dos cosas. Esas dos las separaría comparar las tablas 1 y 5 con muchos linajes. Con la tabla 2, además, cae pronto la
  reproducción, cosa que no pasa con las otras tres; si eso influye, comparar la 1 y la 5 no lo diría.
- **En la réplica de la puerta trasera (8.P1 a 8.P5), ¿qué decide si un mundo escapa por la caza, sin dejar de ser planta, o no escapa?** Los 5 que escaparon directamente tenían los dos
  genes a 2 letras, y los 10 que escaparon por la caza, a entre 4 y 9. Es una pista floja: no la cumplen un mundo del artículo
  ni varios casos de estos mismos datos (1038; 1025 y 1047 tapiadas; aperturas de la 1003 y la 1068). Harían falta semillas nuevas y apuntar la disposición de todos.
- **En el experimento 19, ¿se juntan a la larga los cromosomas que empiezan con 20, 40 y 80
  letras?** A los 120 años tampoco, aunque la de 80 se va acercando (hallazgo 19.1). Hacen falta
  corridas más largas.
- **En el experimento 23, ¿ganaría el sexo si la pareja no fuera cualquiera?** Mezclar sube los niveles y heredar de un vecino al
  azar los baja casi lo mismo (23.4). Falta probar que la pareja tenga que haber reunido energía o que se pueda elegir.
- **En el experimento 23, ¿ayuda el sexo a salir de los callejones?** Sin sexo se quedaron atascadas 3 semillas de 16; con sexo, ninguna.
  Son pocas para saberlo.

## Experimento 21: la escasez de fósiles de formas de transición

Ficha: [21-fosiles-de-transicion/EXPERIMENTO.md](21-fosiles-de-transicion/EXPERIMENTO.md). **Sin revisar por Juan Luis.**
Cromosoma de 75 letras en el que un año aparece un tóxico en todo el tablero; 40 años. Salvo que se diga otra cosa, tablero de 64 × 32 y de 12 a 24 semillas.

- **21.1. En los tramos de cambio rápido solo hay bastante menos población si la presión llega de golpe, y ni así mueren menos al año:** 1,77 veces menos organismos (entre 1,21 y 1,77 según dónde empiecen las
  ventanas; 10 semillas salvadas de 12), y las mismas muertes por año (×1,02 ± 0,06; esto y el intervalo, vistos después de los datos). Si sube en 20 años, los mismos organismos; si sube hasta exigir una capacidad nueva, 1,04 veces menos (22 de 24).
  La transición deja pocos fósiles porque dura poco: en parte por definición, al elegir los tramos rápidos (×3 también sin tóxico), y en parte por el tóxico (×64 de golpe, ×5 hasta exigir
  resistencia). Que dure poco es lo mismo que decir que va deprisa, y eso también lo predice la hipótesis; aquí no se sabe si va deprisa por quedar pocos o por la presión.
- **21.2. Si la presión llega de golpe, el hundimiento no deja pocos muertos:** 0,84 veces los del mismo tiempo antes del tóxico (10 crisis; hacía falta menos de 0,5). Si sube hasta exigir resistencia, 0,61 veces, con 7
  crisis: no concluyente.
- **21.3. En los hundimientos de golpe se cambia mucho más deprisa, también por generación (10 de 10), pero eligiendo entre lo que ya había.** El antepasado de los supervivientes tenía ya
  3,1 ± 0,3 niveles más de fotosíntesis que la media. Las cinco poblaciones que se extinguieron no tenían a nadie capaz de pagar el tóxico; de las 19 que se salvaron, 18 sí (tableros de 64 × 32 y 32 × 16; visto después de los datos).
- **21.4. Si hace falta una capacidad nueva, la consigue mejor el tablero grande (lleno):** se salvan 9 de 24 mundos de 512 casillas y 22 de 24 de 2 048 (p = 0,0002). Con 8 192, 6 de 6, que no contradice la tendencia
  pero no la prueba. No se ha visto que el pequeño llegue antes. No dice nada de una población hundida, que es de lo que habla la hipótesis.
- **21.5. Con una presión que crece hasta exigir una capacidad nueva, 22 de 24 mundos de 2 048 casillas la consiguen y siguen vivos cinco años después; los otros 2 se extinguen.** (Que los salvados puedan vivir así es
  obligado: si no, no estarían. Uno tenía ya algo de resistencia antes.) Sin tóxico, no sale en ninguno de 24.

## Experimento 22: crías baratas o caras según la latitud

Ficha: [22-crias-baratas-o-caras/EXPERIMENTO.md](22-crias-baratas-o-caras/EXPERIMENTO.md). **Sin revisar por Juan Luis.**
Mundo del experimento 1 en un tablero de 64 × 64, 6 semillas y 120 años; cifras de los años 91-120.

- **22.1. Con noches cortas, la reserva que se da a cada cría es tres veces mayor en el ecuador que en el polo** (127
  frente a 41), y sin estaciones no hay diferencia. No se sabe la causa: puede ser un efecto de repartir la luz en días
  de solo 10 ciclos, que dejan columnas sin luz bastante (detectado en la revisión, después de los datos). Con noches
  normales (95 frente a 71) no se cumple el criterio fijado: descontado el gen testigo, la diferencia no se distingue de
  la que hay sin estaciones.
- **22.2. Sin estaciones, la reserva es de 93-98 con noches de 50 ciclos y de 33-39 con noches de 5;** en el segundo
  caso hay dos columnas estériles que pueden influir.
- **22.3. Con noches de 50 ciclos no conviven dos estrategias** de cría en ninguna franja de latitud. Con noches cortas
  no se puede decir: el testigo tiene dos jorobas aún más a menudo que el gen y el criterio no distinguía ese caso.
- **22.4. Donde la tierra se vacía cada año quedan muchos menos linajes** (8 frente a 50 en 100 organismos, nueve años
  después de marcarlos; sin estaciones, el polo conserva 46; es descriptivo), pero la variedad de los genes neutros baja poco y no pasa el criterio (ecuador/polo 1,21, en 3
  de 6 semillas).

## Experimento 20: el Juego de la Vida con depredadores

Ficha: [20-automatas-presa-depredador/EXPERIMENTO.md](20-automatas-presa-depredador/EXPERIMENTO.md). **Sin revisar por Juan Luis.**
Autómata propio, sin azar: tres estados y cuatro reglas. Las partes valen solo para la familia de 11 340 reglas que se ha recorrido.

- **20.1. En una de cada tres reglas (3 919 de 11 340), presa y depredador conviven sin que el tablero se pare ni se
  repita** en 6 000 pasos, con 4 sopas por regla. Hay caos en 11 de las 12 elegidas al azar: la mitad o más de los
  cambios de una casilla acaban en un tablero que no tiene nada que ver. En las demás no se ha medido.
- **20.2. El depredador detrás de la presa sale también con reglas sin azar.** En cinco de las ocho reglas elegidas por oscilar va cerca de un
  cuarto de ciclo detrás (0,18-0,23), en tableros de 128 × 128 y 6 sopas. Son raras (45 de las 3 919 pasan el criterio en
  el barrido), y en un tablero grande la oscilación del conjunto se borra, porque cada zona va por su cuenta.
  El caos puede estar haciendo el papel del azar; no se ha comprobado.
- **20.3. La persecución más pequeña son dos presas en columna con los depredadores detrás: entre cuatro y diez casillas,
  según la regla, que no se acaban nunca.** Si los depredadores no aguantan ni un paso sin comer (`h0`), ninguno de sus
  organismos dura más de dos pasos. Existe en las 2 016 reglas en las que las presas nacen con dos vecinas y no con una, y
  basta con uno o dos depredadores para comerse una (comprobado una a una, después de la tanda).
- **20.4. En el Juego de la Vida tal cual, los depredadores no se mantienen activos.** En 540 sopas de sus 27 variantes (30 %
  de presas y 5 % de depredadores al empezar), desaparecen en 478 y en las otras 62 quedan de 1 a 9, quietos para siempre.
- **20.5. La característica 11 sale a medias.** Hay caos en 11 de las 12 reglas elegidas al azar; naves u osciladores de
  presas y depredadores que salgan solos se han visto en 2, y hacían falta 3. El censo solo ve figuras sueltas, y en las
  otras 10 casi todo el tablero suele ser un solo trozo: «no se han visto», no «no salen».

## Experimento 23: sexo en el cromosoma

Ficha: [23-sexo-en-el-cromosoma/EXPERIMENTO.md](23-sexo-en-el-cromosoma/EXPERIMENTO.md). **Sin revisar por Juan Luis.**
Cromosoma de 75 letras con dos genes útiles; 16 semillas por serie. «±» es un error típico. Todo vale para una tabla del
código, un tablero de 64 × 32 y una mutación de 0,002.

- **23.1. Si la pareja puede ser cualquier vecino, el gen del sexo desaparece aunque el sexo sea gratis** (16 semillas de
  16, con el ambiente estable y con uno que cambia). Entrega medio cromosoma a quien no hace lo mismo por él. Es un coste ya conocido.
- **23.2. Si los dos tienen que querer, el gen no se distingue del azar cuando el sexo es gratis o cuesta 50, y se pierde con 200.** Con 100 se pierde en el
  ambiente estable; en el que cambia cumple el criterio justo en el límite (−0,12 ± 0,06 a los 4 años), aunque a los 2 la pérdida es clara (−0,17 ± 0,04). Con 50, en el que
  cambia, también iba perdiendo a los 2 años (−0,09 ± 0,03). No se ha visto que se seleccione en ningún caso, y el gen se estropea solo a la mitad en unos dos años.
- **23.3. No se ha visto que un ambiente que cambia una letra por gen al año favorezca al sexo** (+0,17 ± 0,10 en la parte del gen; 11
  semillas de 16). No es concluyente.
- **23.4. Mezclar genes sirve, pero tener pareja estorba casi lo mismo.** Con el ambiente que cambia, recombinar sube la suma de los niveles de los dos genes
  1,34 ± 0,21 (16 de 16) frente a heredar entero el cromosoma de uno de los dos progenitores, y eso último la baja 1,50 ± 0,26 (16 de 16) frente a criar solo. En total,
  con ese ambiente no se ha visto que el sexo acelere la adaptación (−0,16 ± 0,15); en el estable y en el rápido, los niveles bajan (−0,74 ± 0,09 y −0,33 ± 0,11). Todo
  esto es con una pareja tomada al azar entre los vecinos, que sale algo peor que quien cría (−0,30 ± 0,01 de nivel; 16 de 16). No es que faltara qué juntar: sin sexo
  hay letras buenas compitiendo en el 76 % de las muestras (medida añadida después). Mezclar las junta, pero no se ha visto que lleguen antes al 95 % de los organismos.
- **23.5. Dos poblaciones de origen distinto se cruzan mal, porque a cada una los genes le salieron en otro sitio.** El 23 % de sus crías es inviable y el 58 %,
  peor que sus dos progenitores. Puestas en contacto dos mitades iguales salvo en el sitio de los genes, el intercambio baja a la mitad o menos (0,48 del normal tal como se fijó la
  medida; 0,36 al quitarle un suelo falso que se vio después), sin cortarse: no son dos especies. No se ha probado si dos poblaciones que vienen de una misma llegan a eso.

## Experimento 24: parásitos con un hospedador modelo

Ficha: [24-parasitos/EXPERIMENTO.md](24-parasitos/EXPERIMENTO.md). **Sin revisar por Juan Luis.**
Cromosoma de 150 letras con la fotosíntesis como única capacidad útil; los parásitos entran en el año 5. Todo vale para una tabla del código, 0,0005 mutaciones por
letra, 64 × 32 casillas y 50 años como mucho.

- **24.1. Con la mortalidad normal y el contagio a una casilla, los parásitos que solo infectan a los parecidos a su modelo se extinguen con umbrales de hasta 0,2** (36 semillas de 36: 8, 8, 8 y 12), y tanto
  más tarde cuanto más ancho es el umbral. Con 0,3 siguen en 4 de 8 a los 50 años, y en 3 de esas 4 iban a menos. Con 0,2 y la mortalidad partida por 4 siguen en 6 de 6 a los 30 años, pero en muchas menos generaciones.
  Los que infectan a cualquiera siguen en 12 de 12.
- **24.2. No se sabe si ser raro protege, si da biodiversidad ni si hay carrera sin fin**: con el criterio fijado, sin contestar. Mirado después, con umbral 0,2 y mientras hay parásitos, los raros
  dejan más descendencia (+0,39 y +0,41 frente a los dos controles; 11 semillas de 12). La muestra está sesgada: falta la semilla en la que antes escaparon los hospedadores.
- **24.3. Con umbral 0,2 no se ha visto más diversidad que sin parásitos; con umbrales más estrechos sí, y solo los primeros años.** Con 0,2, los tipos son 0,65 veces los de los mundos sin parásitos en los años 25 a 35, mientras se van
  extinguiendo, y no se distinguen después (1,09; de 0,97 a 1,23; 12 semillas). Con umbrales de 0,05 a 0,15 hay de 1,3 a 1,8 veces los tipos de los mundos sin parásitos en los años 5 a 10, y 2,3 si además el modelo muta cuatro veces más (8 semillas en cada caso).
  Con 0,1 y 0,15, en los años 15 a 20 ya no se nota la diferencia, sobre todo porque los mundos sin parásitos los alcanzan; con 0,05 no se sabe, porque las corridas se cortaron antes. Todo esto se ha mirado después de ver los datos. Si infectan a cualquiera, 0,64 veces (0,59 a 0,70; 12 semillas; exploratorio).
- **24.4. El robo se queda en un valor intermedio:** 1,64 % de la energía por ciclo, el mismo en las 12 semillas y empezando de otra manera, justo por debajo del que no deja criar al hospedador (1,8 %).
- **24.5. Más mortalidad de los hospedadores no da más robo, y un contagio que llega más lejos da menos.** De un cuarto de la mortalidad normal a la normal no se nota diferencia; al doble baja un 3 % y al cuádruple, un 10 % (6 y 5 semillas,
  frente a 12; ese desglose, mirado después). Con el contagio a todo el tablero, 0,82 veces (6 semillas). La ficha predecía que subiría con la mortalidad, y Boots y Sasaki (1999), que subiría con el alcance.
- **24.6. Los parásitos pueden acabar con los hospedadores, y siempre ha sido en menos de un año:** en 7 corridas, con luz constante (2 de 6), contagio lejos (2 de 6 con radio 4; 2 de 6 con umbral 0,2 y radio 2) o robo inicial alto (1 de 6).

## Experimento 25: quedarse pegado a la madre

Ficha: [25-colonias/EXPERIMENTO.md](25-colonias/EXPERIMENTO.md). **Sin revisar por Juan Luis.**
Primer paso de la característica 4: vivir en colonia, sin reparto del trabajo. La defensa compartida está puesta en las reglas, y defender no cuesta nada. Todo vale para 64 × 32
casillas, salvo donde se dice otra forma, 30 años y un solo tamaño de mutación del apego (0,05). El apego es la probabilidad de que cada hija nazca unida a su madre. Con una defensa tan grande y gratis, un sí en 25.1 era casi seguro; lo informativo es 25.2.

- **25.1. Si los unidos se defienden unos a otros, quedarse pegado a la madre evoluciona desde cero:** el apego sube de 0 a 0,893 (0,891 a 0,896) en las 12 semillas, y se llega a lo mismo empezando en 1 (6 semillas). Sin esa defensa, y con las hijas sueltas a 3 casillas o menos, se queda
  en 0,427 (12 semillas), por debajo de un gen que no hace nada (0,503). Si las hijas sueltas nacen siempre al lado, sale igual (0,893; 12 semillas).
- **25.2. Cuanto más defienden los unidos, más sube el apego, sin un salto.** Con el 10 % de las veces ya se cumple el criterio fijado, por poco (0,172 por encima del gen que no hace nada; se pedía 0,15); con el 3 %, no: compensa el
  coste de nacer unido y poco más (6 semillas en cada caso). Con el 10 %, cada unido quita alrededor de un 9 % del riesgo de ser comido. En un tablero con menos borde, el 10 % podría no llegar.
- **25.3. Como era de esperar, porque la ventaja solo existe si alguien ataca, sin ataques no evoluciona:** el apego queda por debajo de su testigo (−0,136 si las sueltas nacen a 3 casillas o menos, 12 semillas; −0,043 si nacen al lado, 6).
- **25.4. Si los unidos se defienden y hay ataques, al que nace unido le va mucho mejor:** a los 30 días vive el 55 %, frente al 7 % de los que nacen sueltos. Contándolo a él, quedan 0,63 vivos más (0,59 a 0,66), de los que 0,15 son
  descendientes (12 semillas).
- **25.5. Con colonias, las muertes por ataque casi desaparecen:** de 118 comidos por organismo y año en los mundos sin esa defensa a 3,75 en los que la tienen. Se ataca igual, pero casi nunca sale bien: en parte porque los unidos paran el
  ataque y en parte porque los genes acaban siendo otros (el de ataque, 1,49 en vez de 4,45; el de defensa, 41 en vez de 33). El 72 % vive en colonias de 5 o más; la mayor de los diez últimos años tiene 46, y la mayor de los 30 años, 61 (12 semillas).
- **25.6. Nacer unido, sin defensa pero con ataques, no cuesta nada si las sueltas nacen al lado y cuesta poco si nacen a 3 casillas o menos (−0,075; 12 semillas en cada caso). Si nacen a 8 o menos, al revés de lo previsto, el apego sube algo (+0,111; 6 semillas), y la causa principal son los bordes del tablero.**
  Con las mismas casillas y el doble de borde (128 × 16) sube +0,223; con la mitad (32 × 64) no se distingue de un gen que no hace nada (0,000; −0,045 a 0,045; 6 semillas en cada forma). El criterio se fijó antes de simularlo, pero después de ver el 0,111 y una prueba corta con el mismo resultado. Cómo ayudan los bordes es una
  hipótesis: los intentos de poner una hija suelta más allá de un polo se pierden, y a las unidas les pasa menos. Sin ataques, el apego queda algo más bajo que con ellos, también con las sueltas al lado (25.3), y no se sabe por qué.

## Experimento 26: ¿evoluciona el trueque?

Ficha: [26-trueque/EXPERIMENTO.md](26-trueque/EXPERIMENTO.md). **Sin revisar por Juan Luis.**
Para criar hacen falta dos minerales, y cada uno abunda en una mitad del tablero. Un gen dice con qué probabilidad se ofrece un cambio a un vecino y se acepta el que ofrecen. El que ofrece no puede criar en ese ciclo. Todo vale para 64 × 32 casillas, luz uniforme, 12 años,
un solo gen que decide a la vez ofrecer y aceptar, y tratos de uno por uno. El contraste va de 0 (los dos minerales por igual en todas partes) a 1 (solo uno en cada mitad). **La ventaja de cambiar y el acto de cambiar están en las reglas:** el resultado dice que esa ventaja basta para que la disposición suba desde cero, no que el comercio aparezca de la nada. También sale de las reglas que sin contraste no haya trueque y que con el tablero lleno los tratos se queden en la frontera.
No quedó contestado si en el mismo sitio y momento deja más descendientes el más dispuesto, ni si con huecos se corre más para buscar minerales (el gen testigo de la velocidad no servía de vara).

- **26.1. Con el tablero lleno y mucho contraste (0,8), la disposición al trueque sube desde cero junto a la frontera, aunque ofrecer cueste el turno de criar.** 0,633 [0,613; 0,653], frente a 0,475 de un gen que no hace nada y 0,330 si los tratos cuestan y no mueven nada (12 semillas en
  cada caso). En el interior no compensa, y queda por debajo de su testigo.
- **26.2. El trueque empieza a compensar con un contraste entre 0,7 y 0,8.** Con 0,8 la disposición supera a su testigo y con 0,7 o menos queda por debajo (12 semillas en cada uno de los seis contrastes). Entre los dos no se ha simulado nada; si se unen con una recta, el cruce cae en 0,75.
  Que haya un umbral sale de las reglas; dónde está, no lo habíamos calculado bien.
- **26.3. Con contraste 0,8 el trueque aparece y se mantiene; con 0,6, ni una cosa ni la otra.** Empezando con todos dispuestos se acaba igual que empezando en cero: con 0,8, 0,655 y 0,633; con 0,6, 0,308 y 0,307 (12 semillas en cada caso). Cerca del umbral, que es donde más podría depender de cómo
  se empieza, no se ha probado. Con 0,8, el que aparece supera a su testigo en 0,159 [0,111; 0,206] y el que se mantiene, en 0,127 [0,084; 0,169]. Se pedían 0,15: el primero pasa por muy poco y el segundo no llega, pero la diferencia entre los dos cabe en el azar (−0,032 [−0,095; 0,032], mirado después).
- **26.4. Con huecos sube en todo el tablero, incluso con la mitad de contraste:** 0,792 con 0,8 y 0,717 con 0,4 (12 semillas en cada caso). Ahí ofrecer casi no cuesta (un 0,3 %), así que dice poco más que «algo útil y casi gratis se extiende».
- **26.5. Con el tablero lleno no hay cadenas que lleven los minerales tierra adentro. Con huecos se llevan a pie, y parte se cambia después al otro lado.** Con contraste 0,8 cruza la frontera a pie 46 veces más mineral que en tratos entre las dos zonas (con 0,4, 10 veces), y si los tratos no mueven
  nada se corre algo más, no menos. Pero el 89 % de los tratos se hace dentro de una misma zona, donde uno de los dos da el mineral que allí escasea, y el trueque aporta como mucho el 42 % del mineral escaso de las crías (con 0,4, el 82 % y el 19 %). No se ha medido si alguien se especializa en llevarlo (12 semillas en cada caso).
- **26.6. Con el tablero lleno y contraste 0,8, el trueque beneficia a la columna que toca la frontera y perjudica a la siguiente.** En las dos juntas se cría un 8,0 % más que dentro, pero un 2,7 % ya sale cuando los tratos no mueven nada: el trueque añade 5,3 puntos [4,7; 5,8]. Por separado (mirado después), añade 18,3 puntos [17,3; 19,2] en la primera
  columna y quita 7,8 [7,1; 8,5] en la segunda. Con el tablero lleno, el conjunto no cría más (mirado después). Con huecos caben un 4 % más de organismos (12 semillas en cada caso).

## Experimento 27: competencia por la luz

Ficha: [27-competencia-por-la-luz/EXPERIMENTO.md](27-competencia-por-la-luz/EXPERIMENTO.md). **Sin revisar por Juan Luis.**
La luz llega a zonas de 4 × 4 casillas y cada uno toma, por orden, una parte de la que queda. Lo capturado por encima de 4 unidades se pierde: es sombra para los de detrás. Todo vale para 64 × 32 casillas, luz uniforme, de 2,5 a 16 años y los demás genes quietos.
El orden lo decide un sorteo al nacer en 27.1 y 27.2, y la altura en los demás.

- **27.1. La selección lleva a capturar mucha más luz de la que conviene a todos.** Captura 0,689, cuando, de las ocho capturas fijas probadas, la que más luz aprovecha es 0,15; se aprovecha el 32 % de la luz en vez del 90 %. No es el azar: un gen que no hace nada se queda en 0,51 (12 semillas; 6 en cada captura fija).
- **27.2. Se contienen cuando las crías nacen al lado y la sombra cae sobre parientes.** Con las crías al lado capturan 0,104 menos si lo capturado de más se pierde que si vuelve a la zona; con las crías lejos, 0,066 más (12 semillas en cada una de las cuatro series). Se contienen, pero siguen capturando
  más de cuatro veces lo que convendría. Criar lejos cambia a la vez el parentesco y dónde se compite por el sitio, y este diseño no los separa; una parte de la diferencia puede venir del interés propio. Con las crías al lado, medido en luz por ciclo en el mundo final, el interés propio empuja
  al revés de lo que se ve (mirado después). *Hipótesis:* donde se acapara vive menos gente, y si los de la zona son familia, eso lo paga el propio gen.
- **27.3. La carrera por la altura se come el 99 % de lo que les sobra,** y, con el exceso perdido, la población cae a 109 organismos, frente a 1 260 si la altura es gratis. Se aprovecha el 11 % de la luz en vez del 43 % (12 semillas en cada caso). Si el exceso vuelve a la zona, la misma carrera se lleva el 98 % y deja 851
  organismos (exploratorio, 12 semillas): la caída a 109 necesita las dos cosas. Ir delante por ser más alto está puesto en las reglas y la ventaja es total: que hubiera carrera era casi seguro.
- **27.4. Si la altura decide sola el orden, subir su coste no para la carrera; la para que ser más alto no asegure ir delante.** Lo primero sale de las propias reglas: solo cuenta quién es más alto, y basta con que todos midan menos. Las series con coste 0,1, 0,5 y 5 encajan (gastan el 99,6, el 99,1 y el 92 %, y viven
  80, 109 y 175 organismos), pero no son una prueba aparte. Con suerte en el orden, el gasto baja de la mitad cuando la suerte puede sacarle al primero entre 0,38 y 0,56 unidades de altura (W entre 64 y 128), y deja de haber carrera entre 0,56 y 0,94 (W entre 128 y 256). Si no hay nadie más en la zona, no la hay (12 semillas en cada caso).
- **27.5. En plena carrera, el más alto cría menos al año que el último:** 10 crías frente a 26 en zonas de tres o más, y 7 frente a 21 en las de dos. En las de tres o más muere mucho menos que el último (8 muertes por organismo y año frente a 120), pero no menos que el segundo (6,5). En las de dos, que son tres de cada cuatro zonas
  compartidas, las muertes no se distinguen (6,0 y 6,4; diferencia −0,37 [−0,89; 0,14]). 12 semillas; las muertes en zonas de dos y la comparación con el segundo, miradas después.
- **27.6 (exploratorio). Si todos capturan poco y siempre lo mismo (0,125), la carrera acaba con la población:** quedan tres organismos o menos en 12 mundos de 12, y 6 se extinguen. Por qué ahí es peor que cuando la captura evoluciona no está medido.

## Experimento 28: carroña

Ficha: [28-carrona/EXPERIMENTO.md](28-carrona/EXPERIMENTO.md). **Sin revisar por Juan Luis.**
Quien muere deja energía en su casilla, que se va perdiendo, y comerla es una cifra más del reparto de 100 unidades. Un exponente, s, dice cuánto compensa especializarse: que compense está puesto en las reglas, y también que cada muerto deje un cuerpo de 30 unidades.
El grupo se delimita por el gen (un hueco en el reparto de la cifra carroñera) y después se mide de qué vive; no es un tipo fijado de antemano. Todo vale para 64 × 32 casillas, luz uniforme (menos 28.7) y 10 años. No se puede dar por nuevo: falta leer un trabajo parecido (Yoshida, 2026).

- **28.1. Si especializarse compensa poco o nada y hay bastante carroña, la mayoría come un poco.** Con s = 1 hay un solo grupo en los 12 mundos y el 89 % de los organismos saca de ella entre el 5 y el 50 % de su energía; con s = 2, también un solo grupo, y el 67 % (un 31 % apenas la prueba). Con la regla más simple
  también se aprovecha, pero poco (exceso de 1,28), y no llega a la mitad (43,5 %).
- **28.2. Si compensa mucho y la carroña dura, sale un grupo aparte que vive de ella, pero que sigue cazando.** Con s = 3, en 12 mundos de 12. Es el 8,8 % de la población, saca de muertos que no mató él el 66 % de su energía y hace el 38 % de las capturas. Uno a uno, el 96 % de los del grupo (con un día o más)
  saca de la carroña más de la mitad de su energía, y uno de cada cinco, el 90 % o más (mirado después). Depende
  en parte de lo que cazan los suyos: solo el 42 % de su energía sale de muertos que no mató nadie de su grupo. Que saliera con s = 3 era lo esperable. Con s = 2,5 no es concluyente (7 de 12).
- **28.3. Depende de cuánta carroña hay, y con la mitad de duración ya no se mantiene.** Con el 0,2 % por ciclo en vez del 0,1 %, con la mitad de carroña o sin el cuerpo de 30, 0 mundos de 12. Con el 0,2 % la predicción era que sí.
- **28.4. Aparece también si la carroña llega tarde, y se va enseguida si se quita.** Si llega el tercer año a una población que evolucionó sin ella, el grupo sale en 12 mundos de 12 con s = 3. Con s = 2 no sale (0 de 6), pero eso no se debe a llegar tarde: tampoco sale
  con carroña desde el principio. Si se quita, desaparece antes de 20 días (12 de 12); que se vaya sale de las propias reglas, porque se queda sin comida.
- **28.5. Que cambie la vida de los demás queda sin decidir.** Sin carroña se los comen un 8,7 % menos [6,0; 11,4], con el 10 % fijado dentro del intervalo, y su defensa sube 0,28 (años 8 a 10, intervalo del 97,5 %). Entre ellos se comen un 27 % más (sin criterio previo).
- **28.6. Que haga falta quien ataque también queda sin decidir.** Sin ataques y con la misma carroña salen dos grupos en 7 mundos de 12, y la cuenta depende del umbral: serían 0 de 12 pidiendo el hueco más hondo (0,3) y 12 de 12 pidiéndolo menos hondo (0,7). En esos 7, el de cifra alta saca de ella solo el 30 % de su energía. Con más carroña, un solo grupo que vive de las dos cosas (12 de 12).
- **28.7 (exploratorio). Con noche y estaciones el grupo pesa el triple en la población:** es el 28 % y hace el 59 % de las capturas. En número es solo 1,8 veces mayor (315 organismos frente a 179), porque con estaciones hay menos (6 mundos, sin criterio).

## Experimento 29: recursos que se agotan

Ficha: [29-recursos-que-se-agotan/EXPERIMENTO.md](29-recursos-que-se-agotan/EXPERIMENTO.md). **Sin revisar por Juan Luis.**
En todas las casillas hay tres recursos, que se gastan al comer y se reponen despacio. Cada organismo hereda un reparto de aptitudes entre los tres y come en una casilla al azar de su alrededor. Todos empiezan de generalistas iguales. **Los tres recursos y el coste de ser generalista están puestos en las reglas**, así que
no pueden salir más de tres oficios que vivan de un solo recurso. Son 8 semillas por serie, en 64 × 32 casillas (unos 1000 organismos), sin luz, sin ataques y sin movimiento. Østman, Lin y Adami (2014) ya habían visto algo así en organismos digitales sin espacio.

- **29.1. La población se parte sola en tres oficios, y conviven en equilibrio.** Hay tres desde el año 1 hasta el 24 (unas 1270 generaciones); en la segunda mitad, cada uno tiene entre el 31 y el 35 % de la población. De media, cada organismo saca de un solo recurso el 96 % de lo que come (calculado con sus aptitudes, no medido). Pasa en 8 semillas de 8. Si un grupo se deja en el 8 %, en un cuarto de año está en el 33 %. De media en el segundo año ha recuperado 0,97 [0,95; 0,98] de lo perdido, contando en cada mundo el que menos vuelve.
- **29.2. El equilibrio viene de que cada recurso se agote por su lado.** Si lo comido se descuenta de los tres por igual, la comida escasea lo mismo y también salen especialistas, pero el que se enrarece no vuelve: −0,26 [−0,35; −0,16], frente a 0,97 [0,96; 0,99] (8 y 8 semillas, en el año 2). Esas cifras son del grupo que peor vuelve de cada mundo; la media de todos, mirada después, es −0,08 [−0,20; 0,04]: compatible con que ser raro ni ayude ni perjudique. **Que no vuelva sale casi de la propia regla:** descontando por igual, de los tres recursos hay siempre lo mismo. Lo que no estaba asegurado es que, agotándose cada uno por su lado, el premio bastara. Sin él, los oficios se van perdiendo despacio: a los 24 años queda uno solo en 3 semillas de 8. Esperaba al menos 4.
- **29.3. Con ese coste (s = 1,5) también hacen falta que la comida escasee, que ser generalista cueste y comer lejos.** Con diez veces más comida, sin coste o comiendo a 1 casilla en vez de a 3, queda un solo grupo (0 semillas de 8 en cada caso). Con el doble de comida siguen los tres (8 de 8). Los dos primeros casos salen casi de las propias reglas; el de comer lejos, no, y no depende del corte entre grupos.
- **29.4. Cuanto más cerca se come, más tiene que costar ser generalista.** Un generalista come (1/3)^(s − 1) de lo que comería un especialista. A 3 casillas los oficios estables empiezan entre s = 1,1 y 1,25, y a 2, entre 1,2 y 1,5. Los intervalos se solapan; lo que da el orden es s = 1,2 (dos grupos en 6 semillas de 8 a 3 casillas y en 0 de 8 a 2) y s = 1,5 (8 de 8 a 3 y a 2 casillas, 0 de 8 a 1). **A 1 casilla, con la medida fijada, no hay oficios estables ni con 2,25, pero eso depende del corte.** Con un hueco entre grupos de 0,075 en vez de 0,1, al acabar hay dos grupos o más en las 8 semillas con s = 2 y en las 8 con 2,25 (tres en 12 de las 16), y donde hay tres cada uno vive de dos recursos. Esto se miró después de ver los datos, y no se ha probado si esos grupos vuelven. *Hipótesis sin comprobar, para s = 1,5:* un especialista vive rodeado de sus crías, que agotan lo mismo que él.
- **29.5 (descripción posterior a los datos). Con los tres oficios ya formados, en la serie principal no se ha visto a ningún linaje cambiar de oficio; en otras dos, sí.** En la principal, 0 de 95 395 descendientes mirados al cabo de un año. Con s = 1,25, el 0,26 % al año, y comiendo a 2 casillas, el 0,40 % (en las 8 semillas de cada una), sin que dejen de ser tres. Con s = 1,5 a 3 casillas también se cambia si hay oficios vacíos: empezando todos en el mismo, acaban en los tres en 8 semillas de 8.

## Experimento 30: sucesión ecológica en tierra nueva

Ficha: [30-sucesion-ecologica/EXPERIMENTO.md](30-sucesion-ecologica/EXPERIMENTO.md). **Sin revisar por Juan Luis.**
Cada organismo hereda cuánto suelo pide a su casilla. Con suelo aprovecha más la luz, pedir cuesta, y los muertos dejan en la casilla casi todo lo que cogieron. La tierra nueva es roca pelada junto a una franja con suelo. «Piden mucho» son los que piden 0,4 o más,
que en la roca pierden energía: eso está puesto en las reglas. Todo vale para 96 × 40 casillas, luz uniforme, un solo gen que evoluciona y un solo ritmo de la roca.
El informe se rehízo después de la tanda por un fallo del programa, sin cambiar criterios ni volver a simular; la ficha dice qué veredictos cambiaron.

- **30.1. En la tierra nueva entran primero los que piden poco y después los que piden mucho, aunque con el criterio fijado la serie principal queda en «no concluyente».** Lo pedido pasa de 0,13 a 1,09, con unas 22 vidas de retraso, en 12 semillas de 12, pero un gen testigo que no hace nada también cambió en 9 de 12, y se admitían 3.
  Tras una lava que borra parte de un tablero ya asentado, de 0,15 a 0,80, también en 12 de 12, y el criterio da que sí (testigo, 1 de 12). Las dos series no duran lo mismo: con la principal cortada a los 80 000 ciclos de la lava, el criterio también habría dado que sí (testigo, 3 de 12; mirado después), así que la lava no es una
  prueba más fuerte. *Hipótesis:* el testigo es un mal control porque viaja con los linajes que se relevan. No está separado del azar: a igual duración cambia en tantas semillas como en la serie sin restos, donde no hay relevo.
- **30.2. Cuánto se pide al final lo decide cuánto dejan los muertos.** Sigue a la cuenta r/(1 − f), sin pasar del tope que pone la luz (1,65) y con un margen del 20 %, en los seis valores probados; con el 95 % aún subía al acabar. Los que piden mucho son mayoría a partir de un punto entre el 70 y el 80 % de lo cogido. Si los muertos no dejan nada, no entra ninguno (12 semillas en cada valor).
- **30.3. Que los primeros ayuden depende de cuánto pidan los segundos.** Hasta 25-30 columnas, los que piden 0,9, 1,1 y 1,3 llegan 1,22, 1,45 y 1,96 veces antes con los primeros delante. Con 0,7 no es concluyente y con 0,5 da igual (llegan un 16 % más tarde, dentro del margen fijado). Los segundos también entran sin ellos, si tienen al lado una población con suelo (12 semillas en cada caso).
- **30.4. Lo que ayuda es el suelo que dejan. Sin él, los primeros estorban.** Si ocupan el sitio y no dejan suelo, los que piden 0,7 o 1,1 no llegan a esa distancia en 90 000 ciclos en ninguna semilla; con el suelo llegan en unos 45 000, y solos, en 45 000 y 64 000 (12 semillas en cada caso). Solo se ha probado con esos dos valores, y quitando el suelo de los primeros en las dos tierras. Que estorban sale de comparar con los que van solos, que estaba en la predicción pero no tenía criterio.
- **30.5. Con poco suelo hecho, ser muchos decide.** Donde los primeros llevan 5000 ciclos, 12 colonos que piden 1,1 se instalan en 1 semilla de 12, y 1440, en 12 de 12. Con 7500 ciclos o más bastan 12. Con los que piden 0,7 bastan 12 ya a los 5000 (10 de 12). En roca pelada no se queda nadie, sean los que sean, pero eso es una cuenta de las reglas.
- **30.6. Una vez dentro, siguen solos; recién llegados, no.** Si se borra la tierra vieja cuando ya tienen unas 750 casillas, avanzan igual de deprisa que si siguiera. Si se borra en el ciclo 5000, pierden terreno en 11 de 12 (probado solo con los que piden 1,1).
- **30.7. Las etapas no son grupos separados.** Lo pedido sube poco a poco, sin dos grupos a la vez (0 semillas de 12). De los que piden mucho cuando llega el relevo, el 54 % [51; 56] desciende de los primeros que ocuparon esa misma franja: la mitad del relevo es cambio en el sitio y la otra mitad, gente de fuera.

## Experimento 31: tamaño, superficie y volumen

Ficha: [31-tamano-superficie-volumen/EXPERIMENTO.md](31-tamano-superficie-volumen/EXPERIMENTO.md). **Sin revisar por Juan Luis.**
Cada organismo hereda su tamaño, *s*. La luz que capta va como *s*², lo que gasta en vivir y lo que da a la cría, como *s*³, y cada cría tiene además un coste fijo. Esos exponentes están puestos en las reglas. Todo vale para 64 × 32 casillas, luz uniforme, sin
movimiento, con cuerpos que no crecen y 6 años.
**31.1, 31.2 y los aciertos de 31.3 se deducen de las reglas**, y la cuenta estaba hecha antes de simular: la simulación los comprueba, no los descubre. En 31.4, que el tamaño suba lo pone la regla «gana el mayor». Lo que la cuenta no esperaba: el fallo de 31.3, que también sale de las reglas (el almacén, que se dejó fuera), 31.5 y cuánto sube el tamaño si todo crece como el cubo (decía 15,4; el último día son 47 y 68).
Los dos arranques de cada serie usan los mismos números de semilla.

- **31.1. La población se queda en un tamaño intermedio, el mismo empiece pequeña o grande.** 0,990 [0,989; 0,991] desde 0,3 y 0,989 [0,988; 0,990] desde 1,8 (12 semillas cada uno). Si todo crece como el cubo, no hay óptimo: de media en los años 3 a 6 es 34 y 46, y sigue subiendo (47 y 68 el último día; 12 y 12). Desde un tamaño de 5 la ventaja de ser mayor es muy pequeña. No se ha medido qué lo hace subir después; la mutación sola no, porque sube y baja por igual.
- **31.2. Gana el que antes junta la energía de una cría, no el que más energía deja sobrante.** Las dos cuentas se hicieron antes de simular. En las dos series en que se separan dicen 1 y 1,43 la primera, y 1,33 y 5,33 la segunda; sale 0,99 (24 simulaciones) y 1,45 (16).
- **31.3. La cuenta a mano vale en parte: acierta en seis series de siete, a menos de un 6 %.** En la séptima falla: predice 2,56 y sale 2,14 desde pequeños; los que empiezan grandes se quedan donde estaban, en 3,59, porque no nace nadie (8 y 8). La cuenta no tenía en cuenta el almacén, y ahí por encima de 2,70 no cabe la energía de una cría (causa mirada
  después; con un almacén mayor sale 2,39 desde los dos lados, 8 y 8).
- **31.4 (exploratorio). Si se cazan y gana el mayor, el tamaño sube:** 1,115 con 0,004 ataques por organismo y ciclo y 1,326 con 0,016, frente a 0,989 sin ataques. Si gana siempre quien ataca, no sube: 0,975 (16 simulaciones en cada caso). La ecuación hecha antes daba 1,12, 1,33 y 0,95.
- **31.5 (descripción posterior a los datos). Con muchos ataques, la carrera hunde a la población.** Por el criterio previo, esta serie queda «no concluyente»: un mundo se extingue y quedan 7 vivos de 8 en un arranque. Lo que se ve: con 0,064, los 8 mundos que empiezan en 0,3 crecen hasta 2, el límite en que la luz
  solo da para mantenerse, y pasan de entre 421 y 530 organismos a 10 o menos; los otros 8 empezaban ya en 1,8, casi en el límite, y acaban igual. Con los mismos ataques, si el tamaño no cuenta en la pelea, viven unos 320 (16 simulaciones de control, también posteriores). Tiene relación con la carrera de tamaño del 6.10.

## Experimento 32: rutas metabólicas con nutrientes y tóxicos

Ficha: [32-nutrientes-y-toxicos/EXPERIMENTO.md](32-nutrientes-y-toxicos/EXPERIMENTO.md). **Sin revisar por Juan Luis.**
Como en el 17, la química se sortea y el genoma es qué rutas se tienen, pero el suelo da sustancias distintas en cada una de cuatro zonas, puestas a mano: A al oeste, B al este y, en la mitad sur, además C, que envenena si se acumula. Diez tablas de rutas, elegidas con una cuenta previa: cinco en las que
debían separarse metabolismos por zonas y cinco en las que no. 8 semillas por caso, 64 × 32 casillas y 5 años.

- **32.1. Si el suelo cambia de un sitio a otro, se separan metabolismos por zonas en la mitad de las químicas probadas.** Hay dos zonas en las que los de casa ganan a los de la otra en 7 semillas de 8 o más en 5 tablas de 10; en 4, solo en algunas semillas, y en una, nunca. Con las mismas sustancias repartidas por igual, en 0 de 80 simulaciones.
- **32.2 (descripción posterior a los datos). Donde hay vida, gana el metabolismo que mejor le va al sitio.** En 214 de 241 zonas ocupadas (89 %), el conjunto de rutas más corriente es el mejor de los calculados sin simular.
- **32.3. Una zona se queda vacía si es demasiado pobre para criar en ella, no porque nadie sepa llegar.** Las seis zonas en que menos energía sobra (0,31 o menos por ciclo) siguen vacías a los 25 años (0 de 48); con la cuarta parte de mortalidad se pueblan (41 de 48), y entonces las cinco tablas en que más debían separarse los metabolismos lo hacen en las 8 semillas. Prueba posterior a la tanda, con semillas nuevas y el criterio escrito antes; faltan los controles con esa mortalidad.
- **32.4. El veneno acaba siendo comida.** El 95 % o más de los que viven donde lo hay sacan energía de él, y en las cuatro tablas en que se predijo vive más gente en la mitad envenenada (32 de 32). En parte sale de las reglas: quien no lo gasta, muere.
- **32.5. La cuenta previa no predijo en qué tablas se separarían:** 2 de las 5 que decía y 3 de las 5 que no. Una parte del fallo es que las tablas se eligieron con una condición distinta de la que después se medía (visto después).
