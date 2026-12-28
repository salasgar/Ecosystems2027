# Arreglo de los clones y de la reposición del arranque (26-12-2026)

Rama `arreglo-clonar-vivos`, **sin fusionar ni subir**. Dos commits sobre `origin/main` (`3cd49dd`).

**En una línea:** había dos fallos en el arranque con reposición; ninguno afectaba a ningún experimento existente, y arreglarlos no cambia ningún resultado.

## Qué fallaba y qué arregla cada commit

1. **`062de19`: los clones perdían genes.** Al reponer con clones (`clonarVivos`, en `js/motor/mundo.js`), algunos genes no se copiaban y quedaban en su valor por defecto. Solo se notaba con el arranque y los clones encendidos y, además, una de estas combinaciones:
   - distancia de nacimiento heredable, con cromosoma o con rutas (se perdían la distancia y su testigo);
   - rutas sin cromosoma y con capacidades (el reparto en ataque, defensa, etc. y la preferencia de ataque);
   - rutas con cadena trófica (nivel, fuerza, distancia de semilla, tramo y giro).
2. **`cf463e5`: las plantas repuestas no eran plantas de verdad.** Con cadena trófica y `poblacionArranque` > 0 (con rutas o sin ellas), las que se añadían al azar tenían velocidad y distancia de semilla 0: se movían y no podían criar. Ahora llevan los genes de una planta sembrada.

## A quién afectaba: a ningún experimento ni hallazgo

- De los 954 JSON con parámetros del repositorio y de los worktrees, 623 usan clones. Ninguno tiene una de las combinaciones de arriba, y ninguno junta cadena trófica con `poblacionArranque`. El experimento 4 repone con `diasArranque`, que es otro mecanismo.
- Con cromosoma (8, 19 y derivados), el ataque, la defensa y demás se vuelven a leer del cromosoma del clon: no se perdían.
- Límite: en las corridas que solo dejaron CSV o TXT me fío de los guiones y de las fichas.

## Cómo se ha comprobado

Con los dos commits, `origin/main` frente a la rama, en tablero de 32 × 16 y comparando todos los arrays y contadores:

| Qué | Comparaciones | Distintas |
|---|---|---|
| Fichas de parámetros de `experimentos/` (6000 ciclos, 2 semillas, tal cual y con arranque de 100) | 40 | 0 |
| Configuraciones con clones guardadas en los resultados (2500 ciclos) | 31 | 0 |
| Configuraciones distintas con cadena trófica de todo el repositorio y los worktrees (1200 ciclos) | 6 | 0 |

- Experimento 4 con arranque de 400, a los dos días: antes, 99 de 316 plantas con velocidad y sin semilla; ahora, ninguna de 322.
- `npm test`: 492 de 492. Los cinco tests de `tests/clones-arranque.test.js` fallan con el motor de `origin/main`.
- Solo con el primer commit, el motor de los worktrees 18, 20 a 28 y tres del 8 (biodiversidad, réplica y parentesco) tampoco cambia con sus propias configuraciones. Con el segundo no se ha repetido.

## Decisión pendiente de Juan Luis

Con cadena trófica, ¿`poblacionArranque` debe contar **todos los organismos** o **solo las plantas**? Ahora cuenta todos: si hay muchos animales, se reponen menos plantas, o ninguna. No se ha tocado. Hoy no afecta a ningún experimento.

## Cómo fusionarlo, si lo apruebas

La rama desciende de `origin/main`, así que entra sin conflictos mientras nadie suba otra cosa antes. Con el turno de fusión de la cola:

```
cd /Users/salasgar/Documents/git/Ecosystems2027/.claude/worktrees/arreglo-clonar-vivos
bash ../../../notas/jornada-2026-12-26/cola.sh --tomar-fusion clonar
git fetch origin && git merge origin/main     # si trae algo nuevo, repetir npm test
git push origin HEAD:main
bash ../../../notas/jornada-2026-12-26/cola.sh --soltar-fusion clonar
```

La fusión de prueba con las ramas 18 y 20 a 28 no da conflictos. Las 26, 27 y 28 tenían cambios sin comitear en `mundo.js` que esa prueba no ve.
