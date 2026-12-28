# Revisión de las conclusiones del experimento 25 (colonias)

**Fecha:** 2026-12-28. **Commit revisado:** `991b987` (rama `experimento-25`, con `origin/main` `f022c98` ya junto). Primera pasada.

**Veredicto:** las conclusiones se sostienen con matices que hay que escribir. **Se puede fusionar tras corregir lo MEDIO**, que es solo texto: ni el motor, ni la tanda, ni los criterios.

**Hallazgos:** 0 graves, 5 medios, 7 menores.

En lo que sigue, «ficha» es `experimentos/25-colonias/EXPERIMENTO.md`. Lo marcado **[verificado]** lo he calculado o ejecutado yo; lo demás es lectura o suposición, y lo digo.

## GRAVE

Ninguno.

## MEDIO

### M1. El umbral se cuenta como un sí o no, y es una subida gradual que pasa el corte por poco

**Dónde:** `experimentos/HALLAZGOS.md:542` (25.2), ficha `:342` y resumen `:9`, `experimentos/IDEAS.md:32` y `:1069`, `descripcion.html:13`, y la nota.

- **[verificado]** Las cifras son correctas. Con q = 0,1 el exceso es 0,172 (0,1497 a 0,194) y se pedía una media de 0,15. Las 6 semillas: 0,183, 0,183, 0,181, 0,129, 0,183 y 0,174. El criterio se cumple tal como estaba escrito.
- **El 3 % también hace algo:** el apego sube 0,098 (0,080 a 0,116) sobre `lejos-ancla`. La ficha lo dice en `:260`; los otros sitios, no. Los apegos con q = 0, 0,03, 0,1, 0,3 y 1 son 0,427, 0,525, 0,684, 0,821 y 0,893: no hay un escalón.
  «Entre 3 % y 10 %» es donde se cruza el corte de 0,15 que elegimos. El punto en que unirse deja de perjudicar (exceso 0) queda hacia q = 0,025 si se interpola, cerca del 0,02 que el autor calculó antes.
- **Los bordes tocan justo a este sí.** El propio `posterior.txt` da, para `lejos-def0.1` el último día, un exceso de 0,199 junto a los polos y 0,120 (0,072 a 0,168) en el centro; diferencia 0,079 (0,020 a 0,138). La ficha
  (`:330`) cita esa cuenta para `r8-ancla` y `lejos-ancla`, pero no para esta serie, que es a la que más le afecta.
- **[verificado, pruebas cortas mías; ver el final]** `lejos-def0.1` en 16 × 128 (mismas casillas, cuatro veces menos borde), años 4 a 8, 3 semillas: exceso 0,145, frente a 0,203 en 64 × 32 en esos mismos años (6 semillas).
  La diferencia no es concluyente (0,058, error típico 0,027), y en el apego es menor (0,659 y 0,673).

**Lo que sí es firme:** con q = 0,1 el apego sube 0,257 (0,248 a 0,265) sobre `lejos-ancla`, que tiene los mismos bordes. Que una defensa del 10 % empuja el gen hacia arriba no está en duda.

**Propongo** para 25.2, y lo mismo en los demás sitios: «Cuanto más defienden los unidos, más sube el apego, sin un salto. Con el 10 % de las veces ya se cumple el criterio fijado, por poco (exceso 0,172; se pedía 0,15); con el 3 %,
no: compensa el coste de nacer unido y poco más (6 semillas en cada caso). En un tablero con menos borde, el 10 % podría no llegar.» En el posterior de la ficha, añadir la cifra de `lejos-def0.1`.

### M2. «Hace falta quien ataque» sale de la regla, y se presenta como hallazgo y como coincidencia con la bibliografía

**Dónde:** `HALLAZGOS.md:543` (25.3), ficha `:343`, `:230-231` y `:375`; `HALLAZGOS.md:540` (25.1).

