# Estado del arte en vida artificial

*Jornada del 2026-12-26; búsqueda y redacción del 2026-12-27. Hecho por Claude (Opus 5.6). Sin revisar por Juan Luis. Es una vista general del campo; el cotejo experimento por experimento está en `bibliografia.md`, `bibliografia-a-fondo.md` y `bibliografia-pendientes.md`, y aquí no se repite.*

## Resumen en una pantalla

La vida artificial estudia la vida construyéndola: en programas, en robots o en el laboratorio de química.

Su gran problema sin resolver es la **evolución abierta** (*open-ended evolution*): un sistema que siga produciendo novedades de verdad sin que nadie se las ponga, como parece hacer la vida en la Tierra. No hay acuerdo en cómo medirla ni un ejemplo que todos acepten, y lo habitual es que los mundos simulados den una ráfaga de novedades y se estanquen.

El resultado reciente más llamativo es de 2024: en una «sopa» de programas escritos al azar suelen aparecer solos programas que se copian a sí mismos. En 2026 el mismo grupo lo rebajó: sorteando programas con las proporciones de letras adecuadas se encuentran antes que con la sopa.

Lo más nuevo viene de la inteligencia artificial y de las tarjetas gráficas: modelos que eligen las simulaciones interesantes, modelos de lenguaje que escriben las mutaciones y mundos con muchos más organismos. Buena parte son todavía demostraciones y promesas.

Los ecosistemas simulados que evolucionan son un rincón modesto del campo, y trabajos muy parecidos los publican ecólogos con otro nombre («modelos ecoevolutivos basados en individuos», «redes tróficas evolutivas»). Ecosystems2027 encaja ahí, y varias de sus preguntas ya están estudiadas: parásitos y diversidad, efecto de los depredadores, movimiento y recursos.

He visto poco tratadas la «puerta trasera» para salir de un callejón y el barrido de autómatas sin azar con presa y depredador; que no lo haya encontrado no prueba que no exista. Su punto fuerte es el método (criterios fijados antes de simular y un gen testigo); los flojos, las pocas semillas y los tableros pequeños.

**Google Scholar rechazó las consultas automáticas:** la búsqueda se hizo sobre todo con OpenAlex y arXiv.

## 1. Mapa del campo

La división clásica es por el material con que se construye [1]:

- **Blanda** (*soft*): programas y simulaciones. Pregunta qué reglas bastan para que aparezcan reproducción, evolución, ecosistemas o comportamiento. Es la mayor parte de lo que he encontrado y la que toca a este proyecto.
- **Dura** (*hard*): robots. Pregunta cómo surgen el cuerpo y la conducta cuando se los deja evolucionar juntos.
- **Húmeda** (*wet*): química y biología. Pregunta cuál es la célula más sencilla que se puede fabricar o dejar reducida, y si evoluciona.

Una revisión de 2014 ya advertía de que el campo «parece estar perdiendo sus fronteras y mezclándose con otros» [2].

**Obras de referencia.** La lista de problemas del campo es la de Bedau y otros [3], de hace 26 años y todavía citada (apartado 4). La vista general más útil que he leído es la de Stepney [4]. Ordena la vida artificial en programas por lo que le haría falta para estar viva: un mundo con química y compartimentos, mantenerse a sí misma, actuar, adaptarse, desarrollar una forma y no dejar de innovar. El editorial de Dorin y Stepney sobre qué es hoy el campo [5] no lo he podido abrir.

**La línea dura.** La robótica evolutiva tiene una buena introducción de 2015 [6]. Un aviso reciente que también vale para simuladores: Mertan y Cheney trazaron el mapa completo de 1 305 840 cuerpos posibles y vieron que la evolución conjunta de cuerpo y cerebro se atasca, a veces a una sola mutación de un cuerpo mejor [7]. A medio camino entre robot y ser vivo están los *xenobots*, grupos de células de rana cuya forma diseña un algoritmo evolutivo [8]; en 2021 se vio que algunos juntan células sueltas y forman con ellas otros parecidos [9].

**La línea húmeda.** Hay dos caminos:

- *Reducir una célula viva.* Una bacteria con el genoma recortado al mínimo perdió más de la mitad de su eficacia, y la recuperó al evolucionar 2 000 generaciones [10].
- *Montarla pieza a pieza.* Se ha logrado que un ADN que se copia a sí mismo dentro de vesículas acumule mutaciones ventajosas en diez rondas [11]. La célula sintética completa sigue sin existir; una revisión colectiva enumera lo que falta [12].

También hay alarma: 38 firmantes pidieron en *Science* un debate sobre los riesgos de la «vida especular», hecha con moléculas que son la imagen en el espejo de las naturales [13].

## 2. Lo más cercano a un simulador de ecosistemas que evolucionan

### 2.1. Evolución digital: programas que se copian

En la **evolución digital** los organismos son programas que gastan tiempo de cálculo, se copian con errores y compiten. La diferencia con una simulación corriente es que la evolución no se imita con una fórmula: ocurre [14].

Tierra (1991) fue el primero de los famosos y Avida [15] es el que más ciencia ha dado. Los resultados de Avida que tocan al proyecto (Lenski, Zaman, Ofria y Adami, Chow…) ya están comentados en `bibliografia-a-fondo.md`. Aevol, de un grupo francés, tiene genomas más parecidos a los de verdad.

La revisión de Dolson y Ofria [14] es la lectura más útil de este apartado. Se dirige a quien quiere hacer ecología con organismos digitales. Lo que más interesa aquí:

- Para que una comunidad sea estable hacen falta varios nichos, no solo mutación.
- Recomienda dos modos de trabajo: **ecología** (mutaciones apagadas) y **evolución** (interacciones apagadas), para saber de cuál viene cada efecto.
- Avisa de que un límite rígido de población ya impone por sí solo una competencia por el sitio.
- Deja abierta la pregunta de si la ecología es de verdad necesaria para que crezca la complejidad.

### 2.2. Evolución abierta

**Qué es.** No hay una definición única. Un taller de 2015 aceptó que hay varios tipos y pidió separar lo que se observa de los mecanismos que lo producen [16]. En 2019 se propusieron cuatro clases [17]: clases nuevas de entidades e interacciones; evolución de la capacidad de evolucionar; grandes transiciones (que varios individuos pasen a ser uno, como en los seres pluricelulares); y evolución del significado.

Stepney recoge una distinción útil entre *variación* (algo distinto dentro de lo previsto), *innovación* (cambia lo previsto) y *emergencia* (aparece un nivel nuevo). Solo cuentan las dos últimas. Según ese criterio, un modelo cuyo espacio de posibilidades está fijado de antemano no puede tener evolución abierta [4]. **Eso incluiría a Ecosystems2027** tal como es hoy; esta última deducción es mía.

**Cómo se mide.** La medida clásica es la *actividad evolutiva*: se apunta cuánto dura y cuánto se usa cada variante, y se compara con una población «sombra» idéntica en la que quién se reproduce se sortea. Es el mismo principio que el gen testigo del proyecto. Más reciente es MODES, un conjunto de cuatro medidas: cambio, novedad, complejidad y ecología [18]. También hay un procedimiento de prueba para la primera de las cuatro clases [19]. Stepney y Hickinbotham sostienen que cualquier medida fija se quedará corta, porque el sistema acabará innovando en algo que no se mide [20].

