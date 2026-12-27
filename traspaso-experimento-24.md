# Traspaso: experimento 24 (parásitos con un hospedador modelo)

**Estado (27-12-2026):** tanda hecha y analizada, con la ficha y los hallazgos escritos, en la rama `experimento-24`. La revisión independiente de las
conclusiones ha hecho su primera pasada y está corregido lo que pidió; faltan la segunda y fusionar en `main`. Sin revisar por Juan Luis.

- Ficha, criterios, resultados y hallazgos: `experimentos/24-parasitos/EXPERIMENTO.md`. Los criterios se fijaron en `c251da3`, antes de la tanda.
- Motor: `js/motor/parasitos.js`, con enganches en `ciclo.js`, `mundo.js` y `serializar.js`. Apagado por defecto y sin gastar azar. `vecinasMinimas` está en `ciclo.js`.
- App: color «Parásitos» del mapa y detalle de la casilla (`js/ui/parasitos.js`, `js/trabajador/parasitos.js`); reglas del panel en `js/ui/visibles.js`.
- Herramientas: `parasitos.mjs` (simula), `parasitos-analisis.mjs` (los criterios), `parasitos-posterior.mjs` (lo mirado después) y `graficas-parasitos.mjs`.
- Datos: `resultados/medidas.tar.gz` basta para rehacer todas las cifras. Los cromosomas de las muestras están solo en `crudos.tar.gz`, fuera de git. Rehacer la tanda son unas tres horas.
- Al volver a juntar `main`: `node herramientas/completar-parametros.mjs` y `npm test`.

**Siguiente paso del experimento:** umbrales estrechos (0,05 a 0,15), donde hay más tipos que sin parásitos los primeros años (mirado después de ver los datos); barrer la mutación con corridas de 100 años, y un criterio nuevo que mida mientras hay parásitos.
