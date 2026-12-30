# Revisión del diseño del experimento 27 (competencia por la luz)

- **Fecha:** 2026-12-26
- **Commits revisados:** `93e32b5` y `81a96bc` (rama `experimento-27`)
- **Veredicto:** conviene corregir antes de correr. Casi todo es análisis y ficha; las series principales valen como están.

No he lanzado simulaciones. He leído el código, los JSON y `.eco` de los pilotos, y he pasado datos sintéticos por `luz-analisis.mjs`. Guiones en `/private/tmp/claude-501/s/779390949202/scratchpad/revisor27/`.

## Problemas serios

**1. El criterio 1 (la tragedia) da «SÍ» aunque la captura no se seleccione.** `luz-analisis.mjs:185-200`, `EXPERIMENTO.md:118`.
La captura empieza repartida entre 0 y 1, así que un gen neutro se queda hacia 0,5, muy por encima de la mejor captura fija (0,15-0,2), y con 0,5 ya se pierde casi la mitad de la luz.
*Verificado:* puse en `sorteo` una captura neutra (0,5 ± 0,1 entre semillas) y el guion contestó «=> SÍ» (captura +0,38 [0,31; 0,45]; luz perdida 0,43 [0,37; 0,49]). En el piloto `sorteo` el testigo está en 0,59 y la captura en 0,71: lo seleccionado es mucho menos que lo que mide el criterio.
**Arreglo (análisis y ficha):** exigir además que captura menos `testigoCaptura`, dentro de cada mundo, tenga el intervalo entero por encima de 0. Los datos ya se guardan.

**2. El criterio 6 (`lado1`) fallará casi seguro por una razón ajena a la competencia.** `EXPERIMENTO.md:136`, `luz-analisis.mjs:65-67`.
Con una casilla por zona llegan 2 unidades, no 4: sobran 0,996 en vez de 2,996, y la misma altura da un «gasto» tres veces mayor. Para quedar por debajo de 0,15 la altura tendría que bajar de 0,30, pero solo por mutación ya pasa de ahí. El piloto se hizo con coste 0,1; la tanda usa 0,5.
*Calculado:* un modelo de mutación y coste da altura 0,68 con coste 0,1 (el piloto dio 0,74) y 0,35 con coste 0,5, o sea, un gasto de **0,18**. Con esa altura el guion dice «SE QUEDA A MEDIAS», que se leería como media carrera sin nadie con quien competir.
**Arreglo (análisis y ficha):** «no hay carrera» si la altura no supera a la de su testigo (intervalo de la diferencia por debajo de una cifra fijada antes, por ejemplo +0,2). Corregir también la predicción 6.

**3. La 4b no mide el coste: mide el tamaño de la mutación.** `EXPERIMENTO.md:39-41` y `130`, `lanza.sh` (`coste0.1`, `coste5`).
El razonamiento del autor es correcto, pero incompleto. Por cómo está escrito `luz.js`, multiplicar el coste por *a* y dividir entre *a* tanto `sigmaAltura` como `suerteAltura` da el mismo mundo. Por tanto:
- con `sigmaAltura` fija en 0,1, `coste5` equivale a coste 0,5 con mutaciones diez veces mayores, y `coste0.1` a mutaciones cinco veces menores. Eso explica que el gasto baje a 0,92, 0,76 y 0,80 con costes 5, 20 y 100;
- «el coste no puede parar la carrera» solo vale con suerte 0. Con suerte, lo que cuenta es coste × suerte, y subir el coste sí la frena: en los pilotos con suerte 1, el gasto por organismo baja de 2,92 a 1,96 al pasar el coste de 0,5 a 8.

**Arreglo (ficha):** presentar la 4b como sensibilidad al tamaño de la mutación, y limitar la frase a «sin suerte». Las dos series pueden ir al final.

**4. La suerte gradúa la ventaja, pero W no es la ventaja.** `EXPERIMENTO.md:37-41` y `151-154`.
Nacen cientos de crías por cada una que se queda, y se quedan las de número alto. *Verificado en los `.eco`:* la mediana del número en el primero de cada zona es 0,990, 0,995 y 0,996 con W = 16, 64 y 256. Entre quienes compiten, la suerte vale unas 0,14, 0,31 y 0,93 unidades de altura, no 16, 64 y 256.
La gradación ordena bien las series, pero «hace falta una suerte de 64 a 256» no puede leerse como «más de diez veces lo que esperaba (6)»: en unidades efectivas, el umbral de los pilotos está entre 0,3 y 1, por debajo de 6. La explicación de la predicción 4 («una ventaja minúscula, repetida») es una hipótesis, y esta otra la explica mejor.
**Arreglo (cambia lo que se guarda, no la simulación):** añadir en `luz.mjs` los deciles de `sorteoLuz` de todos y del primero de cada zona, y dar el umbral también en unidades efectivas. Ahora solo queda en los `.eco`, que `lanza.sh` excluye del `.tar.gz`. Si no se toca `luz.mjs`, incluir en el tar los `.eco` de las series con suerte.
Además, «no la hay» (< 0,15) no se compara con `sorteo`: con W = 256 el piloto da altura 0,73 frente a 0,37. Añadir esa resta como dato.

