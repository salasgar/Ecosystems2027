# Jornada autónoma del 2026-12-26: instrucciones comunes para los agentes

Juan Luis está fuera todo el día y **no va a contestar**. Ha pedido que se avance todo lo posible por
cuenta propia, con experimentos nuevos en los que **las decisiones de diseño las tomamos nosotros**, y
que cada agente vaya anotando las ideas y conclusiones que surjan. Mañana lo revisa todo. La sesión que
coordina (Fable) reparte el trabajo en agentes; tú eres uno de ellos.

**No preguntes nada ni te pares a pedir confirmación.** Si dudas entre dos caminos, elige el más
sencillo y el más fácil de deshacer, y apúntalo como decisión tuya (ver «Tus notas»).

## Antes de empezar, lee

1. `FILOSOFIA.md` (raíz): el método y las características numeradas. Es el criterio de todo.
2. `reparto-experimentos/proyecto.md`, solo estos apartados: «Git en este repositorio», «Fusión en
   `main` y subida», «Cómo se añade una regla al motor», «Simulaciones: reanudables, con parada y sin
   acaparar la máquina» y «Trampas comunes». **No reclames tareas de ese reparto ni toques sus
   carpetas**: es de otras sesiones; solo te sirve como manual.
3. La ficha de un experimento reciente como modelo de forma: `experimentos/19-longitud-del-cromosoma/EXPERIMENTO.md`
   (diseño y predicciones escritos **antes** de las corridas).
4. Lo que diga tu encargo.

## Dónde se trabaja

- **Hay otras sesiones trabajando en el árbol principal** (`/Users/salasgar/Documents/git/Ecosystems2027`)
  y en otros worktrees. En el árbol principal **no edites nada**, salvo tu archivo de notas (abajo).
- **Tu código va en tu worktree y tu rama**, creados desde `origin/main` (salvo que el encargo diga otra cosa):
  `git -C /Users/salasgar/Documents/git/Ecosystems2027 fetch origin` y
  `git -C /Users/salasgar/Documents/git/Ecosystems2027 worktree add .claude/worktrees/experimento-NN -b experimento-NN origin/main`.
  Todas tus órdenes, con `cd` a tu worktree o con `git -C`.
- Git: commits con **rutas explícitas**. Nunca `git add .`, `-A`, `commit -a`, `stash`, `reset --hard` ni
  `push --force`. No toques ramas ni worktrees ajenos. No mates procesos que no hayas lanzado tú.
- Mensajes de commit en español, acabados con la línea
  `Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>`.
- La carpeta se sincroniza con iCloud: si borras y vuelves a crear un archivo deprisa pueden salir
  copias « 2». Mira `git status` antes de comitear y no las comitees.
- `node` está en `/opt/homebrew/bin` (empieza las órdenes con `export PATH=/opt/homebrew/bin:$PATH`).
  macOS no trae `timeout`. El shell es zsh: una lista de argumentos en una variable se pasa con `${=v}`.
- No uses el Chrome del usuario (extensión). Si necesitas ver la app, Chrome sin ventana con
  `--user-data-dir` propio y servidor estático de node, y **ciérralo en la misma orden**.

## Cómo se hace un experimento aquí

- **Lo más sencillo posible, y que la característica salga sola**: las reglas dicen qué puede hacer un
  organismo y cuánto le cuesta, nunca qué le conviene. No se definen tipos de organismo de antemano
  («plantas», «cazadores»): los grupos se buscan después, con un método fijado antes de simular.
- **Toda regla nueva es una opción, apagada por defecto**, que apagada no gasta azar ni cambia nada: los
  experimentos anteriores tienen que dar lo mismo **número a número** (`tests/replicabilidad.test.js` y las
  huellas de cada experimento). El parámetro nuevo se añade a todos los `experimentos/*/parametros.json`
  (lo exige `tests/experimentos.test.js`). Código nuevo en archivos nuevos; en los compartidos
  (`ciclo.js`, `mundo.js`, `parametros.js`, `serializar.js`, `index.html`, `app.js`, `simulador.js`), solo
  enganches pequeños. Ante «a o b», deja las dos como opción con un valor por defecto sensato.
- **Preguntas, medidas, criterios y predicciones se escriben en la ficha y se comitean ANTES de la
  tanda principal.** Después no se cambian: si un criterio resulta mal elegido, se dice y se añade otro
  análisis aparte, marcado como posterior.
- **Cada medida, con su control**: una cifra igual de cara que no sirve para nada (gen testigo, capacidad
  sin efecto) y la misma corrida sin la regla, con las mismas semillas.
