# Experimento 29: recursos que se agotan. ¿Salen varios oficios a la vez?

**Estado (28-12, 17:15):** terminado, revisado en dos pasadas por otra sesión de Claude, fusionado en `main` y subido a GitHub (`31f1a3e`). La tanda está completa (21 series, 168 simulaciones, sin cortes). **Sin revisar por Juan Luis.**

## Conclusiones

Son 8 semillas por serie. Los criterios y las predicciones estaban comiteados antes de la tanda y no se han tocado.

**Lo medido:**

- **Sí: la población se parte sola en tres oficios que conviven en equilibrio.** Todos empiezan de generalistas iguales y en un año hay tres grupos de un tercio, que siguen a los 24 años (8 semillas de 8). Si uno se deja en la cuarta parte, en un cuarto de año ha vuelto.
- **Lo que da el equilibrio es que cada recurso se agote por su lado.** Si lo comido se descuenta de los tres por igual, también salen especialistas, pero los que escasean no vuelven y se van perdiendo poco a poco: a los 24 años queda uno solo en 3 semillas de 8. Que no vuelvan sale casi de la propia regla; lo que no estaba asegurado es que en el caso principal volvieran.
- **También hacen falta,** con el coste de la serie principal, que la comida escasee, que ser generalista cueste y comer a más de una casilla. Con diez veces más comida (con el doble no), sin coste o a 1 casilla, queda un solo grupo.
- **Cuanto más cerca se come, más tiene que costar ser generalista.** A 1 casilla, con la medida que había fijado, no salen oficios estables ni con el coste mayor que he probado. **Pero ahí el resultado depende de la medida** (lo encontró la revisión, después de ver los datos): con un corte algo más fino entre grupos hay dos o tres en todas las semillas con costes de 2 y 2,25, y donde hay tres cada uno vive de dos recursos. No se ha probado si se recuperan.
- **Mirado después de ver los datos:** en la serie principal, con los tres oficios ya formados, no he visto a ningún linaje cambiar de oficio; con un coste menor o comiendo a 2 casillas, alguno sí (0,3-0,4 % al año), y siguen los tres. Es lo que pide la característica 1.

**Está puesto en las reglas:** que los oficios de un solo recurso sean tres como mucho (hay tres recursos) y que el generalista coma menos. Que con comida de sobra o sin coste no haya oficios sale casi de la aritmética.

**Hipótesis, sin comprobar:** con el coste principal y a 1 casilla no se parten porque un especialista vive rodeado de sus crías, que agotan lo mismo que él.

**Predicciones falladas:** que sin premio al raro quedara un solo oficio en al menos la mitad de las semillas (3 de 8), y que comiendo a 1 casilla bastara un coste de 2 (0 de 8 con la medida fijada; con el corte más fino, no habría fallado).

## Qué se ha hecho

- **La regla nueva** (`js/motor/recursos.js`, apagada por defecto). En todas las casillas hay tres recursos, que se gastan al comer y se reponen despacio. Cada organismo reparte
  una unidad de aptitud entre los tres, y la cría hereda el reparto con una mutación pequeña. No hay tipos fijados: todos empiezan de generalistas iguales.
- **El coste de ser generalista** es un exponente. Con 1 no cuesta nada; con 1,5, que es el de la serie principal, un generalista come el 58 % de lo que comería un especialista.
- **21 series de 8 semillas** (`series.json`): todo puesto; un control en que los recursos se agotan, pero todos a la vez, de modo que ser raro no tiene premio; sin coste; con comida de sobra; el control en que las
  aptitudes no sirven; comer a 1 y a 2 casillas en vez de a 3; varios costes; vez y media y el doble de comida; y empezar todos del mismo oficio.
- **La prueba que decide:** al acabar, se deja cada grupo en la cuarta parte y se mira si vuelven todos. Que haya varios grupos no basta, porque también pueden estar desapareciendo poco a poco.
- **Las preguntas, los criterios con sus cifras y las predicciones** están en `experimentos/29-recursos-que-se-agotan/EXPERIMENTO.md`, comiteados antes de la tanda, junto con el programa que hará las cuentas.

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

- Que decidas si te convencen las decisiones de arriba.

## Comprobado y sin comprobar

- **Comprobado:** un recuento hecho con otro programa da los mismos números en las 21 series. Con la regla apagada, 22 fichas (también la del trueque, encendido) dan lo mismo que `main` (`269deda`) con tres semillas. Con el código ya juntado, diez simulaciones de la tanda se repiten iguales (tres enteras y siete en su primer tramo),
  y catorce mundos ya maduros, de catorce series, siguen igual medio año más con el código de la tanda que con el juntado.
  He abierto la app en un Chrome aparte: carga el experimento, pinta el mapa por aptitudes y se ven los tres colores.
- **Añadido a la app:** los colores «Aptitudes para cada recurso» y su testigo. También he quitado, solo con esta regla, un aviso del panel que decía que nadie podía sobrevivir quieto.
- **Sin comprobar:** la hipótesis de los parientes, y si el resultado aguanta en tableros más grandes, con más recursos o con ataque.
