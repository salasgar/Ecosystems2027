# La paz armada a 1 000 años

Ampliación del [experimento 6](../../EXPERIMENTO.md). Característica 1, biodiversidad. Simulada y analizada el 2-1-2027. **Sin revisar por Juan Luis.** Las medidas y los criterios se fijaron el 25-12-2026, antes de simular.

## Las preguntas

- **Pregunta 2: ¿es definitiva la paz armada?** Los resultados del experimento 6 son de 40 años.
- **Pregunta 3: con mucha luz, ¿por qué el ataque queda por encima de la cifra sin efecto?** ¿Selección de ahora o un resto de los
  primeros años? (Hallazgo 6.3.)

## Respuestas cortas

- **Pregunta 2, luz 4: la paz sigue**, en las 6 semillas.
- **Pregunta 2, luz 10: ni «sigue» ni «se rompe»** con el criterio fijado. La depredación de los últimos 20 años es entre 1,6 y 4,0 veces la
  de los años 21-40, y solo en 3 semillas de 6 no pasa del doble. Exploratorio: no crece con los siglos y se queda en el 1,2 % de las muertes.
- **Pregunta 3: no concluyente** con el criterio fijado. Exploratorio: apunta a un resto de los primeros años, sin descartar una selección
  pequeña.

## Cómo repetirlo

Desde la raíz del repositorio, con el motor del commit `c4e54fde` (`paz-g10` se acabó con `3403fed5`, que solo añade resultados). Cada
tramo para a los 8 minutos; se repite la misma orden mientras salga con código 3.

```
node herramientas/tanda.mjs --parametros experimentos/06-ataque-fotosintesis-defensa/parametros.json \
     columnas=64 filas=32 poblacionArranque=125 caracteristicaNeutra=si \
     --semillas 1,2,3,4,5,6 --anios 1000 --muestra 89 --franjas 8 --bloque 100 --hilos 4 \
     --estado /tmp/exp-estado/T03/paz-g4 --limite-minutos 8 \
     --salida experimentos/06-ataque-fotosintesis-defensa/resultados/largas/paz-g4
# paz-g10: lo mismo con ganancia=10, y paz-g10 en --estado y --salida
node experimentos/06-ataque-fotosintesis-defensa/resultados/largas/analiza.mjs
```

| Archivo | Qué es |
|---|---|
| `paz-g4.csv.gz`, `paz-g10.csv.gz` | Cuatro muestras al año por semilla, con luz 4 y con luz 10 |
| `paz-g4.txt`, `paz-g10.txt` | Informes de las tandas, con todos los parámetros |
| `resumen.txt` | Las medidas fijadas, calculadas por `analiza.mjs` |

Tablero de 64 × 32, seis semillas, 1 000 años. Ninguna se extingue; el tablero está lleno (2 048 organismos). Dos avisos:

- **Filas quitadas en `paz-g10`.** Dos tramos se solaparon y dejaron 4 880 filas repetidas, idénticas, en las semillas 1 y 2 (años 801 a
  861). Se quitaron antes de analizar; quedan 40 000 por semilla, sin repetidas.
- **La parada anticipada de `paz-g4` no se miró.** El diseño dejaba parar desde el año 500 si nada cambiaba. Se corrió hasta el 1000, así
  que no falta ningún dato. En `paz-g10` se miró en los años 500, 600, 700 y 800 y no se cumplía.

**Comprobación:** las medias de los años 31 a 40 son las de `neutra-g4.txt` y `neutra-g10.txt` del experimento 6.

## Medidas fijadas (`resumen.txt`)

Medias de las seis semillas; cada valor es la media de los 20 años que acaban en el que se indica. Entre paréntesis, la desviación típica
entre semillas.

