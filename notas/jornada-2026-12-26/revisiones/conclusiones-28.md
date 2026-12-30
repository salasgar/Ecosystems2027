# Revisión de las conclusiones del experimento 28 (carroña)

28-12-2026, 17:00. Revisado: rama `experimento-28`, commit `0b3ebbb`, más la nota `28-carrona.md` del árbol principal (sin comitear).

**Veredicto: las conclusiones se sostienen, con matices que hay que escribir. Se puede fusionar con los cambios M1 a M6 (solo texto).**

Todo lo que sigue está calculado o leído por mí, salvo lo marcado como *supongo*. Líneas: de los archivos en `0b3ebbb`.

## GRAVE

Ninguno. Los veredictos salen de los criterios tal como estaban antes de la tanda, y las cifras coinciden con los datos.

## MEDIO

- **M1. «Lo normal es que todos coman un poco» no sale de los datos.** Está en `EXPERIMENTO.md` 11, `descripcion.html` 11 e `IDEAS.md` 40 («casi siempre los come un poco todo el mundo»). La 3c da «todos un poco» en 4 de las 15 series con carroña comestible (`s1`, `s2`, `s2-tarde`, `s3-sin-ataque`).
  En las cinco de s = 3 con menos carroña, entre el 98 y el 100 % de los organismos saca de ella menos del 5 %. En la regla más simple (`minima`), el 56,5 %. Además, 28.1 (`HALLAZGOS.md` 590) dice «casi todo el mundo» para s = 2, donde un 31 % apenas la prueba.
  *Arreglo:* «Si especializarse compensa poco o nada y hay bastante carroña, la mayoría come un poco (89 % con s = 1, 67 % con s = 2)». En 28.1, «la mayoría» en vez de «casi todo el mundo».
- **M2. En 28.7, el grupo no es «el triple de grande».** Lo es su **parte** de la población (28,0 % frente a 8,8 %). Con estaciones hay poco más de la mitad de organismos (1121 frente a 2024), así que en número son 313 frente a 178: **1,8 veces**. En `HALLAZGOS.md` 598 y `EXPERIMENTO.md` 264 («mucho mayor») y 340.
  *Arreglo:* «el grupo pesa el triple: el 28 % de la población (en número, 1,8 veces, porque hay menos organismos) y el 59 % de las capturas; 6 mundos, sin criterio».
- **M3. La hipótesis de las 79 unidades choca con datos de la propia tanda que no se enseñan.** Está bien marcada como posterior en la ficha (307-319) y en la nota, y no se usa como explicación probada. Pero:
  - En la nota (línea 29), «en las series de exponente 3 en que no aparece habría 84 o menos» **es falso**: en `s3-sin-ataque` (s = 3, 0 mundos de 12) habría **387**, y en `s3-sin-ataque-igual` (7 de 12), 230.
  - En `s3-estaciones` el grupo se mantiene en los 6 mundos con **35,7 [32,9; 38,6]** unidades por casilla. No la refuta (cambian la luz y los huecos), pero 79 no es un mínimo general. El punto 10 del informe (`carrona-analisis.mjs` 425) y la tabla de la ficha no incluyen esas series.
  - *Arreglo:* limitar la hipótesis a «con ataques y luz uniforme», dar el 35,7 en contra y corregir la frase de la nota.
- **M4. Falta la sensibilidad de `s3-sin-ataque-igual`, que el criterio 2 manda dar «junto al veredicto»** (`EXPERIMENTO.md` 113). Está en `informe.txt` 170, pero no en la ficha (238) ni en 28.6 (597). Con el hueco en 0,3 contarían **0 mundos de 12** y con 0,7, **12 de 12**: la pregunta 5 pasaría de SÍ a NO según el umbral. Los 5 que no cuentan tuvieron dos grupos algún año antes.
  *Arreglo:* añadirlo en los dos sitios, como ya se hace con s = 2,5.
