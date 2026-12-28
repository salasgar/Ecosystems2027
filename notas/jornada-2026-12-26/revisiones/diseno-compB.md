# Revisión del diseño de `comprobaciones-16-19` (tandas `compB-1` a `compB-3`)

- **Fecha:** 2026-12-26
- **Commits revisados:** `6f51032` y `8557c3f` (rama `comprobaciones-16-19`)
- **Veredicto:** conviene corregir antes de correr.

**1. En una línea.** Lo que se guarda está bien y no hay que cambiarlo. En `compB-1` sobra una serie (C1), y hay que rehacer criterios de C1, C2, C2b, C3b, C4 y C5 y comitearlos antes de ver datos. He leído código y datos ya guardados y he hecho cuentas; no he simulado nada.

**2. Problemas serios**

**a) C1: el control `toxicos-gratis` es la serie `base`, número a número** (`lanza.sh:50`, `analisis.mjs:28-38`). *Cambia la tanda.*
- Con `costeToxico=0` las dos resistencias se leen, pero no hacen nada ni gastan azar. Lo comprueba un test del repositorio: `tests/cromosoma-sustancias.test.js`, «encendidas sin coste ni ganancia, todo igual».
- Con las mismas semillas, «capacidades» dará 0,0 exacto y «coste» será igual al total. No separa nada: que dos capacidades sin efecto no acortan ya se sabe sin simular.
- Además, el análisis las trata como independientes. Con 17,5 letras de efecto dice «se confirma» el 93 % de las veces si la desviación es 8, y el 61 % si es 10; en el resto diría «no se descarta que las capacidades también», que es falso.
- **Arreglo:** quitar la serie y dejar solo el veredicto del total. Si se repite, la causa es que el tóxico cueste. Por qué vía (menos energía, o selección de las resistencias) sigue sin saberse. Opcional: una serie con `costeToxico=0.5` para ver si hay gradación. Si no da tiempo, la tanda puede correr igual (se pierden unos 8 min), pero el veredicto hay que cambiarlo.

**b) C2b: el control de azar está vacío, y puede salir «son dos grupos» sin serlo** (`analisis.mjs:103-113`, `calculos.mjs:81`). *Solo análisis y ficha.*
- Con la tabla 0 casi nadie lleva la capacidad sin efecto: en el mundo del artículo su nivel medio en las plantas del año 20 es 0,005 (expuestas) y 0,07 (protegidas), y en los demás mundos casi nunca pasa de 0,3. Queda un solo montón, en el 0, y supongo que el control dará cerca del 0 % en casi todos. La predicción del plan («dará montones a menudo») no cuadra con los datos guardados.
- La defensa sí da dos montones con solo perder el gen: al final de ese mundo no lo tiene el 18 % de las expuestas. Y el valle no tiene por qué caer en el corte: las presas de ese mundo tienen montones en 0-1 y en 3, y `dosMontones` dice que sí, pero los dos quedan por debajo del ataque mediano (3,3-3,8), o sea, dentro de «expuestas».
- **Arreglo:** exigir que el valle esté a un nivel o menos de `u`, con el 5 % a cada lado, y quitar el control neutro como prueba. Como apoyo, cuántos descendientes siguen en su forma al cabo de un año frente al azar (`consistencia`, ya está en `t*-s*.json`). Todo sale de lo que se guarda.

**c) C2 puede decir «las tres formas conviven» aunque C2b diga que no son tres** (`PLAN.md:66-72`, lección 2). *Solo ficha y texto.*
- La definición está fijada sin ambigüedad, pero una sola población de plantas con defensas alrededor del ataque mediano cumple el 5 % a cada lado.
- **Arreglo:** si C2b no sale «dos grupos», la frase es «cazadores y plantas a los dos lados de su ataque típico», no «tres formas de vida».

**d) C2: falta decir que ya se ha visto un mundo casi igual, y no cumple ninguno de 8** (`PLAN.md:42, 77`). *Solo ficha.*
- `parametros-20261226-0257.json` solo difiere del de las 03:32 en los días por año (356 y 456). Sus semillas 1 a 8 conviven, como mucho, el 15 % del tiempo.
- La predicción de «3 o 4 de 12» no lo tiene en cuenta. Declararlo antes de simular.

**e) C2: «frecuente» dice más que el intervalo** (`analisis.mjs:80`). *Solo análisis.*
- «Poco frecuente» exige que el intervalo quede bajo el 50 %; «es frecuente», solo que pase del 25 %. Con 7 de 12 el intervalo es 28-85 %, y si la frecuencia real fuera del 40 % saldría «frecuente» el 16 % de las veces.
- **Arreglo:** dar «k de 12, intervalo…» y reservar «en más de la mitad» para 10 o más. «0» y «1 o 2» sí están respaldados.

