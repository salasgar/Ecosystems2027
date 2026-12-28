# Experimento 26: ¿evoluciona el trueque?

**Estado (28-12):** tanda completa (198 simulaciones, 54 minutos) y analizada en la rama `experimento-26`, con `main` ya juntado. Revisado por otra sesión en dos pasadas (`revisiones/conclusiones-26.md`); los cambios que pidió, de texto, están hechos. **Fusionado en `main` y subido** (`269deda`, 28-12, 16:56).

## Qué se ha hecho

- **La regla nueva** está en `js/motor/trueque.js`, apagada por defecto. Hacen falta dos minerales para criar. En medio tablero abunda uno y en el otro medio, el otro. Cada organismo lleva un
  gen, la disposición al trueque: la probabilidad de ofrecer a un vecino y la de aceptar cuando le ofrecen. Solo hay trato si los dos quieren y a cada uno le sobra lo que da.
- **El coste** es el turno: el que ofrece no puede criar en ese ciclo.
- **Los controles:** tratos que no mueven nada, tratos que ni mueven ni cuestan, minerales repartidos por igual, y cinco grados de contraste entre las dos mitades.
- **Dos ambientes:** con el tablero lleno, donde casi nadie puede moverse, y con huecos, porque se muere ocho veces más.
- **Las preguntas, los criterios con sus cifras y las predicciones** están en `experimentos/26-trueque/EXPERIMENTO.md`, comiteados antes de la tanda, junto con el programa que hará las cuentas.
- **Comprobado:** pasan los 502 tests. Con la regla apagada, los diez experimentos guardados dan lo mismo que `origin/main` número a número (dos semillas, un año, tablero pequeño),
  y el mundo de este experimento sin la regla, también. El programa de análisis lo he probado con datos inventados a partir de los pilotos.
- **Comprobado después de la tanda:** otro programa, escrito desde la ficha (`experimentos/26-trueque/comprobacion.py`), da las mismas cifras de partida que el de análisis. Con `main` juntado, la regla apagada da lo mismo que `main` y encendida repite ocho simulaciones de la tanda
  (cuatro enteras y cuatro de tres años). Pasan los 865 tests. He abierto la app en un Chrome sin ventana: el mapa, el detalle de la casilla y la descripción se ven bien.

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

Medido (12 semillas por caso, sin revisar por ti):

- **Con el tablero lleno y mucho contraste (0,8), el trueque aparece junto a la frontera, aunque ofrecer cueste el turno.** La disposición sube de 0 a 0,63. El gen que no hace nada se queda en 0,48, y si los tratos cuestan pero no mueven nada, en 0,33.
- **Empieza a compensar con un contraste entre 0,7 y 0,8** (0,75 si se unen con una recta; entre los dos no he simulado nada). Con 0,7 o menos, no.
- **Con 0,8 y con 0,6 da igual cómo se empiece.** Con 0,8 aparece y se mantiene; con 0,6, ni una cosa ni la otra. Cerca del umbral no lo he probado.
- **Con huecos sube en todo el tablero** (0,79), pero ahí ofrecer casi no cuesta.
- **Con huecos, los minerales cruzan a pie y parte se cambia después al otro lado.** Por la frontera pasa a pie 46 veces más que en tratos entre zonas (10 con contraste 0,4). Pero el 89 % de los tratos se hace dentro de una zona, y el trueque aporta como mucho el 42 % del mineral escaso de las crías. No he medido si
  alguien se especializa en llevarlo. Con el tablero lleno no hay cadenas hacia dentro.
- **El trueque ayuda a criar a la columna que toca la frontera y perjudica a la siguiente** (con el tablero lleno y contraste 0,8; mirado después de ver los datos). La primera cría un 25 % más que las de dentro, pero un 7 % ya sale sin efecto de los tratos: el trueque añade 18,3 puntos. A la segunda le quita 7,8. El conjunto no cría más.

**Sin contestar:** si en el mismo sitio y momento deja más descendientes el más dispuesto, y si con huecos se corre más para buscar minerales. En la segunda falló mi criterio: el gen testigo de la velocidad no tiene techo y no servía de vara.

**Predicciones falladas:** el umbral (dije 0,5 antes de los pilotos y entre 0,6 y 0,7 después), que con contraste 0,7 subiría algo, y que el precio subiría hacia 1 (no se mueve). Por poco, la disposición con el tablero lleno (dije 0,65 o más) y con huecos (0,8 o más).

**Ojo con el alcance:** la ventaja está puesta en las reglas. El resultado dice que basta para que el trueque se extienda desde cero, no que el comercio aparezca de la nada. Que sin contraste no haya trueque, y que con el tablero lleno los
tratos se queden en la frontera, también sale de las reglas.

*Hipótesis, sin probar:* la disposición es alta unas columnas más adentro de donde hay tratos porque allí viven descendientes de los de la frontera.

## Decisiones que he tomado yo y que puedes cambiar

- **Los minerales hacen falta para criar, no para vivir.** En tu nota, cada sustancia protege de una enfermedad. Alternativa: que la falta de uno mate.
- **El coste es perder el turno de criar**, no energía, que aquí sobra.
- **Un solo gen** para ofrecer y aceptar. Alternativa: dos, y ver si sale quien espera a que le ofrezcan.
- **Se cambia uno por uno.** El tipo de cambio como gen va en una serie aparte, sin veredicto.
- **El mundo con huecos también decide.** Empezó como prueba. Sin huecos casi nadie puede moverse, y no podría salir ningún transportista.
- **Sin ataques.** Alternativa: que además se pueda robar comiéndose al vecino, como en el experimento 6.

## Ideas que han surgido

- Una franja vacía entre las dos zonas, sin ninguno de los dos minerales. Ahí sí haría falta alguien que llevara cosas de un lado a otro.
- El dinero: un tercer mineral que no sirva para nada y se pueda guardar sin límite. ¿Se acepta?
- Recordar con quién se ha tratado bien, o elegir al vecino que pide menos.
- Entregar primero uno y después el otro, para que se pueda engañar.

- Medir el umbral con contrastes entre 0,72 y 0,78, y con otro coste de ofrecer.
- Un muro de una casilla que deje tratar y no pasar.

## Pendiente

- Nada del experimento. Lo que sigue está en «Ideas que han surgido».

## Incidencias

- La carpeta temporal la comparten varios agentes. Otro reescribió un guion mío con el mismo nombre, y sin darme cuenta lancé tres pilotos con la herramienta del experimento 29 en vez de la mía. Uno dejó dos
  archivos en `/tmp/eco-cola/exp29-pilotos` (`huecos-quietos-901`). Los he borrado, después de comprobar que eran los míos. Desde entonces trabajo en una subcarpeta propia.
- También han desaparecido de esa carpeta los datos de dos pilotos (contraste 0,8 y sin efecto). Los he repetido (contraste 0,8 da lo mismo) y están todos en `experimentos/26-trueque/pilotos.csv`.
- El 26-12 de 21:07 a 21:20 la máquina iba muy cargada: los tests de otro proyecto (`Ejercicios-interactivos`) abrían un proceso por archivo sin límite, además de la tanda del 22. Tres pilotos míos
  no cupieron en los 120 segundos y los repetí después. No he tocado esos procesos, que no son míos.
