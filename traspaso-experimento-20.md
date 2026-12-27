# Traspaso: experimento 20 (el Juego de la Vida con depredadores)

**Estado (27-12-2026):** terminado y documentado en la rama `experimento-20`, con `origin/main` (`5ea96f7`) juntado.
**Sin fusionar en `main` ni subir:** la revisión de conclusiones pidió seis correcciones de texto, ya hechas; falta su segunda pasada.

- Ficha, con criterios, predicciones, resultados y hallazgos 20.1-20.5: `experimentos/20-automatas-presa-depredador/EXPERIMENTO.md`.
- Página: `automatas.html` (código en `js/automatas/`). No usa el motor; en vez de `parametros.json` lleva `modelo-propio.json`.
- Herramientas: `herramientas/automata.mjs` (mide), `automata-informe.mjs` (aplica los criterios), `automata-posterior.mjs`
  (lo mirado después de ver los datos), `automata-dibujos.mjs` (imágenes).

**Lo que no está claro:** si hay espirales en dos reglas de ciclo lento, y si hay estructuras en los tableros llenos, donde el
censo de figuras no ve nada.

**Siguiente paso:** segunda pasada del revisor; después, fusión (turno con `cola.sh --tomar-fusion exp20`). Los enlaces de la página a la ficha
apuntan a `main` en GitHub: no funcionan hasta que se suba.

**Si se sigue:** la misma regla con un poco de azar, para comparar con los modelos en los que es el azar quien mantiene la oscilación.
