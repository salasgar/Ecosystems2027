# Experimento 25: colonias. ¿Evoluciona el quedarse pegado a la madre?

**Característica:** 4, el camino hacia la pluricelularidad ([FILOSOFIA.md](../../FILOSOFIA.md#4-el-camino-hacia-la-pluricelularidad)).
Toca de refilón la 2 (cooperación entre parientes).

**Estado (2026-12-26):** motor, tests, herramientas y diseño hechos. Falta la tanda.

Es solo el **primer paso**: vivir en colonia. Que los miembros de una colonia se repartan el trabajo queda fuera (ver «Lo que queda para después»).
La idea viene de las notas de Juan Luis recogidas en [IDEAS.md](../IDEAS.md#superorganismos-y-pluricelulares).

## Preguntas

1. Si a los organismos se les da la posibilidad de quedarse unidos a su madre al nacer, **¿la selección natural hace subir esa tendencia?**
2. ¿Hace falta que haya quien ataque?
3. ¿Cuesta algo estar unido, si no da ninguna ventaja?
4. En el mismo mundo y momento, ¿le va mejor al que nace unido que al que nace suelto?
5. ¿Se llega a lo mismo empezando con todos unidos?

## La base

El [experimento 6](../06-ataque-fotosintesis-defensa/EXPERIMENTO.md): cada organismo reparte 100 unidades entre ataque, fotosíntesis y defensa.
No hay plantas ni cazadores definidos de antemano. Se usa con **combate al azar** (`combate = azar`), tablero de 64 × 32, luz uniforme de 4 y
arranque con 125 organismos. Por qué esta y no otra:

- Con el combate determinista los ataques se apagan solos (la «paz armada», hallazgo 6.2). Con el combate al azar no se apagan: a cada
  organismo se lo comen a los dos o tres días de media (127 muertes por organismo y año, según los informes del 6).
- Es más barata que el cromosoma del experimento 8, y su recambio da más de cien generaciones por año.

## En qué cambia el modelo

El código está en `js/motor/uniones.js`. Todo se enciende con `uniones = si`. Apagado, no se gasta azar y todo da lo mismo número a número.

- **Un gen, `apego`, entre 0 y 1**: la probabilidad de que cada hija de ese organismo nazca **unida** a él. Decide el gen de la madre. Muta sumándole una
  normal de desviación 0,05 y rebota en 0 y en 1.
- **Un testigo, `testigoApego`**, que muta igual y no hace nada. Va en todos los mundos.
- La hija unida nace en una de las 8 casillas vecinas de su madre. La suelta nace donde diga `radioCria`, como siempre.
- **La unión se deshace** al morir uno de los dos, o si uno cambia de casilla.
- **Una colonia** es un grupo de organismos conectados por uniones. Como solo se unen madre e hija, **son parientes por construcción**, y dos
  colonias no se juntan nunca. Al morir una madre, sus hijas quedan en trozos separados.
- Todos empiezan con apego 0: solitarios.

La unión sola no hace nada. Lo que hace va en dos opciones:

- **`defensaUnida` (la ventaja).** Para comerse a un organismo hay que ganarle a él **y a cada uno de los que están unidos directamente a él**. Cada uno
  saca su número entre 0 y su defensa, y cuenta el mayor, no la suma: por muchos que sean, nunca pasa de la defensa del mejor. Si el ataque A es menor que
  todas las defensas, con k unidos se gana con probabilidad A^(k+1) / ((k+2) · producto de las k+1 defensas). Con ataque 4,7 y defensa 33, un 7 %
  suelto y un 0,7 % con un solo unido.
- **`anclaUnida`.** Quien está unido a alguien no se mueve, y tampoco paga el salto.

**Nadie reconoce a su colonia**: un organismo puede atacar y comerse a otro de la suya. En ese caso el atacante no cuenta como defensor.

### De dónde sale el coste

No hay ninguna multa por estar unido. Esto es lo que el motor cobra ya, mirado en el código:

| Coste imaginable | ¿Existe? |
|---|---|
| El del interior no tiene casilla libre para criar | Existe, pero le pasa igual a un suelto rodeado de vecinos, y el tablero está lleno al 99 %. Solo es un coste **de estar unido** si las sueltas pueden nacer más lejos |
| Las hijas unidas compiten por el sitio con su madre y sus hermanas | Lo mismo: solo cuenta si las sueltas se alejan |
| Darse sombra | **No existe.** Cada casilla recibe su luz, haya quien haya alrededor |
| No poder moverse | Existe con `anclaUnida`, pero casi nadie se mueve en un tablero lleno: en los pilotos no se nota |

Con las crías siempre al lado (`radioCria = 1`, como en el 6), nacer unida o suelta es nacer en el mismo sitio, y **la unión sale gratis**. Que un gen gratis y
útil suba enseña poco. Por eso hay dos familias de series:

- **`cerca`** (`radioCria = 1`): unidas y sueltas nacen al lado. Aquí está el control neutro.
- **`lejos`** (`radioCria = 3`): las sueltas nacen en cualquiera de las 48 casillas a tres pasos o menos; las unidas, en las 8 de al lado. **Aquí quedarse
  pegado tiene un precio que sale de las reglas, y es la familia que decide.**

## Series

30 años cada una. El orden es el de [lanza.sh](lanza.sh). Si la tanda llega a su tope, falta lo último.

| Serie | Radio | Defensa unida | Ancla | Otros | Semillas |
|---|---|---|---|---|---|
| `cerca-neutro` | 1 | no | no | **control neutro**: la unión existe y no hace nada | 12 |
| **`lejos-defensa`** | 3 | sí | sí | **la que decide** | 12 |
| `lejos-ancla` | 3 | no | sí | el coste sin la ventaja | 12 |
| `lejos-sin-ataque` | 3 | sí | sí | nadie ataca; mortalidad al azar de 4,5 · 10⁻⁴ | 12 |
| `cerca-defensa` | 1 | sí | sí | la ventaja casi gratis | 12 |
| `cerca-sin-ataque` | 1 | sí | sí | nadie ataca; la misma mortalidad | 8 |
| `cerca-ancla` | 1 | no | sí | solo no poder moverse | 8 |
| `lejos-desde1` | 3 | sí | sí | todos empiezan con apego 1 | 8 |
| `lejos-ataque-bajo`, `-alto` | 3 | sí | sí | 0,005 y 0,2 intentos de ataque por ciclo, en vez de 0,05 | 8 |
| `r8-ancla`, `r8-defensa` | 8 | no / sí | sí | las sueltas nacen a 8 pasos o menos | 8 |
| `lejos-sin-ancla` | 3 | sí | no | los unidos pueden moverse, y al hacerlo se sueltan | 8 |

- **Sin ataques** nadie muere apenas, y habría una generación por año. Por eso la mortalidad al azar se sube hasta dar el mismo recambio que ponían
  los ataques (unas 125 muertes por organismo y año).
- **El mundo sin la regla** (tercer control) no necesita tanda: con `uniones = no` y estos mismos parámetros, dos años, radios 1 y 3 y
  semillas 1 y 2, el motor da **lo mismo, número a número,** que el de `origin/main` (commit `571a5e5`).
- **Presupuesto:** 124 simulaciones de 30 años. Un año cuesta unos 7 segundos en un hilo con la máquina ocupada: calculo entre 70 y 90 minutos con 6 hilos. Tope, 120.

## Medidas

Cada 36 días: población, genes con su reparto en décimas, muertes por causa y tamaños de las colonias. Las medias son de los años 21 a 30.

- **Exceso:** apego medio menos testigo medio, en el mismo mundo. Descuenta la deriva, el empujón de la mutación (que lleva de 0 a 0,5 a cualquier gen sin
  efecto) y el número de generaciones, que cambia mucho de un mundo a otro.
- **Colonias:** parte de la población en colonias de 2 o más y de 5 o más; tamaño de la colonia en la que vive un organismo cualquiera; qué parte de las de 5
  o más sigue teniendo 5 o más a los 3, 10, 30 y 90 días.
- **Unidos frente a sueltos.** En los años 21 a 30, cada 108 días se marcan todos los nacidos en dos días y se mira cuántos viven y cuántos descendientes vivos
  tienen (ellos incluidos) a los 3, 10, 30 y 90 días. Se comparan **dentro de cada décima del apego de la madre**: ahí, quién nace unido lo decide un sorteo.
  Es un experimento al azar dentro del mismo mundo y el mismo día. **Ventaja** es la diferencia de descendientes a los 30 días.
  En las series `lejos`, la ventaja incluye la del sitio en que se nace.

## Criterios, fijados antes de la tanda

Las cuentas están en `herramientas/colonias-analisis.mjs`, comiteado a la vez que esta ficha. Los intervalos son del 95 % entre semillas (t de Student;
Welch para las diferencias).

**Cuándo hay datos.** Una semilla vale si llega viva al final y el gen ha tenido 50 generaciones o más. Hacen falta dos tercios de las semillas previstas, y
nunca menos de 5. Si no, la respuesta es «sin contestar», que no es un no.

**0. El control neutro** tiene que dar un exceso con su intervalo dentro de ±0,10. Si no, el testigo no sirve de vara de medir, y las preguntas 1 y 2 se quedan sin contestar.

**1. Evoluciona**, en `lejos-defensa`, si se cumplen las tres:
- el exceso medio es de 0,15 o más, y su intervalo queda por encima de 0;
- es 0,15 mayor que el de `lejos-ancla`, con el intervalo de la diferencia por encima de 0;
- el intervalo del apego queda por encima de 0,5, que es a donde tiende, sin pasar, un gen sin efecto que empieza en 0.

**No evoluciona** si el intervalo del exceso, o el de la diferencia, queda entero por debajo de 0,15, o el del apego por debajo de 0,5. **Cualquier otra cosa es «no concluyente».**
Subir por selección es cumplir las tres. Subir igual que en el control es quedarse con un exceso cercano a 0 aunque el apego haya subido de 0 a 0,5.
La misma cuenta con `cerca-defensa` frente a `cerca-neutro` (1b) dice qué pasa cuando sale gratis.

**2. Hace falta quien ataque** si en `lejos-sin-ataque` el intervalo del exceso queda por debajo de 0,15 y `lejos-defensa` lo supera en 0,15, con el intervalo por encima de 0.

**3. Estar unido cuesta** si, sin defensa, el exceso es de −0,05 o menos y su intervalo queda por debajo de 0. No cuesta si el intervalo queda por encima
de −0,05. Se mira en `cerca-ancla`, `lejos-ancla` y `r8-ancla`.

**4. Nacer unido da ventaja** si son 0,10 descendientes más a los 30 días, con el intervalo por encima de 0. En `cerca-neutro` el intervalo tiene que quedar dentro de ±0,10: es la prueba
de que la medida no inventa ventajas.

**5. Se llega a lo mismo** desde los dos extremos si la diferencia de apego entre `lejos-desde1` y `lejos-defensa` queda dentro de ±0,10.

**6.** `lejos-ataque-bajo`, `-alto`, `lejos-sin-ancla` y `r8-defensa` son exploratorias: se dan sus cifras, sin veredicto.

## Pilotos

Semilla 101, de 6 a 10 años, una por caso. No cuentan como resultado, pero las predicciones están escritas **después** de verlos:

| Piloto | Apego al acabar | Testigo | Muertes por ataque, por organismo y año |
|---|---|---|---|
| neutro, radio 1 | 0,52 | 0,54 | 128 |
| ancla, radio 1 | 0,49 | 0,55 | 125 |
| defensa, radio 1 | 0,88 | 0,26 | 4 |
| sin ataque, radio 1 | 0,43 | 0,51 | 0 |
| ancla, radio 3 | 0,35 | 0,47 | 134 |
| **defensa, radio 3** | **0,88** | 0,28 | 4 |
| sin ataque, radio 3 | 0,36 | 0,61 | 0 |
| defensa, radio 3, ataque 0,005 | 0,82 | 0,29 | 2 |
| defensa, radio 3, ataque 0,2 | 0,90 | 0,25 | 9 |
| defensa, radio 3, desde apego 1 | 0,89 | 0,72 | 4 |

La decisión de poner la familia `lejos` como la que decide se tomó con estos pilotos: con radio 1 no se veía ningún coste.

## Predicciones

1. Evoluciona, en las dos familias: apego entre 0,85 y 0,92 con defensa. No llega a 1 porque la mutación lo empuja hacia abajo.
2. Hace falta quien ataque: sin ataques, el exceso es negativo con radio 3 (entre −0,10 y −0,25) y casi cero con radio 1.
3. Estar unido no cuesta con radio 1 y sí con radio 3 (exceso entre −0,05 y −0,15). Con radio 8, algo más.
4. Con defensa, el que nace unido deja a los 30 días unos 0,6 descendientes más. Sin defensa y con radio 3, algo menos que el suelto.
5. Se llega a lo mismo desde los dos extremos.
6. **Las colonias casi acaban con los ataques** (de unas 125 muertes por organismo y año a menos de 10), y aun así el apego no baja, porque al que nace
   suelto se lo comen. Entre el 65 % y el 80 % de los organismos vive en colonias de 5 o más. Las mayores no pasan de unas decenas: se parten cuando muere alguien del medio.
7. Dudo de si los unidos bajan su defensa y se aprovechan de la de los demás. En los pilotos no se ve.

**Qué me haría concluir que no evoluciona:** que en `lejos-defensa` el apego se quedara al nivel de su testigo, o no pasara de 0,5, con los datos suficientes. **Un sí tiene un alcance corto:** la
defensa compartida está puesta en las reglas. Lo que se pone a prueba es si basta para que la unión se extienda desde cero y pagando su precio, no que la ventaja aparezca sola.

## Límites conocidos de antemano

- La ventaja la hemos diseñado nosotros, y es grande: un solo unido divide por diez la probabilidad de ser comido. Otra más débil podría no bastar. No hay serie para eso.
- Los mundos con colonias tienen unas 5 generaciones por año, y los demás más de 100. Por eso el testigo de `lejos-defensa` va atrasado hacia su 0,5 y el exceso sale algo mayor
  de lo que sería a la larga. De ahí la tercera condición del criterio 1, que no depende del testigo.
- La ventaja del criterio 4 es la del que nace. La madre también gana una defensora, y eso no se mide aparte.
- Los pocos que mueren en el mismo ciclo en que nacen no entran en las cohortes.

## Antecedentes

Buscados el 2026-12-26. He leído las fichas y los resúmenes, no los artículos.

- **Un depredador basta para que aparezcan grupos.** Boraas, Seale y Boxhorn (1998), «Phagotrophy by a flagellate selects for colonial prey: a possible origin of multicellularity», *Evolutionary Ecology*
  12, 153-164 ([ficha](https://bvbvf1.bib-bvb.de/vufind/PrimoRecord/cdi_proquest_miscellaneous_16518616)). Un alga que llevaba miles de generaciones viviendo suelta (*Chlorella*) formó grupos en menos de 100 generaciones al añadir un
  flagelado que se la come. **Predice** que aquí el apego suba cuando hay ataques y no cuando no los hay. Diferencia: allí el que ataca es otra especie y no cabe el grupo en su boca; aquí
  atacan los propios organismos, y el grupo se defiende.
- **Grupos hechos de madres e hijas que no se separan.** Ratcliff, Denison, Borrello y Travisano (2012), «Experimental evolution of multicellularity», *PNAS* 109, 1595-1600
  ([doi](https://doi.org/10.1073/pnas.1115323109)). Levaduras seleccionadas por hundirse deprisa: en 60 pases, las diez poblaciones formaron grupos «copo de nieve», por divisiones sucesivas y no por
  juntarse células sueltas. **Predice** que la unión entre madre e hija basta para formar colonias si ser grande tiene premio, sea cual sea. Aquí el premio no crece con el tamaño de la colonia, solo con tener a alguien unido.

## Cómo repetirlo

```
node --test tests/uniones.test.js
bash experimentos/25-colonias/lanza.sh 6     # entre 70 y 90 minutos con 6 hilos; deja los datos en /tmp/eco-cola/exp25-crudos
node herramientas/colonias-analisis.mjs /tmp/eco-cola/exp25-crudos
```

Se puede cortar y volver a lanzar: no repite lo que ya está. Una semilla suelta:
`node herramientas/colonias.mjs --parametros experimentos/25-colonias/parametros.json --serie prueba --semillas 1 --anios 10 --desde 5 --salida /tmp/prueba`.

## Decisiones tomadas

Las tres primeras vienen del encargo de la sesión coordinadora de la jornada. Todas son de Claude, 2026-12-26, **sin revisar por Juan Luis**.

| Decisión | Por qué | Alternativa |
|---|---|---|
| Un gen de apego y uniones entre madre e hija | Lo más simple que forma colonias | Que se unan también vecinos sin parentesco |
| Ventajas en opciones aparte y sin tipos de organismo | `FILOSOFIA.md` | — |
| Controles: neutro, sin ataques y sin la regla | Separar selección, deriva y mutación | — |
| Base: experimento 6 con combate al azar | Es la barata que mantiene los ataques | Segunda parte del 8 |
| Cuenta la mejor defensa de los unidos, no la suma | Tiene tope y no añade parámetros | Suma con tope, o media |
| Decide la familia `lejos` (radio 3) | Con radio 1 estar unido es gratis | Decidir con radio 1 |
| Decide el gen de la madre | El sorteo se hace antes de que nazca la hija, porque de él depende dónde nace | El de la hija |
| Quien está unido no se mueve; sin ancla, quien se mueve se suelta | Lo más simple | Que la colonia se mueva entera |
| Sin reparto de energía entre unidos | Una regla cada vez, y el reparto EXP tiene reservado el 14, sobre donar energía | Añadirlo después |

## Lo que queda para después

- **Que se repartan el trabajo:** si el del borde y el del interior acaban con genes o conductas distintas. Con un gen de defensa que dependa de cuántos unidos se tienen podría verse.
- **Una ventaja más débil:** que los unidos defiendan solo a veces, para encontrar a partir de cuánto compensa.
- **Reparto de energía** entre unidos, cuando esté hecho el experimento 14.
- **Colonias que se reproducen como colonias**, y no miembro a miembro.
- **El anclaje al fondo** de la idea del ecosistema lacustre: que la ventaja sea llegar a la luz, y no defenderse.
