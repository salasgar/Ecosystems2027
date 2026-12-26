# Experimento 20: el Juego de la Vida con depredadores

**Característica:** 11, complejidad a partir de reglas simples (simplicidad → caos → orden), y de paso la 5, orden
a partir del caos ([FILOSOFIA.md](../../FILOSOFIA.md)). La idea es de Juan Luis, del 2026-12-25:
[Variantes deterministas del Juego de la Vida](../IDEAS.md#variantes-deterministas-del-juego-de-la-vida).

**Estado (2026-12-26): diseño y criterios escritos y revisados; tanda principal en la cola, sin empezar.**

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

> **Se cambiaron una vez, también antes de la tanda.** La primera versión (commit 171a137) la leyó otro agente de Claude,
> que no había hecho el diseño, y encontró medidas que no decían lo que se quería decir. Se corrigieron antes de que la tanda
> empezara, sin ningún dato suyo, pero **con los pilotos ya vistos**. Qué cambió está en «La revisión», más abajo.

**1. El mapa de la familia** (`barrido`). Cada regla, con cuatro sopas en un tablero de 128 × 128: 30 % o 10 % de
presas, 5 % de depredadores y dos semillas. Hasta que el tablero se repite (se detecta con una huella y se comprueba casilla a
casilla) o hasta 6 000 pasos. Cada sopa acaba en una de estas clases:

- según quién queda: nadie, solo presas, o las dos especies (solo depredadores no puede ser, porque morirían de hambre);
- según qué hace: quieto (periodo 1), ciclo corto (2 a 60), ciclo largo (más de 60) o sin repetirse en 6 000 pasos.

La clase de una regla es la que salga en 3 de las 4 sopas o en las 4; si no, «depende de la sopa». Las partes que salgan
(«tantas reglas de cada cien») valen **solo para esta familia de tramos seguidos**, no para cualquier regla de este tipo.

**2. Convivencia.** Son dos preguntas distintas:

- **Conviven**: quedan las dos especies en las cuatro sopas, se repita el tablero o no. Si se repite con las dos vivas, la
  convivencia es para siempre, y es el único caso en que eso queda demostrado.
- **Siguen activas**: además el tablero no se ha repetido y el 1 % de las casillas o más no está como 840 pasos antes. Lo segundo
  deja fuera los tableros casi quietos que tardan en repetirse solo porque sus osciladores tienen periodos distintos: 840 es múltiplo de
  todos los periodos de 1 a 8. (No vale contar las casillas que cambian en un paso: una pradera que avanza despacio cambia poco en cada
  paso, y en los pilotos se quedaba junto al límite.) A las reglas que lo cumplen en las cuatro sopas las llamo **ricas**.

En las reglas que se miran a fondo se pregunta lo mismo a los 100 000 pasos (`duracion`), con 4 sopas de 128 × 128 y 2 de
256 × 256, y tiene que cumplirse en las seis. (Un tablero finito y determinista acaba repitiéndose siempre; lo que se
pregunta es si lo hace en un tiempo que se pueda ver.)

**3. Oscilaciones** (`tamanos`). Tableros de lado 32 a 512; 6 sopas (3 en el de 512); 2 000 pasos sin medir y 8 192 medidos.
Del espectro de las dos poblaciones salen el periodo dominante, la *nitidez* (qué parte de la variación está a menos de un
20 % de esa frecuencia), el *desfase* (en fracciones de periodo; positivo si el depredador va detrás) y la *coherencia* entre
las dos (0 a 1). La *amplitud relativa* es la desviación típica **de la parte que oscila cerca de ese periodo**, sin la deriva lenta,
dividida por la media. Lo mismo en 16 ventanas de 16 × 16 casillas.
**Oscilan como en Lotka-Volterra** si en 5 de las 6 sopas del tablero de 128: periodo entre 6 y 512 pasos, nitidez ≥ 0,3, coherencia
≥ 0,5, desfase entre 0 y 0,5 y amplitud relativa de la presa ≥ 5 %. El desfase de libro es un cuarto de periodo; se dirá
que lo cumple si está entre 0,15 y 0,35.
**Con el tamaño:** se ajusta amplitud ∝ 1/ladoᵅ entre 64 y 512, sin las sopas en las que el tablero ya se repite. Si α ≥ 0,8, cada zona
va a su aire, la onda se promedia y la oscilación global es **un efecto de tablero pequeño**; si α ≤ 0,2, el tablero entero va a la vez; en
medio, ni una cosa ni la otra.

**4. Caos** (`sensibilidad`). Tablero de 256, tras 2 000 pasos; se cambia una casilla y se cuentan las que difieren hasta
1 000 pasos después; 32 cambios por regla. Hay **caos** si, en la mitad o más de los cambios, la diferencia llega a la mitad de la
que hay entre dos tableros que no tienen nada que ver. La velocidad a la que se extiende sale del paso en que llega a 40 casillas.

**5. Orden** (`censo`, `construir`, `semillas`, `ondas`). Se separa el tablero en trozos sueltos (casillas ocupadas a distancia 2 o
menos van juntas) y cada trozo se pone solo en un tablero vacío. Si repite su forma, es una **figura**: fija, oscilador o,
si además se ha desplazado, nave. Es **mixta** si tiene presas y depredadores.

- *Aparece sola* si sale en el censo (12 sopas de 256 × 256, miradas en los pasos 2 000, 3 000, 4 000 y 5 000) en 2 sopas o más **y al
  menos el triple de veces que en los mismos tableros con las casillas barajadas**. Sin ese control, una figura de pocas casillas contaría
  aunque solo hubiera salido por casualidad.
- Se clasifican primero las formas más frecuentes. Las que quedan sin mirar se cuentan y se dicen. En un tablero denso casi todo es un solo
  trozo: ahí, «ninguna figura» quiere decir que este método no las ve, no que no las haya.
- *Se puede construir* si sale al probar todas las figuras de 4 × 3 casillas, o en toda la familia, todas las de 3 × 2.
- *Se copia* si, partiendo de ella sola, en algún paso solo hay dos o más copias exactas y separadas.
- *Dura más que sus organismos* si el organismo que más dura en ella muere antes de acabarse la figura (`vidaMaxima` finita).
- *Espirales*: se buscan los núcleos (puntos en los que la fase del ciclo da una vuelta entera alrededor), se siguen de un paso a otro y
  **se suma cuánto avanza la fase en un anillo a su alrededor**. **Hay espirales** si la cuarta parte del tiempo de esos núcleos, o más,
  está en núcleos que giran 2 vueltas o más, en un tablero activo (el 1 % o más de las casillas, distinto 840 pasos después). Que un núcleo dure no basta: una zona quieta tiene
  núcleos que duran sin que nada gire. Se miran 840 pasos: si en ellos no caben 3 periodos locales, se dirá que no se sabe.

**6. Criterio de la característica 11.** El modelo tiene cuatro reglas y cinco parámetros. **Se cumple** si salen las tres cosas, y «a medias» si
sale alguna:

1. *Simplicidad → caos*: hay caos en la mitad o más de las 12 reglas elegidas al azar.
2. *Caos → orden*: en 3 o más de esas 12 aparecen solas naves u osciladores mixtos que duran más que los organismos que los forman.
3. *Más que el punto de partida*: alguna de las reglas miradas a fondo da más naves y osciladores distintos que el Juego de la Vida medido igual.

**Las reglas que se miran a fondo** las elige `seleccion` a partir del barrido, exigiendo que se diferencien entre sí en dos cifras o
más: 12 reglas ricas **al azar** (dan la idea de lo normal), las 8 ricas de más amplitud entre las que cumplen en las cuatro sopas el criterio de
oscilación (en el barrido, con periodo de 256 pasos como mucho, porque las series son más cortas), las 6 ricas con más figuras mixtas distintas que se
mueven o laten y salen el triple que barajando, y las 2 de los pilotos. Si no hay bastantes que cumplan, son menos. Lo que se diga de «lo normal» sale
solo de las 12 al azar.

**El punto de partida de Juan Luis**, `B3/S23` con depredadores, va aparte (`conway`): sus 27 variantes, con 10 sopas en tableros de 128 y
de 256 y hasta 10 000 pasos. ¿Hasta qué paso duran los depredadores?

### La revisión: qué cambió antes de la tanda

| Qué fallaba | Qué se cambió |
|---|---|
| La amplitud contaba también la deriva lenta: un latido del 0,5 % sobre una población que deriva podía pasar por oscilación | Se mide solo la parte cercana al periodo. La total se guarda aparte |
| «Conviven» y «no se repite» eran lo mismo; y un tablero casi quieto podía parecer rico | Dos preguntas separadas, y un mínimo de casillas que ya no están como 840 pasos antes |
| El censo se cortaba en las primeras formas del tablero, no en las más frecuentes | Se cuentan todas y se clasifican por orden de frecuencia. Se dice cuántas quedan sin mirar (en el piloto, ninguna de las reglas ricas: el corte casi no actuaba) |
| Una figura podía «aparecer sola» por pura casualidad | Control con las casillas barajadas |
| Un núcleo que dura no es una espiral | Se mide el giro |
| El criterio de la característica 11 no tenía cifra | Las tres condiciones de arriba |
| Los tableros que ya se repiten entraban en el ajuste de α | Se detectan mientras se mide y se quitan |
| El desfase de las ventanas se promediaba como un número normal | Media circular |

## Pilotos

No cuentan como resultado. Con unas 250 reglas salteadas se vio que la convivencia es frecuente, que hay naves mixtas y que en `B3/S23`
los depredadores se extinguen pronto. Con `B3/S0123456/a3/b1/h0` y `B2/S5/a1/b3/h1` se ajustaron los pasos y los tamaños: en ellas ya se vio que
la amplitud baja al crecer el tablero y que en `B2/S5/a1/b3/h1` el tablero de 128 acaba ordenándose hacia el paso 50 000. Los umbrales de
arriba se fijaron después de ver esas dos. Tras la revisión se repitió el piloto de las reglas salteadas para probar el código corregido: de 48 ricas,
solo una pasa el criterio de oscilación con la amplitud bien medida.

## Predicciones (Claude, antes de la tanda principal)

Son las de la primera versión, sin tocar; las palabras tienen el significado corregido de arriba.

1. Entre un tercio y dos tercios de las reglas son ricas; con `B` desde 4, casi ninguna.
2. En `B3/S23`, los depredadores desaparecen en las 27 variantes o quedan sueltos junto a figuras quietas; nunca conviven moviéndose.
3. En la mayoría de las ricas al azar el depredador va detrás de la presa, pero la oscilación global no llega al 5 % de amplitud.
4. α cercano a 1 en casi todas: no hay una onda global en un tablero grande.
5. Todas las ricas al azar son caóticas.
6. Hay naves mixtas en más de una décima parte de las reglas ricas. No aparecerá sola ninguna figura mixta que se copie.
7. Hay espirales en alguna regla de las que oscilan, y no en la mayoría de las elegidas al azar.

## Cómo repetirlo

```
bash experimentos/20-automatas-presa-depredador/lanza.sh 6      # unos 80 minutos con 6 hilos
node herramientas/automata-informe.mjs --carpeta experimentos/20-automatas-presa-depredador
```

Al ser determinista, sale lo mismo siempre, salvo el orden de las filas de los CSV, que depende de los hilos.