- **[verificado en el código]** La defensa de los unidos solo actúa dentro de `intentarAtaque` (`js/motor/capacidades.js`, el bloque «Experimento 25»). Con `frecuenciaAtaque = 0` esa función no se llama nunca: en `lejos-sin-ataque`
  y `cerca-sin-ataque` hay 0 encuentros y 0 defendidos. En esas series la ventaja está apagada, igual que en las de «ancla». El criterio 2 no podía dar otra cosa si la 1 daba sí: es una comprobación del simulador.
- Por eso la frase «Coincide en que hace falta quien ataque», sobre Herron y otros (`:375`), no vale como coincidencia: en el alga podía no haber sido así, y aquí no.
- **25.1 con q = 1 también es casi una consecuencia de la regla.** Un solo unido quita más de nueve décimas partes del riesgo (cuenta de la ficha, `:52`), en un mundo donde el 99 % de las muertes son ataques, y defender es gratis. La ficha lo dice
  con franqueza en «Límites conocidos de antemano» (`:213`: «un sí en la 1 dice poco por sí solo»), pero ni `HALLAZGOS.md` ni la descripción lo recogen. Solo dicen que la defensa está puesta y es gratis.

**Propongo:** en 25.3, empezar por «Como era de esperar, porque la ventaja solo existe si alguien ataca: …». En `:375`, «allí hizo falta un depredador; aquí es así por construcción». Y en la entrada de `HALLAZGOS.md`, una frase:
«Con esa ventaja, un sí en 25.1 era casi seguro; lo informativo es 25.2».

### M3. «Las colonias casi acaban con los ataques»: los ataques no bajan nada; bajan las muertes

**Dónde:** `HALLAZGOS.md:545` (25.5), ficha `:10`, `:294` y `:345`, `descripcion.html:36`, y la nota.

**[verificado, con el contador `encuentros` de los crudos]** Por organismo y año, años 21 a 30:

| | `lejos-ancla` | `lejos-defensa` |
|---|---|---|
| Ataques a un vecino | 1 725 | 1 738 |
| Que ganarían a la presa sola | 117,7 | 31,8 |
| De esos, parados por los unidos | 0 | 28,1 |
| Comidos | 117,7 | 3,75 |
| Gen de ataque / de defensa | 4,45 / 33,4 | 1,49 / 41,2 |

Se sigue atacando igual; lo que casi desaparece es que salga bien. De las 114 muertes de menos, 86 corresponden a ataques que ya no ganan ni a la presa sola (los genes de ataque y defensa han cambiado) y 28 a los que paran los unidos. El
cambio de los genes puede ser a su vez efecto de las colonias, pero eso no se ha separado.

**Propongo:** «Las muertes por ataque casi desaparecen: de 118 comidos por organismo y año a 3,75. Se ataca igual, pero casi nunca sale bien: en parte porque los unidos paran el ataque y en parte porque el gen de ataque baja (de 4,4 a 1,5)».
La predicción 6 (`:202`) no se toca.

### M4. «Deja 0,63 descendientes más» cuenta al propio organismo

**Dónde:** `HALLAZGOS.md:544` (25.4), ficha `:344`, y la nota.

La medida incluye al organismo si sigue vivo («ellos incluidos», ficha `:119`), pero el hallazgo no lo dice y la frase va justo detrás de la supervivencia, como si fueran dos ventajas distintas.

**[verificado]** `lejos-defensa`, 12 semillas, a los 30 días: 0,783 frente a 0,157; de eso, el propio organismo es 0,547 y 0,073. Sin contarlo, 0,236 y 0,084: **0,151 más (0,133 a 0,170)**. En `cerca-defensa`, 0,172 (0,154 a 0,190).
A los 90 días, sin contarse, 0,309 (0,292 a 0,326). Tres cuartas partes del 0,63 son seguir vivo.

**Propongo:** «a los 30 días vive el 55 %, frente al 7 %; contándolo a él, quedan 0,63 vivos más (0,59 a 0,66), de los que 0,15 son descendientes». El criterio 4 se cumple igual, porque estaba definido así.

