# Resumen de la jornada autónoma (estado a las 14:20 del lunes 28-12-2026)

Lo escribe la sesión coordinadora. Es lo primero que conviene leer; el detalle de cada cosa está en el archivo
que se cita. Se irá poniendo al día (la hora de arriba dice hasta cuándo vale).

## En una pantalla

- **Once trabajos nuevos están en `main` y subidos:** los experimentos 22, 18, 20, 23, 21, el 24 (parásitos,
  desde las 23:25 del 27-12), la réplica de la puerta trasera (0:52 del 28-12), las comprobaciones 16-19 (4:29)
  el 25 (colonias, 6:42), el 27 (competencia por la luz, 13:51) y el 30 (sucesión, 14:19).
- **Lo más importante para el artículo:** la convivencia del mundo de las 03:32 **no se repite** (0 de 12 mundos;
  como mucho, uno de cada cuatro), y de la puerta trasera solo se confirma que existe y que cambia algo. Detalle abajo. Cada uno pasó análisis, revisión
  independiente en dos pasadas y tests. Con el arreglo de `servir.py` que pediste, `main` quedó en `292466a`, con 687 de 687 tests. A las 13:44 otra sesión tuya (`exp19-optimo`) subió además «Experimento 19, óptimo por gasto» (hallazgos 19.6-19.8): `origin/main` quedó en `29bec10` (687 de 687). Con el 24 quedó en `505e031` (716 de 716) y con la réplica en `922bfc8` (733 de 733). Con las comprobaciones 16-19 quedó en `f022c98` (739 de 739) y con el 25 en `96087be` (767 de 767). A las 7:47 del 28-12 otra sesión tuya subió la tercera versión del artículo de los callejones (`ca1a64a`), y con el añadido de las comprobaciones 16-19 (persecución con γ = 1,5) `origin/main` quedó en `975882b`; con la ampliación de los bordes del 25 quedó en `18d2b4e` (767 de 767) con el 27 quedó en `3d7b8d5` (785 de 785) y con el 30 está ahora en `6264232`, con 812 de 812 tests (pasados por mí sobre el commit subido).
- **Comprobado después, con todo junto:** la app funciona en Chrome sin ventana con los 15 experimentos, y con lo
  nuevo apagado `main` da lo mismo, número a número, que antes de la jornada (`verificacion-main.md`).
- **Los revisores rebajaron o precisaron conclusiones en los once.** Ningún resultado es un «sí» rotundo; abajo va cómo quedó
  cada uno. Todos los hallazgos nuevos llevan la marca «sin revisar por Juan Luis».
- **La cola estuvo retenida de las 09:44 a las 19:35 del 27-12** por tu sesión de la bolsa. Ya está suelta: a las
  19:37 empezó el 24 (parásitos), que acabó a las 22:43; la segunda tanda de la réplica del artículo corrió de las 22:45 a las 0:24; `compB-2` y `compB-3` corrieron de las 0:26 a las 4:04; el 25 (colonias) corrió de las 4:06 a las 5:52 y ya está fusionado. **La señal del artículo salió a las 5:53**
  (adelanté su aviso a las 4:31: estaba el último de la cola). `compC-1` corrió de las 5:55 a las 7:36 y `comp16-19-resto` de las 7:38 a las 7:53 (ya añadida y fusionada). `exp25-bordes`, la otra tanda corta, corrió de las 7:55 a las 8:03 (ya añadida y fusionada). **Esta sesión estuvo parada de las 9:50 a las 13:20 del 28-12** (límite de tokens); la cola siguió sola: `compA-1` 8:05-9:57 (84 simulaciones; el resto pasa a `compA-2`), 27 (luz) 9:59-10:39, 28 (carroña) 10:41-11:50, 29 (recursos) 11:52-12:29, 26 (trueque) 12:31-13:25 y 30 (sucesión) 13:27-13:50, todas con código 0. El 27 y el 30 ya están fusionados; el 26, el 28 y el 29 esperan su segunda tanda. El 31 (tamaño) corrió de las 13:52 a las 14:09 (320 simulaciones, 1 extinguida) y se está analizando. Desde las 14:11 corre `compC-2`, con 13 turnos detrás.
- **Búsqueda bibliográfica que pediste:** `estado-del-arte-vida-artificial.md` (75 referencias comprobadas; Google
  Scholar rechazó las consultas automáticas). Te lo envié a las 15:15.
