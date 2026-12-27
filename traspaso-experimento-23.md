# Traspaso: experimento 23 (sexo en el cromosoma)

**Estado (27-12-2026):** tanda principal terminada (512 simulaciones), analizada y documentada en la rama `experimento-23`,
con `origin/main` (`714739a`) juntado. **Sin fusionar en `main` ni subir:** faltan la revisión de las conclusiones y la del parche.

**En marcha:** la tanda `exp23-variantes` (cola de la jornada; unos 16 minutos cuando le toque). Cuenta cuántas variantes buenas
compiten a la vez. Corre desde `/tmp/exp23-variantes-codigo` y escribe en `/tmp/eco-cola/exp23-variantes`.

- Ficha, criterios y resultados: `experimentos/23-sexo-en-el-cromosoma/EXPERIMENTO.md`. Órdenes, al final.
- Motor: `js/motor/sexo.js` y `js/motor/ambiente.js`; enganches en `ciclo.js`, `cromosoma.js`, `mundo.js` y `serializar.js`.
  Todo apagado por defecto.
- Herramientas: `sexo-cromosoma.mjs` (simula), `analizar-sexo.mjs`, `cruces-laboratorio.mjs`, `analizar-variantes.mjs` y
  `graficas-sexo.mjs`.
- Al juntar `main`: la secuencia del gen del sexo tiene que seguir siendo `21040013310121002` (hay un test). Si cambia, las series con
  `sexo = gen` dejan de repetirse.

**Siguiente paso:** al acabar `exp23-variantes`, `node herramientas/analizar-variantes.mjs`, que además comprueba que los mundos son los
de la tanda, y pasar el resultado al apartado «Lo que falta por medir» de la ficha. Después, revisión y fusión.
