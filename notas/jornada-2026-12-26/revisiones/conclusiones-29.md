# Revisión de las conclusiones del experimento 29 (recursos que se agotan)

28-12-2026, 16:55. Revisado: rama `experimento-29`, commit `c350409` (criterios en `3e9d67b`, resultados en `f9fd766`), y la nota `29-recursos.md` del árbol principal.

**Veredicto: las conclusiones principales (29.1, 29.2, 29.3) se sostienen; la mitad de la 29.4 no: que a 1 casilla no salgan oficios depende del corte de 0,1 con el que se cuentan los grupos. Se puede fusionar con cambios de texto. 1 GRAVE, 3 MEDIOS, 8 MENORES.**

Abreviaturas: «ficha» es `experimentos/29-recursos-que-se-agotan/EXPERIMENTO.md`; «app» es `descripcion.html`, en la misma carpeta.

## GRAVE

**G1. «A 1 casilla no salen oficios estables ni con 2,25» depende del corte del hueco entre grupos.**
Dónde: `HALLAZGOS.md:593`; ficha 198, 209-210, 222, 225, 226, 238, 247 y 250-251; app 40-41; nota 14, 19 y 21; `IDEAS.md:587`.

El veredicto «un oficio» está bien aplicado: el corte de 0,1 se fijó antes. Pero lo que se concluye del mundo no aguanta un corte algo más fino. He abierto los mundos del final (`/tmp/eco-cola/exp29-crudos/*.eco`) y contado los grupos del 10 % o más con otros huecos. Un dígito por semilla:

| Serie (año final) | 0,06 | 0,075 | 0,1 (el fijado) | 0,125 |
|---|---|---|---|---|
| `radio1` (s = 1,5) | 11111111 | 11111111 | 11111111 | 11111111 |
| `radio1-s2` | 33333333 | 23332233 | 11111111 | 11111111 |
| `radio1-s2.25` | 33333233 | 33333233 | 22211121 | 11111111 |
| `s1.2` | 33333333 | 33333333 | 32313223 | 21113213 |
| `s1.1`, `radio2-s1.2`, `sin-coste` | 1 en todas | 1 en todas | 1 en todas | 1 en todas |
| `completo`, `radio2` | 3 en todas | 3 en todas | 3 en todas | 3 en todas |

- Con 0,075, `neutro` y `abundante` dan un grupo en todas las semillas, y el testigo de `radio1-s2`, en 7 de 8. No es ruido de afinar el corte. (Con 0,06 el testigo ya se parte: ese corte no vale.)
- **Son grupos de otra clase.** Donde salen los tres, cada uno vive de **dos** recursos y deja el tercero: centros como (0,45; 0,08; 0,48), (0,46; 0,47; 0,07) y (0,07; 0,49; 0,44). La ficha no lo dice. Asoma en `posterior.md`: aptitud principal de 0,34 a 0,53 en `radio1-s2.25`.
- **Duran, al menos un poco.** He seguido 2 años los ocho mundos de `radio1-s2`, mirando cada medio año. Con 0,075 hay dos grupos o más en 30 de 32 muestras (tres en 23). Con 0,1 hay uno en las 32, y el testigo da uno en las 32.
- Por eso «aparecen y desaparecen» (ficha 238, app 41) es probablemente la medida, que los junta y los separa. Es lo mismo que la ficha ya dice de `s1.2` en la línea 237.
- La predicción «a 1 casilla, umbral entre 1,5 y 2» queda fallada con el criterio fijado, pero con 0,075 se cumpliría. No se puede decir que ese dato «ha resultado falso» (ficha 226) ni que la cuenta «falló» (ficha 251).
- **Alcance de lo mío:** es posterior a los datos, y no he hecho la prueba de la vuelta con esos grupos. No demuestra que sean estables; demuestra que no se puede afirmar que no salgan.

