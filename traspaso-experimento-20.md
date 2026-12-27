# Traspaso: experimento 20 (el Juego de la Vida con depredadores)

**Estado (27-12-2026):** terminado y documentado en la rama `experimento-20`, con `origin/main` (`5ea96f7`) juntado.
**Fusionado en `main`** el 27-12-2026, tras dos pasadas de la revisión de conclusiones. Sin revisar por Juan Luis.

- Ficha, con criterios, predicciones, resultados y hallazgos 20.1-20.5: `experimentos/20-automatas-presa-depredador/EXPERIMENTO.md`.
- Página: `automatas.html` (código en `js/automatas/`). No usa el motor; en vez de `parametros.json` lleva `modelo-propio.json`.
- Herramientas: `herramientas/automata.mjs` (mide), `automata-informe.mjs` (aplica los criterios), `automata-posterior.mjs`
  (lo mirado después de ver los datos), `automata-dibujos.mjs` (imágenes).

**Lo que no está claro:** si hay espirales en dos reglas de ciclo lento, y si hay estructuras en los tableros llenos, donde el
censo de figuras no ve nada.

**Si se sigue:** la misma regla con un poco de azar, para comparar con los modelos en los que es el azar quien mantiene la oscilación.
