# Revisión del diseño del experimento 30 (sucesión ecológica)

26-12-2026, 22:15. Commits revisados: `d767cb8` y `2c39761`. Revisor independiente, solo lectura (una prueba suelta de 19 s, por `cola.sh --prueba`).

**Veredicto: conviene corregir antes de correr.** El motor y el montaje valen. Fallan un control, la medida que decide la pregunta central y un dato que no se guarda. `A` = `herramientas/sucesion-analisis.mjs`, `S` = `herramientas/sucesion.mjs`, `F` = la ficha.

## Problemas serios

1. **B4 (`sin-efecto`) sale NO por construcción** (A:21, A:266, S:83, F:83 y F:101). Con `costePedir` = 0 el corte es 0,1/0 = infinito: nadie es nunca «de los que piden mucho» y el relevo es imposible. Verificado ejecutando `corteDeRoca`, y en el ensayo del autor (`mini/sin-efecto-1.json`: `corte` null, clases [381, 0, 0]). Con el corte fijo en 0,4 tampoco serviría: el 76 % de lo sembrado ya está por encima.
   *Arreglo (tanda y ficha):* quitar la serie y dejar como control de azar el gen testigo de `base`, que sí mide la deriva y la difusión por el frente. Si se conserva, corte por el medio de lo sembrado y en los dos sentidos, como el testigo. En `no-sirve` el corte también cambia (0,2): decirlo.
2. **B5 decide con una medida que deja fuera justo la fase en que los primeros estorban, y se eligió después de ver los pilotos** (A:157 y A:207; F:102 y F:142). La velocidad se cuenta desde que X llena media franja 1; lo que tarda en llenarla no entra. Recalculado con los pilotos del autor (una semilla):
   - X = 0,8: la franja 1 se llena en 18 000 ciclos con los que piden 0,1 y en 4000 sin ellos. La razón de velocidades es 1,37 («abren»), pero a la franja 6 llegan a la vez (56 000 y 56 000) y a las anteriores, más tarde con ellos.
   - X = 1,1: velocidad 1,87; en tiempo de llegada a la franja 4, solo 1,20.
   - Con X = 0,8 la razón va de 1,24 a 1,57 según K, y K lo fija la simulación más lenta: el veredicto puede cambiar de lado por eso.
   - Además, `con-X` siembra la mitad de X que `solos-X` (209 y 381 organismos): cambian dos cosas. En la tierra vieja casi se iguala hacia el ciclo 10 000 con 0,8 y 1,1; con 0,5 no hay piloto.
   *Arreglo (análisis y ficha):* dar con intervalo las dos razones, velocidad y tiempo de llegada a K. «Abren la puerta» solo si van más deprisa y además llegan antes; «estorban» solo si van más despacio y llegan más tarde; si se contradicen, «estorban al principio y ayudan después». Fijar K (por ejemplo 5) y dar los demás como sensibilidad. Marcar que la velocidad se eligió tras los pilotos. *Opcional (tanda):* sembrar `solos-X` con la mitad de densidad.
3. **No se podrá mirar la sensibilidad al corte de 0,4** (S:111 y S:117). Por franja solo se guardan tres clases, la media y la desviación; el histograma es de toda la tierra nueva. El relevo se define por franja, así que A, B1, C y D no se pueden rehacer con otro corte.
   *Arreglo (lo que se guarda):* guardar en cada franja el histograma de lo pedido y el del testigo (30 cajas). Y dar A con 0,3, 0,6 y 0,8 como sensibilidad.
4. **Puede que la tanda no llegue a correr.** Tiene delante 23 tandas y la que está en marcha. Sus topes suman 2690 minutos desde las 00:16 del 27: si se agotan, le tocaría el lunes 28 hacia las 21:00, después de `HASTA` (13:30), y `lanza.sh` saldría sin hacer nada. Solo entra entera si las de delante gastan menos del 80 % de su tope.
   *Arreglo (cola; decide la coordinadora):* adelantarla en `prioridades.txt`, o mirarlo el domingo por la noche, como ya está previsto para el 31.

## Observaciones menores