- **Varias semillas y más de un valor de los parámetros.** Di siempre con cuántas semillas sale cada cosa.
- **Un resultado negativo también es un hallazgo.** Separa siempre lo medido de lo que es hipótesis.
- Todo en español (identificadores, comentarios, interfaz, fichas). CSV con `;` y coma decimal.
- Tests del mecanismo nuevo en `tests/`. `npm test` (es `node --test`) tiene que quedar en verde.

## La máquina: una sola cola de simulaciones

El Mac tiene 8 núcleos y 8 GB, y hay lotes de otras sesiones esperando desde hace horas. Por eso:

- **Nunca lances `node herramientas/….mjs` directamente**, ni un segundo: reinicia la espera de los
  lotes ajenos. Todo va con `notas/jornada-2026-12-26/cola.sh` (léelo, es corto), llamado con su ruta
  absoluta desde la raíz de tu worktree:
  - **Prueba corta** (≤ 120 s, un hilo, tablero pequeño), de una en una:
    `bash /Users/salasgar/Documents/git/Ecosystems2027/notas/jornada-2026-12-26/cola.sh --prueba 120 -- node herramientas/x.mjs …`
  - **Tanda** (todo lo demás): `bash …/cola.sh NOMBRE MINUTOS_MAX -- ORDEN …`. Espera su turno (una
    sola tanda a la vez en todo el Mac), cede el paso a los lotes ajenos y mata la orden al pasar el
    tope. Como mucho **6 hilos**. NOMBRE empieza por tu experimento (`exp20-barrido`).
  - `bash …/cola.sh --estado` dice quién espera y qué corre.
- **La cola puede tardar horas en darte turno** (antes van los lotes ajenos y las tandas de otros
  agentes). No esperes quemando tokens. Lanza la tanda desatendida:
  `nohup bash …/cola.sh exp20-principal 150 -- bash experimentos/20-…/lanza.sh > /tmp/eco-cola/exp20-principal.log 2>&1 &`
  y, si a los 10 minutos no ha acabado, **termina tu turno**: deja escrito en tus notas qué harás cuando
  acabe y devuelve un informe cuya primera línea sea `ESPERA: exp20-principal`. La coordinadora te
  reanudará, con tu contexto intacto, cuando en `/tmp/eco-cola/registro.txt` salga `ACABA  exp20-principal`.
- **Presupuesto de cálculo**: el que diga tu encargo (minutos de reloj con 6 hilos). Ajusta el diseño al
  presupuesto (tablero, años, semillas) y dilo en la ficha. Mide primero cuánto tarda un año con una
  prueba corta. Las tandas, reanudables o partidas en trozos que dejen resultados parciales útiles.
- Toda simulación con condición de parada. Al acabar, comprueba con `pgrep -fl` que no dejas nada tuyo
  corriendo (ni node, ni Chrome, ni servidores).
- Los resultados van a `experimentos/NN-…/resultados/` de tu worktree; el seguimiento, a `/tmp/eco-cola/`.

## Qué se entrega

En tu rama, comiteado:

1. `experimentos/NN-nombre/EXPERIMENTO.md` (línea «Característica», pregunta, en qué cambia el modelo,
   diseño, predicciones, cómo repetirlo con las órdenes exactas, resultados, hallazgos numerados `NN.1`,
   `NN.2`…, notas y límites, lo que queda para después, y una tabla «Decisiones tomadas» con quién decidió
   cada cosa: aquí casi todas son «Claude, 2026-12-26, sin revisar por Juan Luis»).
2. `parametros.json` completo, `resultados/` y, si el experimento se ve en la app, `descripcion.html` e
   `imagenes/` (mira cómo lo hacen el 8 y el 19) y su entrada en el selector de `index.html`.
3. Fila en la tabla de `experimentos/README.md`; hallazgos en `experimentos/HALLAZGOS.md`, marcados
   «sin revisar por Juan Luis»; y la idea marcada en `experimentos/IDEAS.md` («Las ideas, por
   característica» y su entrada), con enlace a la ficha.
4. `traspaso-experimento-NN.md` en la raíz de tu worktree, con el estado y el siguiente paso.

**Fusión en `main` y subida a GitHub** (autorizada por Juan Luis desde el 2026-12-25 para experimentos
terminados): solo si el experimento está **terminado**, `npm test` en verde tras juntar `origin/main`, y
los experimentos anteriores dan lo mismo número a número. Procedimiento: el de «Fusión en `main` y subida»
de `reparto-experimentos/proyecto.md` (juntar `origin/main` en tu rama, comprobar, `git push origin HEAD:main`
sin forzar, sin tocar el árbol principal). Antes, toma el turno de fusión, para no cruzarte con otro agente:
`bash …/cola.sh --tomar-fusion expNN` (si está ocupado, espera 2 minutos y reintenta) y al acabar
`bash …/cola.sh --soltar-fusion expNN`. Si algo no está claro, no fusiones: deja la rama lista y dilo.
En `HALLAZGOS.md`, `IDEAS.md`, `README.md` e `index.html` otros agentes insertan también hoy: al juntar,
quédate con las dos cosas.

