# Revisión del diseño del experimento 31 (tamaño, superficie y volumen)

26-12-2026, 22:10. Revisado: rama `experimento-31`, commits 0bacb70, d57b04e y 401e530, contra `origin/main` local (3cd49dd).

**Veredicto: la tanda puede correr tal cual (series, semillas y lo que se guarda están bien). Antes de mirar datos conviene corregir tres reglas del análisis y tres frases de la ficha.** No hay que sacarla de la cola.

## La cuenta, rehecha por mi cuenta antes de leer la del autor
Con muerte *d* igual para todos, un tamaño crece a ritmo r = λ − d, donde e^(−λT₁) + e^(−λT₂) = 1 (T₁, hasta la primera cría; T₂, entre crías). *d* solo resta: gana el T más corto, haya la muerte que haya. **El criterio K/P es el correcto** y las raíces coinciden: 1; 1,43; 0,626; 0,435; 2,56; 1,33; 1; 1,59. Hice además un modelo propio, sin espacio, con almacén, espera de hueco y mutación. Media geométrica esperada / s\*: base 0,99; gasto-0.125 1,02; gasto-1 0,98; gasto-1.5 0,97; unico-b2.5 0,96; b3 0,97; b4 0,97; muerte-* 0,98-0,99; todo-al-cuadrado 1,03; almacen-10 0,98; `despensa` 1,09 (primera cría: 1,11). Pendiente esperada, 1,00 [0,96; 1,04]. Todo cabe en los criterios.

## Problemas serios (todos de análisis o de ficha; ninguno cambia la tanda)
1. **(c) puede dar «VALE» con los dos arranques sin converger** (`tamano-analisis.mjs:105-108`: junta los dos arranques y no mira `dif`). Con datos sintéticos (pequeños un 10 % por debajo de lo esperado, grandes un 10 % por encima, ruido 0,02), (c) da «VALE» en 197 de 200 y (a) da «NO» en 200 de 200. Es la lección 2. *Arreglo:* para «acierta», exigir además que el intervalo de cada arranque quepa en 0,90-1,10, o que el de la diferencia quepa en ±0,10.
2. **Dos veredictos salen por falta de precisión** (líneas 128 y 129; ficha, línea 162). Con ruido 0,3 entre semillas, (c) da «vale en parte» en 200 de 200, con 0 aciertos en 197 y sin que eso diga nada; y «rival descartada: NO» sale solo porque el intervalo es ancho (28 de 200; con ruido 0,8, 166). *Arreglo:* «vale en parte» solo si alguna acierta y alguna falla; si no, «no concluyente». Rival «NO» solo si su intervalo incluye o supera lo que ella predice y además es estrecho; si no, «no concluyente». Con el ruido que espero (≤ 0,05) no se daría, pero hay que fijarlo antes de ver datos.
3. **Un «acierta» dice menos de lo que parece; hay que escribirlo en la ficha.** En las series sin caza, *s* entra en la demografía solo por T(s) y por la parte de reserva con que nace la cría. Por eso la mortalidad casi no puede mover el óptimo: que `muerte-*` dé 1 es una comprobación del motor, no un hallazgo sobre la competencia. Y solo **2 de las 7** series que deciden separan la cuenta de la rival: `base` (1 frente a 1,33) y `gasto-0.125` (1,43 frente a 5,33). En las tres `unico-*` son iguales por construcción; en `gasto-1.5` difieren un 2 % y en `gasto-1`, un 6 %. «Aciertan 6 de 7» no es, por sí solo, prueba a favor de K/P. *Arreglo:* decirlo junto a (c) y dar aparte el resultado de esas dos y el de `despensa` (1 frente a 1,11), la otra que distingue entre cuentas.
4. **El control y «sin freno»: el texto promete más de lo que se mide.**
   - `todo-al-cubo`: T = 20 + 40/s³ baja siempre, pero vale 21,5 en s = 3, 20,3 en 5 y 20,01 en 14. Desde 5-6 casi no hay selección: lo que sigue subiendo es sobre todo mutación con una pared por abajo. El criterio (> 2) es bueno; «sube sin techo» debe quedar en «no hay óptimo, y la selección se apaga». No hay tope numérico ni del motor. Conviene poner al lado el testigo (en el piloto, de 0,50 a 0,63, frente a 14 del tamaño).
   - `sin-coste-fijo`: el motor permite una cría por ciclo como mucho. Por debajo de s ≈ 0,1, T < 1 ciclo y el tamaño deja de contar. El piloto ya está ahí (0,043). «Baja sin freno» debe ser «baja hasta donde deja el ciclo».
   - Ficha, líneas 156-157: el óptimo necesita también el **coste fijo** (lo dice su propia consecuencia 3). La frase debe ser «se debe a que lo que gana crece menos que lo que gasta, junto con un coste fijo por cría».

