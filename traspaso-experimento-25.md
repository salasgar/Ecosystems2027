# Traspaso: experimento 25 (quedarse pegado a la madre)

**Estado (28-12-2026):** tanda hecha y analizada, con `origin/main` (`f022c98`) ya juntado en la rama `experimento-25`. **Pendiente de la revisión independiente de las conclusiones; sin fusionar en `main` ni
subir.** Sin revisar por Juan Luis.

- Ficha, criterios, resultados y hallazgos: `experimentos/25-colonias/EXPERIMENTO.md`. Los criterios se fijaron en `cc53348`, antes de la tanda, y no se han tocado.
- Motor: `js/motor/uniones.js`, con enganches en `ciclo.js`, `capacidades.js`, `mundo.js` y `serializar.js`. Apagado por defecto y sin gastar azar. Apagado, los experimentos anteriores dan lo mismo que en `main` (el azar incluido).
- App: colores «Tamaño de la colonia», «Apego a la madre» y «Testigo del apego», y detalle de la casilla (`js/ui/uniones.js`, `js/trabajador/uniones.js`); reglas del panel en `js/ui/visibles.js`. No hay gráfica del apego con los años.
- Herramientas: `colonias.mjs` (simula), `colonias-analisis.mjs` (los criterios), `colonias-medidas.mjs` (reduce los crudos), `colonias-posterior.mjs` (lo mirado después) y `graficas-colonias.mjs`.
- Datos: `resultados/medidas.tar.gz` basta para rehacer todas las cifras. `crudos.tar.gz` (junto a la ficha) y `/tmp/eco-cola/exp25-crudos` están fuera de git. Rehacer la tanda son unos 105 minutos con 6 hilos.
- Al volver a juntar `main`: `node herramientas/completar-parametros.mjs` y `npm test`.

**Siguiente paso del experimento:** comprobar si son los bordes del tablero los que hacen subir el apego cuando las hijas sueltas nacen a 8 casillas o menos (`r8-ancla` con 128 × 16 y con 32 × 64), y repetir el umbral en un tablero
mayor, con otra mutación y más semillas. Para avanzar en la característica 4: que se repartan el trabajo según cuántos unidos tenga cada uno.
