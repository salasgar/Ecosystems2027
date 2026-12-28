# Filosofía de Ecosystems2027

Es el criterio para decidir qué experimentos merece la pena hacer y cómo plantearlos.

El método y las características 1 a 7, la 11 y la 12 los escribió Juan Luis el 2026-12-25 (las
preguntas de la 12 son de Claude). Lo demás se añadió ese mismo día a petición suya y lo redactó
Claude: las características 8 y 9, a partir de notas antiguas de Juan Luis que se citan en cada una;
la 10, a partir de las preguntas de sus experimentos 1 a 3; y los apartados «Cómo se aplica el
método», «Cómo sabremos que lo hemos conseguido», «En qué orden» y «Otras características posibles»,
que son una propuesta y Juan Luis puede cambiar.

## El método

1. **Observamos** una característica de los ecosistemas. Por ejemplo, el ciclo depredador-presa,
   que origina fluctuaciones en la población que se asemejan a la forma de las funciones seno y
   coseno.
2. **Diseñamos** un ecosistema virtual lo más sencillo posible que reproduzca de forma «natural»
   la característica que hemos observado.
3. **Estudiamos** cómo responde el ecosistema a cambios en las reglas de juego o en el ajuste de
   parámetros arbitrarios.
4. **Sacamos conclusiones** y, si hemos encontrado hallazgos interesantes, elaboramos un artículo
   científico explicándolos.

## Cómo se aplica el método

*Redactado por Claude a partir de cómo se han hecho los experimentos 1 a 6.*

- **«Natural» quiere decir que la característica no está escrita en las reglas.** Las reglas dicen
  qué puede hacer un organismo y cuánto le cuesta, nunca qué le conviene. Que haya plantas,
  herbívoros y carnívoros porque el experimento 4 los define así no es biodiversidad en el sentido
  de la característica 1; lo sería que salieran solos de una población con las mismas reglas.
- **«Lo más sencillo posible» quiere decir una regla nueva cada vez.** Cada mecanismo entra como
  una opción que, apagada, no cambia nada. Así se sabe a qué regla se debe lo que aparece, y los
  experimentos anteriores siguen dando lo mismo.
- **Cada medida lleva su control.** Para saber si algo se selecciona, se compara con una cifra
  igual de cara que no sirve para nada: los genes testigo, o la característica sin efecto del
  experimento 6. Para saber si una regla es la causa, se repite sin ella con las mismas semillas.
  Las mismas semillas hacen que se pueda repetir, pero no emparejan las dos simulaciones: en
  cuanto la regla cambia algo, el azar va por otro lado. Se comparan como muestras independientes,
  no semilla a semilla.
- **Varias semillas y más de un valor de los parámetros.** Lo que sale en una sola semilla, o solo
  con unos parámetros muy concretos, es una anécdota. Hasta dónde aguanta el resultado al mover
  los parámetros es parte del resultado. En un modelo determinista no hay semillas: lo que se
  varía es el tablero de partida.
- **Lo que se va a medir se decide antes de mirar los resultados,** y se escribe en la ficha.
- **Un resultado negativo también es un hallazgo.** Si la característica no aparece, o si la
  hipótesis no se puede poner a prueba (como en el experimento 4), se anota igual y con la misma
  precisión. En la ficha se separa siempre lo medido de lo que es una hipótesis sin comprobar.

## Las características que queremos reproducir

### 1. La biodiversidad

Las leyes físicas son las mismas para todos los organismos. Sin embargo, por efecto de la
selección natural, las estrategias de supervivencia que adoptan los organismos son variadísimas.
No todas las especies evolucionan en la misma dirección. Por el contrario, la biodiversidad es
alucinante. Uno de mis objetivos en Ecosystems2027 es crear ecosistemas virtuales en los que las
reglas sean iguales para todos los organismos y, aun así, distintas poblaciones de organismos
evolucionen adoptando estrategias de supervivencia muy distintas. ¿Qué nivel de biodiversidad
somos capaces de conseguir?

