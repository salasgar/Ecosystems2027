# Revisión del diseño del experimento 26 (¿evoluciona el trueque?)

- **Fecha:** 2026-12-26
- **Commits revisados:** `b2a55e3`, `d389d7b` y `9ecc599` (rama `experimento-26`)
- **Veredicto:** conviene corregir antes de correr. El motor y la pregunta 1 están bien; fallan el umbral (3), el control de velocidad (9) y las cifras de 7 y 10. Casi todo es análisis y ficha: solo el problema 2 pide una serie nueva.

No he lanzado simulaciones ni los tests. He leído el código, los JSON y `.eco` de los pilotos (una semilla, 4 años) y he hecho cuentas con un modelo sintético propio (mutación con rebote, tablero de 64 × 32, sin el motor). Guiones en `/private/tmp/claude-501/s/779390949202/scratchpad/revisor26/`. «Análisis» es `herramientas/trueque-analisis.mjs`.

## Problemas serios

**1. El umbral de la pregunta 3 no es «desde qué contraste compensa», y hay «NO» que serían falsos.** Análisis:155 y 158-165; ficha:106-109 y 114.
«Sube» pide un exceso de 0,15, o sea disposición ≥ 0,65. Según mi cuenta, eso exige una ventaja neta de un 3 % por generación. Con disposición real entre 0,53 y 0,60 (ventaja neta de 0,5 a 2 %), el criterio da «NO» casi siempre (100 % con 0,56; 63 % con 0,60), aunque la disposición salga claramente por encima de 0,5 y del testigo (98 % de las veces con 0,56). El umbral saldría desplazado hacia arriba.
*Arreglo (análisis y ficha):* tres salidas: «sube», «sube menos de lo pedido» (exceso y disposición − 0,5 con el intervalo por encima de 0) y «no sube». Dar además el contraste en que la disposición cruza la de su testigo: ese es el punto en que compensa.

**2. La pregunta 9 dará «SÍ» con o sin trueque, y su control difiere en la densidad.** Análisis:260-265; ficha:121.
En el piloto se corre igual cuando los tratos no mueven nada: velocidad 0,76 en `huecos-nada` y 0,73 en `huecos`. Se corre para ir a buscar el mineral, no por el trueque. Además, `huecos-c0` tiene 1722 organismos (84 % del tablero) y `huecos`, 791 (39 %): donde no hay sitio, correr sirve de poco.
*Arreglo:* (a) análisis y ficha: comparar también con `huecos-nada` y decir que la 9 trata de moverse, no de transportistas; (b) tanda: una serie con contraste 0 y `aporteMineral` rebajado hasta que queden unos 750 organismos (piloto corto para ajustarlo). Puede ocupar el sitio de `lote8`.

**3. Dos familias que deciden, sin regla para juntarlas, y la de huecos no tiene gradación.** Ficha:69-71, 112, 120, 172 y 225.
Con huecos el coste es casi nulo: solo un 3 % está listo para criar, así que perder un turno de cada diez cuesta alrededor de un 0,3 %. Un «SÍ» en la 8 dice que algo útil y gratis se extiende (lección 3). Y nada dice qué se concluye si la 1 da «NO» y la 8 «SÍ».
*Arreglo (ficha):* escribir ya que la 1 contesta a la pregunta del título y que la 8 vale solo para baja densidad y sin coste, con la frase que tocará en cada una de las cuatro combinaciones. Si sobra tiempo, `huecos` con contraste 0,4 (cambia la tanda).

**4. Las preguntas 7 y 10 van camino de un «NO» que no sería verdad.** Análisis:18-19, 249-254 y 267-273; ficha:119 y 122.
Los pilotos con contraste 0,8 dan en F un 7 % más de crías que dentro (37,4 frente a 34,8 desde 1; 37,2 frente a 34,7 con precio). Con el corte en el 10 % saldrá «NO, no se cría más» con un efecto real del 7 %: ya pasa con los datos inventados del autor (0,071 [0,066; 0,076] → NO). En la 10, la media del año 4 es de 761 frente a 724, un 5 %; el 10 % de la ficha sale de comparar 791 y 717, que son recuentos del último día.
*Arreglo (análisis y ficha):* «NO» solo si el intervalo queda por debajo de un 2-3 %; entre eso y el 10 %, «sí, pero menos de un 10 %».

**5. El presupuesto de 70 minutos es tiempo de procesador sin nadie más.** Ficha:83-84; lanza.sh:45.
Los pilotos con el tablero lleno tardaron de reloj entre 77 y 118 s por 4 años (19-30 s por año, no 11) con la máquina ocupada. Así, la tanda pide entre 95 y 145 minutos, y el Mac tiene 4 núcleos rápidos y 4 lentos para 6 hilos. Lo probable es que salte el corte de los 100 minutos.
Lo que se perdería es lo último (exploratorias y quizá `desde1`), el informe queda hecho y la tanda es reanudable, así que no invalida nada. *Arreglo:* tope de 170 y corte a los 150, o contar con relanzarla.

