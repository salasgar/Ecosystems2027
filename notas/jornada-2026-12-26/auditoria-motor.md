# Auditoría del motor (`js/motor/`), 26-12-2026

## Resumen

1. **No he encontrado ningún error que invalide un hallazgo publicado.** He leído enteros los diez archivos del motor.
2. **La energía cuadra** ciclo a ciclo en siete configuraciones (descuadre máximo 3 · 10⁻⁹, puro redondeo), y **guardar y cargar da la misma continuación** byte a byte en las siete.
3. **Un error real, sin efecto en lo publicado:** con cromosoma, clones de arranque y distancia de nacimiento heredable a la vez, los clones pierden su distancia (pasa a 1). Ningún experimento combina las tres cosas. Hay que arreglarlo antes de que alguno lo haga.
4. **La «capacidad sin efecto» no es una vara de medir exacta.** La mutación sola mantiene unas capacidades más que otras: con 51 letras, el código del ataque unas 3 veces más que el de la sin efecto, y el de la resistencia al tóxico 1, unas 15. No llega para explicar 8.6 ni 8.15, pero sí es del tamaño de las diferencias pequeñas.
5. **Las filas de los polos son un refugio:** 5 vecinas en vez de 8, un 34 % menos de muertes por depredación y un 43 % menos por azar. Son el 3 % del tablero por defecto y el 6 % del de 64 × 32.
6. **Usar las mismas semillas no empareja dos condiciones:** en cuanto un parámetro cambia algo, el azar diverge. Hay que analizarlas como muestras independientes.
7. **Orden de actuación:** hay un sesgo pequeño por el índice, pero cambia quién se queda una casilla en un 1 % como mucho.
8. **Un texto equivocado:** a igual velocidad y coste, el errante da pasos un 25 % más largos que el que tiene rumbo. El sesgo va a favor de los errantes, que son los que pierden, así que refuerza los hallazgos 8 y 16.
9. **Generador de azar, luz, mutación con topes y estadísticas diarias:** sin problemas.
10. **Arreglos:** ninguno de los propuestos cambia los resultados publicados número a número, salvo quitar el efecto de los polos, que tendría que ser una opción.

Los guiones están en `/private/tmp/claude-501/s/779390949202/scratchpad/auditoria-motor/` (carpeta temporal). Todos son de un hilo y tableros pequeños. No he pasado `npm test`, para no quitarle núcleos a la cola.

## Problemas, por gravedad

### 1. Los clones del arranque pierden el gen de la distancia de nacimiento

- **Dónde:** `js/motor/mundo.js`, líneas 536-545 (`clonarVivos`), con las líneas 335-336 (`colocar`).
- **Qué ocurre:** `clonarVivos` no copia `distCria` ni `testigoDistCria`, y `colocar` pone 1 a lo que falta. El gen y su testigo caen a la vez al mínimo, así que el testigo no avisa: parecería que se selecciona nacer pegado a la madre.
- **Comprobado** (`clones.mjs`): sembrando distancias de 5 a 8, a los 300 días 253 de 255 vivos tenían los dos valores exactamente en 1.
- **A qué afecta:** a ningún hallazgo. Hacen falta `cromosoma = si`, `clonesArranque = si` y `distanciaHeredable = si`. Busqué esa última opción encendida en los experimentos, las herramientas y los worktrees, y solo sale en `notas/rendimiento-2026-12-25.md`.
- **Arreglo mínimo:** añadir `distCria: mundo.distCria[o], testigoDistCria: mundo.testigoDistCria[o]` a `genes`, y un test. La misma función, sin el arreglo, está en los worktrees de los experimentos 22 a 28.
- **¿Cambia resultados?** Solo los de esa combinación. No hace falta opción.

### 2. La capacidad sin efecto no tiene el mismo fondo de mutación que las demás

