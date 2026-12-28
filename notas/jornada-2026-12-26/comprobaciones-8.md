# Comprobaciones de los hallazgos del experimento 8 con otras tablas de código

## Estado

28-12, 15:25. **Terminado, revisado en dos pasadas (`revisiones/conclusiones-compC.md`), fusionado en `main` y subido a GitHub (`4623f12`).** 847 tests en verde. `compC-1` y `compC-2` acabaron con las 112 simulaciones hechas.
**En la cola:** `compC-3`, una comprobación aparte (8.26, uno y cuatro tipos de ataque). Corre con el motor de `main` en `696786a` (anotado en `PLAN.md`); cuatro simulaciones cortas dan lo mismo con el motor anterior. **Hasta que acabe, no hay que cambiar `js/` ni `herramientas/` en ese worktree:** simula desde ahí.

## Qué se ha hecho

- Todo está en `experimentos/comprobaciones-8/`: `RESULTADOS.md` (empezar por ahí), `PLAN.md` (criterios y predicciones, comiteados antes de simular), los programas y las 112 series.
- **Qué se comprueba.** Lo que dice el experimento 8 sobre el sitio en el cromosoma sale de una sola tabla de código, en la que los códigos son raros. Se ha repetido con las tablas 1 y 2, en las que son 9 y 13,5 veces más corrientes, con ocho semillas nuevas por condición.
- **Un fallo mío, corregido con un test:** el programa metía en las medias una simulación extinguida que el plan mandaba excluir. Cambia un veredicto, el de la defensa en 8.11: de «no concluyente» a «depende de la tabla». Las medidas que deciden, recalculadas con otro programa (`verifica.py`), coinciden en las 112.
- Entrada nueva en `HALLAZGOS.md`, «sin revisar por Juan Luis». Los hallazgos publicados no se han tocado: los cambios están propuestos en `RESULTADOS.md`, con todos los sitios donde aparece cada frase.
- `herramientas/cromosoma-capacidades.mjs` tiene una opción nueva, `--detalle si`. Sin ella da exactamente lo mismo que la de `main` (comprobado con y sin tóxicos, y contra dos series publicadas). `js/` no se ha tocado.

## Conclusiones

Medido (de cada 8 o 16 simulaciones; entre paréntesis, intervalo del 95 %):

- **Con 34 letras sí se sale de la zona sin tóxicos** en 6 de 8 con la tabla 1 y en 5 de 8 con la 2; con la de la nota, en 0 de 6. El criterio pedía 6 con las dos, así que en conjunto es no concluyente, pero «con 34 letras nadie sale» no es una regla general.
- **Con más letras hay más nichos:** confirmado con las dos tablas.
- **Los especialistas de los dos tóxicos conviven casi siempre:** 14 de 16 con 75 letras (62-98 %) y 15 de 16 con 150 (70-100 %). Con la tabla de la nota y esta misma medida, más estricta que la publicada, eran 3 y 4 de 6.
- **La especialización sale con el tablero desigual:** confirmado.
- **El cuarto con los dos tóxicos no necesita 300 letras:** se puebla en 8 de 16 con 150 (25-75 %) y en 1 de 16 con 75.
- **Qué se pierde con poco sitio depende de la tabla:** con la 1, la defensa, y la reproducción se conserva; con la 2, la defensa aguanta (7 simulaciones, sin contar una extinguida; con ella no se puede decidir) y sobre la reproducción no se puede decidir.
- **Más tipos con el cromosoma largo:** confirmado. **Cazadores que se mantengan:** en 1 de 48 simulaciones; no concluyente.

Hipótesis (posterior a los datos): con la tabla de la nota, a los cromosomas cortos les faltaban, en parte, ocasiones de encontrar el código. Pero con ella el código llega a aparecer y no prospera, y el efecto de la longitud no baja con códigos corrientes (1,60 y 1,95 nichos, frente a 1,67), así que el sitio puede contar también.
**Mi predicción principal, que faltaba sitio incluso con códigos corrientes, falló.**

## Decisiones que he tomado yo y que puedes cambiar

- Ocho semillas por condición, y no añadir más para decidir el caso de las 34 letras: seguir hasta que salga algo favorece que salga.
- Un hallazgo solo se confirma, o se cambia, si las dos tablas dicen lo mismo (alternativa: juntarlas, que taparía que dependa de la tabla).
- `compC-3` da también la medida antigua sobre las mismas simulaciones, sin veredicto. Lo pidió la revisión y se añadió antes de que empezara.
- `compC-3` usa semillas nuevas, y 12 en vez de 6 con cuatro tipos (alternativa: repetir las publicadas guardando todas las muestras, que recalcula la cifra pero no la comprueba).
- La comprobación del 8.24 (la depredación que vacía zonas) sigue escrita en el plan y sin lanzar: son 75 minutos y la prueba sería floja.

**Te toca decidir:** los cambios propuestos en 8.10, 8.11, 8.12, 8.13, 8.19, 8.20, 8.21 y 8.23. Ojo: la rama `correcciones-auditoria`, sin fusionar, cambia esos mismos textos y les pone «en revisión». Si se fusiona, mis propuestas van en lugar de esos avisos, salvo lo que dicen de más (está en `RESULTADOS.md`).

## Ideas que han surgido

- Separar de una vez el sitio y la facilidad de encontrar un código: sembrar con el código de las resistencias ya puesto, en cromosomas de distinta longitud.
- La tabla 10 también tiene todas las capacidades igual de probables: serviría como tercera tabla.

## Pendiente

Cuando en `/tmp/eco-cola/registro.txt` salga `ACABA  compC-3`:

1. `LISTA=1 bash experimentos/comprobaciones-8/lanza-ataques.sh` dice qué falta. Si queda algo y da tiempo antes del miércoles 30 a las 13:30, volver a encolar la misma orden (está en `PLAN.md`, «Cuarta comprobación»).
2. `node experimentos/comprobaciones-8/ataques.mjs > experimentos/comprobaciones-8/resultados/ataques/informe.txt` da los veredictos.
3. Añadirlos a `RESULTADOS.md` y a la entrada de `HALLAZGOS.md`, y proponer la redacción del 8.26 (la de `correcciones-auditoria` lleva cifras estimadas).