- **Quedan por correr** seis experimentos (26 a 31) y las tres comprobaciones.

## Cómo quedó cada experimento fusionado

Cifras ya pasadas por revisión. «Posterior» quiere decir que el análisis se decidió después de ver los datos.

### 22. Crías baratas o caras (`8e9a83e`; notas en `22-crias.md`)
- 24 corridas de 120 años: 4 condiciones por 6 semillas (estaban previstas 8). No estaban asentadas.
- **Noches normales (50 ciclos):** la reserva que recibe la cría baja del ecuador al polo de 95 a 71; sin
  estaciones, de 98 a 97. El criterio fijado no se cumple (5 de 6), y falla también el control. Con la medida que
  decidía, la prueba no da nada (550 de 924).
- **Noches cortas (5 ciclos):** baja de 127 a 41; sin estaciones, de 39 a 37. Cumple el criterio (6 de 6), pero no
  se puede atribuir a las estaciones: con días de 10 ciclos hay casillas que reciben 4 ciclos de luz y pierden
  energía (hasta 34 de 64 columnas en el invierno del ecuador). El déficit está verificado; que sea la causa es
  inferencia.
- No aparecen dos estrategias de cría (vale solo con noches de 50 ciclos).
- Decisiones del autor que te tocan: partir del experimento 1, tablero de 64 × 64, 6 semillas y cinco testigos.

### 18. Callejones (`5ea96f7`; notas en `18-callejones.md`)
- Con 10 letras y la regla `mejor`, de un callejón sale 1 linaje de 12; con `suma` (las copias de un gen se
  suman), 12 de 12. En la tabla 5 (4 semillas, 40 años): 0 de 4 frente a 4 de 4.
- **18.7 (cálculo sin simular, posterior):** con la tabla de código de la nota, tener el código del gen y además
  pasar del techo es menos probable que en 94 de 100 tablas sorteadas. Si el código ya está, la tabla es
  corriente (60 de 100 la superan); lo raro es su código, que lleva un 4. Que eso haga difícil salir es hipótesis.
- Cita a Kirsch (2026), que concluye que los solapes no son callejones, y explica la diferencia.
- **Pendiente:** la tanda `exp18-ampliacion` (tabla 2 y 12 letras). La ficha ya dice qué resultado iría contra
  cada explicación; lo esperado (de 10 a 18 salidas de 24) no distinguiría entre ellas.
- El motor gana `copiasGen` y `nivelLeido`, apagados por defecto, que ya usan las cinco capacidades nuevas que
  subiste el 26-12 (con tope en el nivel 14).

### 20. Autómatas con presa y depredador (`714739a`; notas en `20-automatas.md`)
- No toca el motor: añade una familia de autómatas y la página `automatas.html`.
- De 11 340 reglas (4 sopas, 6 000 pasos), presa y depredador conviven sin pararse ni repetirse en 3 919 (34,6 %).
- Oscilaciones: ninguna en 12 reglas al azar; sí en 5 de 8 elegidas por oscilar, con el depredador cerca de un
  cuarto de ciclo detrás. La onda global se borra al crecer el tablero, que es lo esperable.
- La nave más pequeña tiene 4 casillas y existe justo en las 2 016 reglas en que el nacimiento empieza en 2 y
  `a` vale 1 o 2 (posterior, comprobado regla a regla).
- En el Juego de la Vida con depredadores, estos no se mantienen activos: desaparecen en 478 de 540 sopas y en
  62 quedan quietos (una sola densidad de partida).
- Característica 11 de `FILOSOFIA.md`: a medias (naves mixtas solas en 2 de 12 reglas al azar; hacían falta 3).
- Antecedente: Yang (2002) hizo un Juego de la Vida con cadena alimentaria. La novedad queda en «no he encontrado
  nada igual».

### 23. Sexo en el cromosoma (`716b338` y añadido `b4c2eeb`; notas en `23-sexo.md`)
- 32 series por 16 semillas, más una tanda corta de 8 series.
- **No se ha visto que el sexo se seleccione en ningún caso.** Con pareja cualquiera, el gen desaparece aunque
  sea gratis (16 de 16; no es deriva: el testigo sigue en 0,44 y 0,32). Si los dos tienen que querer, gratis o
  con coste 50 no se distingue del azar; con 100 y 200 se pierde (el 100 con ambiente cambiante, por un pelo).
