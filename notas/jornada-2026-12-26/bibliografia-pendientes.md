# Bibliografía pendiente: lo que faltaba por leer, y los cuatro experimentos nuevos

*Jornada del 2026-12-26, tercera ola. Leído y redactado por Claude (Opus 5.6). Sin revisar por Juan Luis. Continúa `bibliografia-a-fondo.md` y no repite lo que ya está allí.*

## Resumen: qué cambia respecto a lo que ya se sabía

1. **18, un contrapunto que hay que citar.** Kirsch y otros (2026) concluyen que los genes solapados **no** son callejones evolutivos. Su caso es otro (hebras opuestas, genes largos, código redundante), pero el artículo de los callejones tiene que decir por qué allí sí y aquí no.
2. **Puerta trasera, el precedente queda más claro.** En de Vos y otros (2015), con el ambiente fijo no es accesible ninguno de los 720 caminos, y alternando ambientes lo es el 21 %. El principio es el mismo. Lo nuestro se distingue en que nadie cambia el ambiente: cambia el oficio.
3. **23, el sexo.** Cooper (2007) mide la ventaja en ambiente **constante**, y crece con la mutación. Hace falta que compitan varias mutaciones buenas a la vez: no basta con que el ambiente cambie.
4. **23, el coste oculto.** El resumen de Redfield y otros (1997) dice que quien toma ADN se arriesga a cambiar su gen del sexo por uno que no lo tiene. Con la pareja `cualquiera`, eso se puede contar.
5. **30, la lectura más útil.** Koffel y otros (2018) dicen cuándo la sucesión va por facilitación y cuándo por competencia, y por qué los tardíos pueden entrar «solos»: no entran si son raros, pero sí si llegan muchos. Los pilotos han visto que entran solos y falta saber si es por eso.
6. **28, lo esperable.** Según Ruxton y Houston (2004), solo compensa vivir de la carroña si hacerlo bien **impide** cazar bien; si no, siempre es mejor hacer las dos cosas. Encaja con los pilotos: dos grupos solo si especializarse compensa mucho.
7. **26, lo esperable.** El trueque pide que los dos vecinos tengan cosas distintas de sobra (Tasoff y otros, 2015). Que se quede en las dos columnas de la frontera es lo que sale de ahí. Con paso libre, unos agentes que aprenden también llevan ellos la mercancía (Johanson y otros, 2022).
8. **31, una predicción rival.** Žliobaitė y Fortelius (2019) sostienen que criar deprisa solo da ventaja mientras sobra sitio. Con el tablero lleno debería contar menos. Conviene medir cuánto esperan un hueco los que ya podrían criar.
9. **29 y característica 1.** El resumen de la tesis de Shao confirma la pista: el depredador que come **en proporción** no mantiene varias presas; el que prefiere a la abundante, sí.
10. **Se corrige el cotejo anterior:** casi todo lo «no conseguido» consta como gratuito. Lo que se rechaza es la descarga automática. Debería poder abrirse a mano en un navegador, sin biblioteca universitaria (no comprobado). Los enlaces están al final.
11. **Sigue sin leerse Misevic y otros (2010)**, que era la primera en importancia. Tampoco Redfield y otros (1997). De los dos, solo el resumen.
12. **Nada de lo leído anticipa** el resultado de la puerta trasera tal como se enunció en el cotejo anterior.

## Cómo leer esto

Las etiquetas son las del cotejo anterior: **[ENTERO]** es todo el texto principal, sin suplementos salvo que lo diga; **[EN PARTE]**; **[RESUMEN]** es el resumen de la revista, leído tal cual; **[SEGUNDA MANO]** es lo que cuenta otro texto o un buscador, y no se puede citar sin abrirlo.

«Implica», «predice» y «medir» son deducciones mías, salvo que ponga que lo dicen los autores. Los experimentos 22 a 31 no tenían resultados finales al escribir esto: cuando hablo de lo que ha salido, son pilotos, muchos de una sola semilla. «No lo he encontrado» vale para unas pocas búsquedas.

---

## 1. Callejones y puerta trasera (exps. 18 y 8)

### Kirsch, Wood, Redford y Husain (2026). *arXiv* 2604.00602. [ENTERO, sin suplemento]
**Qué hacen.** Buscan con el ordenador secuencias de ADN que codifiquen dos proteínas a la vez, en **hebras opuestas** y en los tres desfases posibles. La función se estima con un modelo estadístico de cada familia de proteínas; no se fabrica nada.

**Qué dicen.**
- De las 400 parejas de aminoácidos son compatibles 52, 35 o 196 según el desfase (0, −1, −2): un 13 %, un 9 % y un 49 %.
- Con 17 familias y 136 parejas, siempre hay algún desfase en el que caben solapadas casi del todo. **Decide el desfase más que la longitud.** En los dos malos, el éxito baja del 50 % a partir de unas 200 y 150 letras; en el bueno aguanta hasta 300.
- En los casos difíciles, mejorar una proteína empeora la otra.
- Barajan el código genético (dos familias de 100 códigos). El natural sale en general mejor, aunque con una de las familias uno de los desfases resulta más fácil que con el natural.
- Entre 50 soluciones de una misma pareja siempre encuentran un camino que apenas pierde función. De ahí su conclusión: los solapes no están tan limitados como para ser «evolutionary dead-ends».
- Avisan de que su modelo no está validado lejos de las secuencias con que se entrenó.

**Implica para el 18.** No lo contradice. Allí los genes son largos, el código tiene sinónimos y se pregunta si se puede **mantener** la función cambiando la secuencia. En el 18 los genes son cortos, van en la misma hebra y se pregunta si se puede **subir de nivel**. Lo que enseña es que «callejón» depende del desfase y del código, y que hay que medirlo así.