**6. La pregunta 6 casi no tiene potencia.** `herramientas/trueque.mjs`:38; ficha:117.
Hay unas 3450 observaciones por semilla en F. Con una pendiente de 0,05, la probabilidad de un «SÍ» es de un 13 %.
*Arreglo (cambia lo que se guarda, no los mundos):* `SEGUIMIENTOS = [1, …, 9]`, que caben porque duran 11 días y las fotos van cada 35. Triplica los datos y sube al 45 %. Usar también los años 4 a 7 ayudaría más.

## Respuestas a los puntos del encargo

- **Coste (1): es real con el tablero lleno.** Con un 90 % listo para criar, perder el 10 % de los turnos es un 9 % por unidad de disposición. Mi cuenta da un equilibrio de 0,24, y el piloto `c0` acabó en 0,25. `sin-efecto` aísla bien, con un matiz: allí hay menos listos en F (0,45 en el piloto `neutro`, 0,60-0,65 en los que mueven mineral con contraste 0,8), luego ofrecer cuesta menos. Eso hace el criterio más exigente, no menos.
- **Un solo gen (2): no fuerza el «sí», pero sí mueve el umbral.** La mitad de los tratos llega por aceptar, que es gratis: el gen junta dos beneficios y un coste. Con dos genes, ofrecer compensaría desde un contraste mayor. La ficha (179) dice que no pueden salir aprovechados; falta decir que el umbral es del gen conjunto.
- **De dónde sale la ventaja con huecos (3): no parece un artefacto.** Lo que cruza la frontera no es la medida. El 88 % de los tratos se hace dentro de una zona, entre quien viene cargado y quien vive allí. Contando 4 unidades útiles por trato, el trueque da hasta un 45 % del mineral escaso que piden las crías (116 tratos y 104 crías por organismo y año). Conviene añadir esa cifra al informe. Gen y testigo mutan igual y por separado, y el autoestop no tiene dirección: ensancha la dispersión, no la media. `huecos-nada` (0,59 frente a 0,40) es compatible con azar, pero es una semilla.
- **Umbral entre 0,6 y 0,7 (5): es lectura del piloto.** La predicción propia era 0,5, y la ficha lo cuenta. Al redactar, no presentarlo como predicción acertada; las series 0,7 y 0,9 sí son nuevas.
- **Doce años (6): bastan.** Un gen neutro que sale de 0 está en 0,49 a las 285 generaciones (año 8). Ojo: la mutación sola lo lleva a 0,5, así que «se extiende desde cero» no es la prueba; lo es que se mantenga por encima de 0,5.
- **Zonas y polos (7): bien.** Todas las columnas llegan a los dos polos y F y D se comparan por columnas.

## Observaciones menores

- **«Reventa» e «intermediarios» cuentan idas y vueltas.** Con diferencias de menos de 2 unidades, un trato de 2 da la vuelta a la sobra y puede deshacerse. En el mundo final del piloto `precio`, el 27 % de los tratos posibles dejaba peor a uno de los dos (60 % con `lote8`). No llamar transportista a quien ha dado de los dos; contradice además el «casi nada» de la ficha:50.
- La pregunta 0 no puede fallar salvo por azar o por un error: en `neutro` el gen y el testigo son simétricos por construcción. Sirve para medir la dispersión.
- «Comerciar da ventaja» (análisis:246) no pide un tamaño mínimo, y el sesgo que se resta no tiene por qué ser igual en las dos series.
- La predicción 11 (no hay cadenas de reventa) y los «residentes de frontera» no tienen criterio: darlos como descripción.

## Comprobado y bien

- Apagado, el mecanismo no entra en ninguna rama ni gasta azar (leído; la igualdad número a número es del autor).
- La pregunta 1 tiene potencia de sobra: 97 % si la disposición real es 0,67, con la dispersión de mi modelo (0,039 entre semillas; la real puede ser mayor).
- Las series se comparan como independientes (lección 12). Faltar datos da «sin contestar». La 2 y la 10 no se contestan si su premisa falla.
- El seguimiento marca y cuenta solo crías directas, y medir no gasta azar. El análisis corre entero con los datos inventados del autor.

**Sin comprobar:** los tests, `lanza.sh` en marcha, la dispersión real entre semillas y los pilotos de contraste 0,8 y `sin-efecto`, cuyos datos se perdieron.
