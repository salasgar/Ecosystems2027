# Hallazgos

Lo que se ha encontrado hasta ahora, en orden. Cada hallazgo lleva la cifra que lo sostiene y
la ficha donde están los datos y la orden para repetirlo. Todo es con los parámetros por
defecto (tablero de 128 × 64, luz todo o nada) salvo que se diga otra cosa. Las cifras son
medias de varias semillas.

## Experimento 1: el coste de moverse

Ficha: [01-coste-de-moverse/EXPERIMENTO.md](01-coste-de-moverse/EXPERIMENTO.md)

1. **Un organismo acaba a menos de una casilla de donde nació.** Desplazamiento neto en vida:
   media 0,78 casillas, mediana 0,47. El 61 % muere en la casilla en que nació.
2. **Andan mucho para no ir a ningún sitio.** Suman 520 casillas de saltos de media para
   alejarse 0,78.
3. **El tablero está lleno donde hay vida.** Solo el 1 % de los saltos a otra casilla la
   encuentran libre. Se alejan ocho veces menos de lo que podrían en un tablero vacío.
4. **Hay selección en contra de moverse.** La velocidad queda en 0,058; el gen testigo, que
   muta igual y no hace nada, en 0,28.
5. **Moverse a ciegas perjudica incluso gratis.** Con el salto casi gratis la velocidad sigue
   por debajo del testigo: 0,146 frente a 0,252.
6. **El coste lo empeora.** Explica la bajada de 0,146 a 0,058. Moverse se lleva el 11 % de
   la energía que ingresan.
7. **La mayoría muere joven y de hambre.** Vida media de 92 días, mediana de 7; el 75 % muere
   de inanición.

## Experimento 2: dos especies

Ficha: [02-dos-especies/EXPERIMENTO.md](02-dos-especies/EXPERIMENTO.md)

8. **Los errantes se extinguen.** En 60 años pasan del 50 % al 10 %, bajando en las seis
   semillas. En un tablero de 64 × 32 desaparecen en las seis, entre el año 67 y el 149.
9. **Es un relevo lento y constante.** Extrapolando, en el tablero por defecto el último
   errante desaparecería entre el año 190 y el 390 (proyección, no simulado).
10. **La ventaja viene de moverse.** En el control en que nadie se mueve no gana ninguna:
    a los 60 años los errantes son entre el 28 % y el 64 %, media del 51 %.
11. **Medio tablero se vacía y se repuebla cada año.** Por encima de 45° de latitud, la
    ocupación pasa de menos del 3 % en invierno al 100 % en verano.
12. **Los que tienen rumbo ganan colonizando esa tierra.** Son el 99,5 % y el 98,3 % de los
    casquetes polares en verano; los errantes resisten sobre todo cerca del ecuador.
13. **La ventaja está en unos pocos que llegan lejos, no en el organismo típico.** La mediana
    del desplazamiento no llega a una casilla en ninguna especie, pero se aleja más de 10
    casillas el 3,0 % de los que tienen rumbo y el 0,09 % de los errantes.
14. **Colonizar tiene un precio.** Los que tienen rumbo viven menos (88 días frente a 115) y
    mueren más de inanición (76 % frente a 69 %).
15. **Ninguna especie evoluciona hacia moverse más.** Las dos acaban con velocidad media de
    0,05 y un 20 % de inmóviles, como en el experimento 1.

## Experimento 3: herencia del rumbo

Ficha: [03-herencia-del-rumbo/EXPERIMENTO.md](03-herencia-del-rumbo/EXPERIMENTO.md)

16. **A la larga ganan los herederos.** En un tablero de 64 × 32 quedan solos en las seis
    semillas: los errantes desaparecen entre el año 30 y el 117, y los que tienen rumbo,
    entre el 255 y el 370.
17. **La ventaja de heredar el rumbo es pequeña.** En el tablero por defecto, a los 60 años
    hay empate entre los que tienen rumbo (50 %) y los herederos (44 %).
18. **La fidelidad evoluciona hacia valores altos.** Con solo herederos pasa de 0,50 a 0,64
    en 200 años, subiendo en las seis semillas; en el tablero pequeño acaba entre 0,64 y
    0,81.
19. **No se sabe dónde se detiene.** A los 200 años sigue subiendo una décima por siglo.
20. **Al principio baja.** En los primeros 10 años la fidelidad cae a 0,44 en las seis
    semillas, y luego se recupera.
21. **En 60 años el efecto no se ve.** La fidelidad parece un gen sin efecto (media 0,49,
    reparto plano). Hacen falta siglos.
