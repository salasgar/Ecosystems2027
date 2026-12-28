# Jornada autónoma del 2026-12-26

Juan Luis pidió esa mañana que la sesión trabajara sola todo el día: que el Mac no se durmiera, que se
lanzaran subagentes con el modelo adecuado para cada tarea, que se montaran experimentos nuevos tomando
las decisiones de diseño por cuenta propia y que los agentes fueran anotando ideas y conclusiones.

Esta carpeta es lo que hay que revisar. No está en git (como las demás notas sueltas de `notas/`).

## Por dónde empezar

0. **`RESUMEN-PARA-JUAN-LUIS.md`** (desde el 27-12): cómo quedó cada experimento fusionado tras la revisión,
   qué falta por correr y las decisiones que te tocan. Es lo primero que conviene leer.
1. Este archivo: qué se lanzó, cómo quedó cada cosa y qué decisiones conviene revisar (se va rellenando
   a lo largo del día; el apartado «Cómo quedó» es lo último que se escribe).
2. Las notas de cada experimento, una por agente: `NN-tema.md`. Todas tienen los mismos apartados:
   estado, qué se ha hecho, conclusiones, decisiones que se pueden cambiar, ideas y pendiente.
3. Las fichas (`experimentos/NN-…/EXPERIMENTO.md`), en `main` las de los experimentos que se hayan
   fusionado y en su rama (`.claude/worktrees/experimento-NN/`) las demás.

## Qué se lanzó y por qué

Criterio de elección: características de `FILOSOFIA.md` sin ningún experimento, o ideas en las que
Juan Luis ha insistido estos días, que no estuvieran ya en manos de otra sesión ni en el reparto EXP
(experimentos 9 a 15, que siguen siendo del lanzador y no se han tocado).

| Nº | Experimento | Característica | Por qué este | Modelo | Notas |
|---|---|---|---|---|---|
| 18 | Callejones evolutivos en el cromosoma | 12 | Estaba preparado desde el 25-12 y sin ejecutar; solo faltaba traer `main`, correrlo y analizarlo | Opus | `18-callejones.md` |
| 20 | El Juego de la Vida con depredadores (autómatas deterministas) | 11 (y 5) | La 11 no tenía nada; idea de Juan Luis del 25-12; modelo propio, no choca con el motor | Opus | `20-automatas.md` |
| 21 | Escasez de fósiles de formas transicionales | 8 | Idea dictada por Juan Luis esa misma mañana, con el método ya apuntado en `IDEAS.md` | Opus | `21-fosiles.md` |
| 22 | Muchas crías baratas o pocas caras, según la latitud | 9 (y 1, 3) | «La más barata de probar» según `FILOSOFIA.md` (E y B): no pide tocar el motor | Sonnet | `22-crias.md` |
| 23 | Reproducción sexual con recombinación en el cromosoma | 7 | La 7 no tenía nada; es la variante f de las ideas de Juan Luis para el experimento 8 | Opus | `23-sexo.md` |
| 24 | Parásitos con un hospedador modelo | 1 y 6 (y la D) | Idea de Juan Luis del 25-12; apunta a lo que ha faltado en el 6, el 8 y el 16: que ser raro proteja | Opus | `24-parasitos.md` |
| 8 (réplica) | Réplica de la «puerta trasera» con criterios fijados de antemano | 12 | El cotejo con la bibliografía la señala como el mejor candidato a resultado nuevo, y pide repetirla con semillas nuevas y con el ataque apagado | Opus | `08-replica-puerta-trasera.md` |
| 25 | Colonias: ¿evoluciona el quedarse pegado a la madre? (primer paso hacia la pluricelularidad) | 4 | Es la única característica numerada, con la 9, sin nada hecho, y la 9 la tiene reservada el reparto EXP (experimento 10). Lanzado a las 12:40, con la cola ya llena: su tanda es la última y puede que corra de madrugada | Opus | `25-colonias.md` |
| 26 | ¿Evoluciona el trueque? Dos recursos necesarios que abundan en zonas distintas | 2 | De comercio no había nada. Segunda ola, lanzada el 26 a las 20:20 al saber que el 27 también había que trabajar | Opus | `26-trueque.md` |
| 27 | Competencia por la luz: la luz de una zona se reparte por turno; ¿acaparar o dejar pasar? | 3 y 2 | Idea de Juan Luis de 2015; el motor no tenía sombra ni reparto. Segunda ola | Opus | `27-luz.md` |
| 28 | Carroña: ¿abre un oficio nuevo? La energía de los muertos se queda en el tablero | 6 y 1 | Un recurso nuevo que nadie produce a propósito, para ver si da más de una estrategia a la vez, que es lo que falta en la 1. Segunda ola | Opus | `28-carrona.md` |
| 29 | Recursos que se agotan: ¿salen varios oficios a la vez en un tablero homogéneo? | 1 | Sale de la bibliografía leída a fondo: Østman y otros (2014) obtienen varios tipos con recursos que se agotan, escasez y coste de ser generalista. Lanzado el 26 a las 21:00; puede que su tanda no quepa antes del lunes | Opus | `29-recursos.md` |

