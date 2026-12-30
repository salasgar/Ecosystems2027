# Auditoría de los hallazgos 8.26 a 8.30 (varios tipos de ataque)

*Jornada del 2026-12-26. Hecho por Claude (Opus 5.6). Sin revisar por Juan Luis.*

Sobre `origin/main` en `869f43e` (los hallazgos entraron en `8be8874`; el árbol principal, en `4a5b014`, todavía no los tiene). Solo lectura: no se ha simulado nada ni se ha tocado ningún archivo del repositorio, salvo este informe. Continúa `auditoria-hallazgos-8.md`, con el mismo método.

## Resumen

1. **Las cifras publicadas coinciden con los datos guardados.** Lo que hay que corregir es lo que se dice con ellas y lo que se calla.
2. **De los 5 hallazgos: 1 sólido** (8.30, con el recuento por arreglar) **y 4 con matices** (8.26 a 8.29). Ninguno dice más que los datos en su idea principal, pero hay dos frases sueltas que sí: «Todos siguen viviendo de la luz» (8.26) y, en la ficha, «lo único que cambia» entre 150 y 300 letras (8.27).
3. **Problema 1 (8.27): se calla que con 300 letras tampoco se cumple la otra mitad del criterio.** El número de armamentos no supera al del control sin ataques con ningún número de tipos (con cuatro, 1,63 frente a 1,61); con 150 letras sí (1,78 frente a 1,20). El comparador lo dice; la ficha, no.
4. **Problema 2 (8.28): cada defensa se afloja, pero en total se lleva el doble.** La suma de las defensas pasa de 11 a 21 (150 letras) y de 10,5 a 24 (300). «Flojas» solo cuenta la mitad.
5. **Problema 3 (8.26): la subida está rebajada.** Estimando el cociente de totales, va del 6 % al 46 % (150 letras) y del 7 % al 36 % (300). El hallazgo sale reforzado: los comidos por día se multiplican por 15 y por 7, y las demás muertes no cambian.
6. **8.29 se sostiene en lo que niega** («no es *solo* el sitio»). La causa no está medida, y la longitud también cambia lo fácil que es encontrar un código.
7. **8.30: el caso es real, pero «1 de las 10 con cuatro tipos» no cuadra.** Hay 24 simulaciones con cuatro tipos, y las 12 con la regla `mejor` sobreviven todas. Las 10 salen de quitar dos arranques fallidos con un criterio puesto después.
8. **Criterios:** fijados en git nueve horas antes de los resultados (`96fab89`, 03:52; `8be8874`, 13:41) y sin cambios. Cubren 8.26 y 8.27; 8.28, 8.29 y 8.30 son lecturas posteriores, y no se dice.
9. **La simulación más útil:** repetir 1 y 4 tipos con `--cadaCsv 1`, sin tocar código (unos 50 minutos).

**Cómo leer los números.** ± es el error típico entre semillas; «IC», el intervalo del 95 % entre semillas (t de Student). «p» es de una prueba exacta de permutaciones entre semillas, o de Fisher: ninguna estaba prevista y no están corregidas por hacer muchas. Son una orientación.

## Tabla

| Nº | Afirmación | Clase | Semillas | Recalculado | Matiz |
|---|---|---|---|---|---|
| 8.26 | Cada tipo de ataque añade depredación | Matices | 6 por caso; con 4 tipos, 5 y 4 | Sí | Rebajada: 46 % y 36 %, estimado. «Todos» viven de la luz: el 99 % |
| 8.27 | No dan una biodiversidad de armas que dure | Matices | 0 de 9 (0 de 21 con `mejor`) | Sí: máximo, 32 % | Con 300 letras no supera al control. Los códigos sí conviven. Depende del corte del 10 % |
| 8.28 | Se llevan todas las defensas, pero flojas | Matices | 5 y 4 | Sí: 71 y 84 %; 11,2 → 5,2 y 10,5 → 6,1 | La suma de defensas se duplica |
| 8.29 | No es solo por falta de sitio | Matices | 6 frente a 4 | Sí: baja 4,5 ± 0,8 con 300 letras (p = 0,010) | Causa sin medir. Análisis posterior |
| 8.30 | Una población asentada puede extinguirse por la depredación | **Sólido** | 1 caso | Sí, en el CSV y el registro | Denominador puesto después; faltan las 12 de `mejor` |

