# Traspaso — Ecosystems2027, experimento 19 (longitud del cromosoma)

Actualizado: 2027-01-01 · Sesiones previas en este experimento: 3

Este archivo lleva solo el experimento 19. Se trabaja en el worktree
`/Users/salasgar/Documents/git/Ecosystems2027/.claude/worktrees/mutacion-longitud-por-ciclo` (rama
`mutacion-longitud-por-ciclo`, al día con `origin/main` el 2027-01-01). El árbol principal va por detrás y tiene cambios
de otras sesiones: no trabajar en él.

## Objetivo

Responder a la pregunta de Juan Luis: si una mutación inserta o borra letras del cromosoma y cada letra cuesta
energía, ¿cuál es la longitud óptima en cada ecosistema, y cómo depende de lo que cuesta la letra?

## Estado actual

- **Hay dos reglas de mutación de longitud.** La nueva (`mutacionLongitudCiclo`: cada organismo, en cada ciclo, puede ganar
  o perder una letra) es la de la web desde el 2027-01-01, con el visto bueno de Juan Luis. La antigua
  (`mutacionLongitud`: al nacer y por letra) se conserva apagada; sus parámetros están en `parametros-por-letra.json`.
- **19.1 a 19.5:** simulados con las dos reglas. Los de la nueva son 19.R1 a 19.R3, sin revisar por Juan Luis.
- **19.6 a 19.8 (longitud según el gasto): solo con la regla antigua,** 57 de 80 simulaciones. Con letras caras hay longitud
  óptima: 100, 71, 47,5 y 32 letras con gastos de 0,01, 0,02, 0,04 y 0,08.
- No hay ninguna simulación del 19 en marcha ni en la cola.

## Siguiente paso

**Repetir el 19.6 con la regla nueva,** pedido por Juan Luis el 2027-01-01. Nada de esto está empezado. En este orden:

1. **Leer** `experimentos/19-longitud-del-cromosoma/optimo-por-gasto/PLAN.md` y, en la ficha, «Predicciones para la regla
   nueva» (apartado «La cuenta») y «Resultados con la regla nueva».
2. **Elegir `mutacionLongitudCiclo`.** No vale la publicada, 0,0002: en ese mundo una generación son solo unos 107 ciclos, y
   saldrían 0,02 cambios por generación frente a 0,6-5,7 con la antigua. **Propuesta: 0,0075,** que da los mismos cambios
   que la antigua (0,02 por letra) a un cromosoma de 40 letras, el mismo modo en que se eligió 0,0002 para la base. Ojo: con la
   nueva los cambios no crecen con la longitud, así que con 100 o 200 letras habrá menos que con la antigua.
3. **Escribir el plan antes de simular** (`optimo-por-gasto/PLAN-por-ciclo.md`): los mismos gastos, partidas (20 y 80 letras),
   8000 generaciones, criterios y último cuarto; semillas 1 a 4; las tres variantes traducidas a la regla nueva (las
   de mutación eran 0,005 y 0,05: proporcionalmente, 0,0019 y 0,019; y luz 6), y las predicciones con su cuenta.
   Commit del plan antes de encolar.
4. **Preparar los guiones** para que escriban en `resultados-por-ciclo/` sin tocar `resultados/`. `optimo.mjs` ya
   admite la regla nueva: `PARAMETROS=parametros.json node optimo.mjs SALIDA SEMILLA 8000 900 longitudCromosoma=… costeLetra=…
   mutacionLongitudCiclo=0.0075`. `lanza.sh` (la lista), `acaba.sh`, `analisis.py` y `grafica.py` tienen `resultados/` y
   `mutacionLongitud` fijos. Probar con una simulación de pocas generaciones (700 tardan unos 30 s).
5. **Encolar** en la cola común, detrás de lo que haya, con un `acaba.sh` adaptado:
   `bash /Users/salasgar/Documents/git/Ecosystems2027/notas/jornada-2026-12-26/cola.sh exp19-gasto-por-ciclo MINUTOS -- nice -n 10 bash …`.
   Son 80 simulaciones; las antiguas tardaban de 100 a 200 s cada una, o sea, cerca de una hora con cuatro procesos y el
   Mac libre. Poner un tope holgado: un «código 0» de la cola no quiere decir que estén todas, hay que contar los `.json`.
6. **Analizar** con los criterios del plan, comparar con la tabla antigua, y actualizar ficha, `descripcion.html` (dice «con la
   de ahora no se ha probado») y `HALLAZGOS.md` (19.R4 en adelante, «sin revisar por Juan Luis»). Con todos los tests en verde,
   fusionar en `main` y subir.