- **No acelera la adaptación** (−0,16 ± 0,15), y en el ambiente estable y en el rápido baja los niveles (−0,74 y
  −0,33).
- **Había qué juntar:** sin sexo hay mutaciones buenas compitiendo a la vez en el 76 % de las muestras. Aun
  así, mezclar no hace que se impongan más (+0,02 ± 0,03 al año). La pareja es peor que quien cría (−0,30 ± 0,01):
  la premisa del freno está medida; cuánto del freno viene de ahí, no.
- **Especies:** entre poblaciones de origen distinto, el 23 % de las crías es inviable, y en contacto el flujo
  de genes queda en 0,36 del normal (0,25 a 0,48, con el medidor corregido; tal como se fijó daba 0,48). No
  prueba que dos poblaciones hermanas se separen.
- Sin arreglar, anotado en su traspaso: la app no avisa si se pone `sexo = gen` con `umbralCromosoma`.

### 21. Fósiles de transición (`f1ca854`; notas en `21-fosiles.md`)
- 180 simulaciones: 157 llegan al año 40 y 23 se extinguen.
- **«Menos organismos en la crisis»:** solo cuando el tóxico llega de golpe, y como causa secundaria (de ×1,21 a
  ×1,77 según dónde caigan las ventanas de 90 días). Si sube en 20 años, ×1,00; si sube hasta exigir resistencia,
  ×1,04. Lo medido son organismos, no fósiles: las muertes por año son casi las mismas.
- «La transición dura poco» equivale a «va deprisa», que la hipótesis también predice; no es una alternativa.
- El cambio va más deprisa en la crisis cuando llega de golpe (10 de 10), pero eligiendo variantes que ya había.
- El tóxico que sube poco a poco también hunde poblaciones: 9 de 24 mundos medianos y 19 de 24 chicos.
- Se salvan 9 de 24 mundos chicos y 22 de 24 medianos (p = 0,0002): mide el tamaño del tablero.
- Los datos crudos (76 MB en `/tmp`) se borraron; rehacer el análisis posterior pide repetir la tanda (90 min).

### 24. Parásitos (`8691bb2`; notas en `24-parasitos.md`, revisión en `revisiones/conclusiones-24.md`)
- 180 simulaciones, 26 series; una sola tasa de mutación, así que todo vale «con esta mutación».
- **Los parásitos que infectan a cualquiera se mantienen** (12 de 12 semillas en la serie principal; en 11 de 13
  series) y el robo se queda en un valor intermedio: 1,64 % de la energía por ciclo.
- **Los que solo infectan a parecidos no se mantienen** con umbrales de 0,05 a 0,2 y la mortalidad normal (0 de 36
  semillas); con 0,3, 4 de 8 (hacían falta 6). Excepción: con la cuarta parte de mortalidad y umbral 0,2 sí (6 de 6).
- **El robo no sube** ni con la mortalidad ni con el alcance del contagio, al revés de lo previsto: sin diferencia
  por debajo de la mortalidad normal, −3 % al doble y −10 % al cuádruple.
- **Sin contestar** (el criterio pedía 6 semillas con parásitos vivos al final y hay 0): si ser raro protege, si
  dan diversidad y si hay carrera sin fin.
- **Visto después de los datos, no es criterio:** con umbrales de 0,05 a 0,15 hay de 1,3 a 1,8 veces los tipos
  del mundo sin parásitos en los años 5-10 (8 semillas); es pasajero, sobre todo porque el mundo sin parásitos los
  alcanza. Mientras hay parásitos, los raros dejan más descendencia (11 semillas).
- El revisor cambió la lectura de la diversidad (la ficha decía «no se ha visto más»); corregido antes de fusionar.
- `crudos.tar.gz` está solo en el worktree y los `.eco` en `/tmp/eco-cola/exp24-crudos`: temporales. Las cifras
  se rehacen desde `resultados/medidas.tar.gz`, que está en git.

### Réplica de la puerta trasera (`922bfc8`; notas en `08-replica-puerta-trasera.md`, revisión en `revisiones/conclusiones-replica-8.md`)
- 25 mundos, una copia por mundo y brazo, un solo juego de parámetros (los de las 02:57). Hallazgos 8.P1 a 8.P5.
- **Solo comprueba la salida del tope.** No comprueba la convivencia de las tres formas ni los linajes duraderos
  de cazadores, que el artículo también daba por preparados.