**Medir sin simular.** Para cada tabla de código y cada separación entre los dos genes: qué parejas de niveles (fotosíntesis, ataque) son posibles, y si hay un camino sin pérdida del cromosoma pegado al libre. Y en vez de comparar solo las tablas 1, 2 y 5, barajar cien y ver dónde cae cada una.

### de Vos, Dawid, Sunderlikova y Tans (2015). Prepublicación, *bioRxiv* 016790; publicada en *PNAS* 112, 14906, [doi](https://doi.org/10.1073/pnas.1510282112). [ENTERO el texto principal de la prepublicación; de la versión de *PNAS*, solo el resumen]
**Qué hacen.** Reconstruyen en *E. coli* las 64 combinaciones de seis mutaciones entre una proteína reguladora y el trozo de ADN al que se une: 720 caminos directos.

**Qué dicen.**
- Con el ambiente fijo, **ningún camino** es accesible, ni permitiendo deshacer mutaciones. Los valles son de dos mutaciones como mínimo.
- Alternando dos ambientes, son accesibles el **21 %**.
- Funciona porque el 85 % de las mutaciones mejoran en un ambiente y empeoran en el otro, y los picos de uno no coinciden con los del otro.
- En su modelo, la salida es máxima cuando el ambiente cambia al ritmo de las mutaciones. Si cambia mucho más deprisa, se promedia y no se sale; si cambia muy despacio, hay que esperar.

**Implica para la puerta trasera.** Da dos condiciones comprobables: que el cromosoma atascado como planta **no** esté atascado como cazadora, y que el tiempo que un linaje pasa de cazadora baste para que lleguen las mutaciones.

**Medir sin simular.** En los linajes que escaparon, años pasados de cazadora frente al tiempo medio entre mutaciones útiles. Y en el cromosoma topado, cuántas mutaciones de una letra son buenas para la planta y cuántas para la cazadora.

### Covert y otros (2013). *PNAS* 110, [doi](https://doi.org/10.1073/pnas.1313424110). [RESUMEN]
- Avida. Prohíben las mutaciones dañinas y comparan. **Con ellas permitidas se llega más lejos**, porque algunas sirven de escalón para cruzar valles.
- La ventaja desaparece, o baja, si la mutación sube o baja mucho. El sexo no la quita.
- **Implica para la réplica del 8:** es la prueba que separa «otro oficio» de «valle». Se repite desde los mundos topados, deshaciendo al nacer las mutaciones que bajan la cría. Si aun así escapan, no era un valle.

### Simon-Loriere y otros (2013). *Mol. Biol. Evol.* 30, 1916, [doi](https://doi.org/10.1093/molbev/mst094). [RESUMEN]
- 117 solapes en 55 especies de virus de ARN. El solape frena la evolución, y **menos si es por un extremo** que si un gen está dentro del otro.
- **Medir en el 18, sin simular:** separar los cromosomas pegados según el solape sea por la punta o por dentro, y comparar el tope y la proporción de mutaciones neutras.

### Yedid, Ofria y Lenski (2008), y tesis de Yedid (Michigan State, 2007). [SEGUNDA MANO]
Según el buscador, el capítulo de la tesis dice que recuperar una función compleja perdida en una extinción depende de cómo hubiera evolucionado antes. **Implica:** en los linajes que vuelven de cazadora a planta, mirar si reutilizan restos del gen de antes o lo hacen de nuevo.

---

## 2. Sexo (exp. 23)

### Cooper (2007). *PLoS Biology* 5, e225. [ENTERO, y parte de los métodos]
**Qué hace.** *E. coli* que intercambia genes o no, con mutación baja o unas 35 veces mayor. Ocho líneas en cada uno de los cuatro casos, 1 000 generaciones, **ambiente constante**.

**Qué dice.**

| | Con intercambio | Sin intercambio |
|---|---|---|
| Mutación alta | +43 % de eficacia | +32 % |
| Mutación baja | +32 % | +29 % |

- La diferencia entre las dos filas es significativa (p = 0,038).
- Una mutación buena concreta tarda 300 generaciones en fijarse con intercambio y 900 sin él. Sin él, su ventaja se va perdiendo por el camino, porque compite con otras mutaciones buenas.
- Mide **velocidad de adaptación**. No mide si el gen del intercambio invade.

**Implica para el 23.** Si en el tablero solo hay una mutación buena cada vez, el sexo no puede ganar por esta vía, cambie o no el ambiente. Un «no» sin esa medida no dice nada sobre la teoría.

**Medir.** Sin simular: cuántas variantes mejores que la media coexisten, y cuánto tarda en fijarse cada una con mezcla y con `mezclaSexo=entero`. Simulando: repetir con la mutación más alta.

### Croucher y otros (2016). *PLoS Biology* 14, e1002394. [ENTERO resultados y discusión; métodos en parte]
- Tomar ADN de otros **solo beneficia si el donante es mejor** que el receptor. Si es peor, perjudica.
- Si se toman mejor los trozos cortos, el sexo sirve para **limpiar** el genoma de parásitos que se heredan de madre a hija. Casi no sirve contra los que se contagian mucho.
- Compensa solo si el parásito cuesta más que el propio sexo.
- En una comparación de genomas, los estreptococos que toman ADN llevan 0,74 virus integrados de media, y los que no, 1,85 (p = 0,0002).
- **Implica:** en el 23 la mezcla es simétrica y por posición, así que esta ventaja no puede aparecer. No es un fallo, pero hay que decirlo. Sería un experimento distinto: 23 con 24.
- **Medir sin simular:** en cada mezcla, si el donante criaba más o menos que el receptor.