Banda de modelo para retomar: ALTO (Opus 5.6, esfuerzo Alto) — hay que elegir la probabilidad, escribir predicciones con su cuenta e interpretar; simular es lo de menos.

Después, sin fecha: un control en que las letras de más no protejan a los genes (falta para confirmar 19.R1), y ver por
qué no se juntan las series que empiezan con distinta longitud.

## Decisiones tomadas

| Decisión | Por qué |
|---|---|
| La mutación de longitud es por individuo y ciclo, y cambia al organismo en vida (Juan Luis, 2026-12-26; visto bueno para publicarla, 2027-01-01) | Lo decidió Juan Luis; la antigua hace falta para repetir las corridas ya hechas |
| Mitad insertar y mitad borrar | Para que la mutación, por sí sola, no empuje la longitud media |
| Todo apagado por defecto y sin gastar azar | Los experimentos anteriores tienen que salir iguales número a número |
| El criterio de óptimo y las predicciones se escriben antes de simular | Para no elegirlos a la vista de los datos |
| El 19.6 usa un mundo más rápido (mortalidad 0,001, luz 12) | Con los valores publicados la longitud cambia muy despacio. El óptimo que sale es el de ese mundo |
| `optimo.mjs` usa por defecto `parametros-por-letra.json` (2027-01-01) | Leía `parametros.json`, que ahora trae la regla nueva: habrían corrido las dos a la vez. Comprobado: reproduce una simulación guardada |

## Descartado — no volver a proponer

| Se descartó | Motivo |
|---|---|
| Decir que la longitud no depende del gasto | El control lo desmiente: con un solo gen, cuanto más cuesta la letra, más corto, con las dos reglas |
| Comparar `poco-recambio` con la base a los mismos años | Tiene unas 3 veces menos generaciones |
| Completar las 23 simulaciones que faltan del 19.6 con la regla antigua | Lo que se pide es la nueva; la antigua queda como está |

## Archivos

Dentro de `experimentos/19-longitud-del-cromosoma/`:

- `EXPERIMENTO.md`: ficha con reglas, criterios, predicciones y resultados de las dos reglas. `descripcion.html`: lo que enseña la web.
- `parametros.json` (regla nueva) y `parametros-por-letra.json` (antigua).
- `resultados/`, `resultados-120/` (antigua); `resultados-por-ciclo/`, `resultados-por-ciclo-120/` (nueva).
- `optimo-por-gasto/`: el 19.6. `PLAN.md` (plan, criterios y resultados), `optimo.mjs` (una simulación), `lanza.sh` (la
  lista), `acaba.sh` (la misma, desde la cola), `analisis.py`, `grafica.py` y `resultados/` (57 simulaciones, regla antigua).

Fuera: `herramientas/longitud-cromosoma.mjs`, `series-longitud.sh` y `comparar-longitud.mjs`; la mutación, en
`js/motor/cromosoma.js` y `js/motor/mundo.js` (`mutarLongitudEnVida`); sus pruebas, en `tests/cromosoma-longitud.test.js`.

## Contexto que no está en los archivos

- `node` está en `/opt/homebrew/bin`. Son 1214 tests: partir `tests/*.test.js` en varias partes en paralelo.
- La cola vive en `/tmp` y se pierde si el Mac se reinicia. El 2027-01-01 a las 13:45 había en ella, por este orden,
  `exp8pt-amp-replica25-1` (en marcha), `exp8grande-repite`, `exp8pt-amp-replica25-2` y `-3`. Son de otros trabajos: no tocarlos ni adelantarse sin que
  lo diga Juan Luis.
- **`exp8grande-repite` no es de este experimento.** Es lo que falta para cerrar biodiversidad (rama
  `experimento-8-biodiversidad`) y lo cierra la sesión «Simulaciones adicionales», que tiene puesto el aviso. Solo si Juan
  Luis dice que esa sesión ya no está: comparar con `node herramientas/biodiversidad.mjs --comparar` y su carpeta de
  resultados, sustituir el apartado provisional de `BIODIVERSIDAD.md`, añadir el hallazgo 8.50, tests y fusionar.
- Un experimento terminado y con los tests en verde se sube a `main` sin preguntar, juntando antes `origin/main` y sin forzar.
- El worktree `publicar-longitud-por-ciclo` tiene una fusión a medias de otra sesión que ya no hace falta (lo útil está
  en `main`). No borrarlo sin preguntar a Juan Luis.
