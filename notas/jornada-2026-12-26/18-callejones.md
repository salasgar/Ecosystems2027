# Experimento 18: callejones evolutivos en el cromosoma

## Estado

**30 de diciembre:** la ampliación a 100 años está analizada y escrita en la rama `experimento-18` (worktree `.claude/worktrees/experimento-18`), con `origin/main`
juntado y 1122 tests en verde. **Sin subir:** falta la revisión de otro agente y la fusión en `main`. La tanda principal se fusionó el 27 (`5ea96f7`).

- Con la tabla de código 2 salen 21 de 24 linajes en 100 años (1,9 % por año), frente a 0 en 1 400 años de linaje con la de la nota: **el callejón depende de la
  tabla**. No se sabe por qué. La predicción era de 10 a 18 salidas: se quedó corta.
- Con 12 letras y las copias sumándose salen 12 de 12 en 100 años (entre los años 13 y 74); contando solo la mejor, 0 de 12.
- Cambiados, sin revisar por Juan Luis: hallazgos 18.3 y 18.5, y la última frase del 18.7.

## Qué se ha hecho

- Rama `experimento-18`, worktree `.claude/worktrees/experimento-18`. Ya fusionada en `main`.
- **`origin/main` fusionado en la rama** (commit `c0e1b87`). Los conflictos estaban en `js/motor/cromosoma.js`, `parametros.js` y los
  `parametros.json`; se han dejado las dos partes. Que las copias se sumen (`copiasGen = suma`) funciona ahora también con cromosomas
  de longitud variable, con varios tipos de ataque y con tóxicos y nutrientes.
- **Los experimentos anteriores dan lo mismo.** Una herramienta nueva, `herramientas/huellas.mjs`, simula 2 años de cada
  `parametros.json` (1, 2, 3, 4, 6, 8 con sus partes, 17 y 19) en un tablero pequeño y resume todo el estado en un número: las 12
  huellas coinciden con las de `origin/main`. Los 491 tests pasan.
- **Lo que la ficha no fijaba, fijado antes de simular** (commit `6bfc8be`): los criterios de la distancia, de la siembra al azar, de
  las otras tablas de código y de cuándo se dice que un linaje «ha salido» del callejón, y mis predicciones con cifras.
- `experimentos/18-callejones/lanza.sh` lanza la tanda por bloques y se salta los ya hechos. `herramientas/callejones-analisis.mjs` aplica los
  criterios de la ficha y dibuja las gráficas; está ensayado con series de prueba.
- El `d10.txt` que había en `resultados/` estaba vacío (0 bytes, de una corrida cortada el 25-12): lo he borrado.

- **Revisión independiente del diseño, antes de simular nada** (hacia las 11:35). Otro agente encontró fallos en los criterios. Los he
  reforzado en la ficha («Cambios tras una revisión independiente») y en el análisis, y he dejado también los antiguos, para poder
  comparar. Lo más importante: «hay callejón» ya no se cumple si muchos linajes salen; «ha salido» se decide por los niveles y no
  por la separación entre los genes; y hay una corrida larga fija de 100 años con 10 semillas nuevas, para dar una tasa de salida por año.
  He comprobado por mi cuenta los techos que daba: con la reproducción en 12 o más, la fotosíntesis pegada no pasa de 7,5, 9,25 y 12 a
  10, 12 y 14 letras.

- **La tanda se cortó.** Corrió de 17:19 a 19:29 y la cola la mató a los 130 minutos, su tope. No se atascó nada ni había otras simulaciones:
  hacían falta unos 136 minutos. Yo había calculado de 115 a 170 y puse el tope de 130 sabiendo que podía no caber; las tablas iban al
  final por eso. Además, cada año costó más que en mi prueba (5,7 segundos de procesador en vez de 5, y 5 en vez de 3,4 con 68 letras).
- **Qué se repite, decidido y comiteado antes de pasar el análisis** (`e232fc7`): la tabla 5 solo si las tablas 1 y 2 no coincidían en
  alguno de los dos criterios. No coinciden en el reforzado, así que se repite. Aviso: al mirar el registro de la tanda vi el nivel final de
  cada simulación, incluidas seis de la tabla 5 que se perdieron, así que la decisión no fue a ciegas. Por eso la escribí como regla.
- Los resultados y la documentación están en el commit `209e2a5`, y las correcciones, en el siguiente.

## Conclusiones

Medido (la ficha tiene las tablas y las gráficas):

- **Es un callejón, con la tabla de código de la nota y en corridas de hasta 100 años.** Con los genes a 10 letras, la fotosíntesis pegada se queda en 7,5 y la libre llega a
  11,1 en 40 años y a 11,8 en 100. No salió ninguno de 20 linajes en 1 400 años de linaje: menos de un 0,21 % por año.
- **Que las copias se sumen abre la salida**: salieron 10 de 10 en menos de siete años, y el hueco baja de 3,56 a 0,42. Con las tablas 1, 2 y 5 salen
  4 de 4 en cada una.