### Redfield, Schrag y Dean (1997). *Genetics* 146, 27-38, [doi](https://doi.org/10.1093/genetics/146.1.27). [RESUMEN]
- Si las mutaciones dañinas se suman sin más, el intercambio sería neutro **de no ser porque quien toma ADN puede recibir la versión del gen que no intercambia**.
- Solo compensa si varias mutaciones dañinas juntas son peores que su suma. El ADN de células muertas es de peor calidad y añade un coste.
- Con los datos de entonces, los autores ven improbable que se den esas condiciones.
- **Medir sin simular:** con `cualquiera`, cuántas veces el gen del sexo se borra a sí mismo y cuántas se copia. Con `dispuesta` ese saldo debería ser cercano a cero. También, si dos mutaciones dañinas juntas hacen más daño que la suma.

### Misevic, Ofria y Lenski (2010), y tesis de Misevic (Michigan State, 2006). [RESUMEN el artículo; SEGUNDA MANO la tesis]
- Releído el resumen: el cambio tiene que ser rápido **e invertir el signo**, con funciones que pasan de malas a buenas y al revés. Mantenerse es más fácil que invadir.
- Según el buscador, la tesis usa seis ambientes, y con cambio rápido hasta el 65 % de las poblaciones acaban siendo sexuales. No citar sin abrirla.
- **Implica:** en el 23 cambia una letra al año. Hay que mirar si ese cambio convierte letras buenas en malas o solo las hace algo peores.

### Misevic, Ofria y Lenski (2006). *Proc. R. Soc. B* 273, 457-464, [doi](https://doi.org/10.1098/rspb.2005.3338). [RESUMEN]
Ya estaba en el cotejo. Sigue sin leerse entero.

---

## 3. Parásitos, extinciones y convivencia (exps. 24 y 29)

### Chow y otros (2004). Material suplementario de *Science* 305. [ENTERO el suplemento; el artículo, no]
- Avida mezclado, 3 000 organismos, 9 recursos, 25 réplicas en cada una de 7 abundancias.
- **Cómo prueban que la convivencia es estable:** meten 5 individuos de una especie entre unos 600 de cada una de las otras, **con la mutación apagada**, cinco veces. Las seis especies vuelven.
- Con recurso escaso o con unos 100 organismos quedan una o dos especies. El número depende de la abundancia y de la población.
- **Implica para el 29:** su prueba de dejar cada grupo en la cuarta parte es del mismo tipo, pero más blanda. Conviene bajar un grupo a menos del 1 % y apagar la mutación; si no, el grupo puede «volver» por mutantes de los otros.

### Shao, tesis (Universidad de Oklahoma): depredación en Tierra. [SEGUNDA MANO: resumen a través del buscador]
- El depredador que come **desproporcionadamente** de la presa común mantiene varias presas. El que come en proporción, no.
- Con mutación, la comunidad con depredación intensa es más diversa que sin ella.
- **Implica para el 6 y el 8:** se ataca a un vecino al azar, o sea, en proporción. Es una explicación posible de que la caza no dé diversidad. El experimento es barato: elegir entre varios vecinos el tipo más frecuente.

### Yedid, Stredwick, Ofria y Agapow (2012). *PLoS ONE* 7, e37233. [ENTERO, salvo el cierre y los suplementos]
- Avida, 3 600 organismos. Extinción brusca (queda el 0,1 % o el 1 %) o prolongada (el recurso baja durante 5 000 pasos).
- El antepasado común anterior se conserva en el 89 % de los controles, en el 48 % con la brusca fuerte y en el 27 % con la prolongada fuerte.
- La prolongada selecciona organismos que crían deprisa y hacen pocas cosas. Se siguen perdiendo ramas durante la recuperación.
- **Implica para el 24:** el antepasado común se acerca por cualquier bajón de población, no solo por parásitos. La comparación pide un control sin parásitos **con el mismo tamaño de población**, o corregir por él.

### Boots y Sasaki (1999). *Proc. R. Soc. B* 266, 1933-1938. [SEGUNDA MANO: fragmentos del resumen]
- Cuanto más local es el contagio, menos daño hace el parásito que gana. Al aumentar los contagios lejanos, el daño sube despacio y luego de golpe.
- **Medir en el 24:** daño del parásito según a qué distancia contagia. Pide simular.