La comparación en sí es buena: mismo mundo, mismo día, recién nacidos (no hay confusión con la edad) y dentro de cada décima del apego de la madre. El sitio tampoco lo explica: en `cerca-defensa` unidas y sueltas nacen en las mismas casillas y sale igual (0,632).

### M5. 25.6 dice que nacer unido al lado «no cuesta nada», y 25.3 da un coste en ese mismo caso

**Dónde:** `HALLAZGOS.md:546` frente a `:543`; ficha `:346` frente a `:343`.

- **[verificado]** Sin ataques no hay defensa, así que `cerca-sin-ataque` es también un caso «sin defensa y con las sueltas al lado». Ahí el exceso es −0,043 (−0,064 a −0,022; 6 semillas), por debajo de 0 en las 6. Solo es cierto que no cuesta nada **cuando hay ataques** (`cerca-ancla`, 0,004).
- Con radio 3 pasa lo mismo: sin ataques el exceso es 0,061 menor que en `lejos-ancla` (0,032 a 0,090), y con radio 1, 0,047 menor (0,022 a 0,072). Nadie lo comenta en la ficha.
- Una causa posible, **sin comprobar**, está en la propia ficha (`:101-102`): el que ataca deja un hueco al lado, que ayuda a su próxima hija unida; la muerte al azar, no.

**Propongo:** en 25.6, «sin defensa, pero con ataques, no cuesta nada…», y una línea en «3. El coste» con el caso sin ataques.

## MENOR

1. **Las 6 semillas del umbral.** La nota dice que el encargo pedía 8; la ficha, no. Al contrario: `:98` dice «12 semillas donde se decide y 6 en lo demás», y la pregunta 6 tiene criterio y veredicto. Añadir a `:355`: «el encargo pedía 8 en toda serie que decida». (La regla de las 8 se escribió después de `cc53348`, pero antes de que corriera la tanda.)
2. **El 0,590 de la pregunta 1 lleva dentro el retraso del testigo** (ficha `:228`). **[verificado]** El testigo está 0,124 más abajo en `lejos-defensa` que en `lejos-ancla`, porque hay 168 generaciones y no 3 030. Con el apego solo, la diferencia es 0,466 (0,459 a 0,473). El límite `:357` lo dice del exceso, no de esta diferencia. El veredicto no cambia.
3. **«La mayor vista», 46**, es la de los diez últimos años. **[verificado]** En los 30 años, 61 (`lejos-defensa`); en `lejos-def0.3`, 25, y en `lejos-def0.1`, 19. Decir el plazo en la ficha (`:290`, `:345`), `HALLAZGOS.md:545` y la nota.
4. **«Tiende a 0,5 y no pasa de ahí»** (ficha `:241`, `descripcion.html`): es cierto de la media, no de cada mundo. En `cerca-neutro` el apego llega a 0,546 en una semilla. Poner «en promedio».
5. **«Sale parecido con diez veces menos ataques»** (ficha `:298`): el exceso sí (0,542), pero en parte porque el testigo va más atrasado (0,330). El apego es menor: 0,872 (0,866 a 0,878) frente a 0,893.
6. **Otras explicaciones para el radio 8** (ficha `:319-331`). Faltan dos: el hueco que deja el ataque (M5) y que los polos son un refugio con menos depredación (lección 13 de las instrucciones), del que la hija suelta se aleja y la unida no. En contra de la segunda, **[verificado]**: en `r8-ancla` la que ya ha nacido unida no deja más a los 30 días (−0,014; −0,055 a 0,026). La ventaja está en nacer más veces, como dice el autor.
7. **«Basta una ventaja pequeña … quita alrededor de un 9 % del riesgo»**: es la cuenta para **un** unido, hecha con la fórmula. Decir «cada unido». **[verificado]** En la población de `lejos-def0.1`, los unidos paran el 5,4 % de los ataques que habrían ganado.

## Respuestas a los puntos concretos del encargo