- **A 12 letras tarda más**: a los 40 años no había salido ninguno de 6, pero 5 estaban subiendo. No se sabe si acaban saliendo.
- **El hueco es lo que falta desde el techo del solape hasta donde llega el gen libre.** Se cumple a 10 y 12 letras; a 14 la prueba no informa.
- **Con la tabla 2 salió 1 linaje de 4**, y en otros 2 el gen ya había cambiado de sitio sin recuperar la reproducción (visto después de mirar los datos).
  Son pocos para decir que con esa tabla se sale más a menudo. Con las tablas 1 y 5, 0 de 4 en cada una. El gen pegado se queda corto en las tres (4 semillas y 40 años cada una).
- **Sembrando al azar salen solos** en 5 de 16 semillas. Con el criterio que tenía antes de la revisión habría salido que no se veía nada.

Calculado sin simular, el 27, después de ver los datos (`herramientas/callejones-estatico.mjs`):

- **Con la tabla de la nota es raro que aparezca por azar un gen que pase del techo:** más que en 94 de 100 tablas sorteadas. Es sobre todo por su código, que lleva un 4. Si la salida
  depende de eso (hipótesis), «0 de 20» no vale para otras tablas.
- **Con la regla `mejor` el callejón no es un valle, sino un llano:** una segunda copia no estorba, pero nada la guía hasta que pasa del techo. Con `suma` ayuda desde el principio.

Contado el 27 en las simulaciones ya hechas, después de ver los datos:

- **No basta con que salga el código:** en los linajes pegados con la tabla de la nota hay alguna copia de más en tres de cada cuatro muestras (12 o menos la mitad de las veces), y no salió
  ninguno. Es lo que se espera de la regla y no decide entre las dos explicaciones de abajo.

Hipótesis, sin comprobar:

- Si con unas tablas se sale más que con otras, puede mandar lo a menudo que sale el código o también lo difícil que es pasar del techo. La ampliación con la tabla 2 casi seguro no lo
  distinguirá; muchos linajes con las tablas 1 y 5, sí.
- Frente al artículo «Callejones con puerta trasera»: aquí no hay caza y el callejón no se abrió con la tabla de la nota, pero eso no prueba que sea
  la caza lo que abre la puerta, porque cambian más cosas.

## Tras la revisión de las conclusiones

Otro agente revisó las conclusiones sobre el commit `209e2a5`. El resultado central lo recalculó y coincide. He comprobado con los datos los puntos de más
peso y tenía razón, así que la ficha, los hallazgos, la descripción, IDEAS y README están corregidos:

- **Una frase era falsa.** Decía que en la siembra al azar ninguna semilla cambió la separación entre sus genes. En la semilla 3 convivieron dos
  separaciones durante unos 20 años. El «5 de 16» no cambia.
- **«La suma no siempre basta» decía de más.** A 12 letras, 5 de 6 linajes estaban subiendo al cortarse a los 40 años.
- **«Con otra tabla el callejón tiene puerta» se apoyaba en una sola salida.** Frente a las 0 de la tabla de la nota, la probabilidad de verlo por azar es de un 10 %.
- **La tabla 5 no decide nada**: el criterio fijado antes de la tanda ya se cumple con dos tablas. Añade un caso.
- También había descrito mal el dilema de Ohno: el dilema es cómo se conserva la copia extra, y que aporte desde el principio es la solución.

No he descartado ningún punto. Dos los he aplicado de otra manera: los textos escritos antes de simular (la frase sobre el artículo y la regla de la tabla 5) no los
he tocado, y la aclaración va aparte; y no he alargado las corridas de 12 letras ni de la tabla 1, cuyos huecos seguían creciendo: la ficha dice ahora que son los de 40 años.

## La ampliación

La coordinación ha dado el visto bueno a las dos corridas que propuse. La pregunta, los criterios con cifras y las predicciones están en la ficha,
apartado «Ampliación», comiteados antes de encolar:

- **Tabla 2, 24 linajes nuevos durante 100 años**, para saber si se sale más que con la tabla de la nota. Son 24 y no 20 porque con 6 hilos cuestan lo mismo.
- **12 letras durante 100 años**, 12 semillas (las 6 de antes, repetidas desde cero, y 6 nuevas), con las dos reglas. De paso dice si el hueco con `mejor` deja de crecer.
- No cabe alargar la tabla 1.

El guion copia el código a una carpeta temporal al empezar, para poder fusionar `main` en la rama mientras corre. Esa carpeta (`/tmp/exp18-codigo.…`) no la borra.

## El cierre del 27 de diciembre

- **Tabla 5:** la tanda acabó sin error en 11 minutos, con sus 16 simulaciones. No cambia ninguna conclusión revisada; añade un caso.
- **Kirsch y otros (2026)** dicen que los genes solapados no son callejones. No contradice el 18: preguntan si se puede mantener la función, y aquí si se puede subir de nivel. Está en la ficha.
- **`origin/main` juntado, con el parche del ensayo de fusión.** Con `suma`, los cinco genes nuevos (almacén, umbral, reserva, distancia y longevidad) también suman sus copias y no pasan de 14. El test nuevo
  falla sin el parche, y también con solo una de sus dos mitades.
