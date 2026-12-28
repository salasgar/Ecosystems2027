# Experimento 29: recursos que se agotan. ¿Salen varios oficios a la vez?

**Estado (26-12, noche):** diseño, motor, tests y herramientas en la rama `experimento-29`. El diseño ya está corregido tras la revisión independiente. Las tandas `exp29-principal` y `exp29-principal-2` están en la cola y no han empezado. **Todavía no hay resultados.**

## Qué se ha hecho

- **La regla nueva** (`js/motor/recursos.js`, apagada por defecto). En todas las casillas hay tres recursos, que se gastan al comer y se reponen despacio. Cada organismo reparte
  una unidad de aptitud entre los tres, y la cría hereda el reparto con una mutación pequeña. No hay tipos fijados: todos empiezan de generalistas iguales.
- **El coste de ser generalista** es un exponente. Con 1 no cuesta nada; con 1,5, que es el de la serie principal, un generalista come el 58 % de lo que comería un especialista.
- **21 series de 8 semillas** (`series.json`): todo puesto; un control en que los recursos se agotan, pero todos a la vez, de modo que ser raro no tiene premio; sin coste; con comida de sobra; el control en que las
  aptitudes no sirven; comer a 1 y a 2 casillas en vez de a 3; varios costes; vez y media y el doble de comida; y empezar todos del mismo oficio.
- **La prueba que decide:** al acabar, se deja cada grupo en la cuarta parte y se mira si vuelven todos. Que haya varios grupos no basta, porque también pueden estar desapareciendo poco a poco.
- **Las preguntas, los criterios con sus cifras y las predicciones** están en `experimentos/29-recursos-que-se-agotan/EXPERIMENTO.md`, comiteados antes de la tanda, junto con el programa que hará las cuentas.

## Conclusiones

Ninguna todavía. En los pilotos, de 4 a 8 años y con **una sola semilla** por caso:

- Con los tres ingredientes, la población se partió en tres especialistas de un tercio cada uno en menos de dos años. Si uno se dejaba en el 8 %, volvía al 33 % en un cuarto de año.
- Si lo comido se descuenta de los tres recursos por igual, también salieron tres especialistas, pero desiguales (63, 19 y 18 %), y los pequeños no se recuperaban al enrarecerlos.
- Sin coste, o con diez veces más comida, un solo grupo.
- **Hace falta algo más que no estaba en el encargo:** comer un poco lejos. A 1 casilla, con el mismo coste, todos siguen de generalistas. Mi explicación, sin comprobar: un especialista rodeado
  de sus crías agota lo suyo.

**Ojo con el alcance:** los tres recursos y el coste están puestos en las reglas. Un sí querrá decir que con eso basta para que salgan oficios que conviven, y no pueden salir más de tres.

## Decisiones que he tomado yo y que puedes cambiar

Todas de Claude, 2026-12-26, sin revisar por Juan Luis.

- **Se come alrededor, no solo en la propia casilla.** Si cada uno comiera solo de la suya, no competiría con nadie.
- **Tres recursos**, lo mínimo para distinguir «varios» de «dos bandos».
- **Coste de 1,5**, moderado, en vez del que más ayuda.
- **Sin luz, sin ataques y sin moverse**, para aislar el mecanismo.

## Qué he hecho con la revisión (`revisiones/diseno-29.md`)

**Aceptado:**
- El control nuevo, `agotamientoRecursos = comun`, con las series `comun`, `comun-2` y `comun-desde-uno`. Ahora decide él. `sin-agotar` se queda, sin decidir, y se quitan `sin-agotar-2` y `sin-agotar-desde-uno`.
- De cada mundo vale el grupo que menos se recupera, no la media. Un test comprueba el caso del grupo que siempre es mejor.
- Con 2 extinciones o más, la serie «se extingue» y no cuenta para nada.
- La serie corta `comun-2` solo cuenta si `completo-2` da oficios estables.
- Fuera `nada`, `solo-coste`, `solo-agotamiento` y también `solo-escasez`: darían un solo grupo por construcción. Dentro, vez y media de comida.
- La ficha dice qué repite los pilotos, que «comer lejos» solo se contesta con s = 1,5 y de dónde sale la energía. `radio1-s2` pasa a 24 años.
- Una predicción de verdad: a 2 casillas, sin piloto, el umbral del coste estaría en 1,3. Dos series la ponen a prueba.

**Añadido por mí:** si los grupos no vuelven, la serie es «sin equilibrio» aunque solo a veces haya dos grupos.

**Descartado:**
- Medir φ (la parte que se comen los parientes) en los mundos guardados de los pilotos: no llevan apuntado quién desciende de quién. El revisor daba como alternativa la de las 2 casillas, que es la que he cogido.
- Corregir la vuelta con la rama intacta: con el grupo que menos se recupera ya no hace falta. La rama se guarda y su vaivén sale en el CSV.

## Ideas que han surgido

- Añadir el ataque del experimento 6 una vez que haya tres oficios. ¿Siguen los tres? ¿Sale alguien que viva de ellos?
- Más recursos (el motor admite cuatro). ¿Se llenan todos los oficios posibles?
- Que lo que uno desecha sea el recurso de otro. Así el número de oficios no estaría puesto de antemano.
- Que la distancia a la que se come sea un gen.

## Pendiente

- Cuando acaben las tandas: resultados en la ficha, `HALLAZGOS.md`, `IDEAS.md`, `README.md`, descripción y selector de la app, y fusión.
- **Tiempo:** calculo unos 90 minutos, y 111 con un 25 % de margen. La primera tanda deja de empezar simulaciones a los 105 minutos; la segunda acaba lo que falte, y si no falta nada termina enseguida.
  El lunes a partir de las 13:15 no empieza ninguna.

## Comprobado y sin comprobar

- **Comprobado:** pasan todos los tests. Con la regla apagada, los 12 archivos de parámetros anteriores dan lo mismo que `origin/main` número a número con tres semillas (tablero pequeño, un cuarto de año).
  El control nuevo, en un piloto de 2 años, da lo mismo que le dio al revisor.
- **Sin comprobar:** `lanza.sh` entero (solo su sintaxis y la hora límite). La duración sale de pilotos hechos con el Mac muy cargado. No he abierto la app ni probado la fusión con los demás experimentos.
  No hay piloto de comer a 2 casillas ni de vez y media de comida, a propósito. El de doble comida y el de 1 casilla con coste de 2,25 no acabaron en sus dos minutos.