- **Se cumple «existe» y «cambia algo»:** se escapa por la caza en 10 de 25 mundos; con la puerta abierta escapan
  15 de 25 y tapiada 7 (p = 0,004). Ojo: «cambia algo» depende del listón; con el 5 % fijado antes es
  significativo, con el 10 y el 20 % no (mirado después).
- **No se cumple «es el camino habitual» ni «hace falta»:** 10 de 15 escapes son por la caza (p = 0,15); con la
  puerta tapiada sigue escapando el 28 %.
- **«Es cruzar un valle» quedó rebajado por el revisor:** con la regla escrita antes cuenta como valle (24 de 25
  mundos), pero contando solo los nacidos sale al revés (más en 19 mundos, menos en 6) y donde se cruzó la mediana
  es 0,98. No se ha medido si a los linajes que cruzaron les costó algo.
- **Sin ataque:** no escapó nadie en 8 mundos (intervalo hasta el 32 %), frente a 6 de esos 8 con ataque.
- La pista «genes a 2 letras, salida directa; a 4 o más, por la caza» falla como regla (cinco casos en contra).
- **Para el artículo:** la propuesta de cambios, en seis puntos, está al final de la nota. No se ha tocado el artículo.

### Comprobaciones 16-19 y del artículo (`f022c98`, y el añadido de C5 en `975882b`; `experimentos/comprobaciones-16-19/RESULTADOS.md`; notas en `comprobaciones-16-19.md`, revisión en `revisiones/conclusiones-compB.md`)
- Repeticiones con criterios fijados antes; 12 simulaciones por serie. No se ha reescrito ningún hallazgo publicado:
  los cambios van como **lista de propuestas** en `RESULTADOS.md`, para que decidas.
- **Convivencia del artículo (mundo de las 03:32): no se repite.** 0 de 12 mundos con los dos umbrales; la semilla
  original sí repite sus 20 años. Vale para decir «como mucho en uno de cada cuatro mundos», no «nunca». El mundo
  de las 02:57 tampoco cumple en ninguna de sus 8 semillas.
- **«Tres formas de vida»: no concluyente** (expuestas y protegidas como dos grupos en 2 de 11 mundos).
- **Otras tablas de código:** poco frecuente, 1 de 12 con el umbral por latitud (el del plan) y 0 de 12 con el del
  ecuador (el del artículo); que dependa de la tabla, no concluyente.
- **19.5 (los tóxicos acortan el cromosoma): no concluyente.** 3,3 letras menos [−2,5, 9,1]; lo publicado era 17,5.
  La base publicada era más larga que la nueva (62 letras frente a 51), y eso afloja también el 19.3 (8,8 letras
  [1,3, 16,3]) y hace que el acortamiento con nutrientes deje de verse.
- **19.1 (no hay longitud única en 120 años): se confirma.** La longitud de partida deja huella de 20 a 40 letras.
- **16 (persecución entre armas y talones): se confirma con γ = 1 y también con γ = 1,5** (añadido el 28-12, 12 semillas, revisado: 0 GRAVES, 0 MEDIOS, 1 MENOR). Con γ = 1,5 el giro con retrasos de hasta 60 días es 0,686 [0,662, 0,710] frente a 0,000 [−0,015, 0,016] en los testigos. Son 2 de las 10 combinaciones del experimento; las otras ocho no están comprobadas. Predicción fallada: se esperaba un giro «algo mayor que con γ = 1» y sale 0,686 frente a 0,702. Posterior a los datos: el arma va unos 70 días detrás del talón (39 con γ = 1); especialistas y generalistas pasan los dos del 10 % de los cazadores en 11 de 12 semillas; sin señal de niveles tróficos. El revisor confirma que la tercera versión del artículo (`ca1a64a`) ya recoge las propuestas de estas comprobaciones, aunque no siempre con las mismas palabras; el resto del artículo no lo revisó.
- **17.4:** el error que señaló la auditoría existe (ficha del 17 y su descripción de la app); propuesta en la lista.
- Las series del 19 corrieron con la regla de mutación publicada, no con la nueva que tienes pendiente.
- **Para el artículo:** ocho frases con propuesta en `RESULTADOS.md`; si cambia la línea 54 («tres formas de
  vida»), hay que unificar las 86, 128 y 134.

