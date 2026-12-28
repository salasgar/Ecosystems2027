# Bibliografía leída a fondo

*Jornada del 2026-12-26, segunda ola. Leído y redactado por Claude (Opus 5.6). Sin revisar por Juan Luis. Continúa `bibliografia.md`, que solo había comprobado fichas y resúmenes.*

## Resumen: qué cambia respecto al cotejo de la mañana

1. **Se confirma** que Guttenberg y Goldenfeld (2008) es el modelo más parecido. Leído entero: no mide diversidad, no tiene plantas ni cazadores y atacar o defenderse no cuesta nada. No anticipa la puerta trasera.
2. **Se corrige:** el callejón por genes solapados (exp. 18) tiene un precedente directo. Ofria y Adami (1999) ya hablan de corridas atascadas en un «evolutionary dead-end» y de salir duplicando genes. Lo dejan como conjetura; el 18 la comprueba.
3. **Se corrige:** lo que la mañana llamó «casi un callejón» en Wagenaar y Adami (2004) son 3 grupos de clones de 16, que los autores consideran anómalos y **excluyen** del análisis.
4. **Se corrige:** perder una función y recuperarla después ya se vio en Avida, en el linaje que Lenski y otros (2003) siguen paso a paso.
5. **Nuevo, y estrecha la puerta trasera:** que un cambio en lo que se selecciona saque a un gen atascado está demostrado en bacterias (Steinberg y Ostermeier, 2016; de Vos y otros, 2015). No estaban en el cotejo.
6. **Se matiza el 24:** según Xue y Goldenfeld (2017), la coevolución solo salva la diversidad por encima de cierta tasa de mutación. La del 24 se eligió baja, así que puede caer en la zona de extinción.
7. **Se matiza el 22:** el patrón de Marshall no sirve como predicción en contra; una de las explicaciones propuestas es la temperatura (la conozco de segunda mano), y el modelo no la tiene. Smith y Fretwell (1974) sí predicen algo: con menos energía, menos crías, no crías más baratas.
8. **Se matiza el 25:** el gen de «quedarse o irse» ya existe en DISHTINY, y allí aparecen rasgos de grupo aunque agruparse no dé ninguna ventaja.
9. **Característica 1:** en lo leído, la diversidad estable sale de recursos que se agotan **con** coste de ser generalista, o de parásitos. Østman y otros (2014) dan la receta más clara y barata de probar.
10. **El mejor candidato a resultado nuevo sigue siendo la puerta trasera**, pero hay que enunciarlo más estrecho: *un linaje, sin que cambie el ambiente, pasa a otra forma de vida viable; eso deja libre el trozo de cromosoma solapado, y vuelve sin el tope*.
11. **Lo que pedirá un revisor (a):** la réplica en cola (copias sin ataque y con «puerta tapiada», 25 mundos topados), y decir 3 de 4 escapes, no 3 de 3.
12. **(b)** La eficacia de las cazadoras frente a las plantas topadas en el momento del desvío: si crían menos, es un valle, y eso ya está descrito.
13. **(c)** Deshacer las mutaciones clave y repetir desde ahí; y comparar con la tasa de salida directa que da la teoría.
14. **(d)** Que no dependa de cromosomas de 30-40 letras ni de una sola tabla de código.
15. **Límite de este trabajo:** 14 textos leídos enteros o casi, 8 en parte y 17 solo por el resumen o por lo que cuentan otros. Misevic (2010) y Redfield (1997), los del sexo, **no se han podido leer**.

## Cómo leer esto

**Qué he leído de cada uno**, en sentido estricto:

- **[ENTERO]**: todo el texto principal. Si hay material suplementario, no lo he abierto, salvo que lo diga.
- **[EN PARTE]**: se dice qué partes.
- **[RESUMEN]**: solo el resumen de la revista.
- **[SEGUNDA MANO]**: lo que cuenta otro texto o un buscador. No se puede citar sin abrirlo.

«Predice» quiere decir que lo deduzco yo de su modelo, salvo que ponga que lo dicen los autores. «No lo he encontrado» vale para lo leído y unas pocas búsquedas,
no para una revisión sistemática. Los experimentos 22 a 25 y la réplica de la puerta trasera no tenían resultados al escribir esto.

**Cómo salen los métodos ajenos frente a los criterios del proyecto:**

| Trabajo | Réplicas por tratamiento | Control principal |
|---|---|---|
| Guttenberg y Goldenfeld 2008 | promedian varias semillas, no dicen cuántas | ninguno neutro |
| Zaman 2011 y 2014 | 50 | sin parásitos; mutación apagada; parásitos congelados, repetidos o retirados |
| Lenski 2003 | 50 (y 10 en cada uno de 36 ambientes) | premiar solo la función difícil |
| Ofria y Adami 1999 | 100-200 | la misma máquina sin lectura solapada |
| Xue y Goldenfeld 2017 | 100 por tasa de mutación | sin mutación |
| Moreno y Ofria 2022 | 40 | grupos sin ventaja funcional |
| Olson y otros 2015 | 100 | forzados a agruparse, forzados a ir solos |
| Østman 2014 | 20 | paisaje neutro; mutación apagada |
| Herron 2019 (algas vivas) | 5, y 3 de control | sin depredador |
| Ray 1991 | 1 | ninguno estadístico |

Las 8 semillas del proyecto son pocas al lado de las 40-100 habituales en organismos digitales. Lo que el proyecto hace y no he visto en casi ninguno: fijar por escrito criterios y predicciones antes de simular, y llevar
un gen testigo dentro del mismo organismo.

---

## 1. Guttenberg y Goldenfeld: el modelo más parecido (exps. 6, 8 y 18)

### Guttenberg, N. y Goldenfeld, N. (2008). Cascade of complexity in evolving predator-prey dynamics. *Physical Review Letters* 100, 058102. [ENTERO]
Leído en <https://arxiv.org/pdf/0707.4533> (versión 3, 5 páginas).

