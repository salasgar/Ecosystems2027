# Traspaso — Ecosystems2027

Actualizado: 2026-12-25 (segunda parte del experimento 8 hecha, en `main` y subida; `testigos-con-coste` fusionada en `main` y subida; experimento 5 diseñado; montado el reparto EXP con los ocho experimentos siguientes; experimento 8 fusionado en `main` y subido) · Sesiones previas: al menos 10

## Objetivo

Aplicación web de Juan Luis Salas para simular ecosistemas y hacer experimentos de evolución.
Los experimentos 1-3 (coste de moverse, dos especies, herencia del rumbo) están en `main`. El
4 (plantas, herbívoros y carnívoros) y el 6 (ataque, fotosíntesis y defensa que suman 100) están
hechos, cada uno en su rama. El 5 queda reservado para las **barreras geográficas**, cuyo código
está hecho en un reparto y cuyo experimento está diseñado y sin correr. Los experimentos 4 y 6 y los genes
testigo opcionales (rama `testigos-con-coste`) ya están en `main`, y desde el 2026-12-25 también el **8** (cromosoma circular). Las ideas de experimentos futuros están en `experimentos/IDEAS.md`.

## Estado actual

**`main`** tiene ya los experimentos 4 y 6 (2026-12-24) y, desde el 2026-12-25, los testigos
opcionales; está subido a GitHub. Tras las fusiones del 4 y del 6, `npm test` daba 242 de 242, con
la replicabilidad de los experimentos 1-3 en verde; con los testigos, 265 de 265. Trae además la descripción de cada experimento en la app (rama `descripciones`, de
otra sesión).
- El 4 entró sin conflictos (`b34fa5f`).
- El 6 entró con la fusión que hizo la sesión del experimento 6 (`9e6a3f5`: `main` dentro de
  `experimento-6`, y `main` llevado hasta ahí). Esta sesión hizo en paralelo otra fusión
  equivalente (`b3e55cb`) y la quitó de `main` antes de subirla, para no cruzar dos
  resoluciones distintas.
- Las dos se comprobaron igual: los experimentos 1-4 dan el mismo estado, número a número, que
  con el motor de antes; el 6, con día y noche, también, salvo la última cifra decimal de
  algunas energías (ver «Contexto»). `proporcionales-g4` y `luz-g4` se repitieron idénticos.

Lo demás del 2026-12-24:
- Experimento 3, fidelidad por latitud (`6ccfe92`: ficha, hallazgo 22 y scripts). El CSV de
  1,9 MB se sacó de git (`1d124e7`) y se regenera con `latitud/fidelidad-por-latitud.mjs`; sigue
  en el historial de GitHub dentro de `6ccfe92`.
- Las notas que no son experimentos, `Barreras geográficas/` y `Ventaja de la velocidad/`, se
  movieron a **`notas/`** (`93d5797`), porque `tests/experimentos.test.js` trataba cada carpeta de
  `experimentos/` como un experimento.
- La pregunta abierta «¿Por qué heredar el rumbo ayuda?» recoge lo medido sin estaciones, igual
  en `HALLAZGOS.md` y en su copia de `IDEAS.md` (`5c4e3ac`).

**Ramas** (worktrees en `.claude/worktrees/`; en GitHub solo está `main`):
1. **`experimento-4`**: **fusionada en `main`** (`b34fa5f`) y borrada, con su worktree, en local
   y en GitHub. La fase 5 (robustez, con estaciones y otros niveles de luz) está sin
   hacer, y la ficha dice «falta decidir cómo seguir».