- **Qué descuenta el testigo.** Es un gen que se hereda y muta igual y no hace nada. Descuenta la deriva y el empujón de la mutación, pero **no** los bordes, el sitio de nacimiento ni la competencia entre parientes, que actúan sobre el apego y no sobre el testigo. Eso lo descuenta la comparación con `lejos-ancla`, que solo se diferencia en la defensa.
  De la subida a 0,893: unos 0,43 salen sin defensa (mutación, menos el coste) y 0,466 los pone la defensa. El criterio principal aguanta de sobra. También con radio 8, restando el +0,111 sin ventaja: 0,515 − 0,111 = 0,404.
- **Qué hace estar unido.** Protege a la presa, si el ataque ya le ha ganado, con la mejor de las defensas de sus unidos directos; en los dos sentidos (madre e hija); con probabilidad q por unido; sin coste para nadie. Con ancla, además, no se mueve ni paga el salto. No hay tipos fijados: «colonia» solo se usa para medir y para colorear el mapa, y nadie reconoce a la suya.
- **Análisis posteriores:** bien marcados, en un apartado aparte y con su propio guion. No se cuelan en ningún veredicto.

## Las dos tandas que el autor deja para decidir

**Ninguna hace falta antes de fusionar.** Basta con el texto de M1.

- **Bordes.** He hecho una versión corta: `r8-ancla`, 8 años, media de los años 4 a 8, con las mismas casillas en otra forma.

  | Tablero | Semillas | Apego | Exceso |
  |---|---|---|---|
  | 128 × 16 | 2 | 0,724 | 0,249 (0,269 y 0,230) |
  | 64 × 32 (la tanda, mismos años) | 6 | 0,596 | 0,102 (de 0,051 a 0,153) |
  | 32 × 64 | 2 | 0,500 | 0,000 (−0,014 y 0,013) |

  Sale lo que predijo el autor: más borde, más apego. Son 2 semillas por tablero, pero los valores no se solapan. Apoya los bordes como causa principal del +0,111; no separa los intentos perdidos del refugio de los polos. El autor puede citarlo como «prueba corta del revisor» o, mejor, repetirlo con 6 semillas cuando haya cola y cambiar entonces 25.6.
- **De 6 a 8 semillas.** No puede cambiar el veredicto en la práctica. **[verificado]** Para que la media de q = 0,1 bajara de 0,15, las dos semillas nuevas tendrían que dar 0,084 de media, y la menor de las seis es 0,129. Con q = 0,03 el intervalo acaba en 0,050, muy lejos de 0,15. Más útil sería gastar ese tiempo en un tablero con menos borde y en valores entre 0,03 y 0,1.

## Comprobado y bien

- **Criterios sin retocar.** `git diff cc53348 991b987` de la ficha solo cambia la línea de estado, añade el resumen y añade de «Resultados» en adelante. `colonias.mjs`, `colonias-analisis.mjs`, `lanza.sh` y `js/motor/uniones.js` son idénticos a los de `cc53348`; a `parametros.json` solo se le añaden las claves nuevas de `main`. Cada veredicto aplica su criterio tal cual.
- **Cifras.** Las he rehecho desde los 132 crudos con un guion propio en Python: apego, testigo, exceso, diferencias de Welch, ventaja a los 30 días, comidos, colonias de 5 o más y tamaño, en las 16 series. Coinciden todas las que deciden un criterio, con su intervalo. Los guiones del autor, sobre `medidas.tar.gz`, dan `informe.txt`, `semillas.csv`, `anios.csv`, `posterior.txt` y `tamanos.csv` idénticos byte a byte.
- **Tanda completa:** 132 de 132, sin corte ni extinciones. Se usan muestras independientes (Welch), no parejas por semilla.
- **Fracción de sorteos fuera del tablero:** 2,3 %, 5,5 % y 13,3 %, rehechas a mano.
- **Tests:** 767 de 767 sobre una copia de `991b987`.
- **Apagado = `f022c98`:** 16 configuraciones (todas las fichas con `parametros.json` propio, menos la réplica de la puerta trasera), 32 × 16, 6 000 ciclos, una semilla: todos los arrays del mundo y todos los contadores, iguales. Incluye el 24 con parásitos actuando. Es más corto que lo del autor.
- **Tras la fusión, la tanda sigue siendo la misma:** `lejos-defensa` semilla 1, dos años, con el motor de `991b987`: las 19 muestras, idénticas a las de los crudos.
- **Fusión con el 24.** Los dos mecanismos están apagados por defecto y detrás de `null`/`si`. Los parásitos no matan ni mueven a nadie por su cuenta: la muerte pasa por el turno del hospedador, que suelta las uniones. Todas las muertes y saltos posibles con uniones llaman a `soltar`; las otras dos muertes del motor son de la cadena trófica, y `validar` apaga ahí las uniones. También las apaga con la distancia heredable, por gen o por cromosoma. Hay test de las dos reglas a la vez, con sexo.
- **Bibliografía:** lo que se dice de Herron, Moreno y Ofria, Olson, Boraas, Ratcliff y Goldsby concuerda con `bibliografia-a-fondo.md` y `bibliografia-pendientes.md`, salvo la «coincidencia» de M2.
- **Coherencia:** las cifras son las mismas en ficha, `HALLAZGOS.md`, `IDEAS.md`, `descripcion.html` y la nota. `FILOSOFIA.md` no se toca.

