# Experimento 21: la escasez de fósiles de formas transicionales

**Estado (27-12-2026):** terminado, revisado por otro agente (dos pasadas) y **fusionado en `main` y subido a GitHub** (`f1ca854`), con los 687 tests en verde. Sin revisar por ti. La ficha es
`experimentos/21-fosiles-de-transicion/EXPERIMENTO.md`.

## Conclusiones

Tu hipótesis: la presión que obliga a cambiar a una especie la hunde, y por eso la transición deja pocos fósiles y va más deprisa. Se ha probado con un tóxico que aparece el año 15 en
todo el tablero, contando todas las muertes. 180 simulaciones de 40 años.

1. **«Queda poca población y por eso hay pocos fósiles»: a medias.** En los tramos de cambio rápido solo hay bastante menos población si la presión llega de golpe: 1,77 veces menos (entre 1,21 y 1,77 según dónde empiecen las
   ventanas de tiempo; yo había predicho 2 o más). Pero mueren más deprisa, y los muertos por año son los mismos. Si el tóxico sube durante 20 años y basta con mejorar lo que ya se tiene, la especie cambia sin hundirse. Si acaba exigiendo una
   capacidad nueva, se extinguen 2 de 24 mundos medianos y 15 de 24 pequeños.
   Los fósiles escasean porque el cambio dura poco, y una parte de eso es por definición. Eso no va contra ti: durar poco es ir deprisa, que es la segunda parte de tu hipótesis.
2. **Si llega de golpe, el hundimiento tampoco deja pocos muertos** (0,84 veces los de antes), porque él mismo es una mortandad. Cuando sube hasta exigir algo nuevo son 0,61 veces, con 7 crisis: sin concluir.
3. **«Va más deprisa»: sí durante el hundimiento** (10 crisis de 10, también por generación), **pero eligiendo entre lo que ya había.** Donde nadie podía pagar el tóxico cuando llegó, la especie se extinguió (5 de 5); donde alguno podía, se
   salvó siempre (18 de 18). Hay un mundo más que se salvó sin tener a ninguno, desde un solo organismo. Este recuento lo hice después de ver los datos.
4. **Si hace falta una capacidad nueva, la consigue mejor el tablero grande:** se salvan 9 de 24 mundos pequeños y 22 de 24 medianos. Con los grandes, 6 de 6, que son pocos para añadir nada. Son tableros llenos: no
   dice nada de una población hundida, que es de lo que habla tu hipótesis.
5. **Sí sale una forma nueva que dura:** 22 de 24 mundos medianos consiguen la resistencia y siguen vivos cinco años después; los otros 2 se extinguen. Sin tóxico no sale en ninguno de 24.

**Lo que no se puede decir.** Que la rapidez se deba a que quedan pocos: la presión y la falta de población llegan a la vez. Tampoco qué pasa con subidas de entre 0 y 20 años. En el caso que exige resistencia hubo 7
crisis y había fijado un mínimo de 8, así que ahí la segunda parte queda sin concluir.

## Cómo se ha hecho

- **Regla nueva en el motor**, apagada por defecto: el año en que aparece un tóxico y los años que tarda en llegar a su coste entero. Con ella apagada, los 16 juegos de parámetros que hay ahora en `main` dan lo mismo número a número (un año cada
  una). Después de juntar `main`, ocho simulaciones de la tanda repetidas dan lo mismo que dieron (semilla 1, tres series; seis hasta el año 16 y dos hasta el 32 o 33).
- **Las medidas se fijaron antes de simular** y se corrigieron, también antes, con la revisión de otro agente. Los cambios favorecían a tu hipótesis; la ficha los cuenta en una tabla.
- En la app: selector «Experimento», grupo «Ritmo de la evolución», 21. Comprobado en un Chrome sin ventana que carga, con sus tres gráficas y sus parámetros.

## Decisiones que he tomado yo y que puedes cambiar

- Añadir la subida gradual del tóxico. El encargo solo pedía que apareciera de golpe, pero así no da tiempo a que evolucione nada nuevo.
- Quitar el ataque y la defensa de la serie principal, para que la única presión nueva sea el tóxico. Hay otra serie con ataque, de 6 semillas, que va en el mismo sentido.
- Contar todas las muertes, en vez de sortear cuáles fosilizan: las proporciones son las mismas.
- El límite entre causa «importante», «secundaria» y «despreciable» (2 y 1,25 veces). Con otro, el 1,77 cambiaría de nombre.

## Ideas que han surgido

- **Otra explicación de los huecos:** las formas de paso fueron variantes raras cuando existieron, aunque la especie fuera numerosa. Lo sugiere una comprobación secundaria; habría que medirlo a propósito.
- **Hundir la población al azar, sin tóxico**, y ver si cambia más deprisa: separa «quedan pocos» de «la presión es fuerte». Es el experimento que más aclararía la segunda parte.
- Subidas de 1, 2, 5 y 10 años, para ver dónde deja de hundirse.
- Empezar con una población toda igual, para ver cuánto depende el rescate de la variedad que ya había.
- «El paleontólogo a ciegas»: unos pocos fósiles sorteados y un método que no sepa nada más. ¿Ve un salto donde hubo un cambio gradual?

## Pendiente

- Nada del experimento en sí. Los datos crudos (76 MB, en `/tmp`) están borrados: con `lanza.sh` se rehacen iguales en unos 90 minutos. Las cifras de la ficha están en `resultados/`.
