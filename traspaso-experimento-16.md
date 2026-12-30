# Traspaso — Ecosystems2027, experimento 16 (especialistas y generalistas)

Actualizado: 2026-12-29 · Sesiones previas: 5

**Cerrado el 2026-12-29 con resultado negativo, por decisión de Juan Luis, y fusionado en `main`.** No queda trabajo pendiente del 16.
Este archivo se conserva por las decisiones y lo descartado.

## Objetivo

Un ecosistema en el que, con las mismas reglas para todos los organismos, la selección natural dé cazadores
especialistas, generalistas e intermedios que convivan. La idea es de Juan Luis (2026-12-25).

## Cómo acabó

- La fase 1 no da convivencia según el criterio fijado, y una cuenta posterior dice que casi no podía darla
  (ficha, «¿Se podía cumplir el criterio?»). Hallazgos 16.1 a 16.6 en `experimentos/HALLAZGOS.md`.
- Las fases 2 a 4 no se corren.
- La idea para un experimento nuevo, «Premiar ser distinto», está en `experimentos/IDEAS.md`, con las reglas sin decidir.
- Sin hacer: colores del mapa y gráficas para las armas y los talones.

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

Rutas relativas a la raíz del repositorio.

| Archivo | Qué es |
|---|---|
| `experimentos/16-especialistas-y-generalistas/EXPERIMENTO.md` | La ficha: reglas, parámetros, predicciones, corridas, órdenes, medidas, criterios, decisiones y lo que falta |
| `experimentos/16-especialistas-y-generalistas/parametros.json` | La base de las corridas: la del experimento 6 con tablero de 64 × 32, tres armas y repartos testigo |
| `js/motor/armas.js` | El mecanismo entero |
| `js/motor/ciclo.js`, `js/motor/mundo.js`, `js/motor/parametros.js`, `js/motor/serializar.js` | Enganches pequeños (buscar `armas` o `conArmas`) |
| `tests/armas-talones.test.js` | Los tests |
| `experimentos/16-especialistas-y-generalistas/resultados/piloto-*.txt` | Los ocho informes de la fase 0 |
| `experimentos/16-especialistas-y-generalistas/resultados/barrido-*` | Fase 1: informe, serie y mapas de cada combinación (30 archivos) |
| `experimentos/comprobaciones-16-19/RESULTADOS.md` | Apartado C5 (persecución) y los cambios del 16 aprobados |
| `notas/jornada-2026-12-26/auditoria-hallazgos-16-17-19.md` | La auditoría; para el criterio de convivencia, el apartado 16-a |
| `herramientas/armas-talones.mjs` | La herramienta de medida; su cabecera dice cómo se usa |
| `herramientas/armas-talones-criterio.mjs` | La cuenta de si el criterio se podía cumplir |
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

- Al fusionar, la herramienta y los tests pasaron a llamarse `herramientas/armas-talones.mjs` y `tests/armas-talones.test.js`:
  `main` ya tenía otros `armas.mjs` y `armas.test.js`, del experimento 8. Las comprobaciones del 27 y 28-12 los citan con el nombre
  antiguo, porque se hicieron desde una copia de la rama.