### Suplementos
- **Zaman y otros (2014)** [ENTERO: es una sola figura]. Cincuenta réplicas que empiezan con hospedadores ya complejos. En todas aparecen durante un tiempo subpoblaciones simples, y según el pie los parásitos vuelven a empujar hacia lo complejo. **Para el 24:** empezar también desde hospedadores ya resistentes, para ver si se llega al mismo sitio desde los dos lados.
- **Xue y Goldenfeld (2017)** [NO CONSEGUIDO]. La versión de arXiv no lo trae. El texto principal dice que, con número de especies libre, salen las mismas tres fases según la mutación.
- **Lenski y otros (2003)** [NO CONSEGUIDO]. El servidor de la revista dio error.
- **Moreno y Ofria (2022)** [NO LEÍDO]. Hay una [carpeta pública](https://osf.io/g58xk/) con borrador, datos y vídeos; solo he visto la lista de archivos.

---

## 4. Vivir en grupo (exp. 25)

### Goldsby y otros (2014). *PLoS Biology* 12, e1001858. [ENTERO; los suplementos, no]
- 400 organismos de hasta 25 células; 30 réplicas. Trabajar da recursos, pero **estropea el genoma** de quien trabaja.
- Salen células que trabajan y no se reproducen, con daño intermedio. Sin daño o con muchísimo, no.
- Hay un paso intermedio necesario: impidiéndolo, las no reproductoras se quedan en el 6 %, frente al 72 %.
- Si se introducen tramposos que no renuncian a reproducirse, suben al principio y acaban extinguidos.
- Tampoco sale si el recurso no se agota.
- **Implica para el 25:** allí defender es gratis, así que no puede haber ni tramposos ni reparto de tareas. El control de **introducir tramposos** solo tendría sentido si defender costara. Cada organismo de Goldsby nace de una sola célula, así que todas son parientes: en el 25 hay que medir el parentesco entre pegados.

### Ratcliff y otros (2012), levaduras. *PNAS* 109, 1595, [doi](https://doi.org/10.1073/pnas.1115323109). [RESUMEN]
Los grupos aparecen deprisa y son **de un solo clon**, lo que reduce el conflicto interno. Después aparece una división del trabajo sencilla: más células que mueren, y con eso más propágulos.

### Boraas y otros (1998), algas con depredador. *Evol. Ecol.* 12, 153-164. [SEGUNDA MANO: resumen a través del buscador]
En menos de 100 generaciones domina la forma en colonia. Empieza con grumos de decenas o cientos de células y acaba en **colonias de ocho**, casi inmunes y aún bien alimentadas. **Medir en el 25:** si el tamaño de grupo tiene un óptimo, y si baja con el tiempo después de subir.

### Biswas y otros (2014), *ALIFE 14*, 641-648. [NO CONSEGUIDO]
Localizado, [doi](https://doi.org/10.7551/978-0-262-32621-6-ch103), sin resumen. No confundirlo con el de Olson y otros (2015), ya leído.

---

## 5. Crías y latitud (exp. 22)

- **Marshall y otros (2018)**, [doi](https://doi.org/10.1111/1365-2435.13099) [RESUMEN]. Con la latitud, la cría es mayor en peces, anfibios, invertebrados y aves, y **menor en plantas y tortugas**. Las crías grandes gastan, en proporción, menos energía hasta valerse por sí mismas.
- **Pettersen y otros (2019)**, [doi](https://doi.org/10.1111/ele.13213) [RESUMEN]. 72 especies de sangre fría. Al calentar, el desarrollo se acelera más que el gasto, y criar sale más barato; con frío compensa la cría grande. Confirma de primera mano (por el resumen) lo que el cotejo decía de segunda: la explicación es **la temperatura**.
- **Implica:** el modelo no tiene temperatura ni desarrollo, así que ni un «sí» ni un «no» del 22 confirma o desmiente a estos autores. Si se cita una comparación, los organismos que viven de la luz se parecen a las plantas, donde el patrón va al revés.

---

## 6. Trueque de dos recursos (exp. 26)

### Qué predice la bibliografía

| Condición | Quién lo dice | En el 26 |
|---|---|---|
| Los dos socios tienen que diferir en lo que les cuesta conseguir cada cosa | Tasoff 2015 | Solo difieren a los lados de la frontera |
| Con parejas estables, el espacio ayuda; con mezcla media, puede estorbar | Momeni 2013; Vostinar 2019 | Con el tablero lleno, siempre los mismos vecinos |
| Que se mantenga no quiere decir que aparezca | Vostinar 2019 | Se empieza desde cero: es la pregunta difícil |
| Si la cantidad entregada puede evolucionar, baja a cero, salvo que dar más traiga más | Doebeli y Knowlton 1998 | Es fija, uno por uno: no se pone a prueba |
| Quien puede hacerlo todo no necesita socio | Vostinar 2019; Oliveira 2014 | Con huecos, cada uno va a buscar lo que le falta |

### Tasoff, Mee y Wang (2015). *PLoS ONE* 10, e0132907. [ENTERO, sin apéndice]
- Dos especies que fabrican dos sustancias necesarias e intercambian parte. Teoría económica, y una prueba con *E. coli*.
- **La ventaja comparativa es necesaria** para que el cambio beneficie a ambas y para que convivan de forma estable. Cuanto menor es, menos combinaciones estables hay; sin ella, ninguna.
- Quien da más hace crecer más al conjunto, hasta un máximo, pero pierde peso relativo. Lo comprueban con las bacterias.
- Reconocen que un mutante que no da nada **puede invadir**, y dejan fuera cómo se evita.

### Momeni, Waite y Shou (2013). *eLife* 2, e00960. [ENTERO; el final de los métodos, no]
- Levaduras y simulación: dos cooperadoras que intercambian y una tramposa que crece un 2 % más.
- En superficie ganan las cooperadoras; si se remueve, la tramposa. Se ordenan solas, sin reconocerse: donde hay cooperadora, el socio crece y la rodea. En la simulación aguanta tramposas con una ventaja del 50 %.
- **Hace falta sitio libre donde crecer.** Con todo ocupado desde el principio, las cooperadoras no ganan.
- **Medida copiable:** cuántos vecinos «del otro tipo» tiene quien comercia, dividido entre los que tiene quien no.

### Vostinar y Ofria (2019). *Artificial Life* 24, 229-249; leído en *bioRxiv* 393868. [ENTERO]
- Hospedador y simbionte que dan o roban. 20 réplicas, 100 000 pasos.
- Partiendo de una población variada, cooperan en cuanto el simbionte pasa a la cría de su hospedador algo más del 10 % de las veces. **Partiendo de neutros no aparece**: el simbionte se extingue salvo al 100 %.
- Con reproducción local, el resultado cambia de signo: ayuda con un 30 % de herencia y estorba con un 60-70 %. (En la prepublicación, el pie de la figura 18 dice lo contrario que el texto; me fío del texto y de sus cifras.)
- Si el hospedador puede usar los dos recursos por sí mismo, el simbionte se extingue.

### Johanson y otros (2022). *arXiv* 2205.06760. [EN PARTE: resumen, radio de trato, regiones y fronteras, conclusiones]
- Agentes que **aprenden** (no evolucionan) a producir, cambiar y consumir dos frutas en un mapa con una región rica en cada una.
- Aprenden a comerciar incluso solo con el vecino pegado, aunque más despacio.
- **Con paso libre** llevan la fruta a la zona neutral y hay un solo precio. **Con muros por los que se puede tratar pero no pasar**, casi todos los tratos ocurren en la frontera y aparecen precios distintos: cerca de 3 por 2 a un lado y de 2 por 3 al otro. Algunos se hacen intermediarios.
- **Si solo pueden regalar o soltar, sin trato simultáneo, no aprenden a comerciar.**

### Otros
- **Werner y otros (2014)**, *PNAS* 111, 1237 [ENTERO, salvo las últimas líneas]. Es una revisión. Para hablar de «mercado» piden dos clases de comerciantes, poder elegir socio y precios que varíen. **El 26 no cumple las dos últimas:** mejor llamarlo intercambio o trueque, no mercado.
- **Hoeksema y Schwartz (2003)**, [doi](https://doi.org/10.1098/rspb.2002.2312) [RESUMEN]. El beneficio depende de lo distintos que sean los socios al conseguir y al necesitar, y de la forma del compromiso entre conseguir una cosa y otra.
- **Doebeli y Knowlton (1998)**, [doi](https://doi.org/10.1073/pnas.95.15.8676) [RESUMEN]. Lo de la tabla: además del rendimiento creciente, piden espacio.
- **Oliveira y otros (2014)**, [doi](https://doi.org/10.1073/pnas.1412673111) [RESUMEN]. El intercambio solo evoluciona con mezcla intermedia, por el riesgo de depender de otro. Puede **bajar** la producción total.

### Qué tendría que medir el 26
- **Ventaja comparativa real:** en cada pareja de vecinos, cuánto difieren en lo que les sobra, y si los tratos ocurren donde difieren. Es la predicción más directa.
- **Si el trueque avanza en cadena:** si el mineral raro pasa de la segunda columna a la tercera.
- **Crías por ciclo del conjunto**, con trueque y sin él. Que suba el gen no implica que el conjunto gane.
- **Aparecer frente a mantenerse:** una serie que empiece con el gen alto. Si se mantiene con contraste 0,6 y no aparece, el problema es arrancar.
- **Muro de una casilla** que deje tratar y no pasar, en el mundo con huecos: separa «no compensa» de «es más fácil ir andando».

---

## 7. Carroña (exp. 28)

### Ruxton y Houston (2004a). Energetic feasibility of an obligate marine scavenger. *Mar. Ecol. Prog. Ser.* 266, 59-63. [ENTERO]
- Cuenta de energía: se puede vivir de carroña si la densidad de energía supera **(R + αS) / (2αvd)**, donde R es el gasto en reposo, S el de moverse, α la parte del tiempo buscando, v la velocidad y d la distancia a la que se detecta.
- Con supuestos adversos a propósito, un pez de 1 kg necesita 0,43 J/m² y uno de 10 kg, 1,8; estiman que hay 4,4. Concluyen que es viable.
- Avisan de que la media no basta: la carroña viene en paquetes, y hay que aguantar entre uno y otro. Eso favorece reservas grandes.

### Ruxton y Houston (2004b). Obligate vertebrate scavengers must be large soaring fliers. *J. Theor. Biol.* 228, 431-436, [doi](https://doi.org/10.1016/j.jtbi.2004.02.005). [RESUMEN]
- Entre los vertebrados actuales, solo los buitres viven solo de carroña. Los voladores ganan porque registran terreno más deprisa.
- **La idea que importa:** para planear bien, los buitres perdieron la agilidad para matar. En los mamíferos no hay ese compromiso, y siempre será mejor poder hacer las dos cosas.

### Kane y otros (2017). A recipe for scavenging in vertebrates. *Ecography* 40, 324-334. [ENTERO]
- Revisión, sin modelo. No hay una raya entre cazar y carroñear: es un **continuo**, y casi todos los carnívoros vertebrados comen algo de carroña. En las hienas puede pasar del 90 %.
- Todo se resume en **con qué frecuencia se encuentra** y **cuánto cuesta aprovecharla**. Unos 10 °C más pueden doblar la velocidad de descomposición.
- La carroña puede aumentar la caza (más depredadores) o reducirla (comen sin cazar).

### Otros
- **Dermody y otros (2011)**, *PLoS ONE* 6, e24635 [ENTERO]. Buitres simulados que evolucionan su manera de volar. Encuentran más carroña si salen todos del mismo sitio, porque ven bajar a los demás. **Aviso:** pese al título, no simula el paso de cazador a carroñero.
- **Mellard y otros (2021)**, [doi](https://doi.org/10.1002/ece3.7525) [RESUMEN]. Modelo con dos carroñeros facultativos. Lo más probable es que carroñear **suba** las capturas; con las poblaciones fijas casi no influye.
- **Yoshida (2026)**. To what extent does facultative scavenging contribute to the persistence of predatory species? *Ecological Modelling* 522, 111801, [doi](https://doi.org/10.1016/j.ecolmodel.2026.111801) [SEGUNDA MANO]. La ficha está comprobada en Crossref; el contenido, no: no he visto ni el resumen. Según un fragmento del buscador, es un modelo evolutivo en el que la mayoría de los depredadores acaban siendo facultativos y duran más. **Por el tema, puede ser lo más parecido al 28:** leerlo antes de dar el 28 por nuevo.

### Qué implica y qué tendría que medir el 28
- **Que casi todos coman un poco es lo esperable**, y que el oficio dependa del exponente de especialización, también. Lo que puede aportar es **a partir de qué valor**, y que el carroñero siga cazando, que es lo que describe Kane.
- **La cuenta de Ruxton y Houston, hecha con el tablero:** energía de carroña por casilla × probabilidad de dar con ella en un ciclo, frente al gasto de quien solo comiera eso. Dice sin simular si un carroñero puro *podría* vivir en cada serie. Si podría y no aparece, lo impide la competencia, no la comida.
- **Tiempo entre comidas** del carroñero y cuánto aguanta su reserva.
- **Distribución de la parte de carroña en la dieta**, no solo si hay dos grupos: un pico o dos.
- **Capturas por organismo con carroña y sin ella**, para compararse con Mellard.
- **Simulando:** detectar a más de una casilla. En la fórmula, la distancia pesa tanto como la velocidad.

---

## 8. Sucesión (exp. 30)

### Koffel, Boudsocq, Loeuille y Daufresne (2018). Facilitation- versus competition-driven succession. *Ecology Letters* 21, 1010-1021. [ENTERO, sin apéndices]
Leído en [HAL](https://hal.sorbonne-universite.fr/hal-02273135). **Es la lectura que más sirve al 30.**

**Modelo.** Plantas que fijan nitrógeno más o menos; cuanto más fijan, peor cogen el fósforo. Lo que muere vuelve en parte al suelo. Llegan especies de una en una, en pequeña cantidad y al azar. No hay espacio.

**Qué dice.**
- **Con suelo pobre en nitrógeno y rico en fósforo, facilitación:** orden bastante repetible, sube la biomasa y cada especie permite la siguiente.
- **Con suelo rico en nitrógeno, competencia:** casi cualquiera puede llegar primero, el orden es imprevisible y cada llegada cierra la puerta a otras.
- Hay especies que en la roca **no entran si son pocas, pero se mantienen si son muchas**, porque se hacen su propio suelo. Son dos estados posibles con las mismas reglas.
- **El final es frágil.** Las especies tardías dependen de ese suelo, y un golpe grande puede devolverlo todo a la roca.
- Proponen una prueba mejor que quitar a los pioneros: **quitar especies de cualquier etapa**. Si hay facilitación, la sucesión se retrasa; si hay competencia, no. Y otra: abonar. La facilitación debería desaparecer.

**Implica para el 30.**
- Los pilotos dicen que los que piden mucho también entran solos. En este modelo eso pasa si llegan **muchos a la vez**, y una franja vieja entera al lado los manda sin parar. La prueba es sembrar unos pocos, lejos de la frontera.
- **Diferencia que hay que decir:** aquí nadie fabrica suelo. Lo suelta la roca, y solo se queda si hay alguien. Se parece más a retener que a fijar nitrógeno.
- Si el suelo ya está hecho y llegan primero los que piden mucho, es lo que Koffel espera al abonar.

### Los clásicos
- **Connell y Slatyer (1977)**, [doi](https://doi.org/10.1086/283241) [RESUMEN]. Tres vías: **facilitación** (los primeros preparan el sitio), **tolerancia** (los tardíos aguantan con menos recurso) e **inhibición** (los primeros estorban hasta que mueren). Decían que la facilitación tiene apoyo sobre todo en tierra nueva, y que la mejor respaldada es la inhibición.
- **Tilman (1985)**, [doi](https://doi.org/10.1086/284382) [RESUMEN]. El relevo sale de que cambia la proporción entre dos recursos, suelo y **luz**. En el 30 la luz es uniforme y nadie da sombra, así que esta vía no puede salir.
- **Kylafis y Loreau (2008)**, [doi](https://doi.org/10.1111/j.1461-0248.2008.01220.x) [RESUMEN]. Plantas que mejoran su suelo sobreviven donde no podrían, **si empiezan siendo bastantes**. Para que evolucione, el beneficio tiene que volver directamente a quien lo hace.
- **Champagnat y otros (2026)**, *arXiv* 2611.17271 [EN PARTE: introducción, resultado principal y planteamiento del primer ejemplo]. Teoremas sobre poblaciones que cambian despacio su ambiente. Sirve como cita de que el relevo puede salir de reglas así; no da cifras comparables.

### Qué tendría que medir el 30
- **Las tres vías a la vez**, porque pueden darse juntas: velocidad de avance de los que piden mucho con los primeros, sin ellos y con primeros que no dejan suelo. Ya está en las series. Falta ponerle los nombres de Connell y Slatyer: ayudan más que estorban, estorban más que ayudan, o da igual.
- **Entrar siendo pocos frente a siendo muchos.** Pide simular.
- **Cómo de repetible es el orden** entre semillas. Koffel predice más orden con la roca pobre que con el suelo ya hecho. Sale de lo guardado.
- **Quitar valores intermedios**, no solo los primeros. Pide simular.
- **Fragilidad del final:** en la serie de la lava, si al borrar un trozo grande se vuelve a lo de antes o se queda en la roca, y a partir de qué tamaño.

---

## 9. Tamaño del cuerpo (exp. 31)

### Qué predice la bibliografía

| Qué se maximiza | Quién | Qué da |
|---|---|---|
| Energía convertida en crías por unidad de tiempo, limitada por dos pasos | Brown, Marquet y Taper 1993 | Un óptimo intermedio, unos 100 g en mamíferos |
| Reparto entre crecer y criar, con mortalidad según el tamaño | Kozłowski y Weiner 1997 | Un óptimo distinto en cada especie |
| Velocidad de cría mientras sobra recurso; captar energía cuando está todo ocupado | Žliobaitė y Fortelius 2019 | Ventaja del pequeño solo al principio |
| Nada: deriva con un mínimo, sesgo hacia arriba y más extinción de los grandes | Clauset y Erwin 2008 | Muchos pequeños y una cola de grandes |
| Comer y no ser comido, y competir con los parecidos | Roy y otros 2024 | Sube, sube a golpes o baja, según el caso |

### Žliobaitė y Fortelius (2019). *bioRxiv* 536920. [ENTERO, salvo un tramo de la demostración]
- Con recursos de sobra, la población crece como masa^−0,25: los pequeños se expanden antes. Con todo ocupado, el crecimiento depende de lo que se quita a otros, **y el tamaño deja de importar**.
- De ahí sacan la regla de Cope: tras una extinción ganan los pequeños, y al llenarse caben también los grandes. Es teoría, con una sola simulación ilustrativa.
- **Implica para el 31:** la ficha predice que competir con los vecinos no mueve el óptimo. Esto no dice que lo mueva, pero sí que la **fuerza** de la selección debería caer al llenarse el tablero.

### Clauset y Erwin (2008). *Science* 321, 399-401; leído en *arXiv* 0901.0251. [ENTERO el texto y el principio de los apéndices]
- Con tres piezas (mínimo de 2 g, crecimiento medio del 4,1 % de antepasado a descendiente, y extinción que sube con el tamaño) reproducen los tamaños de 4 002 mamíferos. Quitando alguna, el ajuste empeora.
- **Implica:** que la media suba al empezar cerca del mínimo **no prueba que ser grande compense**. El 31 lo resuelve bien: empieza también desde grandes y lleva un gen testigo.

### Roy, Brännström y Dieckmann (2024). *Communications Biology* 7, 38. [ENTERO]
- Modelo de comunidades en que evolucionan el tamaño y el nicho. El grande come al pequeño, mejor con cierta diferencia de tamaño, y los de tamaño parecido se estorban.
- **Solo con el tamaño:** crece y se parte en varios tamaños que conviven; en el ejemplo, tres.
- **Con extinciones fáciles:** los mayores desaparecen y otros crecen hasta ocupar su sitio, una y otra vez.
- **Con mucho estorbo entre parecidos y nicho que evoluciona:** el tamaño **baja** a golpes.
- **Implica:** responde en teoría a la idea del 31 de si con caza puede partirse la población. Sí, si hay una diferencia de tamaño ideal para cazar. Si cualquiera mayor come a cualquiera menor, no es su caso.

### Solo el resumen
- **Brown, Marquet y Taper (1993)**, [doi](https://doi.org/10.1086/285558). La fila de la tabla. Su criterio no es ni el del 31 (antes junta una cría) ni el del máximo sobrante. Vale la pena calcular también lo que daría con las reglas del 31.
- **Kozłowski y Weiner (1997)**, [doi](https://doi.org/10.1086/285994). El tamaño óptimo sale de producción **y mortalidad**. En el 31 la muerte es igual para todos y la cría nace ya con su tamaño, así que falta la mitad de lo que en ellos decide.

En vida artificial **no he encontrado** un experimento sobre el tamaño óptimo por superficie y volumen; he hecho dos búsquedas dirigidas a eso.

### Qué tendría que medir el 31
- **La espera:** qué parte del tiempo pasa cada organismo con energía para criar y sin hueco. Si es mucha, criar deprisa cuenta poco.
- **La fuerza de la selección**, no solo dónde para: cuánto tarda en volver al óptimo desde cada lado, con más y con menos huecos.
- **Con caza:** si el histograma de tamaños tiene uno o varios picos, y la proporción de tamaños entre quien come y quien es comido.
- **Tablero vacío que se llena:** si el tamaño medio baja al principio y sube después. Pide simular.

---

## 10. Simbiosis digital en general

**Vostinar y otros (2021)**, *Front. Ecol. Evol.* 9, 739047. [ENTERO, salvo el final del último apartado]. Lo que cuenta de otros es **de segunda mano**:
- Pachepsky y otros (2002): con desechos constantes evoluciona el que unos coman lo que otros tiran, y hay más formas de vida. Su control es **un desecho al azar**, con la misma cantidad de recurso. Es copiable si se hace la idea del 29 de que el desecho de uno sea el recurso de otro.
- Rocabert y otros (2017): eso solo es estable si el recurso varía en el tiempo.
- Ray (1992): 8 «especies» sin parásitos y 16 con ellos.
- Los autores dicen que, hasta donde saben, en Avida los parásitos **nunca han bastado** para que gane el sexo. Importa si se junta el 23 con el 24: un «no» sería lo ya visto.

---

## Qué convendría medir o añadir, por experimento

| Exp. | Sin simular más (de lo guardado o en cola, si se guardó el dato) | Con simulaciones |
|---|---|---|
| **18** callejones | Niveles compatibles por tabla y separación, y si hay camino sin pérdida (Kirsch). Solape por la punta o por dentro (Simon-Loriere) | Muchas tablas barajadas en vez de tres |
| **8** puerta trasera | Tiempo de cazadora frente a tiempo entre mutaciones útiles (de Vos). Mutaciones buenas para cada oficio en el cromosoma topado | Repetir deshaciendo al nacer las mutaciones dañinas (Covert) |
| **22** crías | Nada nuevo. No presentar el patrón de Marshall como prueba a favor ni en contra | Un coste de desarrollo que dependa de la temperatura, si se quiere comparar con Pettersen |
| **23** sexo | Variantes buenas a la vez y tiempo de fijación (Cooper). Saldo de copias del gen del sexo (Redfield). Donante mejor o peor que receptor (Croucher) | Mutación más alta. Cambio que invierta el signo. Empezar con el 5 % y con el 95 % (Misevic) |
| **24** parásitos | Antepasado común corregido por el tamaño de la población (Yedid) | Empezar desde hospedadores resistentes (Zaman). Distancia de contagio (Boots). Barrido de mutación (Xue) |
| **25** colonias | Parentesco entre pegados. Tamaño de grupo a lo largo del tiempo (Boraas) | Que defender cueste, e introducir tramposos (Goldsby) |
| **26** trueque | Diferencia de sobrantes entre vecinos y dónde hay tratos (Tasoff). Avance en cadena. Crías del conjunto | Empezar con el gen alto (Vostinar). Muro que deje tratar y no pasar (Johanson) |
| **28** carroña | ¿Podría vivir un carroñero puro? (cuenta de Ruxton y Houston). Tiempo entre comidas. Dieta como distribución. Capturas con carroña y sin ella | Detectar a más distancia |
| **29** recursos | Si el grupo que vuelve desciende de los que quedaron | Bajar cada grupo a menos del 1 % con la mutación apagada (Chow). Depredador que prefiera al tipo abundante (Shao) |
| **30** sucesión | Cómo de repetible es el orden entre semillas. Clasificar cada serie en ayuda, estorbo o da igual (Connell y Slatyer) | Sembrar unos pocos tardíos lejos de la frontera. Quitar valores intermedios. Borrados de distinto tamaño (Koffel) |
| **31** tamaño | Tiempo esperando hueco con energía de sobra. Óptimo según Brown. Picos de tamaño en las series con caza | Tablero vacío que se llena (Žliobaitė). Diferencia de tamaño ideal para cazar (Roy) |

**Por dónde empezaría:** (1) la matriz de niveles compatibles del 18, porque responde a Kirsch y no gasta cola; (2) la cuenta del carroñero puro del 28, por lo mismo; (3) sembrar pocos tardíos en el 30, que decide cómo se lee su resultado principal; (4) apagar la mutación en la prueba del 29.

---

## Lo que sigue sin conseguirse, y cómo abrirlo

He intentado cada una desde la editorial, los archivos abiertos y los repositorios, según el caso. Rechazan los programas automáticos. También intenté bajar las copias del Internet Archive; el control de permisos de la sesión **lo denegó** y no lo he intentado por otra vía. Que se abran a mano no está comprobado.

**Constan como gratuitas; probar a mano en el navegador, por este orden:**

| Trabajo | Enlace | Para |
|---|---|---|
| Misevic y otros (2010) | [PDF en la revista](https://academic.oup.com/jhered/article-pdf/101/suppl_1/S46/6821655/esq017.pdf) | 23 |
| Redfield y otros (1997) | [PMC1207942](https://pmc.ncbi.nlm.nih.gov/articles/PMC1207942/) | 23 |
| Tesis de Shao | [shareok.org](https://shareok.org/handle/11244/319169) | 6, 8, 29 |
| Covert y otros (2013) | [PMC3752215](https://pmc.ncbi.nlm.nih.gov/articles/PMC3752215/) | 8 |
| de Vos y otros (2015), versión final | [PMC4672788](https://pmc.ncbi.nlm.nih.gov/articles/PMC4672788/) | 8 |
| Tesis de Chow | [thesis.library.caltech.edu](https://thesis.library.caltech.edu/2478/) | 29 |
| Misevic y otros (2006) | [PMC1560214](https://pmc.ncbi.nlm.nih.gov/articles/PMC1560214/) | 18, 23 |
| Simon-Loriere y otros (2013) | [PMC3708502](https://pmc.ncbi.nlm.nih.gov/articles/PMC3708502/) | 18 |
| Boots y Sasaki (1999) | [PMC1690306](https://pmc.ncbi.nlm.nih.gov/articles/PMC1690306/) | 24 |
| Ratcliff y otros (2012) | [PMC3277146](https://pmc.ncbi.nlm.nih.gov/articles/PMC3277146/) | 25 |
| Marshall y otros (2018) | [PDF en la revista](https://onlinelibrary.wiley.com/doi/pdfdirect/10.1111/1365-2435.13099) | 22 |
| Biswas y otros (2014) | [doi](https://doi.org/10.7551/978-0-262-32621-6-ch103) | 25 |
| Tesis de Misevic y de Yedid | [Misevic](https://d.lib.msu.edu/etd/34067), [Yedid](https://d.lib.msu.edu/etd/38405) | 23, 8 |
| Doebeli y Knowlton (1998); Oliveira y otros (2014) | [PMC21135](https://pmc.ncbi.nlm.nih.gov/articles/PMC21135/), [PMC4273359](https://pmc.ncbi.nlm.nih.gov/articles/PMC4273359/) | 26 |

**Sin copia abierta localizada:** Yoshida (2026), Boraas (1998), Pettersen (2019), Yedid, Ofria y Lenski (2008), Shao y Ray (2010), el artículo de Chow (2004), Ruxton y Houston (2004b), Connell y Slatyer (1977), Tilman (1985), Kylafis y Loreau (2008), Brown (1993) y Kozłowski y Weiner (1997). Para estas sí haría falta una biblioteca.

**Suplementos que faltan:** Lenski (2003) y Xue (2017).