**f) C3b no puede contestar** (`analisis.mjs:117-119`). *Análisis; y una cifra de la tanda, que aún no corre.*
- Con 4 o menos de 12 en la tabla 0 (lo que predice el autor), ni un 0 de 12 en las otras da p < 0,05. Con 30 % frente a 0 %, la potencia es del 28 %.
- Juntar tablas esconde lo que se busca: 4 de 12 en la tabla 0 y 0, 4 y 0 de 4 en las otras da p = 1,00; mirando las cuatro tablas por separado, p = 0,009.
- **Arreglo:** prueba exacta de 4 × 2 (tabla 0, 1, 2 y 3) y la cuenta de cada tabla. Escribir que se mezclan «la tabla» y «lo fácil que es encontrar el código»: 9, 13,5 y 30 veces más corriente que en la 0.
- **Tabla 3:** solo la reproducción es desigual (código 1,5 veces y nivel 3,2 veces más raros); fotosíntesis, ataque y defensa son iguales. No invalida C3, pero la **tabla 10** tiene las seis iguales: mejor 1, 2 y 10.

**g) C4: «no es huella» puede salir por falta de datos** (`analisis.mjs:148`, lección 1). *Solo análisis.*
- Basta con que en los años 50-60 la diferencia no se vea. Con 8 letras reales y desviación 10, eso pasa algo más de la mitad de las veces.
- **Arreglo:** «se separaron después» solo si el intervalo de los años 50-60 queda por debajo de 10 letras; si no, no concluyente.

**h) C5: el giro es ciego a ciclos de un año o menos, que es justo la duda de la auditoría** (`analisis.mjs:181`, `calculos.mjs:99`). *Solo análisis.*
- Promedia retrasos de 10 días a un año, y en un ciclo de un año lo positivo y lo negativo se anulan. Persecución perfecta, sin ruido: 0,003 con ciclo de 356 días y 0,005 con 178; 1,26 con 712. Saldría «muy débil» o «cambiar la frase».
- **Arreglo:** que decida la ventana de 60 días (de 0,34 a 0,94 con ciclos de 90 a 712 días, con ruido), y dar al lado las de 120 y 360. Todas las muestras se guardan.

**3. Presupuesto** (tu punto 5)
- Los 348 minutos no son todos útiles: un mundo no empieza si no quedan al menos 35 (`mundo.sh:9`), y si uno tarda 45, los siguientes piden 48. Con mundos de 45 min, la segunda ronda de C2 ya no cabe en `compB-1`, y **C4 también se queda sin veredicto**, no solo C5 y la semilla 1.
- `compB-2` es la 13.ª de la cola: lo importante tiene que caber en `compB-1`.
- **Arreglo (tanda):** quitar `toxicos-gratis`; lanzar C2, la semilla 1 y C3 en una sola llamada a `mundos`, para no esperar al más lento de cada ronda; y poner la semilla 1 justo detrás de C2: es la única que dice si el mundo del artículo cumple con el umbral por fila.
- Opcional: `base` (40 años) son los primeros 40 años de `base-120`, con las mismas semillas. Si C4 llega a correr, se simula dos veces.

**4. Menores**
- Semillas 2 a 13: **nuevas**. Los 18 mundos del artículo son 00:45, 01:02, 01:24, 02:23 (1-6), 02:57 (1-8) y 03:32 (solo la 1). La semilla 1 no entra en el recuento (`analisis.mjs:100`).
- C4 tiene potencia para el óptimo: con las diferencias publicadas (14 y 12 letras), 88 % y 75 % por pareja. «Iguales» sale el 69 % de las veces si lo son.

**5. Comprobado y bien:** `mundo-0332.json` es igual al de Juan Luis; umbral por fila, como pide la auditoría; Welch y Fisher entre condiciones; mundos sin huecos si se corta; reanudable, por lectura; copia del 16 en su commit, con el parche puesto; el crudo permite reclasificar. **Sin comprobar:** los tiempos por mundo, la memoria con seis a la vez y los tests (no los he pasado).

Guiones en `/private/tmp/claude-501/s/779390949202/scratchpad/revisor-compB/`: `cuentas.mjs` (C2, C2b, C3b), `hetero.mjs`, `c4.mjs` (C1 y C4), `giro.mjs`, `giro2.mjs`, `tablas.mjs` y `tablas2.mjs`.