2. **`experimento-6`**: **fusionada en `main`** hasta `9e6a3f5`, pero **sigue viva**: la sesión del
   experimento 6 (Fable) trabaja en ella. Lo que commitee después hay que volver a llevarlo a
   `main`, y será sencillo. No subida a GitHub.
   - Desde el 2026-12-24 (decisión de Juan Luis), la base del 6 tiene luz uniforme. Los
     informes anteriores, con día y noche, están en `resultados/con-dia-y-noche/`, y los
     resultados están pendientes de repetir.
   - El mecanismo es `capacidades`, apagado por defecto: con él apagado, los experimentos 1-3
     dan lo mismo número a número. Tiene una variante con proporciones de la reserva y otra con
     gen de parentesco.
   - Incluye la herramienta `herramientas/capacidades.mjs`, 51 tests en
     `tests/capacidades.test.js` y la pestaña «Capacidades» de la interfaz.
   - La ficha tiene 10 hallazgos; el principal es una «paz armada»: el tablero se llena y casi
     nadie se come a nadie.
   - Pendiente de Juan Luis: qué freno ponerle a la variante 1, que crece sin techo.
   - Con el mecanismo apagado, uno de los cuatro casos de `herramientas/rendimiento.mjs` va un
     7 % más lento, y no se sabe por qué.
   - **Las dos fases de arranque conviven** (decisión de Juan Luis): `diasArranque`/
     `minimoArranque` (experimento 4) y `poblacionArranque`/`diasEstablesArranque` (experimento
     6).
   - La cadena trófica y las capacidades no están pensadas para encenderse a la vez, y nada lo
     impide.
3. **`testigos-con-coste`**: **fusionada en `main` y subida** el 2026-12-25 (a petición de Juan
   Luis). La rama y su worktree se quitaron el 2026-12-25, a petición suya.
   - Cómo quedó (decisiones de Juan Luis del 2026-12-24): parámetro `testigos`, `'uno'` por
     defecto (como `main`: solo el testigo de la velocidad, gratis) o `'cinco'` (velocidad,
     capacidad, umbral, reserva y, en los herederos, fidelidad); `costeTestigos` dice si pagan.
     El campo `testigo` se llama ahora `testigoVel`; los `.eco` antiguos se siguen leyendo y el
     formato sigue en la versión 1.
   - Con `'uno'`, los experimentos 1, 2, 3, 4 y 6 (y variantes del 4 y del 6) dan el mismo estado,
     número a número, que con `main` (comprobado con un comparador sobre 32 × 16, semilla 7).
   - Con `'cinco'` el azar va por otro camino (los testigos de más sortean y mutan con números
     propios). Juan Luis propuso un generador aparte para los testigos; quedó **solo anotado** en
     `experimentos/IDEAS.md` («Herramientas de análisis»).
   - `resultados/latitud/` se trajo tal cual, con una nota en su `LEEME.md`: se hizo con el motor
     del 2026-12-09 y no se repite número a número con el actual.
   - Probada la interfaz en Chrome sin ventana, en los dos modos: sin errores, y las gráficas de
     los testigos de más se ocultan con `'uno'`.
4. **`barreras`**: es del reparto ECO (ver abajo). Lleva dentro `main` hasta `118e5b5` (fusión `0d2f281`,
   pedida por Juan Luis el 2026-12-25). **No se lleva a `main`** hasta que él lo diga: se le pregunta en
   la tarea 10 del reparto.
5. **`especies`** (worktree `.claude/worktrees/experimento-2/`): ya está entera en `main`. El
   worktree se puede quitar, con el permiso de Juan Luis.
