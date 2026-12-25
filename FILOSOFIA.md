# Filosofía de Ecosystems2027

Escrita por Juan Luis el 2026-12-25. Es el criterio para decidir qué experimentos merece la pena
hacer y cómo plantearlos.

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

## Dónde está cada una (a 2026-12-25)

Esta parte no es de Juan Luis: es un cruce con lo hecho, redactado por Claude, y envejece. Lo que
manda son las fichas de [experimentos/](experimentos/), [HALLAZGOS.md](experimentos/HALLAZGOS.md) e
[IDEAS.md](experimentos/IDEAS.md).

| Nº | Característica | Lo hecho | Ideas ya recogidas en [IDEAS.md](experimentos/IDEAS.md) |
|---|---|---|---|
| 1 | Biodiversidad | El [experimento 6](experimentos/06-ataque-fotosintesis-defensa/EXPERIMENTO.md) es el único con reglas iguales para todos y la estrategia en los genes (ataque, fotosíntesis y defensa que suman 100). Todavía no da diversidad: toda la población acaba en la misma «paz armada» (hallazgo 6.2). En los experimentos 2, 3 y 4 hay varias especies, pero la especie viene dada y se hereda sin cambios. | La biodiversidad como criterio para fijar los costes · Evolución gradual · Que el músculo cueste también en reposo · Para la consistencia: Inercia genética y Las dos estrategias de adaptación |
| 2 | Cooperación y comercio | El gen de parentesco del experimento 6: parte de la paz es porque no se quiere atacar, pero el umbral no se fija en un grado de parentesco concreto (hallazgo 6.11). De comercio, nada. | Altruismo y sectarismo · Parasitismo, simbiosis y cooperación entre especies · Comercio y aparición del dinero |
| 3 | Medio físico | Es lo más trabajado: las estaciones y la latitud en los experimentos 1-3, y la comparación con y sin día y noche en el 6. Las barreras geográficas tienen el código hecho y el experimento 5 diseñado, sin ejecutar. | Barreras, zonas climáticas y reservas naturales · Sustancias, agua y relieve · El frente de expansión: biotopos infinitos · Experimentos abstractos (topología) |
| 4 | Pluricelularidad | Nada. | Superorganismos y pluricelulares · Colonia de hormigas · Fusión de individuos · Soldados ciegos |
| 5 | Orden a partir del caos | Casi nada: el experimento 6 se siembra con repartos al azar, y arrancar exige más luz que mantenerse (hallazgo 6.5). Pero los genomas son unas pocas cifras, no algo que pueda ser incoherente. | Código genético multifunción (trae justo este experimento: sembrar organismos al azar hasta que alguno prospere solo) |
| 6 | Complejidad | El [experimento 4](experimentos/04-depredadores/EXPERIMENTO.md) (plantas, herbívoros y carnívoros) buscaba que quitar los carnívoros llevara a extinciones. No salió: sin carnívoros tampoco se extingue nadie, así que la hipótesis quedó sin poder ponerse a prueba. Con carnívoros, los herbívoros oscilan más. | Especies invasoras · Exclusión competitiva · Sucesión ecológica en tierra nueva · Carroñeros |
| 7 | Reproducción sexual | Nada: el motor no tiene sexos ni genes con alelos. | Reproducción sexual frente a asexual · Atracción sexual · Fusión de individuos · Ciclos de vida con fases |