- **Dónde:** `js/motor/cromosoma.js`, líneas 121-125 (tabla de la nota) y 262-292 (`secuenciaExtra`).
- **Qué ocurre:** con la tabla 0, los 16 códigos son igual de probables en letras **al azar** (2,4 · 10⁻⁴ por sitio). Pero hay dos diferencias:
  - *El nivel de quien tiene el código por azar* depende del orden de las letras: 1,87 en la sin efecto, 2,08 en el ataque, 1,61 en la movilidad, 1,43 en el nutriente 2 (`tabla.mjs`, cálculo exacto).
  - *Los genes que la selección conserva* contienen códigos ajenos a falta de una letra. La regla de la tabla solo excluye los códigos completos.
- **Comprobado con un modelo aparte, no con el motor** (`neutra.mjs`): linajes con solo mutación en los que se conservan la fotosíntesis, la defensa y la reproducción. Parte de los linajes que lleva cada código:

| Letras | Sin efecto | Ataque | Movilidad | Resistencia 1 | Resistencia 2 |
|---|---|---|---|---|---|
| 51 | 0,6 % | 2,1 % | 2,3 % | 9,2 % | 0,5 % |
| 150 | 2,4 % | 4,1 % | 3,7 % | 11,9 % | 3,4 % |
| 300 | 7,0 % | 8,0 % | 7,4 % | 15,6 % | 5,9 % |

- **Reservas:** son 12 linajes por longitud, con mutación de 0,02 y una regla de conservación elegida por mí. Sirven como orden de magnitud, no como cifra que citar.
- **A qué afecta:**
  - **8.15, ataque:** aguanta. Lo lleva entre el 20 % y el 52 % de la población, muy por encima de este fondo.
  - **8.15, movilidad:** aguanta. Con combate al azar y 150 letras queda 1,59 por encima; la diferencia de fondo es de unas centésimas de nivel. No daría por buenas diferencias de menos de 0,1.
  - **8.13 (más tipos con el cromosoma largo):** el fondo crece con la longitud y empuja en el mismo sentido. Con 150 letras pesa poco: el control sin ataque da 1,02 tipos. Con 300 letras no hay ese control.
  - **8.19-8.25:** la resistencia 1 aparece más fácilmente que la 2, así que las dos zonas no son simétricas. En las ocupaciones publicadas no se ve ventaja constante de la zona 1. La medida por *clases* sí es sensible: su corte es el 10 % y el fondo de la resistencia 1 lo ronda. La medida que cuenta en la ficha es la de *nichos*.
  - **Tipos de ataque 1 a 4:** con `semillaCodigo` distinta de 0 pueden ser muy desiguales. Con la tabla 2, el código de la defensa 2 es 30 veces menos probable que el del ataque 1. La ficha del 8 ya lo avisa.
- **Arreglo mínimo:** no tocar el motor. Medir el fondo de cada capacidad con su propio control: apagar su efecto y dejar que se lea (por ejemplo, `costeToxico = 0` para las resistencias). Repetir la conclusión con dos o tres tablas también lo cubre.
- **¿Cambia resultados?** Cambiar la tabla los cambiaría todos; tendría que ser otra `semillaCodigo`.

### 3. Los polos son un refugio

- **Dónde:** `js/motor/ciclo.js`, líneas 359-376 (muerte al azar), y `js/motor/capacidades.js`, líneas 74-75 (ataque).
- **Qué ocurre:** las filas 0 y m − 1 tienen 5 vecinas. La muerte al azar es proporcional a las vecinas ocupadas, y a esas casillas se las ataca desde menos sitios.
- **Comprobado** (`polos.mjs`, 32 × 16, 3 semillas), por organismo y ciclo:

| Causa | Filas polares | Interior |
|---|---|---|
| Depredación (experimento 6, combate al azar) | 3,6 · 10⁻³ | 5,5 · 10⁻³ |
| Muerte al azar (μ = 10⁻⁴) | 4,6 · 10⁻⁴ | 8,0 · 10⁻⁴ |

