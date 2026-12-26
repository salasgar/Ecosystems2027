# Comprobaciones de los hallazgos del experimento 8

Plan escrito el 2026-12-26, **antes de simular**, por Claude (Opus 5.6), sin revisar por Juan Luis. Sale de la
auditoría de los hallazgos 8.1 a 8.25 (`notas/jornada-2026-12-26/auditoria-hallazgos-8.md`, en el árbol principal).
No hay ninguna regla nueva ni se toca el motor: son las mismas simulaciones del
[experimento 8](../08-cromosoma-circular/EXPERIMENTO.md) con otra tabla de código y otras semillas.

Los textos de `HALLAZGOS.md` y de la ficha no se cambian aquí: el resultado será una propuesta de redacción.

## La duda principal

Todo lo que se sabe de la segunda y la tercera parte sale de **una sola tabla de código**, la de la nota, en la que los
códigos son raros: cada uno lo trae el 3,5 % de los cromosomas de 150 letras al azar. Alargar el cromosoma cambia entonces
dos cosas a la vez: da **más sitio** y hace **más fácil encontrar** un código nuevo. Los hallazgos 8.10, 8.11, 8.13 y 8.21
hablan del sitio, pero no lo separan de lo otro.

Con las tablas 1 y 2 los códigos son 9 y 13,5 veces más corrientes. La cuenta (letra a letra, con las frecuencias del motor):

| Tabla | Probabilidad de un código en una posición | Lo trae un cromosoma al azar de 34 / 75 / 150 letras | Veces que aparece por mutación en cada nacimiento, con 34 / 75 / 150 letras (mutación 0,005) |
|---|---|---|---|
| 0, la de la nota | 0,00024 | 0,8 % / 1,8 % / 3,5 % | 0,00013 / 0,00028 / **0,00056** |
| 1 | 0,00216 | 7,1 % / 15 % / 28 % | **0,0011** / 0,0024 / 0,0049 |
| 2 | 0,00324 | 10 % / 22 % / 39 % | **0,0016** / 0,0035 / 0,0071 |

(La última columna cuenta los cambios de una sola letra que completan el código, con todas las letras al azar.) Contando que hay genes que la selección
no deja cambiar sale algo menos: con 34 letras y la fotosíntesis fija quedan 17 libres, y cada resistencia aparece 0,00055 (tabla 1) o 0,0008 (tabla 2) veces por
nacimiento; con 150 letras, la tabla de la nota y la fotosíntesis, la defensa y la reproducción fijas, 0,00047. O sea: **con 34 letras y las tablas 1 y 2, encontrar el
código de una resistencia es al menos tan fácil como con 150 letras y la tabla de la nota** (de 1,2 a 3 veces más), y allí, con 150, las zonas con tóxico sí se
poblaban. Si con 34 letras siguen vacías, no es porque el código sea raro. Si además se conserva la reproducción, con 34 letras ya no quedan libres: eso es falta de sitio.
Las cuentas, en `codigos.mjs`.

**Comprobado, y es como decía el auditor:** en las tablas 0, 1 y 2 las ocho capacidades que se usan tienen las mismas letras, así que
todas son igual de probables. En las tablas 3 a 9, 11 y 12, no: en cada una hay entre una y cinco con otras letras (en la 4, el código del ataque
es 40 veces más raro que el de la fotosíntesis). De las miradas, la 10 también cumple; no se usa, por seguir el encargo.

La auditoría del motor (`auditoria-motor.md`, punto 2) avisa de que, aun con las mismas letras, los códigos no salen exactamente igual: algunos genes conservados
llevan trozos a falta de una letra. Con la tabla 1 la resistencia 1 aparece así casi el doble que la 2 en un cromosoma de 150 letras; con la tabla 2, igual. Por eso la
especialización se mide restando zonas, que quita ese fondo.

Lo que las tablas 1 y 2 **no** separan: también cambian qué letras lleva la secuencia de nivel, y con ellas lo que cuesta subirlo. Y «sitio» aquí son
dos cosas juntas: que quepan las capacidades y que queden letras libres donde pueda aparecer un código.

## Reglas comunes

- **Semillas: 201 a 208**, sin usar hasta ahora en el experimento 8. Ocho por condición. (La sesión del experimento 8 usa la tabla 0.)
- Tablero de 64 × 32 y lo demás como en la segunda y la tercera parte. Con la semilla 1, 75 letras y la tabla 0 el
  programa de hoy repite la serie guardada, muestra a muestra (13 filas comparadas, 14 años).
