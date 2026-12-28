# Experimento 23: reproducción sexual con recombinación en el cromosoma

**Estado (27-12):** terminado, revisado en dos pasadas y **fusionado y subido a `main`**. La tanda principal acabó entera (512 simulaciones: 32 series de 16 semillas). La medida añadida (`exp23-variantes`, 16 semillas) está analizada, vista por el revisor y también subida.

## Conclusiones

Todas con 16 semillas, una sola tabla del código y un tablero de 64 × 32. «±» es un error típico.

- **Si la pareja puede ser cualquier vecino, el gen del sexo desaparece**, aunque el sexo sea gratis. Entrega medio cromosoma a quien no hace lo mismo por él. Ya se conocía en los libros.
- **Si los dos tienen que querer, a los 4 años el gen no se distingue del azar** cuando el sexo es gratis o cuesta 50, y se pierde cuando cuesta 200. Con 100 se pierde en el ambiente estable; en el que cambia, justo en el límite del criterio, aunque a los 2 años la pérdida es clara. Con 50 también iba perdiendo a los 2 años en el que cambia. No se ha visto que se seleccione en ningún caso.
- **No se ha visto que dependa del ambiente.** Con uno que cambia cada año le va algo mejor (+0,17 ± 0,10), pero no pasa el criterio. No es concluyente.
- **Mezclar genes sirve, pero tener pareja estorba casi lo mismo.** Mezclar sube los niveles 1,34 ± 0,21; heredar de un vecino al azar los baja 1,50 ± 0,26. En total, con el ambiente que cambia no se ha visto que el sexo acelere la adaptación (−0,16 ± 0,15); en el estable y en el rápido, los niveles bajan (−0,74 ± 0,09 y −0,33 ± 0,11). La pareja, tomada al azar, sale algo peor que quien cría (−0,30 ± 0,01), pero no se ha medido cuánto del freno viene de ahí.
- **No es que faltara qué juntar** (medida añadida; la regla para leerla se comiteó 72 s después de acabar la tanda; que fuera antes de abrir los datos es mi palabra). Sin sexo hay letras buenas compitiendo en el 76 % de las muestras. Mezclar las junta, pero no se ha visto que lleguen antes al 95 % de los organismos; con un corte del 50 %, mezclando suben más letras que sin mezclar (+0,14 ± 0,04 al año).
- **Dos poblaciones de origen distinto se cruzan mal**, porque a cada una los genes le salieron en otro sitio: el 23 % de las crías es inviable. En contacto, el intercambio baja a la mitad o menos, pero no se corta: no son dos especies. No se ha probado si dos poblaciones que vienen de una misma llegan a eso.

**Pista, vista después de tener los datos:** sin sexo, 3 semillas de 16 se quedaron en un callejón (los dos genes compartiendo letras y uno a medias); con sexo, ninguna. Son pocas para saberlo.

## Lo que hay que mirar con cuidado

- El criterio de «hay barrera» se cumple: 0,48 tal como se fijó, con el límite en 0,5. La revisión vio que la medida tenía un suelo falso en 6 semillas; quitándolo sale 0,36 (0,25 a 0,48). Pero entre los que conservan alguna marca sale 0,66-0,69, así que no hablo de especies.
- El gen del sexo se estropea solo por las mutaciones, a la mitad en unos dos años: la competencia dura menos de lo que parece.
- Fallaron parte de las predicciones 2, 3, 5 y 6. La ficha las repasa una a una.

## Decisiones que he tomado yo y que puedes cambiar

- Además de «la pareja es cualquier vecino», hay una opción en la que la pareja también tiene que querer. Alternativa: dejar solo la primera, que tapa todo lo demás.
- El ambiente cambia cambiando letras de las secuencias que dan nivel a los dos genes. Alternativa: que cambien la luz o un tóxico.
- Para saber si el sexo se selecciona, compiten dos mitades de una población ya adaptada. Alternativa: esperar a que el gen aparezca solo (también se probó: en 20 años no aparece).
- El control sin mezcla, en el que la cría lleva entero el cromosoma de uno de los dos. Sin él no se habría visto lo de mezclar.
- Después de la tanda: las series que empiezan desde cero se comparan como independientes, y se añade la cuenta de variantes que compiten a la vez.

## Ideas que han surgido

- **Que la pareja no sea cualquiera**: que haya tenido que reunir energía, o elegir entre varias la que más tenga. Es la prueba directa de lo que más estorba, y lleva a la atracción sexual.
- ¿Saca el sexo de los callejones? Partir de genes ya solapados, como en el 18.
- Que se pueda rechazar a una pareja muy distinta: ¿se corta del todo el intercambio entre dos poblaciones con los genes en otros sitios? Y partir una población en dos y ver si se separan solas.
- Ambientes que cambien por zonas y a destiempo; empezar con el gen en el 5 % y en el 95 %.

## Comprobaciones

- `npm test`: 687 de 687 en lo que se ha subido (`b4c2eeb`).
- Tras juntar el experimento 21 (`f1ca854`): las 15 fichas anteriores y las mismas 12 configuraciones de la tanda siguen dando lo mismo.
- Con las opciones apagadas, las 15 fichas anteriores dan lo mismo que `origin/main` (714739a): semillas 7 y 9, un año, huella de todo el estado.
- Después de juntar `main`, 12 configuraciones de la tanda dan lo mismo que en la tanda, campo a campo: una semilla cada una, uno o dos años.
- Al juntar: aplicados G2, G3 y G4 del ensayo, y además el gen del sexo sigue la regla de las copias que se suman (`copiasGen`). El test que escribí primero para G3 no lo detectaba; el que hay ahora falla si se quita el arreglo.
- No he abierto la app en un navegador; la descripción y las gráficas, sí, en Chrome sin ventana.

## Pendiente

1. Borrar los datos `/tmp/eco-cola/exp23-*` cuando ya no hagan falta. `exp23-estados` (28 MB) hace falta para repetir `cruces-laboratorio.mjs`; sin él habría que repetir las series `origen-*`.