*Arreglo (solo texto, y a ser posible una tabla en `posterior.md` desde los `.eco`, antes de que se borren de `/tmp`):*
- 29.4: «A 1 casilla, con la medida fijada, no hay oficios estables ni con 2,25. Pero depende del corte: con un hueco de 0,075 en vez de 0,1, al acabar hay dos grupos o más en las 8 semillas con s = 2 y en las 8 con 2,25 (tres en 12 de las 16), y donde hay tres cada uno vive de dos recursos (mirado después; no se ha probado si vuelven)».
- App 41: quitar «aparecen y desaparecen grupos» y decir que ahí los grupos quedan casi pegados y que contarlos depende de la medida.
- Predicciones 222 y 225: «fallada con la medida fijada; con un corte más fino, no».
- Hipótesis de los parientes (también en la nota 19 y en `IDEAS.md:587`): limitarla a s = 1,5, donde sí sale un solo grupo con todos los cortes.

## MEDIOS

**M1. «Un linaje no cambia de oficio con s = 1,5, y sí con costes menores» es falso tal como está** (ficha 234; `HALLAZGOS.md:594`, título).
- `radio2` también tiene s = 1,5 y es uno de los dos casos en que sí cambian.
- En `desde-uno` (s = 1,5, a 3 casillas) todos empiezan en el recurso 1 y acaban en los tres oficios en 8 semillas de 8: allí cambiaron de oficio linajes en todos los mundos. En las tablas anuales aún se ven 665 descendientes, en 2 semillas. `posterior.md` no incluye esa serie ni lo avisa.
- «Si especializarse compensa menos» es una causa sin separar, y va en el título de una descripción.
- *Arreglo:* «En `completo`, con los tres oficios ya formados, no se ha visto ningún cambio. Con s = 1,25, o a 2 casillas con s = 1,5, sí. En `desde-uno` los hubo al principio, con dos oficios vacíos». Dejar la causa como hipótesis y añadir `desde-uno` a la tabla.

**M2. No se dice que en `comun` la falta de vuelta sale de la propia regla** (ficha 202-210; `HALLAZGOS.md:591`; app 14 y 15).
- Al descontar por igual, las existencias de los tres recursos son siempre idénticas (5,73; 5,73; 5,73 en `comun-2`). Lo que come cada uno no depende de cuántos hay de su oficio, y solo queda el azar. Es la predicción «que más importaba», y el «no» estaba casi asegurado por construcción. Lo informativo es la otra mitad: que en `completo` el premio baste.
- La app solo reconoce que tres es el máximo. No dice que «sin coste» y «comida de sobra» salen casi de la aritmética, cosa que sí dicen `HALLAZGOS.md:592` y la nota.
- *Arreglo:* una línea en «Por aritmética», otra en 29.2 y otra en la app.

**M3. El −0,26 va sin su contexto en `HALLAZGOS.md:591`** (y en la tabla de la ficha, línea 172).
- Es el peor grupo de cada mundo, y elegir el peor lo baja. La media es −0,08 [−0,20; 0,04] (recalculada, coincide). La ficha lo explica en la línea 236; el hallazgo no, y se lee como que ser raro perjudica.
- *Arreglo:* añadir en 29.2 «(el peor de cada mundo; la media, mirada después, es −0,08 [−0,20; 0,04])». En la ficha 236, «compatible con que no haya ni premio ni castigo» en vez de «ni premio ni castigo».

## MENORES

1. Ficha 193 y `HALLAZGOS.md:590`: «saca de un solo recurso el 97 %» no está medido. Se calcula con el reparto medio del grupo y las existencias medias. Organismo a organismo me sale 0,96 de media. Decir «calculado».
2. `HALLAZGOS.md:590`: el 0,97 es la media del segundo año, no lo recuperado «en un cuarto de año». Separar las dos frases.
3. `posterior.md` dice que no cuentan los grupos de menos del 5 %, pero solo se quitan los de origen. Quitando también los de destino, `radio2` pasa de 0,44 a 0,40 % y `s1.25` se queda en 0,26 %. Corregir la frase o la cuenta.
4. Ficha 7-8 y app 15: a «hace falta…» le falta «con s = 1,5» y «con diez veces más comida» (con el doble siguen los tres).
5. Umbrales a 3 y a 2 casillas (1,1-1,25 y 1,2-1,5): están bien dados como intervalos, pero se solapan. Lo que sostiene el orden es s = 1,2: 6 de 8 a 3 casillas y 0 de 8 a 2. Decirlo en 29.4.
6. App 20: «mezclados por todo el tablero, sin zonas propias» no está medido en la ficha. En `completo`, el 52 % de los vecinos inmediatos son del mismo oficio (al azar, 33 %); a 3 casillas ya no se nota (32 %). Mejor «sin zonas grandes». Ese 52 % es compatible con la hipótesis de los parientes.
7. Ficha 20 y 204: «no puede pasar de tres» vale si oficio es «vivir de un recurso». La medida cuenta grupos de aptitudes, que podrían ser más (ver G1). Una frase.
8. `imagenes/mapa-0_3.png` no se usa en la descripción.