**Modelo («Foodchain»).**
- Tablero de dos dimensiones; genoma periódico de longitud **fija, 2 048 letras**, con 52 letras posibles.
- 44 letras no hacen nada, 4 son de ataque y 4 de defensa.
- En cada paso, cada organismo intenta comerse a un vecino al azar. Lo consigue si tiene una cadena de ataque que la presa no tiene cubierta con la defensa correspondiente.
- Todos reciben la misma energía por paso. Para criar hacen falta energía y una casilla vacía al lado.
- Mutaciones: cambio de letra y duplicación de un segmento. Se mide la «complejidad»: la cadena funcional más larga.

**Resultados.**
- La complejidad de la defensa sube y luego se satura, y el techo depende del **tamaño del tablero** (de 64 a 512 de lado). De 256 en adelante se gana cada vez menos.
- Bajar la mutación de 0,01 a 0,001 no cambia el techo en los sistemas pequeños y lo sube en los grandes.
- Sin duplicación el crecimiento es logarítmico; con duplicación (0,1), más rápido que logarítmico.
- Las curvas se superponen con los exponentes a = 0,6 ± 0,2 y b = 2 ± 0,1, es decir, lo que cuenta es la población total.
- Los autores reconocen que en su mundo no hay separación entre organismos primitivos y complejos, y que para una jerarquía rica haría falta estructura trófica.

**Parecido y diferencia.** Coinciden el tablero, el cromosoma circular, el vecino al azar y la casilla vacía. En los experimentos 6 y 8 hay además luz, dos maneras de ganarse la vida, un coste (el espacio en el cromosoma) y
niveles con tope (14). En Foodchain atacar no cuesta nada, así que nada premia el desarme; en los nuestros, el coste permite la paz armada.

**Qué predice.** El nivel de defensa al que se llega debería subir con el tablero y bajar con la mutación. Duplicar genes acelera la escalada, lo que va en el sentido de `suma`.

**Qué medir.** El nivel de ataque y de defensa frente al lado del tablero y a la mutación (al menos tres tamaños). El hallazgo 6.9 dice que la paz no depende del tamaño: es otra medida, pero hay que explicar por qué no choca con esto.
Con niveles topados en 14 el proyecto no puede ver complejidad creciente, y conviene decirlo.

**Veredicto.** Carrera de armamentos en tablero con cromosoma: **ya conocida**. Paz armada con coste, y formas de vida: no están aquí.

---

## 2. Sexo en organismos digitales y en bacterias (exp. 23)

**Aviso:** los dos trabajos centrales, Misevic (2010) y Redfield (1997), no se han podido leer. Lo que sigue de ellos sale del resumen.

### Misevic, D., Ofria, C. y Lenski, R. E. (2010). Experiments with digital organisms on the origin and maintenance of sex in changing environments. *Journal of Heredity* 101 (supl. 1), S46-S54. [doi](https://doi.org/10.1093/jhered/esq017) [RESUMEN]
- El sexo domina solo si el ambiente cambia **deprisa y mucho**. Es más fácil que se mantenga a que invada.
- La modularidad y la epistasia del antepasado no influyeron. Los propios autores hablan de apoyo limitado a la hipótesis.
- **Predice para el 23:** con una letra de cambio al año (cambio suave), el sexo no gana. Hay que distinguir **invadir** (empezar siendo raro) de **mantenerse** (empezar siendo mayoría); empezar a medias mezcla las dos preguntas.
- **Medir:** varias velocidades **y** varias magnitudes del cambio; dos frecuencias de partida, por ejemplo 5 % y 95 %.

### Misevic, D., Ofria, C. y Lenski, R. E. (2006). Sexual reproduction reshapes the genetic architecture of digital organisms. *Proceedings of the Royal Society B* 273, 457-464. [doi](https://doi.org/10.1098/rspb.2005.3338) [RESUMEN]
- 200 poblaciones, más de 10 000 generaciones. Con sexo, los genomas son más modulares, con **menos solape** entre genes y epistasia más débil.
- **Predice, y une el 23 con el 18:** con recombinación debería haber menos genes solapados y, por tanto, menos callejones. **Medir** el solape entre genes en los mundos con y sin sexo. No cuesta simulaciones si se guardan los cromosomas.

### Redfield, R. J., Schrag, M. R. y Dean, A. M. (1997). The evolution of bacterial transformation: sex with poor relations. *Genetics* 146, 27-38. [doi](https://doi.org/10.1093/genetics/146.1.27) [RESUMEN]
- Con eficacia lineal la transformación sería neutra si no fuera porque el ADN ajeno convierte a las células en no transformables. Solo compensa con epistasia sinérgica fuerte.
- Tomar ADN de células que murieron por selección es un coste añadido.
- **Confirma** que «el coste que nadie ha escrito» del 23 es **ya conocido**. El segundo coste, el de los donantes peores que la media, se puede medir: comparar la eficacia del donante y la del receptor.

### Szöllősi, G. J., Derényi, I. y Vellai, T. (2006). The maintenance of sex in bacteria is ensured by its potential to reload genes. *Genetics* 174, 2173-2180. [EN PARTE: modelo y resultados completos; no el final de la discusión]
Leído en <https://arxiv.org/pdf/q-bio/0609052>.

- **Modelo:** bacterias con 10 genes para comer 10 alimentos y un gen de transformación. Hay 3 alimentos presentes, que cambian con cierta frecuencia. Muchas poblaciones unidas por migración. El gen de transformación puede borrarse a sí mismo al tomar una copia rota.
- **Resultado:** en una sola población transformarse no sirve de nada, y los autores dicen que coincide con Redfield. Solo se mantiene con **migración débil** y con una frecuencia de cambio **intermedia**: ni muy rápida ni muy lenta. Que se seleccione el genoma corto ensancha esa ventana, pero no es imprescindible.
- **Método:** cálculo casi determinista con un corte para poblaciones pequeñas; no hay réplicas en el sentido habitual.
- **Predice para el 23:** si el ambiente cambia igual en todo el tablero, el sexo pierde. Tendría una oportunidad si **distintas zonas cambian en momentos distintos** y se pueden recuperar genes perdidos que vienen de otra zona.
- **Medir:** añadir una condición con cambio por regiones desfasadas. Es la modificación del 23 que más me convence.