### 25. Colonias (`96087be`, y la ampliación de los bordes en `18d2b4e`; notas en `25-colonias.md`, revisión en `revisiones/conclusiones-25.md`)
- 132 simulaciones, sin extinciones; un tablero (64 × 32) y una tasa de mutación. La defensa de los unidos es
  gratis y está puesta en las reglas.
- **Si los unidos se defienden, el apego se impone:** de 0 a 0,893 en 12 de 12 semillas. De esa subida, la defensa
  pone 0,466; el resto sale también sin ella. Con defensa siempre, el sí era casi seguro por construcción.
- **El umbral es una subida gradual, no un sí o no:** con cada unido defendiendo el 10 % de las veces cumple por
  poco (exceso 0,172; se pedía 0,15) y con el 3 % no, aunque también sube algo. Seis semillas por valor (el encargo
  pedía ocho); el efecto es mayor junto a los polos (0,199) que en el centro (0,120).
- **«Hace falta quien ataque» sale de la regla:** sin ataques la defensa no se ejecuta nunca. No es un hallazgo.
- **Las colonias no acaban con los ataques:** se ataca igual; bajan las muertes (118 frente a 3,75), y en los
  mundos con defensa el gen de ataque es menor (1,49 frente a 4,45).
- **Al nacido unido le va mejor:** 0,63 vivos más a los 30 días contando al propio organismo; descendientes, 0,15.
- **Predicción fallada, y su causa:** con las sueltas a 8 casillas o menos el apego sube sin que los unidos se defiendan (+0,111, 6 semillas). **La causa principal son los bordes del tablero** (ampliación del 28-12, revisada: 0 GRAVES, 0 MEDIOS, 6 MENORES de redacción). Con las mismas 2 048 casillas, 6 semillas por forma: en 128 × 16 (el doble de borde) el exceso es 0,223 [0,200, 0,245]; en 64 × 32, 0,111 [0,088, 0,135]; en 32 × 64 (la mitad de borde) no se distingue de un gen que no hace nada, 0,000 [−0,045, 0,045]. Límites: un solo radio (8) y una sola condición; el criterio se fijó antes de simular pero después de ver el 0,111 y una prueba corta del revisor; con radio 3, el de las series que deciden, no se ha cambiado la forma del tablero. **Cómo actúan los bordes es hipótesis** (los intentos de poner una hija suelta más allá de un polo se pierden): da cuenta de la mayor parte, no de todo; que los polos sean además un refugio no se ha separado. Aviso para otros experimentos: con 16 filas el exceso pasa de 0,15 sin defensa, así que hay que comparar con el mismo tablero sin el mecanismo y no solo con el testigo.

### 27. Competencia por la luz (`3d7b8d5`; toca el motor; notas en `27-luz.md`, revisión en `revisiones/conclusiones-27.md`)

Tanda de 39 series y 354 simulaciones, completa. Revisor: 1 GRAVE + 7 MEDIOS + 7 MENORES en la primera pasada, todo
de texto; en la segunda, «se puede fusionar» con 2 retoques. Vale para 64 × 32 casillas, luz uniforme, de 2,5 a 16
años y los demás genes quietos. 12 semillas por serie salvo que se diga.

- **27.1. Se captura mucha más luz de la que conviene a todos:** 0,689 [0,676, 0,701], cuando de las ocho capturas
  fijas probadas la que más luz aprovecha es 0,15 (6 semillas cada una); un gen que no hace nada se queda en 0,51.
  Se aprovecha el 32 % de la luz en vez del 90 %.
- **27.2. Se contienen cuando las crías nacen al lado:** capturan 0,104 menos si lo capturado de más se pierde que
  si vuelve a la zona; con las crías lejos, 0,066 más. **No se puede atribuir solo al parentesco:** criar lejos
  cambia a la vez el parentesco y dónde se compite por el sitio, y el diseño no los separa. Que lo pague «el
  propio gen» es hipótesis.
- **27.3. La carrera por la altura gasta el 99 % de lo que les sobra,** y con el exceso perdido quedan 109
  organismos frente a 1 260 con altura gratis. Con el exceso devuelto, la misma carrera deja 851 (exploratorio):
  la caída a 109 necesita las dos cosas. Que hubiera carrera era casi seguro por las reglas.