## Lo que no he podido comprobar

- La app en un navegador: solo he leído el código de la interfaz.
- Los artículos: solo el cotejo de las notas.
- Las 25 configuraciones largas y las 11 de tres años del autor: he hecho las mías, más cortas.
- Por qué cuesta algo nacer unido sin ataques y con radio 1 (M5).

## Cómo hice las pruebas cortas

En una copia de `991b987`, de una en una con `cola.sh --prueba 120`: 7 simulaciones de 8 años y una de 2. Una de ellas: `node herramientas/colonias.mjs --parametros experimentos/25-colonias/parametros.json --hilos 1 --desde 99 --serie r8-128x16 --semillas 1 --anios 8 --salida CARPETA radioCria=8 defensaUnida=no columnas=128 filas=16`.
Las otras: `columnas=32 filas=64`, y `probDefensaUnida=0.1 columnas=16 filas=128`. «Años 4 a 8» son las muestras posteriores al día final del año 3. Las copias y los datos están borrados; con esas órdenes salen iguales.

---

# Segunda pasada (commit eeedeac)

**Fecha:** 2026-12-28. **Revisado:** `git diff 991b987 eeedeac` (incluye `473c3c4`), los datos y la nota.

**Veredicto: se puede fusionar.** Los 5 medios y los 7 menores están resueltos. Quedan 5 menores nuevos, solo de redacción; ninguno cambia una conclusión. El N1 conviene arreglarlo **antes de que corra `exp25-bordes`**, y ya es la tercera de la cola.

## Mis hallazgos, uno a uno

| Hallazgo | Estado | Dónde |
|---|---|---|
| M1. El umbral, gradual y por poco | Resuelto | `HALLAZGOS.md`, `IDEAS.md` y ficha (25.2); ficha, «6. Hasta dónde aguanta», análisis posterior (`lejos-def0.1` por zonas) y límites; `descripcion.html:13` |
| M2. «Quien ataque», por construcción | Resuelto | 25.3; ficha, «1 y 2» y Herron; entrada de `HALLAZGOS.md`; `descripcion.html:11-12` |
| M3. Bajan las muertes, no los ataques | Resuelto | 25.5; tabla nueva en «Cómo son las colonias»; `descripcion.html:36`. La frase antigua solo queda en la predicción 6 (`:202`), que no debía tocarse |
| M4. El 0,63 cuenta al propio organismo | Resuelto | 25.4; ficha, fila 4 de los veredictos y «4. Unidos y sueltos» |
| M5. «No cuesta nada», solo con ataques | Resuelto | 25.6; ficha, «3. El coste», con la causa marcada como sin comprobar |
| Menor 1. Seis semillas en vez de ocho | Resuelto | ficha, «Límites de los resultados» |
| Menor 2. Retraso del testigo en el 0,590 | Resuelto | ficha, «1 y 2» |
| Menor 3. La colonia mayor: 46 y 61 | Resuelto | ficha (tabla), 25.5 |
| Menor 4. «En promedio» no pasa de 0,5 | Resuelto | ficha, «1 y 2»; `descripcion.html:26` |
| Menor 5. Con diez veces menos ataques | Resuelto | ficha, «7. Exploratorio» |
| Menor 6. Otras causas para el radio 8 | Resuelto | ficha, análisis posterior |
| Menor 7. «Cada unido», y el 5,4 % | Resuelto | 25.2; ficha, «6. Hasta dónde aguanta» |