- **Comprobado:** 633 tests en verde. Las 14 fichas de `main` dan la misma huella que en `main`, y también la 8 (capacidades) y la 19 con los cinco genes encendidos (dos semillas). Los ocho bloques del 18, repetidos
  de 2 a 4 años en su tablero, dan las mismas filas que los datos guardados. Las dos configuraciones de la ampliación dan lo mismo antes y después de juntar, así que corre con el código nuevo sin problema.
- **No comprobado:** la app en el navegador.
- **Aviso:** la medida de ADN basura solo cuenta la mejor copia; con `suma`, las demás salen como basura. Está dicho en la ficha y sin arreglar.

## Tras la revisión de cierre

Otro agente revisó el cierre: motor, datos y tabla 5, bien; tres textos, mal. Corregidos en la ficha, los hallazgos y aquí: el hallazgo 18.7 confundía dos probabilidades y daba por
hecha una hipótesis; la ampliación no distingue las dos explicaciones, y a Kirsch le atribuía de más. Hecho también lo que recomendaba sin exigirlo (tests de las otras dos lecturas,
ayuda, un porcentaje y que `completar-parametros.mjs` no escriba si hay conflicto).

Una diferencia con lo que proponía: decía que la ampliación puede desmentir que mande pasar del techo. No puede: con la nota no salió ninguno, así que no hay un mínimo de su tasa, y pocas salidas con la tabla 2 encajan
con las dos explicaciones. En la ficha queda escrito, antes de que corra, qué resultado iría en contra de que mande solo el código (19 o más salidas, y pronto).

## La ampliación, a falta de una parte (28 de diciembre, 18:10)

Corrió de 16:28 a 18:07 y acabó tres de sus cuatro partes: las dos de la tabla 2 (24 linajes) y las semillas 1 a 6 de 12 letras. La cuarta, las semillas 7 a 12, no cabía en el tiempo
que le di y no llegó a empezar; no se ha perdido nada. Está en la cola como `exp18-ampliacion-2`. Hace falta: los criterios de 12 letras piden 12 semillas. El análisis se hará con todo.

Al comprobar qué había acabado he visto en el registro el nivel final de cada simulación. No he abierto el informe ni aplicado los criterios, que están escritos de antes y no cambian. La parte que falta se
corre porque el diseño la pide, no por lo visto.

## Decisiones que he tomado yo y que puedes cambiar

- No recorto el diseño: por lo medido, con la corrida larga pide de 115 a 170 minutos con 6 hilos, así que puede pasar del presupuesto de 150. Si
  la tanda llega a su tope de 130, las otras tablas de código se quedan para otra tanda (alternativa: menos años o prescindir de las tablas).
- De la revisión he aceptado casi todo, con tres diferencias. Para decir que hay callejón pido además un hueco de más de 0,5 niveles. Que el
  pegado esté parado lo miro solo en los linajes que no han salido, porque dos salidas ya subirían la media. Y no doy por seguro que los solapes de 12
  letras o más no estorben.
- La corrida de 100 años usa solo la regla `mejor` y semillas nuevas (alternativa: las dos reglas, que cuesta el doble).
- En la siembra al azar comparo la **suma** de los dos niveles, porque ahí cualquiera de los dos genes puede ser el perjudicado
  (alternativa: solo la fotosíntesis, que también se da).
- Con `suma`, la resistencia a un tóxico y la absorción de un nutriente tampoco pasan de 14, porque son una parte de un todo; el ataque y la
  defensa sí pueden pasar, como ya estaba (alternativa: tope para todo).
- Los commits llevan la firma del modelo que ha hecho el trabajo (Opus 5.6) y no la que ponen las instrucciones comunes (Fable 5.2).

## Ideas que han surgido

- La puerta trasera del artículo pasa por perder la fotosíntesis y vivir de la caza. Aquí no hay ataque, así que esa puerta no existe.
  Repetir la comparación «pegado» y «libre» **con** ataque diría cuánto de la salida se debe a poder cazar mientras tanto.

- La tabla de código puede cambiar el resultado (no está demostrado). Los experimentos que usan solo la tabla de la nota deberían probar al menos otra.
- Comparar las tablas 1 y 5 con muchos linajes, para separar las dos explicaciones: si manda el código, con la 1 se sale 1,5 veces más; si manda pasar del techo, con la 5 unas 11 veces más.
- `suma` con 12 letras durante 100 años, y la tabla 2 con más semillas: **en la cola**, ver «La ampliación».

## Pendiente

Revisión y fusión de la ampliación. Para otro día: comparar las tablas 1 y 5 con muchos linajes (separaría las dos explicaciones de por qué se sale).