## ¿Se comiteó antes la predicción?
Sí. Los 17 valores están en 0bacb70 (21:43:35) y no cambian después: d57b04e solo aclara una frase y 401e530 solo añade dos filas. `tamano.js` se creó a las 21:44:24 y el primer piloto es de las 21:49:33, dos segundos después de d57b04e. `almacen-10` y `caza-0.064` tienen su predicción escrita antes de correr y están marcadas como posteriores. Los criterios no se tocaron. El «con mutación» de `almacen-10` en `prediccion.csv` (0,974) no cuenta el almacén: es el mismo número que `muerte-0.0005`; la ficha hace bien en poner «—».
Los pilotos «a menos de un 7 %» cubren **tres valores distintos de s\*** (1; 1,43; 0,435), una semilla cada uno, más 1,33 de la caza. El de `base` es de medio año y aún subía (0,90 → 0,99).

## Observaciones menores
- **No es circular por el arranque**: s\* = 1 es una elección de unidades, se sale de 0,3 y 1,8, y las predicciones van de 0,435 a 2,56. `gasto-1.5/g` (0,6) y `unico-b4/g` (1,27) salen cerca, pero el límite de vida no deja más.
- **Potencia**: con ruido 0,02, 7 aciertos de 7 en 200 de 200; con 0,05, 6 o 7. La más justa es `unico-b2.5` (esperado 0,945-0,96; límite 0,90).
- **(a).4 pasa casi seguro**: el testigo no tiene freno y su varianza crece con el tiempo. No estorba, pero no es una prueba exigente.
- **Presupuesto**: rehecho con los segundos de cada piloto, 198 min de un hilo, 33 con seis. Cuadra. El orden es bueno. Como van por rondas y hacen falta 8 de 8, un corte dentro del bloque 2 deja sus seis series en «no concluyente»; se arregla relanzando.
- **La cola**: el 31 es el último de los 27 turnos, con 56 h de topes delante o suyas, y quedan 39 h hasta `HASTA`. Puede que no llegue a correr. Si empieza pasada la hora, no simula y escribe un informe vacío.
- `lanza.sh`, leído entero: corte, `HASTA`, reanudación y escritura atómica están bien, y la orden con la que llama a `tamano.mjs` es la de los pilotos. Si se cambia un parámetro con la tanda empezada, hay que vaciar `CRUDOS`: lo ya hecho no se repite. Una simulación con error no se reintenta y deja su serie en 7: mirar «ERROR» en la salida y relanzar.
- `crudos.tar.gz` «no va a git», pero no está en `.gitignore`: cuidado con `git add -A`.
- `tamano-analisis.mjs`, `resumen.csv`: una extinta antes de la mitad saldría con tamaño 1 (`Math.exp(null)`), justo lo predicho. Dejarlo vacío.
- Ficha, línea 134: «pasó de 0,5 a 17» no cuadra con el piloto guardado: 14,1 al final y 12,6 de media en la segunda mitad. `pilotos.csv` no dice los años de cada uno.

## Comprobado y bien
- Regla apagada: ramas `conCuerpo` sin gasto de azar; la comparación del autor (10 juegos de parámetros × 3 semillas, resumen criptográfico del estado) da todo igual. La he leído, no repetido.
- Que capacidad, umbral y reserva salgan del tamaño no quita nada a la pregunta: deja un solo gen que seleccionar. Limita el alcance («con almacén de 1,2 crías») y `almacen-10` lo cubre.
- Lección 12: arranques y series se tratan como muestras independientes (Welch). Lección 13: se guarda interior y polos por separado.
- Extintas e incompletas dan «no concluyente»; la caza está bien aislada (`caza-0` capta lo mismo que la base).

**No comprobado:** no he lanzado simulaciones ni `npm test`. El ruido real entre semillas a 6 años es una suposición (≤ 0,05), y mi modelo no tiene espacio. Guiones: `/private/tmp/claude-501/s/779390949202/scratchpad/revisor31/` (`modelo.mjs`, `sint.mjs`).