**Qué quiere decir «recalculado».** El JSON guarda un resumen por semilla hecho con todas las muestras, pero por la herramienta original. De ahí salen, con guion propio, las medias, los errores y las pruebas. Lo independiente es el CSV, con 1 muestra de cada 20: sus medias se apartan de las del JSON como mucho 0,7 puntos en la depredación y 2,2 en la convivencia de armas.

## Lo que vale para los cinco

- **Criterios.** El plan, las medidas y las predicciones están en `96fab89`, y ni ellos ni `armas.mjs` cambian después. El comparador se corrigió después de ver los resultados en dos medidas que no deciden (años de caza y relevos); la ficha lo dice. Las predicciones se escribieron viendo ya tres años de dos pilotos; también lo dice.
- **Una sola cosa cambiada por serie.** Comprobado en los parámetros guardados: entre 1 y 4 tipos solo cambia `tiposAtaqueCromosoma`. Pero ese parámetro trae dos cosas juntas: más ataques posibles y más defensas que mantener. Y pasar de 150 a 300 letras cambia el sitio y la facilidad de encontrar un código, como en 8.10.
- **Clasificación por genes, no por lo que hacen.** «Arma»: un ataque de más nivel que la defensa de al menos el 10 % de la población. «Vive de la luz»: fotosíntesis de más de 7,07. «Llevar una defensa»: tener el código, aunque sea con nivel bajo. Lo único que mide actos son las muertes y la energía de presas.
- **Supervivientes.** Las medias con cuatro tipos son de 5 y 4 semillas. La cabecera de `HALLAZGOS.md` (línea 241) dice 6.
- **Una sola tabla de código, y esta vez no se arregla con otra:** con `semillaCodigo` distinto de 0, los tipos 2 a 4 dejan de ser igual de fáciles de encontrar que el 1 (lo avisa la ficha).

## Hallazgo por hallazgo

H es `experimentos/HALLAZGOS.md`; F, `08-cromosoma-circular/EXPERIMENTO.md`, los dos en `origin/main`.

### 8.26 · Matices (H 244-245, F 1280-1282)

**Dice:** del 5-6 % con un tipo al 31 ± 3 % (150 letras) y al 25 ± 1 % (300). «Todos siguen viviendo de la luz.»

**Dan los datos:**

| Tipos | 150: publicado | 150: totales, estimado | 300: publicado | 300: totales, estimado |
|---|---|---|---|---|
| 1 | 5,4 % | 5,6 [4,7-6,5] | 5,9 % | 7,1 [5,5-8,7] |
| 2 | 12,7 % | 17 [13-21] | 11,8 % | 17 [11-24] |
| 3 | 19,3 % | 27 [17-37] | 19,6 % | 30 [24-37] |
| 4 | 30,9 % | 46 [33-59] | 24,8 % | 36 [31-42] |
| 4, `mejor` | 29,4 % | 43 [28-57] | 29,8 % | 40 [33-47] |