## Comprobado y coincide

- **Criterios y predicciones:** sin tocar desde `3e9d67b` (26-12, 21:40; la tanda, 28-12, 11:52). `recursos.mjs`, `recursos-analisis.mjs`, `recursos-grupos.mjs` y `js/motor/recursos.js`, iguales desde entonces. `eef0074` solo cambia la hora límite.
- **Con guiones míos, desde los 168 JSON** (idénticos a los de `/tmp/eco-cola/exp29-crudos`): en las 21 series, semillas con dos grupos, testigo, recuperación mínima y media con sus intervalos, población, generaciones, especialización y grupos al acabar. También el reparto de 0,31 a 0,35, las 24 ramas (de 0,32 a 0,35 al cuarto de año), los tres grupos tras 10 años sin mutación, los 0 cambios de 95 395 y los 7,4 cambios de `s1.2`. Los 21 veredictos salen de aplicar el criterio tal cual, incluidos los dos «no concluyente» y `radio1-s2.25`.
- **Predicciones falladas:** están escritas como falladas (ver G1 para las de 1 casilla).
- **Los grupos** se buscan por huecos, sin tipos puestos de antemano, y los umbrales se fijaron antes de la tanda, con los pilotos a la vista (la ficha lo dice). En `completo`, `comun`, `radio2`, `s1.1` y `sin-coste` el número no cambia con huecos de 0,075 a 0,125.
- **Informe, `posterior.md`, CSV y las tres gráficas:** se rehacen idénticos desde `medidas.tar.gz`.
- **Regla apagada:** las 21 configuraciones de `main`, con 2 semillas y 1500 ciclos, dan el mismo estado final en `4623f12` y en `c350409`.
- **Cambio en `js/motor` posterior:** es una condición en `avisos()`, que solo llama `simulador.js` para el panel. Siete simulaciones de la tanda, repetidas en su primer tramo con `c350409`, dan la misma población y los mismos nacimientos.
- **`npm test`** en una copia: 872 de 872.
- **Fusión `af4a6b2`:** los 21 `parametros.json` ajenos solo ganan los 10 parámetros nuevos. No cambian hallazgos, fichas ni `articulos/` ajenos. `origin/main` sigue en `4623f12`.

**Sin comprobar:** la app en el navegador; lo que se dice de Østman y de Chow más allá de las notas de bibliografía; los grupos a 1 casilla más allá de 2 años. Mis simulaciones sumaron unos dos minutos y medio, algo más de lo pedido; la continuación de `radio1-s2.25` se quedó en 3 semillas por eso.

**Se puede fusionar con estos cambios:** G1, M1, M2 y M3 (todos de texto; no hace falta otra tanda). Los menores, a criterio del autor.

---

# Segunda pasada

28-12-2026, 17:13. Revisado: `d889fa6` (correcciones), `32f9e14` (fusión con `origin/main` = `269deda`) y la nota del árbol principal, sin comitear.

**Veredicto: las correcciones están aplicadas y la fusión está limpia. 0 GRAVES, 0 MEDIOS, 2 MENORES.**

## Punto por punto

