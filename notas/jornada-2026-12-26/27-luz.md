# Experimento 27: competencia por la luz. ¿Acaparar o dejar pasar?

**Estado (28-12):** terminado, revisado por otro agente en dos pasadas, fusionado en `main` y subido a GitHub (`3d7b8d5`). La tanda está completa: 39 series, 354 simulaciones, 40 minutos, sin errores. Falta que lo revises tú.

## Qué se ha hecho

- **La regla** (apagada por defecto) es tu idea de 2015: la luz llega a una zona de 4 × 4 casillas y los que viven en ella la toman por orden, cada uno una fracción de la que queda. Lo que se captura por encima de 4 unidades se pierde: es sombra para los de detrás.
- **Dos genes, los mismos para todos:** la captura (qué fracción se toma) y la altura (quién va primero; mantenerla cuesta). El orden por edad que proponías está como opción.
- **En la app:** el 27 sale en el selector, en «El medio físico», con su descripción, tres gráficas y colores nuevos para la captura y la altura.
- **La ficha** está en `experimentos/27-competencia-por-la-luz/EXPERIMENTO.md`. Los criterios se comitearon después de los pilotos y antes de la tanda, y no han cambiado.

## Conclusiones

**Medido** (sin revisar por ti; tablero de 64 × 32, luz uniforme, 12 semillas por caso salvo que se diga):

- **Se captura mucha más luz de la que conviene a todos.** Capturan 0,69 de la que les llega, cuando la captura que más luz aprovecha, de las ocho probadas, es 0,15. Se aprovecha el 32 % de la luz en vez del 90 % (6 semillas en cada captura fija).
- **Se contienen cuando las crías nacen al lado y la sombra cae sobre parientes.** Con las crías al lado capturan 0,10 menos si lo que les sobra se pierde que si vuelve a la zona; con las crías lejos, 0,07 más. Aun así, capturan más de cuatro veces lo que convendría. Criar lejos cambia a la vez el parentesco y dónde se compite por el sitio, y este diseño no los separa; una parte de la diferencia puede venir del interés propio.
- **La carrera por la altura se come el 99 % de lo que les sobra.** Quedan 109 organismos, frente a 1 260 si la altura es gratis. Eso, con el exceso perdido: si vuelve a la zona, la misma carrera deja 851 (exploratorio). Que hubiera carrera era casi seguro: la ventaja de ir delante está puesta en las reglas.
- **Si la altura decide sola el orden, subir su coste no para la carrera.** Sale de las propias reglas: solo cuenta quién es más alto, y basta con que todos midan menos. La para que ser más alto no asegure ir delante, o que no haya nadie más en la zona.
- **En plena carrera, el más alto cría menos al año que el último:** 10 crías frente a 26 en zonas de tres o más, y 7 frente a 21 en las de dos. En las de tres o más muere mucho menos que el último (8 muertes al año frente a 120), pero no menos que el segundo. En las de dos, que son tres de cada cuatro zonas compartidas, no se nota diferencia (6,0 y 6,4). Las muertes en zonas de dos y la comparación con el segundo, miradas después.
- **Exploratorio:** si todos capturan 0,125 sin poder cambiar y además hay carrera, quedan tres organismos o menos en los 12 mundos, y 6 se extinguen.

**Hipótesis, sin medir:** se contienen porque donde se acapara vive menos gente, y si los de la zona son familia, eso lo paga el propio gen.

**Mirado después de ver los datos:** medido en luz por ciclo en el mundo final, el interés propio empuja a capturar más. Con las crías al lado va al revés de lo que se ve; con las crías lejos, en el mismo sentido, así que no hace falta suponer que quieran dañar a nadie. No es descendencia, y no sé cuánta diferencia de captura saldría de ahí.

**Predicciones:** fallé dos cifras. Con las crías lejos esperaba entre 0 y +0,05 y salió +0,066; la diferencia entre criar cerca y lejos la esperaba de 0,08 a 0,15 y salió 0,169. Y otra, a medias: escribí que lo que gana el más alto es no morir, y solo vale frente al último y en zonas de tres o más. Las demás se cumplieron, pero las escribí después de ver pilotos, así que tiene poco mérito.

Lo de la altura y lo de capturar de más ya lo predecían otros autores: es una reproducción, no un descubrimiento.

## Decisiones que he tomado yo y que puedes cambiar

- **La luz de las casillas vacías también llega a la zona.** Alternativa: solo la de las ocupadas.
- **Se aprovechan 4 unidades como mucho, con corte seco.** Alternativa: una curva que se vaya aplanando.
- **Capturar no cuesta nada**, así que quien captura menos no lo hace por ahorrar. Con un coste de 0,5 la captura solo baja a 0,64 (6 semillas).
- **He añadido una opción que no estaba en el encargo, la suerte en el orden.** Es lo que ha permitido ver qué para la carrera.
- **Los demás genes están quietos.** Al soltarlos sale casi lo mismo (6 semillas).
- **La altura se tiene entera al nacer.** Alternativa: que se crezca.

## Comprobado

- Pasan los 785 tests.
- Con la regla apagada, todo da lo mismo que `main`, número a número: 40 simulaciones de 90 días y 9 de casi dos años.
- Con la regla encendida, la rama de ahora da lo mismo que el código con el que se hizo la tanda (16 simulaciones).
- He abierto la app y carga el 27 sin errores.

La revisión independiente del diseño está en `revisiones/diseno-27.md`; lo que se cambió por ella, en una tabla de la ficha. La de las conclusiones, en `revisiones/conclusiones-27.md`: dos pasadas; pidió cambios de texto y están hechos.

## Ideas que han surgido

- Averiguar por qué se hunde la población con la captura fija y carrera.
- Restar el exceso de otra zona al azar, para separar mejor el interés propio del parentesco.
- Plantas que crecen con la edad, hibernación y nubes, de tus notas de 2013 y 2015.
- Capturar menos solo si el de detrás se parece a uno.

## Pendiente

- Que revises los hallazgos.
- No hay gráfica de los dos genes con los años en la app.
- Los datos completos de la tanda no están en git: `crudos.tar.gz`, junto a la ficha en el worktree del 27, y `/tmp/eco-cola/exp27-crudos`, que se puede borrar al reiniciar el Mac.