6. **`experimento-8`** (worktree `.claude/worktrees/experimento-8/`): el **cromosoma circular**,
   **fusionado en `main` y subido el 2026-12-25**, a petición de Juan Luis, que confirmó además
   que se queda con el número 8. Se trajo antes `main` a la rama (chocaban `IDEAS.md` y este
   archivo) y `main` se llevó hasta ahí. La rama y el worktree siguen; se pueden quitar con su
   permiso.
   - Qué es: cada organismo lleva un cromosoma circular de 150 letras, del que se lee su nivel de
     fotosíntesis (de 0 a 14). Se siembran al azar y se repone cada día con sorteados y clones.
     Sale de la nota «Código genético multifunción» y sirve a la característica 5 de
     `FILOSOFIA.md`. El diseño se acordó con Juan Luis: una sola capacidad útil y otra sin efecto,
     reproducirse no es una capacidad, los demás genes fijos, y la reposición de la nota con los
     clones apagables.
   - El mecanismo es `cromosoma`, apagado por defecto. Con él apagado, los experimentos 1, 2, 3,
     4 y 6 dan el mismo estado, número a número, que con el `main` de antes de la fusión
     (comparados 20 000 ciclos en 64 × 32). `npm test`: 315 de 315.
   - Resultado principal: la vida se enciende sola con luz 4 en 6 de 6 semillas, con 6 551
     organismos donde sorteando harían falta 99 600. Sin herencia, con luz 6 o menos no se
     enciende. Nueve hallazgos (8.1 a 8.9) en la ficha y en `HALLAZGOS.md`.
   - **Sin etiqueta de git**, como el 4 y el 6: una etiqueta `experimento-8` no puede convivir
     con la rama del mismo nombre. Si Juan Luis la quiere, se pone al quitar la rama.
   - La rama `barreras`, cuando se lleve a `main`, chocará con esto solo en `index.html` (ese
     choque ya lo tenía con `main`); en `serializar.js` se dejó preparado para que no choque.
   - Lo que queda de la nota, por orden, está en «Lo que queda para después» de la ficha:
     movimiento y las cuatro lecturas del cromosoma; ataque y defensa por niveles; duplicación
     de genes; discapacidades; envejecimiento; ataque y defensa por secuencias; sexo.
   - **Segunda parte (2026-12-25), fusionada en `main` y subida** (a petición de Juan Luis, con
     los CSV de resultados). Antes se trajo `origin/main` a la rama (`ae2a7e9`, sin conflictos).
     Tiene entrada propia en el selector de la app («8 · Segunda parte: capacidades que compiten
     por el cromosoma», subcarpeta `capacidades/` con sus parámetros y su descripción). Encargo
     suyo: añadir al cromosoma ataque, defensa, movilidad y reproducción, y comprobar si la
     competencia de las capacidades por el sitio del cromosoma da biodiversidad.
     - Hecho y comprobado: motor (`js/motor/cromosoma.js` y enganches en `ciclo.js`, `mundo.js`,
       `serializar.js` y `parametros.js`), cinco parámetros nuevos apagados por defecto,
       `herramientas/cromosoma-capacidades.mjs` (medida) y `graficas-cromosoma-capacidades.mjs`,
       24 tests nuevos (`npm test`: 339 de 339), ficha, `HALLAZGOS.md` (8.10 a 8.18), `README.md`,
       `IDEAS.md`, `ESPECIFICACION.md` y la descripción de la app. La primera parte da lo mismo
       número a número. Probado en la app sin ventana. Fusión de prueba (`git merge-tree`) sin
       conflictos con `main`, `origin/main` (`a24e4b2`), `experimento-16`, `experimento-17`,
       `experimento-6`, `especies` y `descripciones`.
     - Resultado: las capacidades compiten por el sitio (la suma de niveles va de 15 con 34 letras
       a 37 con 300), pero no sale biodiversidad: con poco sitio todos
       conservan la fotosíntesis y casi pierden la defensa, y casi todos viven de la luz. Hay más
       tipos con el cromosoma largo, al revés de la hipótesis. Detalle en «Segunda parte» de la ficha.
     - Siguiente, aprobado por Juan Luis el 2026-12-25: un biotopo que no sea igual en todas
       partes (sustancias tóxicas y nutrientes repartidos de forma desigual), para ver si así la
       competencia por el sitio da formas de vida distintas. **A medias** (motor, tests y pilotos
       hechos; una decisión de diseño abierta): el estado está en `traspaso-experimento-8.md`.
     - Los 11 CSV de resultados (`resultados/capacidades-*.csv`, 8,7 MB) están en el commit por
       decisión suya del 2026-12-25.

**Barreras geográficas: el reparto ECO**, en `reparto/` (no se commitea: está en
`.git/info/exclude`). El tablón es `reparto/_ESTADO.md`, y la ficha, `reparto/proyecto.md`. El
código va en la rama `barreras` (worktree `.claude/worktrees/barreras/`).
- El estado de cada tarea está en el tablón. El 2026-12-25 estaban terminadas de la 01 a la 04 (motor,
  dibujo, herramientas y diseño del experimento 5 con Juan Luis).
- La ficha del experimento 5, con las medidas fijadas de antemano y quién decidió cada cosa, es
  `experimentos/05-barreras-geograficas/EXPERIMENTO.md`, en la rama `barreras` (`810f0fc`).
- De la 05 a la 09 las abre el lanzador (herramienta que mide por regiones, dos herramientas de dibujo
  más, corridas y análisis). La 10, las conclusiones, es **con Juan Luis** y de banda ALTO.

