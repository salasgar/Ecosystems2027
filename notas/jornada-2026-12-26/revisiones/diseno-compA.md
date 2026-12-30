# Revisión del diseño: comprobaciones de los hallazgos 1 a 6 (`compA-1` y `compA-2`)

26-12-2026, por la noche. Commits revisados: `729ef52` y `f2887d6` (rama `comprobaciones-1-a-6`). Rutas relativas a `experimentos/comprobaciones-1-a-6/`.

**Veredicto: conviene corregir antes de correr.** Los bloques 1, 2, 5 y 7 contestan algo tal como están. El 4.2 no: compara tamaños con arranques distintos, y en 64 × 32 el resultado ya se sabe y lo da el arranque. Se arregla con dos números en `lanza.sh`, sin gastar más máquina.

«Verificado» = leído en el código o calculado con los datos guardados. Las potencias son simulaciones mías con las funciones estadísticas de `analiza.mjs` y datos sintéticos. No he lanzado ninguna simulación.

## Problemas serios

**1. 4.2 (a y b): el arranque decide el resultado** (`lanza.sh` l. 69, 72 y 100; `PLAN.md` l. 95-116). *Cambia la tanda.*
Verificado con los CSV guardados del experimento 4, rama con carnívoros, medias:

| Punto | Carnívoros sembrados | Mínimo que se repone | Repuestos en 30 días | Día 30: carnívoros / herbívoros | Se quedan sin herbívoros |
|---|---|---|---|---|---|
| 64 × 32, luz 2,4 (6 parejas) | 19 | 40 | 699 | 58 / 32 | 5 de 6, **los días 40, 40, 40, 50 y 60** |
| 128 × 64, luz 2,4 (6) | 79 | 40 | 345 | 47 / 112 | 0 de 6 en 10 años |

- En 64 × 32 se meten 8 veces más repuestos por casilla. El bloque 3b repite ese mismo punto con otras semillas, así que saldrá «hay que añadir que se hunden con luz uniforme» casi seguro, y por el arranque. Al quitar las extinciones anteriores al día 356, que era el control del experimento, quedaría 1 pareja de cada 6. Ese recuento se imprime, pero no decide.
- En 256 × 128 pasa lo contrario: el mínimo (40) es la octava parte de lo sembrado (320 en el piloto), así que la reposición ayuda menos que en 128 × 64. Un «no se hunden» podría venir de ahí.
- *Arreglo mínimo:* `minimoArranque=40` en 3a, y en 3b que **decida la serie con `minimoArranque=3`**, en el sitio de la actual (cuesta lo mismo). La de 10 pasa al final, como apoyo. Exigir para «hay que añadir» que el intervalo pase del 50 % también sin las parejas con extinciones antes del día 356; si solo pasa con ellas, «se hunden en el arranque». Los umbrales 10/12, 2/12, 18/24 y 6/24 están bien calculados.

**2. Presupuesto: con las cifras del autor, «desde abajo» no se queda a medias, no empieza** (`lanza.sh` l. 95; `PLAN.md` l. 192-199). *Cambia la tanda.*
Acumulado: bloque 1, 50 min; 2, 70; 3a, 103; 3b, 121; 5, 169; 6a, 204; 7, 215. Quedan unos 13 de los 228, y cada simulación de 6b pide 22 para empezar. El 8 y el 9 tampoco acabarían. **Sin veredicto quedan** «un solo punto de llegada» (19), la ampliación del 6.11 y el control del arranque del 4.2, que por eso no puede ir el último. No hay margen del 25 % (lección 4): con un 25 % más de coste, el 5 acaba en el 211 y el 6a también se queda sin veredicto.
*Arreglo:* el bloque 7 a 10 años (el análisis solo usa los años 0 y 10: ahorra unos 4 min); y pedir una tercera tanda corta para 6b y 8, o escribir ya que no se harán. El lanzador salta lo que no cabe, es reanudable y rehace el informe tras cada bloque: eso está bien.

**3. Hallazgo 19: «se detiene» puede salir por falta de datos** (`PLAN.md` l. 165-171; `analiza.mjs` l. 211). *Solo análisis y ficha.*
- Se dice «se detiene» si el cambio entre los años 81-100 y 131-150 no se distingue de 0 (lección 1). *Arreglo:* exigir que el intervalo quepa entero en ±0,1 por siglo. Es alcanzable: con la dispersión de los datos guardados (0,078), el semiancho con 12 semillas es 0,05.
- El plan da por hecho que en 64 × 32 «se para en torno a 0,70 desde el año 100». Con su propia medida, en `latitud/fidelidad-por-latitud.csv` (6 semillas) sale **+0,12 por siglo [0,03; 0,20]**: aún subía.
- Que baje de 0,85 no indica selección: la mutación sola la llevaría de 0,95 a unos 0,54 en el año 140 (con el ritmo de 60 años del plan). *Arreglo:* dar el veredicto también frente a 0,54, no solo frente a 0,85.

