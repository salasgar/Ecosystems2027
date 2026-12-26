# Experimento 22: ¿muchas crías baratas o pocas caras, según la latitud?

**Característica:** 9, ciclo vital; y, si conviven dos estrategias, 1, biodiversidad. La segunda pregunta es un
criterio con cifras para la 1 y la 3 ([FILOSOFIA.md](../../FILOSOFIA.md), «Otras características posibles» E y B).

## Las preguntas

1. El gen de la **reserva** que se da a cada cría, ¿se queda en valores distintos según la latitud: crías baratas
   donde la tierra se vacía y se repuebla cada año, y caras donde el tablero está siempre lleno?
2. ¿Gana una de las dos maneras o conviven dos en el mismo sitio?
3. ¿Hay más variedad genética cerca del ecuador que cerca de los polos?

## En qué cambia el modelo

En nada: no hay ninguna regla nueva. Es el ecosistema del [experimento 1](../01-coste-de-moverse/EXPERIMENTO.md)
(solo errantes) con `testigos = cinco` y `costeTestigos = no` (un gen testigo gratis por cada gen) y el tablero de
**64 columnas × 64 filas** (la mitad de ancho que el de la ficha 1, para que quepan las corridas; la latitud va por
filas).

Por qué el experimento 1 y no el 2 o el 3: en los tres se vacía cada invierno la tierra de más de 45° (hallazgo 11),
pero en el 2 y el 3 cambia además la mezcla de especies según la latitud (hallazgo 12), y el gen de la reserva
quedaría confundido con ella.

Ya medido antes (`resultados/latitud/`, una semilla, otro motor, con las tres especies): la mediana de la reserva
era 84 cerca del ecuador, 69 a media latitud y 68 en el polo, y la de su testigo (de pago) 76, 56 y 58. Lo nuevo aquí:
varias semillas, el control sin estaciones, las crías a lo largo de la vida de cada organismo, cuál de las reservas
deja más descendencia, la forma del reparto (una joroba o dos) y la variedad y los linajes por latitud.

Una advertencia sobre lo que puede pasar: en los polos **todos mueren cada invierno**, así que lo que allí se
seleccione en verano desaparece con ellos; cada primavera llega gente de latitudes medias. Una diferencia por latitud
tiene que rehacerse cada año.

## Diseño

- Cuatro condiciones, 6 semillas (1-6), 120 años:
  `base`; `sinest` (`inclinacion=0`: sin estaciones, todo el tablero igual); `fijo5` (`costeCriaFijo=5` en vez de 30:
  tener muchas crías sale mucho menos caro) y `fijo5-sinest`.
- Cuatro franjas de |latitud| (0-22,5° · 22,5-45° · 45-67,5° · 67,5-90°), norte y sur juntos, cada hemisferio en su
  estación. Se mira en los solsticios y equinoccios.
- Se miden los **años 91-120**. La comparación principal es en el **equinoccio de otoño** local, cuando todas las
  franjas están llenas.
- El parentesco se sigue sin tocar el motor, con el rastro de linaje (`herramientas/crias.mjs`): identificador,
  fundador y una marca distinta por organismo que se reparte de nuevo cada 10 años.

## Medidas, criterios y predicciones (escritos antes de la tanda principal)

**1. La reserva por latitud.** En cada semilla, D = media de los años 91-120 de la mediana de ln(reserva) en la franja
67,5-90° menos la de la franja 0-22,5°, en el equinoccio de otoño. Lo mismo con el testigo (Dt).
- *Hay diferencia por latitud* si, con estaciones, D tiene el mismo signo en al menos 5 de las 6 semillas, |media de
  D| ≥ 0,10 (un 10 %, lo que cambia una mutación típica), |media de D| es mayor que |media de Dt| y en el control sin
  estaciones |media de D| es menos de la mitad.
- **Predicción de la hipótesis:** D < 0 (crías más baratas hacia el polo). **La desmiente:** |D| < 0,10, D > 0, o la
  misma diferencia sin estaciones.

**2. El compromiso y quién deja más descendencia.** De los nacidos en los años 91-118, por franja de nacimiento: crías
por organismo en toda su vida, fracción que llega a criar y, por quintiles de reserva, cuántos de sus hijos llegan a
criar (nietos, en la práctica).
- **Predicción:** en todas las franjas, más reserva es menos hijos; y el quintil que más hijos que crían deja es más
  bajo (reserva menor) en las franjas 3 y 4 que en la 1. **La desmiente:** el mismo quintil gana en todas las franjas.
  Ojo: esta medida mezcla lo que hace el gen con dónde y cuándo se ha nacido.

**3. ¿Una joroba o dos?** En cada muestra (años 91-120) se mira el reparto de ln(reserva) de una franja en una fecha:
histograma de anchura 0,1 suavizado; hay *dos jorobas* si entre dos máximos hay un fondo de como mucho el 70 % del
menor, con al menos el 10 % de los organismos a cada lado.
- *Conviven dos estrategias* en una franja si hay dos jorobas en al menos la mitad de las muestras y 20 puntos más que
  en el testigo. **Predicción:** no las habrá (no hay nada en las reglas que premie dos extremos a la vez).

**4. Variedad por latitud.** En el equinoccio de otoño, años 91-120, por franja:
- desviación típica de ln de los **testigos** de la reserva, la capacidad y el umbral (la medida neutra);
- número de **marcas** distintas esperadas en 100 organismos, medio año después de repartirlas y nueve años y medio
  después;
- número de **fundadores** distintos en 100 organismos;
- desviación típica de los genes útiles.
- **Predicción:** más variedad en la franja 0-22,5° que en la 67,5-90° (razón ecuador/polo ≥ 1,2 en al menos 5 de las
  6 semillas) y sin ese gradiente sin estaciones. **La desmiente:** razón menor de 1,2 o de signo contrario, o el
  mismo gradiente sin estaciones.

## Cómo repetirlo

Desde la raíz del repositorio (unas 2 horas con 6 hilos):

```
bash experimentos/22-crias-baratas-o-caras/lanza.sh
node herramientas/resumen-crias.mjs
```

## Decisiones tomadas

| Decisión | Quién |
|---|---|
| Sin reglas nuevas; control sin estaciones; al menos 6 semillas | la coordinadora de la jornada, 2026-12-26, sin revisar por Juan Luis |
| Base = experimento 1; tablero 64 × 64; 120 años; testigos gratis; variante `costeCriaFijo=5`; criterios numéricos | Claude, 2026-12-26, sin revisar por Juan Luis |