**Los ocho experimentos siguientes: el reparto EXP**, en `reparto-experimentos/` (no se commitea: está en
`.git/info/exclude`). Montado el 2026-12-25 a partir de `FILOSOFIA.md`, a petición de Juan Luis, y dado de alta en
el lanzador (`~/.claude/lanzador/config.json`, fila `EXP`) con **prioridad baja** y dos sesiones a la vez como mucho.
- El tablón es `reparto-experimentos/_ESTADO.md`; la ficha, `reparto-experimentos/proyecto.md`; los diseños (regla,
  corridas, medidas y criterios, fijados antes de simular), en `reparto-experimentos/disenos/`.
- Son 28 tareas: una herramienta común para simular por tramos reanudables (tarea 01), las simulaciones largas de
  los experimentos 3 y 6, y los experimentos **9** (ritmo de la evolución), **10** (longevidad de pago), **11**
  (mutabilidad heredable), **12** (músculo en reposo), **13** (velocidad dentro del reparto), **14** (donar a los
  vecinos) y **15** (invasoras). Cada experimento tiene su rama y su worktree, que crea su primera tarea.
- El 2026-12-25 no se había abierto ninguna tarea: el lanzador espera a tener margen de cuota y la máquina
  desocupada, y había otras sesiones simulando (carga por encima de 100).
- **Las reglas concretas de cada experimento las fijó Claude; Juan Luis solo vio el plan, a una línea por
  experimento, y no ha revisado los diseños.** Ninguna tarea puede cambiarlos.
- Las tareas 08, 18 y 28 (cierres de tanda) son con Juan Luis delante. La 22 (motor del experimento 13) y la 25
  (experimento 15) llevan en su línea «Espera:» una espera `Juan Luis:` que hay que quitar a mano de la ficha
  cuando él lo diga.
- `npm test` en `main` no se ejecutó al montar, por la carga de la máquina.

Otras sesiones vivas el 2026-12-25, vistas desde fuera (su estado lo saben ellas): una corre la fase 5
(robustez) del experimento 4, con resultados sin commitear en `experimentos/04-depredadores/resultados/robustez/`;
la del experimento 6 calibra el freno de la variante 1; y la del experimento 8 (cromosoma circular), que lo fusionó en `main` ese mismo día.

## Siguiente paso

**Primero: repasar con Juan Luis los diseños de `reparto-experimentos/disenos/`**, empezando por
`13-velocidad-en-el-reparto.md` (concreta una idea suya que no estaba decidida) y siguiendo por los de la tanda 2
(`10-longevidad.md`, `11-mutabilidad.md`, `12-musculo.md`) y `14-donar.md`. Corre prisa relativa: en cuanto se cierre
la tarea 01, el lanzador abrirá las tareas que programan esas reglas en el motor, y cambiar una regla después cuesta
repetir tareas. Si cambia algo, se cambia el diseño y, si hace falta, la ficha de la tarea; si la tarea ya está
hecha, se reabre con `hechos/reabiertas/` (skill `reparto`).

Lo demás, como estaba:

Las tres fusiones (`experimento-4`, `experimento-6` y `testigos-con-coste`) están hechas y
`main` está subido. **Preguntar a Juan Luis por dónde seguir:**
- el experimento 5 (barreras) avanza solo con el lanzador; con él, solo la tarea 10 del reparto ECO,
  cuando la 09 esté LISTA (banda ALTO);
- la fase 5 del experimento 4;
- programar el freno de la variante 1 del experimento 6 (**decidido por Juan Luis el 2026-12-25**: el
  gasto por seguir vivo crece más deprisa que la reserva; parámetro nuevo, apagado por defecto, a
  calibrar; lo hace la sesión del 6);
- algo de `experimentos/IDEAS.md` que no esté ya en el reparto EXP;
- seguir con el cromosoma circular (experimento 8, ya en `main`): el siguiente paso de la nota es añadir el
  movimiento y las cuatro lecturas del cromosoma; el diseño es con él (banda ALTO);
- cuando proceda, decirle a la sesión que toque que quite las esperas `Juan Luis:` de las tareas 22 y 25 del
  reparto EXP (la 22, cuando el trabajo de la sesión del experimento 6 esté en `main` y él dé por buenas las reglas
  del experimento 13; la 25, cuando la tarea 10 del reparto ECO esté cerrada y él diga que procede).

Antes de tocar nada, mirar `git status` y los worktrees: hay varias sesiones en el árbol
principal. Ningún commit, fusión ni subida sin que lo pida Juan Luis.