- Las medidas y los criterios están programados en `analiza.mjs`, comiteado con este plan. Sobre las series ya publicadas
  (`--referencia`) da lo mismo que la auditoría: los dos especialistas a la vez en 1, 3, 3, 4 y 5 semillas de 6 con 51, 75, 102, 150 y 300 letras.
- **Se exige lo mismo a las dos tablas.** Si una da que sí y la otra no, es «no concluyente» y se dan las dos cifras.
- **No hay veredicto con menos de 8 semillas completas** en todas las condiciones de esa comprobación. Si el tope corta antes, el informe usa solo las
  semillas que lo tienen todo, nunca las simulaciones sueltas que hayan acabado antes.
- Una simulación que se extinga o que no acabe el arranque cuenta como «no pasa» en los recuentos y se excluye de las medias, y se dirá.
- Los intervalos son del 95 % entre semillas (t de Student o Welch en las medias; Clopper y Pearson en los recuentos). No se corrigen
  por hacer nueve pruebas; pedir lo mismo en dos tablas independientes hace de freno.

## Primera comprobación: los tóxicos por zonas con las tablas 1 y 2 (8.19, 8.20, 8.21 y 8.23)

Series: 34, 75 y 150 letras, 100 años, y el control con los tóxicos por igual, 150 letras y **60 años** (con el tablero entero poblado cuesta el doble por
año). Ventana: años 50 a 100, y para comparar con el control, años 30 a 60 en los dos.

**Textos actuales** (`HALLAZGOS.md`): 8.19, «Un tablero desigual da formas de vida distintas. Con 75 letras o más, en 5 o 6 semillas de 6 conviven dos
nichos o más: especialistas del tóxico 1 y especialistas del tóxico 2, cada uno en su zona y casi sin la otra resistencia». 8.20, «Lo que la da es que el
tablero sea desigual, no que haya más capacidades. Con los mismos tóxicos repartidos por igual hay un solo nicho en las 12 simulaciones». 8.21, «La falta de
sitio en el cromosoma no la favorece: es al revés. El número efectivo de nichos sube de 1,02 con 34 letras a 3,42 con 300. Con 34 letras nadie sale de la
zona sin tóxicos». 8.23, «El cuarto con los dos tóxicos solo se puebla con el cromosoma más largo […]. Con 150 o menos no pasa del 4 %».

**Definiciones fijadas ahora**

- *Zona poblada*: ocupación media de más del 50 % en la ventana.
- *Conviven los dos especialistas*: en la misma muestra de la misma semilla, los que pueden vivir en la zona del tóxico 1 y no en la del 2 (nicho `NO+NE`)
  son el 10 % o más, y los contrarios (`NO+SO`), también. Una simulación cuenta si eso pasa en más de la mitad de las muestras. Los datos guardan
  solo los tres nichos más frecuentes; las muestras en las que podría faltar uno del 10 % se cuentan aparte, como dudosas.
- *Especialización*: media de dos restas, la resistencia 1 en el noreste menos en el suroeste y la resistencia 2 en el suroeste menos en el noreste. Es la
  medida que rescató el auditor; allí era posterior a los datos y aquí queda fijada. Su control de azar es la misma resta con la capacidad sin efecto.

| Nº | Pregunta | Se confirma | Hay que cambiar la frase | No concluyente |
|---|---|---|---|---|
| 1A (8.21) | Con 34 letras y códigos corrientes, ¿se puebla alguna zona con un tóxico? | 1 de 8 o menos en las dos tablas → «falta sitio, no códigos» | 6 de 8 o más en las dos → «con 34 letras no se salía porque costaba encontrar el código» | Lo demás, y también si no se cumple la premisa: que con 150 letras se pueble en 6 o más y que con 34 el código llegue al 5 % de la población en 6 o más |
| 1B (8.21) | Nichos efectivos, 150 letras menos 34 | El intervalo entero por encima de 0,5 en las dos → sigue como está, sin «por la causa que sea» | Entero por debajo de 0 → «la falta de sitio sí la favorece»; entero entre −0,5 y 0,5 → «no cambia» | Lo demás |
| 1C (8.19) | ¿Conviven los dos especialistas? Aparte con 75 y con 150 letras | 12 o más de las 16, y 5 o más en cada tabla → «es lo normal» | 4 o menos de 16 y 3 o menos en cada una (contando las dudosas) → «con otras tablas no pasa casi nunca» | Lo demás → «pasa en tantas de tantas», por tabla |
| 1D (8.20) | Especialización con los tóxicos por zonas menos con los tóxicos por igual | En las dos tablas: intervalo de la diferencia entero por encima de 1 nivel, el control entre −1 y 1, y por encima de la capacidad sin efecto → «la especialización por zonas se debe al tablero desigual» | Entero por debajo de 1 en las dos → «apenas especializa» | Lo demás, o si en más de dos simulaciones falta gente en una de las dos zonas |
| 1E (8.23) | ¿Se puebla el cuarto con los dos tóxicos con 150 letras o menos? | Ninguna de 48 | 2 o más de 24 en alguna tabla → «solo con 300 letras» vale solo para la tabla de la nota | Una suelta |