## Menores nuevos

- **N1. En la ampliación, dos respuestas pueden cumplirse a la vez.** Si la diferencia entre 128 × 16 y 32 × 64 sale pequeña pero segura (por ejemplo, 0,01 a 0,04), la ficha da a la vez «influyen» (por encima de 0) y «no son los bordes» (cabe entre −0,05 y 0,05). Lo mismo por el lado negativo con «al revés».
  La herramienta sí decide: manda la primera que se cumpla, en el orden principal, influyen, no son, al revés. **Propongo** escribir ese orden en la ficha y decir también que, si falta alguna de las 6 semillas o se extingue, no hay respuesta: la herramienta lo hace y la ficha no lo dice. Con los datos que se esperan no afectará, pero tiene que quedar escrito antes de simular.
- **N2. La tabla nueva de los ataques está bajo un rótulo que no le corresponde.** «Cómo son las colonias» empieza (`:293`) con «son las medidas que la ficha pedía dar», y los ataques y los parados no estaban entre ellas. Son una cuenta posterior.
- **N3. Las cuentas posteriores de «Resultados» no se ven marcadas donde están.** Son el 0,466, el q = 0,025, el 5,4 %, el 0,151 y la tabla de N2. El aviso está más abajo, en «Análisis posterior», y `:221` dice que el apartado solo aplica los criterios. **Propongo** para N2 y N3 una frase en `:221`: «Las cuentas añadidas tras la revisión de las conclusiones (apartado 4 de `posterior.txt`) son posteriores y no deciden nada».
- **N4. «Baja de 4,45 a 1,49 y sube de 33 a 41» (25.5) puede leerse como un cambio con los años.** Es la diferencia entre los mundos sin defensa y los mundos con ella. Bastaría «de 118 comidos por organismo y año en los mundos sin esa defensa a 3,75». La ficha lo deja claro con la tabla; `HALLAZGOS.md` y la descripción, no.
- **N5. «Está en la cola» caduca.** Lo dicen `HALLAZGOS.md`, `IDEAS.md` y la ficha, que se van a quedar en `main`. «Pendiente de comprobar» vale en cualquier caso. Además, la nota y el traspaso dicen que va la última; a las 6:37 se ha reordenado y va la tercera.

## Comprobado en esta pasada

