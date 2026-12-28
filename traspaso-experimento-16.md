# Traspaso — Ecosystems2027, experimento 16 (especialistas y generalistas)

Actualizado: 2026-12-29 · Sesiones previas: 4

## Objetivo

Diseñar y hacer el experimento 16 de Ecosystems2027: un ecosistema en el que, con las mismas reglas
para todos los organismos, la selección natural dé cazadores especialistas, generalistas e
intermedios que convivan. La idea es de Juan Luis (2026-12-25): varias armas y varias defensas, con
un «talón de Aquiles» obligado. Sirve a la característica 1 (biodiversidad) de `FILOSOFIA.md`.

## Estado actual

Todo está en la rama `experimento-16`, en el worktree
`/Users/salasgar/Documents/git/Ecosystems2027/.claude/worktrees/experimento-16`. Último commit, `72710670`
(29-12-2026); después solo se ha tocado este archivo. Nada se ha fusionado en `main` ni se ha hecho push: el
experimento no está terminado. No queda ninguna simulación del 16 corriendo.

- **Motor, tests y herramienta de medida: hechos.** El gen de parentesco es una opción, apagada por defecto.
- **Fase 0 (piloto): hecha** el 25-12-2026. Informes en `resultados/piloto-*.txt`.
- **Fase 1 (barrido de `γ` × número de armas): hecha** el 25 y 26-12-2026 y comiteada. Resultado negativo con el
  criterio fijado: en ninguna de las diez combinaciones favorece la selección a la vez a especialistas y generalistas.
- **Textos de la fase 1 corregidos** el 28-12-2026 con una auditoría y 12 semillas nuevas para 3 armas y `γ` = 1 y
  1,5; cambios aprobados por Juan Luis. Persecución: confirmada en esas dos combinaciones, sin comprobar en las otras
  ocho. Niveles tróficos: sin señal.
- **Fases 2 (corte entre plantas y animales, `γF`), 3 (defensa de pago) y 4, e interfaz: sin empezar.** La ficha dice
  que, si la fase 1 no da convivencia, se anota y se replantean.

## Siguiente paso

1. **Explicarle a Juan Luis lo del 16. Lo ha pedido él (29-12-2026): es lo primero, antes de proponer simulaciones o
   tocar nada.** En el chat, en llano y sin dar por sabido el vocabulario (`γ`, testigo, talón, `W`): se le dijo solo
   que el resultado era negativo, que había tres caminos y que convenía revisar si el criterio se podía cumplir. Contarle:
   - Qué se probó: varias armas, un talón de Aquiles que se reparte pero no se quita, y `γ`, lo que se pierde por
     repartir el armamento entre varias armas. Y para qué sirve el reparto testigo, que muta igual y no hace nada.
   - Qué salió, con uno o dos ejemplos de la tabla de la fase 1. Con 3 armas y `γ` = 1 hay un 18 % de especialistas
     (12 en el testigo) y un 20 % de generalistas (31 en el testigo).
   - **Por qué «negativo» no quiere decir que no convivan.** El criterio pide dos cosas: que cada grupo sea al menos el
     10 % de los cazadores, y que los dos superen a su testigo, en 5 de 6 semillas. La primera se cumple en las 6 semillas
     con 3 armas y `γ` = 1 o 1,5; en las 12 nuevas, en 12 y en 11. Falla la segunda, que pregunta otra cosa: si la
     selección favorece a los dos extremos a la vez.
   - **Si el criterio se podía cumplir**, que está sin comprobar. Dos pistas: no es imposible por aritmética, porque los
     dos extremos pueden subir a costa de los intermedios; y con 5 armas el 10 % de especialistas es casi inalcanzable
     sin una selección muy fuerte, porque en un reparto uniforme son el 0,8 %. Mirarlo antes de explicárselo, con una
     cuenta y sin simular, y separar lo medido de lo supuesto.
2. **Que él decida**, con una recomendación razonada: (a) cerrar el experimento con el resultado negativo; (b) correr
   la fase 2 o la 3 de todos modos; (c) añadir una regla que premie ser distinto del vecino o del conjunto. No cambiar
   el criterio por cuenta propia: se fijó antes de simular.
3. Según lo que decida, seguir. Si se cierra, fusionar en `main` (ver «Contexto»: hay conflictos) y numerar los hallazgos.

Banda de modelo para retomar: ALTO (Opus 5.6, esfuerzo Alto) — interpretar un resultado negativo, juzgar el criterio
y replantear el diseño.

## Decisiones tomadas

