# Traspaso: experimento 28 (carroña)

**Estado (28-12-2026):** tanda hecha (17 series, 186 simulaciones) y analizada, con `origin/main` (`269deda`, con el experimento 26) ya juntado en la rama `experimento-28`. Conclusiones revisadas por otro agente en dos pasadas (`notas/jornada-2026-12-26/revisiones/conclusiones-28.md`), con sus cambios hechos. **Pendiente de juntar el experimento 29 y subir.** Sin revisar por Juan Luis.

- Ficha, criterios, resultados y hallazgos (28.1-28.7): `experimentos/28-carrona/EXPERIMENTO.md`. Los criterios y las predicciones se fijaron en `bb8941c` y `8e1db8f`, antes de la tanda; después no se han tocado. Lo mirado después está aparte y marcado.
- Motor: `js/motor/carrona.js`, con enganches en `ciclo.js`, `mundo.js`, `capacidades.js`, `parametros.js` y `serializar.js`. Apagado por defecto (`carrona = no`) y sin gastar azar. `validar` lo apaga sin reparto de capacidades, con cromosoma y con cadena trófica.
- La anotación `luzDe` se llama ahora `luzGanada`, porque el 27 usa ese nombre: los `.eco` de la tanda no se abren con el código actual.
- App: colores «Cifra carroñera» y «Carroña de la casilla» y detalle de la casilla (`js/ui/carrona.js`, `js/trabajador/carrona.js`); reglas del panel en `js/ui/visibles.js`. No hay gráfica con los años.
- Herramientas: `carrona.mjs` (simula), `carrona-analisis.mjs` (los criterios y el punto 10, posterior a los datos) y `graficas-carrona.mjs`.
- Datos: `resultados/` basta para rehacer las cifras de la ficha y las gráficas. `crudos.tar.gz` (los JSON, junto a la ficha) y `/tmp/eco-cola/exp28-crudos` están fuera de git. Rehacer la tanda son unos 70 minutos con 6 hilos.
- Si el worktree da un `git status` raro, es iCloud, que cambia el índice (`index 2`): los archivos están bien; `git read-tree HEAD` lo rehace.
- Al volver a juntar `main`: `node herramientas/completar-parametros.mjs` y `npm test`.

**Siguiente paso:** juntar `main` cuando tenga el experimento 29, repetir las comprobaciones y fusionar. Después, si interesa: descomposiciones entre el 0,1 y el 0,2 % por ciclo y s entre 2 y 3; más mundos de `s2.5` y `s3-sin-ataque-igual`, que quedaron sin decidir; y leer a Yoshida (2026) antes de dar nada por nuevo.