Pendientes de documentación, mejor cuando la sesión del experimento 6 termine:
- el índice de `experimentos/README.md` no tiene fila del experimento 4;
- `experimentos/README.md`, `HALLAZGOS.md`, `IDEAS.md` y la ficha del 6 dicen todavía «rama
  `experimento-6`» o «sin fusionar»;
- los hallazgos del 6 van numerados aparte (6.1, 6.2…).

Banda de modelo para retomar: ALTO (Opus 5.5 · Alto) para repasar los diseños con él y para las conclusiones
del experimento 5; MEDIO (Sonnet 5.5 · Medio) para la documentación y tareas corrientes.

## Decisiones tomadas

Las del experimento 4 están todas, con su porqué y quién las tomó, en la tabla «Decisiones
tomadas» de su ficha (`experimentos/04-depredadores/EXPERIMENTO.md`).
Las del 6 están en su ficha (`experimentos/06-ataque-fotosintesis-defensa/EXPERIMENTO.md` en la
rama `experimento-6`). Las de las barreras están en `reparto/proyecto.md` («Reglas del modelo
decididas por Juan Luis (2026-12-24)»), y las del experimento 5, en su ficha. Las más importantes:

| Decisión | Por qué |
|---|---|
| Orden de las fusiones: `experimento-4`, luego `experimento-6`, y `testigos-con-coste` al final | Juan Luis, 2026-12-24. Los dos experimentos traen su mecanismo apagado y no tocan los experimentos 1-3; los testigos cambian el modelo por defecto y así se adaptan una sola vez |
| Los testigos de más, opcionales: `testigos = 'uno'` por defecto; `'cinco'` añade capacidad, umbral, reserva y fidelidad; el campo `testigo` pasa a `testigoVel` | Juan Luis, 2026-12-24. Así los experimentos 1-6 no cambian y los resultados guardados se repiten |
| Generador de azar aparte para los testigos: solo anotado en `IDEAS.md`, sin hacer | Juan Luis, 2026-12-24 |
| Las dos fases de arranque (la del 4 y la del 6) conviven y no se unifican | Juan Luis, 2026-12-24. Unificarlas cambiaría el azar y los resultados guardados de uno de los dos dejarían de repetirse |
| La base del experimento 6 tiene luz uniforme (ni día y noche, ni estaciones, ni latitud) | Juan Luis, 2026-12-24, tras ver los primeros resultados. Los anteriores quedan en `resultados/con-dia-y-noche/` |
| Los ocho experimentos del plan del 2026-12-25 van en un reparto nuevo (EXP), no como tareas añadidas al ECO | Claude, al montarlo. El ECO es de las barreras, con una sola rama y prioridad media; el EXP es de prioridad baja y tiene una rama por experimento |
| Números de experimento del 9 al 15 para los del reparto EXP; las simulaciones largas del 3 y del 6 no llevan número | Claude, al montarlo. El 7 estaba previsto para el cromosoma circular y había una rama `experimento-8` |
| El cromosoma circular es el experimento **8**; el 7 queda sin usar | Juan Luis, 2026-12-25 («déjalo como 8»). El índice de `main` decía «7 … previsto», y él lo encargó como 8 |
| En el reparto EXP, las listas compartidas (`experimentos/README.md`, `HALLAZGOS.md`, `IDEAS.md`, `index.html`) solo se tocan en los cierres con Juan Luis | Varias ramas a la vez las pisarían; cada experimento deja su propuesta escrita y se juntan en el cierre |
| El número 5 de experimento es para las barreras | Lo fija la tarea 04 del reparto ECO (`experimentos/05-barreras-geograficas/`); por eso el de ataque, fotosíntesis y defensa es el 6 |
| Dos capas: una planta y un animal por casilla | Para que el herbívoro pueda estar encima de la planta que se come |
| El herbívoro se come la planta entera de su casilla; la semilla se paga aunque se pierda; la fuerza es un gen | Decisiones de Juan Luis, 2026-12-08 |
| El carnívoro ataca a un herbívoro de una casilla vecina al azar, éxito F/(1+F), cada intento cuesta energía | Regla de Juan Luis. Sin el coste por intento, los intentos repetidos hacen inútil la fuerza |
| Coste del salto `k·v^α·peso^β`, con α = 3 y β = 2 | Juan Luis temía que v³ fuera demasiado duro. Con v < 1 es al revés, y α = 1 no da varias casillas por salto (probado en el modelo de juguete) |
| Luz «uniforme» en el experimento 4, sin estaciones ni ciclo día/noche | Juan Luis: el invierno sería otra causa de extinción. Las estaciones quedan para la fase de robustez |
| No estabilizar el sistema sin carnívoros; calibrar solo con parámetros | Juan Luis: interesa que tienda a la extinción, para ver si los carnívoros lo estabilizan |
| Reposición en el arranque: `diasArranque` (0 por defecto) y `minimoArranque` (10), con genes nuevos de los rangos iniciales | Acordado el 2026-12-09, para que la siembra al azar no extinga especies antes de empezar |
| Medida principal del experimento 4: si la rama se queda sin ningún herbívoro antes de T = 50 años (McNemar, pareja a pareja) | Juan Luis, 2026-12-09, a propuesta de Claude, antes de correr el experimento. Las dos medidas anteriores no distinguían nada |
| Carnívoros con mantenimiento 0,5 y coste del intento 0,5; semillas de calibración 101 en adelante y del experimento 201-240 | Juan Luis, 2026-12-09 |
| Todo lo nuevo del motor, apagado por defecto y sin alterar los experimentos 1-3 | Lo exige `tests/replicabilidad.test.js`. Un parámetro nuevo se añade a todos los `parametros.json` (lo exige `tests/experimentos.test.js`) |
| Lo que no es un experimento numerado va en `notas/`, no en `experimentos/` | `tests/experimentos.test.js` trata cada carpeta de `experimentos/` como un experimento (2026-12-24) |
| Commits con rutas explícitas; nunca `git add .`, `-A` ni `commit -a` | Varias sesiones comparten el árbol principal y su índice |
| No fusionar ni subir sin que lo pida Juan Luis | Los ha ido pidiendo uno a uno. El 2026-12-24 pidió subir `main` directamente, sin PR, y la rama `experimento-4` |
| Las ideas de experimentos futuros van en `experimentos/IDEAS.md`. Cuando una pase a ser experimento, se le pone carpeta numerada y se marca allí con enlace | Juan Luis, 2026-12-24 |
| Las preguntas abiertas de `IDEAS.md` son copia de las de `HALLAZGOS.md`: si cambian, se cambian en los dos | `IDEAS.md` dice que en `HALLAZGOS.md` «siguen al día» |

