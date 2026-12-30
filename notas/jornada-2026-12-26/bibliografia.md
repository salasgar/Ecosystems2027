# Qué se sabe ya: los hallazgos y los experimentos en marcha, frente a la bibliografía

*Encargo de la jornada del 2026-12-26. Buscado y redactado por Claude (Opus 5.6). Sin revisar por Juan Luis.*

## Resumen de una página

**Lo principal.** Casi todos los fenómenos que han salido tienen un antecedente conocido, y en varios casos muy cercano. Eso
no quita valor a los experimentos, pero cambia lo que se puede decir de ellos: «lo reproducimos con reglas más sencillas y
con controles», no «lo hemos descubierto». Lo que puede tener interés propio son cuatro cosas concretas (abajo).

**Es conocido, y hay que decirlo así:**

- **La vida que se enciende a partir de genomas al azar (exp. 8).** Se ha hecho en Avida, con recuentos exhaustivos.
- **El coste del gen del sexo que «nadie ha escrito» (exp. 23).** Lo describieron Redfield y otros en 1997 para bacterias: quien
  toma ADN ajeno puede recibir la versión del gen que le quita esa capacidad. Y el experimento casi entero, con ambiente que
  cambia, lo hicieron Misevic, Ofria y Lenski (2010) con organismos digitales.
- **Las letras de más que no desaparecen (exp. 19).** El motivo que se propone en la ficha tiene nombre desde 2022:
  *border-induced selection*, selección inducida por el borde.
- **Los mismos genes en sitios distintos como barrera entre especies (exp. 23).** Modelo de Lynch y Force (2000) y un caso real en
  moscas (Masly y otros, 2006).
- **Pocas formas de transición porque la población que cambia es pequeña (exp. 21).** Es, en lo esencial, la explicación de Simpson
  (1944) y la de Eldredge y Gould (1972).
- **Moverse no compensa en un ambiente estable y sí en uno que se vacía (exps. 1-3).** Teoría clásica de la dispersión.

**Puede ser nuevo o poco habitual (no lo he encontrado, que no es lo mismo que «no existe»):**

1. **La puerta trasera:** plantas que escapan de un tope impuesto por genes solapados pasando por una etapa de cazadoras
   (artículo «Callejones con puerta trasera»). Las piezas son conocidas; la combinación, con la genealogía completa, no la he visto.
2. **El reparto exacto de la escasez de fósiles** en población, mortalidad y duración (exp. 21). La idea es vieja; la cuenta, no la he encontrado.
3. **El mapa completo de una familia determinista de presa y depredador** construida sobre el Juego de la Vida (exp. 20).
4. **Que heredar el rumbo se seleccione solo si hay estaciones** (hallazgos 18 y 22). Resultado pequeño, pero limpio y con su control.

**El trabajo más parecido a Ecosystems2027 que he encontrado** no estaba en la lista de partida: Guttenberg y Goldenfeld (2008). Tablero
de dos dimensiones, un cromosoma circular de letras, ataque y defensa leídos de él, se ataca a un vecino al azar y para criar hace
falta una casilla vacía al lado. Cualquier artículo sobre los experimentos 6, 8 o 18 tiene que citarlo y explicar en qué se diferencia.

**Un aviso para el experimento 22.** La hipótesis (crías más baratas hacia el polo) va en el sentido de las plantas y las tortugas, y en
**contra** de lo que se ve en peces, anfibios, invertebrados y aves (Marshall y otros, 2018). Las dos salidas tienen precedente.

**Qué leer primero, por este orden:**

1. Guttenberg y Goldenfeld (2008), gratis en [arXiv](https://arxiv.org/abs/0707.4533).
2. Misevic, Ofria y Lenski (2010), antes de escribir los resultados del 23.
3. Loewenthal y otros (2022), acceso libre, para el 19. Es un modelo matemático, así que te quedará cerca.
4. Wagenaar y Adami (2004) y Covert y otros (2013), para el 18 y el artículo de los callejones.
5. Blount, Lenski y Losos (2018), una revisión sobre contingencia que sirve de introducción a toda la característica 12.

## Cómo leer este documento

Cada apartado lleva: **(a)** lo conocido más cercano, **(b)** en qué se diferencia lo nuestro, **(c)** qué habría que medir para una comparación
seria y **(d)** si hay algo que destacar. Los experimentos 18 y 20 a 24 no tenían resultados al escribir esto: se coteja el diseño.

**Las citas.** Autores, año, título y revista de todas están comprobados hoy en Crossref, Europe PMC, arXiv o la página de la editorial,
salvo donde pone «sin comprobar». Detrás de cada una:

- **[R]**: he leído el resumen (o parte del texto). Lo que se dice de ella sale de ahí.
- **[F]**: solo he comprobado la ficha. Lo que se dice de su contenido es **de memoria** y hay que confirmarlo antes de citarla.

No he leído ningún artículo entero (de Guttenberg y Goldenfeld, además del resumen, una síntesis automática del texto completo). **Ninguna de estas citas debería ir a un artículo sin abrirla antes.** Y «no lo he encontrado» quiere
decir en una sesión de búsquedas, no tras una revisión sistemática.

---

## 1. Dispersión y movimiento (experimentos 1, 2 y 3; característica 10)

**(a) Lo conocido.**
- *Hallazgos 1-7: se selecciona no moverse.* Hastings (1983) preguntó si basta con que el ambiente varíe de un sitio a otro para que se
  seleccione dispersarse. La respuesta que se le atribuye es que no: si cada sitio es siempre igual, moverse a ciegas lleva de media a
  sitios peores. Con costes o sin ellos, es la explicación natural del hallazgo 5 (moverse perjudica aunque sea gratis).
- *La excepción que hay que tener en cuenta:* Hamilton y May (1977) mostraron que puede compensar dispersarse incluso en un hábitat estable y
  aunque muchos mueran al hacerlo, porque quedarse es competir con los propios parientes.
- *Hallazgos 8-15 y 22: con estaciones, compensa.* McPeek y Holt (1992) encuentran que la dispersión se favorece cuando el
  ambiente varía en el espacio y en el tiempo. Schreiber y Li (2011) lo **demuestran** como teorema para ambientes
  periódicos: justo el caso de medio tablero que se vacía cada invierno.
- *Hallazgo 12: ganan los que van en línea recta.* Barton y otros (2009) dejaron evolucionar la forma de andar en un paisaje con
  manchas: «siempre evolucionaron» caminos muy rectos, y más rectos cuanto más costaba dispersarse.
- *Hallazgo 13: lo deciden los pocos que llegan lejos.* Es la idea central de los modelos de invasión con colas largas (Kot y otros, 1996).
- *Hallazgos 16-22: el rumbo heredado.* En aves existe: Helbig (1991) cruzó currucas capirotadas que migran al sudeste con otras que migran
  al sudoeste, y el rumbo se hereda. En los frentes de expansión se seleccionan los que más corren (Phillips y otros, 2006, con sapos).

**(b) La diferencia.** Los experimentos 1 y 2 son, en lo cualitativo, **reproducciones**. Lo propio del 3 es que lo que evoluciona no es
cuánto se mueve uno ni lo recto que va, sino **la probabilidad de heredar el rumbo del progenitor**, un gen de «memoria entre
generaciones». No he encontrado un modelo que estudie eso. Lo nuestro no distingue dispersión de la cría y movimiento del
adulto, que en la teoría van separados.

**(c) Qué medir.** 1) El rumbo respecto al polo más cercano, por estación (ya está en las preguntas abiertas): si se hereda porque
apunta a tierra libre, tiene que verse ahí. 2) Que la fidelidad dependa de lo deprisa que se vacía la tierra: cambiar la inclinación en
varios pasos, no solo sí o no. 3) El parentesco entre vecinos, para saber si el efecto de Hamilton y May está presente.

**(d) Para destacar.** Los hallazgos 18 y 22 juntos: el mismo gen sube con estaciones y baja sin ellas, en todas las latitudes. Hay
control y varias semillas. Daría para una nota corta, no para un artículo largo, mientras no se sepa por qué ocurre.