| Decisión | Por qué |
|---|---|
| Restricción (repartos que suman 100) en vez de función de costes. Aprobada por Juan Luis | Ya está montada en el experimento 6, con `γ = 1` se compara con él, y el total no puede dispararse (hallazgo 6.10) |
| Vulnerabilidades que suman 100: se reparten entre las armas pero no se eliminan. Aprobada | Es la idea de Juan Luis para las defensas. Prohíbe por construcción la «paz armada» del experimento 6 (hallazgos 6.2 y 6.8) |
| Combate por probabilidad: `Σ eᵢ · v′ᵢ / 100`. Aprobada | El combate `A > D′` del experimento 6 no da pendiente: un poco más de ataque no vale nada |
| Eficacia `eᵢ = (W/100)^γF · (wᵢ/W)^γ`: el exponente `γ` actúa sobre el reparto entre armas. Aprobada | Con `(wᵢ/100)^γ` y `γ > 1`, los primeros puntos de armamento de una planta no valen nada y le quitan luz: nunca saldrían cazadores por mutación |
| `γF` aparte, con valor 1 en las fases 0 y 1. Aprobada | Aísla la pregunta de especialistas y generalistas de la de plantas y animales, que va en la fase 2 |
| La defensa de pago (idea de Juan Luis) es la fase 3, con `V = 1/(1 + m/k)`. Aprobada | Añade la carrera de «más arma, más escudo». Forma suave porque un umbral no deja pendiente |
| Número 16 | Del 9 al 15 están reservados para el reparto EXP (`/Users/salasgar/Documents/git/Ecosystems2027/reparto-experimentos/proyecto.md`, solo en el árbol principal); el 7 quedó sin dueño claro y el 8 es el cromosoma circular |
| Todo en worktree y rama propios, no en `main` | Una carpeta numerada sin `parametros.json` completo hace fallar `tests/experimentos.test.js` en `main`, donde trabajan otras sesiones y el lanzador |
| Los enganches en los archivos compartidos, en puntos distintos de los de `experimento-8` y `barreras` | La fusión de prueba daba conflictos por insertar en el mismo sitio; ahora da cero |
| Tests escritos por un subagente a partir de la ficha | Comprobación independiente del motor, como en el experimento 6 |
| Opción `siembraArmas = plantas`; `costeDefensaMitad = 0,2` y `sigmaGastoDefensa = 0,02` por defecto; hasta 8 armas. Aceptadas por Juan Luis | Contestó el 2026-12-25 en `notas/decisiones-pendientes-2026-12-25.txt` |
| Gen de parentesco como opción apagada por defecto; las corridas previstas van sin él. Lo primero lo decidió Juan Luis | Lo mismo, punto 16.4. Para no mezclar dos mecanismos |
| Un experimento **terminado** se fusiona en `main` y se sube a GitHub sin preguntar, con los tests en verde y los anteriores iguales. Decidido por Juan Luis | Punto E.1 de ese archivo. Procedimiento en `/Users/salasgar/Documents/git/Ecosystems2027/reparto-experimentos/proyecto.md`, «Fusión en `main` y subida» |
| En la herramienta, **sin revisar por Juan Luis**: medidas de los «armados» (`W ≥ 10`) y mosaico del reparto testigo | Casi nadie llega a `W ≥ 50`, y los vecinos se parecen también solo por ser parientes |
| Fase 1 con `ganancia=10 aprovechamientoPresa=0.5 frecuenciaAtaque=0.2`. Decidido por Juan Luis el 2026-12-25 | La combinación más cercana a la base que pasa el criterio y tiene cazadores |

## Descartado — no volver a proponer

| Se descartó | Motivo |
|---|---|
| Las fórmulas de coste o restricción tal cual (`A + (F·A)²`, `F = 1/(1+A)²`) | Les falta un freno: en la primera nada limita `F` sola, y en la segunda nada limita `A`. Su idea se recoge en los exponentes |
| La defensa de pago como remedio si nadie vive de cazar | En este diseño la defensa no puede ser completa: comprar defensa solo quita oportunidades a los cazadores |
| Cambiar por cuenta propia el criterio de convivencia (cazadores con `W ≥ 50`) | Los criterios se fijaron antes de simular. Si no hay cazadores, lo decide Juan Luis, después de ver la fase 0 |
| Reordenar las claves de los `parametros.json` al añadir parámetros | Cambia líneas de más y da conflictos con las otras ramas; lo nuevo va al final |
| Concluir algo de las pruebas de humo | Son 2 o 3 años y pocas semillas |
| Demostrar la persecución contando cambios anuales de arma | Son los de un sorteo. Se midió con el giro entre arma y talón (ventana de 60 días) en las comprobaciones |
| Decir que hay niveles tróficos porque más del 5 % de las presas eran cazadores | A los cazadores se los comen en proporción a los que hay (razones de 0,81 a 1,16) |