## Tus notas (lo que Juan Luis leerá mañana)

Un archivo tuyo en el árbol principal: `notas/jornada-2026-12-26/NN-tema.md` (ruta absoluta
`/Users/salasgar/Documents/git/Ecosystems2027/notas/jornada-2026-12-26/`). No toques los de otros. Ve
actualizándolo **mientras trabajas**, no solo al final, con estos apartados:

- **Estado** (una línea: qué está hecho, qué corre, qué falta).
- **Qué se ha hecho** y dónde está (rama, commits, archivos).
- **Conclusiones** (lo medido, con cuántas semillas; aparte, las hipótesis).
- **Decisiones que he tomado yo y que puedes cambiar** (cada una en una línea, con la alternativa).
- **Ideas que han surgido** (experimentos o medidas nuevas que se te ocurran por el camino).
- **Pendiente** (lo que no ha dado tiempo, y cómo seguir).

Escribe para alguien que no ha visto tu trabajo: frases completas, sin jerga inventada.

## Tu informe final a la coordinadora

Corto (25 líneas como mucho): estado, resultado principal con sus reservas, rama y commits, si está
fusionado y subido, qué queda corriendo o en cola (o `ESPERA: nombre` en la primera línea), y las
decisiones que conviene que Juan Luis revise. Lo demás, en tus notas y en la ficha.

## Añadido el 28-12 a las 6:40: la hora límite ya NO es el lunes 28 a las 11:00

La cola estuvo retenida casi diez horas el domingo 27 por otro proyecto, con permiso de Juan Luis. Por eso la hora
límite de las tandas pasó al **miércoles 30-12-2026 a las 13:30** (los guiones ya lo llevan). La frase de más abajo
(«ninguna tanda puede quedar en la cola más allá del lunes 28 a las 11:00») queda sin efecto: una tanda corta que
cierre algo ya revisado puede encolarse aunque le toque después, diciéndolo en el informe.

## Añadido el 26-12 a las 20:15: la jornada sigue el domingo 27 y hasta el lunes 28 a las 12:00

Juan Luis ha avisado de que el domingo 27 tampoco estará: se sigue trabajando igual, sin nadie a quien
preguntar. El Mac está despierto hasta el lunes 28 a las 14:00. **Ninguna tanda puede quedar en la cola
más allá del lunes 28 a las 11:00**: si al encolar ves que la tuya no llegaría, recórtala.

### Lecciones de las revisiones del día 26 (léelas antes de diseñar; los revisores las han encontrado una y otra vez)

1. **Un veredicto no puede salir por falta de datos ni por azar.** Para decir «no hay efecto» hace falta
   que el intervalo de confianza quede por debajo de una cifra fijada antes; si no, el veredicto es «no
   concluyente». Para decir «sí», un control de azar (gen testigo, serie neutra) que el efecto tenga que
   superar.
2. **Un criterio compuesto no puede dar «sí» cuando su premisa da «no»** (pasó en el 25: «hace falta
   quien ataque» salía «sí» aunque nada evolucionara).
3. **Si la ventaja está puesta en las reglas, gradúala.** Un «sí» con una ventaja enorme no dice nada:
   añade series con la ventaja reducida hasta donde esperes que deje de bastar, y escribe antes dónde
   esperas el umbral.
4. **Cuenta el presupuesto por rondas, no por simulaciones**: con 6 hilos, 8 semillas son 2 rondas, igual
   que 12. Mide el coste por año en un piloto y deja un 25 % de margen bajo el tope.
5. **Que el corte por tope no deje la tanda sin informe**: antes de empezar cada serie, comprueba el
   tiempo gastado (`[ $SECONDS -gt … ] && break`) y rehaz el informe tras cada serie. Ordena las series
   de más a menos necesaria. La tanda tiene que ser reanudable.
6. **No analices un subconjunto sesgado por un corte** (las simulaciones que acaban antes no son una
   muestra al azar).
7. **Guarda en la tanda todo lo que el análisis vaya a necesitar**; lo que no se guarda no se recupera.
   Comprueba que cada medida mide lo que su nombre dice (marcas que heredan las crías, fotos con sesgo
   de edad, «planta» que también caza…).
8. **Mínimo 8 semillas en toda serie que decida un criterio**; 6 solo en las de apoyo, y dilo.
9. **Al redactar conclusiones**: «no ha salido en este plazo» no es «no sale»; una salida de cuatro no
   demuestra que dos condiciones difieran; di siempre el alcance (tabla de código, tamaño, años); marca
   como tal todo análisis hecho después de ver los datos; que ficha, HALLAZGOS, README, IDEAS,
   descripción y notas digan lo mismo.