Otro aspecto adicional: que haya un equilibrio entre adaptabilidad y consistencia con dichas
estrategias. Me explico: una especie que sea carnívora puede evolucionar y dar lugar a una especie
herbívora, pero lo más frecuente es que dé lugar a especies carnívoras. Hay cierta consistencia en
su estrategia de supervivencia, porque tiene desarrolladas ya ciertas características que le hacen
estar especializada en cierto tipo de estrategias. Sin embargo, con tiempo suficiente, esto puede
cambiar completamente.

### 2. La cooperación

Una especie puede adaptarse a vivir cerca de otra de la que obtiene un beneficio sin perjudicarle.
Un organismo puede encontrar motivos para beneficiar (o al menos no perjudicar) a otro organismo
por el hecho de ser genéticamente parecidos (por consanguinidad). ¿Hasta qué nivel de parentesco
tiene esto efecto?

Comercio: ¿y si permitimos que los organismos intercambien pacíficamente distintos tipos de
nutrientes mediante puros intercambios comerciales? ¿Lo harán? ¿Establecerán espontáneamente redes
de comercio entre unas zonas donde abunde un recurso y otras zonas donde abunde otro recurso
diferente?

### 3. El medio físico

El clima, la orografía, las barreras geográficas, la topología del biotopo… ¿Cómo influyen estas
cosas en la dinámica de un ecosistema? ¿Cómo influyen en la evolución?

### 4. El camino hacia la pluricelularidad

¿Podemos diseñar ecosistemas en los que algunas poblaciones evolucionen para ser capaces de
beneficiarse del hecho de vivir en colonias? ¿Aprenderán a cooperar entre ellos si les damos esa
posibilidad? ¿Llegarán a especializarse en tareas diferentes los organismos situados en lugares
diferentes de la colonia?

### 5. Emergencia del orden a partir del caos

El material genético de los primeros protoorganismos era caótico y azaroso, pero por selección
natural se fue volviendo coherente y funcional. Quiero simular eso. Un mundo en el que sembremos
muchos organismos con genomas azarosos, la mayoría de los cuales hagan que esos organismos sean
inviables, pero que, al tener más posibilidades de replicarse aquellos organismos con los genomas
más coherentes, de repente se encienda la vida y surjan organismos capaces de sobrevivir y
evolucionar por sí mismos dando lugar a formas de vida sorprendentes y difíciles de prever,
generando ecosistemas complejos y biodiversos.

