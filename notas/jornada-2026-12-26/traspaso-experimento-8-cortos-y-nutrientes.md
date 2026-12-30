# Traspaso — Ecosystems2027, experimento 8: cromosomas cortos y nutrientes

Actualizado: 2026-12-26, hacia medianoche (las dos tandas, sin empezar). Lleva solo estas dos tandas; lo demás del experimento 8 está en
`/Users/salasgar/Documents/git/Ecosystems2027/.claude/worktrees/experimento-8/traspaso-experimento-8.md`.

## Objetivo

Seguir probando la hipótesis de Juan Luis: que las capacidades compitan por el sitio del cromosoma da
biodiversidad. Dos preguntas nuevas de la tercera parte:

- **Cortos:** ¿por qué los cromosomas de 34 y 51 letras no pueblan las zonas con tóxico? (sitio, tiempo o fotosíntesis)
- **Nutrientes:** ¿dan formas de vida distintas los nutrientes repartidos de forma desigual, como las dieron los tóxicos?

## Estado actual

Diseño, criterios, predicciones, herramientas, tests y pilotos comiteados **antes** de simular. Las dos tandas
están en la cola común, al final. Ninguna ha empezado. Nada fusionado ni subido a GitHub.

| | Cortos | Nutrientes |
|---|---|---|
| Turno en la cola | `exp8cortos-principal` (tope 120 min) | `exp8nut-principal` (tope 150 min) |
| Rama | `experimento-8-cortos` (8ea3b8e) | `experimento-8-nutrientes` (4aa115d) |
| Worktree | `/Users/salasgar/Documents/git/Ecosystems2027/.claude/worktrees/experimento-8-cortos` | `/Users/salasgar/Documents/git/Ecosystems2027/.claude/worktrees/experimento-8-nutrientes` |
| Carpeta, dentro de `experimentos/08-cromosoma-circular/` | `cortos/` | `nutrientes/` |
| Apartado de `EXPERIMENTO.md` | «Los cromosomas cortos» | «Los nutrientes repartidos de forma desigual» |
| Simulaciones | 48 (6 series de 8) | 48 (32 deciden y 16 son de apoyo) |

## Quién lo sigue

Desde el 2026-12-27, **el lanzador**, con la tarea 31 del reparto `reparto-experimentos/` (`tareas/tarea-31-exp8-cortos-y-nutrientes.md`,
prioridad media). La dispara el turno `exp8-aviso` de la cola (`aviso-exp8.sh`), que va detrás de las dos tandas y deja la señal cuando salen.
Quien siga a mano, que mire antes en `reparto-experimentos/hechos/reclamos/` si la 31 está cogida y, si no, que la reclame.
Si el Mac se reinicia, se pierden la cola y el vigilante: hay que volver a encolar las dos tandas (punto 2 de abajo) y detrás
`bash $C exp8-aviso 5 -- bash /Users/salasgar/Documents/git/Ecosystems2027/notas/jornada-2026-12-26/aviso-exp8.sh`.

## Siguiente paso

1. **Ver si han corrido:** `grep exp8 /tmp/eco-cola/registro.txt` (EMPIEZA, ACABA) y
   `bash /Users/salasgar/Documents/git/Ecosystems2027/notas/jornada-2026-12-26/cola.sh --estado`.
   Si siguen esperando, no hacer nada: no hay que tocar sus worktrees mientras tanto.
2. **Si se han cortado a medias o el turno ha desaparecido** (por ejemplo, tras reiniciar el Mac), volver a encolar desde el
   worktree de cada una. Se reanudan solas. `LISTA=1 bash …/lanza.sh` dice lo que queda sin simular nada.
   ```
   C=/Users/salasgar/Documents/git/Ecosystems2027/notas/jornada-2026-12-26/cola.sh
   bash $C exp8cortos-principal 120 -- bash experimentos/08-cromosoma-circular/cortos/lanza.sh 6 110
   bash $C exp8nut-principal 150 -- bash experimentos/08-cromosoma-circular/nutrientes/lanza.sh 6 138
   ```
3. **Comitear los resultados** en cada rama: `lanza.sh` no lo hace.
4. **Leer `resultados/informe.txt`** de cada una. Los veredictos los da `analiza.mjs` con los criterios de la ficha, que no se cambian.
5. Escribir en la ficha los resultados frente a las predicciones, y los hallazgos **desde el 8.38** (8.31 a 8.37 están usados en la
   rama `experimento-8-biodiversidad`; comprobar antes si se ha usado alguno más), «sin revisar por Juan Luis».
