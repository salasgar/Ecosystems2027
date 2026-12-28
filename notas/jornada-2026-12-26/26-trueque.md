# Experimento 26: ¿evoluciona el trueque?

**Estado (26-12, 21:20):** diseño corregido tras una revisión independiente y comiteado en la rama `experimento-26` (`b10c563` y `3195efd`). Son 198 simulaciones, entre 105 y 160 minutos por el reloj, en dos tandas en cola:
`exp26-principal` y `exp26-principal-2` (130 minutos de tope cada una, 6 hilos). Llevan la misma orden: la segunda acaba lo que la primera no haya empezado. Todavía no hay resultados.

## Qué se ha hecho

- **La regla nueva** está en `js/motor/trueque.js`, apagada por defecto. Hacen falta dos minerales para criar. En medio tablero abunda uno y en el otro medio, el otro. Cada organismo lleva un
  gen, la disposición al trueque: la probabilidad de ofrecer a un vecino y la de aceptar cuando le ofrecen. Solo hay trato si los dos quieren y a cada uno le sobra lo que da.
- **El coste** es el turno: el que ofrece no puede criar en ese ciclo.
- **Los controles:** tratos que no mueven nada, tratos que ni mueven ni cuestan, minerales repartidos por igual, y cinco grados de contraste entre las dos mitades.
- **Dos ambientes:** con el tablero lleno, donde nadie puede moverse, y con huecos, porque se muere ocho veces más.
- **Las preguntas, los criterios con sus cifras y las predicciones** están en `experimentos/26-trueque/EXPERIMENTO.md`, comiteados antes de la tanda, junto con el programa que hará las cuentas.
- **Comprobado:** pasan los 502 tests. Con la regla apagada, los diez experimentos guardados dan lo mismo que `origin/main` número a número (dos semillas, un año, tablero pequeño),
  y el mundo de este experimento sin la regla, también. El programa de análisis lo he probado con datos inventados a partir de los pilotos.
- **Sin comprobar:** el guion de la tanda (`lanza.sh`) solo lo he ensayado en seco. No he abierto la app. No está aún en el selector ni tiene descripción.

## Revisión independiente del diseño (`revisiones/diseno-26.md`)

Dijo «conviene corregir antes de correr». Todo lo corregido está comiteado antes de la tanda. Punto por punto:

| Punto | Qué he hecho |
|---|---|
| 1. El umbral daba «no» con efectos reales pequeños | Cuarta respuesta, «sí, pero sin llegar a lo pedido», y tres umbrales: sube algo, sube 0,15 y empieza a compensar |
| 2. La velocidad subiría con o sin trueque, y su control tenía el doble de organismos | Serie nueva `huecos-ralo`, con los mismos organismos y sin nada que ir a buscar. Se compara también con `huecos-nada` |
| 3. Dos familias que deciden, sin regla para juntarlas | La del tablero lleno contesta al título. Escrito qué se dirá en cada uno de los cuatro casos. Serie nueva `huecos-c0.4` |
| 4. Las preguntas 7 y 10 daban «no» con efectos del 5 al 7 % | La misma cuarta respuesta; «no» solo por debajo de un 3 % |
| 5. El tiempo | Contado por el reloj, en dos tandas; lo que decide, en la primera |
| 6. Poca potencia en la pregunta 6 | Nueve seguimientos al año en vez de tres, y desde el año 4 en vez del 8 |
| Umbral 0,6-0,7 | La ficha dice que es una lectura de los pilotos y que no contará como acierto |
| Menores | Los «intermediarios» pasan a llamarse «han dado de los dos», con el aviso de que un trato puede deshacerse. Añadido cuánto mineral aporta el trueque. «Comerciar da ventaja» pide un mínimo y se da como indicio. El umbral es del gen que ofrece y acepta |