- **27.4. Subir el coste de la altura no para la carrera, pero eso sale de las propias reglas** (solo cuenta quién
  es más alto); las series con coste 0,1, 0,5 y 5 encajan (80, 109 y 175 organismos) y no son una prueba aparte.
  La para que ser más alto no asegure ir delante (suerte en el orden) o no tener a nadie en la zona.
- **27.5. El más alto cría menos que el último** (10 frente a 26 al año en zonas de tres o más; 7 frente a 21 en
  las de dos). Muere mucho menos que el último solo en zonas de tres o más (8 frente a 120), y no menos que el
  segundo (6,5). En las de dos, tres de cada cuatro zonas compartidas, las muertes no se distinguen (6,0 y 6,4).
  Esto último, mirado después de ver los datos; era el punto GRAVE del revisor.
- **27.6 (exploratorio):** con captura fija 0,125 y carrera, quedan tres organismos o menos en 12 de 12 mundos (6
  extinguidos). Por qué no está medido.
- **Predicciones:** falladas la de las crías lejos y una cifra de la carrera; las demás se cumplen, pero los
  criterios se fijaron tras ver pilotos (antes de la tanda).
- **Sin comprobar:** la app en el navegador con los textos nuevos, y la bibliografía.

### 30. Sucesión ecológica en tierra nueva (`6264232`; toca el motor; notas en `30-sucesion.md`, revisión en `revisiones/conclusiones-30.md`)

Tanda de 36 series y 432 simulaciones, completa, 12 semillas por serie. Revisor: 0 GRAVES + 4 MEDIOS + 11 MENORES en
la primera pasada, solo texto; en la segunda, «se puede fusionar» con 3 retoques. Vale para 96 × 40 casillas, luz
uniforme, un solo gen que evoluciona y un solo ritmo de la roca.

- **OJO, fallo del guion de análisis:** el guion comiteado antes de la tanda no medía ninguna semilla con el corte
  previsto (0,4), así que el informe que dejó la tanda no valía. Se arregló después de ver los datos (una línea,
  con test) y se rehízo el informe sin cambiar criterios ni simular. El revisor comprobó que el corte era anterior a
  la tanda. **Cambian veredictos:** el relevo pasa de NO a «no concluyente», el de la lava de «no en este plazo»
  a SÍ, y otros (tabla en la ficha; el informe original está guardado en `resultados/informe-original-con-fallo.md`).
- **30.1. Entran primero los que piden poco y después los que piden mucho (12 de 12), pero el veredicto formal es
  «no concluyente»:** el gen testigo también cambió en 9 de 12 y se admitían 3. Tras la lava da SÍ (testigo, 1 de
  12), pero esa serie dura menos y no es una prueba más fuerte: la principal cortada a la misma duración también
  daría SÍ. Que el testigo sea mal control porque viaja con los linajes es hipótesis, con un dato en contra.
  El autor dejó «no concluyente» en vez de cambiar el control después de ver los datos.
- **30.2. Cuánto se pide al final lo decide cuánto dejan los muertos:** sigue r/(1 − f) con ±20 % y sin pasar del
  tope de la luz (1,65), en los seis valores probados.
- **30.3. Los primeros ayudan a los que piden 0,9, 1,1 y 1,3** (llegan 1,22, 1,45 y 1,96 veces antes); con 0,7 no es
  concluyente y con 0,5 da igual.
- **30.4. Lo que ayuda es el suelo que dejan; sin él, estorban** (probado solo con 0,7 y 1,1).
- **30.5. Con poco suelo hecho, ser muchos decide:** 12 colonos que piden 1,1 se instalan en 1 de 12 semillas; 1440,
  en 12 de 12.
- **30.6. Una vez dentro siguen solos; recién llegados, no** (solo con 1,1).
- **30.7. Las etapas no son grupos separados:** el 54 % [51, 56] de los que piden mucho al llegar el relevo
  desciende de los primeros de esa misma franja.
- **Predicciones falladas:** entre otras, las del relevo (A, B1, B2). El autor dice que es sobre todo una
  reproducción de resultados conocidos de ecología.
- **Sin comprobar:** si la regla apagada hace más lento el motor; la app en el navegador con los textos finales.

## Otras cosas hechas

- **`servir.py`:** la app no arrancaba en local en 22 de 37 cargas. Arreglado y fusionado por orden tuya
  (`292466a`). Tu árbol principal no lo tiene hasta que hagas `git pull`.