- **Criterios y predicciones:** de «Preguntas» a «Límites conocidos de antemano», la ficha es idéntica a la de `cc53348`, línea a línea. `informe.txt` y `semillas.csv` no han cambiado: los veredictos son los mismos.
- **`medidas.tar.gz`:** los contadores añadidos son `encuentros` y `defendidos`. En los 132 archivos coinciden, muestra a muestra, con los crudos de la tanda; quitándolos, cada archivo es igual al de `991b987`. Rehaciendo las medidas con el guion desde `/tmp/eco-cola/exp25-crudos` salen iguales. No se ha vuelto a simular nada.
- **Salidas:** desde las medidas nuevas, `informe.txt`, `semillas.csv`, `anios.csv`, `tamanos.csv`, `posterior.txt` y las tres gráficas salen idénticos a los comiteados.
- **Apartado 4 de `posterior.txt`:** rehecho entero desde los crudos con un guion propio; coincide todo.
- **El dato del gen de defensa (33 a 41) es correcto:** 33,44 en `lejos-ancla` y 41,19 en `lejos-defensa`. También lo es atribuir a los genes las 86 muertes de menos: con la fórmula del combate, ataque / (2 · defensa), saldrían 114,7 y 31,4 ataques ganadores, y se midieron 117,7 y 31,8.
- **Mismo texto:** 25.1 a 25.6 son idénticos, byte a byte, en la ficha, `HALLAZGOS.md` y la nota. `IDEAS.md` y la descripción dan las mismas cifras.
- **No dice de más en el otro sentido:** la caída del 10 % con menos borde va como posibilidad, y mis pruebas cortas, con sus semillas y como no concluyentes.
- **Motor, app y tests:** `js/`, `tests/`, `index.html` y `css/` no han cambiado desde `991b987`, así que sigue valiendo la comparación con `f022c98` de la primera pasada; no la he repetido. `npm test` sobre `eeedeac`: 767 de 767.
- **Ampliación:** el criterio es el mismo en `473c3c4` y en `eeedeac`, y la tanda no había empezado al escribir esto. `bordes.sh` lanza lo que dice (visto con `NODE=echo`) y deja todo en su carpeta de `/tmp`. La herramienta es un archivo nuevo que nadie más usa, y del repositorio solo lee `semillas.csv`.
  Con datos sintéticos da las seis respuestas que tocan: principal, influyen, no son, al revés, no concluyente y sin datos bastantes. Es falsable en los dos sentidos: con un ruido como el de la tanda, el intervalo de la diferencia mide unos ±0,02 o ±0,03, y «no son los bordes» puede salir.

**Sin comprobar:** la app en un navegador con los textos nuevos. Son solo cambios de texto en `descripcion.html`.

---

# Revisión corta de la ampliación (bordes)

**Fecha:** 2026-12-28, por la mañana. **Revisado:** `git diff 975882b ef0f7ef` (rama `experimento-25`), los datos de `/tmp/eco-cola/exp25-bordes/` y la nota.

**Veredicto: se puede fusionar con estos retoques** (los 6 menores de abajo, todos de redacción). 0 graves, 0 medios. El resultado se sostiene: los bordes son la causa principal del +0,111, según el criterio escrito antes.

«Ficha» es `experimentos/25-colonias/EXPERIMENTO.md`.

## MENOR

1. **«El criterio se fijó antes de simularlo» se queda corto** (`HALLAZGOS.md:549-551`, 25.6, y las copias de la ficha y la nota). Es cierto, pero entonces ya se conocían el 0,111 y una prueba corta mía que había dado lo mismo. La ficha lo cuenta bien (`:398` y «Qué espero»); el hallazgo, leído solo, parece una predicción a ciegas.
   Propongo: «El criterio se fijó antes de simularlo, pero después de ver el 0,111 y una prueba corta».
2. **«Todo vale para 64 × 32 casillas» ya no es verdad para 25.6** (`HALLAZGOS.md:537`, ficha `:416`, nota `:47`, `descripcion.html:37`), que habla de tres formas de tablero. Añadir «salvo donde se dice otra forma».
3. **«No sube más que un gen que no hace nada»** (ficha `:11`, `descripcion.html:34`) dice algo más que los datos: el intervalo en 32 × 64 va de −0,045 a 0,045. `HALLAZGOS.md` y la nota lo dicen bien: «no se distingue de». Poner lo mismo en los dos sitios.
4. **«Sin que unirse dé ninguna ventaja»** (ficha `:400`) choca con lo que se acaba de demostrar: cerca de un borde, nacer unida sí favorece. Poner «sin que los unidos se defiendan».
5. **«La ampliación, con 6, lo confirma»** (ficha `:358`) va dentro del punto «Es una hipótesis», en un apartado que explica los intentos perdidos. Puede leerse como que confirma ese mecanismo. Poner: «confirma que son los bordes, no cómo actúan».
6. **«La explicación de los intentos perdidos encaja en las tres formas»** (ficha, «Por qué ayudan los bordes»). Solo encaja del todo en 128 × 16. En las otras dos, la cuenta queda fuera del intervalo medido (1,036 frente a 1,037-1,050; 1,021 frente a 1,024-1,038), como reconoce el propio párrafo final. Poner «explica la mayor parte en las tres formas».