**Qué se ha conseguido.** Poco, y con matices:

- **Geb** (agentes con redes neuronales que evolucionan) supera la prueba de actividad [21]. Lo sé por lo que cuentan de Pinho y Sinapayen; no he leído el artículo.
- **ToLSim**, de 2026, es **lo más parecido a Ecosystems2027 que he encontrado en estos años** [22]. Es una cuadrícula de 50 × 50 en cuyo centro aparecen sin parar agentes al azar; al principio mueren sin criar, hasta que un linaje arranca y llena el tablero. Son heredables la velocidad, la energía máxima, la que se da a cada cría, el número de crías y la edad máxima. El árbol genealógico se divide en ramas, que sus autores llaman «especies» entre comillas. En 20 ejecuciones de 2 millones de pasos, la actividad total crece sin techo en 8 de las 20, pero la normalizada está acotada en las 20 y la actividad nueva es casi siempre nula en todas. Conclusión: midiendo por genes, no parece evolución abierta. Las curvas se clasificaron a ojo, y los autores dejan abierto que por individuos o por especies saliera otra cosa.
- **Genelife** pone genomas en las casillas vivas del Juego de la Vida. Sus autores ven innovación sostenida, y reconocen que no llega a ser innovación funcional como la biológica [23].
- **Guttenberg y Goldenfeld** obtienen un crecimiento abierto de la complejidad con presas y depredadores [24]; comentado en `bibliografia-a-fondo.md`.

### 2.3. Ecología y evolución a la vez

Aquí la bibliografía ordena el campo de otra manera que la lista de partida. Hay **dos comunidades** que hacen casi lo mismo y se citan poco (es una impresión mía, no lo he medido).

**Desde la vida artificial:**

- **Echo** ya comparó en 1997 la abundancia de sus especies con la de un modelo neutro y con la naturaleza [25].
- **EcoSim** (presas y depredadores con conducta heredable) es el más centrado en la depredación [26]. En él aparecen con frecuencia grupos separados, con poco cruce, sin una función de eficacia escrita de antemano y partiendo de un ambiente uniforme [27]. Según la revisión de Dolson y Ofria, los depredadores añadidos tarde a una población que no los conoce no suelen establecerse, y quitarlos cambia el reparto de las presas y aumenta su diversidad genética [14].
- **Hamon, Nisioti y Moulin-Frier** simulan miles de agentes con redes neuronales en un tablero de 200 × 400 donde el recurso rebrota según la **latitud**, sin reinicios ni premio [28]. Salen oscilaciones de población y recurso, y conviven dos maneras de moverse. Ojo: 3 de las 5 semillas acabaron en colapso, y el análisis detallado es de una sola.

**Desde la ecología:**

- **Netz, Hildenbrandt y Weissing** hacen evolucionar a la vez el movimiento de presas y depredadores. Aparecen espirales y manchas, y con regularidad conviven estrategias de movimiento distintas dentro de la misma población [29].
- **Hamm y Drossel** ponen una red trófica que evoluciona en un mapa. Obtienen a la vez varios patrones conocidos: cuánto duran las especies, la relación entre especies y área, y cómo se extienden y se encogen los territorios [30]. En las especies de la base el territorio crece, llega a un máximo y decae; en las de arriba, a menudo no.
- **Morris, Allhoff y Valdovinos** muestran que, cuanto más raras son las especies invasoras, más ventaja tienen los generalistas [31].
- **RangeShifter** es un programa ya maduro para dispersión y evolución en paisajes que cambian [32]. Hay además una revisión de esta clase de modelos [33], de la que solo tengo la ficha.

### 2.4. Copiadores que aparecen solos

- **La sopa de programas (2024).** Se toman programas de 64 letras al azar, se juntan de dos en dos, se ejecutan y se separan. Sin ningún premio, suelen aparecer programas que se copian y lo invaden todo [34]. Con uno de los lenguajes que probaron no apareció ninguno.
- **La rebaja (2026).** Parte del mismo grupo midió cuánto trabajo cuesta [35]. La sopa necesita de media unos 5 millones de programas hasta el primer copiador. Sorteando con todas las letras igual de probables hacen falta unos 29 millones, pero sorteando con **las proporciones de letras que la propia sopa produce** bastan 1,7 millones, y con otras elegidas a propósito, 94 000. Un equipo independiente apunta en la misma dirección: ejecutar los programas ayuda frente al sorteo uniforme, pero que formen una población *retrasa* el hallazgo unas dos veces [36].
- **Copiarse y servir para algo.** En una variante, la capacidad de copiarse y la de resolver problemas evolucionan juntas desde programas al azar [37].
- **En autómatas celulares** (tableros con reglas fijas, como el Juego de la Vida). Los *evoloops* de 1999 [38] son, según su revisión, la primera evolución darwiniana de estructuras que se reproducen en un autómata sin azar [39]. Más tarde se les añadió sexo [40]. En 2024 se encontró una regla de solo dos estados en la que surgen estructuras que se copian [41], y en 2026 se comprobó siguiendo la cadena de causas; algunas de esas copias están hechas de trozos separados [42].

La revisión de Sayama y Nehaniv señala un problema que conviene tener presente: casi todos estos sistemas espaciales acaban dominados por una o unas pocas especies, y no se sabe qué lo evitaría en general. Un ambiente que cambia ayuda, aunque quizá no indefinidamente [39].

### 2.5. Transiciones, parásitos y capacidad de evolucionar

- **Parásitos y socios.** Un trabajo de 2026 vuelve a encontrar que los parásitos aumentan la diversidad y la complejidad de sus hospedadores, como en Avida [43], y añade que los socios que ayudan hacen lo contrario: la reducen [44]. Hay una revisión de la simbiosis digital [45].
- **Grandes transiciones.** Lo principal (DISHTINY, Goldsby, Herron) está en las bibliografías anteriores.
- **Capacidad de evolucionar.** Sanson y Ferguson la miden repitiendo la evolución muchas veces desde un mismo punto, y ven que depende también de la tasa de mutación y del tamaño de la población [46].
- **Tasa de mutación heredable.** En Aevol, la selección casi siempre la hace bajar [47]. Es una prepublicación.
- **Forma del espacio.** En Avida y en modelos sencillos, un espacio más compartimentado frena la adaptación fácil, pero puede ayudar a cruzar valles, es decir, a pasar por formas peores para llegar a otras mejores [48].

### 2.6. Mundos continuos

**Lenia** es un Juego de la Vida con espacio, tiempo y estados continuos, donde aparecen figuras que parecen animales [49]. En **Flow-Lenia** la materia se conserva y las reglas viajan con ella, de modo que conviven «especies» con reglas distintas. Contra lo que sus autores esperaban, añadir comida y desgaste dio *menos* actividad evolutiva [50]. Los **autómatas celulares neuronales** aprenden la regla con una red; se hicieron conocidos por figuras que crecen y se regeneran [51]. Se parecen más a un ser que se desarrolla que a un ecosistema. Las versiones con varias «especies» en competencia suelen acabar congeladas o en ruido, y hay intentos de evitarlo [52].