- La estimación pesa cada muestra por sus nacimientos, con 1 de cada 20. Es la de `correcciones-auditoria.md`, rehecha aparte; sale lo mismo.
- **«Cada tipo» se sostiene.** Con las cifras publicadas suben los seis escalones (p de 0,002 a 0,011). Con la estimación, cinco de seis; de 3 a 4 tipos con 300 letras no se distingue: +6 puntos [−1; 13], p = 0,13.
- **En comidos por día es más claro.** Pasan de 3,4 a 52 con 150 letras y de 4,4 a 33 con 300. Las demás muertes se quedan en 57 o 58 al día en todas las series: la depredación se suma, no sustituye a otras muertes.
- **De dónde sale.** Con cuatro tipos ataca más gente (del 32 % de la población al 81-84 %) y cada atacante puede con más presas (del 7 % de las parejas al 12 % con 150 letras y al 9,5 % con 300). El primer efecto es el mayor. No es solo que haya más códigos: en el control cada ataque lo lleva del 2 al 7 % de la población; aquí, del 21 al 45 %.
- **«Todos siguen viviendo de la luz» es demasiado.** Entre el 98,8 y el 99,1 % tiene fotosíntesis bastante, de media. En muestras sueltas los cazadores llegan al 20 %, y al 27 % con tres tipos. La semilla que se extinguió, con el 76 % de cazadores, no entra en la media.
- **La energía de presas (1,4 %) sí se puede comprobar,** al contrario de lo que dice `correcciones-auditoria.md`. Su denominador es la energía que entra, que casi no cambia, porque el tablero sigue lleno. Pesando por organismos y nivel de fotosíntesis sale igual: 1,45 %, frente al 1,45 % sin pesar en las mismas muestras. No está rebajada.
- **La regla `mejor`** (F 1275): con la estimación, la ventaja con 300 letras no se distingue (+4 puntos [−4; 12], p = 0,29). Confirma lo que ya decía la otra rama.
- **El control** (sin ataques) da 0 por definición: no prueba nada sobre este hallazgo. Lo sostiene la comparación entre 1, 2, 3 y 4 tipos.

**Propuesta:** «**Cada tipo de ataque añade depredación.** Con cuatro tipos, los comidos por día se multiplican por 15 con 150 letras y por 7 con 300, y las demás muertes no cambian. La parte de las muertes que son por depredación pasa del 6-7 % a cerca del 46 % y del 36 % (estimado con 1 muestra de cada 20). Casi todos (el 99 %) siguen viviendo de la luz. Medias de las simulaciones que sobreviven: 5 y 4 de 6 con cuatro tipos.»

### 8.27 · Matices (H 246-247, F 1262-1270 y 1283-1285)

**Dice:** con cuatro tipos conviven armas distintas en el 24 ± 3 % y el 15 ± 2 % de las muestras; el criterio pedía más de la mitad.

**Dan los datos:** 23,6 % [14-33] y 14,9 % [9-20]. Por semilla, 32, 20, 27, 12 y 27 %, y 18, 15, 16 y 10 %. Ninguna de las 21 simulaciones con cuatro tipos que sobreviven pasa del 32 %. El «no» es claro con la medida fijada. Faltan cuatro cosas:

- **La otra mitad del criterio.** Pedía además más armamentos que en el control:

| Tipos | 150 letras | Control | p | 300 letras | Control | p |
|---|---|---|---|---|---|---|
| 2 | 1,34 | 1,09 | 0,002 | 1,33 | 1,28 | 0,53 |
| 3 | 1,53 | 1,16 | 0,002 | 1,55 | 1,47 | 0,33 |
| 4 | 1,78 | 1,20 | 0,002 | 1,63 | 1,61 | 0,89 |

  Por eso no es cierto que lo único que cambie entre 150 y 300 letras sea la convivencia con cuatro tipos (F 1268-1270). Con 150 se cumple media condición; con 300, ninguna.
- **El control no es una referencia limpia.** Sin ataques las defensas desaparecen (nivel 0,05 a 0,09), y cualquier código de ataque, aunque sea de nivel 1, cuenta como arma. Con 300 letras «va armado» el 21 % del control, igual que con cuatro tipos. Una semilla del control llega al 27 % de convivencia, más que cualquiera de las cuatro con ataques. No distinguirse de ese control no demuestra que no haya efecto.
- **Los códigos sí conviven, y mucho.** Con cuatro tipos hay 8,8 y 9,9 tipos efectivos de organismo, frente a 1,6 y 2,8 en el control (p de 0,002 y 0,005). La ficha había prometido dar ese número aunque no decidiera (F 1205) y no lo da: remite a `comparacion.txt`, que está vacío en git. No es biodiversidad de modos de vida (es la misma planta con distintos códigos, como en 8.12), pero hay que decirlo.
- **Depende del corte del 10 %.** Para que convivan dos armamentos tiene que ir armado al menos el 20 % de la población, y eso solo pasa en el 48 % (150) y el 44 % (300) de las muestras: con ese corte era casi imposible llegar a la mitad. Con un corte del 5 % el tope sería del 80 % y el 77 %. Con lo guardado no se puede saber qué saldría.