Además, sin criterio y solo para describir: si en el control conviven varias clases de resistencia (para «aunque no una sola», 8.20), 150 letras menos 75, y
cuántas zonas pobladas se vacían.

**Fuerza de la prueba 1C**, para que no engañe un «no concluyente»: si la convivencia saliera por azar la mitad de las veces, 1C diría «lo normal» el
4 % de las veces; si saliera tres de cada cuatro, el 63 %; y si saliera dos de cada tres, como con la tabla de la nota, solo el 35 %.

**Predicciones de Claude** (vistos solo los pilotos de coste, abajo): 1A, se confirma que falta sitio (dos de cada tres). 1B, se confirma. 1C, no concluyente con 75
letras y a medias con 150. 1D, se confirma (nueve de cada diez). 1E, hay que cambiarla (la mitad): con los códigos a mano, 150 letras dan de sobra para las tres
capacidades que hacen falta en ese cuarto.

## Segunda comprobación: las capacidades sin tóxicos con las tablas 1 y 2 (8.10 a 8.13)

Series: 34, 51 y 150 letras, 40 años, mutación 0,002, ventana de los años 20 a 40. Todo igual que en la segunda parte salvo la tabla y las semillas.

**Textos actuales:** 8.10, «Las capacidades compiten por el sitio del cromosoma. La suma de los niveles de las cinco va de 15 con 34 letras a 37 con 300 […]».
8.11, «Con poco sitio, todos renuncian a lo mismo. La fotosíntesis se queda entre 10 y 11 […]; la defensa baja de 12,0 a 1,1 (34), y la reproducción, de 10,0
a 3,5». 8.12, «Esa competencia no da formas de vida distintas […]. Los cazadores no pasan del 0,7 %». 8.13, «Hay más tipos con el cromosoma largo que con el corto».

| Nº | Pregunta | Se confirma | Hay que cambiar la frase | No concluyente |
|---|---|---|---|---|
| 2A (8.10) | Suma de los niveles con 34 letras. Con la tabla de la nota es 15,1, y con 150 letras, 32,2; el punto medio es 23,7 | Intervalo entero por debajo de 23,7 en las dos → «compiten por el sitio» | Entero por encima en las dos → «la mayor parte era la dificultad de encontrar los códigos» | Lo demás |
| 2B (8.11) | A qué se renuncia con 34 letras. Tres respuestas aparte | Fotosíntesis de 9 o más en 7 de 8 en las dos; defensa por debajo de la mitad de la que hay con 150 letras (intervalo de la resta entero sobre 0) | Reproducción, por tabla: 7 de 8 o más por encima de 5, «la conservan»; 7 o más por debajo de 2, «la pierden»; al menos 2 por encima de 5 y 2 por debajo de 2, «depende de la semilla» | Lo demás |
| 2C (8.12) | ¿Hay simulaciones con un 10 % de cazadores durante más de la mitad del tiempo? | Ninguna de las 32 de 34 y 150 letras, ni de las 16 de 51 si da tiempo a tenerlas todas | 2 o más de 8 en alguna condición | Lo demás |
| 2D (8.13) | Número efectivo de tipos, 150 letras menos 34 | Intervalo entero sobre 0 en las dos, siempre con «la medida cuenta códigos» | Entero bajo 0, «es al revés»; entero entre −0,3 y 0,3, «no hay diferencia» | Lo demás |

**Predicciones:** 2A, se confirma, con sumas de 17 a 21. 2B, fotosíntesis conservada, defensa perdida y reproducción conservada en más semillas que con la tabla de
la nota. 2C y 2D, se confirman.

## Tercera comprobación: la depredación que vacía zonas (8.24). Preparada, pero NO encolada

No cabe en las dos tandas de esta jornada. Queda escrita para quien quiera lanzarla.