### 2.7. Tabla de simuladores

«Vivo» quiere decir que su repositorio público ha tenido cambios en 2026 (consultado en GitHub el 27-12-2026). Es un indicio de mantenimiento, no una prueba de que se investigue con él.

| Nombre | Desde | Qué evoluciona | ¿Vivo? | Enlace |
|---|---|---|---|---|
| Tierra | 1991 | programas que se copian | histórico | ver `bibliografia-a-fondo.md` |
| PolyWorld | 1994 | agentes con red neuronal en un mundo con comida | último cambio, 9-2025 | ver `bibliografia.md` |
| Echo | 1997 | agentes con «etiquetas» para combatir y comerciar | histórico | [25] |
| Avida | artículo de 2004 | programas que se copian y resuelven tareas | sí | [devosoft/avida](https://github.com/devosoft/avida) [15] |
| Geb | artículo de 2006 | agentes con red neuronal | no comprobado | [21] |
| EcoSim | 2009 | conducta de presas y depredadores; especies | no comprobado | [26] |
| Aevol | — | genomas de tipo bacteriano | artículo en 2026; repositorio no comprobado | [47] |
| Symbulation | 2017 | hospedadores con parásitos o socios | sí | [anyaevostinar/SymbulationEmp](https://github.com/anyaevostinar/SymbulationEmp) |
| DISHTINY | 2018 | células que se agrupan | sí | [mmore500/dishtiny](https://github.com/mmore500/dishtiny) |
| RangeShifter | versión 2.0 en 2021 | dispersión en paisajes | no comprobado | [32] |
| Lenia | 2018 | formas continuas (se buscan más que evolucionan) | último cambio, 7-2024 | [Chakazul/Lenia](https://github.com/Chakazul/Lenia) [49] |
| ALIEN | 2020 | partículas en tarjeta gráfica; sin artículo leído | sí, muy activo | [chrxh/alien](https://github.com/chrxh/alien) |
| EcoEvoJax | 2023 | agentes con red neuronal y recurso por latitud | parado desde 2023 | [flowersteam/EcoEvoJax](https://github.com/flowersteam/EcoEvoJax) [28] |
| cubff | 2024 | programas al azar que acaban copiándose | último cambio, 12-2025 | [paradigms-of-intelligence/cubff](https://github.com/paradigms-of-intelligence/cubff) [34] |
| ToLSim | 2026 | rasgos de vida y de movimiento; los agentes se comen entre sí | sí | [LanaSina/speciation](https://github.com/LanaSina/speciation) [22] |
| Microcosmos | 2026 | filamentos en un fluido; aún **sin** nacimientos ni muertes | sí (creado en 7-2026) | [alife-institute/microcosmos](https://github.com/alife-institute/microcosmos) [53] |

## 3. Qué hay de nuevo en los últimos tres años

**Modelos que miran y eligen.** ASAL usa un modelo que relaciona imágenes y texto para explorar simulaciones: puede buscar las que se parecen a una descripción, las que no dejan de cambiar o un muestrario variado [54]. *Lo que muestra:* encontró formas nuevas en Lenia, en bandadas simuladas y en autómatas. *Lo que promete:* acelerar todo el campo. El límite es claro: «interesante» pasa a ser lo que el modelo ve como distinto. Antes que esto existían, y siguen en uso, la búsqueda por novedad [55] y los métodos que conservan un muestrario de soluciones buenas y distintas, ya aplicados a Lenia [56].

**Modelos de lenguaje.** Entran con dos papeles [57]:

- *Como mutación.* En Digital Red Queen, un modelo escribe programas que luchan contra todos los anteriores. Se vuelven más generales, y ejecuciones independientes convergen hacia conductas parecidas. Es un solo linaje, no un ecosistema [58].
- *Como organismo.* OpenLife soltó seis agentes en internet unas doce semanas. Ninguno ganó lo bastante para mantenerse, y sus autores no afirman que estén vivos [59].

**Tamaño.** Con un chip de 850 000 procesadores se ha llegado a 16 millones de agentes de un modelo sencillo; en Avida lo corriente son unos 10 000 [60]. Crecer no es solo ir más deprisa. En Hash Chemistry (una química mínima en un tablero), a partir de unas 300 casillas de lado se dispara el tamaño de las entidades y las gigantes acaparan la reproducción [61] [62]. **El resultado depende del tamaño del tablero.** JaxLife, con agentes que usan robots programables, enseña comunicación y agricultura rudimentarias; sus autores admiten que los resultados varían muchísimo según el comienzo [63].

**La palabra «abierto» cambia de dueño.** En inteligencia artificial, *open-ended* se usa ahora para sistemas cuyos productos son nuevos y a la vez comprensibles para un observador [64]. Es una definición relativa a quien mira, distinta de la biológica. De ahí salen programas que se mejoran a sí mismos, como Darwin Gödel Machine [65]. Al buscar *open-ended evolution* hoy salen mezcladas las dos cosas. Hay también quien usa lo aprendido en evolución digital para avisar de lo que pasaría si los sistemas de inteligencia artificial evolucionaran por su cuenta [66].

**Cómo reconocer la vida.** La teoría del ensamblaje mide cuántos pasos hacen falta para montar un objeto y propone usarlo como señal de selección [67]. Está muy discutida: un trabajo de 2026 sostiene que equivale a una medida de compresión ya conocida [68]. Otro muestra que detectores de vida basados en aprendizaje automático se equivocan con casi total confianza ante ejemplos de fuera de su entrenamiento [69].

**Herramientas para reconstruir la historia.** Moreno y otros muestran que la ecología, el espacio y la presión de selección dejan huellas distintas en la forma del árbol genealógico [70]. Escondo y Ferguson estudian cómo repetir la evolución desde un punto guardado: empezar con copias del genotipo más abundante subestima lo que la población podía dar, y seguir el linaje ganador lo sobrestima [71].

## 4. Problemas abiertos y críticas

### La lista del campo

Los catorce problemas de Bedau y otros [3], abreviados. He leído la explicación de los siete que llevan asterisco.

| Cómo surge la vida | Qué puede dar de sí | Mente, máquinas y cultura |
|---|---|---|
| 1\*. Un protoorganismo en el laboratorio | 6\*. Qué es inevitable en la evolución abierta | 11. Cómo surge la mente |
| 2\*. El paso a la vida en una química simulada | 7. Pasar de respuestas concretas a generales | 12. Las máquinas y la próxima gran transición |
| 3\*. Formas de vida de otro tipo | 8. Una teoría de los niveles de organización | 13. Cultura y evolución biológica |
| 4\*. Simular entero un ser unicelular | 9\*. Prever qué pasa al manipular organismos y ecosistemas | 14. Principios éticos |
| 5\*. De la física a las reglas y los símbolos | 10. Una teoría de la información en lo que evoluciona | |

Sus autores creían posible avanzar en los diez primeros durante la década siguiente. Sobre el 2 hacían una salvedad que toca al experimento 8: sembrar programas al azar hasta que uno se copie no basta, si la organización del ser vivo no sale de piezas más básicas.

### Las críticas habituales

- **No hay un éxito que sirva de ejemplo.** Bedau sostiene que el estudio de la evolución abierta avanzaría más deprisa si la comunidad acordara algunos ejemplos de éxito llamativo, y propone cinco proyectos para llegar a ello [72]. Otro texto, más especulativo, afirma que no hay ningún caso inequívoco de copiadores espontáneos con evolución abierta [73].
- **Estancamiento.** Los sistemas cerrados «típicamente se estancan tras una ráfaga inicial de novedad» [74].
- **Mundos demasiado pobres.** Cuadrículas con recursos que se reponen por una regla fija y energía que apenas depende de lo que hacen los organismos; y progreso en mecanismos sueltos, sin un marco que los junte [4].
- **Sensibilidad y pocas repeticiones.** Son los casos de Hamon (3 colapsos de 5) y JaxLife.
- **Dependencia del tamaño.** Es el caso de Hash Chemistry.
- **Trampas inesperadas.** La evolución explota los fallos del simulador. Hay una recopilación de anécdotas muy amena, y muy útil para quien programa [75].

No he encontrado un estudio sistemático sobre si los resultados del campo se pueden reproducir.

## 5. Dónde se publica y quién investiga

- ***Artificial Life*** (MIT Press) es la revista del campo; la dirigen Alan Dorin y Susan Stepney. OpenAlex le cuenta entre 20 y 47 trabajos al año desde 2022.
- **ALIFE** es el congreso anual, con actas en abierto (entre 80 y 142 trabajos al año desde 2022). El de 2026 fue en Waterloo, Canadá. El próximo es en **Praga, del 19 al 23 de julio de 2027**, según la página de la sociedad internacional del campo, [alife.org](https://alife.org), que publica también un boletín mensual y una enciclopedia.
- **Otros sitios:** GECCO (congreso de computación evolutiva; en 2027, en Cracovia, del 12 al 16 de julio), *Artificial Life and Robotics* (Springer), *Frontiers in Ecology and Evolution*, *npj Complexity* y, para lo ecológico, revistas de ecología. Mucho sale antes en arXiv.
- **Más allá de las revistas hay ruido:** entre los trabajos de 2026 que dicen «artificial life» abundan los depósitos personales sin revisar.

**Quién.** He contado firmas en 374 trabajos: la revista de 2022 a 2026 y los congresos de 2025 y 2026. Las instituciones que más aparecen son la Universidad de Tokio (57), Michigan State (44), Vermont (29), Waterloo (25, sede del congreso de 2026), la Universidad de Tecnologías de la Información de Copenhague (21), York y Tufts (20 cada una). El recuento depende de las filiaciones que recoge OpenAlex, que son incompletas. Por temas:

| Tema | Personas o grupos |
|---|---|
| Evolución digital | Ofria, Adami, Dolson, Lalejini, Ferguson, Vostinar, Moreno, Zaman |
| Evolución abierta | Stepney, Channon, Taylor, Bedau, Packard |
| Autómatas que evolucionan | Sayama, Nehaniv, Hintze, Bohm |
| Agentes y recursos a gran escala | equipo Flowers, de Inria Burdeos (Hamon, Moulin-Frier, Oudeyer) |
| Copiadores espontáneos | Google, grupo Paradigms of Intelligence (Agüera y Arcas) |
| Modelos de IA y vida artificial | Sakana AI (Kumar, Ha); en Copenhague, Risi y Nisioti |

## 6. Dónde encaja el proyecto

### Preguntas suyas que ya están estudiadas

Los experimentos 18 a 23 están sin revisar por Juan Luis. Los precedentes de detalle, en las bibliografías anteriores.

| En el proyecto | Lo que ya se sabe fuera |
|---|---|
| Movimiento (exps. 1 a 4). En el 4 queda **una sola** manera de moverse de los herbívoros | En Netz [29] y en Hamon [28] **conviven** varias. Valdría la pena averiguar qué cambia: ¿la evolución del depredador, el tamaño del tablero? |
| Los carnívoros no evitan extinciones y aumentan las oscilaciones (exp. 4) | El efecto de quitar o añadir depredadores está estudiado en EcoSim, sobre todo en la diversidad y el reparto [14] |
| La vida «se enciende» desde organismos al azar (exps. 8 y 17) | ToLSim arranca así, sin medir cuánto mejora al sorteo [22]. La comparación con el sorteo sí está en la sopa de programas [35] |
| Un tablero uniforme no da formas de vida distintas; uno desigual, sí (exp. 8) | Concuerda con que el dominio de una o pocas especies sea lo habitual [39] y con que hagan falta varios nichos [14]. **En contra:** en EcoSim salen grupos separados aunque el ambiente empiece uniforme, porque las zonas divergen por su cuenta [27]. Merece mirarse qué lo permite allí |
| Carrera de tamaño sin techo (6.10) | Algo parecido, según el tamaño del tablero, en Hash Chemistry [61] |
| Sexo (exp. 23) | Hay sexo heredable en autómatas [40] y en Avida; en los primeros puede mantenerse [39] |
| Mutabilidad heredable (característica 8) | En Aevol casi siempre baja [47] |

### Preguntas que he visto poco tratadas

No es una afirmación de que sean nuevas: es el resultado de unas decenas de búsquedas.

- **La puerta trasera** para salir de un callejón (exps. 8 y 18). No he visto nada que la anticipe en esta búsqueda. El enunciado prudente está en `bibliografia-a-fondo.md`.
- **El barrido de 11 340 autómatas sin azar con presa y depredador** (exp. 20). Lo cercano que he leído busca copiadores, no convivencia. No he hecho una búsqueda específica en la literatura de física de autómatas, así que esto es débil.
- **El método.** Criterios y predicciones por escrito antes de simular, y resultados negativos contados como tales. Es poco común en lo que he leído.

### Puntos flojos frente a lo habitual

- **Pocas semillas.** ToLSim usa 20, y la sopa de programas, 100; las bibliografías anteriores dan de 40 a 100 en Avida. El proyecto suele usar entre 6 y 16, aunque el experimento 4 llegó a 40 parejas.
- **Tableros pequeños** (128 × 64 o 64 × 32), sabiendo que en otros modelos el tamaño cambia el resultado.
- **Ninguna medida de novedad a largo plazo** que permita comparar con otros.

### Cinco cosas baratas que se podrían probar

1. **Sortear con las proporciones de letras de los organismos vivos**, no solo con letras igual de probables, en los experimentos 8 y 17. Es justo el control que cambió la conclusión de la sopa de programas.
2. **Una medida de actividad evolutiva**, usando el gen testigo como sombra, en una ejecución larga. El resultado más probable es que se estanque, como casi todos; saberlo ya sería útil.
3. **Apagar las mutaciones a mitad de una ejecución** para ver si la diversidad se mantiene por ecología o por la llegada continua de variantes.
4. **Repetir un hallazgo importante en un tablero el doble de ancho y de alto.**
5. **En las repeticiones de la puerta trasera, partir de una copia de toda la población**, no de un genotipo escogido, por lo que muestran Escondo y Ferguson [71].

### Lecturas recomendadas para empezar

1. **Dolson y Ofria (2021)** [14]. La guía más práctica para hacer ecología con organismos digitales. Gratis.
2. **De Pinho y Sinapayen (2026)** [22]. El modelo reciente más parecido, y un ejemplo honrado de prueba no superada.
3. **Knierim y otros (2026)** [35]. Enseña cuál es el control correcto cuando se dice «aparece solo».
4. **Hamon y otros (2023)** [28]. Latitud, recursos y movimiento, corto y muy cercano a los experimentos 1 a 3.
5. **Netz y otros (2021)** [29]. La misma pregunta vista por ecólogos.
6. **Stepney (2025)** [4]. La mejor vista general; más densa.
7. **Sayama y Nehaniv (2024)** [39]. Para el experimento 20, y por su lista de problemas pendientes.
8. **Hamm y Drossel (2021)** [30]. Qué patrones de la naturaleza se pueden pedir a un modelo así.
9. **Packard y otros (2019)** [17]. Qué se entiende por evolución abierta, en diez páginas.
10. **Lehman y otros (2020)** [75]. Anécdotas de evoluciones tramposas; la más entretenida.

## 7. Cómo se ha hecho la búsqueda

**Qué respondió y qué no (27-12-2026):**

| Fuente | Resultado |
|---|---|
| Google Scholar | **No.** Error 403 y desvío a una página de verificación; no se intentó saltar |
| OpenAlex | Sí. Es la fuente principal: fichas, resúmenes y recuentos de citas |
| arXiv | Sí. De ahí salen casi todos los textos leídos |
| Europe PMC, repositorios de universidades | Sí, en parte |
| GitHub, alife.org | Sí |
| MIT Press (la revista y las actas de ALIFE) | **No** (403). Sus artículos se han leído en arXiv o solo por el resumen |
| Semantic Scholar | No (límite de consultas; un solo intento) |

**Consultas.** Unas 55 en OpenAlex y varias en arXiv, siempre con términos genéricos, por relevancia y por citas. Las principales: *artificial life*, *open-ended evolution*, *digital evolution*, *Avida*, *self-replicators primordial soup*, *Lenia*, *neural cellular automata*, *foundation models artificial life*, *large language models artificial life*, *eco-evolutionary individual-based model*, *evolutionary food web model*, *predator-prey coevolution simulation*, *evolution of evolvability*, *major transitions*, *minimal cell*, *protocell*, *evolutionary robotics*, *assembly theory*. Además se repasaron los títulos de la revista de 2022 a 2026 y de los congresos de 2025 y 2026.

**Qué he leído.** 75 trabajos citados, todos abiertos en esta sesión: 3 enteros o casi, 19 en parte, 47 solo por el resumen y 6 solo por la ficha. La etiqueta de cada uno está en la bibliografía.

**Sin cubrir o cubierto a medias:**

- Conducta colectiva, lenguaje, cognición, arte y filosofía de la vida artificial: solo de pasada, aunque ocupan una parte apreciable del congreso.
- Las líneas dura y húmeda: solo por resúmenes, para situarlas.
- La ecología teórica: unas pocas búsquedas. Merecería una propia.
- Trabajos que no estén en inglés, tesis y libros.
- Los congresos de 2022 a 2024 no se han repasado título a título.

**Afirmaciones que descansan en poco:**

- Que Geb supera la prueba de actividad: contado por otro artículo.
- Los resultados de EcoSim con depredadores: contados por la revisión de Dolson y Ofria.
- Que los socios reducen la diversidad, que la tasa de mutación casi siempre baja y que el espacio compartimentado ayuda a cruzar valles: un trabajo cada una, leído solo en el resumen.
- Que un sorteo bien elegido gana a la sopa: un solo trabajo, una prepublicación de arXiv. El otro equipo solo respalda que la población no acelera el hallazgo, y de su artículo he leído el resumen.
- Muchos trabajos de 2026 son muy recientes y casi no se han discutido todavía.

**Mencionados sin abrir en esta sesión** (vienen de las bibliografías anteriores): Tierra (Ray, 1991), PolyWorld (Yaeger, 1994), DISHTINY, Goldsby, Herron, Chow, y Ofria y Adami.

## 8. Bibliografía

**Etiquetas:** [ENTERO], todo o casi todo el texto principal. [EN PARTE], el resumen y las partes que se indican. [RESUMEN], solo el resumen. [FICHA], solo título, autores y datos de publicación. **Citas:** según OpenAlex, el 27-12-2026; cambian, y no coinciden con las de Google Scholar. Con más de seis autores se dan los tres primeros.

1. Gershenson, C. (2023). Emergence in Artificial Life. *Artificial Life* 29(2), 153-167. [doi](https://doi.org/10.1162/artl_a_00397). **[RESUMEN]** Citas: 36.
2. Aguilar, W., Santamaría-Bonfil, G., Froese, T. y Gershenson, C. (2014). The Past, Present, and Future of Artificial Life. *Frontiers in Robotics and AI* 1. [doi](https://doi.org/10.3389/frobt.2014.00008). **[RESUMEN]** Citas: 134.
3. Bedau, M. A., McCaskill, J. S., Packard, N. H. y otros 6 (2000). Open Problems in Artificial Life. *Artificial Life* 6(4), 363-376. [doi](https://doi.org/10.1162/106454600300103683). **[EN PARTE: la lista y la explicación de los problemas 1 a 6 y 9]** Citas: 419.
4. Stepney, S. (2025). Towards origins of virtual artificial life: an overview. *Philosophical Transactions of the Royal Society B* 380(1936), 20240298. [doi](https://doi.org/10.1098/rstb.2024.0298). **[EN PARTE: la investigación actual, la evolución abierta y las conclusiones]** Citas: 16.
5. Dorin, A. y Stepney, S. (2024). What Is Artificial Life Today, and Where Should It Go? *Artificial Life* 30(1), 1-15. [doi](https://doi.org/10.1162/artl_e_00435). **[FICHA]** Citas: 33.
6. Doncieux, S., Bredèche, N., Mouret, J.-B. y Eiben, A. E. (2015). Evolutionary Robotics: What, Why, and Where to. *Frontiers in Robotics and AI* 2. [doi](https://doi.org/10.3389/frobt.2015.00004). **[RESUMEN]** Citas: 365.
7. Mertan, A. y Cheney, N. (2025). Evolutionary Brain-Body Co-Optimization Consistently Fails to Select for Morphological Potential. *Actas de ALIFE 2025*. [doi](https://doi.org/10.1162/isal.a.891). **[RESUMEN]** Citas: 3.
8. Kriegman, S., Blackiston, D. J., Levin, M. G. y Bongard, J. C. (2020). A scalable pipeline for designing reconfigurable organisms. *PNAS* 117(4), 1853-1859. [doi](https://doi.org/10.1073/pnas.1910837117). **[RESUMEN]** Citas: 650.
9. Kriegman, S., Blackiston, D. J., Levin, M. G. y Bongard, J. C. (2021). Kinematic self-replication in reconfigurable organisms. *PNAS* 118(49), e2112672118. [doi](https://doi.org/10.1073/pnas.2112672118). **[RESUMEN]** Citas: 199.
10. Moger-Reischer, R. Z., Glass, J. I., Wise, K. S. y otros 6 (2023). Evolution of a minimal cell. *Nature* 620(7972), 122-127. [doi](https://doi.org/10.1038/s41586-023-06288-x). **[RESUMEN]** Citas: 130.
11. Abil, Z., Restrepo Sierra, A. M., Stan, A. R. y otros 5 (2024). Darwinian Evolution of Self-Replicating DNA in a Synthetic Protocell. *Nature Communications* 15(1), 9091. [doi](https://doi.org/10.1038/s41467-024-53226-0). **[RESUMEN]** Citas: 65.
12. Giaveri, S., Abil, Z., Kohyama, S. y otros 16 (2025). Building a Synthetic Cell Together. *Nature Communications* 16(1), 7488. [doi](https://doi.org/10.1038/s41467-025-62778-8). **[RESUMEN]** Citas: 56.
13. Adamala, K. P., Agashe, D., Belkaid, Y. y otros 35 (2024). Confronting risks of mirror life. *Science* 386(6728), 1351-1353. [doi](https://doi.org/10.1126/science.ads9158). **[FICHA]** Citas: 205.
14. Dolson, E. L. y Ofria, C. (2021). Digital Evolution for Ecology Research: A Review. *Frontiers in Ecology and Evolution* 9, 750779. [doi](https://doi.org/10.3389/fevo.2021.750779). **[EN PARTE: introducción, depredación, macroecología, dificultades y conclusiones]** Citas: 37.
15. Ofria, C. y Wilke, C. O. (2004). Avida: A Software Platform for Research in Computational Evolutionary Biology. *Artificial Life* 10(2), 191-229. [doi](https://doi.org/10.1162/106454604773563612). **[RESUMEN]** Citas: 519.
16. Taylor, T., Bedau, M. A., Channon, A. y otros 22 (2016). Open-Ended Evolution: Perspectives from the OEE Workshop in York. *Artificial Life* 22(3), 408-423. [doi](https://doi.org/10.1162/artl_a_00210). **[RESUMEN]** Citas: 210.
17. Packard, N. H., Bedau, M. A., Channon, A. y otros 4 (2019). An Overview of Open-Ended Evolution: Editorial Introduction to the Open-Ended Evolution II Special Issue. *Artificial Life* 25(2), 93-103. [doi](https://doi.org/10.1162/artl_a_00291) · [arXiv](https://arxiv.org/abs/1909.04430). **[EN PARTE: las categorías]** Citas: 103.
18. Dolson, E. L., Vostinar, A. E., Wiser, M. J. y Ofria, C. (2019). The MODES Toolbox: Measurements of Open-Ended Dynamics in Evolving Systems. *Artificial Life* 25(1), 50-73. [doi](https://doi.org/10.1162/artl_a_00280). **[RESUMEN]** Citas: 45.
19. Channon, A. (2024). A Procedure for Testing for Tokyo Type 1 Open-Ended Evolution. *Artificial Life* 30(3), 345-355. [doi](https://doi.org/10.1162/artl_a_00430). **[RESUMEN]** Citas: 2.
20. Stepney, S. y Hickinbotham, S. J. (2024). On the Open-Endedness of Detecting Open-Endedness. *Artificial Life* 30(3), 390-416. [doi](https://doi.org/10.1162/artl_a_00399). **[RESUMEN]** Citas: 21.
21. Channon, A. (2006). Unbounded evolutionary dynamics in a system of agents that actively process and transform their environment. *Genetic Programming and Evolvable Machines* 7(3), 253-281. [doi](https://doi.org/10.1007/s10710-006-9009-3). **[FICHA]** Citas: 52.
22. de Pinho, T. y Sinapayen, L. (2026). A speciation simulation that partly passes open-endedness tests. *arXiv*. [arXiv 2603.01701](https://arxiv.org/abs/2603.01701). **[ENTERO]** Citas: 0.
23. Packard, N. H. y McCaskill, J. S. (2024). Open-Endedness in Genelife. *Artificial Life* 30(3), 356-389. [doi](https://doi.org/10.1162/artl_a_00426). **[RESUMEN]** Citas: 3.
24. Guttenberg, N. y Goldenfeld, N. D. (2008). Cascade of Complexity in Evolving Predator-Prey Dynamics. *Physical Review Letters* 100(5), 058102. [doi](https://doi.org/10.1103/PhysRevLett.100.058102) · [arXiv](https://arxiv.org/abs/0707.4533). **[RESUMEN]** Citas: 23.
25. Hraber, P. T., Jones, T. C. y Forrest, S. (1997). The Ecology of Echo. *Artificial Life* 3(3), 165-190. [doi](https://doi.org/10.1162/artl.1997.3.3.165). **[RESUMEN]** Citas: 115.
26. Gras, R., Devaurs, D., Wozniak, A. y Aspinall, A. (2009). An Individual-Based Evolving Predator-Prey Ecosystem Simulation Using a Fuzzy Cognitive Map as the Behavior Model. *Artificial Life* 15(4), 423-463. [doi](https://doi.org/10.1162/artl.2009.gras.012). **[RESUMEN]** Citas: 129.
27. Gras, R., Golestani, A., Hendry, A. P. y Cristescu, M. E. (2015). Speciation without Pre-Defined Fitness Functions. *PLoS ONE* 10(9), e0137838. [doi](https://doi.org/10.1371/journal.pone.0137838). **[RESUMEN]** Citas: 26.
28. Hamon, G., Nisioti, E. y Moulin-Frier, C. (2023). Eco-evolutionary Dynamics of Non-episodic Neuroevolution in Large Multi-agent Environments. *Genetic and Evolutionary Computation Conference Companion (GECCO Companion)*, 143-146. [doi](https://doi.org/10.1145/3583133.3590703) · [arXiv](https://arxiv.org/abs/2302.09334). **[ENTERO]** Citas: 14.
29. Netz, C., Hildenbrandt, H. y Weissing, F. J. (2021). Complex eco-evolutionary dynamics induced by the coevolution of predator–prey movement strategies. *Evolutionary Ecology* 36(1), 1-17. [doi](https://doi.org/10.1007/s10682-021-10140-x). **[RESUMEN]** Citas: 26.
30. Hamm, M. y Drossel, B. (2021). The concerted emergence of well-known spatial and temporal ecological patterns in an evolutionary food web model in space. *Scientific Reports* 11(1), 4632. [doi](https://doi.org/10.1038/s41598-021-84077-0) · [arXiv](https://arxiv.org/abs/1910.08352). **[EN PARTE: comienzo de la discusión]** Citas: 12.
31. Morris, J. R., Allhoff, K. T. y Valdovinos, F. S. (2021). Strange invaders increase disturbance and promote generalists in an evolving food web. *Scientific Reports* 11(1), 21274. [doi](https://doi.org/10.1038/s41598-021-99843-3). **[EN PARTE: comienzo de la discusión]** Citas: 16.
32. Bocedi, G., Palmer, S. C. F., Malchow, A.-K., Zurell, D., Watts, K. y Travis, J. M. J. (2021). RangeShifter 2.0: an extended and enhanced platform for modelling spatial eco‐evolutionary dynamics and species' responses to environmental changes. *Ecography* 44(10), 1453-1462. [doi](https://doi.org/10.1111/ecog.05687). **[RESUMEN]** Citas: 113.
33. Romero-Mujalli, D., Jeltsch, F. y Tiedemann, R. (2018). Individual-based modeling of eco-evolutionary dynamics: state of the art and future directions. *Regional Environmental Change* 19(1), 1-12. [doi](https://doi.org/10.1007/s10113-018-1406-7). **[FICHA]** Citas: 51.
34. Agüera y Arcas, B., Alakuijala, J., Evans, J. A. y otros 5 (2024). Computational Life: How Well-formed, Self-replicating Programs Emerge from Simple Interaction. *arXiv*. [arXiv 2406.19108](https://arxiv.org/abs/2406.19108). **[EN PARTE: introducción y parte de los resultados]** Citas: 64.
35. Knierim, C., Versari, L., Obryk, R., Agüera y Arcas, B. y Saurous, R. A. (2026). BFF: Simple explanations for complex phenomena. *arXiv*. [arXiv 2607.01483](https://arxiv.org/abs/2607.01483). **[ENTERO]** Citas: 0.
36. Dušek, F., Papadopoulos, V. y Hudcová, B. (2026). Replicator Discovery Is Faster Without Population Coupling in a Self-Modifying Program Soup. *Actas de ALIFE 2026*. [doi](https://doi.org/10.1162/isal.a.986). **[RESUMEN]** Citas: 0.
37. Cicala, F., Niklasson, E., Randazzo, E. y otros 8 (2026). Coevolution of self-replication and function in a digital primordial soup. *arXiv*. [arXiv 2607.09211](https://arxiv.org/abs/2607.09211). **[EN PARTE: introducción]** Citas: 0.
38. Sayama, H. (1999). A New Structurally Dissolvable Self-Reproducing Loop Evolving in a Simple Cellular Automata Space. *Artificial Life* 5(4), 343-365. [doi](https://doi.org/10.1162/106454699568818). **[RESUMEN]** Citas: 91.
39. Sayama, H. y Nehaniv, C. L. (2024). Self-Reproduction and Evolution in Cellular Automata: 25 Years After Evoloops. *Artificial Life* 31(1), 81-95. [doi](https://doi.org/10.1162/artl_a_00451) · [arXiv](https://arxiv.org/abs/2402.03961). **[EN PARTE: secciones 1 a 3.1 y los problemas pendientes]** Citas: 32.
40. Oros, N. y Nehaniv, C. L. (2007). Sexyloop: Self-Reproduction, Evolution and Sex in Cellular Automata. *IEEE Symposium on Artificial Life (ALIFE)*. [doi](https://doi.org/10.1109/alife.2007.367788). **[FICHA]** Citas: 23.
41. Yang, B. (2024). Emergence of Self-Replicating Hierarchical Structures in a Binary Cellular Automaton. *Artificial Life* 31(1), 96-105. [doi](https://doi.org/10.1162/artl_a_00449). **[RESUMEN]** Citas: 19.
42. Hintze, A. y Bohm, C. (2026). Rethinking self-replication: detecting distributed selfhood in the outlier cellular automaton. *npj Complexity* 3(1), 11. [doi](https://doi.org/10.1038/s44260-026-00074-2) · [arXiv](https://arxiv.org/abs/2508.08047). **[EN PARTE: discusión]** Citas: 15.
43. Zaman, L., Meyer, J. R., Devangam, S., Bryson, D. M., Lenski, R. E. y Ofria, C. (2014). Coevolution Drives the Emergence of Complex Traits and Promotes Evolvability. *PLoS Biology* 12(12), e1002023. [doi](https://doi.org/10.1371/journal.pbio.1002023). **[RESUMEN]** Citas: 139.
44. Kelley, D., Hillary, O., Hillman-Emelianoff, E. y otros 6 (2026). Endosymbiotic mutualism can constrain host diversity and evolved complexity. *Actas de ALIFE 2026*. [doi](https://doi.org/10.1162/isal.a.1024). **[RESUMEN]** Citas: 1.
45. Vostinar, A. E., Skocelas, K. G., Lalejini, A. M. y Zaman, L. (2021). Symbiosis in Digital Evolution: Past, Present, and Future. *Frontiers in Ecology and Evolution* 9, 739047. [doi](https://doi.org/10.3389/fevo.2021.739047). **[RESUMEN]** Citas: 14.
46. Sanson, M. y Ferguson, A. J. (2025). A computational baseline for changes in long-term evolvability. *Actas de ALIFE 2025*. [doi](https://doi.org/10.1162/isal.a.895). **[RESUMEN]** Citas: 1.
47. Fernandez De Grado, Q. y Frénoy, A. (2026). Evolution of mutation rates in digital genomes: the roles of genetic drift, mutational supply, and genome size. *bioRxiv*. [doi](https://doi.org/10.64898/2026.07.03.736272). **[RESUMEN]** Citas: 0.
48. Gordon, G., Ferguson, A. J., Dolson, E. L. y Lalejini, A. M. (2025). Environmental connectivity influences long-term evolutionary outcomes. *Actas de ALIFE 2025*. [doi](https://doi.org/10.1162/isal.a.863). **[RESUMEN]** Citas: 1.
49. Chan, B. W.-C. (2019). Lenia: Biology of Artificial Life. *Complex Systems* 28(3), 251-286. [doi](https://doi.org/10.25088/ComplexSystems.28.3.251) · [arXiv](https://arxiv.org/abs/1812.05433). **[RESUMEN]** Citas: 207.
50. Plantec, E., Hamon, G., Etcheverry, M., Chan, B. W.-C., Oudeyer, P.-Y. y Moulin-Frier, C. (2025). Flow-Lenia: Emergent Evolutionary Dynamics in Mass Conservative Continuous Cellular Automata. *Artificial Life* 31(2), 228-248. [doi](https://doi.org/10.1162/artl_a_00471) · [arXiv](https://arxiv.org/abs/2506.08569). **[EN PARTE: discusión]** Citas: 31.
51. Mordvintsev, A., Randazzo, E., Niklasson, E. y Levin, M. G. (2020). Growing Neural Cellular Automata. *Distill* 5(2). [doi](https://doi.org/10.23915/distill.00023). **[RESUMEN]** Citas: 503.
52. Berdica, U., Foerster, J. N., Hutter, F. y Zela, A. (2026). Evolving Many Worlds: Towards Open-Ended Discovery in Petri Dish NCA via Population-Based Training. *Actas de ALIFE 2026*. [doi](https://doi.org/10.1162/isal.a.1015) · [arXiv](https://arxiv.org/abs/2604.11248). **[RESUMEN]** Citas: 1.
53. Tensen, M., Regan, C., Chan, B. W.-C., Oka, M., Stanley, K. O. y Szep, G. (2026). Microcosmos: Reimagining Artificial Life for the GPU Era. *Actas de ALIFE 2026*. [doi](https://doi.org/10.1162/isal.a.1018) · [arXiv](https://arxiv.org/abs/2607.02954). **[EN PARTE: conclusiones]** Citas: 0.
54. Kumar, A., Lu, C., Kirsch, L. y otros 4 (2025). Automating the Search for Artificial Life With Foundation Models. *Artificial Life* 31(3), 368-396. [doi](https://doi.org/10.1162/artl.a.8) · [arXiv](https://arxiv.org/abs/2412.17799). **[EN PARTE: introducción y conclusiones]** Citas: 49.
55. Lehman, J. y Stanley, K. O. (2010). Abandoning Objectives: Evolution Through the Search for Novelty Alone. *Evolutionary Computation* 19(2), 189-223. [doi](https://doi.org/10.1162/evco_a_00025). **[RESUMEN]** Citas: 1497.
56. Faldor, M. y Cully, A. (2024). Toward Artificial Open-Ended Evolution within Lenia using Quality-Diversity. *Actas de ALIFE 2024*. [doi](https://doi.org/10.1162/isal_a_00827) · [arXiv](https://arxiv.org/abs/2406.04235). **[RESUMEN]** Citas: 27.
57. Nisioti, E., Glanois, C., Najarro, E. y otros 7 (2024). From Text to Life: On the Reciprocal Relationship between Artificial Life and Large Language Models. *Actas de ALIFE 2024*. [doi](https://doi.org/10.1162/isal_a_00759) · [arXiv](https://arxiv.org/abs/2407.09502). **[RESUMEN]** Citas: 26.
58. Kumar, A., Boldi, R., Sharma, P. y otros 4 (2026). Digital Red Queen: Adversarial Program Evolution in Core War with LLMs. *Genetic and Evolutionary Computation Conference (GECCO)*, 691-700. [doi](https://doi.org/10.1145/3795095.3805116) · [arXiv](https://arxiv.org/abs/2601.03335). **[EN PARTE: discusión]** Citas: 15.
59. Masumori, A., Doi, I., Maruyama, N., Takata, R. y Ikegami, T. (2026). OpenLife: Toward Open-World Artificial Life with Autonomous LLM Agents. *Actas de ALIFE 2026*. [doi](https://doi.org/10.1162/isal.a.1036) · [arXiv](https://arxiv.org/abs/2606.31046). **[EN PARTE: parte de los resultados]** Citas: 17.
60. Moreno, M. A., Yang, C., Dolson, E. L. y Zaman, L. (2024). Trackable Agent-based Evolution Models at Wafer Scale. *Actas de ALIFE 2024*. [doi](https://doi.org/10.1162/isal_a_00830) · [arXiv](https://arxiv.org/abs/2404.10861). **[EN PARTE: introducción]** Citas: 12.
61. Horiguchi, I. y Sayama, H. (2026). Space-Size-Driven Transition of Evolutionary Dynamics in Structural Cellular Hash Chemistry. *Actas de ALIFE 2026*. [doi](https://doi.org/10.1162/isal.a.976). **[RESUMEN]** Citas: 1.
62. Horiguchi, I. y Sayama, H. (2026). Hash Chemistry: Minimal Models for Evolutionary Growth of Complexity. *arXiv*. [arXiv 2607.28219](https://arxiv.org/abs/2607.28219). **[EN PARTE: introducción y conclusiones]** Citas: 0.
63. Lu, C., Beukman, M., Matthews, M. y Foerster, J. (2024). JaxLife: An Open-Ended Agentic Simulator. *arXiv*. [arXiv 2409.00853](https://arxiv.org/abs/2409.00853). **[EN PARTE: conclusiones]**
64. Hughes, E., Dennis, M., Parker-Holder, J. y otros 5 (2024). Open-Endedness is Essential for Artificial Superhuman Intelligence. *International Conference on Machine Learning*, 20597-20616. [arXiv 2406.04268](https://arxiv.org/abs/2406.04268). **[EN PARTE: la definición]** Citas: 190.
65. Zhang, J., Hu, S., Lu, C., Lange, R. y Clune, J. (2025). Darwin Gödel Machine: Open-Ended Evolution of Self-Improving Agents. *arXiv*. [arXiv 2505.22954](https://arxiv.org/abs/2505.22954). **[FICHA]**
66. Müller, V., Steels, L. y Szathmáry, E. (2026). Evolvable AI: Threats of a new major transition in evolution. *PNAS* 123(17), e2527700123. [doi](https://doi.org/10.1073/pnas.2527700123). **[RESUMEN]** Citas: 51.
67. Sharma, A. S., Czégel, D., Lachmann, M., Kempes, C. P., Walker, S. I. y Cronin, L. (2023). Assembly theory explains and quantifies selection and evolution. *Nature* 622(7982), 321-328. [doi](https://doi.org/10.1038/s41586-023-06600-9). **[RESUMEN]** Citas: 433.
68. Ozelim, L. C. de S. M., Uthamacumaran, A., Abrahão, F. S. y otros 5 (2026). Assembly theory collapses to dictionary compression and is rendered redundant by common statistical algorithms. *npj Complexity* 3(1), 37. [doi](https://doi.org/10.1038/s44260-026-00088-w). **[RESUMEN]** Citas: 23.
69. Gupta, A. y Adami, C. (2026). Can AI Detect Life? Lessons from Artificial Life. *Actas de ALIFE 2026*. [doi](https://doi.org/10.1162/isal.a.987) · [arXiv](https://arxiv.org/abs/2604.11915). **[RESUMEN]** Citas: 0.
70. Moreno, M. A., Papa, S. R. y Dolson, E. L. (2025). Ecology, Spatial Structure, and Selection Pressure Induce Strong Signatures in Phylogenetic Structure. *Artificial Life* 31(2), 129-152. [doi](https://doi.org/10.1162/artl_a_00470). **[RESUMEN]** Citas: 4.
71. Escondo, N. y Ferguson, A. J. (2026). Summarizing Populations: Characterizing the Effects of Sampling in Computational Evolutionary Replay Experiments. *Actas de ALIFE 2026*. [doi](https://doi.org/10.1162/isal.a.1014). **[RESUMEN]** Citas: 1.
72. Bedau, M. A. (2024). Kuhnian Lessons for the Study of Open-Ended Evolution. *Artificial Life* 30(3), 337-344. [doi](https://doi.org/10.1162/artl_a_00428). **[RESUMEN]** Citas: 5.
73. Karelin, G. (2025). The Fermi Paradox in Artificial Life. *Actas de ALIFE 2025*. [doi](https://doi.org/10.1162/isal.a.839). **[RESUMEN]** Citas: 1.
74. Hu, B. A. y Rong, H. (2025). Spore in the Wild: A Case Study of Spore.fun as an Open-Environment Evolution Experiment with Sovereign AI Agents on TEE-Secured Blockchains. *Actas de ALIFE 2025*. [doi](https://doi.org/10.1162/isal.a.838). **[RESUMEN]** Citas: 18.
75. Lehman, J., Clune, J., Misevic, D. y otros 50 (2020). The Surprising Creativity of Digital Evolution: A Collection of Anecdotes from the Evolutionary Computation and Artificial Life Research Communities. *Artificial Life* 26(2), 274-306. [doi](https://doi.org/10.1162/artl_a_00319) · [arXiv](https://arxiv.org/abs/1803.03453). **[RESUMEN]** Citas: 423.