## Archivos

Rutas relativas al worktree `/Users/salasgar/Documents/git/Ecosystems2027/.claude/worktrees/experimento-16/`.

| Archivo | Qué es |
|---|---|
| `experimentos/16-especialistas-y-generalistas/EXPERIMENTO.md` | La ficha: reglas, parámetros, predicciones, corridas, órdenes, medidas, criterios, decisiones y lo que falta |
| `experimentos/16-especialistas-y-generalistas/parametros.json` | La base de las corridas: la del experimento 6 con tablero de 64 × 32, tres armas y repartos testigo |
| `js/motor/armas.js` | El mecanismo entero |
| `js/motor/ciclo.js`, `js/motor/mundo.js`, `js/motor/parametros.js`, `js/motor/serializar.js` | Enganches pequeños (buscar `armas` o `conArmas`) |
| `tests/armas.test.js` | Los 43 tests |
| `experimentos/16-especialistas-y-generalistas/resultados/piloto-*.txt` | Los ocho informes de la fase 0 |
| `experimentos/16-especialistas-y-generalistas/resultados/barrido-*` | Fase 1: informe, serie y mapas de cada combinación (30 archivos) |
| `/Users/salasgar/Documents/git/Ecosystems2027/experimentos/comprobaciones-16-19/RESULTADOS.md` | En `main`: apartado C5 (persecución) y los cambios del 16 aprobados |
| `/Users/salasgar/Documents/git/Ecosystems2027/notas/jornada-2026-12-26/auditoria-hallazgos-16-17-19.md` | La auditoría; para el criterio de convivencia, el apartado 16-a |
| `herramientas/armas.mjs` | La herramienta de medida; su cabecera dice cómo se usa |
| `experimentos/IDEAS.md`, `experimentos/README.md`, `ESPECIFICACION.md` | La idea, la fila de la tabla y el apartado del mecanismo |

## Preferencias para este proyecto

- Los commits de trabajo a medias, solo cuando Juan Luis lo diga. Hasta ahora ha dicho que sí cada vez
  que se le ha preguntado, siempre en la rama `experimento-16`.
- No repartir de antemano los organismos en «plantas» y «cazadores» si todos siguen las mismas reglas
  (dicho por él el 2026-12-25 sobre el experimento 13). Este experimento usa todavía el corte `W ≥ 50`, que
  él aprobó antes ese día: no cambiarlo sin preguntarle.
- Lo que se decide sin consultarle se marca en la tabla «Decisiones» de la ficha como «sin revisar
  por Juan Luis».
- En la ficha y en los informes se separa siempre lo medido de lo que es predicción o prueba de humo.
- Ninguna simulación corriendo desatendida: con condición de parada, y comprobar con `pgrep` antes
  de decir que no queda nada.

## Contexto que no está en los archivos

- **Otras sesiones trabajan a la vez en el repositorio**, en el árbol principal y en otros worktrees, y el lanzador
  abre sesiones del reparto EXP. No usar `git stash` a secas.
- **La rama se ha quedado atrás y choca con `main` en nueve archivos** (fusión de prueba del 29-12-2026):
  `ESPECIFICACION.md`, `IDEAS.md`, `README.md`, `ciclo.js`, `mundo.js`, `parametros.js`, `serializar.js`,
  `herramientas/armas.mjs` y `tests/armas.test.js`. Los dos últimos son archivos distintos con el mismo nombre: los de
  `main` son del experimento 8 (tipos de ataque). Habrá que renombrar los del 16.
- La fila del 16 en el `experimentos/README.md` de la rama dice todavía «motor montado y piloto hecho».
- **Node no está en el PATH**: `export PATH=/opt/homebrew/bin:$PATH`. Los tests, con `npm test`.
- **Aviso sobre la vara de medir** (está en la ficha): el reparto testigo de las armas acaba con la
  misma distribución que el de verdad si no hay selección, pero se mueve más despacio; la
  comparación vale en el equilibrio, no en linajes jóvenes.
- **Falta también la interfaz**: los parámetros ya salen en el panel de la app, pero no hay modos del
  mapa para armas y talones, ni opción en el selector «Experimento», ni `descripcion.html`. Juan Luis
  tiene pedido que, si se montan reglas que la web publicada no permite probar, se le ofrezca
  incluirlas allí.
