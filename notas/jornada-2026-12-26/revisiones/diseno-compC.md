# Revisión del diseño de `comprobaciones-8` (tandas `compC-1` y `compC-2`)

- **Fecha:** 2026-12-26
- **Commit revisado:** `9e809e6` (rama `comprobaciones-8`)
- **Veredicto:** conviene corregir antes de correr.

---

**1. Veredicto: conviene corregir antes de correr.** Las simulaciones están bien elegidas y no cambian. Hay que añadir dos columnas al CSV y rehacer en `PLAN.md` y `analiza.mjs` los criterios 1C, 1D y 2A. Todo ello, comiteado antes de que empiece `compC-1`.

He leído el código y he hecho cuentas y datos sintéticos; no he lanzado simulaciones.

**2. Problemas serios**

**a) 2A no tiene salida útil** (`analiza.mjs:279-284`). Con 34 letras solo caben dos genes. Con dos genes de nivel 9 a 12 (fotosíntesis y reproducción), que es lo que se ve, la suma da esto:

| Tabla | Suma media | Pasa de 23,7 |
|---|---|---|
| 1 | 20,6 | 1 % |
| 2 | 24,7 | 69 % |

- En la tabla 2 pasa porque dentro de esos genes salen trozos legibles de movilidad (+2,3) y defensa (+1,6), no por haber hallado más códigos.
- Por eso «hay que cambiar» es casi imposible en la tabla 1, y en la 2 puede salir por un artefacto.
- Potencia de «se confirma» en las dos tablas, con la dispersión de la tabla 0 (5,2): 77 % si la media es 17, 37 % si es 19 y 6 % si es 21. El autor predice de 17 a 21.
- La resta 150 − 34 frente a 8,6 tampoco arregla la potencia (59 %, 22 % y 3 %).
- **Arreglo (análisis y ficha):** 2A sin veredicto. Dar la suma y la diferencia 150 − 34 por tabla, con intervalo y capacidad a capacidad. Se puede decir cuánto sube la suma con 34 letras respecto a 15,1, no «ni la mitad».

**b) 1C está mal planteado como umbral** (`analiza.mjs:236-238`; tu punto 1).
- Con el criterio completo confirma el 33 % si p = 2/3, el 61 % si p = 3/4 y el 4 % si p = 1/2. Las cifras del plan (35 y 63 %) parecen no contar la condición de «5 por tabla».
- Con 75 letras la referencia es 3 de 6. Si nada cambia, saldrá «no concluyente» el 93 % de las veces.
- Además, 12 de 16 tiene un intervalo del 48 al 93 %: ni siquiera excluye la mitad.
- **Arreglo (análisis y ficha):** estimación, «k de 8 por tabla, k de 16 en total, con su intervalo». Reservar «es lo normal» para el límite inferior por encima del 50 % (13 o más de 16) y «es minoritario» para el superior por debajo del 50 % (3 o menos).

**c) 1C pierde datos justo cuando hay más nichos** (`cromosoma-capacidades.mjs:755` y su fila; `analiza.mjs:89-95`).
- El CSV guarda tres nichos y hay hasta seis posibles. En la serie de 300 letras, dos semillas tienen el 31 y el 62 % de muestras dudosas, y la segunda no cuenta como «conviven» por eso.
- Con las tablas 1 y 2 y 150 letras los códigos abundan y puede repetirse. No se recupera después.
- **Arreglo (cambia lo que se guarda, no la simulación):** dos columnas con la fracción exacta de `NO+NE` y `NO+SO` (`nichos.get(…)/N`), y usarlas en `analiza.mjs`. Un `nicho_4` no basta: en la semilla 1 de 300 letras el quinto aún suma el 15 %.

**d) 1D compara en la ventana floja** (`analiza.mjs:241-254`; tu punto 4).
- La comparación es limpia, pero la especialización crece con los años: 2,67 en los años 30-60 y 4,07 en los 50-100.
- Con efectos como los de la tabla 0, confirma en las dos tablas el 51-61 % de las veces, no «nueve de cada diez». Con los años 50-100, el 98 % o más.
- El control no necesita los mismos años: con las cuatro zonas iguales, su diferencia esperada es 0 por simetría en cualquier momento. Solo aporta el tamaño del ruido, y conviene decirlo: es la misma pega que la auditoría puso a 8.20.
- **Arreglo (solo análisis):** criterio principal con las zonas en los años 50-100 frente al control en 30-60; la comparación de 30-60 con 30-60, como secundaria. Las clases efectivas sí deben compararse en los mismos años.