**5. El criterio 2, solo, no separa «para dar sombra» de «por interés propio»; el 3 sí, razonablemente.** `EXPERIMENTO.md:35`, `121-127`; `luz.js`, `repartirLuz`.
- Con `vuelve` sigue habiendo sombra: se descuenta de la zona lo que cada uno aprovecha. Solo desaparece la del exceso. La frase «ya no hace sombra» no es exacta.
- Lo que uno gana para sí por capturar más también cambia. *Calculado* con la ocupación de los pilotos: al subir la captura, el ingreso propio crece 0,63 frente a 0,37 (sombra / vuelve) con captura 0,7, y 0,25 frente a 0,32 con 0,8. Sin que importen los demás, la diferencia esperada no es 0, y «ACAPARAN» o «DEJAN PASAR» puede salir por eso.
- Esas cifras casi no cambian con el radio de las crías (0,63 y 0,73; 0,37 y 0,37), así que la resta de restas del criterio 3 sí lo cancela en buena parte. Si acaso, se queda corta, porque con `vuelve` también se puede ceder luz a parientes.

**Arreglo (ficha y textos del informe):** que la 2 diga «capturan más / menos cuando el exceso se pierde», y reservar «dejan pasar» y «acaparan» para cuando la 3 dé sí. Un control más limpio, para otra tanda: que el exceso se reste de otra zona al azar.

## Respuesta a los seis puntos

1. **Altura y suerte:** problemas 3 y 4.
2. **Predicciones tras los pilotos:** no contaminan ningún criterio. El segundo commit no cambia cifras ni cortes; solo añade un dato informativo a la 7. Los pilotos usan la semilla 101 y la tanda, de la 1 a la 18. Dos reservas: la prueba que cambió la predicción 7 usó `altura` con las **semillas 1 y 2** y los mismos parámetros, así que la tanda repetirá esos tres años (usar de la 3 a la 14, o decirlo); y el umbral «entre 64 y 256» describe los pilotos, lo único nuevo son 128 y 1024.
3. **Parentesco:** potencia buena. Con 12 semillas y una desviación entre semillas de 0,03 (supuesta; en el tiempo es de 0,01 a 0,03), el criterio 3 sale con probabilidad 0,96 si el efecto es 0,08 y 0,49 si es 0,05. El 2 con crías lejos quedará a menudo en «no concluyente» si el efecto es 0,04, como en el piloto.
4. **Series fijas con 6 semillas:** sí deciden el criterio 1, contra la lección 8, pero no importa: apenas varían y el margen es de 0,5. Lo que hay que arreglar es que el guion las da por buenas **con 2 semillas** (`luz-analisis.mjs:188`; verificado). Exigir las 6 y decir la excepción en la ficha.
5. **Presupuesto:** rehecho por rondas, 65 minutos: coincide. Con un 50 % más serían 97 y el corte de 90 solo quitaría apoyo. Es reanudable y el informe se rehace tras cada serie.
6. **Orden:** bueno. Las cinco primeras (unos 14 minutos) contestan la 2, la 3 y la 4. La cola se ha reordenado mientras revisaba: sumando los topes de lo que ahora tiene delante, empezaría como tarde el lunes hacia las 8:00 y cabría entera (con el orden anterior eran las 10:30, y solo habrían entrado esas cinco). Mejoras: el bloque `fija*` antes de `neutro` y `altura-gratis` (el testigo ya es un control neutro en cada serie), `lado1` antes de las suertes y los costes al final. Ya no es la última: detrás van `exp8bio-tanda2` y `exp8bio-tanda3`.

## Observaciones menores

- `EXPERIMENTO.md:102`: el piloto con «captura fija 0,125» se hizo con **0,1** (`neutro-101.json`). Con 0,125 la cuenta da 0,88; el máximo esperado es 0,90, con 0,15.
- Criterio 7 en `altura`: solo usa zonas de 3 o más, que son del 5 al 10 %. Dar también las de 2, donde sale lo mismo (7 crías el primero; 19 y 21 el segundo).
- Criterio 8: con la captura ya estable, ganar dentro obliga casi a perder entre zonas. No son dos pruebas independientes.
- Criterios 2 y 3: no comprueban que la captura haya dejado de moverse. `capturaAntes` ya se calcula; basta con mirarlo.
- Si algún mundo de `altura` se extingue por la carrera, sale de la cuenta de los genes. Decir cuántos son junto al veredicto.

## Comprobado y bien

- Apagada, la regla no llega a ejecutarse ni gasta azar (leído; no he repetido las 28 comparaciones del autor).
- El reparto, el orden, los empates, la herencia y la cuenta de la selección hacen lo que dicen, y los tests los cubren (leídos, no ejecutados).
- El análisis trata las series como independientes y distingue sí, no, no concluyente y sin datos. Las ramas 4, 4b, 4c y 5, que en el informe de ensayo del autor salen sin datos, funcionan con datos sintéticos.
- **Sin comprobar:** la desviación real entre semillas, el piloto `altura` de la tabla (no he encontrado su archivo) y la bibliografía.