- La defensa media es la misma en los polos y en el interior (25,3 y 25,8): no se ve una población polar distinta.
- **A qué afecta:** en el tablero de 64 × 32, las muertes totales por depredación bajan en torno a un 2 %. Donde más puede importar es en las **duraciones** de poblaciones pequeñas (8.16, 8.18 y las corridas de duración de los cazadores), porque una presa en el polo resiste más. Eso último es **sospecha**: no lo he medido.
- **Arreglo mínimo:** decirlo en la ficha del modelo. Para un artículo, repetir una serie con un tablero que dé la vuelta también en vertical.
- **¿Cambia resultados?** Sí, número a número: solo como opción, apagada por defecto.

### 4. Las mismas semillas no emparejan condiciones

- **Dónde:** un solo generador para todo (`mundo.azar`): siembra, movimiento, muertes, ataques y mutaciones.
- **Comprobado** (`clones.mjs`): con la misma semilla, pasar la luz de 2,4 a 2,5 deja la misma siembra, pero a los 2 000 ciclos la población ya es otra. Con `distanciaHeredable` o `testigos = cinco` cambia hasta la siembra.
- **A qué afecta:** no sesga nada. `FILOSOFIA.md` pide repetir cada control «con las mismas semillas»; es correcto, pero no reduce el ruido. Restar semilla a semilla o usar pruebas para datos emparejados no está justificado, salvo que las dos ramas salgan del mismo mundo ya formado.
- **Arreglo mínimo:** una frase en `FILOSOFIA.md`. Separar el azar por mecanismos cambiaría todos los resultados y no lo aconsejo.

### 5. El errante da pasos más largos por el mismo precio

- **Dónde:** `js/motor/ciclo.js`, líneas 407-409 (errante: una normal de desviación `v` **en cada eje**) y 434-435 (con rumbo: paso de longitud `v`). La ficha del 4, línea 52, dice que todas avanzan `v` casillas por ciclo, «la errante, en promedio».
- **Comprobado** (`varios.mjs`): con `v = 1`, el paso medio del errante es 1,26 (en teoría, 1,25) y el gasto de los dos es idéntico.
- **A qué afecta:** a la comparación entre modalidades (hallazgos 8, 12, 13, 16 y 4.6). El sesgo favorece al errante, que es el que pierde, así que las conclusiones quedan reforzadas.
- **Arreglo mínimo:** corregir la frase de la ficha. No tocar el motor.

### 6. El orden de actuación no es del todo justo con tres o más competidores

- **Dónde:** `js/motor/ciclo.js`, líneas 28-31 y 241-250.
- **Qué ocurre:** cada ciclo se recorre la lista desde un punto y en un sentido al azar. Entre **dos** organismos es justo. Entre tres o más, actúa primero más a menudo quien tiene el índice más separado de los demás. En los experimentos 1 a 4 la siembra va por filas, así que los vecinos empiezan con índices seguidos.
- **Comprobado** (`orden.mjs` y `orden2.mjs`): los más viejos y los más jóvenes de cada vecindario actúan primero entre un 8 % y un 35 % más de lo justo. Pero como cada vecino prueba una casilla concreta 1 de cada 8 veces, **quedarse la casilla cambia un 1 % como mucho**. En el experimento 6 (siembra en casillas al azar) no hay sesgo: 1,007 y 0,997.
- **A qué afecta:** a nada apreciable. No está ligado a ningún gen.
- **Arreglo mínimo:** precisar el comentario. Barajar la lista cambiaría todos los resultados.

### 7. Detalles menores