**Al fusionar:** poner al día el estado de `traspaso-experimento-25.md:4` y de la nota, que dicen que falta esta revisión. En la ficha, `HALLAZGOS.md`, `IDEAS.md` y la app no queda ningún «pendiente» caducado sobre la ampliación.

**Opcional.** Hay un dato nuevo contra la explicación del refugio, que el autor no da: la que ya ha nacido unida no deja más a los 30 días en ninguna forma, tampoco con 16 filas (0,011; −0,014 a 0,036 en 128 × 16; −0,016; −0,048 a 0,017 en 32 × 64). Si se añade, marcarlo como posterior.

## Comprobado

- **Criterio.** El apartado «Ampliación», del título a «Lo que no dirá», es idéntico en `72e7126` (6:40) y en `ef0f7ef`; la tanda empezó a las 7:55. `bordes.sh` y `colonias-bordes.mjs` no han cambiado desde `473c3c4`. Aplicado tal cual: a y b se cumplen y la primera respuesta de la lista es «causa principal».
- **Tanda completa.** 12 mundos, 6 por forma, semillas 21 a 26, 30 años, sin extinciones (nunca menos de 2 020 organismos una vez lleno el tablero). Entre las dos formas nuevas solo cambian `columnas` y `filas`. Frente a la tanda de 64 × 32, además, 43 parámetros que llegaron con `main`, todos en su valor por defecto.
- **La comparación con 64 × 32 es legítima** aunque esos mundos se simularan antes de juntar `main`: `r8-ancla` semilla 1, dos años, con el código de `ef0f7ef`, da las mismas 19 muestras que la tanda.
- **Cifras rehechas** con un guion propio desde los `.json` de `/tmp`: apego y exceso de las tres formas, a (0,223; 0,176 a 0,269), b (0,111; 0,064 a 0,158), 128 × 16 menos 64 × 32 (0,112; 0,083 a 0,140), sorteos fuera y nacidas unidas. Todo coincide. `bordes.txt` y `bordes-posterior.txt` se rehacen idénticos desde git, y `medidas-bordes.tar.gz` es la reducción exacta de los crudos.
- **«El doble» y «la mitad» de borde son exactos.** El tablero se cierra de este a oeste y solo tiene borde en los dos polos: 256, 128 y 64 casillas polares. Los sorteos de radio 8 que caen fuera también van al doble y a la mitad: 26,6 %, 13,3 % y 6,6 %. La luz es uniforme y sin inclinación: la latitud no cambia nada más.
- **«La causa principal»** se sostiene en el alcance que da la ficha (`:402`): un radio, una condición, tres formas, 6 semillas. También va en ese sentido, como cuenta posterior, que en 32 × 64 el exceso sea mayor junto a los polos (0,103) que en el centro (−0,018), aunque esa diferencia no es concluyente.
- **Hipótesis y posterior.** El mecanismo está marcado como hipótesis en la ficha, `HALLAZGOS.md` y la nota, y como «falta saber cómo» en `IDEAS.md`. La app no habla de mecanismo. `bordes-posterior.txt` y su herramienta dicen que no deciden nada, y es verdad: solo lee las medidas y calcula lo que anuncia.
- **Coherencia.** 25.1 a 25.6 son iguales byte a byte en la ficha, `HALLAZGOS.md` y la nota. El 25.6 nuevo no contradice a los demás: con radio 3, el de las series que deciden, la ficha dice que no se ha probado otra forma, y 25.2 sigue avisando de que el 10 % podría no llegar con menos borde.
- **Nada más tocado.** `947cd9e` es igual a `975882b`, que sigue siendo `origin/main`. No cambian `js/`, `tests/`, `articulos/`, los criterios de la tanda, sus resultados ni otros hallazgos. He pasado los tests de fichas y de interfaz (73 de 73), no los 767.

**Sin comprobar:** la app en un navegador.

**Conclusión: se puede fusionar con estos retoques** (1 a 6). No hace falta otra pasada mía.