| Luz 4 | Año 40 | 200 | 400 | 700 | 1000 | Pendiente, años 701-1000 (por siglo) |
|---|---|---|---|---|---|---|
| Ataque | 5,08 (0,11) | 5,68 (0,42) | 5,62 (0,54) | 5,65 (0,30) | 5,68 (0,31) | −0,14 (0,16) |
| Fotosíntesis | 62,7 (0,7) | 62,1 (0,7) | 62,3 (0,6) | 62,0 (0,8) | 62,2 (0,7) | 0,32 (0,21) |
| Defensa | 27,3 (0,5) | 26,3 (0,4) | 26,4 (0,3) | 26,6 (0,8) | 26,3 (0,6) | −0,19 (0,20) |
| Cifra sin efecto | 4,90 (0,28) | 5,92 (0,56) | 5,73 (0,30) | 5,74 (0,46) | 5,77 (0,26) | |
| Ataque − sin efecto | 0,18 (0,27) | −0,24 (0,66) | −0,11 (0,72) | −0,10 (0,55) | −0,10 (0,40) | |

| Luz 10 | Año 40 | 200 | 400 | 700 | 1000 | Pendiente, años 701-1000 (por siglo) |
|---|---|---|---|---|---|---|
| Ataque | 8,38 (1,87) | 8,79 (0,68) | 9,12 (0,89) | 8,39 (0,64) | 9,19 (0,42) | −0,13 (0,32) |
| Fotosíntesis | 39,4 (2,6) | 40,3 (1,5) | 39,9 (2,0) | 41,6 (1,7) | 41,0 (0,8) | −0,06 (0,59) |
| Defensa | 45,4 (2,0) | 43,1 (1,8) | 41,6 (2,0) | 41,2 (1,0) | 41,5 (1,3) | −0,03 (0,60) |
| Cifra sin efecto | 6,83 (1,19) | 7,81 (0,61) | 9,33 (1,01) | 8,82 (0,42) | 8,40 (0,71) | |
| Ataque − sin efecto | 1,55 (0,88) | 0,97 (1,08) | −0,21 (1,20) | −0,43 (0,67) | 0,79 (0,96) | |

Muertes por depredación por cada 1 000 organismos y año, semilla por semilla:

| Semilla | Luz 4, años 21-40 | 181-200 | 981-1000 | Razón final / 21-40 | Luz 10, años 21-40 | 181-200 | 981-1000 | Razón final / 21-40 |
|---|---|---|---|---|---|---|---|---|
| 1 | 13,3 | 40,0 | 13,2 | 0,99 | 3,1 | 5,9 | 4,9 | 1,56 |
| 2 | 16,4 | 19,3 | 22,6 | 1,38 | 12,0 | 15,7 | 31,7 | 2,65 |
| 3 | 17,3 | 33,6 | 33,0 | 1,90 | 5,4 | 14,8 | 10,1 | 1,86 |
| 4 | 18,9 | 26,5 | 21,6 | 1,14 | 7,6 | 5,7 | 13,6 | 1,80 |
| 5 | 18,3 | 22,4 | 19,1 | 1,05 | 4,3 | 14,2 | 9,9 | 2,28 |
| 6 | 79,9 | 25,1 | 13,9 | 0,17 | 4,4 | 15,6 | 17,8 | 4,01 |
| **Media** | **27,4** | **27,8** | **20,6** | | **6,1** | **12,0** | **14,7** | |
| Parte de todas las muertes | 2,7 % | 2,8 % | 2,1 % | | 0,6 % | 1,2 % | 1,5 % | |

Ataque − cifra sin efecto con luz 10, para la pregunta 3:

| Semilla | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|
| Año 40 | 0,88 | 2,69 | 0,86 | 2,47 | 1,72 | 0,69 |
| Año 1000 | 1,08 | 1,28 | 1,67 | −0,62 | 1,51 | −0,19 |

Las demás medidas, semilla por semilla, en `resumen.txt`.

## Lectura con los criterios del diseño

| Pregunta | Lectura | Qué pedía | Qué sale |
|---|---|---|---|
| 2, luz 4 | **La paz sigue** | Razón de 2 o menos en al menos 5 de 6 | 6 de 6 |
| 2, luz 10 | La paz sigue | Lo mismo | 3 de 6: **no se cumple** |
| 2, luz 10 | Se rompe | Razón de 10 o más en al menos 2 | Ninguna: **no se cumple** |
| 3 | Resto de los primeros años | Año 1000 por debajo de un cuarto del año 40, en al menos 5 de 6 | 2 de 6 |
| 3 | Selección de ahora | Año 1000 por encima de tres cuartos del año 40, en al menos 5 de 6 | 3 de 6 |
| 3 | **No concluyente** | Lo demás | **Esto** |

