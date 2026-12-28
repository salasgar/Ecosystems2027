# Experimento 28: carroña. ¿Abre un oficio nuevo?

**Estado (28-12, 17:29):** tanda hecha (17 series, 186 simulaciones, 69 minutos) y analizada. Otro agente ha revisado las conclusiones dos veces y sus cambios están hechos. **Fusionado en `main` y subido (`67be694`).** Sin revisar por ti.

## Qué se ha hecho

- **La regla** (`js/motor/carrona.js`, apagada por defecto): quien muere deja energía en su casilla, que se va descomponiendo. Comerla es una cifra más del reparto de 100 unidades,
  junto a la fotosíntesis, el ataque y la defensa. Nadie es carroñero de antemano: es tu idea de que la proporción entre cazar y comer carroña sea un gen.
- **La ficha**, con preguntas, criterios con sus cifras y predicciones, está en `experimentos/28-carrona/EXPERIMENTO.md`, comiteada antes de la tanda y después de los pilotos.
- **De quién es la carroña.** El motor apunta si lo que come cada uno es de presas suyas, de presas de otros o de muertos por su cuenta. Son solo anotaciones: no cambian nada.
- **Comprobado:** pasan los 914 tests. Con la regla apagada, las 23 fichas de `main` dan lo mismo que `main`, número a número (dos semillas, tablero de 32 × 16, 100 días). Con ella encendida, un mundo del año 10 de cada una de las 17 series, seguido 40 días, da lo mismo que con
  el código de la tanda, y diez simulaciones se repiten desde cero en sus primeros años (siete, antes de juntar el experimento 26, y tres, después; las diez, antes de juntar el 29). El análisis lo he repetido con un programa aparte y coincide.
- **En la app:** está en el selector, con su descripción y dos colores nuevos del mapa (la cifra carroñera de cada uno y la carroña de cada casilla). Al pulsar un organismo se ve de qué ha vivido. La he abierto y se ve bien.

## Conclusiones

Lo medido, con 12 mundos en cada caso si no se dice otra cosa:

- **Si especializarse compensa poco o nada y hay bastante carroña, la mayoría come un poco:** el 89 % con exponente 1 y el 67 % con 2. Hay un solo grupo en los 12 mundos. Con 2,5 no se sabe: dos grupos en 7 de 12.
- **Si compensa mucho (exponente 3) y la carroña dura días, sale un grupo aparte en los 12 mundos.** Es el 8,8 % de la población y saca el 66 % de su energía de muertos que no ha matado él.
- **Pero sigue siendo cazador.** Hace el 38 % de las capturas, y solo el 42 % de su energía sale de muertos que no mató nadie de su grupo. De los del grupo, el 96 % saca de la carroña más de la mitad de su energía, y uno de cada cinco, casi toda.
- **Hace falta mucha carroña.** Si se pierde el doble de deprisa, si queda la mitad o si no hay cuerpo de 30, el grupo no se mantiene en ningún mundo.
- **Aparece también si la carroña llega tarde** (12 de 12), y si se quita desaparece antes de 20 días.
- **Dos preguntas sin decidir:** si hace falta que alguien ataque (dos grupos en 7 de 12, pero serían 0 o 12 según lo hondo que se pida el hueco entre los dos), y si les cambia la vida a los demás: sin carroña se los comen un 8,7 % menos, y el límite fijado era el 10 %.

**Predicciones falladas:** que con el 0,2 % por ciclo el grupo se quedaría en la mitad (se pierde), que con la mitad de carroña quedaría un 2 % (no queda nadie), que con exponente 2 no se sabría si todos comen un poco (se sabe: sí) y que a los demás se
los comerían un 10-15 % menos (8,7 %). La de que con 2,5 habría dos grupos no se ha confirmado.

**Hipótesis, mirada después de los datos:** con luz uniforme y con ataques, el grupo deja unas 79 unidades de carroña por casilla sin comer, y en las series así en las que no aparece (con exponente 3) habría 84 o menos aunque no la comiera nadie. Puede ser el mínimo con el que
se mantiene en esas condiciones, pero no en general: con estaciones se mantiene en los 6 mundos con 36.

**Ojo con el alcance:** que especializarse compense está puesto en las reglas, y el cuerpo de 30 y lo que dura la carroña, también. Que con exponente 3 saliera un especialista era lo esperable; lo que no estaba puesto es a partir de qué valores, y que siga cazando tanto (aunque las reglas lo favorecen: solo la carroña lleva exponente).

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

## Revisión de las conclusiones (28-12)

Está en `revisiones/conclusiones-28.md`: ningún fallo grave, seis medianos y diez menores, todos de texto y todos corregidos. Los más importantes: no se puede decir que «lo normal» sea que todos coman un poco (depende de la serie); la respuesta a si hace falta
quien ataque depende por completo del umbral; y las 79 unidades de la hipótesis no valen con estaciones.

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
- Descomposiciones entre el 0,1 y el 0,2 % por ciclo, y exponentes entre 2 y 3, para saber dónde están los umbrales.

## Pendiente

- Leer a Yoshida (2026); haría falta una biblioteca.
- Más mundos de las dos series sin decidir (`s2.5` y `s3-sin-ataque-igual`), si interesan.
