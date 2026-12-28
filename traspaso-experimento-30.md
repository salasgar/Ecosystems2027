# Traspaso: experimento 30 (sucesión ecológica en tierra nueva)

**Estado (28-12-2026):** tanda hecha (36 series, 432 simulaciones, 12 semillas, sin cortes) y analizada, con `origin/main` (`3d7b8d5`) juntado en la rama `experimento-30`. Pendiente de la revisión de las conclusiones y de fusionar en `main`. Sin revisar por Juan Luis.

- Ficha, criterios, resultados y hallazgos: `experimentos/30-sucesion-ecologica/EXPERIMENTO.md`. Los criterios y las predicciones están en los commits hasta `8d75fe8`, anteriores a la tanda, y no se han tocado. Lo mirado después está aparte y marcado.
- **Un fallo de programa corregido después de la tanda:** `sucesion-analisis.mjs` usaba el puesto de cada semilla como corte de «pedir mucho». El informe se ha rehecho desde los mismos datos, y hay un test que lo vigila.
- Motor: `js/motor/suelo.js`, con enganches en `ciclo.js`, `mundo.js`, `parametros.js` y `serializar.js`. Apagado por defecto (`suelo = no`) y sin gastar azar.
- App: colores «Suelo que pide», su testigo y «Suelo de la casilla», y detalle del organismo (`js/ui/suelo.js`, `js/trabajador/suelo.js`); reglas del panel en `js/ui/visibles.js`. No hay gráfica de lo que se pide con los años.
- Herramientas: `sucesion.mjs` (simula), `sucesion-analisis.mjs` (los criterios), `sucesion-posterior.mjs` (lo mirado después; necesita los JSON) y `graficas-sucesion.mjs`.
- Datos: `resultados/semillas.csv` tiene lo de cada semilla que usan los veredictos. Los JSON y los mundos finales están fuera de git: `experimentos/30-sucesion-ecologica/crudos.tar.gz` (86 MB, en este worktree) y `/tmp/eco-cola/exp30-crudos` (se pierde al reiniciar). Rehacer la tanda son unos 25 minutos con 6 hilos.
- Al volver a juntar `main`: `node herramientas/completar-parametros.mjs` y `npm test`. En `colocar` (`mundo.js`), la línea que recorta la energía a la capacidad va después de `ponerSuelo`. Con `costeLetra` o rutas a la vez, la partida `gastoCapacidad` puede salir negativa; el total cuadra.

**Siguiente paso del experimento:** buscar cuántos colonos hacen falta según el suelo que haya (con 12 no entran y con 1440 sí), y repetir el criterio A con un control mejor: que el testigo cambie en el mismo sentido y a tiempo.
