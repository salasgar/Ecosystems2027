# Traspaso: experimento 25 (quedarse pegado a la madre)

**Estado (28-12-2026):** tanda hecha y analizada, con `origin/main` (`f022c98`) ya juntado en la rama `experimento-25`. Revisión independiente de
las conclusiones, dos pasadas, aplicadas. **Fusionado en `main` y subido el 28-12-2026** (767 tests en verde). **Pendiente de correr: la ampliación de los bordes.** Sin revisar por Juan Luis.

- Ficha, criterios, resultados y hallazgos: `experimentos/25-colonias/EXPERIMENTO.md`. Los criterios se fijaron en `cc53348`, antes de la tanda, y no se han tocado.
- Motor: `js/motor/uniones.js`, con enganches en `ciclo.js`, `capacidades.js`, `mundo.js` y `serializar.js`. Apagado por defecto y sin gastar azar. Apagado, los experimentos anteriores dan lo mismo que en `main` (el azar incluido).
- App: colores «Tamaño de la colonia», «Apego a la madre» y «Testigo del apego», y detalle de la casilla (`js/ui/uniones.js`, `js/trabajador/uniones.js`); reglas del panel en `js/ui/visibles.js`. No hay gráfica del apego con los años.
- Herramientas: `colonias.mjs` (simula), `colonias-analisis.mjs` (los criterios), `colonias-medidas.mjs` (reduce los crudos), `colonias-posterior.mjs` (lo mirado después) y `graficas-colonias.mjs`.
- Datos: `resultados/medidas.tar.gz` basta para rehacer todas las cifras. `crudos.tar.gz` (junto a la ficha) y `/tmp/eco-cola/exp25-crudos` están fuera de git. Rehacer la tanda son unos 105 minutos con 6 hilos.
- Al volver a juntar `main`: `node herramientas/completar-parametros.mjs` y `npm test`.

**En la cola:** `exp25-bordes` (`bordes.sh`). Comprueba si son los bordes los que hacen subir el apego cuando las hijas sueltas nacen a 8 casillas o menos. El criterio está en la ficha, en «Ampliación», desde `473c3c4` (el orden de las respuestas, desde `72e7126`). Los datos y el veredicto
quedarán en `/tmp/eco-cola/exp25-bordes` (`bordes.txt`). La tanda se ejecuta desde este worktree: no borrarlo antes. Al acabar, añadir el resultado a la ficha y revisar 25.6 en `HALLAZGOS.md`, `IDEAS.md` y la descripción.

**Siguiente paso del experimento:** repetir el umbral en un tablero mayor o con menos borde, con otra mutación y más semillas. Para avanzar en la característica 4: que se repartan el trabajo según cuántos unidos tenga cada uno.
