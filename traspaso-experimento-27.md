# Traspaso: experimento 27 (competencia por la luz)

**Estado (28-12-2026):** tanda hecha (354 simulaciones) y analizada, con `origin/main` (`18d2b4e`) ya juntado en la rama `experimento-27`. Conclusiones revisadas por otro agente en dos pasadas (`notas/jornada-2026-12-26/revisiones/conclusiones-27.md`, en el árbol principal); los cambios que pidió están hechos, y el último commit revisado es `efa0290`. **Fusionado en `main` y subido el 28-12-2026.** Sin revisar por Juan Luis.

- Ficha, criterios, resultados y hallazgos: `experimentos/27-competencia-por-la-luz/EXPERIMENTO.md`. Los criterios se fijaron en `68282e3`, antes de la tanda, y no se han tocado. Lo mirado después está aparte y marcado.
- Motor: `js/motor/luz.js`, con enganches en `ciclo.js`, `mundo.js`, `parametros.js` y `serializar.js`. Apagado por defecto (`zonasLuz = no`) y sin gastar azar.
- App: colores «Captura de luz», «Altura» y sus testigos, y detalle de la casilla (`js/ui/luz.js`, `js/trabajador/luz.js`); reglas del panel en `js/ui/visibles.js`. No hay gráfica de los dos genes con los años.
- Herramientas: `luz.mjs` (simula), `luz-analisis.mjs` (los criterios), `luz-posterior.mjs` (lo mirado después; necesita los `.eco` y los JSON) y `graficas-luz.mjs`.
- Datos: `resultados/semillas.csv` basta para rehacer los veredictos. `crudos.tar.gz` (los JSON, 11 MB, junto a la ficha) y `/tmp/eco-cola/exp27-crudos` (también los mundos finales) están fuera de git. Rehacer la tanda son unos 40 minutos con 6 hilos.
- Al volver a juntar `main`: `node herramientas/completar-parametros.mjs` y `npm test`. Con el experimento 28, ojo con `luzDe`: es el nombre que usa este para la luz de cada ciclo.

**Siguiente paso del experimento:** restar el exceso de otra zona al azar, para separar mejor el interés propio del parentesco; y plantas que crecen con la edad.