- **Texto actual:** «La depredación puede deshacer la diversidad. De las 47 zonas con un tóxico que se pueblan con ataque, 13 se vacían después; de las 22 sin ataque, ninguna».
- **Orden:** semillas 209 a 226, tabla 0, 75 letras, 100 años, con `ataqueCromosoma=si` y con `ataqueCromosoma=no` (lo demás, como en la primera comprobación).
  Unos 75 minutos con 6 hilos.
- **Medida:** simulaciones, no zonas, en las que alguna zona con un tóxico pasa del 50 % de ocupación y después baja del 10 %.
- **Criterio:** «se confirma» si con ataque son 5 o más de 18 y sin él ninguna, o cualquier otro reparto con p < 0,05 en la prueba exacta de Fisher de una
  cola; «hay que cambiar la frase» si sin ataque pasa en tantas como con él o en más; lo demás, no concluyente. Si la frecuencia real fuera la vista hasta ahora (3 de 11), saldría que sí el
  57 % de las veces: con 18 semillas la prueba es floja, y eso también es una razón para no darle prioridad.

## Tandas y coste

Una sola lista, en `lanza.sh`, por semillas completas: primero toda la primera comprobación, después la segunda con 34 y 150 letras, y al final la de 51 letras, que solo usa 2C (si no se completa, no se usa). Es reanudable: `compC-1` y `compC-2` son la
misma orden y la segunda sigue donde se quede la primera. No se empieza ninguna simulación que no fuera a acabar dentro de los 112 minutos (el tope de la cola es 120), y el
informe se rehace tras cada una.

```
bash cola.sh compC-1 120 -- bash experimentos/comprobaciones-8/lanza.sh 6 112
bash cola.sh compC-2 120 -- bash experimentos/comprobaciones-8/lanza.sh 6 112
```

La orden de cada simulación (`lista` y `una`, en `lanza.sh`), con `T` 1 o 2 y `S` de 201 a 208:

```
node herramientas/cromosoma-capacidades.mjs --parametros experimentos/08-cromosoma-circular/parametros.json --hilos 1 --semillas S --anios 100 --cadaCsv 10
  --salida …/sustancias-tablaT-LN-sS.csv columnas=64 filas=32 poblacionArranque=125 ataqueCromosoma=si movilidadCromosoma=si reproduccionCromosoma=si
  mortalidad=3.5e-5 mutacionLetra=0.005 toxicos=2 costeToxico=1 longitudCromosoma=N semillaCodigo=T
```

El control añade `repartoSustancias=uniforme` y lleva `--anios 60`. La segunda comprobación quita `mutacionLetra`, `toxicos` y `costeToxico`, y lleva `--anios 40 --cadaCsv 4`.

**Pilotos de coste** (semilla 101, un hilo, con otras seis simulaciones en marcha): la tabla 1 con 150 letras hizo 19 años en 106 s (unos 1 050
organismos, 7 s por año); el control, 7 años en 100 s (2 046 organismos, 14 a 24 s por año); la tabla 2 con 34 letras, 35 años en 113 s (530 organismos, 3 s por año), y con 75
letras, 16 años en 106 s (de 550 a 1 550 organismos, de 5 a 14 s por año). Lo que dejaron ver, y por tanto ya se sabía al escribir las predicciones: con 34 letras
nadie había salido de la zona sin tóxicos en 35 años; con 150, una zona con tóxico se pobló hacia el año 10; con 75, al menos una hacia el 12 y otra hacia el 15.

Son 112 simulaciones: 64 de la primera comprobación (de 130 a 155 minutos con 6 hilos), 32 de la segunda (unos 45) y 16 de 51 letras (unos 25). Entre 200 y 225 minutos,
para unos 215 útiles: lo que puede quedarse sin hacer son las de 51 letras. Son estimaciones, hechas con el Mac cargado.

## Decisiones tomadas

| Decisión | Quién | Alternativa |
|---|---|---|
| Ocho semillas y no doce | Claude, 2026-12-26 | Doce, dejando fuera la segunda comprobación. Repartiendo las simulaciones sueltas entre los hilos, ocho cuestan dos tercios que doce |
| El control, de 60 años | Claude, 2026-12-26 | 100 años, 25 minutos más. Con los tóxicos por igual, la diferencia entre zonas no tiene por qué crecer con el tiempo |
| La tercera comprobación, fuera | Claude, según las prioridades del encargo | Encolarla otro día |
| Exigir lo mismo a las dos tablas | Claude, 2026-12-26 | Juntarlas: más fuerza, pero taparía que dependiera de la tabla |