**«A ratos»** es correcto. Con una muestra cada 1,1 años, si conviven en una, conviven en la siguiente el 52 % de las veces con 150 letras y el 25 % con 300. La racha más larga es de 7 muestras seguidas, unos 8 años (150 letras, semilla 5).

**«Con más tipos conviven más a menudo»** (ficha): sí, de 2 a 4 tipos (p = 0,004 y 0,005). La diferencia entre 150 y 300 letras con cuatro tipos es más floja de lo que parece: p = 0,08, y desaparece con `mejor` (17 y 15,5 %).

**Propuesta:** «**No dan una biodiversidad de armas que dure.** Con cuatro tipos conviven organismos con armas distintas en el 24 ± 3 % (150 letras) y el 15 ± 2 % (300) de las muestras; el criterio pedía más de la mitad, y ninguna simulación pasa del 32 %. Con 300 letras, además, no hay más armamentos que en el control sin ataques. Lo que sí conviven son los códigos: de 9 a 10 tipos efectivos, frente a 2 o 3 en el control, casi todos la misma planta con distintos ataques y defensas.»

### 8.28 · Matices (H 248-249, F 1286-1287)

**Dice:** del 71 % al 84 % tienen el código de las cuatro defensas, pero su nivel medio baja de 11 a 5 y 6 sobre 14.

**Dan los datos:** 71 % [61-81] y 84 % [80-87]. Nivel medio, de 11,2 ± 0,7 a 5,2 ± 0,1 (p = 0,004) y de 10,5 ± 0,8 a 6,1 ± 0,2 (p = 0,010).

- **No es un artefacto de la media.** Contando solo a quien lleva la defensa, baja igual (11,4 → 5,7 y 10,8 → 6,4). Mirando solo la defensa del tipo 1, que es el mismo código en todas las series, también (11,2 → 5,3 y 10,5 → 6,6).
- **Están seleccionadas.** En el control, cada defensa la lleva del 3 al 6 %; aquí, del 86 al 98 %.
- **Falta el total.** La suma de las defensas sube:

| Tipos | 1 | 2 | 3 | 4 |
|---|---|---|---|---|
| 150 letras | 11,2 | 16,5 | 19,3 | 20,7 |
| 300 letras | 10,5 | 17,3 | 21,7 | 24,3 |

- **Los ataques también se aflojan,** de 6,2 a 3,5 y de 6,0 a 3,5 en quien los lleva. «Flojas» es sobre 14, no frente a lo que hay que parar. Aun así protegen menos: las parejas en que uno podría comerse a otro pasan del 2 % al 8-10 %.
- **No es que falte tiempo.** Entre los años 50 y 100 la defensa media no tiene tendencia clara: +0,1 ± 0,2 con 150 letras y +1,1 ± 0,8 con 300.
- La medida estaba en la herramienta antes de simular, pero no había criterio para ella. La predicción («con 300 letras, la paz armada de siempre») falló, y la ficha lo reconoce.

**Propuesta:** «**Se reparten la defensa.** Con cuatro tipos, el 71 % (150 letras) y el 84 % (300) tienen el código de las cuatro. En total llevan el doble de defensa que con un tipo (de 11 a 21 y a 24), pero cada una se queda en la mitad: de 11 a 5 y a 6 sobre 14.»

### 8.29 · Matices (H 250, F 1288-1289)

**Dice:** con 300 letras cabe todo y las defensas también se aflojan. La ficha añade que la reproducción baja (de 12,8 a 10,1) y que con 150 se aflojan algo más.

**Dan los datos:**