### Descargado y sin leer
Cooper (2007, *PLoS Biology*), sobre recombinación, y Croucher y otros (2016, *PLoS Biology*), sobre la transformación como conflicto dentro del genoma. El segundo toca de lleno el gen que se elimina a sí mismo.

**Veredicto del 23.** El coste oculto es **ya conocido**. Que el sexo no invada con cambio lento sería una **reproducción**. Los cromosomas girados como barrera entre especies no aparecen en nada de lo leído aquí (la mañana cita a Lynch y Force).

---

## 3. Parásitos y hospedadores (exp. 24)

### Zaman, L., Devangam, S. y Ofria, C. (2011). Rapid host-parasite coevolution drives the production and maintenance of diversity in digital organisms. *GECCO'11*, 219-226. [ENTERO]
Leído en <https://groups.csail.mit.edu/EVO-DesignOpt/gecco2011Proceedings/proceedings/p219.pdf>.

**Modelo.**
- Avida; hospedadores de 320 instrucciones y parásitos de 80. Mundo **bien mezclado** de 14 400 casillas y un solo recurso.
- El parásito infecta si comparte **al menos una de nueve tareas lógicas** con el hospedador. Cuenta lo que hacen, no la secuencia.
- Virulencia fija de 0,80. Con 1,0 salen ciclos de presa y depredador; con 0,5, un equilibrio estable.
- Se mide la diversidad de Shannon de las combinaciones de tareas.

**Resultados.** 50 réplicas con parásitos y 50 sin ellos.
- Con parásitos, la diversidad del hospedador es mayor en 1,784 (IC 95 %: 1,506 a 2,063).
- Apagando las mutaciones a mitad y dejando correr otro tanto, sigue siendo mayor en 1,15 (0,933 a 1,434): los parásitos **mantienen** la diversidad, no solo la producen.
- Se quitaron 18 de 100 corridas por perder los parásitos.

**Parecido y diferencia.** La pregunta es la del 24. Cambian tres cosas: allí la infección va por función y no por parecido de secuencia, el mundo está mezclado y no es un tablero, y hay nueve funciones útiles y no una.

**Medir.** Apagar la mutación a mitad de la corrida y ver si la diversidad aguanta. Es barato y separa «producir» de «mantener».

### Zaman, L. y otros (2014). Coevolution drives the emergence of complex traits and promotes evolvability. *PLoS Biology* 12, e1002023. [ENTERO]
Leído en <https://journals.plos.org/plosbiology/article?id=10.1371/journal.pbio.1002023>.

**Modelo.** El mismo, con 500 000 pasos y 50 réplicas; el parásito se lleva el 80 % del tiempo de cálculo.

**Resultados.**
- La función más difícil (EQU) apareció en 17 de 50 poblaciones con parásitos y en 0 de 50 sin ellos.
- Los parásitos acaban **generalistas** (4-5 funciones) y los hospedadores, especialistas.
- Con parásitos **congelados**, el efecto es **intermedio**: más que sin parásitos (p = 0,003) y menos que coevolucionando. Con parásitos repetidos de otra corrida, igual.
- Al «curar» a la población a mitad, pierde complejidad, pero queda por encima de las que nunca tuvieron parásitos (p = 0,002).
- Con parásitos, el antepasado común aparece a una mediana del 3 % del tiempo transcurrido; sin ellos, al 70 %. Los linajes conviven mucho más.

**Qué predice para el 24.**
- El control de parásitos que no mutan **no dará cero**, sino algo intermedio. El criterio tiene que admitirlo.
- Si el umbral de parecido pudiera evolucionar, tendería a relajarse (parásitos generalistas).
- Con solo la fotosíntesis como capacidad útil, el 24 solo puede dar diversidad de secuencias, no de maneras de vivir.

**Medir.** El **tiempo hasta el antepasado común**: no necesita definir especies y es muy distinto con y sin parásitos. Y retirar los parásitos a mitad.

### Xue, C. y Goldenfeld, N. (2017). Coevolution maintains diversity in the stochastic «Kill the Winner» model. *Physical Review Letters* 119, 268101. [ENTERO]
Leído en <https://arxiv.org/pdf/1706.02666>.

- **Modelo:** 10 parejas de bacteria y virus, mundo mezclado, azar demográfico, 100 réplicas por tasa de mutación. Se mide la entropía de Shannon.
- **Resultado:** sin mutación, las cepas se extinguen en cascada. Con mutación hay **tres zonas**: extinción (poca), ganadores que se turnan (media) y convivencia (mucha).
- **Predice para el 24:** la mutación de 0,0005 por letra se eligió baja, y puede caer en la zona de extinción. Encaja con que en los pilotos los parásitos se extingan con umbrales de 0,05 y 0,1, aunque no lo demuestra.
- **Medir:** un barrido de la mutación (tres valores al menos). Si la tanda sale negativa sin ese barrido, solo se puede concluir «con esta mutación».

