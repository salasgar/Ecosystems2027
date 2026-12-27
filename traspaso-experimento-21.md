# Traspaso: experimento 21 (la escasez de fósiles de transición)

**Estado (27-12-2026):** terminado en la rama `experimento-21`, con `origin/main` (`716b338`) ya juntado. Revisadas las conclusiones por otro agente y aplicadas sus seis correcciones, todas de
texto (`notas/jornada-2026-12-26/revisiones/conclusiones-21.md`). **Falta** su segunda pasada y, después, fusionar en `main` y subir. Sin revisar por Juan Luis.

- Ficha, criterios, resultados y hallazgos: `experimentos/21-fosiles-de-transicion/EXPERIMENTO.md`. Órdenes, en «Cómo repetirlo».
- Motor: `inicioToxicos` y `aniosSubidaToxicos` (`parteDeToxicos` en `js/motor/cromosoma.js`, enganche en `ciclo.js`). Apagados por defecto. No leen niveles del cromosoma.
- Panel: sus dos reglas están en `js/ui/visibles.js`.
- Herramientas: `fosiles.mjs` (simula), `analizar-fosiles.mjs` (los criterios), `posterior-fosiles.mjs` (lo mirado después), `graficas-fosiles.mjs` y `medidas-fosiles.mjs` (funciones, con pruebas).
- Los datos crudos están en `/tmp/eco-exp21` y no se guardan en git: se rehacen en unos 90 minutos con `lanza.sh`. No borrarlos hasta que acabe la revisión.
- Al volver a juntar `main`: `node herramientas/completar-parametros.mjs` y `npm test`.

**Siguiente paso del experimento:** subidas de 1, 2, 5 y 10 años, y hundir la población sin tóxico, para separar «poca población» de «mucha presión».
