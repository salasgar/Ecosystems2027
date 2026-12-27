# Traspaso: experimento 23 (sexo en el cromosoma)

**Estado (27-12-2026):** terminado, revisado (dos pasadas) y **fusionado en `main`**. Sin revisar por Juan Luis.

**Añadido después de fusionar:** la cuenta de variantes buenas que compiten a la vez (`exp23-variantes`), analizada y en la ficha.

- Ficha, criterios y resultados: `experimentos/23-sexo-en-el-cromosoma/EXPERIMENTO.md`. Órdenes, al final.
- Motor: `js/motor/sexo.js` y `js/motor/ambiente.js`; enganches en `ciclo.js`, `cromosoma.js`, `mundo.js` y `serializar.js`.
  Todo apagado por defecto.
- Herramientas: `sexo-cromosoma.mjs` (simula), `analizar-sexo.mjs`, `cruces-laboratorio.mjs`, `analizar-variantes.mjs` y
  `graficas-sexo.mjs`.
- Al juntar `main`: la secuencia del gen del sexo tiene que seguir siendo `21040013310121002` (hay un test). Si cambia, las series con
  `sexo = gen` dejan de repetirse.

**Sin arreglar, sin efecto hoy:** `genesLeidos[].secuencia` se queda con la secuencia vieja al cambiar el ambiente (nadie la lee), y la app no avisa de que
`sexo = gen` y `umbralCromosoma` se estorban.

**Siguiente paso:** ninguno pendiente. Las ideas para seguir están en «Lo que queda para después» de la ficha y en IDEAS (f).
