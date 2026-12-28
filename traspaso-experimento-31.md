# Traspaso: experimento 31 (tamaño, superficie y volumen)

**Estado (28-12-2026):** tanda hecha (320 simulaciones) y analizada, con `origin/main` (`6264232`, con el experimento 30) ya juntado en la rama `experimento-31`. **Pendiente de la revisión de las conclusiones; sin fusionar en `main` y sin subir.** Sin revisar por Juan Luis.

- Ficha, criterios, resultados y hallazgos (31.1-31.5): `experimentos/31-tamano-superficie-volumen/EXPERIMENTO.md`. Los criterios se fijaron en `d57b04e` y se corrigieron en `606f7bf`, antes de la tanda; después no se han tocado. Lo mirado después está aparte y marcado.
- Motor: `js/motor/tamano.js`, con enganches en `ciclo.js`, `mundo.js`, `capacidades.js` y `parametros.js`. Apagado por defecto (`tamano = no`) y sin gastar azar. Con el tamaño encendido, `validar` apaga `almacenCromosoma`, `umbralCromosoma` y `reservaCromosoma`: sin eso, guardar y cargar cambiaría la simulación.
- App: colores «Tamaño del cuerpo» y «Testigo del tamaño» y detalle de la casilla (`js/ui/cuerpo.js`); reglas del panel en `js/ui/visibles.js`. No hay gráfica del tamaño con los años.
- Herramientas: `tamano-prediccion.mjs` (la cuenta), `tamano-series.mjs` (la lista de series), `tamano.mjs` (simula), `tamano-analisis.mjs` (los criterios), `tamano-posterior.mjs` (lo mirado después; necesita los JSON) y `graficas-tamano.mjs`.
- Datos: `resultados/resumen.csv` basta para rehacer los veredictos. `crudos.tar.gz` (los JSON, 5,8 MB, junto a la ficha) y `/tmp/eco-cola/exp31-crudos` están fuera de git, y también los de las simulaciones posteriores (`/tmp/eco-cola/exp31-posterior-*`), de las que se guarda una fila por simulación. Rehacer la tanda son unos 17 minutos con 6 hilos.
- Al volver a juntar `main`: `node herramientas/completar-parametros.mjs` y `npm test`.
- Si se combina con otros mecanismos: la defensa que prestan los unidos del 25 no se multiplica por el tamaño, y con la luz por zonas del 27 y el suelo del 30 el tamaño multiplica lo que ya le ha tocado a cada uno, así que puede aprovechar más luz de la que llega.

**Siguiente paso del experimento:** la gradación de la caza entre 0,016 y 0,064 ataques, para ver cuándo se hunde la población; y crías que nacen pequeñas y crecen.