- **M5. «Solo un 1 % vive casi solo de carroña» usa un denominador que engaña.** Es el 1,05 % de **todos** los organismos, pero el **21 % [19; 23] de los del grupo** (G de 25 o más, con un día o más). «Casi nadie vive solo de carroña» (`EXPERIMENTO.md` 249), `descripcion.html` 13 y la nota (21) lo usan para rebajar al grupo de `s3`.
  *Arreglo:* «el 1 % de los organismos, uno de cada cinco de los del grupo». Dato útil que falta: el 96 % de los del grupo saca de la carroña más de la mitad de su energía, así que «vive de ella» vale también uno a uno.
- **M6. La app no dice que con s = 3 el especialista era lo esperable.** Sí lo dicen la ficha (197, 300), `HALLAZGOS.md` (593) y la nota (31). `descripcion.html` 11-12 dice que la ventaja está puesta en las reglas y presenta el resultado como hallazgo. Tampoco dice que el cuerpo de 30 es un añadido y que sin él no hay grupo.
  *Arreglo:* en la línea 12, «Era lo esperable; lo que no sabíamos es a partir de cuánto y que siguiera cazando». En la 14, «o si quitamos el cuerpo de 30 unidades que les hemos puesto a los muertos».

## MENOR

- **Intervalos de la pregunta 6.** `EXPERIMENTO.md` 209 dice «95 %» y «años 6 a 10»; [6,0; 11,4] y [0,02; 0,55] son del **97,5 %** y de los años **8 a 10**. Decirlo en 239, 338 y `HALLAZGOS.md` 596. (Al 95 %, 8,7 % [6,4; 11,0]: tampoco decide.)
- **La palabra «carroñero».** El detalle de la app (`js/ui/carrona.js` 18) escribe «carroñero 45» de alguien que caza: mejor «cifra carroñera 45». `descripcion.html` 40, «que haya carroñeros»: mejor «que haya un grupo así». En la ficha (234) va con su matiz y es el texto que fijaba el criterio.
- **Cómo se define el grupo.** `HALLAZGOS.md` 588 dice que es «una medida de lo que hace cada organismo». Con más exactitud: el grupo se delimita por el **gen** (un hueco en el reparto de G) y después se mide de qué vive.
- **«No está puesto que siga cazando tanto»** (`EXPERIMENTO.md` 302). No está puesto, pero las reglas lo favorecen: solo la carroña lleva exponente y el combate es al azar «para que un ataque pequeño sirva de algo» (53). Además ya se vio en los pilotos.
- **28.4.** El «0 de 6 con s = 2» no dice nada de llegar tarde: con s = 2 tampoco hay grupo desde el principio (0 de 12). Y que se vaya al quitar la carroña sale de las reglas, como reconoce la ficha (301): decirlo también en `HALLAZGOS.md`.
- **Mellard** (`EXPERIMENTO.md` 304). Falta la otra mitad de lo anotado en `bibliografia-pendientes.md`: «con las poblaciones fijas casi no influye». Aquí la población casi no cambia (2037 y 2024), así que «encaja» es demasiado.
- **«En `s3-d0.002` el grupo nace y se pierde»** (320): también en 5 mundos de 12 de `s3-d0.003`.
- **«Casi la mitad de los muertos que se come»** (13): es el 45 % de la **energía** que saca de la carroña, no de los muertos.
- **«Todo depende de dos cosas puestas»** (14): son tres. Lo que dura la carroña también lo está, como dice la línea 300.
- **«Las 24 fichas dan lo mismo que `main`»** (327): en `main` hay 21 `parametros.json`. Decir qué se cuenta.

## Criterios, predicciones y novedad

- **Sin cambios después de simular.** Entre `3aaa286` (antes de la tanda) y `0b3ebbb`, preguntas, series, medidas, criterios y predicciones son idénticos. Solo se añade una nota fechada en los antecedentes. En el análisis solo cambian el punto 10, los días hasta desaparecer y un rótulo.
- **Los «no concluyente» están bien aplicados** (s = 2,5; preguntas 5 y 6) y no se leen como un sí o un no.
- **Las cuatro predicciones falladas** están escritas como falladas en la ficha y en la nota.
- **Ningún texto presenta el resultado como nuevo.** Los cuatro antecedentes sin comprobar llevan su aviso.
- **El grupo.** El corte lo pone cada mundo y la regla estaba fijada antes. En `s3` cae en G de 15 a 20 y casi no hay nadie entre 20 y 25 (0,06 %), así que usar el 25 fijo para capturas y 3b no cambia nada. El 66 %, el 38 % y el NO de la 3b son compatibles: el 66 % incluye las presas de otros del grupo.