- **«Cabe todo» es cierto en cuentas:** con cuatro tipos, las once capacidades que sirven ocupan 187 letras de 300.
- **La bajada con 300 letras es clara:** defensa, −4,5 ± 0,8 (p = 0,010); reproducción, −2,7 ± 0,2 (p = 0,005).
- **«Con 150 se aflojan algo más»** solo se apunta como bajada: 6,0 frente a 4,5, diferencia de 1,5 ± 1,1, menos del doble del error que pide la ficha. Con cuatro tipos sí hay diferencia de nivel: 5,2 frente a 6,1 (p = 0,008).
- **Que la longitud cuenta se ve mejor en la suma de niveles:** al pasar de 1 a 4 tipos crece 7,3 ± 1,3 con 150 letras y 13,6 ± 1,5 con 300. Pero la longitud cambia el sitio y la facilidad de encontrar códigos.
- **La causa está sin medir,** y la ficha lo dice (F 1307). Además de la suya (mantener más genes con mutación de 0,005), hay otra que no menciona: con los ataques repartidos entre cuatro tipos, cada defensa para solo una parte y se selecciona menos. No necesita que falte sitio ni que haya mucha mutación.
- **No responde a una pregunta fijada.** La 3 preguntaba si la *biodiversidad de armas* cambia con la longitud. Esto es una lectura posterior.

**Propuesta:** «**La falta de sitio no lo explica todo.** Con 300 letras caben enteras todas las capacidades, y aun así cada defensa baja de 10,5 a 6,1 y la reproducción de 12,8 a 10,1. No se sabe por qué: puede ser la mutación, que cuesta más de compensar con más genes, o que cada defensa sirve contra menos ataques. Análisis hecho después de ver los datos.»

### 8.30 · Sólido, con el recuento por arreglar (H 251-252, F 1254-1258 y 1290-1291)

**El caso es real** (150 letras, cuatro tipos, `azar`, semilla 6):

- El tablero está lleno (de 2 034 a 2 047 organismos) del año 9 al 19: «asentada» es correcto.
- En el año 20 baja a unos 1 000 y en el 22 a 391. Las muertes por depredación van del 78 al 95 % y los cazadores llegan al 76 %.
- En el año 23 quedan 21, con el ataque 2 y una fotosíntesis media de 7,0, por debajo de los 7,07 que hacen falta. Desaparece el día 8 245. Es el mismo final que en 8.18: se comen a los demás y lo que queda no vive de la luz.

**El recuento, no:**

- «1 de las 10 simulaciones con cuatro tipos» calla que hay otras 12 con cuatro tipos y la regla `mejor`, y no se extingue ninguna. La ficha precisa «y la regla `azar`»; `HALLAZGOS.md`, no.
- «Que superan el arranque» no es lo que mide la herramienta: según ella, las 12 de `azar` lo acaban. Se quitan dos (300 letras, semillas 3 y 5) por ser «arranques fallidos». Es razonable (la 3 no tuvo nacimientos en ninguna muestra y se fue apagando), pero se decidió después de ver los datos.
- 1 de 10 tiene un IC del 0,3 al 45 %; 1 de 22, del 0,1 al 23 %. Frente a 0 de 36 con uno a tres tipos no indica nada (p = 0,22 y 0,38): no se puede decir que más tipos traigan más extinciones.

**Propuesta:** «**Una población ya asentada puede extinguirse por la depredación,** como en 8.18: con cuatro tipos y 150 letras, un tablero que llevaba diez años lleno se vacía en cuatro. Es un caso entre 22 simulaciones con cuatro tipos, sin contar dos que no llegaron a arrancar. Un solo caso no da una frecuencia.»

## Incoherencias entre documentos

| Qué | Dónde | Arreglo |
|---|---|---|
| «Sin resultados todavía» | F 1135, frente a «hechas» en el apartado siguiente | Quitar la línea y enlazar los resultados |
| «6 semillas» para todas las medias | H 241 y F 1228 | «6 semillas; con cuatro tipos y `azar`, 5 (150 letras) y 4 (300)» |
| «La tabla entera, en `comparacion.txt`» | F 1229: el archivo está vacío en git | Rehacerlo cuando estén los totales. La salida original está en `lote.log`, en el árbol de `experimento-8`, fuera de git |
| «Lo único que cambia es que…» | F 1268-1270 | Añadir que con 300 letras los armamentos no superan al control |
| «Del 5 % al 31 %» | `capacidades/descripcion.html` 74 | Lo mismo que 8.26 |
| «No se puede estimar» la energía de presas | `correcciones-auditoria.md` y la ficha de esa rama («sin rehacer») | Sí se puede: no cambia (ver 8.26) |