**e) Las dos tablas no son equivalentes** (tu punto 2; `PLAN.md`, «Lo que las tablas 1 y 2 no separan»).
- La secuencia de nivel de la tabla 1 es tan probable como la de la nota (2,4e-8 y 2,7e-8). La de la tabla 2 lo es diez veces más (2,7e-7).
- La tabla 1 cambia casi solo lo raro del código: es la prueba limpia. La tabla 2 mezcla código y nivel.
- **Arreglo (ficha y texto del veredicto):** decirlo. Si discrepan en 1A, dar los dos resultados y apoyarse en la 1. En `analiza.mjs:220`, cambiar «era la dificultad de encontrar el código, no el sitio» por «con códigos corrientes, 34 letras sí bastan».

**3. Respuesta a los otros puntos**

- **Punto 2, la cuenta:** `codigos.mjs` está bien para hallar el **código**: de 1,2 a 3 veces más fácil, y un cálculo mío con genes imperfectos da lo mismo o más. Pero para vivir en el NE hace falta 2·F + r > 28,14 (F, nivel de fotosíntesis; r, de resistencia). Con F de 10 a 11 hace falta r de 6 a 8, y el código suelto da unos 2.
- **Resistencia que basta, a un solo cambio de letra**, 34 letras frente a 150 con la tabla 0: de 0,9 a 6 veces si solo se conserva la fotosíntesis. Si se conserva también la reproducción, de 0,02 a 0,4 veces, salvo la resistencia 1 con la tabla 1 (2-3 veces). El diseño separa las dos cosas, pero «falta sitio» debe leerse como «no cabe una resistencia suficiente junto a lo demás». Esta cuenta no incluye la mejora gradual.
- **Premisa de 1A** (`analiza.mjs:114, 218`): «el código llega al 5 %» ya se cumple en 5 de 6 semillas con la tabla 0. No exige casi nada. Añadir como dato el nivel medio de quienes lo llevan (`nivel_toxico / con_toxico`), que ya está en el CSV.
- **Punto 3, exigir las dos tablas:** el único callejón de verdad es 2A. En 1A, «1 o menos» en una y «6 o más» en la otra sale «no concluyente», cuando significa «depende de la tabla»; conviene un texto propio, también en 1B, 1D y 2D.
- **Punto 5, 51 letras:** no deja cojo nada. Solo las usa 2C, y el programa las incluye únicamente si están las 16 (`analiza.mjs:270`). Sin ellas, 0 de 32 solo descarta frecuencias de más del 11 %.

**4. Menores**

- **1E:** con 34 letras el cuarto SE es casi imposible por aritmética (hace falta 2F + r1 + r2 > 42,14; el máximo hallado es 42,9-43,5, con genes casi perfectos). «Ninguna de 48» son en realidad 32 (límite del 11 %), y 16 con 150 letras (21 %). Una en cada tabla sale como «una suelta», y son dos.
- **2B:** la fotosíntesis no tiene salida «cambiar», y el corte de 9 queda pegado a lo visto (9,0 y 9,4 en dos de seis semillas).
- **Presupuesto:** lo que decide veredictos son 175-200 minutos de 215, sin el 25 % de margen de la lección 4. Si se alarga, la segunda comprobación queda sin las 8 semillas y sin veredicto. Es reanudable: basta prever una `compC-3`.

**5. Comprobado y bien:** letras iguales en las tablas 0, 1, 2 y 10; las cifras de `--referencia` que cita el plan; Welch (muestras independientes, lección 12); el análisis solo usa semillas completas; por lectura, `lanza.sh` reanuda y rehace el informe tras cada simulación, y el orden por semillas es correcto. Los pilotos no contaminan los criterios, y el plan los declara. **1B** no tiene pegas de potencia a la vista.

**Sin comprobar:** los tiempos por simulación, la repetición de la serie con la semilla 1, los 487 tests y `analiza.mjs` con CSV sintéticos completos. Las potencias suponen la dispersión de la tabla 0 (6 semillas).

Guiones en `/private/tmp/claude-501/s/779390949202/scratchpad/revisor-compC/`: `potencia.mjs` (1A, 1C y 1E), `util2.mjs` y `util3.mjs` (resistencia que basta), `pot2.mjs` (1D, 2A y techo de 1E). `util.mjs` quedó cortado por el cierre y no se usa.