- **G1: hecho** en la ficha, `HALLAZGOS.md`, `IDEAS.md`, `descripcion.html` (texto, `alt` y gráfica), el traspaso y la nota. El índice solo lleva la pregunta y no hacía falta tocarlo. Está escrito como posterior a los datos, sin prueba de la vuelta, y ningún veredicto cambia.
  - `recursos-corte.mjs` está bien: `corte-de-grupos.md` se rehace idéntico desde `organismos-final.bin.gz`, y su tabla coincide con la que yo saqué de los `.eco`.
  - Los seguimientos cuadran con los CSV: 30 y 32 de 32 con 0,075; 0 y 16 de 32 con 0,1. Son iguales a los míos en todo lo que yo había seguido (`radio1-s2` entera y las semillas 1 a 3 de `radio1-s2.25`).
  - «Cerca del 90 %»: 87,0 % con s = 2 y 89,9 % con 2,25, recalculado desde los `.eco`.
- **M1: hecho.** La tabla incluye ya `desde-uno` y las series enteras. La causa queda como hipótesis.
- **M2: hecho.** Lo añadido por el autor es cierto: en `comun` las existencias de los tres recursos son iguales en cada casilla, así que se come en proporción a la suma de las aptitudes elevadas a s, que con s > 1 es máxima en quien se dedica a uno solo. Encaja con lo que ahora dice que **no** se sigue: que salgan casi siempre varios a la vez y tarden en perderse.
- **M3: hecho** en el hallazgo, la tabla y el texto de la ficha.
- **Menores 1 a 8: hechos.** Menor 3: 0,404 % (`radio2`) y 0,257 % (`s1.25`), igual que mis cuentas.
- **Discrepancia de los vecinos (27 % y 32 %): tenemos razón los dos.** El autor cuenta los que están justo a 3 casillas (el anillo): 26,8 %. Yo contaba todos los que están a 3 o menos: 32,1 %. Con mi guion salen las dos cifras. Lo escrito (52 % a 1 y 30 % a 2) es correcto como anillo.

## Quedan (MENORES)

1. `experimentos/HALLAZGOS.md:609` (29.1): «Cada organismo saca de un solo recurso el 96 % de lo que come» es una media; un 7 % de los organismos no llega al 90 %. Poner «De media, cada organismo saca…».
2. Ficha, línea 247: «En las series que deciden, el corte no importa» no nombra `s1.25`, que da el extremo de arriba del umbral a 3 casillas, y ahí sí se nota algo. Añadir: «En `s1.25`, con 0,125 bajan de tres a dos en 2 semillas; dos o más hay siempre».

## Fusión `32f9e14`

- **Frente a `269deda`** no se pierde nada: las únicas líneas de `main` que cambian son las 8 que había que combinar (2 de `IDEAS.md`, 2 del motor y 4 de `js/ui/app.js`), y conservan lo del 26. El código propio del trueque, su ficha y su traspaso no cambian. Los 22 `parametros.json` ajenos (también el del 26) solo ganan los 10 parámetros nuevos.
- **Conflictos:** bien resueltos en los siete archivos. El orden (primero el trueque, luego comer) solo importa con las dos reglas encendidas.
- **`npm test`** en una copia: 890 de 890.
- **Regla apagada, frente a `269deda`** (huella del estado completo): iguales las 22 configuraciones de `main` y 5 variantes con el trueque encendido.
- **Regla encendida, frente a `d889fa6`:** iguales 4 mundos nuevos (`completo`, `comun`, 4 recursos y sin agotamiento) y 3 maduros de la tanda seguidos 6000 ciclos.
- **Las dos reglas a la vez:** sin fallos de coherencia, y guardar y cargar continúa igual (una prueba).

## Criterios

Preguntas, modelo, pilotos, series, criterios y predicciones de la ficha son idénticos a `3e9d67b`, y también `series.json` y los programas que deciden. `informe.md` y sus CSV no han cambiado desde `f9fd766`: los veredictos son los mismos.

**Sin comprobar:** la app en el navegador.

**Se puede fusionar con estos retoques:** `experimentos/HALLAZGOS.md:609` («De media, cada organismo…») y `experimentos/29-recursos-que-se-agotan/EXPERIMENTO.md:247` (nombrar `s1.25`). Son de una frase y no hace falta otra pasada.