22. **Sin estaciones, la fidelidad baja.** En el tablero de 64 × 32, con solo herederos, la
    fidelidad sube en todas las franjas de latitud, también en el ecuador (0,69 de media en el
    año 199). Sin estaciones (inclinación 0) baja a 0,40 en todas. La hace subir el ciclo de
    vaciarse y repoblarse, no la latitud.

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
Tablero de 64 × 32 salvo que se diga otra cosa, sin estaciones, 6 semillas y 40 años. Van
numerados aparte (6.1, 6.2…) porque la rama aún no está fusionada con las de los experimentos 4
y 5.

- **6.1. Ni ciclos ni autodestrucción: paz armada.** En 52 ejecuciones no hay ninguna extinción
  ni ningún ciclo. El tablero se llena y casi nadie puede comerse a su vecino: menos del
  0,006 % de las parejas con luz 4.
- **6.2. Con más luz, menos fotosíntesis y más defensa.** De luz 3 a luz 20 la fotosíntesis
  media baja de 77 a 32 y la defensa sube de 19 a 55. El ataque queda entre 4 y 12.
- **6.3. Con poca luz no arranca.** Con la luz de los experimentos 1-3 (2,4) ninguna población
  se mantiene sola en 40 años.
- **6.4. La paz tarda décadas y depende del tamaño.** En el tablero de 128 × 64, dos de cuatro
  semillas siguen a los 40 años con oleadas de depredación sin periodo fijo, y en otra hubo un
  rebrote tras 14 años sin ninguna muerte por depredación.
- **6.5. Con más recambio la depredación no se apaga.** Con diez veces más muerte al azar se
  mantiene entre 8 y 22 muertes por depredación por organismo y año, sin ciclos.
- **6.6. Si las capacidades son proporcionales a la reserva, hay una carrera de tamaño sin
  techo.** La reserva media se multiplica por unos 10⁸ en cinco años; sin ataques no crece.
- **6.7. El umbral de parentesco no llega a un grado concreto.** Con luz 4 la media es 11,5 y el
  64 % lo tiene entre 8 y 20. Los que no atacan a nadie son el 6 % (sin selección serían el
  39 %) y los que atacan a sus hermanos o a parientes más cercanos, el 5,2 % (frente al 7,6 %).
- **6.8. Con parentesco, parte de la paz es porque no se quiere.** Entre el 42 % y el 60 % de
  los encuentros acaban sin ataque, y las parejas comestibles pasan de menos del 0,006 % a
  entre el 0,2 % y el 4,9 %.

## Sobre el propio simulador

23. **Con `costeMovimiento = 0` nadie salta**, tenga la velocidad que tenga. La
    especificación decía otra cosa y se ha corregido el texto, no el código. Para probar un
    salto gratis hay que poner un coste ínfimo, como `1e-9`.
24. **Los experimentos son replicables al número.** Repetir el experimento 2 dio los mismos
    recuentos año a año en las seis semillas, y la herramienta del repositorio reprodujo las
    cifras del experimento 1 obtenidas antes con una copia instrumentada del motor.

## Preguntas abiertas

- **¿Por qué heredar el rumbo ayuda?** Lo más natural es que el rumbo de quien ha criado en
  tierra recién liberada apunte hacia donde sigue habiendo tierra libre, pero no está medido, y
  los rumbos de los supervivientes no muestran ninguna preferencia. Sí se sabe que sin
  estaciones, y por tanto sin tierra que se vacíe, la fidelidad baja (hallazgo 22). Los rumbos
  se miden juntando los dos hemisferios y siempre en marzo; falta mirarlos respecto al polo más
  cercano, por hemisferio y por estación.
- **¿Hasta dónde sube la fidelidad?** ¿Hasta 1 o hasta un valor intermedio? Hacen falta más
  de 200 años de simulación.
- **¿Por qué baja la fidelidad al principio?**
- **¿Por qué perjudica el salto a ciegas aunque sea gratis?** Lo más probable es que aleje a
  las crías del sitio donde su progenitor ha demostrado que se puede vivir; no está medido.
- **¿Cuántas crías deja el que llega primero a tierra vacía?** Sería la prueba directa del
  hallazgo 12, que por ahora se apoya en el reparto por latitud.
- **¿Qué pasa con la luz según la altura del sol**, con otros costes o con otro tamaño de
  día? Todo lo anterior es con los parámetros por defecto.
- **¿Por qué queda ataque en la paz armada del experimento 6?** ¿Selección o deriva lenta desde
  la siembra? Falta un gen testigo o empezar con todos como plantas puras.
- **¿Es definitiva la paz armada?** A los 40 años la evolución sigue; no se ha mirado a 200 ni
  a 1 000 años.
- **¿Qué freno necesita la variante de capacidades proporcionales** para no acabar en una
  carrera de tamaño?