Las de los experimentos 1-3 están en sus fichas y en `experimentos/HALLAZGOS.md`.

## Descartado — no volver a proponer

| Se descartó | Motivo |
|---|---|
| Fusionar primero `main` en `testigos-con-coste` | Juan Luis eligió el 2026-12-24 llevar antes los experimentos 4 y 6 a `main` |
| Comer a bocados (la planta sobrevive) | Juan Luis eligió la planta entera |
| Atacar saltando a la casilla de la presa | Juan Luis prefirió la adyacencia |
| Huida del herbívoro tras un ataque fallido | Se prefirió el coste por intento, más sencillo. Solo vuelve si la fuerza no se comporta como se espera |
| Exponente 1 de la velocidad | Probado: la velocidad se queda por debajo de 1 casilla por ciclo y hubo más extinciones al arrancar. Juan Luis decidió mantener v³ |
| Reglas que estabilicen el sistema planta-herbívoro (lluvia de semillas, tamaño mínimo para comerse una planta…) | Juan Luis no quiere estabilizarlo: la inestabilidad es lo que se pone a prueba |
| Reponer solo durante 100-200 ciclos, o con copias de los supervivientes | Son 1-2 días y las extinciones llegan hasta el día 30. Las copias no sirven si la especie llega a 0 |
| Medidas «se extingue alguna especie» y «cuántas modalidades de herbívoros quedan» como medida principal | No distinguen: los errantes mueren siempre, y con reposición queda una modalidad en casi todas las ejecuciones |
| Reutilizar código de sus proyectos antiguos (Ecosystems 2015, `pruebas_cpp` 2020, ecosystem 2016-19) | Arrastraba lo que los hundió (settings interpretados, organismos como diccionarios, orden fijo, toro). Las *ideas* de esos proyectos sí sirven: están en `IDEAS.md` |
| Experimento 5: partir del 3 o del 4 | Juan Luis eligió el 6 (2026-12-25). En el 4, además, hay unos 80 herbívoros en todo el tablero y con regiones cerradas se extinguen casi todos los animales |
| Experimento 5: nubes de puntos como control, y contar como especies las de movimiento o los linajes fundadores | Juan Luis, 2026-12-25: solo cuadrículas, y solo cuentan las estrategias. La nube de puntos sí se hace, como herramienta de dibujo |
| Experimento 5: regiones del todo cerradas, y regiones de 8 con el 4 % de hueco | Juan Luis quiere un único ecosistema conectado, y unir 128 regiones pide al menos un 7 % |
| Generador mulberry32 | Agota su periodo; se usa sfc32 |
| Licencia puesta por Claude | La decisión es de Juan Luis y no la ha tomado |

