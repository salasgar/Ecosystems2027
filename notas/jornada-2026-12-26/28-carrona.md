# Experimento 28: carroña. ¿Abre un oficio nuevo?

**Estado (26-12, 21:35):** diseño, motor, tests y herramientas comiteados en la rama `experimento-28` (último commit, `8e1db8f`), ya corregidos tras una revisión independiente. Son 17 series de 10
años, unas dos horas, en dos tandas de la cola: `exp28-principal` (tope de 120 minutos) y `exp28-principal-2` (75), que sigue donde se quede la primera. No han empezado. Todavía no hay resultados, solo pilotos.
A partir del lunes 28 a las 13:30 no empieza ninguna serie.

## Qué se ha hecho

- **La regla** (`js/motor/carrona.js`, apagada por defecto): quien muere deja energía en su casilla, que se va descomponiendo. Comerla es una cifra más del reparto de 100 unidades,
  junto a la fotosíntesis, el ataque y la defensa. Nadie es carroñero de antemano: es tu idea de que la proporción entre cazar y comer carroña sea un gen.
- **La ficha**, con preguntas, criterios con sus cifras y predicciones, está en `experimentos/28-carrona/EXPERIMENTO.md`, comiteada antes de la tanda y después de los pilotos.
- **De quién es la carroña.** El motor apunta si lo que come cada uno es de presas suyas, de presas de otros o de muertos por su cuenta. Son solo anotaciones: no cambian nada.
- **Comprobado:** pasan los 501 tests, 13 de ellos nuevos. Con la regla apagada, los archivos de parámetros de los experimentos anteriores y el mundo de este dan lo mismo que
  `origin/main`, número a número (tres semillas, tablero de 32 × 16, medio año). Con ella encendida, dos pilotos repetidos con las anotaciones dan lo mismo que sin ellas. El análisis lo he
  probado con pilotos repetidos para completar series.
- **Sin comprobar:** el guion de la tanda solo lo he ensayado en seco. No he abierto la app. No está aún en el selector ni tiene descripción.

## Conclusiones

Ninguna todavía. En los pilotos, de 2 a 5 años y con **una a tres semillas** por caso:

- **Lo normal es que la carroña la coma todo el mundo un poco.** Solo salen dos grupos separados si especializarse compensa mucho y la carroña dura días. Entonces un 10 % de la población vive
  sobre todo de ella, y aparece también en un mundo que ya había evolucionado sin carroña.
- **Ese carroñero también caza.** Es el 10 % de la población y hace el 40 % de las capturas. Pero de su energía, dos tercios es carroña que no mató él, y solo un 10 % la de sus propias presas. Eso sí: casi la mitad de lo que come
  lo mataron otros carroñeros como él.
- **Depende del cuerpo de 30 unidades que he añadido.** Sin él no salen dos grupos.
- **Sin ataques** sale un solo grupo que come de todo, pero parece que es porque hay más carroña: con la misma, y en un solo piloto, salen dos grupos: plantas, y plantas que además comen carroña. Ninguno vive de ella.

**Ojo con el alcance:** esa ventaja por especializarse está puesta en las reglas. Por eso la tanda la gradúa, e incluye la regla sin ella.

## Decisiones que he tomado yo y que puedes cambiar

- **El muerto deja, además de su reserva, un cuerpo de 30 unidades**, que es lo que ya costaba criarlo, así que no se crea energía. Solo con la reserva había muy poca carroña. Alternativa: sin cuerpo (hay una serie con 12 semillas para eso).
- **Quien caza gana lo mismo que antes** y la carroña es lo que hoy se perdía. Alternativa: que el cazador coma del cadáver como los demás.
- **Cuánto compensa especializarse es un parámetro**, igual para todos. Alternativa: dejarlo siempre en reparto proporcional.
- **La base es la que daba dos grupos en los pilotos**, porque sin ellos no se puede preguntar por el oficio. Lo fácil o difícil que es encontrarlos lo dirán las otras series.
- **Se prueba una casilla vecina al azar**, sin olerla ni ir hacia ella.

## Qué ha cambiado la revisión

Está en `revisiones/diseno-28.md`. He aceptado los seis puntos serios:

- «Es un oficio» solo cuenta ya la carroña que no es de presas propias. Antes, un cazador que se acabara sus presas habría pasado por carroñero.
- La ficha dice que en esta base casi nadie vive de cazar: el carroñero se compara con los que viven de la luz.
- Hay una serie nueva sin ataques y con la misma carroña, y es la que contesta si hace falta quien ataque.
- La serie de exponente 2,5 sustituye a la de 1,5. La del cuerpo pasa a 12 semillas y corre antes.
- La ficha separa las predicciones de verdad de lo que solo repite lo visto en los pilotos.
- El tiempo estaba mal calculado: van dos tandas.

Lo que he dejado como estaba, y por qué:

- **El umbral del 10 % en la pregunta 6**, aunque coincide casi con los pilotos. Moverlo después de verlos sería elegir la respuesta. La ficha avisa de que lo que importa es la cifra.
- **Que hagan falta 10 mundos de 12 para decir que sí.** Es exigente, y puede salir «no concluyente» con un efecto real. Prefiero eso a un sí por azar; se dan también los mundos que tuvieron los dos grupos y los perdieron.
- **La comprobación con `nada`**, aunque no sea un control de azar. Ahora la ficha lo dice.

## Cambio del 27, antes de la tanda

Al leer mejor los antecedentes (`bibliografia-pendientes.md`, apartado 7):

- **Que casi todos coman un poco de carroña es lo esperable**, y que salga un especialista cuando especializarse compensa mucho, también. Lo que puede aportar el 28 es a partir de qué valor, y si el especialista sigue cazando.
- **La tanda guarda ahora qué parte de su energía saca de la carroña cada organismo**, y un criterio nuevo (3c) distingue «especialistas aparte» de «todos comen un poco». En un piloto de cada, sin ventaja por especializarse
  el 89 % come un poco; con mucha ventaja, el 92 % no la prueba apenas y el 6 % vive de ella.
- **Una cuenta dice si un carroñero puro podría vivir en cada serie.** Sin el cuerpo de 30 no podría: no hay comida bastante. Eso explicaría por qué el resultado depende de él.
- **Falta leer a Yoshida (2026)**, que puede ser lo más parecido y no tiene copia abierta. Hasta entonces, no se puede decir que el 28 sea nuevo.
- No mido el tiempo entre comidas, que también proponía la lectura: obligaría a tocar el motor.

## Ideas que han surgido

- Que el alcance o la movilidad evolucionen: en la naturaleza, los que viven solo de carroña son los que recorren mucho terreno gastando poco, como los buitres.
- Que comer carroña pueda contagiar algo (enlaza con el experimento 24).
- Un mapa de la carroña en la app.

## Pendiente

- Analizar las dos tandas cuando acaben.
- Leer a Yoshida (2026); haría falta una biblioteca.
- Al fusionar, y no antes: `luzDe` pasa a `luzGanada`, y los clones copian `carronero` (`ensayo-fusion.md`).
- Después: selector, descripción en la app, README, HALLAZGOS, traspaso y fusión. Habrá conflictos con los experimentos 23 a 27, porque todos tocan `ciclo.js`, `mundo.js`, `parametros.js` y `serializar.js`.
