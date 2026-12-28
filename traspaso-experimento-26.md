# Traspaso: experimento 26 (¿evoluciona el trueque?)

**Estado (28-12-2026):** tanda hecha (198 simulaciones) y analizada, con `origin/main` (`4623f12`) ya juntado en la rama `experimento-26`. Falta la revisión independiente de las conclusiones y fusionar. Sin revisar por Juan Luis.

- Ficha, criterios, resultados y hallazgos (26.1-26.6): `experimentos/26-trueque/EXPERIMENTO.md`. Los criterios se fijaron en `b2a55e3`, se corrigieron en `b10c563` tras la revisión del diseño y se completaron en `4e0dcee`, antes de la tanda. Después no se han tocado. Lo mirado después está aparte y marcado.
- Motor: `js/motor/trueque.js`. Apagado por defecto (`trueque = no`) y sin gastar azar.
- App: colores «Disposición al trueque» y «Testigo de la disposición» y detalle de la casilla (`js/ui/trueque.js`, `js/trabajador/trueque.js`); reglas del panel en `js/ui/visibles.js`. No hay gráfica de la disposición con los años.
- Herramientas: `trueque.mjs` (simula), `trueque-analisis.mjs` (los criterios), `trueque-posterior.mjs` (lo mirado después) y `graficas-trueque.mjs`. `capturas.mjs` admite los dos colores.
- Datos: `resultados/semillas.csv` tiene las cifras de cada semilla. Para rehacer el informe o las cuentas posteriores hacen falta los JSON: `crudos.tar.gz` (2,7 MB, junto a la ficha) y `/tmp/eco-cola/exp26-crudos`, los dos fuera de git. Rehacer la tanda son unos 54 minutos con 6 hilos.
- Comprobado al juntar `main`: apagado, todas las fichas dan lo mismo que `4623f12`; encendido, ocho simulaciones de la tanda se repiten igual (cuatro enteras y cuatro de los tres primeros años).
- Al volver a juntar `main`: `node herramientas/completar-parametros.mjs` y `npm test`.

**Siguiente paso del experimento:** el muro de una casilla que deje tratar y no pasar, y dos genes en vez de uno. Las demás ideas están en la ficha y en `experimentos/IDEAS.md`.