## Archivos

En `/Users/salasgar/Documents/git/Ecosystems2027/`:
- `README.md`, `ESPECIFICACION.md` (en `main` no recoge el experimento 4 ni las barreras).
- `experimentos/README.md` (índice), `experimentos/HALLAZGOS.md` (hallazgos numerados y preguntas
  abiertas) y `experimentos/IDEAS.md` (ideas de experimentos futuros).
- `experimentos/01-coste-de-moverse/`, `02-dos-especies/`, `03-herencia-del-rumbo/`: ficha,
  `parametros.json` y resultados de cada uno. El 3 tiene además `latitud/`.
- `notas/Barreras geográficas/Barreras geográficas.txt`: el encargo original de las barreras.
- `notas/Ventaja de la velocidad/`: seis `parametros-*.json` del 9 y 10 de diciembre.
- `resultados/linajes/`, `resultados/muertes-y-cria/`: medidas sueltas del modelo.
- `reparto/`: el reparto ECO de las barreras (tablón, ficha, tareas y `hechos/`).
- `reparto-experimentos/`: el reparto EXP (tablón, ficha, `disenos/`, tareas y `hechos/`). Lo que se decidió al
  montarlo y lo que quedó sin comprobar está en `reparto-experimentos/hechos/notas/s-20261225T123330-88971da9.md`.
- `FILOSOFIA.md`: el método y las diez características que se quieren reproducir, con los experimentos
  clasificados; de ahí sale el plan del reparto EXP.

Del experimento 4, ya en `main` (la rama `experimento-4` se borró el 2026-12-24, también en
GitHub):
- `experimentos/04-depredadores/EXPERIMENTO.md`: la ficha completa.
- `experimentos/04-depredadores/resultados/`: calibración, `calibracion-arranque/` y
  `experimento/` (`lanza.sh`, `analiza.mjs`, `resumen.txt`, tandas `s*.txt` y `s*.csv.gz`).
- `herramientas/cadena.mjs` y `tests/cadena.test.js`.

En la rama `experimento-6` (`.claude/worktrees/experimento-6/`):
- `experimentos/06-ataque-fotosintesis-defensa/`: `EXPERIMENTO.md` (ficha, resultados,
  hallazgos, notas y límites), `parametros.json` y `resultados/`.
- `herramientas/capacidades.mjs` y `tests/capacidades.test.js`.

Del experimento 8, ya en `main`:
- `experimentos/08-cromosoma-circular/`: `EXPERIMENTO.md` (ficha, cómo repetirlo, resultados,
  hallazgos, notas y límites, lo que queda para después), `parametros.json`, `descripcion.html`,
  `imagenes/` y `resultados/` (27 informes, dos CSV y `al-azar.txt`).
- `js/motor/cromosoma.js`: todo el mecanismo. Enganches pequeños en `mundo.js`, `ciclo.js`,
  `parametros.js` y `serializar.js`.
- `herramientas/cromosoma.mjs` (la medida), `cromosoma-al-azar.mjs` (probabilidad de un cromosoma
  al azar) y `graficas-cromosoma.mjs` (las gráficas de la descripción).
- `tests/cromosoma.test.js`: 40 tests, con la huella de replicabilidad del experimento.

De la rama `testigos-con-coste`, ya en `main`: `tests/testigos.test.js`,
`resultados/latitud/` (con su `LEEME.md`), las herramientas `latitud.mjs`, `resumen-latitud.mjs`,
`capacidad-necesaria.mjs`, `barrido.mjs` y `calibrar.mjs`, y el apartado «Genes testigo» de
`ESPECIFICACION.md`.