## Exploratorio, decidido después de ver los datos

Sale de las columnas `ataque_media`, `defensa_media`, `neutra_media`, `organismos` y `dif_muertesDepredacion` de los dos `.csv.gz` (grupo
`todos`): media de cada año y después media de los años que se indican, por semilla. Entre corchetes, intervalo del 95 % con 6 semillas (t
de Student). Los tramos se eligieron mirando las series, así que estos intervalos son optimistas.

**La depredación no crece con los siglos** (muertes por cada 1 000 organismos y año, media de las seis semillas):

| Siglo | 2.º | 3.º | 4.º | 5.º | 6.º | 7.º | 8.º | 9.º | 10.º |
|---|---|---|---|---|---|---|---|---|---|
| Luz 4 | 27,0 | 27,7 | 26,8 | 26,8 | 24,6 | 23,1 | 21,0 | 23,3 | 24,6 |
| Luz 10 | 12,0 | 10,6 | 12,4 | 9,5 | 12,7 | 10,8 | 12,8 | 11,6 | 12,1 |

- **Con luz 10, los años 21 a 40 fueron más tranquilos que los demás**, y por eso falla el criterio. De 201 a 1000 hay 11,6 muertes por
  cada 1 000 [11,1, 12,0], el 1,2 % de todas, casi iguales en las seis semillas (11,2 a 12,1). Son unas 1,9 veces las de los años 21-40.
- **Hay rebrotes, y se apagan.** Contando desde el año 21, los mayores son del primer siglo: con luz 10, 3 714 muertes por cada 1 000 en el año 84 (semilla 5); con
  luz 4, 2 507 en el año 66 (semilla 5). Años con más de 200 por cada 1 000, sumando las seis semillas, en 21-200, 201-600 y 601-1000:
  13, 10 y 3 con luz 4; 3, 1 y 2 con luz 10.

**La ventaja del ataque con luz 10 desaparece al promediar:**

| Años | Ataque − sin efecto, luz 4 | Ataque − sin efecto, luz 10 |
|---|---|---|
| 21-40 | 0,18 [−0,11, 0,46] | 1,55 [0,63, 2,47] |
| 101-200 | −0,16 [−0,42, 0,10] | 0,96 [0,03, 1,89] |
| 201-1000 | −0,015 [−0,079, 0,049] | 0,17 [−0,38, 0,71] |
| 501-1000 | −0,02 [−0,11, 0,06] | 0,28 [−0,16, 0,73] |

- De los años 21-40 a los 201-1000 la diferencia baja en las seis semillas con luz 10: −1,39 [−2,69, −0,09]. Una ventaja de hasta unas 0,7
  unidades sigue siendo posible.
- **Una sola ventana de 20 años no podía decidir la pregunta 3.** Entre los años 201 y 1000, las 240 ventanas de 20 años con luz 10
  tienen de media 0,17, pero una desviación de 1,36: van de −3,92 a 3,36. Ese ruido es casi tan grande como la diferencia del año 40.
- **Lo que cambia es la cifra sin efecto, que sube, y no el ataque, que baje.** De los años 21-40 a los 201-1000, con luz 10, la cifra sin
  efecto sube 1,84 [0,91, 2,78] y la defensa baja 3,70 [1,56, 5,84], las dos en las seis semillas. El ataque no cambia de forma
  distinguible: 0,45 [−1,65, 2,56].
- **A los 40 años el reparto aún no había llegado a su sitio con luz 10.** La defensa pasa de 45,4 a 41,7.

## Hipótesis, sin comprobar

Puede que en los primeros años, con mucha depredación, la selección bajara la cifra sin efecto más que el ataque, que entonces servía. Ya
en paz, la mutación las iguala en uno o dos siglos. Es lo que se espera de un resto de los primeros años, pero el diseño no lo mide.

## Límites

- Solo vale para 64 × 32, luz fija de 4 y de 10, combate determinista y 1 000 años. El hallazgo 6.3 habla también de luz 20, donde la
  diferencia era mayor (5,64): no se ha alargado.
- Seis semillas: «en las 6» es lo más que se puede afirmar.