**4. Hallazgo 12: la serie de recambio no iguala el recambio, y sus huecos también se colonizan** (`PLAN.md` l. 37-40 y 58-60; `analiza.mjs` l. 113). *Solo análisis y ficha.*
- Iguala las muertes totales de una semilla en el año 3 (6 348 y 6 921), no las de cada organismo: con estaciones la ocupación es del 78 %, así que son 3,1 frente a 4,3 al año (el 71 %). También cambia de qué se muere: de hambre el 4 % frente al 78 %.
- No estropea la decisión. Si vaciarse no importara, se esperaría una pérdida de −1,8, y el criterio la detecta el 93-99 % de las veces.
- Lo que falla es la frase prevista. Cada muerte al azar abre un hueco, así que ganar ahí sigue siendo ganar colonizando. *Arreglo:* si pierden en esa serie, escribir «ganan también llenando huecos sueltos: no hace falta que se vacíe una franja entera», y no «donde nada se vacía». Dar las muertes por organismo y año de las tres series.
- La combinación de las dos series **sí está fijada antes** y el código la cumple.

**5. 6.11: la equivalencia en ±3 casi no puede salir** (`PLAN.md` l. 142-151). *Solo ficha, salvo que se amplíe.*
El 3 es la diferencia entre 13,5 y 16,5 que estimó la auditoría juntando 24 ejecuciones: es el efecto esperado, no un margen de «da igual». Con las dispersiones guardadas (4,8 con luz 4 y 3,5 con luz 10) y entre 4,2 y 6 sin ataque (supuesto mío):

| Semillas por serie | Si no hay efecto, sale «equivale» | Si el efecto es −3, sale «lo bajan» |
|---|---|---|
| 12 | 7-34 % | 48-67 % |
| 18 | 35-70 % | 68-84 % |
| 24 | 59-87 % | 80-93 % |

*Arreglo:* dejar escrito que con 12 el «no concluyente» es lo más probable si no hay efecto, y qué frase se propondrá entonces (la diferencia con su intervalo, sin «no hay selección»). Si se añade máquina, este es el mejor sitio.

**6. Hallazgo 14: puede fallar la premisa, y la frase dice más de lo medido** (`lanza.sh` l. 59-62; `PLAN.md` l. 75-84). *Cambia la tanda.*
- El hallazgo se midió en los años 21-30 y aquí se miden los 11-20. En el piloto (año 3) los de rumbo viven **más**: 79,7 días frente a 76,0. *Arreglo:* 30 años midiendo los 21-30 en las tres series que deciden, y la cuarta (sin estaciones, que no decide) al final: unos 3 minutos más en total.
- El criterio está bien definido. Potencia, si solas no difieren y juntas difieren en 27 días: 95 % con una desviación entre semillas de 8 días, 68 % con 12 y 35 % con 18. Esa desviación no se conoce: las tres semillas originales están juntas en el informe.
- «Solas viven igual» demuestra que la diferencia aparece al competir, no que sea «de dónde vive cada una». Escribirlo así y dejar el sitio como explicación probable.

## Observaciones menores

- En 12 y 14, un lado del criterio exige intervalo y el otro («al menos la mitad») solo la estimación: con una pérdida de justo la mitad, sale «hay que cambiar» el 50 % de las veces. Decirlo o exigir intervalo en los dos.
- Paz (6.11): el 0,009 % es el máximo sin el gen **con luz 4**; con luz 10 es el 0,001 %. Usar 0,009 en las dos es prudente, pero con luz 10 ya falló 1 de 6 semillas: confirmar con las dos luces sale unas 2 de cada 3 veces. Decir que el control es histórico, no de esta tanda.
- Vida media (14): los errantes van a menos y eso alarga algo su edad media al morir (estimo 3-4 días de los 27).
- 4.2 (a): en 128 × 64 hubo extinciones hasta el día 2 520 de 3 560. Si en el tablero grande tardan más, 10 años se quedan cortos; la frase prevista ya lo limita a ese plazo.

## Comprobado y bien

- **Fallo de `especies.mjs`: es real y el análisis lo esquiva bien.** Cada fila lleva 33 valores para 27 nombres. Las posiciones que lee `analiza.mjs` (año 1, especies 3-5, fidelidad 22, décimas 23-32) son las correctas. Por nombre, «fidelidad» daría los inmóviles de la cuarta especie.
- **No afectó a nada publicado.** Los seis CSV de los experimentos 2 y 3 son del 8-12, tienen 27 columnas y son anteriores al cambio a cinco especies (`08a8fcf`, 9-12). El otro programa que los lee por nombre, `graficas-descripciones.mjs`, usa esos. Se rompería si alguien los regenerase: conviene arreglar la cabecera.
- Las cabeceras de `cadena.mjs` y `capacidades.mjs` cuadran con sus filas. Muestras independientes donde toca; parejas solo dentro del mismo mundo.
- Hallazgo 20: potencia de sobra (−0,059, desviación 0,015 en las seis semillas guardadas).
- Dispersión del hallazgo 12 con estaciones, recalculada: cambio de −2,5, desviación 1,15. Si sin estaciones no pierden nada, se confirma el 79-100 % de las veces; con una pérdida de −0,6 en la serie de recambio, el 30-74 %.

**Sin comprobar:** los costes por año (salen de pilotos cortados, con la máquina cargada), la dispersión de las series sin estaciones y sin ataque, y el lanzador en marcha.

Guiones: `/private/tmp/claude-501/s/779390949202/scratchpad/revisor-compA/` (`previos.mjs`, `potencia.mjs`, `coste.mjs`, `columnas.mjs`).
