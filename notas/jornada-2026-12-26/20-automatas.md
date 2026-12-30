# Experimento 20: el Juego de la Vida con depredadores

**Estado (27-12):** terminado, **fusionado en `main` y subido a GitHub** (commit 714739a), tras dos pasadas de la revisión de conclusiones. Sin revisar por Juan Luis.

## Qué se ha hecho

- La tanda `exp20-principal` corrió entera: 52 minutos, 61 010 tareas, ninguna de menos.
- Criterios y predicciones del commit 830caaa, aplicados sin cambios. Lo mirado después de ver los datos va aparte, en
  `resultados/posterior.txt`, y marcado como posterior en la ficha.
- Ficha, hallazgos 20.1-20.5, README, IDEAS, descripción, ejemplos de la página, traspaso (en el worktree).
- `npm test` después de juntar main: 649 de 649. Los 12 `parametros.json` que había en main (8e9a83e) dan lo mismo con su motor y con el de la rama
  (tablero de 32 × 16, 1 año, 2 semillas, todos los campos del mundo): 0 distintos. Repetido antes de subir frente a 5ea96f7,
  con el 18 ya dentro: 15 archivos de parámetros, 0 campos distintos.
- Página probada en Chrome sin ventana: botones, los 11 ejemplos, dibujo con ratón (poner y borrar), regla mala, enlaces con paso y con figura, ancho de móvil.
  `index.html` arranca igual que el de main.
- La revisión de conclusiones (`revisiones/conclusiones-20.md`) pidió seis correcciones de texto. Aplicadas las seis y las observaciones menores; ninguna rechazada. Para
  la 1 y la 2 he añadido dos análisis posteriores (tamaño de la nave por regla y búsqueda de copias) y para la 3 y la 4, las cuentas de probabilidad (apartados D, G y H de `posterior.txt`).

## Conclusiones

Medido (4 sopas por regla en la familia; en las 28 a fondo, de 4 a 12 según la medida):

- Conviven sin pararse ni repetirse 3 919 de 11 340 reglas (34,6 %).
- Caos en 11 de las 12 elegidas al azar.
- Oscilan con el depredador cerca de un cuarto de ciclo detrás 5 de las 8 elegidas por eso; ninguna de las 12 al azar. La oscilación del tablero entero se borra al crecer
  (α de 0,87 a 1,13), que es lo esperable y no un hallazgo.
- Naves de presas y depredadores que salgan solas, vistas en 2 de las 12 al azar. Hacían falta 3: **la característica 11 queda a medias**. En las otras 10 el censo casi no ve nada.
- Ninguna espiral en 26 reglas; en 2 no se sabe.
- En `B3/S23`, 540 sopas: los depredadores desaparecen en 478 y en 62 quedan de 1 a 9, quietos. Una sola densidad de partida.
- Predicciones: acertadas la 1 (por poco), la 2, la 3 y la 4; fallada la 5; la 7, fallada en su primera parte. De la 6, la primera parte acertada por poco y la segunda no la comprobó la tanda.

Posterior a los datos: dos presas en columna con los depredadores detrás son una nave exactamente cuando `B` empieza en 2 y `a` es 1 o 2 (2 016 reglas, comprobadas una a una, y con una
explicación de por qué); mide de 4 a 10 casillas según `b` y `h`. No se ha visto copiarse ninguna de 3 025 formas mixtas sueltas (1 073 se dejaron de seguir al llegar al borde). En el 64 % de las ricas las presas solas tampoco se repetían (no se midió si es caos).

Hipótesis, sin medir: que un poco de azar haga crecer la oscilación.

## Lo que debería mirar el revisor

- La condición 2 de la característica 11 depende mucho del sorteo: 10 de las 12 reglas tienen `B` desde 1, donde casi nunca hay figuras sueltas que mirar. El «no» se
  mantiene, y se dice. (El revisor añade que era lo esperable: 1,3-2,1 reglas de 12.)
- La predicción 6 no decía cómo contar las naves en toda la familia. Con la definición de la ficha sale 10,8 %; contando cualquier aparición, 17,2 %.
- Bibliografía: he abierto Yang (2002), que ya hizo un Juego de la Vida con cadena alimentaria (una sola regla, distinta), y el informe de Liao (2021), que no
  trata de presas y depredadores. No estaba el primero en `bibliografia.md`. La novedad queda en «no he encontrado».

## Decisiones que he tomado yo y que puedes cambiar

- La familia de reglas son tramos seguidos de B y S (11 340 reglas). La alternativa es probar todas las listas posibles, que
  son más de cien mil parejas de B y S.
- En una casilla vacía, los depredadores vecinos no estorban a que nazca una presa. La alternativa es que sí estorben.
- Presas en azul y depredadores en naranja, para que se distingan sin ver bien el rojo y el verde.
- Un experimento que no usa el motor lleva `modelo-propio.json` en vez de `parametros.json`, y el test lo comprueba.
- El selector de la app no lo lista: lleva debajo un enlace a `automatas.html`, que enseña la descripción bajo el tablero.
- No he tocado FILOSOFIA.md.

## Ideas que han surgido

- La misma regla con un poco de azar, para comparar con Lugo y McKane.
- Que la regla de cada organismo se herede y mute.
- Qué dejan los choques de naves.
- Una medida de estructura que sirva en un tablero lleno.

## Pendiente

Nada del experimento. Queda que Juan Luis revise los hallazgos 20.1-20.5 y las decisiones de arriba.

Aviso aparte: `herramientas/servir.py` corta conexiones cuando Chrome pide muchos módulos a la vez, y entonces `index.html` no arranca. Pasa igual en main; no lo he tocado.