- **Piloto de los saltos de lectura:** analizado. Según los criterios del plan la idea sigue (los números se
  extienden en las 14 series con saltos), con reservas: el listón del 10 % era bajo, no hay control de deriva y
  las series comparten semillas. Resultados al final de `saltos/PILOTO.md`, en el worktree `saltos-de-lectura`,
  sin commit.
- **Ensayo de fusión de todas las ramas** (`ensayo-fusion.md`): entran las 14 de experimento y las 7 que esperan
  tu decisión. De ahí salieron los arreglos que se aplicaron al fusionar el 18 y el 23.
- **Horas límite de las tandas:** pasadas del lunes 28 al miércoles 30 a las 13:30, para que la retención de la
  cola no las deje sin correr.
- De antes (26-12): auditorías de hallazgos, del motor y de las herramientas, bibliografía, tests de
  herramientas y correcciones de la auditoría. Están en esta carpeta, cada una con su archivo.

## Lo que queda por correr (cola en marcha desde las 19:37 del 27-12)

Orden: `compC-2` (corriendo desde las 14:11), `compA-2`, segundas del 26, 28 y
29, ampliación del 18, y después las tandas de tus otras sesiones (biodiversidad, el 19 con la regla nueva,
nutrientes, cortos, el 32 y los dos avisos).

- La señal del artículo ya salió (5:53 del 28-12).
- Las dos tandas cortas adelantadas a las 6:37 ya están dentro: `comp16-19-resto` (`975882b`) y `exp25-bordes` (`18d2b4e`).
- A cada tanda que acabe: análisis, revisión en dos pasadas y fusión, como con los cinco de arriba. Eso lo hace
  esta sesión mientras siga abierta; el estado de cada agente está en `ESTADO-AGENTES.md`.

## Decisiones que te tocan

1. **Ramas preparadas y sin fusionar** (no son experimentos, por eso no las he fusionado):
   `correcciones-auditoria` (textos de hallazgos corregidos; choca con el 18 y habrá que juntarla),
   `tests-herramientas` (75 tests nuevos; el revisor dice que se puede fusionar entera), `enlaces-url` (falta
   verla en el navegador) y `arreglo-clonar-vivos`.
2. **Piloto de saltos:** si se comitea y si se monta un experimento de verdad.
3. **La regla nueva del 19** (`mutacionLongitudCiclo`): visto bueno o no. Sus dos tandas están al final de la cola.
4. **Réplica del artículo:** si el techo se mide con la fila de más luz. Y qué cuenta `poblacionArranque` cuando
   hay cadena trófica.
5. **Detalles de la interfaz** que vio la verificación y no he tocado: «Lo sombreado es de noche» y «Día del año
   al empezar» salen con luz uniforme; «Enlace copiado» no se ve con el autómata en marcha; enlace roto en
   `experimentos/IDEAS.md`, línea 92; falta `favicon.ico`.
6. **`experimentos/IDEAS.md`** tiene cambios sin comitear en tu árbol principal que no son de esta jornada.
7. **Datos en `/tmp/eco-cola/`** del 23 (`exp23-estados`, 28 MB, hace falta para rehacer una tabla de su ficha;
   `exp23-crudos`, 42 MB): guardarlos en otro sitio o dejarlos caducar.
8. **El Mac despierto:** el `caffeinate` general acaba el lunes a las 14:00. Si las tandas siguen hasta el
   miércoles, cada turno lo mantiene despierto por inactividad, pero no con la tapa cerrada.
9. **Hallazgos publicados que las comprobaciones 16-19 proponen cambiar** (lista en
   `experimentos/comprobaciones-16-19/RESULTADOS.md`): el 19.5 dejaría de estar confirmado; 19.3 y nutrientes,
   más flojos; 17.1 y 17.4, con error de redacción. No se ha tocado ninguno.
10. **El artículo:** la convivencia no se repite y «es cruzar un valle» quedó rebajado; hay ocho frases con
   propuesta en ese mismo archivo y seis puntos al final de `08-replica-puerta-trasera.md`.

## Lo que no se ha comprobado

- La app en Safari, Firefox y móvil, y la web publicada entera.
- El tóxico del 21 a coste completo en la app (año 35).
- Corridas largas y velocidad del motor tras las fusiones (el ensayo midió con un ruido del 16 %).