Además, sin gastar máquina:

- **`bibliografia.md`**: cotejo de los hallazgos y de los temas de hoy con lo que ya se sabe (Opus, con búsquedas en la web). Las referencias están comprobadas como fichas; ningún artículo se ha leído entero.
- **Un revisor independiente por experimento, antes de simular** (Opus, solo lectura). Los cinco diseños revisados (18, 20, 21, 22 y 23) tenían fallos en las medidas o en los criterios que habrían dado conclusiones dudosas; cada agente los corrigió y volvió a comitear su ficha antes de que corriera su tanda. Cada ficha dice qué se cambió tras la revisión.

Números 20 a 24: los siguientes libres (del 9 al 15 son del reparto EXP; 16 a 19 ya existían; el 7 sigue sin usar).

### Segunda ola (26-12 a las 20:20): trabajo que gasta poca máquina

Además de los experimentos 26 a 28 de la tabla:

| Trabajo | Para qué | Dónde queda |
|---|---|---|
| Auditoría de los hallazgos ya publicados (tres agentes: 1-4 y 6; el 8; 16, 17, 19 y el artículo) | Los revisores encontraron fallos en los ocho diseños de la jornada; nadie había mirado con ese rasero los hallazgos anteriores, que son los del artículo | `auditoria-hallazgos-*.md` |
| Auditoría del motor | Un error en `js/motor/` contaminaría todos los resultados: sesgos por orden o por posición, energía que no se conserva, azar, mutación con topes | `auditoria-motor.md` |
| Bibliografía leída a fondo | El cotejo de la mañana solo comprobó fichas y resúmenes | `bibliografia-a-fondo.md` |
| Enlaces que abren un experimento ya configurado | Lo que falta para el artículo con enlaces (pedido el 24-12). Rama `enlaces-url`, **sin fusionar**: cambia la interfaz | `enlaces-url.md` |
| Ampliación del 18 | `suma` a 12 letras durante 100 años y tabla 2 con 20 semillas: las dos dudas que dejó la revisión de sus conclusiones | `18-callejones.md` |

## Cómo se organizó

- **`INSTRUCCIONES-AGENTES.md`**: las reglas comunes que leyó cada agente (worktree y rama propios, regla
  nueva apagada por defecto, diseño y predicciones comiteados antes de simular, controles, notas).
- **`cola.sh`**: una sola cola de simulaciones para todo lo de la jornada. El Mac tiene 8 núcleos y a
  las 10:00 había tres lotes de otras sesiones esperando «Mac libre» desde hacía más de cinco horas
  (tipos de ataque y biodiversidad del experimento 8, y las series de 120 años del 19). La cola cede
  siempre el paso a esos lotes y las pruebas cortas se lanzan de forma que no les reinicien la espera.
  El registro de lo que ha corrido y cuándo está en `/tmp/eco-cola/registro.txt` (se copia aquí al final).