- **Resistencias redondeadas al medir.** `nivelesDe` (`cromosoma.js`, líneas 887-894) redondea al entero los niveles de tóxicos y nutrientes, y con ellos se calculan los nichos. **Comprobado** (`nichos.mjs`, 75 letras, 32 × 16, 2 años partiendo de especialistas): el 24 % de los organismos tiene un nivel no entero, pero solo el 0,08 % cambia de nicho y el número efectivo pasa de 1,442 a 1,440. No afecta a 8.19-8.25. Quitar `Math.round` corrige la medida sin tocar la simulación, aunque movería algún decimal de los informes y obligaría a cambiar el test que pide niveles enteros.
- **Organismo inmortal con energía NaN.** Con `expPeso` no entero y peso base casi 0, el peso puede salir negativo y `Math.pow` da NaN (`ciclo.js`, líneas 340-347). **Comprobado** con `pesoBase = 0`, `pesoCapacidad = 0`, `expPeso = 1,5` y mantenimiento 50. Las fichas no usan `expPeso`. Arreglo: `Math.max(0, peso)`, que solo actúa con peso negativo.
- **Con `costeMovimiento = 0` nadie salta** (`ciclo.js`, línea 397). Ya consta como hallazgo 23.
- **Empates con `usoAtaques = mejor`** (`capacidades.js`, líneas 144-153): se apuntan al tipo de número más bajo. Con el combate determinista no cambia quién gana, solo el recuento por tipos.

## Lo mirado que está bien

- **Orden y compactación:** entre dos organismos cada uno va antes la mitad de las veces; los huecos se rellenan bien; las crías no actúan en su ciclo; un muerto no actúa. Cero invariantes rotos en las siete configuraciones.
- **Espacio:** la cría y el ataque eligen la casilla vecina al azar, no la primera libre. Las 8 direcciones salen uniformes (4 millones de tiradas). La costura este-oeste no introduce asimetría.
- **Energía** (`energia.mjs`): 6 000 ciclos, uno a uno, en siete configuraciones de los experimentos 1-4, 6, 8 y 19, con depredación, topes, testigos, freno, tóxicos, nutrientes y coste por letra. Lo que se pierde (recortes, parte no aprovechada de la presa) está en su partida.
- **Azar:** semillas consecutivas sin correlación, y medias correctas en 30 bloques de 2 000 semillas. Los hilos no comparten generador: cada uno crea su mundo con su semilla, y el azar de las medidas va aparte. Con las opciones del reparto apagadas, cambiar sus parámetros no altera nada.
- **Muerte al azar:** el sorteo por ciclo candidato equivale a la probabilidad μ · vecinas en cada ciclo.
- **Mutación:** simétrica. La fidelidad, el reparto, los umbrales y la distancia rebotan en sus topes sin acumularse. La velocidad sí se acumula en 0, pero su testigo hace lo mismo. Cada testigo muta con la misma ley que su gen.
- **Cromosoma:** la lectura circular, los cromosomas más cortos que un gen, la inserción y el borrado (sin deriva de longitud) y los límites son correctos.
- **Luz** (`luz.mjs`): signos, hemisferios y solsticios correctos. Cada casilla recibe entre el 49,99 % y el 50,00 % del año con luz. Con inclinación 0 y luz todo o nada, 4 columnas de cada tablero reciben un 2 % menos (49 ciclos por día en vez de 50): afecta al control sin estaciones del hallazgo 22, por igual en todas las latitudes.
- **Guardar y cargar:** se guardan el estado del azar, el arranque, los contadores y los cambios de parámetros hechos en marcha; lo que no se guarda se recalcula igual.
- **Estadísticas:** los muertos no entran en las medias y los recién nacidos sí; las divisiones por cero dan «sin dato»; las series resumidas conservan la media.
- **Parámetros:** los siete `parametros.json` de las fichas están completos, sin claves desconocidas ni valores recortados. La app y las herramientas usan la misma tabla de valores por defecto.

## Lo que no he cubierto

- De las herramientas he leído las medidas de `capacidades.mjs`, `cromosoma.mjs`, `cromosoma-capacidades.mjs`, `barrido.mjs` y `desplazamiento.mjs`. De `calibrar.mjs`, `cadena.mjs` y `duracion-cazadores.mjs` solo he mirado cómo usan las semillas. No he abierto las demás (`especies.mjs`, `latitud.mjs`, `linajes.mjs`, las de gráficas…).
- El código de los experimentos 16 a 28 que aún está en ramas.
- Si el refugio de los polos alarga la vida de las poblaciones pequeñas (punto 3).
