# Traspaso: experimento 31 (tamaño, superficie y volumen)

**Estado (28-12-2026):** tanda hecha (320 simulaciones) y analizada, con `origin/main` (`e0626a3`) ya juntado en la rama `experimento-31`. Conclusiones revisadas por otro agente en dos pasadas (`notas/jornada-2026-12-26/revisiones/conclusiones-31.md`); los cambios que pidió están hechos, y el último commit revisado es `cfb493e`. **Fusionado en `main` y subido el 28-12-2026.** Sin revisar por Juan Luis.

- Ficha, criterios, resultados y hallazgos (31.1-31.5): `experimentos/31-tamano-superficie-volumen/EXPERIMENTO.md`. Los criterios se fijaron en `0bacb70`, antes de escribir la regla, y el (c) se corrigió en `606f7bf`, antes de la tanda; después no se han tocado. Lo mirado después está aparte y marcado.
- Motor: `js/motor/tamano.js`, con enganches en `ciclo.js`, `mundo.js`, `capacidades.js` y `parametros.js`. Apagado por defecto (`tamano = no`) y sin gastar azar. Con el tamaño encendido, `validar` apaga `almacenCromosoma`, `umbralCromosoma` y `reservaCromosoma`: sin eso, guardar y cargar cambiaría la simulación.
- App: colores «Tamaño del cuerpo» y «Testigo del tamaño» y detalle de la casilla (`js/ui/cuerpo.js`); reglas del panel en `js/ui/visibles.js`. No hay gráfica del tamaño con los años.
- Herramientas: `tamano-prediccion.mjs` (la cuenta), `tamano-series.mjs` (la lista de series), `tamano.mjs` (simula), `tamano-analisis.mjs` (los criterios), `tamano-posterior.mjs` (lo mirado después; necesita los JSON) y `graficas-tamano.mjs`. `comprobacion.py`, junto a la ficha, rehace las medias y los intervalos por separado.
- Datos: `resultados/resumen.csv` basta para rehacer los veredictos. `crudos.tar.gz` (los JSON, 5,8 MB, junto a la ficha) y `/tmp/eco-cola/exp31-crudos` están fuera de git, y también los de las simulaciones posteriores (`/tmp/eco-cola/exp31-posterior-extra`: 16 + 16, y 8 de año y medio para describir lo que se ve en la app), resumidas en `resultados/posterior/`. Rehacer la tanda son unos 17 minutos con 6 hilos.
- Al volver a juntar `main`: `node herramientas/completar-parametros.mjs` y `npm test`.
- Si se combina con otros mecanismos: la defensa que prestan los unidos del 25 no se multiplica por el tamaño, y con la luz por zonas del 27 y el suelo del 30 el tamaño multiplica lo que ya le ha tocado a cada uno, así que puede aprovechar más luz de la que llega.

**Siguiente paso del experimento:** la gradación de la caza entre 0,016 y 0,064 ataques, para ver cuándo se hunde la población (la serie de 0,064 queda «no concluyente» por el criterio previo); y crías que nacen pequeñas y crecen.