- **D puede dar NO por falta de tiempo** (A:184): quien no ha hecho el relevo al acabar cuenta como «no». En el piloto de lava faltaban 3 franjas de 6 a los 40 000 ciclos; al ritmo visto (unos 8000 por franja) caben en 70 000. Que NO exija además que al final no sean mayoría (intervalo entero) y que lo pedido esté estable; si no, «no en este plazo».
- **B1 es casi aritmética**: sin suelo, quien pide 0,4 o más pierde energía siempre. Un SÍ confirma la regla, no descubre nada. Lo informativo es C y B5; decirlo en los criterios, no solo en «Límites».
- **B5 no describe lo que pasa en `base`.** En el piloto 101, el 53 % de los que piden mucho en el relevo descienden de los primeros de esa misma franja: parte del relevo es evolución en el sitio. En `con-X` no hay mutación y eso no puede pasar. Escribirlo.
- **`con-X` sí fija dos tipos de antemano.** Como prueba de quitar a los primeros es válido (sin mutación no se regeneran), pero F:33 dice «no hay tipos»: hacer la salvedad.
- **Predicciones sin criterio:** la 5 original («al menos el doble de despacio») no se juzga: comparar el intervalo con 2. En la 6 («sigue a r/(1 − f)») falta decir qué desviación se acepta, por ejemplo un 20 %.
- «El cambio, hacia 0,9» (F:141) no cuadra con el piloto de X = 0,8, que en velocidad ya da 1,37.
- **Si un `solos-X` no avanzara, B5 diría «no concluyente»** justo cuando más ayudan (A:167 corta en la peor simulación; con datos sintéticos pasa a partir de unos 50 000 ciclos por franja, o con una sola semilla parada). En mi prueba, X = 1,3 avanza a unos 20 000 por franja: no debería ocurrir. Arreglo barato: usar la cota que `velocidad` ya calcula.
- **Orden de las series:** C contesta a la circularidad y va detrás de las diez de B5. Propongo `base`, `restos-0`, `suelo-hecho`, 1,1, 0,7, `restos-0.8`, `restos-0.7`, 0,9, 1,3, 0,5, `restos-0.5`, `restos-0.95`, `lava`, `no-sirve`.
- Solo hay un turno en la cola. Si salta el tope, hará falta otro con la misma orden. Al relanzar se reutilizan los JSON que haya aunque el diseño haya cambiado: si se corrige algo a mitad, vaciar `exp30-crudos`.

## Comprobado y bien

- **Predicciones:** las siete son idénticas en los dos commits. El paso de luz 6 a 5,5 (corte de 0,6 a 0,4) está declarado como posterior al primer piloto. El corte sale de una cuenta ya implícita en `d767cb8`, no de los resultados.
- **Energía y suelo:** la energía sale solo de la luz, con tope en la que llega; el suelo, solo de la roca; el 10 % perdido no vuelve. Pasan los 9 tests del suelo y los 7 del análisis.
- **Regla apagada** (leído, no ejecutado): todo cuelga de `mundo.suelo !== null`; ni azar ni cambios. El autor tiene la comparación con `main` guardada, «todo igual».
- **Geometría:** la distancia se mide a la tierra vieja más cercana, por los dos lados, y sin 5 filas por polo. Los dos frentes se promedian en cada franja: resta detalle, no sesga.
- **Controles que cambian una sola cosa:** `restos-0`, `suelo-hecho` (separa llegar de poder vivir), `no-sirve` y los de la gradación. `lava` cambia también la población de partida, y es lo que pregunta.
- **Lección 12:** la cumple; compara como muestras independientes (Welch).
- **Potencia de B5** (datos sintéticos, con la variación entre franjas de los pilotos): acierta el 94 % si la razón es 1 y más del 99 % si es 1,6 o 0,6; con 1,4 o 0,7, alrededor del 60 %, y el resto sale «no concluyente». Los tres veredictos van por intervalos y no salen por falta de datos.
- **Presupuesto:** 18,4 millones de ciclos. Con el coste de los pilotos salen unos 51 minutos; contando que seis hilos a la vez vayan un 30 % más lentos y un 25 % de margen, unos 83. Cabe justo en 88; si se corta, falta lo último.
- **`lanza.sh`** (leído, sin ejecutar): corte, `HASTA`, reanudación e informe por serie completa son correctos; una serie a medias no se analiza. Los 12 minutos entre el tope propio y el de la cola bastan.

## Sin comprobar

- La variación real entre semillas (hay una por caso), `con-0.5`, `solos-0.5` y `con-1.3`, y la duración con seis hilos.