Fuera del repositorio, el material antiguo del que salen las ideas de `IDEAS.md`:
- `~/Library/Mobile Documents/com~apple~CloudDocs/ex Dropbox/PERSONAL/PROGRAMACIÓN/ECOSISTEMAS/`
  (sobre todo `DESCRIPCION DE EXPERIMENTOS/` y `Más cosas/ANTIGUO ECOSISTEMAS/`).
- `~/Documents/git/Archivos-de-Ecosistems/Ideas para nuevos experimentos.docx`.

## Preferencias para este proyecto

- Respuestas en español; identificadores, comentarios e interfaz, también.
- Los resultados se cuentan separando lo medido de lo que es hipótesis, con sus reservas
  (cuántas semillas, qué no se ha comprobado).
- CSV con `;` y coma decimal.
- Puede delegarse en subagentes con modelo más barato lo separable (memoria del proyecto).
- Los lotes largos, en segundo plano. El shell es zsh: no meter varios argumentos en una
  variable (`$args` no se parte), y los procesos lanzados con `&` hay que esperarlos con `wait`
  en la misma orden.
- Juan Luis va proponiendo ideas a mitad de trabajo; se discuten, se le propone una versión
  afinada y se apunta en la ficha quién decidió qué.
- Las notas antiguas de Juan Luis, cuando se recogen, se citan con el archivo de origen. Las que
  son cortas se copian literalmente.

## Contexto que no está en los archivos

**Varias sesiones a la vez.** El 2026-12-24 trabajaron en el árbol principal varias sesiones a la
vez: esta, una con Sonnet que movió las notas e intentó la fusión de testigos, y una con Fable que
hizo el experimento 6. Antes de tocar nada, mirar `git status`, `git log` y los worktrees, y no
commitear lo que no sea propio.

**Redondeo del coste del salto.** Desde el experimento 4, el motor calcula `k·(v·v·v)`; antes,
`k·v·v·v`. Cambia la última cifra decimal de algunas energías respecto a lo que daba el motor
anterior, pero no la población, el azar ni los informes comprobados. `tests/replicabilidad.test.js`
no lo ve, porque no compara energías.

**Node no está en el PATH** de las órdenes que lanza Claude: está en `/opt/homebrew/bin`.

**Copias « 2» de iCloud.** La carpeta del repositorio se sincroniza con iCloud, y al borrar y
volver a crear un archivo deprisa pueden aparecer duplicados con « 2» en el nombre
(`luz-g10 2.txt`). Pasó el 2026-12-25 en `resultados/` del experimento 8; se borraron. Conviene
mirar `git status` antes de commitear resultados.

**Pruebas con zsh.** Para pasar una lista de argumentos guardada en una variable hay que
escribir `${=v}`: con `$v`, zsh la pasa como un solo argumento.

**Rendimiento.** El experimento 4 completo (40 parejas × 50 años, 128 × 64) tardó 76 minutos con
6 hilos, unos 7 s por pareja y año. La máquina tiene 8 núcleos.

**Lo aprendido en el experimento 4** (detalle en la ficha):
- Con herbívoros, las plantas evolucionan hacia ser mala comida: baja su umbral, la reserva que
  dan a la semilla y la distancia de la semilla.
- Hacia el día 40 queda una sola modalidad de herbívoros, con carnívoros y sin ellos.
- La velocidad de los herbívoros sube a ≈0,79 casillas por ciclo.
- Con carnívoros, los herbívoros oscilan algo más (0,047 frente a 0,030). Es la hipótesis de la
  «paradoja del enriquecimiento», sin comprobar.
- La fidelidad, en el modelo de juguete, baja a ≈0,1 en herbívoros. Hipótesis: la cría que sigue
  a su madre recorre una franja ya comida. No se ha repetido con el motor.

**Material antiguo dañado.** En la carpeta de iCloud, las notas «ECOSISTEMAS 44 Más sobre
reproducción sexual», «48 Virus», «49 Color» y «52 Atracción sexual» de `Más cosas/DIR393/` no se
pueden leer y no tienen otra copia.

**Bandas de modelo**, comprobadas por Juan Luis el 2026-12-08: ALTO = Opus 5.5 · Alto;
MEDIO = Sonnet 5.5 · Medio; BAJO = Haiku 5.5 · Medio; reserva dentro de ALTO = Fable 5.2 · Alto.