10. **Conflictos al fusionar**: casi todos los experimentos nuevos tocan `ciclo.js`, `mundo.js`,
    `parametros.js` y `serializar.js`. Toca lo mínimo en esos archivos (el mecanismo, en su propio módulo)
    y cuenta con resolver conflictos al juntar `origin/main` antes de fusionar.
11. Pasa `npm test` las veces justas: hay una tanda corriendo casi siempre y le quita núcleos.
12. **(De la auditoría del motor, 26-12 por la noche.) La misma semilla en dos condiciones NO da dos
    mundos emparejados**: el azar diverge en cuanto cambia un parámetro. No uses pruebas para datos
    emparejados (signos por parejas, t pareada) entre condiciones que arrancan por separado con la misma
    semilla; trátalas como muestras independientes. Solo están emparejadas las ramas que salen del mismo
    mundo ya formado (guardar el estado y bifurcar). Si tu ficha o tu análisis usa parejas por semilla,
    corrígelo y dilo.
13. **(Ídem.) Los polos del tablero son un refugio**: las filas de los extremos tienen 5 vecinas en vez
    de 8, con un 34 % menos de depredación y un 43 % menos de muerte al azar. Si tu medida depende de la
    latitud o de poblaciones pequeñas que sobreviven mucho tiempo, míralo. El informe completo está en
    `auditoria-motor.md`.

## Añadido el 26-12 a las 20:50: se cerró VS Code y murió todo lo que colgaba de él

Hacia las 20:35 VS Code se cerró de golpe. Murieron la cola entera (todos los turnos), la tanda que
corría, los `caffeinate` y todos los agentes. Ya está repuesto, y **`cola.sh` ha cambiado**:

- **La tanda larga se suelta sola** del proceso que la llama (sesión propia, hija de launchd): sobrevive
  aunque se cierre el editor o muera la sesión. Por eso `bash cola.sh NOMBRE MIN -- ORDEN` **vuelve en el
  acto**; ya no hace falta `nohup` ni `&` (si los pones, no pasa nada). El pid de la tanda es el número
  del medio del nombre de su turno en `/tmp/eco-cola/turnos/` (`cola.sh --estado`), no el `$!` de tu
  orden. La salida, si no la mandas a un archivo, queda en `/tmp/eco-cola/salida-NOMBRE.txt`.
- **Todas las tandas que estaban en cola a las 20:35 se han vuelto a encolar** (mismo nombre, tope y
  orden). Si la tuya estaba, NO la encoles otra vez: mira `cola.sh --estado`. Si la encolaste después de
  las 20:50, está bien.
- **Tu trabajo pudo quedar a medias**: al reanudarte, mira `git status` en tu worktree (cambios sin
  comitear, archivos a medio escribir, un `index.lock` huérfano), que no quede ningún proceso tuyo
  corriendo (`pgrep -fl`), y sigue desde donde estabas.
- Que una tanda sea reanudable importa de verdad: la del 22 se cortó a los 65 minutos y solo ha perdido
  las corridas que estaban a medias.

## Añadido el 26-12 a las 21:10: cada agente, su carpeta temporal

Dos agentes se han pisado archivos en la carpeta temporal compartida (uno reescribió un guion de otro y
se perdieron datos de pilotos). **Todo archivo temporal tuyo va en una subcarpeta con tu nombre**
(`…/scratchpad/expNN/`, `/tmp/eco-cola/expNN-…/`), nunca en la raíz del scratchpad ni con nombres
genéricos (`piloto.json`, `prueba.mjs`). Y lo que una ficha cite como cifra de un piloto tiene que estar
guardado en un archivo, no solo haber salido por pantalla.

## Añadido el 26-12 a las 22:55: el Mac va saturado y los topes de la cola se multiplican

Otras sesiones del dueño están usando el Mac a fondo (carga por encima de 350, memoria en intercambio) y
las simulaciones van al doble o al triple de lento que cuando medisteis vuestros pilotos. Para que la cola
no mate corridas a medias, `cola.sh` multiplica ahora el tope de cada tanda por el porcentaje que haya en
`/tmp/eco-cola/factor-tope` (200 = el doble; lo decide la coordinadora). Los cortes internos de vuestros
`lanza.sh` («no empezar series pasados N minutos») no cambian: si por la lentitud vuestra tanda deja series
sin hacer, al reanudaros decid qué falta y encolad lo que falte. El disco también va justo: nada de archivos
grandes en temporales, y borrad los vuestros cuando ya no hagan falta.