- El Mac despierto: `caffeinate` durante 18 horas desde las 9:57 (y cada tanda mantiene el suyo).
- Fusión en `main` y subida: solo experimentos terminados, con tests en verde y los anteriores iguales
  número a número (autorización del 25-12), de uno en uno.

## Cómo quedó

### Incidencia del 26-12 a las 20:35: se cerró VS Code

Murió todo lo que colgaba del editor: la cola entera (14 turnos, dos de ellos de la sesión de
biodiversidad), la tanda del 22 a los 65 minutos, los `caffeinate` y nueve agentes a medias. A las 20:55
estaba repuesto: `cola.sh` suelta ahora cada tanda del proceso que la llama (sobrevive al editor y a la
sesión), el Mac queda despierto hasta el lunes 28 a las 14:00, las 14 tandas se volvieron a encolar
(las dos de biodiversidad, al final) y los agentes se reanudaron desde su transcripción. Se perdieron
las seis corridas del 22 que estaban a medias. **Los agentes sí dependen de que VS Code siga abierto**:
si se cierra otra vez, las simulaciones siguen pero nadie las analiza hasta que se reabra la sesión.

### Estado provisional a las 16:15 (se sustituye por el definitivo)

**Ninguna tanda de la jornada ha empezado todavía, así que no hay ningún resultado.** La cola lleva
desde las 10:43 cediendo el paso a los lotes de otras sesiones: el de tipos de ataque del experimento 8
acabó a las 13:38 y el de biodiversidad corre desde las 13:57 (a las 16:01 iba por la sexta de nueve
series; las dos últimas son las largas). Lo que sí está hecho:

- Ocho diseños comiteados en su rama, cada uno con ficha, criterios y predicciones escritos antes de
  simular: 18, 20, 21, 22, 23, 24, 25 y la réplica de la «puerta trasera» del 8. Ninguno fusionado.
- Cada diseño pasó por un revisor independiente (solo lectura) antes de correr. **En los ocho encontró fallos
  que convenía corregir antes de correr** y los ocho se corrigieron y se volvieron a comitear; cada ficha
  dice qué cambió. Lo que más se repitió: veredictos que podían salir por falta de datos, controles que
  no aislaban el efecto y medidas que no medían lo que decían.
- La bibliografía (`bibliografia.md`).

Orden de la cola y tope de cada tanda: exp18-principal (130 min), exp22-principal (170),
exp20-principal (100), exp23-principal (150), exp21-principal (150), exp8pt-principal (120),
exp24-principal (170), exp8pt-principal-2 (120), exp25-principal (120). Son 20,5 horas si todas
agotaran el tope; los agentes calculan bastante menos. **Es probable que el 27 por la mañana siga
corriendo alguna.** Para verlo: `bash notas/jornada-2026-12-26/cola.sh --estado`. Todas tienen tope y
se paran solas; para cortar una, `kill` al pid que aparece en su turno (el número del medio del nombre
del turno) y las demás siguen.

Avisos sueltos:

- El 24 y el 25 tocan los mismos cuatro archivos del motor (`ciclo.js`, `mundo.js`, `parametros.js`,
  `serializar.js`): el segundo que se fusione tiene que resolver el conflicto.
- La tanda del 23 corre desde una copia congelada en `/tmp/exp23-main` (un worktree): no borrarla
  hasta que acabe.
- En `.git/refs` hay copias « 2» de iCloud (ramas 19, 20, 22 y 23 y `origin/main`). `git` las ignora
  con un aviso; a un agente `git fetch` le dio error por ellas. No se han tocado.
- Hallazgo previo de la réplica, sobre datos ya vistos: en los 18 mundos del artículo «Callejones con
  puerta trasera» hay un cuarto mundo topado (02:57, semilla 8) que escapó sin dejar de ser planta.
  Aquellas corridas no guardaron cuánto comían, así que no se sabe si fue «sin cazar». El artículo no
  se ha tocado.