## Rehecho con guion propio, desde los 186 JSON

- **Coinciden** todas las cifras de la tabla de resultados que sostienen 28.1 a 28.7, con sus mundos e intervalos: exceso, dos grupos (también con los otros cuatro umbrales), oficio, 3b, 3c, dietas, tamaño y cifras del grupo, capturas, linajes, polos, ramas, llegada tardía, evolución anual, estaciones, cuenta del carroñero puro y carroña por casilla.
- **Guion del autor,** repasado a mano: sin fallos. Vuelto a ejecutar, da los cuatro archivos de `resultados/` idénticos, y las gráficas también.
- **Tanda completa:** 17 series, 186 simulaciones, ninguna extinguida ni cortada. `crudos.tar.gz` tiene los mismos JSON que `/tmp`.

## Fusión con `main` y código

- **`npm test` sobre `0b3ebbb`: 867 de 867.**
- **Regla encendida.** Lo del autor (7 simulaciones, primeros años) se quedaba corto porque no probaba mundos maduros. He añadido dos pruebas, y todo sale **igual número a número**: seis mundos finales del año 10 (`s3`-9, `s2.5`-4, `s3-sin-ataque-igual`-11, `s3-estaciones`-5, `minima`-7, `s1`-10) seguidos 40 días con el código viejo y con el nuevo, y tres simulaciones desde cero, un año (`s3-d0.002`-8, `s3-sin-ataque-igual`-3, `s3-estaciones`-2). Con las dos cosas, basta para decir que el código fusionado reproduce la tanda.
- **Regla apagada:** las 21 fichas de `main` dan lo mismo en `4623f12` y en `0b3ebbb` (semilla 77, 40 × 20, 60 días).
- **Lo ajeno, intacto.** En los 21 `parametros.json` solo se añaden los cinco parámetros nuevos. `HALLAZGOS.md` y `README.md` solo ganan líneas; `articulos/` y las demás fichas no cambian.
- **Colores y panel:** solo leen el mundo; no gastan azar ni lo modifican.
- **`origin/main` ha avanzado** (`269deda`, experimento 26). Una fusión de prueba (`git merge-tree`, que no toca ramas ni índice; solo deja objetos sueltos en `.git`) da conflictos en `js/motor/ciclo.js`, `js/ui/app.js`, `js/ui/mapa.js` y `herramientas/capturas.mjs`. Hay que resolverlos y volver a pasar los tests y la comprobación con la regla encendida, porque el conflicto de `ciclo.js` es del motor.

## Sin comprobar

La app en el navegador, los pilotos (solo he abierto `pilotos.csv`), las fuentes bibliográficas (solo el cotejo de la jornada) y las siete simulaciones repetidas por el autor.

**Se puede fusionar con estos cambios: M1, M2, M3, M4, M5 y M6.** Los menores, recomendables. Ninguno obliga a simular ni toca el motor.

---

## Segunda pasada (28-12-2026, 17:15)

Revisado: `865c07d` (correcciones), `3cdcb5b` (junta `269deda`), `c191bdd` y `1133376`, más la nota del árbol principal.

**Veredicto: se puede fusionar con estos retoques.** 0 GRAVES, 0 MEDIOS, 4 MENORES, todos de texto.

### Lo que queda (MENOR)