**Añadido el 27, antes de la tanda (`4e0dcee`):** de las lecturas pendientes salió que mantenerse no es aparecer. Las series que empiezan con todos dispuestos (`desde1-c0.8` y `desde1-c0.6`, 12 semillas) ya
estaban. Faltaba un criterio que dijera si el trueque se mantiene, y qué se dirá en cada combinación con «aparece». El muro que deja tratar y no pasar queda como idea para después.

**Descartado:** dos genes en vez de uno. Es otra pregunta, y ya está en «Lo que queda para después».

## Conclusiones

Ninguna todavía. En los pilotos, de 4 años y con **una sola semilla** por caso:

- Con el tablero lleno y mucho contraste (0,8), la disposición sube junto a la frontera (0,64, con el gen testigo en 0,36) y dentro no. Los tratos se quedan en las dos columnas que tocan la frontera.
- Con contrastes de 0,6 o menos no sube.
- Con huecos sube en todo el tablero (0,83), y los organismos corren mucho. Por la frontera pasan a pie unas cuarenta veces más minerales que por trueque: cada uno va a buscar lo que le falta.

**Ojo con el alcance:** la ventaja está puesta en las reglas. Un sí querrá decir que basta para que el trueque se extienda desde cero, no que el comercio aparezca de la nada.

## Decisiones que he tomado yo y que puedes cambiar

- **Los minerales hacen falta para criar, no para vivir.** En tu nota, cada sustancia protege de una enfermedad. Alternativa: que la falta de uno mate.
- **El coste es perder el turno de criar**, no energía, que aquí sobra.
- **Un solo gen** para ofrecer y aceptar. Alternativa: dos, y ver si sale quien espera a que le ofrezcan.
- **Se cambia uno por uno.** El tipo de cambio como gen va en una serie aparte, sin veredicto.
- **El mundo con huecos también decide.** Empezó como prueba. Sin huecos nadie puede moverse, y no podría salir ningún transportista.
- **Sin ataques.** Alternativa: que además se pueda robar comiéndose al vecino, como en el experimento 6.

## Ideas que han surgido

- Una franja vacía entre las dos zonas, sin ninguno de los dos minerales. Ahí sí haría falta alguien que llevara cosas de un lado a otro.
- El dinero: un tercer mineral que no sirva para nada y se pueda guardar sin límite. ¿Se acepta?
- Recordar con quién se ha tratado bien, o elegir al vecino que pide menos.
- Entregar primero uno y después el otro, para que se pueda engañar.

## Pendiente

- Cuando acabe la tanda: resultados y hallazgos en la ficha, `HALLAZGOS.md`, `IDEAS.md` y `README.md`, gráficas, mapa de la disposición y descripción en la app,
  `traspaso-experimento-26.md` y fusión.
- **Si la cola va despacio, puede no caber todo.** A partir del lunes a las 13:30 no empieza ninguna serie más; lo que haya salido hasta entonces queda con su informe.
- **Al fusionar:** en una fusión de prueba, sin conflictos con `origin/main` ni con los experimentos 18 y 20 a 25. Con el 27 y el 28 no lo he mirado.

## Incidencias

- La carpeta temporal la comparten varios agentes. Otro reescribió un guion mío con el mismo nombre, y sin darme cuenta lancé tres pilotos con la herramienta del experimento 29 en vez de la mía. Uno dejó dos
  archivos en `/tmp/eco-cola/exp29-pilotos` (`huecos-quietos-901`). Los he borrado, después de comprobar que eran los míos. Desde entonces trabajo en una subcarpeta propia.
- También han desaparecido de esa carpeta los datos de dos pilotos (contraste 0,8 y sin efecto). Los he repetido (contraste 0,8 da lo mismo) y están todos en `experimentos/26-trueque/pilotos.csv`.
- El 26-12 de 21:07 a 21:20 la máquina iba muy cargada: los tests de otro proyecto (`Ejercicios-interactivos`) abrían un proceso por archivo sin límite, además de la tanda del 22. Tres pilotos míos
  no cupieron en los 120 segundos y los repetí después. No he tocado esos procesos, que no son míos.