## Qué simulaciones harían falta

**Coste:** cada serie de 6 semillas y 100 años tardó unos 12 minutos con 6 hilos y el Mac libre (`lote.log`). Con la cola actual tardará bastante más. Lo demás está escalado desde ahí.

```
# en bash, no en zsh
P=experimentos/08-cromosoma-circular/capacidades/parametros.json
R=experimentos/08-cromosoma-circular/resultados/tipos-totales; mkdir -p $R
H="node herramientas/cromosoma-capacidades.mjs --parametros $P --hilos 6 --armas 1 --cadaCsv 1"
```

**1. Los totales de 1 y 4 tipos** (8.26; de paso, las rachas de 8.27). Unos 50 minutos. Con las mismas semillas salen las mismas simulaciones, y con `--cadaCsv 1` el CSV trae todas las muestras: basta para dividir totales sin tocar el código. Con 2 y 3 tipos, otros 50.

```
for L in 150 300; do for T in 1 4; do
  $H --semillas 1,2,3,4,5,6 --anios 100 --salida $R/L$L-t$T.csv --resumenes $R/L$L-t$T.json mutacionLetra=0.005 longitudCromosoma=$L tiposAtaqueCromosoma=$T
done; done
```

Mejor aún si antes la herramienta guarda cuántos organismos hay de cada armamento: así se puede repetir 8.27 con cortes del 5 % y del 10 %. Es un cambio pequeño en `medirArmas`.

**2. Por qué se aflojan las defensas** (8.29). La mitad de mutación, y el doble de años para compensar que se encuentran más despacio: unos 50 minutos. Más sitio todavía: unos 25.

```
for T in 1 4; do
  $H --semillas 1,2,3,4,5,6 --anios 200 --salida $R/L300-mut0025-t$T.csv --resumenes $R/L300-mut0025-t$T.json mutacionLetra=0.0025 longitudCromosoma=300 tiposAtaqueCromosoma=$T
  $H --semillas 1,2,3,4,5,6 --anios 100 --salida $R/L600-t$T.csv --resumenes $R/L600-t$T.json mutacionLetra=0.005 longitudCromosoma=600 tiposAtaqueCromosoma=$T
done
```

Criterio, para escribirlo antes de lanzar: si con la mitad de mutación la bajada de 1 a 4 tipos es menor que 4,5 en más del doble del error, pesa la mutación. Si con 600 letras es menor, pesaba el sitio. Si ninguna cambia, lo más probable es que cada defensa se seleccione menos.

**3. Más semillas para las extinciones** (8.30 y las 5 y 4 semillas de los demás). 12 semillas nuevas con cuatro tipos y las dos longitudes, unos 50 minutos. Antes hay que fijar qué es un arranque fallido (por ejemplo, no llegar a 1 000 organismos). Solo merece la pena si se quiere dar una frecuencia.

```
for L in 150 300; do
  $H --semillas 7,8,9,10,11,12,13,14,15,16,17,18 --anios 100 --salida $R/L$L-t4-mas.csv --resumenes $R/L$L-t4-mas.json mutacionLetra=0.005 longitudCromosoma=$L tiposAtaqueCromosoma=4
done
```

**No necesitan simulación:** todas las redacciones propuestas y las incoherencias.

## Qué no se ha comprobado

- El motor: se ha leído la regla de ataque (`js/motor/capacidades.js`) y hace lo que dice la ficha, pero no se ha probado.
- La depredación con totales es una **estimación**. Solo por usar 1 muestra de cada 20, la de cuatro tipos y 150 letras puede ir del 40 al 50 %.
- El «71 % y 84 %» de 8.28 sale solo del JSON: esa medida no está en el CSV.
- Los relevos del ataque que más mata y los pilotos se han leído, no rehecho.
- Los guiones están en `/private/tmp/claude-501/s/779390949202/scratchpad/auditoria-8-26/` (`lee.py` y `a1.py` a `a7.py`), carpeta temporal.
