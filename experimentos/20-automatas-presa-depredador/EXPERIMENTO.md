# Experimento 20: el Juego de la Vida con depredadores

**Característica:** 11, complejidad a partir de reglas simples (simplicidad → caos → orden), y de paso la 5, orden
a partir del caos ([FILOSOFIA.md](../../FILOSOFIA.md)). La idea es de Juan Luis, del 2026-12-25:
[Variantes deterministas del Juego de la Vida](../IDEAS.md#variantes-deterministas-del-juego-de-la-vida).

**Estado (2026-12-26): diseño y criterios escritos; tanda principal sin lanzar.**

**La pregunta.** Al Juego de la Vida se le añade un depredador. Sin nada de azar y con cuatro reglas, ¿salen solos el
ciclo de presa y depredador, el caos y, del caos, estructuras que nadie ha escrito?

## El modelo

No usa el motor de Ecosystems2027, que lleva azar: es un autómata propio (`js/automatas/`). Tablero cuadrado que da la
vuelta por los cuatro lados. Cada casilla está **vacía**, tiene una **presa** o tiene un **depredador**. En cada paso
todas cambian a la vez, y cada una mira solo cuántas de sus 8 vecinas son presas y cuántas son depredadores:

1. En una casilla vacía **nace** una presa si el número de presas vecinas está en `B`.
2. Una presa con `a` depredadores vecinos o más **es comida**, y su casilla pasa a ser un depredador: el depredador cría
   comiendo. Si no la comen, sigue viva si sus presas vecinas están en `S`; si no, muere.
3. Un depredador con `b` presas vecinas o más **come** y sigue vivo.
4. Si no come, aguanta `h` pasos seguidos sin comer; al siguiente, **muere de hambre**.

Son **tres estados, cuatro reglas y cinco parámetros**: dos listas (`B` y `S`) y tres números (`a`, `b`, `h`). Una regla se
escribe `B3/S23/a1/b1/h0`. Las presas de `B3/S23`, si no hay depredadores, siguen exactamente el Juego de la Vida.

El depredador que lleva `k` pasos sin comer es para la máquina un estado distinto, pero a sus vecinas les da igual.

**No hay semillas del azar en la simulación**: lo que se varía es el tablero de partida (una sopa al azar, con su
semilla) y su tamaño.

## La familia de reglas

`B` y `S` son tramos seguidos («nacen con entre 2 y 3 vecinas»): `B`, dentro de 1 a 5 (15 tramos); `S`, dentro de 0 a 6
(28 tramos); `a` y `b`, de 1 a 3; `h`, de 0 a 2. Son **11 340 reglas**. De control, las mismas 420 parejas de `B` y `S` sin
depredadores, entre ellas el Juego de la Vida, y una regla trivial en la que nace y sobrevive todo.

## Preguntas, medidas y criterios (escritos antes de la tanda principal)

**1. El mapa de la familia** (`barrido`). Cada regla, con cuatro sopas en un tablero de 128 × 128: 30 % o 10 % de
presas, 5 % de depredadores y dos semillas. Hasta que el tablero se repite (se detecta con una huella y se comprueba casilla a
casilla) o hasta 6 000 pasos. Cada sopa acaba en una de estas clases:

- según quién queda: nadie, solo presas, o las dos especies (solo depredadores no puede ser, porque morirían de hambre);
- según qué hace: quieto (periodo 1), ciclo corto (2 a 60), ciclo largo (más de 60) o sin repetirse en 6 000 pasos.

La clase de una regla es la que salga en 3 de las 4 sopas o en las 4; si no, «depende de la sopa».

**2. Convivencia.** Una regla es **rica** si en las cuatro sopas quedan las dos especies y el tablero no se ha repetido. En las
reglas que se miran a fondo, **la convivencia dura** si en `duracion` siguen las dos especies y sin repetirse a los 100 000 pasos en
las 4 sopas de 128 × 128 y las 2 de 256 × 256. (Un tablero finito y determinista acaba repitiéndose siempre; lo que se
pregunta es si lo hace en un tiempo que se pueda ver.)

**3. Oscilaciones** (`tamanos`). Tableros de lado 32 a 512; 6 sopas (3 en el de 512); 2 000 pasos sin medir y 8 192 medidos.
Del espectro de las dos poblaciones salen el periodo dominante, la *nitidez* (qué parte de la variación está a menos de un
20 % de esa frecuencia), el *desfase* (en fracciones de periodo; positivo si el depredador va detrás) y la *coherencia* entre
las dos (0 a 1). La *amplitud relativa* es la desviación típica dividida por la media. Lo mismo en 16 ventanas de 16 × 16.
**Oscilan como en Lotka-Volterra** si en 5 de las 6 sopas del tablero de 128: periodo entre 6 y 512 pasos, nitidez ≥ 0,3, coherencia
≥ 0,5, desfase entre 0 y 0,5 y amplitud relativa de la presa ≥ 5 %. El desfase de libro es un cuarto de periodo; se dirá
que lo cumple si está entre 0,15 y 0,35.
**Con el tamaño:** se ajusta amplitud ∝ 1/ladoᵅ entre 64 y 512. Si α ≥ 0,8, cada zona va a su aire, la onda se promedia y la
oscilación global es **un efecto de tablero pequeño**; si α ≤ 0,2, el tablero entero va a la vez; en medio, ni una cosa ni la otra.

**4. Caos** (`sensibilidad`). Tablero de 256, tras 2 000 pasos; se cambia una casilla y se cuentan las que difieren hasta
1 000 pasos después; 32 cambios por regla. Hay **caos** si, en la mitad o más de los cambios, la diferencia llega a la mitad de la
que hay entre dos tableros que no tienen nada que ver. La velocidad a la que se extiende sale del paso en que llega a 40 casillas.

**5. Orden** (`censo`, `construir`, `semillas`, `ondas`). Se separa el tablero en trozos sueltos (casillas ocupadas a distancia 2 o
menos van juntas) y cada trozo se pone solo en un tablero vacío. Si repite su forma, es una **figura**: fija, oscilador o,
si además se ha desplazado, nave. Es **mixta** si tiene presas y depredadores.
- *Aparece sola* si sale en el censo (12 sopas de 256 × 256, miradas en los pasos 2 000, 3 000, 4 000 y 5 000) en 2 sopas o más.
- *Se puede construir* si sale al probar todas las figuras de 4 × 3 casillas, o en toda la familia, todas las de 3 × 2.
- *Se copia* si, partiendo de ella sola, en algún paso solo hay dos o más copias exactas y separadas.
- *Dura más que sus organismos* si el organismo que más dura en ella muere antes de acabarse la figura (`vidaMaxima` finita).
- *Espirales*: puntos en los que la fase del ciclo da una vuelta entera, seguidos de un paso a otro. **Hay espirales** si la cuarta
  parte del tiempo de esos núcleos, o más, está en núcleos que duran 3 periodos locales o más, en un tablero que siga activo.

**6. Criterio de la característica 11.** Cuántas reglas y parámetros tiene el modelo, frente a cuántas clases de
comportamiento y cuántas figuras distintas aparecen solas. Se compara con el Juego de la Vida puro, medido igual.

**Las reglas que se miran a fondo** las elige `seleccion` a partir del barrido, exigiendo que se diferencien entre sí en dos cifras o
más: 12 reglas ricas **al azar** (dan la idea de lo normal), las 8 ricas que cumplen el criterio de oscilación en las cuatro sopas y
tienen más amplitud, las 6 ricas con más figuras mixtas distintas, y las 2 de los pilotos. Lo que se diga de «lo normal» sale solo de las
12 al azar.

**El punto de partida de Juan Luis**, `B3/S23` con depredadores, va aparte (`conway`): sus 27 variantes, con 10 sopas en tableros de 128 y
de 256 y hasta 20 000 pasos. ¿Hasta qué paso duran los depredadores?

## Pilotos

No cuentan como resultado. Con unas 250 reglas salteadas se vio que la convivencia es frecuente, que hay naves mixtas y que en `B3/S23`
los depredadores se extinguen pronto. Con `B3/S0123456/a3/b1/h0` y `B2/S5/a1/b3/h1` se ajustaron los pasos y los tamaños: en ellas ya se vio que
la amplitud baja al crecer el tablero y que en `B2/S5/a1/b3/h1` el tablero de 128 acaba ordenándose hacia el paso 50 000. Los umbrales de
arriba se fijaron después de ver esas dos.

## Predicciones (Claude, antes de la tanda principal)

1. Entre un tercio y dos tercios de las reglas son ricas; con `B` desde 4, casi ninguna.
2. En `B3/S23`, los depredadores desaparecen en las 27 variantes o quedan sueltos junto a figuras quietas; nunca conviven moviéndose.
3. En la mayoría de las ricas al azar el depredador va detrás de la presa, pero la oscilación global no llega al 5 % de amplitud.
4. α cercano a 1 en casi todas: no hay una onda global en un tablero grande.
5. Todas las ricas al azar son caóticas.
6. Hay naves mixtas en más de una décima parte de las reglas ricas. No aparecerá sola ninguna figura mixta que se copie.
7. Hay espirales en alguna regla de las que oscilan, y no en la mayoría de las elegidas al azar.

## Cómo repetirlo

```
bash experimentos/20-automatas-presa-depredador/lanza.sh 6      # unos 60 minutos con 6 hilos
node herramientas/automata-informe.mjs --carpeta experimentos/20-automatas-presa-depredador
```

Al ser determinista, sale lo mismo siempre, salvo el orden de las filas de los CSV, que depende de los hilos.
