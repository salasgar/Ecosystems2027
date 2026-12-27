# Traspaso — Ecosystems2027, experimento 18 (callejones evolutivos en el cromosoma)

Actualizado: 2026-12-27

Se trabaja en el worktree `/Users/salasgar/Documents/git/Ecosystems2027/.claude/worktrees/experimento-18` (rama `experimento-18`).

## Estado

- **Fusionado en `main` y subido** el 2026-12-27.
- Hecho: motor (`copiasGen`), tests, los ocho bloques, análisis, ficha, hallazgos 18.1 a 18.7 (sin revisar por Juan Luis), descripción de la app y el
  cálculo sin simular (`herramientas/callejones-estatico.mjs`, `resultados/estatico.txt`).
- En la cola de la jornada, `exp18-ampliacion` (unos 115 minutos): 12 letras y tabla 2 durante 100 años. Es un añadido: irá en un commit aparte. Hasta que empiece no hay que
  tocar `js/` en este worktree, porque copia el código al empezar.

## Siguiente paso

Cuando acabe `exp18-ampliacion`: leer `resultados/ampliacion.txt` (en el worktree), aplicar los criterios del apartado «Ampliación» de la ficha, que están escritos de
antes, contar el resultado allí y ajustar los hallazgos 18.3 y 18.5. Para por qué se sale (manda el código o pasar del techo), leer antes «Qué puede decir la ampliación de por qué se sale»: lo
normal es que no lo distinga.

## Decisiones que no hay que rehacer

- Los criterios se reforzaron tras una revisión independiente, antes de tener datos. Los antiguos se siguen dando; mandan los reforzados.
- `largo-suma` no se corre: el hueco con `suma` ya no cambiaba al acabar `d10`.
- Con `suma`, dos copias no comparten letras, y ninguna capacidad pasa de 14 salvo el ataque, la defensa y la movilidad.