6. Juntar `origin/main`, pasar los tests, comprobar que los experimentos anteriores salen iguales, fusionar y subir.

Banda de modelo para retomar: ALTO (Opus 5.5, esfuerzo Alto) — hay que interpretar resultados dudosos y escribir hallazgos.

## Al leer los resultados

- **Cortos, criterio 3 (qué falta).** Si con 34 letras casi ninguna madre tiene fotosíntesis bastante, el cálculo usa un valor mínimo
  (`MINIMO`, en `herramientas/cruces.mjs`) y «sobre todo la fotosíntesis» podría salir por falta de datos. Antes de darlo por bueno, mirar que las madres
  que sí la tienen no sean cuatro. Y leerlo siempre con el 3 bis: si la fotosíntesis sube al aliviar el sitio, falta sitio para ella.
- **Cortos, fuerza.** Con 8 semillas, un alivio que multiplicara el ritmo por 3 saldría solo el 36 % de las veces. Un «no concluyente» no es un «no».
- **Nutrientes, N3 (75 frente a 300 letras).** Con 300 también es más fácil encontrar un código, así que un «al revés» vale menos que un «sí».
- **Nutrientes:** no hay control uniforme para luz 4 ni para 300 letras.
- **Tanda ajena relacionada:** `compC-1` y `compC-2` (rama `comprobaciones-8`) prueban si el problema es lo raro que es el código. Leerla junto con la de los cortos.

## El redondeo de `nivelesDe`: mirado, sin arreglar

`nivelesDe` (`js/motor/cromosoma.js`) redondea a enteros los niveles de resistencia y de absorción, que tienen decimales. No cambia
la simulación, solo las medidas. Mirado el 2026-12-26 recorriendo los 383 niveles posibles, sin simular:

- **Cortos:** no le afecta; su herramienta lee los niveles sin redondear.
- **Nutrientes, formas y separación (N1 a N3):** casi nada. Solo cambian de forma los niveles entre 1,40 y 1,49, el 1,3 % con las letras
  posteriores al código al azar (un acierto de cada cuatro). Las simulaciones no guardan los niveles sin redondear, así que después no se puede corregir.
- **Nutrientes, «dependen de su nutriente» (sin veredicto):** con luz 2,4 solo cambia algo con fotosíntesis entre 7 y 10, sobre todo 10 (niveles de 2,06 a 2,48).
- **Tóxicos ya publicados (8.19 a 8.25):** la auditoría del motor ya lo había medido en un mundo pequeño de 2 años (`auditoria-motor.md`, punto 7): cambia de nicho el
  0,08 % de los organismos y el número efectivo pasa de 1,442 a 1,440. En las simulaciones publicadas, de 100 años, no se ha medido. La cuenta dice que casi siempre
  yerra hacia el mismo lado (da por incapaz a quien sí puede) y sobre todo con fotosíntesis de 12,5 a 13,5; con 14, nunca.

Quitar el `Math.round` es fácil, pero toca el motor y cambia un test y algún decimal publicado: lo decide Juan Luis. No hacerlo en
los worktrees que esperan en la cola.

## Decisiones tomadas

| Decisión | Por qué |
|---|---|
| Las dos tandas, al final de la cola | Lo decidió Juan Luis el 2026-12-26, avisado de que lo más probable es que no corran antes del lunes 28 a mediodía |
| Ocho semillas y una sola tanda de cada | Presupuesto de máquina; las dos se reanudan si se cortan |

## Descartado — no volver a proponer

| Se descartó | Motivo |
|---|---|
| Reglas nuevas en el motor para este experimento | Decisión de Juan Luis del 2026-12-26 |
| Empezar con las capacidades ya puestas en los organismos | Decisión de Juan Luis del 2026-12-26: prefirió 100 años, 75 letras y mutación 0,005 |
| Nutriente con ganancia 1 como única fuente de energía | No llega a cubrir lo que cuesta vivir (1 frente a 1,01) |

## Archivos

- Normas de la cola y de git: `/Users/salasgar/Documents/git/Ecosystems2027/notas/jornada-2026-12-26/INSTRUCCIONES-AGENTES.md`
- Notas de cada diseño, en esa misma carpeta: `08-cromosomas-cortos.md` y `08-nutrientes.md`