**Referencias**
- Hastings, A. (1983). Can spatial variation alone lead to selection for dispersal? *Theoretical Population Biology* 24, 244-251. [doi](https://doi.org/10.1016/0040-5809(83)90027-8) [F]
- Hamilton, W. D. y May, R. M. (1977). Dispersal in stable habitats. *Nature* 269, 578-581. [doi](https://doi.org/10.1038/269578a0) [F]
- McPeek, M. A. y Holt, R. D. (1992). The evolution of dispersal in spatially and temporally varying environments. *The American Naturalist* 140, 1010-1027. [doi](https://doi.org/10.1086/285453) [R, en parte]
- Schreiber, S. J. y Li, C.-K. (2011). Evolution of unconditional dispersal in periodic environments. *Journal of Biological Dynamics* 5, 120-134. [doi](https://doi.org/10.1080/17513758.2010.525667) [R]. Altenberg publicó en 2016 un comentario sobre la notación de la demostración, que llama «intrascendente» a los errores: [doi](https://doi.org/10.1080/17513758.2016.1188221) [R]
- Barton, K. A., Phillips, B. L., Morales, J. M. y Travis, J. M. J. (2009). The evolution of an «intelligent» dispersal strategy: biased, correlated random walks in patchy landscapes. *Oikos* 118, 309-319. [doi](https://doi.org/10.1111/j.1600-0706.2008.16936.x) [R]
- Kot, M., Lewis, M. A. y van den Driessche, P. (1996). Dispersal data and the spread of invading organisms. *Ecology* 77, 2027-2042. [doi](https://doi.org/10.2307/2265698) [F]
- Helbig, A. J. (1991). Inheritance of migratory direction in a bird species: a cross-breeding experiment with SE- and SW-migrating blackcaps (*Sylvia atricapilla*). *Behavioral Ecology and Sociobiology* 28, 9-12. [doi](https://doi.org/10.1007/BF00172133) [R]
- Phillips, B. L., Brown, G. P., Webb, J. K. y Shine, R. (2006). Invasion and the evolution of speed in toads. *Nature* 439, 803. [doi](https://doi.org/10.1038/439803a) [F]

## 2. Plantas, herbívoros y carnívoros (experimento 4; característica 6)

**(a) Lo conocido.**
- *4.5, con carnívoros hay más plantas:* es una **cascada trófica**. La idea viene de Hairston, Smith y Slobodkin (1960).
- *4.4, la luz de más se la llevan los carnívoros:* lo predice la teoría de Oksanen y otros (1981). Al enriquecer una cadena de tres
  niveles crecen el primero y el tercero, y el de en medio apenas cambia. Aquí los herbívoros pasan de 91 a 111 y los carnívoros de 52 a 129.
- *4.2, más luz y se extinguen los herbívoros:* es compatible con la **paradoja del enriquecimiento** de Rosenzweig (1971).
- *4.3, con carnívoros se oscila más:* también lo esperable en modelos de presa y depredador.
- *4.1:* que un depredador estabilice o no depende del modelo. No hay una ley general que contradiga el resultado.

**(b) La diferencia.** Ninguna de fondo: es una **reproducción**, con la ventaja de que hay parejas de mundos con la misma siembra.

**(c) Qué medir.** Para llamar a 4.2 paradoja del enriquecimiento hay que subir la luz poco a poco con todo lo demás fijo y ver que la
**amplitud** crece hasta la extinción. Con un solo punto (luz 3,6 con día y noche) no se separa del efecto del día y la noche.

**(d) Para destacar.** 4.4 y 4.5 son una buena comprobación de que el simulador es razonable. Conviene presentarlos así.

**Referencias**
- Hairston, N. G., Smith, F. E. y Slobodkin, L. B. (1960). Community structure, population control, and competition. *The American Naturalist* 94, 421-425. [doi](https://doi.org/10.1086/282146) [F]
- Oksanen, L., Fretwell, S. D., Arruda, J. y Niemelä, P. (1981). Exploitation ecosystems in gradients of primary productivity. *The American Naturalist* 118, 240-261. [doi](https://doi.org/10.1086/283817) [F]
- Rosenzweig, M. L. (1971). Paradox of enrichment: destabilization of exploitation ecosystems in ecological time. *Science* 171, 385-387. [doi](https://doi.org/10.1126/science.171.3969.385) [F]

## 3. Ataque, defensa y paz armada (experimento 6 y segunda parte del 8; características 1 y D)

**(a) Lo conocido.**
- *El modelo más cercano:* **Guttenberg y Goldenfeld (2008)**. Organismos en un tablero, con un genoma circular de 2 048 letras; unas dan ataque
  y otras defensa; cada uno intenta comerse a un vecino al azar y se queda con parte de su energía; para criar hace falta una casilla vacía
  al lado. La complejidad de ataque y defensa crece y luego se satura, según la tasa de mutación y el tamaño del tablero.
- *6.1 y 6.2, la paz armada:* Dieckmann, Marrow y Law (1995) demuestran que la coevolución de presa y depredador puede acabar de tres
  maneras: el depredador **se extingue**, los dos conviven con rasgos fijos, o los rasgos dan vueltas sin parar (la Reina Roja). Los ciclos
  piden una eficacia intermedia del depredador. La paz armada se parece a la primera salida. La Reina Roja es de Van Valen (1973).
- *6.10, la carrera de tamaño sin techo:* es del tipo de la carrera de los árboles por la altura (Falster y Westoby, 2003): crecer solo
  sirve para estar por encima del vecino, y se para cuando el coste iguala la ventaja.
- *6.11, el umbral de parentesco:* muy cerca de Riolo, Cohen y Axelrod (2001), donde cada uno ayuda a quien se le parece más que una
  **tolerancia** heredable. Clune y otros (2011) lo hicieron con organismos digitales y comparan ayudar a parientes, a parecidos y a portadores
  del gen. Detrás está Hamilton (1964). Y Taylor (1992): si los parientes viven juntos, también compiten entre ellos, y eso puede anular la
  ventaja de ayudarlos.
- *8.18, el linaje que se come a todos y muere de hambre:* la teoría lo llama **suicidio evolutivo** (Parvinen, 2005; Vitale y Kisdi, 2019).

**(b) La diferencia.** En casi toda esa bibliografía presa y depredador son **dos especies dadas**. Aquí todos tienen las mismas reglas y
cualquiera puede ser planta o cazador, así que lo que se apaga no es una especie sino una manera de vivir. Frente a Guttenberg y Goldenfeld,
donde la energía llega a todos por igual, aquí hay que renunciar a algo (fotosíntesis o sitio en el cromosoma) para atacar. Esa renuncia es lo nuestro.

**(c) Qué medir.** 1) El mapa de los tres finales de Dieckmann y otros: variar `aprovechamientoPresa` y la frecuencia de ataque y buscar los
ciclos en un valor intermedio. Es la comparación más directa y contestaría a la pregunta D de `FILOSOFIA.md`. 2) Para 8.18, una sola
simulación de 52 es una anécdota: hay que repetir los parámetros de esa con muchas semillas. 3) Para 6.11, un control con los organismos
barajados por el tablero, que separa «parientes» de «vecinos».

**(d) Para destacar.** La paz armada en sí, no. Podría interesar **8.16**: con las mismas reglas hay dos estados, paz y todos contra todos, y cuál sale
depende del combate y del azar. Un cambio de estado así se puede estudiar en serio (si pasa de uno a otro y vuelve, o si hay histéresis).

**Referencias**
- Guttenberg, N. y Goldenfeld, N. (2008). Cascade of complexity in evolving predator-prey dynamics. *Physical Review Letters* 100, 058102. [doi](https://doi.org/10.1103/PhysRevLett.100.058102) · [arXiv](https://arxiv.org/abs/0707.4533) [R, y la descripción del modelo]
- Dieckmann, U., Marrow, P. y Law, R. (1995). Evolutionary cycling in predator-prey interactions: population dynamics and the Red Queen. *Journal of Theoretical Biology* 176, 91-102. [doi](https://doi.org/10.1006/jtbi.1995.0179) [R]
- Abrams, P. A. (2000). The evolution of predator-prey interactions: theory and evidence. *Annual Review of Ecology and Systematics* 31, 79-105. [doi](https://doi.org/10.1146/annurev.ecolsys.31.1.79) [F]
- Van Valen, L. (1973). A new evolutionary law. *Evolutionary Theory* 1, 1-30 (la revista no tiene DOI; volumen y páginas, sin comprobar). Comentado en Solé, R. (2022). Revisiting Leigh Van Valen's «A New Evolutionary Law» (1973). *Biological Theory* 17, 120-125. [doi](https://doi.org/10.1007/s13752-021-00391-w) [F]
- Falster, D. S. y Westoby, M. (2003). Plant height and evolutionary games. *Trends in Ecology & Evolution* 18, 337-343. [doi](https://doi.org/10.1016/S0169-5347(03)00061-2) [F]
- Riolo, R. L., Cohen, M. D. y Axelrod, R. (2001). Evolution of cooperation without reciprocity. *Nature* 414, 441-443. [doi](https://doi.org/10.1038/35106555) [R]
- Clune, J., Goldsby, H. J., Ofria, C. y Pennock, R. T. (2011). Selective pressures for accurate altruism targeting: evidence from digital evolution for difficult-to-test aspects of inclusive fitness theory. *Proceedings of the Royal Society B* 278, 666-674. [doi](https://doi.org/10.1098/rspb.2010.1557) [R]
- Hamilton, W. D. (1964). The genetical evolution of social behaviour. I. *Journal of Theoretical Biology* 7, 1-16. [doi](https://doi.org/10.1016/0022-5193(64)90038-4) [F]
- Taylor, P. D. (1992). Altruism in viscous populations: an inclusive fitness model. *Evolutionary Ecology* 6, 352-356. [doi](https://doi.org/10.1007/BF02270971) [F]
- Parvinen, K. (2005). Evolutionary suicide. *Acta Biotheoretica* 53, 241-264. [doi](https://doi.org/10.1007/s10441-005-2531-5) [F]
- Vitale, C. y Kisdi, E. (2019). Evolutionary suicide of prey: Matsuda and Abrams' model revisited. *Bulletin of Mathematical Biology* 81, 4778-4802. [doi](https://doi.org/10.1007/s11538-018-0472-9) [R]

## 4. La vida que se enciende sola (experimento 8, primera parte, y experimento 17; característica 5)

**(a) Lo conocido.**
- *8.1 y 8.2, sembrar genomas al azar:* en **Avida** se ha hecho a gran escala. C G y otros (2017) prueban todas las secuencias de la longitud mínima y
  encuentran **todos** los programas capaces de copiarse. LaBar, Adami y Hintze (2015) sacan 170 replicadores de 3 000 millones de secuencias al
  azar y ven que la mayoría puede evolucionar, pero algunos son estériles. Adami (2015) calcula con teoría de la información lo
  improbable que es el primero. Antes, Pargellis (1996) ya había visto surgir replicadores por sí solos en un ordenador.
- *Exp. 17, rutas metabólicas al azar:* la idea de que una química al azar contenga subconjuntos que se sostienen es de Kauffman (1986), y
  Hordijk y Steel (2004) dieron un algoritmo para encontrarlos. Lo más parecido al 17 es Barve y Wagner (2013): sortean redes de
  reacciones con la condición de que sean viables y estudian lo que esas redes pueden hacer.
- *17, ¿se llega a la ruta mejor o a la más frecuente?* Es la **llegada de lo frecuente** de Schaper y Louis (2014): lo que más
  genomas producen aparece antes, y puede quedarse aunque haya algo mejor. También la supervivencia del más plano (Wilke y otros, 2001).

**(b) La diferencia.** En Avida lo improbable es **copiarse**. Aquí copiarse viene dado por el motor y lo improbable es **alimentarse**. Por eso el
experimento 8 no dice nada del origen de la replicación, y conviene escribirlo para que no lo objete un revisor. Lo propio es medir cuánto
**ahorra la selección** frente al puro sorteo (15, 110 y 760 veces) según lo improbable que sea vivir, con el control sin herencia. No he
encontrado esa curva hecha así.

**(c) Qué medir.** 1) Presentar 8.2 como una curva, con intervalos, de «organismos necesarios» frente a «probabilidad de que uno al azar
valga», y compararla con el modelo más simple (subir por mutaciones de una letra). 2) En el 17, más tablas como la 88, en las que la ruta
mejor **no** sea la más frecuente. Con una sola tabla no se separan las dos explicaciones, y la ficha ya lo dice.

**(d) Para destacar.** La curva de 8.2, si se completa. La mitad matemática (probabilidad exacta de cada nivel) ya está hecha y es un punto fuerte.

**Referencias**
- C G, N., LaBar, T., Hintze, A. y Adami, C. (2017). Origin of life in a digital microcosm. *Philosophical Transactions of the Royal Society A* 375, 20160350. [doi](https://doi.org/10.1098/rsta.2016.0350) · [arXiv](https://arxiv.org/abs/1701.03993) [R]
- LaBar, T., Adami, C. y Hintze, A. (2015). Does self-replication imply evolvability? *Proceedings of the European Conference on Artificial Life 2015*, 596-602. [arXiv](https://arxiv.org/abs/1507.01903) [R]
- Adami, C. (2015). Information-theoretic considerations concerning the origin of life. *Origins of Life and Evolution of Biospheres* 45, 309-317. [doi](https://doi.org/10.1007/s11084-015-9439-0) [F]
- Pargellis, A. N. (1996). The evolution of self-replicating computer organisms. *Physica D* 98, 111-127. [doi](https://doi.org/10.1016/0167-2789(96)00089-9) [F]
- Kauffman, S. A. (1986). Autocatalytic sets of proteins. *Journal of Theoretical Biology* 119, 1-24. [doi](https://doi.org/10.1016/S0022-5193(86)80047-9) [F]
- Hordijk, W. y Steel, M. (2004). Detecting autocatalytic, self-sustaining sets in chemical reaction systems. *Journal of Theoretical Biology* 227, 451-461. [doi](https://doi.org/10.1016/j.jtbi.2003.11.020) [F]
- Barve, A. y Wagner, A. (2013). A latent capacity for evolutionary innovation through exaptation in metabolic systems. *Nature* 500, 203-206. [doi](https://doi.org/10.1038/nature12301) [R]
- Schaper, S. y Louis, A. A. (2014). The arrival of the frequent: how bias in genotype-phenotype maps can steer populations to local optima. *PLoS ONE* 9, e86635. [doi](https://doi.org/10.1371/journal.pone.0086635) [R]
- Wilke, C. O., Wang, J. L., Ofria, C., Lenski, R. E. y Adami, C. (2001). Evolution of digital organisms at high mutation rates leads to survival of the flattest. *Nature* 412, 331-333. [doi](https://doi.org/10.1038/35085569) [R]

## 5. Formas de vida distintas con las mismas reglas (experimento 8, partes segunda y tercera; característica 1)

**(a) Lo conocido.**
- *8.19 y 8.20, un tablero desigual da especialistas:* es el resultado de libro, un nicho para cada ambiente. Es una **reproducción**.
- *8.12 y 8.20, en un tablero uniforme no hay formas distintas:* aquí está lo más útil. Chow y otros (2004) consiguieron en Avida
  **radiación adaptativa en un ambiente uniforme**, sin zonas. Lo que hace falta es que haya **varios recursos que se agotan**: si muchos comen
  de uno, sale a cuenta comer de otro, y ser raro es una ventaja. La diversidad fue máxima con una productividad intermedia.
- *Otra vía sin zonas:* las relaciones de piedra, papel y tijera, si todo ocurre entre vecinos (Kerr y otros, 2002, con bacterias reales).
  Si los organismos se mueven demasiado, se pierde (Reichenbach y otros, 2007).

**(b) La diferencia.** En el motor la luz de una casilla es solo de quien la ocupa: que haya muchas plantas no encarece la luz a las
demás, salvo por el sitio. Falta el ingrediente de Chow y otros, y eso puede explicar por sí solo 8.12, 8.13 y 8.20 (es una hipótesis mía, no está medido).

**(c) Qué medir.** El experimento que lo decide: dos o tres recursos **repartidos por igual** por el tablero que se gasten al usarlos. Si salen
especialistas, la falta de biodiversidad se debía a la falta de competencia por algo que se agota. Los nutrientes ya están en el motor.

**(d) Para destacar.** 8.21, que con **más** sitio en el cromosoma haya **más** diversidad y no menos. Va contra la intuición (y contra la hipótesis de
partida). No he encontrado un resultado equivalente, aunque tampoco lo he buscado a fondo.

**Referencias**
- Chow, S. S., Wilke, C. O., Ofria, C., Lenski, R. E. y Adami, C. (2004). Adaptive radiation from resource competition in digital organisms. *Science* 305, 84-86. [doi](https://doi.org/10.1126/science.1096307) [R]
- Kerr, B., Riley, M. A., Feldman, M. W. y Bohannan, B. J. M. (2002). Local dispersal promotes biodiversity in a real-life game of rock-paper-scissors. *Nature* 418, 171-174. [doi](https://doi.org/10.1038/nature00823) [R]
- Reichenbach, T., Mobilia, M. y Frey, E. (2007). Mobility promotes and jeopardizes biodiversity in rock-paper-scissors games. *Nature* 448, 1046-1049. [doi](https://doi.org/10.1038/nature06095) [F]

## 6. La longitud del cromosoma (experimento 19; característica 8)

**(a) Lo conocido.**
- *El programa de referencia es **Aevol*** (Luiselli y otros, 2026), del grupo de Beslon y Knibbe: genoma circular, genes repartidos por él y mutaciones que
  insertan, borran y recolocan trozos. Lleva unos veinte años dedicado justo a esta pregunta.
- *19.4, siempre sobran letras:* Knibbe y otros (2007) encuentran que con pocas mutaciones se acumula ADN que no codifica **aunque no haya sesgo en
  las mutaciones**, y que con muchas el genoma se compacta **aunque cada letra sea gratis**.
- *«La mutación inofensiva no es simétrica»:* Loewenthal y otros (2022) lo llaman **selección inducida por el borde**. Borrar cerca de un
  gen a veces se lleva parte del gen y se elimina; insertar no. En los trozos neutros cortos, el resultado es que se tiende a insertar.
- *19.3, el cromosoma crece aunque cueste:* Gupta y otros (2016), en Avida: con pocas mutaciones, insertar es bastante más beneficioso que borrar, el
  genoma crece y aparecen capacidades nuevas.
- *19.2, si solo sirve un gen, se acorta:* el clásico es Mills, Peterson y Spiegelman (1967): moléculas de ARN en un tubo de ensayo,
  seleccionadas solo por copiarse deprisa, que se van acortando.

**(b) La diferencia.** Aquí el gasto es **energía por letra y por ciclo**, explícito y regulable, y no la carga de mutaciones. La cuenta de la ficha
(media `mutacionLongitud` por nacimiento y por gen) es el mismo fenómeno que describen Loewenthal y otros, deducido por separado y
comprobado con un control hecho después de escribir la predicción (3,0 ± 1,3 letras, frente a 2 o 3).

**(c) Qué medir.** 1) **Barrer la tasa de mutación por letra.** Es la variable que manda en toda esta bibliografía y en el 19 está fija; sin eso no
hay comparación posible. 2) También el tamaño de la población (Luiselli y otros, 2024: más población y más mutación acortan los dos, pero
de manera distinta). 3) Las corridas largas que ya están en «Lo que queda». 4) Contrastar la cuenta del borde con las fórmulas de Loewenthal y otros.

**(d) Para destacar.** No como hallazgo principal. La predicción cuantitativa confirmada es un buen ejemplo de método.

**Referencias**
- Knibbe, C., Coulon, A., Mazet, O., Fayard, J.-M. y Beslon, G. (2007). A long-term evolutionary pressure on the amount of noncoding DNA. *Molecular Biology and Evolution* 24, 2344-2353. [doi](https://doi.org/10.1093/molbev/msm165) [R]
- Luiselli, J., Rouzaud-Cornabas, J., Lartillot, N. y Beslon, G. (2024). Genome streamlining: effect of mutation rate and population size on genome size reduction. *Genome Biology and Evolution* 16, evae250. [doi](https://doi.org/10.1093/gbe/evae250) [R]
- Luiselli, J. y otros (2026). Aevol-9: a simulation platform to decipher the evolution of genome architecture. *Genome Biology and Evolution*, evag319. [doi](https://doi.org/10.1093/gbe/evag319) [R]
- Loewenthal, G., Wygoda, E., Nagar, N., Glick, L., Mayrose, I. y Pupko, T. (2022). The evolutionary dynamics that retain long neutral genomic sequences in face of indel deletion bias: a model and its application to human introns. *Open Biology* 12, 220223. [doi](https://doi.org/10.1098/rsob.220223) [R]
- Gupta, A., LaBar, T., Miyagi, M. y Adami, C. (2016). Evolution of genome size in asexual digital organisms. *Scientific Reports* 6, 25786. [doi](https://doi.org/10.1038/srep25786) [R]
- Mills, D. R., Peterson, R. L. y Spiegelman, S. (1967). An extracellular Darwinian experiment with a self-duplicating nucleic acid molecule. *PNAS* 58, 217-224. [doi](https://doi.org/10.1073/pnas.58.1.217) [F]

## 7. Callejones evolutivos (experimento 18 y artículo «Callejones con puerta trasera»; característica 12)

**(a) Lo conocido.**
- *¿Pesa la historia?* Es la pregunta de Gould («volver a poner la cinta de la vida»). Travisano y otros (1995) la midieron con bacterias: la eficacia
  acaba siendo parecida venga de donde venga, pero el tamaño de la célula depende de la historia. Wagenaar y Adami (2004) la repitieron en Avida, y
  tienen casi un callejón: las poblaciones que habían desarrollado pocos «genes» **no fueron capaces de adquirirlos** en el ambiente nuevo.
  Bundy, Ofria y Lenski (2021) preguntan si la huella de la historia puede ser demasiado profunda para borrarla. Blount y otros (2008) dan el
  caso más famoso en bacterias. La revisión es Blount, Lenski y Losos (2018).
- *Lo que se pierde, ¿vuelve?* Es la **ley de Dollo**, hoy muy matizada (Collin y Miglietta, 2008; Elmer y Clobert, 2025). El mecanismo de «se
  estropea lo de alrededor» es el de Bridgham y otros (2009), ya citado en el artículo, y el del **atrincheramiento** de Shah y otros (2015).
- *Genes que se solapan:* Simon-Loriere y otros (2013) ven que en virus de ARN el solape frena la evolución. Peleg y otros (2004) señalan lo
  contrario: puede convenir, porque hay menos letras que puedan estropearse. Wright y otros (2021) lo revisan. En Avida lo tocan
  Ofria y Adami (2002).
- *La salida por duplicación:* Ohno (1970). El motivo por el que `suma` debería abrir la salida es exactamente el **dilema de Ohno** y su
  solución (Bergthorsson y otros, 2007): una copia extra se conserva mientras mejora si desde el primer día **aporta dosis**. Näsvall y otros (2012) lo vieron en
  bacterias. Innan y Kondrashov (2010) ordenan los modelos.
- *Cruzar un valle:* empeorar para luego mejorar está visto en Avida (Covert y otros, 2013) y calculado por Weissman y otros (2009).

**(b) La diferencia.** El experimento 18 es una **demostración limpia de cosas esperables**: dos historias con los mismos niveles de partida, y dos reglas. Su
valor es el control, no la sorpresa. La **puerta trasera** del artículo es distinta: no se cruza un valle, se rodea. La planta deja de ser
planta, se gana la vida de otra manera, y mientras tanto ese trozo de cromosoma queda libre para cambiar. Es decir, un cambio de nicho levanta una
restricción genética. No he encontrado ese mecanismo descrito así en organismos digitales.

**(c) Qué medir.** 1) El artículo reconoce que «las tres mayorías salieron de cazadores» se vio **después** de mirar. Hay que fijarlo como predicción y repetirlo con
semillas nuevas. 2) El control que lo decide: los mismos mundos **con el ataque apagado**. Si la salida sigue apareciendo con la misma
frecuencia, la caza no hace falta. La idea ya está en las notas del 18, al revés. 3) Comparar la frecuencia con la que se sale directamente (una planta que
acumula dos cambios) con la fórmula de Weissman y otros. 4) Repetir el diseño de Travisano y otros: separar cuánto se debe a adaptación, azar e historia.

**(d) Para destacar.** **Es el mejor candidato a artículo.** Las limitaciones son serias (3 mundos, 4 casos en contra, cromosomas muy cortos) y están bien dichas.

Las tres referencias que ya lleva el artículo son correctas: comprobadas autores, año, título, revista y páginas.

**Referencias**
- Blount, Z. D., Lenski, R. E. y Losos, J. B. (2018). Contingency and determinism in evolution: replaying life's tape. *Science* 362, eaam5979. [doi](https://doi.org/10.1126/science.aam5979) [R]
- Blount, Z. D., Borland, C. Z. y Lenski, R. E. (2008). Historical contingency and the evolution of a key innovation in an experimental population of *Escherichia coli*. *PNAS* 105, 7899-7906. [doi](https://doi.org/10.1073/pnas.0803151105) [R]
- Travisano, M., Mongold, J. A., Bennett, A. F. y Lenski, R. E. (1995). Experimental tests of the roles of adaptation, chance, and history in evolution. *Science* 267, 87-90. [doi](https://doi.org/10.1126/science.7809610) [R]
- Wagenaar, D. A. y Adami, C. (2004). Influence of chance, history, and adaptation on digital evolution. *Artificial Life* 10, 181-190. [doi](https://doi.org/10.1162/106454604773563603) [R]
- Bundy, J. N., Ofria, C. y Lenski, R. E. (2021). How the footprint of history shapes the evolution of digital organisms. Prepublicación, *bioRxiv*. [doi](https://doi.org/10.1101/2021.04.29.442046) [R]
- Collin, R. y Miglietta, M. P. (2008). Reversing opinions on Dollo's Law. *Trends in Ecology & Evolution* 23, 602-609. [doi](https://doi.org/10.1016/j.tree.2008.06.013) [F]
- Elmer, K. R. y Clobert, J. (2025). Dollo's law of irreversibility in the post-genomic age. *Trends in Ecology & Evolution* 40, 136-146. [doi](https://doi.org/10.1016/j.tree.2024.09.010) [R]
- Bridgham, J. T., Ortlund, E. A. y Thornton, J. W. (2009). An epistatic ratchet constrains the direction of glucocorticoid receptor evolution. *Nature* 461, 515-519. [doi](https://doi.org/10.1038/nature08249) [F]
- Shah, P., McCandlish, D. M. y Plotkin, J. B. (2015). Contingency and entrenchment in protein evolution under purifying selection. *PNAS* 112, E3226-E3235. [doi](https://doi.org/10.1073/pnas.1412933112) [R]
- Simon-Loriere, E., Holmes, E. C. y Pagán, I. (2013). The effect of gene overlapping on the rate of RNA virus evolution. *Molecular Biology and Evolution* 30, 1916-1928. [doi](https://doi.org/10.1093/molbev/mst094) [R]
- Peleg, O., Kirzhner, V., Trifonov, E. y Bolshoy, A. (2004). Overlapping messages and survivability. *Journal of Molecular Evolution* 59, 520-527. [doi](https://doi.org/10.1007/s00239-004-2644-5) [R]
- Wright, B. W., Molloy, M. P. y Jaschke, P. R. (2021). Overlapping genes in natural and engineered genomes. *Nature Reviews Genetics* 23, 154-168. [doi](https://doi.org/10.1038/s41576-021-00417-w) [F]
- Ofria, C. y Adami, C. (2002). Evolution of genetic organization in digital organisms. En *Natural Computing Series*, Springer, 296-313. [doi](https://doi.org/10.1007/978-3-642-55606-7_15) · [arXiv](https://arxiv.org/abs/adap-org/9903003) [R, en parte]
- Ohno, S. (1970). *Evolution by Gene Duplication*. Springer. [doi](https://doi.org/10.1007/978-3-642-86659-3) [F]
- Bergthorsson, U., Andersson, D. I. y Roth, J. R. (2007). Ohno's dilemma: evolution of new genes under continuous selection. *PNAS* 104, 17004-17009. [doi](https://doi.org/10.1073/pnas.0707158104) [R]
- Näsvall, J., Sun, L., Roth, J. R. y Andersson, D. I. (2012). Real-time evolution of new genes by innovation, amplification, and divergence. *Science* 338, 384-387. [doi](https://doi.org/10.1126/science.1226521) [F]
- Innan, H. y Kondrashov, F. (2010). The evolution of gene duplications: classifying and distinguishing between models. *Nature Reviews Genetics* 11, 97-108. [doi](https://doi.org/10.1038/nrg2689) [F]
- Covert, A. W., Lenski, R. E., Wilke, C. O. y Ofria, C. (2013). Experiments on the role of deleterious mutations as stepping stones in adaptive evolution. *PNAS* 110, E3171-E3178. [doi](https://doi.org/10.1073/pnas.1313424110) [R]
- Lenski, R. E., Ofria, C., Pennock, R. T. y Adami, C. (2003). The evolutionary origin of complex features. *Nature* 423, 139-144. [doi](https://doi.org/10.1038/nature01568) [F]
- Weissman, D. B., Desai, M. M., Fisher, D. S. y Feldman, M. W. (2009). The rate at which asexual populations cross fitness valleys. *Theoretical Population Biology* 75, 286-300. [doi](https://doi.org/10.1016/j.tpb.2009.02.006) [R]

## 8. Autómatas deterministas de presa y depredador (experimento 20; característica 11)

**(a) Lo conocido.**
- *Presa y depredador en un tablero:* **Wa-Tor** (Dewdney, 1984) es el antepasado popular. Sus peces y tiburones se mueven al azar (de memoria). Boccara y
  otros (1994) hicieron un autómata con persecución y huida. De Carvalho y Tomé (2006), uno muy parecido al nuestro (vacía, presa o depredador) pero con **probabilidades**.
- *Espirales sin azar:* Greenberg y Hastings (1978) y los autómatas cíclicos de Fisch, Gravner y Griffeath (1991) son deterministas, con pocos estados, y dan
  ondas y espirales. Las reglas «Generations» del mundo del Juego de la Vida, como Brian's Brain, tienen un tercer estado de descanso.
- *¿Oscila el tablero entero?* Lipowski (1999): en su modelo hay oscilaciones coherentes en tres dimensiones y **no en dos**. Lugo y McKane (2008): en sus
  modelos las oscilaciones las causa el **azar**, y las versiones deterministas no oscilan. La revisión de todo esto es Dobramysl y otros (2018).
- *Recorrer una familia entera de reglas:* Eppstein (2010) para las de tipo Vida; y Cohen (2026, prepublicación de noviembre), que recorre las 262 144
  reglas con sus naves, figuras fijas y osciladores pequeños.

**(b) La diferencia.** Las dos mitades existen por separado: deterministas pero no de presa y depredador, o de presa y depredador pero con azar. **No he encontrado un
recorrido completo de una familia determinista de presa y depredador cuya versión sin depredadores sea el Juego de la Vida.** Hay un
informe de Berkeley (Liao, 2021) con naves en autómatas de tres estados; solo he visto el índice, y hay que abrirlo antes de afirmar nada.

**(c) Qué medir.** 1) Lo que ya está en la ficha es lo adecuado. El exponente α ≈ 1 es lo que sale **si cada zona va por su cuenta**: con L² casillas, la
desviación típica de una media de zonas independientes baja como 1/L. No es un hallazgo; lo sería α claramente menor que 1. 2) Como Lugo y McKane atribuyen las
oscilaciones al azar, encontrar ciclos con desfase **sin azar** sí tiene interés: aquí el papel del azar lo haría el caos. Un control: la misma regla con un poco de ruido.
3) Comparar las naves mixtas con el censo de Cohen, midiendo la abundancia de la misma manera.

**(d) Para destacar.** El mapa de las 11 340 reglas y las naves mixtas, si aparecen solas. Es también el experimento más fácil de repetir por otros, porque no lleva azar.

**Referencias**
- Dewdney, A. K. (1984). Computer Recreations: Sharks and fish wage an ecological war on the toroidal planet Wa-Tor. *Scientific American* 251(6), 14-22. [doi](https://doi.org/10.1038/scientificamerican1284-14) [F]
- Boccara, N., Roblin, O. y Roger, M. (1994). Automata network predator-prey model with pursuit and evasion. *Physical Review E* 50, 4531-4541. [doi](https://doi.org/10.1103/PhysRevE.50.4531) [F]
- De Carvalho, K. C. y Tomé, T. (2006). Self-organized patterns of coexistence out of a predator-prey cellular automaton. *International Journal of Modern Physics C* 17, 1647-1662. [doi](https://doi.org/10.1142/S0129183106010005) [R]
- Greenberg, J. M. y Hastings, S. P. (1978). Spatial patterns for discrete models of diffusion in excitable media. *SIAM Journal on Applied Mathematics* 34, 515-523. [doi](https://doi.org/10.1137/0134040) [F]
- Fisch, R., Gravner, J. y Griffeath, D. (1991). Threshold-range scaling of excitable cellular automata. *Statistics and Computing* 1, 23-39. [doi](https://doi.org/10.1007/BF01890834) [F]
- Lipowski, A. (1999). Oscillatory behavior in a lattice prey-predator system. *Physical Review E* 60, 5179-5184. [doi](https://doi.org/10.1103/PhysRevE.60.5179) [R]
- Lugo, C. A. y McKane, A. J. (2008). Quasicycles in a spatial predator-prey model. *Physical Review E* 78, 051911. [doi](https://doi.org/10.1103/PhysRevE.78.051911) [R]
- Dobramysl, U., Mobilia, M., Pleimling, M. y Täuber, U. C. (2018). Stochastic population dynamics in spatially extended predator-prey systems. *Journal of Physics A* 51, 063001. [doi](https://doi.org/10.1088/1751-8121/aa95c7) [R]
- Eppstein, D. (2010). Growth and decay in life-like cellular automata. En Springer, 71-97. [doi](https://doi.org/10.1007/978-1-84996-217-9_6) [F]
- Cohen, Y. (2026). Rule-table structure of life-like cellular automata: activity, asymmetry, sensitivity, and the propagation storage factorisation. Prepublicación. [arXiv](https://arxiv.org/abs/2611.10969) [R]
- Liao, Q. (2021). Automatic detection of interesting cellular automata. Informe técnico EECS-2021-150, Universidad de California en Berkeley. [pdf](https://www2.eecs.berkeley.edu/Pubs/TechRpts/2021/EECS-2021-150.pdf) [solo el índice]
- Brian's Brain y las reglas «Generations»: [LifeWiki](https://conwaylife.com/wiki//2/3) y [documentación de Golly](https://golly.sourceforge.io/Help/Algorithms/Generations.html)

## 9. La escasez de fósiles de transición (experimento 21; característica 8)

**(a) Lo conocido.**
- *La primera mitad de la hipótesis* (la forma que cambia tiene poca población y deja pocos fósiles) es la **evolución cuántica** de Simpson (1944): saltos rápidos de
  poblaciones pequeñas entre dos equilibrios. Eldredge y Gould (1972) llegan a los mismos huecos por otro camino: las especies nacen en poblaciones pequeñas
  y aisladas de la periferia.
- *La parte propia de Juan Luis* es que **la misma presión** que obliga a cambiar hunde la población. En biología de la conservación eso se estudia con el
  nombre de **rescate evolutivo**: Gomulkiewicz y Holt (1995) plantean cuándo la adaptación llega a tiempo, y Bell y Gonzalez (2009) lo vieron con levaduras.
- *Lo que se ve en fósiles:* Hunt (2007) ajustó más de 250 secuencias. Solo en el 5 % lo mejor era un cambio en una dirección; las demás se reparten entre
  vagar al azar y quedarse quietas. Dice que el cambio dirigido puede durar tan poco que casi nunca se registra.
- *Estallidos sin población pequeña:* Elena, Cooper y Lenski (1996) vieron evolución a saltos en bacterias en un ambiente **constante**, solo porque las mutaciones
  buenas son raras y barren la población cuando llegan.

**(b) La diferencia.** La segunda mitad de la hipótesis («en una población pequeña los cambios llegan antes») **va contra lo esperable** en general. Un cambio
ventajoso ocupa antes una población pequeña, sí, pero también **aparece** menos a menudo, porque hay menos nacimientos. Bell y Gonzalez vieron un
tamaño mínimo por debajo del cual no hay rescate, y Lachapelle y otros (2015) que en poblaciones pequeñas de algas la adaptación deja de ser repetible. El
diseño del 21 ya compara tres tamaños de tablero: es el acierto principal.

**(c) Qué medir.** 1) El control sin tóxico es imprescindible por Elena y otros: ahí también habrá tramos rápidos. Está previsto. 2) Presentar siempre las tres partes de la cuenta;
con la duración sola, la escasez sale por definición. 3) Contar cuántas de las que cambian deprisa **se extinguen**: mirar solo a las que sobreviven
exagera la velocidad. También está previsto. 4) Para hablar de fósiles reales faltaría un modelo de conservación (Holland y Patzkowsky, 1999; Kidwell
y Holland, 2002).

**(d) Para destacar.** La **descomposición exacta** del logaritmo de la escasez en población, mortalidad y duración. Pone números a una discusión de 80 años que suele
hacerse con palabras, y no la he encontrado hecha. Si la parte de la población sale despreciable, también es un resultado.

**Referencias**
- Simpson, G. G. (1944). *Tempo and Mode in Evolution*. Columbia University Press. Edición de 1984: [doi](https://doi.org/10.7312/simp93040) [F; el argumento, por [PBS](https://www.pbs.org/wgbh/evolution/library/06/2/l_062_02.html) y [Wikipedia](https://en.wikipedia.org/wiki/Quantum_evolution)]
- Eldredge, N. y Gould, S. J. (1972). Punctuated equilibria: an alternative to phyletic gradualism. En T. J. M. Schopf (ed.), *Models in Paleobiology*, Freeman, Cooper & Co., 82-115. [texto escaneado](https://ia803208.us.archive.org/26/items/B-001-004-118/eldredge_text.pdf) [R, en parte]
- Gould, S. J. y Eldredge, N. (1977). Punctuated equilibria: the tempo and mode of evolution reconsidered. *Paleobiology* 3, 115-151. [doi](https://doi.org/10.1017/S0094837300005224) [F]
- Gomulkiewicz, R. y Holt, R. D. (1995). When does evolution by natural selection prevent extinction? *Evolution* 49, 201-207. [doi](https://doi.org/10.1111/j.1558-5646.1995.tb05971.x) [F]
- Bell, G. y Gonzalez, A. (2009). Evolutionary rescue can prevent extinction following environmental change. *Ecology Letters* 12, 942-948. [doi](https://doi.org/10.1111/j.1461-0248.2009.01350.x) [R]
- Hunt, G. (2007). The relative importance of directional change, random walks, and stasis in the evolution of fossil lineages. *PNAS* 104, 18404-18408. [doi](https://doi.org/10.1073/pnas.0704088104) [R]
- Elena, S. F., Cooper, V. S. y Lenski, R. E. (1996). Punctuated evolution caused by selection of rare beneficial mutations. *Science* 272, 1802-1804. [doi](https://doi.org/10.1126/science.272.5269.1802) [R]
- Lachapelle, J., Reid, J. y Colegrave, N. (2015). Repeatability of adaptation in experimental populations of different sizes. *Proceedings of the Royal Society B* 282, 20143033. [doi](https://doi.org/10.1098/rspb.2014.3033) [R]
- Holland, S. M. y Patzkowsky, M. E. (1999). Models for simulating the fossil record. *Geology* 27, 491. [doi](https://doi.org/10.1130/0091-7613(1999)027%3C0491:MFSTFR%3E2.3.CO;2) [F]
- Kidwell, S. M. y Holland, S. M. (2002). The quality of the fossil record: implications for evolutionary analyses. *Annual Review of Ecology and Systematics* 33, 561-588. [doi](https://doi.org/10.1146/annurev.ecolsys.33.030602.152151) [F]

## 10. Crías baratas o caras, y diversidad según la latitud (experimento 22; características 9, 1 y 3)

**(a) Lo conocido.**
- *Tamaño frente a número:* Smith y Fretwell (1974) tienen el modelo de partida, sencillo y muy matemático: con un presupuesto fijo, hay un tamaño de
  cría óptimo. Lack (1947) planteó lo mismo para el número de huevos.
- *La latitud y el **número** de crías:* las aves ponen más huevos cuanto más lejos del ecuador (Boyer y otros, 2010, lo confirman). Ashmole (1963) lo
  explica por la estacionalidad: el invierno mata a muchos y deja más comida por cabeza en primavera. Es **casi el mecanismo del 22**. Lundblad y Conway
  (2021) revisan la hipótesis y avisan de que se suele entender mal.
- *La latitud y el **tamaño** de la cría, que es lo que mide el 22:* no hay una regla única. Según Marshall y otros (2018), en peces, anfibios, invertebrados y
  aves las crías son **más grandes** hacia los polos; en plantas y tortugas, **más pequeñas**. Moles y otros (2007) ven en plantas una caída brusca de
  la semilla en el borde de los trópicos, pero la latitud por sí sola casi no explica nada una vez descontado el tipo de planta y de vegetación.
- *r y K:* la idea de «muchas baratas donde hay sitio, pocas caras donde está lleno» es la selección r/K de Pianka (1970). Está **muy discutida** como teoría general:
  Reznick y otros (2002) la revisan. Se puede mencionar, pero no apoyarse en ella. Lo que mejor encaja con una tierra que se
  repuebla cada año es Burton y otros (2010): en el frente de una expansión se seleccionan la dispersión y la reproducción, y cae la capacidad de competir.
- *Más diversidad en el ecuador:* Hillebrand (2004) lo confirma con casi 600 gradientes. En la diversidad **genética dentro de cada especie**, que es lo que
  mide el 22, Miraldo y otros (2016) encuentran un 27 % más en los trópicos (mamíferos y anfibios).

**(b) La diferencia.** Aquí la única causa posible es la estacionalidad, porque no hay historia geológica, temperatura ni más superficie en el ecuador. Eso es una
**ventaja**: aísla una de las muchas explicaciones que se discuten. Pero no se pueden comparar «especies», solo linajes y variación.

**(c) Qué medir.** 1) No adelantar el signo: con D > 0 se parecería a los animales y con D < 0 a las plantas. 2) El **efecto del dominio medio** (Colwell y
Lees, 2000): en un mapa con bordes, el centro sale más rico sin ninguna causa biológica. El control sin estaciones lo descarta, y hay que decirlo así. 3) Separar
«poca variedad en el polo porque se repuebla con pocos fundadores» de «porque la selección es más fuerte»: los genes testigo lo permiten.

**(d) Para destacar.** Un gradiente de diversidad neutra producido **solo** por las estaciones sería una figura bonita. Lo esperable es que salga.

**Referencias**
- Smith, C. C. y Fretwell, S. D. (1974). The optimal balance between size and number of offspring. *The American Naturalist* 108, 499-506. [doi](https://doi.org/10.1086/282929) [F]
- Lack, D. (1947). The significance of clutch-size. *Ibis* 89, 302-352. [doi](https://doi.org/10.1111/j.1474-919X.1947.tb04155.x) [F]
- Ashmole, N. P. (1963). The regulation of numbers of tropical oceanic birds. *Ibis* 103b, 458-473. [doi](https://doi.org/10.1111/j.1474-919X.1963.tb06766.x) [F]
- Lundblad, C. G. y Conway, C. J. (2021). Ashmole's hypothesis and the latitudinal gradient in clutch size. *Biological Reviews* 96, 1349-1366. [doi](https://doi.org/10.1111/brv.12705) [R]
- Boyer, A. G., Cartron, J.-L. E. y Brown, J. H. (2010). Interspecific pairwise relationships among body size, clutch size and latitude: deconstructing a macroecological triangle in birds. *Journal of Biogeography* 37, 47-56. [doi](https://doi.org/10.1111/j.1365-2699.2009.02175.x) [R]
- Marshall, D. J., Pettersen, A. K. y Cameron, H. (2018). A global synthesis of offspring size variation, its eco-evolutionary causes and consequences. *Functional Ecology* 32, 1436-1446. [doi](https://doi.org/10.1111/1365-2435.13099) [R]
- Moles, A. T. y otros (2007). Global patterns in seed size. *Global Ecology and Biogeography* 16, 109-116. [doi](https://doi.org/10.1111/j.1466-8238.2006.00259.x) [R, en parte]
- Pianka, E. R. (1970). On r- and K-selection. *The American Naturalist* 104, 592-597. [doi](https://doi.org/10.1086/282697) [F]
- Reznick, D., Bryant, M. J. y Bashey, F. (2002). r- and K-selection revisited: the role of population regulation in life-history evolution. *Ecology* 83, 1509-1520. [doi](https://doi.org/10.2307/3071970) [F]
- Burton, O. J., Phillips, B. L. y Travis, J. M. J. (2010). Trade-offs and the evolution of life-histories during range expansion. *Ecology Letters* 13, 1210-1220. [doi](https://doi.org/10.1111/j.1461-0248.2010.01505.x) [R]
- Hillebrand, H. (2004). On the generality of the latitudinal diversity gradient. *The American Naturalist* 163, 192-211. [doi](https://doi.org/10.1086/381004) [R]
- Miraldo, A. y otros (2016). An Anthropocene map of genetic diversity. *Science* 353, 1532-1535. [doi](https://doi.org/10.1126/science.aaf4381) [R]
- Colwell, R. K. y Lees, D. C. (2000). The mid-domain effect: geometric constraints on the geography of species richness. *Trends in Ecology & Evolution* 15, 70-76. [doi](https://doi.org/10.1016/S0169-5347(99)01767-X) [F]

## 11. Reproducción sexual (experimento 23; característica 7)

**(a) Lo conocido.**
- *El experimento más cercano:* **Misevic, Ofria y Lenski (2010)**. Organismos digitales que pueden evolucionar su forma de reproducirse, con ambientes que cambian más o menos
  y más o menos deprisa. El sexo solo dominó cuando el ambiente cambiaba **deprisa y mucho**, y era más fácil mantenerlo que hacerlo invadir. Son las
  predicciones 2 y 4 de la ficha.
- *«El coste que nadie ha escrito»:* lo describen Redfield, Schrag y Dean (1997) para la transformación bacteriana: con una selección sencilla sería neutra «si no fuera» porque la célula
  puede incorporar ADN que **la convierte en no transformable**. Es el mismo mecanismo, con donante pasivo y todo. El «coste doble» de los libros mezcla dos cosas que Lehtonen y otros (2012) separan,
  los machos y la **dilución del genoma**. Aquí no hay machos: es solo la segunda. Conviene precisarlo en la ficha.
- *Por qué puede servir:* juntar mutaciones buenas de linajes distintos (la idea de Fisher y Muller: Muller, 1932; Crow y Kimura, 1965), visto en bacterias por Cooper (2007), y no
  acumular las malas (trinquete de Muller, 1964). La revisión es Otto y Lenormand (2002).
- *Genes en sitios distintos y crías inviables:* Lynch y Force (2000) proponen que duplicar un gen y perder copias distintas en cada población las hace incompatibles **sin que
  nadie pierda eficacia dentro de la suya**. Bikard y otros (2009) lo vieron en una planta, y Masly y otros (2006) en moscas: un gen que cambió de cromosoma deja estériles a
  parte de los híbridos. Orr (1995) calcula que las incompatibilidades crecen más deprisa que en línea recta.
- *Con sexo, los genes se solapan menos:* Misevic y otros (2006), en Avida. Se puede comprobar aquí con los datos del 23.

**(b) La diferencia.** Lo conocido está casi todo. Lo propio es compararlo **en el mismo mundo** con pareja `cualquiera` y pareja `dispuesta`, que separa el coste de regalar el genoma del
beneficio de recombinar, y girar el cromosoma como manera limpia de fabricar «dos especies» con los mismos genes. Una limitación importante: aquí se recombina **por posición**, y las
bacterias recombinan sobre todo **por parecido** de la secuencia. Con parecido, girar el cromosoma estorbaría mucho menos.

**(c) Qué medir.** 1) Variar la magnitud y la frecuencia del cambio, como Misevic y otros, y no solo una letra al año. 2) Las crías inviables frente a la distancia genética: Orr predice
una curva que se acelera. 3) Una variante que alinee los cromosomas antes de cortar, para saber cuánto de la barrera se debe a recombinar por posición.

**(d) Para destacar.** La barrera por girar el cromosoma, como ilustración muy clara de Lynch y Force. No como mecanismo nuevo.

**Referencias**
- Misevic, D., Ofria, C. y Lenski, R. E. (2010). Experiments with digital organisms on the origin and maintenance of sex in changing environments. *Journal of Heredity* 101 (supl. 1), S46-S54. [doi](https://doi.org/10.1093/jhered/esq017) [R]
- Misevic, D., Ofria, C. y Lenski, R. E. (2006). Sexual reproduction reshapes the genetic architecture of digital organisms. *Proceedings of the Royal Society B* 273, 457-464. [doi](https://doi.org/10.1098/rspb.2005.3338) [R]
- Redfield, R. J., Schrag, M. R. y Dean, A. M. (1997). The evolution of bacterial transformation: sex with poor relations. *Genetics* 146, 27-38. [doi](https://doi.org/10.1093/genetics/146.1.27) [R]
- Lehtonen, J., Jennions, M. D. y Kokko, H. (2012). The many costs of sex. *Trends in Ecology & Evolution* 27, 172-178. [doi](https://doi.org/10.1016/j.tree.2011.09.016) [R]
- Maynard Smith, J. (1978). *The Evolution of Sex*. Cambridge University Press. [ficha sin comprobar: solo he encontrado una reseña de 1978]
- Otto, S. P. y Lenormand, T. (2002). Resolving the paradox of sex and recombination. *Nature Reviews Genetics* 3, 252-261. [doi](https://doi.org/10.1038/nrg761) [F]
- Muller, H. J. (1932). Some genetic aspects of sex. *The American Naturalist* 66, 118-138. [doi](https://doi.org/10.1086/280418) [F]
- Muller, H. J. (1964). The relation of recombination to mutational advance. *Mutation Research* 1, 2-9. [doi](https://doi.org/10.1016/0027-5107(64)90047-8) [F]
- Crow, J. F. y Kimura, M. (1965). Evolution in sexual and asexual populations. *The American Naturalist* 99, 439-450. [doi](https://doi.org/10.1086/282389) [F]
- Cooper, T. F. (2007). Recombination speeds adaptation by reducing competition between beneficial mutations in populations of *Escherichia coli*. *PLoS Biology* 5, e225. [doi](https://doi.org/10.1371/journal.pbio.0050225) [R]
- Lynch, M. y Force, A. G. (2000). The origin of interspecific genomic incompatibility via gene duplication. *The American Naturalist* 156, 590-605. [doi](https://doi.org/10.1086/316992) [R]
- Masly, J. P., Jones, C. D., Noor, M. A. F., Locke, J. y Orr, H. A. (2006). Gene transposition as a cause of hybrid sterility in *Drosophila*. *Science* 313, 1448-1450. [doi](https://doi.org/10.1126/science.1128721) [R]
- Bikard, D. y otros (2009). Divergent evolution of duplicate genes leads to genetic incompatibilities within *A. thaliana*. *Science* 323, 623-626. [doi](https://doi.org/10.1126/science.1165917) [F]
- Orr, H. A. (1995). The population genetics of speciation: the evolution of hybrid incompatibilities. *Genetics* 139, 1805-1813. [doi](https://doi.org/10.1093/genetics/139.4.1805) [R]

## 12. Parásitos con un hospedador modelo (experimento 24; características 1, 6 y D)

*La ficha del 24 no estaba escrita al redactar esto. Se coteja la idea de `IDEAS.md`.*

**(a) Lo conocido.**
- *Parásitos que mantienen la diversidad, en organismos digitales:* **ya está hecho en Avida**. Zaman, Devangam y Ofria (2011) lo dicen en el título, y Zaman y otros (2014) ven además que los
  hospedadores se vuelven más complejos. Allí un parásito infecta si comparte alguna **función** con el hospedador. En Tierra (Ray, 1991) los
  parásitos aparecieron solos.
- *Ser raro protege:* en microbiología se llama **matar al ganador** (Thingstad, 2000); en selvas, la hipótesis de Janzen (1970). Xue y Goldenfeld (2017) muestran que, con el azar de
  las poblaciones finitas, ese equilibrio se deshace en una cascada de extinciones **salvo que las dos partes coevolucionen**. Es el resultado más pertinente para el 24.
- *¿Cuánta energía robar?* Anderson y May (1982) y la revisión de Alizon y otros (2009): si robar más ayuda a transmitirse pero mata antes, sale un valor intermedio, con muchos matices. En un tablero,
  Boots y Sasaki (1999) predicen que cuanto **más local** es el contagio, **menos** dañino es el parásito.
- *Y el sexo:* Hamilton y otros (1990) proponen que el sexo sirve contra los parásitos. Lively (1987) aportó los caracoles, y Morran y otros (2011) lo probaron con gusanos: con
  parásitos que coevolucionan, los que solo se autofecundan se extinguen.

**(b) La diferencia.** El **genoma modelo heredable con un umbral** de parecido. En la jerga es un modelo de *alelos que encajan* con tolerancia, frente al de *gen a gen*, donde hay parásitos que lo infectan
todo (Thrall y otros, 2015, los comparan). Lo que tiene de propio es que se compara la **secuencia entera**, también las letras inútiles, que pasan a servir para esconderse.

**(c) Qué medir.** 1) **Barrer el alcance del contagio** (radio 1, 2, 4, todo el tablero) y ver si el robo sube con él, como predicen Boots y Sasaki. Es una predicción externa, con
signo, y barata. 2) Los dos controles de `IDEAS.md` y uno más, de Xue y Goldenfeld: parásitos especializados **que no evolucionan**. 3) Contar a la vez diversidad de secuencias y diversidad
de **formas de vida**: es fácil que suba la primera (letras de despiste) sin que cambie la segunda, y solo la segunda es la característica 1.

**(d) Para destacar.** Si las letras sin función se diversifican por los parásitos, se podría medir sobre ellas una selección de «ser distinto» en un trozo que no hace nada más. No lo he encontrado descrito, y une el 24 con el 19.

**Referencias**
- Zaman, L., Devangam, S. y Ofria, C. (2011). Rapid host-parasite coevolution drives the production and maintenance of diversity in digital organisms. *Proceedings of GECCO 2011*, 219-226. [doi](https://doi.org/10.1145/2001576.2001607) [F]
- Zaman, L., Meyer, J. R., Devangam, S., Bryson, D. M., Lenski, R. E. y Ofria, C. (2014). Coevolution drives the emergence of complex traits and promotes evolvability. *PLoS Biology* 12, e1002023. [doi](https://doi.org/10.1371/journal.pbio.1002023) [R]
- Xue, C. y Goldenfeld, N. (2017). Coevolution maintains diversity in the stochastic «kill the winner» model. *Physical Review Letters* 119, 268101. [doi](https://doi.org/10.1103/PhysRevLett.119.268101) [R]
- Thingstad, T. F. (2000). Elements of a theory for the mechanisms controlling abundance, diversity, and biogeochemical role of lytic bacterial viruses in aquatic systems. *Limnology and Oceanography* 45, 1320-1328. [doi](https://doi.org/10.4319/lo.2000.45.6.1320) [F]
- Janzen, D. H. (1970). Herbivores and the number of tree species in tropical forests. *The American Naturalist* 104, 501-528. [doi](https://doi.org/10.1086/282687) [F]
- Anderson, R. M. y May, R. M. (1982). Coevolution of hosts and parasites. *Parasitology* 85, 411-426. [doi](https://doi.org/10.1017/S0031182000055360) [F]
- Alizon, S., Hurford, A., Mideo, N. y Van Baalen, M. (2009). Virulence evolution and the trade-off hypothesis: history, current state of affairs and the future. *Journal of Evolutionary Biology* 22, 245-259. [doi](https://doi.org/10.1111/j.1420-9101.2008.01658.x) [R]
- Boots, M. y Sasaki, A. (1999). «Small worlds» and the evolution of virulence: infection occurs locally and at a distance. *Proceedings of the Royal Society B* 266, 1933-1938. [doi](https://doi.org/10.1098/rspb.1999.0869) [R]
- Hamilton, W. D., Axelrod, R. y Tanese, R. (1990). Sexual reproduction as an adaptation to resist parasites (a review). *PNAS* 87, 3566-3573. [doi](https://doi.org/10.1073/pnas.87.9.3566) [F]
- Lively, C. M. (1987). Evidence from a New Zealand snail for the maintenance of sex by parasitism. *Nature* 328, 519-521. [doi](https://doi.org/10.1038/328519a0) [F]
- Morran, L. T. y otros (2011). Running with the Red Queen: host-parasite coevolution selects for biparental sex. *Science* 333, 216-218. [doi](https://doi.org/10.1126/science.1206360) [R]
- Thrall, P. H., Barrett, L. G., Dodds, P. N. y Burdon, J. J. (2015). Epidemiological and evolutionary outcomes in gene-for-gene and matching allele models. *Frontiers in Plant Science* 6, 1084. [doi](https://doi.org/10.3389/fpls.2015.01084) [R]

## 13. Lo que toca a las características sin experimento, y los modelos clásicos

- **Regularidades que se pueden medir (la B de `FILOSOFIA.md`).** Hraber, Jones y Forrest (1997) hicieron justo eso con **Echo**, el modelo de Holland: abundancia de las especies y número de
  especies según la superficie, **comparadas con un modelo neutro** en el que la selección es al azar. Es la plantilla para hacerlo aquí, y el modelo neutro equivale a los genes testigo.
- **Los organismos cambian el medio (la C).** Daisyworld, de Watson y Lovelock (1983): la cita que ya hay en `FILOSOFIA.md` es correcta.
- **El ritmo de la evolución (la 8), sin fósiles.** El modelo *Tangled Nature* da épocas quietas y cambios bruscos por la coevolución sola (Jones, Jensen y Sibani, 2010).
- **Mundos completos con organismos que se mueven.** PolyWorld, de Yaeger (1994), es el antecedente en ambición, con redes neuronales; no se parece en las preguntas.

**Referencias**
- Hraber, P. T., Jones, T. y Forrest, S. (1997). The ecology of Echo. *Artificial Life* 3, 165-190. [doi](https://doi.org/10.1162/artl.1997.3.3.165) [R]
- Watson, A. J. y Lovelock, J. E. (1983). Biological homeostasis of the global environment: the parable of Daisyworld. *Tellus B* 35, 284-289. [doi](https://doi.org/10.1111/j.1600-0889.1983.tb00031.x) [F]
- Jones, D., Jensen, H. J. y Sibani, P. (2010). Tempo and mode of evolution in the Tangled Nature model. *Physical Review E* 82, 036121. [doi](https://doi.org/10.1103/PhysRevE.82.036121) [R]
- Ray, T. S. (1991). An approach to the synthesis of life. En *Artificial Life II*, Addison-Wesley, 371-408. [pdf del autor](https://tomray.me/pubs/alife2/Ray1991AnApproachToTheSynthesisOfLife.pdf) [R, en parte]
- Yaeger, L. (1994). Computational genetics, physiology, metabolism, neural systems, learning, vision, and behavior, or PolyWorld: life in a new context. En *Artificial Life III*, Addison-Wesley, 263-298. [pdf del autor](https://shinyverse.org/larryy/Yaeger.ALife3.pdf) [F; una fuente lo fecha en 1993, y el subtítulo está sin comprobar]

## 14. Lo que propongo cambiar o añadir en los experimentos, en una lista

1. **23:** en «El coste que nadie ha escrito», citar a Redfield y otros (1997) y precisar que es la dilución del genoma, no el coste de producir machos.
2. **19:** poner nombre a la segunda explicación (Loewenthal y otros, 2022) y añadir un barrido de la tasa de mutación.
3. **22:** no dar por esperado que las crías sean más baratas hacia el polo: en muchos animales es al revés.
4. **24:** barrer el alcance del contagio y añadir el control de parásitos que no evolucionan.
5. **18 y artículo:** repetir los mundos de la puerta trasera con el ataque apagado y con semillas nuevas.
6. **Característica 1:** varios recursos que se agoten, repartidos por igual, como en Chow y otros (2004).
7. **6:** buscar los ciclos de la Reina Roja variando lo que se aprovecha de la presa.

## 15. Qué falta por mirar

- No he buscado a fondo: selección de grupo, evolución de la longevidad (característica 9), pluricelularidad (4) ni comercio (2).
- De los hallazgos sueltos, no he cotejado con bibliografía 6.4 a 6.9, 8.7, 8.17 ni 8.23 a 8.25.
- Las páginas de PubMed Central no se dejaron leer, así que los textos completos están sin abrir. Los marcados [F] son los primeros que habría que revisar.