Otra forma de simularlo: establecer una serie de rutas metabólicas al azar (el caos) y que los
organismos, al principio inviables, terminen por escoger aquellos subconjuntos de rutas
metabólicas que los hacen viables. (El mecanismo está descrito en
[Rutas metabólicas al azar](experimentos/IDEAS.md#rutas-metabólicas-al-azar).)

### 6. Complejidad de los ecosistemas

La desaparición de una especie o la aparición de una especie invasora puede tener efectos
complejos en un ecosistema. Quiero ser capaz de diseñar un ecosistema con interacciones entre las
especies suficientemente complejas y realistas, de manera que, por ejemplo, la desaparición de un
depredador haga desaparecer precisamente a la especie de la cual se alimenta ese depredador. O que
la introducción o desaparición de una especie altere el equilibrio de especies no directamente
relacionadas con ella.

### 7. Reproducción sexual

¿Qué circunstancias pueden hacer que los organismos evolucionen hacia priorizar la reproducción
sexual frente a la asexual? ¿Podemos crear un ecosistema estable y biodiverso en el que haya
especies con reproducción sexual? ¿Y con más de dos sexos? ¿Cómo seleccionarán los organismos sus
parejas reproductivas? ¿Qué papel puede jugar en un ecosistema virtual la atracción sexual?
¿Surgirán de forma natural por selección natural estrategias reproductivas masculinas diferentes de
las femeninas?

### 8. El ritmo de la evolución

*Redactada por Claude a partir de notas de Juan Luis: «Simular la explosión cámbrica» (2009),
«Genes en posición de cambio» (2011), «Justificación de la escasez de fósiles de formas
transicionales» (2006) y «N ECOSISTEMAS 28-01-2009» (2009).*

La evolución no avanza a velocidad constante. Hay linajes que pasan muchísimo tiempo sin cambiar
apenas y momentos, como la explosión cámbrica, en los que aparece una enorme variedad de formas en
poco tiempo. Y en el registro fósil escasean las formas de transición entre unas especies y otras.
¿Podemos reproducirlo?

- ¿Puede evolucionar la propia capacidad de evolucionar? Si la frecuencia de las mutaciones se
  hereda y mantenerla alta cuesta energía, ¿bajará mientras el clima sea estable? ¿Desencadenará
  una catástrofe otra explosión de diversidad?
- ¿Dónde se evoluciona más deprisa? Si medimos cuánto difiere cada recién nacido de sus
  antepasados y lo pintamos en el mapa, ¿qué zonas destacan?
- Una especie que evoluciona deprisa está mal adaptada. ¿Tiene por eso poca población, poca
  extensión y poca duración, mientras que las especies estables son numerosas y longevas? Eso
  explicaría que las formas de transición dejen tan pocos fósiles.

### 9. El ciclo vital: envejecimiento y fases

*Redactada por Claude a partir de notas de Juan Luis: «Muerte súbita» (2011), «Código genético
multifunción» (2026), «Larvas e imagos» (2004) y «Comprar y mantener cualidades. Estadios de
crecimiento» (2004).*

Los seres vivos envejecen y mueren aunque nadie se los coma, y la duración de la vida es muy
distinta de unas especies a otras. Muchos pasan además por fases que viven de formas diferentes:
la larva y el adulto comen cosas distintas, y hay adultos que no comen y solo se reproducen.

- Si reducir la probabilidad de morir cuesta energía, ¿qué longevidad se selecciona? ¿Es la misma
  para todas las estrategias de supervivencia?
- Si las mutaciones se acumulan también durante la vida, ¿aparece el envejecimiento? En una zona
  donde se mute más, ¿se vive menos y se evoluciona más deprisa?
- Si un organismo puede cambiar de forma de vida a lo largo de su vida, ¿surgirán ciclos con
  fases? Por ejemplo, una forma inmóvil que vive de la luz y que, cuando no tiene sitio para
  criar, pasa a una forma móvil que come.

### 10. Dispersión y migración

*Redactada por Claude a partir de las preguntas de los experimentos 1 a 3, que son de Juan Luis.*

Los seres vivos se desplazan, y desplazarse cuesta. Hay animales que migran cada año siguiendo las
estaciones, semillas que viajan lejos de la planta que las dio y organismos que no se mueven nunca
de donde nacieron.

- ¿Cuándo compensa pagar por moverse? ¿Cuánto se desplazan los organismos a lo largo de su vida?
- Si el invierno vacía cada año una parte del mundo, ¿quién la repuebla? ¿Aparecen poblaciones o
  linajes que van y vienen con las estaciones?
- ¿Qué manera de moverse prevalece: a ciegas, en línea recta, cambiando de rumbo cada cierto
  tiempo? ¿Conviene heredar el rumbo de los padres, y hasta qué punto?
- ¿Deja más descendencia el que llega primero a una tierra vacía?

### 11. Complejidad a partir de reglas simples

El Juego de la Vida, de Conway, es fascinante porque a partir de reglas muy simples surge una
complejidad enorme. También me gustaría explorar esta idea con Ecosystems2027.

El Juego de la Vida cumple dos ideas aparentemente contrapuestas:

- **Simplicidad → caos.** Una enorme complejidad emergente a partir de reglas muy simples. Es una
  complejidad literalmente caótica.
- **Caos → orden.** De ese caos emerge un orden: aparecen estructuras autorreplicantes, barcos,
  osciladores…

Reglas simples → comportamiento caótico → espontáneamente surgen estructuras funcionales. Es
decir: simplicidad → caos → orden.

Ecosystems2027 difiere del Juego de la Vida en que tiene reglas con un componente aleatorio,
mientras que las leyes de Conway son 100 % deterministas. No obstante, también podemos explorar
variantes deterministas del Juego de la Vida que tengan que ver con depredador-presa o con otros
aspectos de los ecosistemas.

### 12. Callejones evolutivos sin salida

*Idea de Juan Luis, del 2026-12-25. Las preguntas las redactó Claude.*

Los mamíferos marinos respiran aire. Sus ancestros perdieron las branquias y ahora es muy complicado
que la evolución los dote de branquias. Pueden adaptarse a la vida acuática, pero no podrán tener
exactamente las mismas capacidades que tienen los peces, al igual que los peces tampoco podrán tener
exactamente las mismas capacidades que los mamíferos marinos, ya que no tienen su misma historia
evolutiva.

- ¿Llegan a lo mismo dos poblaciones que viven en el mismo ambiente pero vienen de historias
  distintas? ¿Se siguen notando las diferencias mucho tiempo después?
- ¿Se puede recuperar una capacidad perdida, o se llega a otra solución que hace el mismo papel?
- ¿Qué abre la salida del callejón? En un cromosoma, por ejemplo, que el gen aparezca duplicado en
  otro lugar, o recombinarlo con el de otro organismo.

Es la otra cara de la consistencia de las estrategias de la característica 1: lo que un linaje ya
tiene decide a qué puede llegar.

## Cómo sabremos que lo hemos conseguido

*Propuesta de Claude.* Para cada característica, qué tendría que verse y qué se mediría. Las
cifras concretas (cuántos años, cuántas semillas, qué diferencia) se fijan en la ficha de cada
experimento.

| Nº | Característica | Qué tendría que verse | Qué se mide |
|---|---|---|---|
| 1 | Biodiversidad | Partiendo de una población con las mismas reglas para todos, conviven durante mucho tiempo varios grupos con estrategias claramente distintas, y no una sola estrategia con variaciones. Las crías casi siempre siguen en el grupo de sus padres, pero de tarde en tarde un linaje cambia de grupo. | Cuántos grupos separados hay en los genes y cuántos años conviven. Con qué frecuencia cambia de grupo un linaje. |
| 2 | Cooperación y comercio | Un organismo renuncia a un beneficio propio en favor de otro, y más cuanto más emparentados están. En el comercio: hay intercambios voluntarios que llevan cada recurso de donde abunda a donde falta. | El grado de parentesco a partir del cual se deja de ayudar, comparado con una cifra sin efecto. El recurso que pasa de una zona a otra, y si el intercambio desaparece cuando los recursos se reparten por igual. |
| 3 | Medio físico | Aquí no hay nada que conseguir, sino que comparar: el mismo ecosistema con el elemento (una barrera, las estaciones, el relieve) y sin él da resultados distintos. | Extinciones, oscilaciones de la población y distancia genética entre regiones, con las mismas semillas en los dos casos. |
| 4 | Pluricelularidad | Los organismos que viven pegados a otros dejan más descendencia que los que viven solos. Después, los de una misma colonia se diferencian según el sitio que ocupan. | Descendencia de los agrupados frente a los aislados. Diferencia de rasgos entre el borde y el interior de una colonia de parientes. |
| 5 | Orden a partir del caos | Sembrando genomas al azar, casi todos inviables, aparece una población que se mantiene sola cuando se deja de sembrar. Con rutas metabólicas al azar: los organismos se quedan con un subconjunto de rutas que los mantiene. | Qué fracción de los genomas al azar es viable (tiene que ser muy baja, o no hay nada que explicar), cuánto tarda en encenderse y si la población dura sin siembra. Con rutas metabólicas: qué rutas usa la población viable y si ejecuciones distintas llegan al mismo subconjunto. |
| 6 | Complejidad | Quitar o añadir una especie cambia la suerte de otra con la que no trata directamente. En particular, quitar al depredador lleva a la extinción de su presa. | Extinciones y abundancia de las demás especies, por parejas de ejecuciones con la misma semilla, con la especie y sin ella. |
| 7 | Reproducción sexual | Pudiendo elegir entre las dos formas, y pagando la sexual su coste, la sexual se mantiene en unos ambientes y en otros no. Después, dos sexos que invierten distinto en cada cría y eligen pareja con distinta exigencia. | La fracción de nacimientos sexuales a lo largo del tiempo y según el ambiente. La inversión por cría y la tolerancia al elegir pareja de cada sexo. |
| 8 | Ritmo de la evolución | Los genes no cambian a velocidad constante: hay temporadas largas casi quietas y cambios rápidos. La frecuencia de las mutaciones, si se hereda, baja en ambiente estable y sube tras una catástrofe. | El cambio genético por generación a lo largo de un linaje, comparado con el de un gen testigo. La población, la extensión y la duración de los linajes según lo deprisa que cambian. |
| 9 | Ciclo vital | La longevidad se queda en un valor intermedio, distinto según la estrategia y el ambiente. Con fases: organismos que cambian de forma de vida en un momento de su vida que se repite de una generación a otra. | La edad a la que se muere y el gen que la gobierna, frente a un testigo. A qué edad se cambia de fase y cuánto dura cada una. |
| 10 | Dispersión y migración | Organismos que pagan por moverse aunque puedan quedarse quietos, y poblaciones o linajes que se desplazan con las estaciones y vuelven. | La velocidad frente a su gen testigo. El desplazamiento de cada organismo en vida y el de los linajes. La ocupación por latitud y fecha. |
| 11 | Complejidad a partir de reglas simples | Con muy pocas reglas aparecen estructuras que nadie ha escrito y que duran, se desplazan o se copian, como los planeadores del Juego de la Vida. Lo que pasa a gran escala no se adivina leyendo las reglas. | Cuántas reglas y parámetros tiene el modelo, frente a cuántos tipos distintos de estructura o de comportamiento aparecen. Si las estructuras duran más que los organismos que las forman. Se separa lo que aparece solo, partiendo de un tablero al azar, de lo que las reglas permiten construir a propósito. |
| 12 | Callejones evolutivos | Dos poblaciones que pasan a vivir en el mismo ambiente, cada una con su historia, no llegan a lo mismo por mucho tiempo que pase: a una le falta una capacidad que la otra demuestra que es posible. | La distancia entre las dos y el nivel de cada capacidad a lo largo del tiempo: hay callejón si dejan de acercarse antes de ser iguales. De control, un genoma que se pueda deshacer paso a paso, como las cifras del experimento 6. |

## En qué orden

*Propuesta de Claude.* Unas características se apoyan en otras:

- **La 3 (medio físico) no depende de ninguna** y sirve de banco de pruebas para las demás.
- **La 10 (dispersión y migración) es la más avanzada:** son los experimentos 1 a 3. Se apoya en
  la 3, porque sin estaciones no hay tierra que se vacíe y se repueble cada año.
- **La 1 (biodiversidad) va antes que la 6 y la 7.** La 6 pregunta qué pasa al quitar una especie,
  y la 7 pide un ecosistema «estable y biodiverso»: las dos necesitan varias estrategias que
  convivan.
- **La 2 (cooperación) va antes que la 4 (pluricelularidad):** una colonia es cooperación entre
  parientes que además viven pegados.
- **La 5 (orden a partir del caos) va por libre,** porque pide otro tipo de genoma, o sustancias
  y rutas metabólicas, que el motor no tiene. Si sale bien, ese genoma puede servir de base a la
  1, la 7 y la 9.
- **La 11 (complejidad a partir de reglas simples) no depende de ninguna, y enlaza con la 5:** en
  el Juego de la Vida las reglas simples dan caos y del caos sale el orden, así que un mismo
  modelo puede servir a las dos. Es el paso 2 del método llevado al extremo, y conviene empezarla
  con un modelo propio, más pequeño que el de los demás experimentos. Si es determinista, tiene
  que ser propio a la fuerza, porque el motor de Ecosystems2027 usa el azar.
- **La 8 y la 9 piden sobre todo herramientas de medida** (linajes, genes testigo, edades). Parte
  de la 8 se puede medir sobre experimentos ya hechos.
- **La 12 (callejones evolutivos) se apoya en la 5:** necesita un genoma en el que los genes se
  estorben unos a otros, como el cromosoma del experimento 8. Con genes que son cifras sueltas no se
  espera ningún callejón.

## Otras características posibles

*De la cosecha de Claude.* No salen de las notas de Juan Luis ni de sus experimentos, y por eso
van aparte y sin número. Si alguna pasa a ser una característica, se numera y se sube a la lista.

### A. La aparición de las especies

La vida no es un continuo: está repartida en especies, grupos separados con huecos entre ellos.
Las especies nuevas aparecen cuando una población se parte en dos que dejan de parecerse, muchas
veces porque una barrera las ha separado.

- Si la especie no viene dada, ¿se parte sola una población en grupos distintos?
- ¿Hace falta una barrera, o basta con la distancia?
- ¿Cuánto tiempo tienen que estar aisladas dos poblaciones para que, al quitar la barrera, sigan
  siendo dos?

**Qué se mediría:** la distancia genética entre todos los organismos. Hay especies si se reparte
en dos montones (parientes muy cercanos y extraños muy lejanos) y no en uno solo.

**Relación con las numeradas:** hoy la especie es una etiqueta que se hereda sin cambios, y la 1, la 6
y la 7 necesitan que las especies salgan solas. El experimento 5 (barreras) pregunta ya por la
deriva genética entre regiones. En las notas de Juan Luis asoma en «Las dos estrategias de
adaptación» (una especie que se parte en dos cuando dos poblaciones aisladas divergen) y en
«Árbol genealógico automático».

### B. Regularidades que se pueden medir

En los ecosistemas reales hay patrones que se repiten y que tienen forma conocida:

- **Abundancias.** Hay pocas especies muy abundantes y muchas especies raras.
- **Especies y superficie.** Cuanto mayor es un territorio, más especies tiene, y el número crece
  de una forma regular al aumentar la superficie.
- **Latitud.** Hay más especies cerca del ecuador que cerca de los polos.

¿Salen solos en un ecosistema virtual? ¿Qué regla hay que quitar para que dejen de salir?

**Qué se mediría:** el número de organismos de cada especie, el número de especies en tableros de
distinto tamaño y la diversidad genética por franjas de latitud.

**Relación con las numeradas:** más que una característica nueva, son criterios de éxito con cifras
para la 1 y la 3. Los dos primeros necesitan que haya especies (la A). El tercero se puede mirar
ya, porque el tablero tiene latitud y estaciones, y por encima de 45° se vacía cada invierno
(hallazgo 11).

### C. Los organismos cambian el medio

Los seres vivos no solo se adaptan al medio: lo transforman. Los muertos hacen el suelo, la
fotosíntesis llenó de oxígeno la atmósfera y lo que desecha una especie lo aprovecha otra. La
materia da vueltas, mientras que la energía se pierde en cada paso, y por eso las cadenas tróficas
tienen pocos eslabones.

- Si los organismos consumen una sustancia y devuelven otra, ¿se cierra el ciclo solo?
- ¿Prepara una especie el terreno para la siguiente?
- ¿Llega la vida a regular alguna condición del medio sin que ningún organismo lo pretenda?
- ¿Cuántos eslabones aguanta una cadena trófica, y de qué depende?

**Qué se mediría:** la cantidad de cada sustancia en el medio a lo largo del tiempo, y si se
mantiene estable cuando cambia lo que entra de fuera (la luz, por ejemplo).

**Relación con las numeradas:** amplía la 3, donde el medio influye en la vida pero no al revés, y la
6. El modelo mínimo conocido es Daisyworld (Watson y Lovelock, 1983): margaritas claras y oscuras
que mantienen la temperatura de su planeta. En las notas de Juan Luis lo tocan «Sucesión ecológica
en tierra nueva», «Carroñeros» y el ciclo del oxígeno y el CO₂ de «Parasitismo, simbiosis y
cooperación entre especies».

### D. Coevolución sin fin

Depredadores y presas, parásitos y hospedadores evolucionan unos contra otros sin llegar nunca a
un equilibrio: cada mejora de uno obliga al otro a cambiar. Es la hipótesis de la Reina Roja (Van
Valen, 1973): hay que correr todo lo posible para quedarse en el mismo sitio.

- ¿Qué reglas hacen que la carrera no se pare?
- ¿Oscilan los genes de ataque y de defensa, además de las poblaciones?
- ¿Se extingue antes el linaje que deja de cambiar?

**Qué se mediría:** el cambio de los genes de ataque y de defensa a lo largo del tiempo, comparado
con el de un gen testigo, cuando la población ya está estable.

**Relación con las numeradas:** el experimento 6 da justo lo contrario, una «paz armada» en la que la
depredación se apaga (hallazgo 6.2). Enlaza con la 1, porque una carrera que no se para mantiene
la variedad; con la 7, porque defenderse de parásitos que se adaptan es la explicación más
aceptada de la ventaja del sexo (es la idea de los caracoles de «Reproducción sexual frente a
asexual»); y con la 8. Dos ideas de Juan Luis van en esta dirección:
[los parásitos con un hospedador modelo](experimentos/IDEAS.md#parásitos-con-un-hospedador-modelo) y
[los atacantes con la secuencia de su víctima](experimentos/IDEAS.md#b-atacantes-con-la-secuencia-de-su-víctima).
La primera se ha probado en el [experimento 24](experimentos/24-parasitos/EXPERIMENTO.md): con umbrales de hasta 0,2, la
mortalidad normal y la mutación probada, los parásitos especializados se extinguieron, y no se ha podido contestar si hay carrera sin
fin (sin revisar por Juan Luis).

### E. Muchas crías baratas o pocas crías caras

Unas especies tienen muchísimas crías a las que no dan casi nada, y casi todas mueren. Otras
tienen pocas y les dan mucho. Las dos maneras conviven en la naturaleza.

- ¿Gana siempre una de las dos, o depende del ambiente?
- ¿Se prefieren las crías baratas donde la tierra se vacía y se repuebla cada año, y las caras
  donde el tablero está siempre lleno?
- ¿Pueden convivir las dos estrategias en el mismo sitio?

**Qué se mediría:** el reparto del gen de la reserva que se da a cada cría, frente a un gen
testigo, y por latitud.

**Relación con las numeradas:** cabe dentro de la 9, y si conviven las dos estrategias, también
sirve a la 1. Es la más barata de probar: el motor ya tiene ese gen (la reserva al nacer), y en un
piloto del experimento 4, con una sola semilla, las plantas acabaron dando menos reserva a la
semilla cuando había herbívoros. Se ha probado, con la latitud, en el
[experimento 22](experimentos/22-crias-baratas-o-caras/EXPERIMENTO.md) (sin revisar por Juan Luis).

## Dónde está cada una

Qué se ha hecho ya para cada característica y qué ideas hay recogidas para ella está en
[experimentos/IDEAS.md](experimentos/IDEAS.md#las-ideas-por-característica), junto con las ideas
que no entran en ninguna de las numeradas. Las fichas están en [experimentos/](experimentos/) y los
hallazgos, en [HALLAZGOS.md](experimentos/HALLAZGOS.md).