- **R1. `descripcion.html` 12:** «lo que no sabíamos es […] que siguiera cazando tanto». La frase la propuse yo y no es exacta: ya se había visto en los pilotos, como dice la ficha (308). *Poner:* «lo que no estaba puesto en ellas es a partir de cuánto pasa, ni que siguiera cazando tanto».
- **R2. `descripcion.html` 11:** «Si especializarse compensa poco o nada, la mayoría come un poco» ha perdido la condición que sí llevan la ficha, `HALLAZGOS.md` e `IDEAS.md`. Con la regla más simple (s = 1 y poca carroña) es el 43,5 %. *Añadir* «y hay bastante carroña».
- **R3. 28.2, en `HALLAZGOS.md` 611-612 y en `EXPERIMENTO.md` 344-345:** el 96 % y el «uno de cada cinco» están mirados después de los datos. Lo dicen el cuerpo de la ficha y el informe, pero no el hallazgo. *Añadir* «(mirado después)».
- **R4. Al fusionar,** poner al día el estado en `traspaso-experimento-28.md` 3 y 14 («falta su segunda pasada», «Siguiente paso») y en la nota.

### Correcciones

- **M1 a M6 y los diez menores están aplicados** en la ficha, `HALLAZGOS.md`, `IDEAS.md`, la app y la nota. No queda ninguna de las frases viejas. El índice (`README.md`) y el traspaso no las tenían.
- **M2: 315 y 179 son correctos.** Cuentan al grupo delimitado por el hueco, el mismo del 28 % y el 8,8 %; me salen 314,7 y 178,7. Mis 313 y 178 eran los de G de 25 o más. El texto dice «el grupo», que es el que corresponde.
- **M5: correcto.** 96 % [94; 97] y 21 % [19; 23], como en mi primera pasada.
- **Punto 10 del informe:** las cinco series nuevas coinciden con mis cuentas. En `semillas.csv` hay dos columnas más y ninguna celda anterior distinta; en `informe.txt` solo se añaden líneas; `anios.csv` y `repartos.csv` no cambian. El guion sigue sin fallos y reproduce los cuatro archivos.
- **«Carroñeros» en la 3b (235): me parece bien.** Es la frase que el criterio (118) obligaba a usar, y lleva su matiz al lado.
- **Criterios, series, medidas, preguntas, base, pilotos y límites: idénticos a `8e1db8f`.** En las predicciones solo está la nota fechada sobre los antecedentes. Los veredictos no cambian.

### Fusión `3cdcb5b`

- **No se pierde nada.** Comparados línea a línea los cambios de cada lado antes y después de juntar, solo difieren donde tienen que hacerlo: dos líneas de `app.js` que llevan lo de los dos, los parámetros nuevos en las fichas 26 y 28, y el test añadido.
- **Lo del 26 queda igual que en `main`,** salvo los cinco parámetros de la carroña en su `parametros.json`. En los 22 `parametros.json` ajenos solo se añaden esos cinco.
- **`ciclo.js`:** el orden es correcto. `nacerConCarrona` no gasta azar, así que ponerla después de `nacerConTrueque` no mueve ningún sorteo.

### Comprobado sobre `1133376`, en una copia

- **`npm test`: 886 de 886.**
- **Carroña apagada:** las 22 fichas de `main` dan lo mismo que `269deda` (semilla 101, 40 × 20, 40 días), incluida la del 26 con su trueque, y también la del 6 con el trueque encendido.
- **Carroña encendida:** cuatro mundos del año 10 (`s3`-4, `s2.5`-9, `s3-estaciones`-3, `s3-sin-ataque-igual`-6), seguidos 30 días, dan lo mismo que con el código de la tanda, después de guardarlos y cargarlos con el código nuevo.
- **La bifurcación del año 5 no hace falta repetirla.** Son tres pasos: guardar, cargar y poner a 0 la carroña. Los he hecho con el código viejo y el nuevo desde un mundo de `s3`, y 30 días después las dos ramas son iguales (los de G alta pasan de 113 a 0).

### Sin comprobar

La app en el navegador, y las repeticiones que cuenta el autor (17 mundos y diez simulaciones desde cero). Si `main` se mueve antes de fusionar, esto vale solo hasta `269deda`.

**Se puede fusionar con estos retoques: R1 (`descripcion.html` 12), R2 (`descripcion.html` 11), R3 (`HALLAZGOS.md` 611-612 y `EXPERIMENTO.md` 344-345) y R4 (`traspaso-experimento-28.md` 3 y 14, y la nota, al fusionar).**