### Otros
- **Boots, M. y Sasaki, A. (1999)**, *Proceedings of the Royal Society B* 266, 1933-1938. [doi](https://doi.org/10.1098/rspb.1999.0869) [RESUMEN]. En una red, cuanto más local es el contagio, menor virulencia; y sube de golpe al pasar cierta conectividad. El alcance del contagio importa y el 24 lo tiene fijo.
- **Vostinar y otros (2021)**, *Frontiers in Ecology and Evolution* 9, 739047. [EN PARTE: solo los apartados sobre parásitos]. Revisión de simbiosis en evolución digital. Cuenta que Zaman (2018) vio crecer la diversidad sin techo aparente al ampliar a la vez la población y el número de tareas [SEGUNDA MANO], y que Fortuna y otros (2017) obtuvieron menos diversidad al prohibir las mutaciones no adaptativas [SEGUNDA MANO].

**Veredicto del 24.** «Los parásitos aumentan la diversidad» es **ya conocido**, con 50 réplicas. Lo que podría aportar: parecido de **secuencia** en un **tablero**, con el robo como algo que evoluciona. En lo leído no está esa combinación.

---

## 4. Callejones, solapes y la puerta trasera (exp. 18 y artículo; característica 12)

### Ofria, C. y Adami, C. (1999; publicado en 2002). Evolution of genetic organization in digital organisms. [ENTERO]
Leído en <https://arxiv.org/abs/adap-org/9903003>.

**Modelo.** Avida con un segundo hilo de lectura, de modo que el mismo código puede leerse dos veces. 3 600 programas por población, 600 corridas en cuatro grupos (200, 100, 100, y controles con un solo hilo).

**Resultados.**
- La lectura solapada aparece casi enseguida, y desde entonces la adaptación va **más despacio**.
- Las mutaciones neutras son más raras en el código solapado: 0,109 frente a 0,202; 0,197 frente a 0,346; 0,082 frente a 0,145. El cociente es siempre de alrededor de 0,55.
- Hay corridas «stuck in an evolutionary dead-end», que bajan las medias del primer grupo.
- Dicen que estos organismos ganan a corto plazo «mortgaging the future», hipotecando el futuro.
- **Conjeturan** la salida: si baja la carga de mutaciones, el genoma se alarga y los genes solapados se separan, por ejemplo por duplicación. No lo prueban.

**Frente al 18.** Es el precedente más directo y hay que citarlo en primer lugar. El 18 añade lo que ellos no hicieron: dos historias con los **mismos niveles** de partida, una tasa de salida acotada (0 de 20 linajes en 1 400 años de linaje, menos de un 0,21 % al año) y la prueba de que sumar las copias abre la salida (10 de 10).

**Frente a la puerta trasera.** No la anticipan: su salida es mutar menos, no cambiar de forma de vida.

**Predice y medir.** Con menos mutación o cromosomas más largos se debería salir más. Y se puede calcular **la proporción de mutaciones neutras en las letras solapadas y en las que no lo están**, sin simular nada, para compararla con su 0,55.

### Lenski, R. E., Ofria, C., Pennock, R. T. y Adami, C. (2003). The evolutionary origin of complex features. *Nature* 423, 139-144. [ENTERO, sin el material suplementario]
Leído en <https://www.cs.princeton.edu/courses/archive/fall24/cos597C/bib/598-2017/adami03Nature.pdf>.

**Modelo.** Avida, 3 600 organismos en un tablero, genoma circular de longitud variable, nueve funciones lógicas premiadas; se busca la más difícil, EQU. Se guarda la genealogía completa.

**Resultados.**
- EQU aparece en 23 de 50 poblaciones; en 0 de 50 si solo se premia EQU.
- En el linaje que siguen paso a paso, EQU llega en el paso 111: 45 pasos beneficiosos, 48 neutros y 18 perjudiciales. El paso anterior **estropeó otra función** (NAND) y era necesario: al deshacerlo, EQU desaparece.
- NAND se recupera más tarde: desde el genotipo 306 el linaje vuelve a hacer las nueve funciones.
- En 20 de los 23 casos, la mutación que dio EQU hizo perder al menos una función que tenía el progenitor.

**Frente a la puerta trasera.** Es el antecedente más serio de «perder algo, ganar otra cosa y recuperar lo perdido». Diferencias: allí hay un solo oficio, lo que se atraviesa es un paso perjudicial y no hay genes solapados que se liberen. El artículo tiene que citarlo **y** explicar esto.

**Medir.** Copiar su método: en cada escape, **deshacer** la mutación que quitó la fotosíntesis y ver si aun así se llega a la defensa alta. Y clasificar cada paso del linaje como beneficioso, neutro o perjudicial.

### Steinberg, B. y Ostermeier, M. (2016). Environmental changes bridge evolutionary valleys. *Science Advances* 2, e1500921. [ENTERO, salvo el final de los métodos]
Leído en Europe PMC ([PMC4737206](https://europepmc.org/article/PMC/PMC4737206)). **No estaba en el cotejo.**

**Modelo.** Un gen de resistencia a antibióticos (TEM-15) en *E. coli*. Ocho rondas de mutación y selección con cuatro estrategias: seleccionar siempre más resistencia, mantenerla, **bajarla primero** y subirla después, o alternar. Parece haber un experimento por estrategia; no vi réplicas.

**Resultados.**
- La estrategia que empieza seleccionando **poca** resistencia da los mejores genes: 5 de 7 multiplican por ocho la resistencia de la mejor variante conocida.
- Reconstruyen 506 de los 512 intermedios de una de ellas: de 347 616 caminos, solo 16 suben siempre.
- La mutación que abre el camino (F230S) es muy mala al principio: deja la eficacia en 0,09.

**Frente a la puerta trasera.** El principio es el mismo: **durante un tiempo se selecciona otra cosa, y eso deja pasar por donde antes no se podía**. Diferencias: allí el cambio lo impone el investigador desde fuera, y el atasco viene de cómo interactúan las mutaciones dentro de una proteína. En el artículo nadie cambia el ambiente, es el linaje el que cambia de oficio, y el atasco viene de dos genes que comparten letras.

### de Vos, M. G. J., Dawid, A., Sunderlikova, V. y Tans, S. J. (2015). Breaking evolutionary constraint with a tradeoff ratchet. *PNAS* 112, 14906-14911. [doi](https://doi.org/10.1073/pnas.1510282112) [RESUMEN]
En el operón lac de *E. coli*, en cada ambiente fijo todas las trayectorias reconstruidas quedan atrapadas; **alternando los ambientes**, la mejora continúa sin atascarse. Los autores lo proponen como algo general. **No estaba en el cotejo**, y va en la primera página de cualquier artículo sobre la puerta trasera.

### Wagenaar, D. A. y Adami, C. (2004). Influence of chance, history, and adaptation on digital evolution. *Artificial Life* 10, 181-190. [ENTERO]
Leído en <https://authors.library.caltech.edu/13485/1/WAGal04.pdf>.

- **Modelo:** 8 poblaciones evolucionan en cada uno de dos ambientes, y 5 clones de cada una pasan a un tercero. Reparten la variación entre azar, historia y adaptación.
- **Resultado:** en la eficacia pesan más la adaptación y la historia que el azar; la ventaja de la adaptación sobre la historia no es significativa. La longitud del genoma depende del azar y de la historia.
- **Los casos atascados:** 3 de los 16 grupos no aprendieron casi nada. Los autores lo achacan a genomas que «cannot alter their size», los llaman anómalos y los apartan del análisis.
- **Para el proyecto:** es un argumento a favor. Otros vieron callejones y los descartaron como defecto del programa; aquí son el objeto de estudio.

### Bundy, J. N., Ofria, C. y Lenski, R. E. (2021). How the footprint of history shapes the evolution of digital organisms. *bioRxiv* 2021.04.29.442046. [EN PARTE: introducción, diseño, resultados y casi toda la discusión; no los métodos]
- **Modelo:** Avida; 10 poblaciones, tres profundidades de historia (20 000, 100 000 y 500 000 pasos), dos ambientes nuevos y 10 réplicas: 600 poblaciones.
- **Resultado:** si el ambiente nuevo conserva lo que antes se premiaba, una historia larga pesa tanto como la adaptación. Si es del todo distinto, la adaptación gana siempre. La interacción es muy clara (p = 0,002).
- **Para la puerta trasera (deducción mía):** encaja. Lo que borra la historia es un cambio **radical** de lo que se selecciona, como pasar de planta a cazadora.
- **Medir:** cuánto tiempo llevaba topado cada linaje antes de escapar, y si eso cambia la probabilidad.

### Weissman, D. B., Desai, M. M., Fisher, D. S. y Feldman, M. W. (2009). The rate at which asexual populations cross fitness valleys. *Theoretical Population Biology* 75, 286-300. [EN PARTE: introducción, modelo, análisis heurístico y parte de la discusión]
Leído el manuscrito de los autores ([PMC2992471](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC2992471/)).

- Para dos mutaciones, la segunda con ventaja *s*: la tasa de salida es aproximadamente N·μ₀·p₁. Aquí p₁ ≈ √(μ₁s) si el paso intermedio es neutro y p₁ ≈ μ₁s/δ si es perjudicial con coste δ. En poblaciones pequeñas, p₁ ≈ 1/N.
- **Aviso:** el texto extraído había perdido los signos de raíz y los he reconstruido por el razonamiento. Comprobar en el original antes de usar la fórmula.
- **Uso:** calcular la tasa esperada de salida **directa** en el 18 y en la réplica, y compararla con la que pasa por cazadoras. Si salir por la caza no es más frecuente que salir directamente, no hay puerta trasera que contar. La fórmula es para poblaciones mezcladas; en un tablero cambia.

### Solo el resumen
- **Covert, A. W. y otros (2013)**, *PNAS* 110, E3171-E3178. [doi](https://doi.org/10.1073/pnas.1313424110). Si se prohíben las mutaciones perjudiciales, a la larga se llega a menos eficacia. El beneficio desaparece con mucha más o mucha menos mutación. **Medir:** repetir algún mundo topado matando a las crías que pierdan fotosíntesis; se parece a la «puerta tapiada», y conviene decirlo al describirla.
- **Simon-Loriere, E. y otros (2013)**, *Molecular Biology and Evolution* 30, 1916-1928. [doi](https://doi.org/10.1093/molbev/mst094). 117 solapes en 55 virus de ARN: evolucionan más despacio, y menos si el solape está en el extremo. Apoya el 18 con datos reales.
- **Yedid, G., Ofria, C. y Lenski, R. E. (2008)**, *Journal of Evolutionary Biology* 21, 1335-1357. [doi](https://doi.org/10.1111/j.1420-9101.2008.01564.x). Pérdida y **nueva aparición** de EQU tras una extinción masiva en Avida; depende de factores históricos, genómicos y ecológicos. **No estaba en el cotejo** y es de cita obligada en la característica 12.
- **Kirsch, O. y otros (2026)**, *The fitness landscape of overlapping genes*, [arXiv 2604.00602](https://arxiv.org/abs/2604.00602). Con proteínas reales calculadas por ordenador: el solape obliga a un compromiso entre los dos genes, pero hay redes de mutaciones casi neutras que conectan soluciones, y **el código genético natural es especialmente apto** para solapar. Toca la duda del 18 sobre las tablas de código: también allí importa el código. **No estaba en el cotejo.**

### Veredicto

| Afirmación | Estado |
|---|---|
| Los genes solapados frenan la evolución y dejan callejones | **Ya conocido** (Ofria y Adami; Simon-Loriere) |
| Duplicar abre la salida | **Conjeturado** en 1999 para Avida; el 18 lo comprueba con control |
| Una función perdida puede volver | **Ya conocido** (Lenski 2003, Yedid 2008) |
| Cambiar lo que se selecciona saca de un atasco | **Ya conocido**, con el cambio impuesto desde fuera |
| Un linaje sale de un tope por solape cambiando de oficio, en un mundo que no cambia, y vuelve a su oficio | **Posiblemente nuevo** |
| Tasa de salida de un callejón con dos historias de los mismos niveles | **Posiblemente nuevo** como medida; esperable como resultado |

---

## 5. Crías baratas o caras y latitud (exp. 22)

### Smith, C. C. y Fretwell, S. D. (1974). The optimal balance between size and number of offspring. *The American Naturalist* 108, 499-506. [ENTERO]
Leído en Zenodo (<https://zenodo.org/records/13532619>).

- **Modelo:** gráfico y analítico, sin simulación. Una madre reparte una energía fija entre crías; la eficacia de cada cría crece con lo que recibe, cada vez menos.
- **Resultado:** el gasto óptimo por cría es el que hace máximo el cociente entre eficacia de la cría y gasto. **No depende de la energía total** de la madre, que solo decide cuántas crías hay. Es una consecuencia directa de sus ecuaciones.
- **Predice para el 22:** que en el polo haya menos luz **no basta** para abaratar ni encarecer las crías; solo habrá menos. El gasto cambia si cambia la curva de supervivencia de la cría según su reserva: por ejemplo, si el invierno mata a las que nacen con poca.
- **Medir:** esa curva, por bandas de latitud. Es la medida que convierte el 22 en una prueba de una teoría y no solo en una correlación. Se saca de los nacimientos y muertes de la propia corrida.
- **Límite:** supone que criar ahora no afecta a la madre después y que no hay competencia entre hermanos. En un tablero con crías al lado, lo segundo falla.

### Marshall, D. J. y otros (2018). [doi](https://doi.org/10.1111/1365-2435.13099) [RESUMEN]
- Crías mayores al alejarse del ecuador en peces, anfibios, invertebrados y aves; menores en plantas y tortugas. Los autores plantean la hipótesis de la «ventana de desarrollo».
- Un buscador resume otro trabajo, Pettersen y otros (2019, *Ecology Letters*), así: 72 especies de sangre fría tienen crías mayores a menos temperatura porque el frío alarga el desarrollo más de lo que baja el metabolismo [SEGUNDA MANO].
- **Corrección a la mañana:** si la causa es esa, el 22 no la tiene, porque no hay temperatura ni desarrollo. Que salga lo mismo o lo contrario **no confirma ni contradice** a Marshall. La ficha debería decirlo así.

**Veredicto del 22.** Ninguna afirmación queda contradicha. La idea de las notas (en el polo mueren todos cada invierno y lo seleccionado se pierde) no aparece en lo leído, y se comprueba siguiendo linajes.

---

## 6. Vivir en grupo (exp. 25)

### Herron, M. D. y otros (2019). De novo origins of multicellularity in response to predation. *Scientific Reports* 9, 2328. [ENTERO]
Leído en Europe PMC ([PMC6382799](https://europepmc.org/article/PMC/PMC6382799)).

- **Modelo:** el alga *Chlamydomonas* con el depredador *Paramecium*; 5 poblaciones con depredador y 3 sin él, unas 750 generaciones.
- **Resultado:** aparecen formas pluricelulares en **2 de 5**, y en 0 de 3 controles. Siguen siendo estables tras cuatro años sin depredador. A las unicelulares se las comen unas 2,5 veces más (F₁,₂₂ = 7,37; p = 0,013).
- Los autores subrayan que el azar pesa mucho.
- **Predice para el 25:** con ventaja pequeña, el apego subirá solo en **parte de las semillas**. Hay que dar cuántas, no solo la media: una media de 0,5 puede ser la mitad de las semillas en 1.
- **Medir:** quitar los ataques al final y ver si el apego se mantiene.
- **Diferencia:** allí el grupo protege por tamaño (no cabe en la boca del depredador); en el 25, porque los pegados se defienden juntos.

### Moreno, M. A. y Ofria, C. (2022). Exploring evolved multicellular life histories in an open-ended digital evolution system. *Frontiers in Ecology and Evolution* 10, 750837. [ENTERO, salvo algún apartado final y el material suplementario]
Leído en <https://www.frontiersin.org/articles/10.3389/fevo.2022.750837/pdf>.

- **Modelo (DISHTINY):** tablero de 60 × 60 sin bordes. Al nacer, la cría se queda en el grupo o sale de él. Las células reconocen a sus parientes, comparten recursos, se mandan mensajes y pueden suicidarse. 4 tratamientos con 40 réplicas.
- **Resultado:** en todos, menos reproducción en el interior del grupo y más reparto con los parientes (IC 95 % sin solaparse), **también cuando agruparse no da ninguna ventaja**.
- Comprueban cada rasgo quitándolo y haciendo **competir** a las dos versiones: 20 de 20 en varios casos.
- **Predice para el 25:** el apego puede subir por pura cercanía entre parientes, sin defensa compartida. El testigo de `apego` es imprescindible, y también la condición sin defensa.
- **Medir:** la reproducción en el interior y en el borde del grupo, y una competición directa entre el apego evolucionado y apego = 0.

### Olson, R. S., Haley, P. B., Dyer, F. C. y Adami, C. (2015). Exploring the evolution of a trade-off between vigilance and foraging in group-living organisms. *Royal Society Open Science* 2, 150135. [doi](https://doi.org/10.1098/rsos.150135) [ENTERO, sin la última página]
Leído en <https://arxiv.org/pdf/1408.1906>. Es la prepublicación de 2014; la versión final puede cambiar algo. **No estaba en el cotejo.**

- **Modelo:** presas que en cada momento comen o vigilan, solas o en grupo. Se controla el efecto de dilución. 100 réplicas, 2 500 generaciones.
- **Resultado:** la vigilancia compartida basta para que se agrupen si agruparse es gratis. Con un **coste pequeño** por estar en grupo, solo se agrupan si son parientes **y** crían una sola vez al final de su vida.
- En grupos sin parentesco aparecen los que se aprovechan y no vigilan.
- **Predice para el 25:** el parentesco lo tiene a favor, porque las crías nacen pegadas a la madre. En contra tiene que se cría varias veces y que estar pegado cuesta casillas libres.
- **Medir:** el parentesco entre pegados y cuántos se benefician con un apego propio bajo.

### Otros
- **Goldsby, H. J. y otros (2014)**, *PLoS Biology* 12, e1001858. [EN PARTE: introducción y modelo]. Parte de organismos ya pluricelulares: no trata del origen del grupo.
- **Boraas, M. E. y otros (1998)**, *Evolutionary Ecology* 12, 153-164. [SEGUNDA MANO]. Según Herron y otros, el alga *Chlorella* formó colonias en menos de 100 generaciones ante un depredador, en torno al 70 % de las veces.
- **Ratcliff, W. C. y otros (2012)**, *PNAS* 109, 1595-1600. [doi](https://doi.org/10.1073/pnas.1115323109) [RESUMEN]. Levaduras seleccionadas por hundirse deprisa: racimos, con crías pluricelulares, fase juvenil y muerte celular programada. Según Herron y otros, en todas las poblaciones. Con ventaja fuerte salen todas; con la de la depredación, no.

**Veredicto del 25.** El gen de quedarse o irse y el agrupamiento como defensa son **ya conocidos**. Un umbral de la ventaja, medido entre 3 % y 10 %, sería una **medida propia**. No la he visto en lo leído.

---

## 7. Biodiversidad: qué consiguieron otros y en qué fallaron (característica 1)

### Ray, T. S. (1991). An approach to the synthesis of life. *Artificial Life II*, 371-408. [EN PARTE: resultados, diversidad, ecología y discusión; el texto escaneado se lee mal]
Leído en <https://tomray.me/pubs/alife2/Ray1991AnApproachToTheSynthesisOfLife.pdf>.

- **Modelo (Tierra):** programas que se copian en una memoria de 60 000 instrucciones, a partir de uno de 80.
- **Resultado:** aparecen solos parásitos, hospedadores inmunes, parásitos de parásitos y tramposos. Se guardaron más de 29 000 genotipos de más de 300 tamaños.
- **El experimento que más interesa:** 20 clases de hospedador compitiendo sin mutación. Sin parásito quedan las 8 más pequeñas; con él, 16 clases contando al parásito. Es **una corrida de cada**, sin estadística.
- **En qué falla:** cuenta la diversidad por el **tamaño** del programa, no por la forma de vivir. Los hiperparásitos llegaron a eliminar a los parásitos y a dejar una población uniforme. Hubo épocas largas sin cambios.

### Østman, B., Lin, R. y Adami, C. (2014). Trade-offs drive resource specialization and the gradual establishment of ecotypes. *BMC Evolutionary Biology* 14, 113. [doi](https://doi.org/10.1186/1471-2148-14-113) [ENTERO]
Leído en <https://arxiv.org/pdf/1310.8634>. **No estaba en el cotejo, y es lo más útil que he encontrado para la característica 1.**

**Modelo.** 1 000 organismos asexuales, sin espacio, con 9 recursos que entran a ritmo constante y **se agotan** al consumirse. Cada organismo tiene una afinidad por cada recurso; tener afinidades altas, o muchas, cuesta. El 70 % de las mutaciones anula una afinidad. 20 réplicas.

**Resultados.**
- Con muchos recursos, un solo tipo generalista. Con pocos, varios especialistas.
- Con coste alto y poca entrada, 8,90 ± 0,31 tipos para 9 recursos, casi uno por recurso. Con coste medio, 4,40 ± 0,50.
- Con entrada abundante, 1,20 ± 0,41 tipos aunque el coste sea alto.
- Si las mutaciones no pueden anular una afinidad de golpe, bajan a unos 2,6. Con 100 organismos en vez de 1 000, a entre 1 y 1,6.
- Cuentan los tipos **apagando la mutación** y viendo cuáles siguen conviviendo.

**Qué predice.** Para tener varias formas de vida en un tablero uniforme hacen falta **las tres cosas**: varios recursos que se agoten, escasez y coste de ser generalista. Los experimentos 6 y 8 tienen luz que no se agota y un coste débil (espacio en el cromosoma), y dan un tipo dominante. Es lo que se esperaría.

### Chow y otros (2004), leído a través de Olson, R. S. y otros (2013). Evolved digital ecosystems: dynamic steady state, not optimal fixed point. *ECAL 2013*. [EN PARTE: hasta la mitad de los resultados]
Leído en <https://randalolson.com/assets/2013/07/Olson-Evolved-digital-ecosystems-Dynamic-steady-state-not-optimal-fixed-point-2013.pdf>. De Chow (*Science* 305, 84-86) solo he leído el resumen.

- **Modelo:** Avida mezclado, 3 000 organismos, 9 recursos que se agotan; usa los ajustes de Chow. 100 réplicas.
- **Resultado:** **3,55 ± 0,22 especies**. Tras reducir la población incluso a un solo organismo, vuelve el mismo número: las especies son otras, los recursos usados son los mismos.
- **Cómo cuentan especies:** por distancia genealógica, con un umbral ajustado en corridas de recurso ilimitado, donde se sabe que hay una sola. Es una calibración que el proyecto puede copiar.
- Según Chow, la riqueza es máxima con productividad intermedia; en Østman no baja con poca.

### Dolson, E. L. y otros (2019). The MODES toolbox. *Artificial Life* 25, 50-73. [EN PARTE: los experimentos en Avida, los resultados y las conclusiones; no la introducción ni la definición detallada de las medidas]
Leído en <https://par.nsf.gov/servlets/purl/10104628>.

- **Qué es:** cuatro medidas (cambio, novedad, complejidad y ecología) que solo cuentan los linajes que **persisten** un tiempo mínimo. Recomiendan que ese tiempo sea del orden de la población.
- **Resultado en Avida (30 réplicas):** la novedad va bajando poco a poco; la complejidad sigue subiendo si hay tareas; la **ecología es baja en todas las condiciones**, porque esos ambientes tienen un solo oficio.
- En el otro sistema que prueban, premiar al raro es lo único que produce ecología de forma fiable, y a cambio baja la complejidad.
- **Para el proyecto:** Avida sin recursos agotables tampoco da diversidad. El resultado negativo de la característica 1 está en buena compañía.

### Packard, N. y otros (2019). An overview of open-ended evolution. *Artificial Life* 25, 93-103. [ENTERO, salvo la última página]
Leído en <https://arxiv.org/pdf/1909.04430>.

- Reconocen que la evolución sin techo sigue fuera del alcance de los modelos actuales y que no se entiende bien qué la produce.
- Recogen la idea de Hintze de que la diversidad puede ser trivial: muchas cosas distintas que estadísticamente son lo mismo. Respalda la distinción del proyecto entre **cromosomas distintos y formas de vida distintas**.

### Pista por abrir
**Shao, J. y Ray, T. S. (2010)**, *Maintenance of species diversity by predation in the Tierra system*, *Artificial Life XII*, 533-540. [SEGUNDA MANO]. Al parecer, los depredadores mantienen varias presas si atacan más a la abundante, y no si atacan en proporción. Los del proyecto atacan a un vecino al azar, es decir, **en proporción**. Si se confirma, explicaría por qué la depredación no da diversidad en el 6 y el 8. Es la lectura pendiente que más cambiaría cosas.

**Veredicto de la característica 1.** Lo que ha salido (un tipo dominante en tablero uniforme, especialistas con tóxicos repartidos en manchas) es **lo esperable**. Nada queda contradicho.

---

## 8. Qué convendría añadir, por experimento

Ordenado por lo que aporta frente a lo que cuesta.

**Sin simular más (análisis de lo ya guardado o de lo que está en cola):**
1. **Artículo y réplica:** cuántas crías tienen las cazadoras y las plantas topadas en el momento del desvío. Decide si es otro oficio o un valle.
2. **18:** proporción de mutaciones neutras en letras solapadas y no solapadas, frente al 0,55 de Ofria y Adami.
3. **18 y réplica:** tasa de salida directa esperada según Weissman y otros, frente a la observada.
4. **24:** tiempo hasta el antepasado común, con parásitos y sin ellos.
5. **22:** curva de supervivencia de la cría según su reserva al nacer, por latitud.
6. **25:** en cuántas semillas sube el apego, además de la media; parentesco entre pegados.
7. **23:** solape entre genes con sexo y sin él.

**Con simulaciones cortas a partir de estados guardados:**
1. **Réplica:** deshacer la mutación que quitó la fotosíntesis y repetir.
2. **24:** apagar la mutación a mitad, y retirar los parásitos a mitad.
3. **25:** retirar los ataques al final; competición del apego evolucionado contra apego = 0.
4. **Biodiversidad, siempre:** contar formas de vida apagando la mutación y viendo cuáles siguen conviviendo.

**Con experimentos nuevos:**
1. **Característica 1:** varios recursos que se agotan, tres niveles de abundancia y coste de ser generalista (alto y cero). Predicción de Østman: varios tipos solo con escasez **y** coste. Los experimentos 26 a 28 ya traen recursos nuevos; quizá baste con añadirles el coste.
2. **Depredador que prefiere a la presa abundante** frente a depredador al azar, después de leer a Shao y Ray.
3. **24:** barrido de la mutación de parásito y hospedador.
4. **23:** ambiente que cambia por zonas y a destiempo.

## Lecturas pendientes

**No conseguidas** (la web rechaza las descargas automáticas, es de pago o falló la conexión). Con acceso de una biblioteca universitaria se abren casi todas:

| Trabajo | Qué pasó | Por qué importa |
|---|---|---|
| Misevic, Ofria y Lenski (2010), *J. Heredity* | sin texto completo accesible | **La primera.** Antes de escribir los resultados del 23 |
| Redfield, Schrag y Dean (1997), *Genetics* | sin texto completo accesible | El coste oculto del 23 |
| de Vos y otros (2015), *PNAS* | texto no disponible para descarga | Lo más cercano al principio de la puerta trasera |
| Shao y Ray (2010), *ALife XII* | solo un resumen de buscador; la [tesis de Shao](https://shareok.org/handle/11244/319169) rechaza la descarga automática | Característica 1 |
| Chow y otros (2004), *Science* | de pago; la [tesis de Chow](https://thesis.library.caltech.edu/2478/1/thesis.pdf) falló dos veces al descargar | Característica 1 |
| Yedid, Ofria y Lenski (2008), *J. Evol. Biol.* | sin texto completo accesible | Perder y recuperar una función |
| Covert y otros (2013), *PNAS* | sin texto completo accesible | Se parece a la «puerta tapiada» |
| Misevic y otros (2006), *Proc. R. Soc. B* | sin texto completo accesible | Sexo y solape de genes |
| Simon-Loriere y otros (2013), *Mol. Biol. Evol.* | sin texto completo accesible | Solapes en virus |
| Marshall y otros (2018); Pettersen y otros (2019) | sin texto completo accesible; el segundo, sin buscar a fondo | Exp. 22 |
| Boraas y otros (1998); Ratcliff y otros (2012) | sin texto completo accesible | Exp. 25 |
| Boots y Sasaki (1999), *Proc. R. Soc. B* | sin texto completo accesible | Alcance del contagio, exp. 24 |
| Biswas y otros (2014), *ALIFE 14* | no encontrado | Agrupamiento de presas en Avida, exp. 25 |

**Abiertas y sin leer, por falta de tiempo:** Kirsch y otros (2026, arXiv) para las tablas de código del 18; Croucher y otros (2016) y Cooper (2007) para el 23; Yedid y otros (2012, *PLoS ONE*) sobre extinciones en Avida; el resto de Goldsby y otros (2014) y de Vostinar y otros (2021); y los materiales suplementarios de Lenski (2003), Zaman (2014), Xue (2017) y Moreno (2022).
