# Comprobaciones de los hallazgos del experimento 8 con otras tablas de código

## Estado

26-12, 21:00. Plan, criterios y programa de análisis comiteados antes de simular, y corregidos (también antes) tras una revisión independiente. **En la cola**: `compC-1` y su
continuación `compC-2`, con un tope de 120 minutos cada una (las volvió a encolar la coordinadora tras el cierre de VS Code). Sin resultados todavía. Sin fusionar ni subir.

## Qué se ha hecho

- Rama `comprobaciones-8`, worktree `.claude/worktrees/comprobaciones-8`, desde `origin/main` (`3cd49dd`). El motor no se ha tocado y los tests están en verde (487).
  Commits: el plan (`9e809e6`) y su corrección (`e39fa0d` y el siguiente, que solo completa una orden escrita).
- La herramienta `herramientas/cromosoma-capacidades.mjs` tiene una opción nueva, `--detalle si`, que añade columnas al final del CSV. Sin ella da el mismo CSV que antes (comprobado con el principio de una serie guardada).
- Carpeta `experimentos/comprobaciones-8/`: `PLAN.md` (qué se comprueba, con qué criterio y mis predicciones), `lanza.sh` (las simulaciones), `analiza.mjs` (aplica los
  criterios; solo lee resultados) y `codigos.mjs` (la cuenta de lo corriente que es cada código).
- **Qué se comprueba.** Todo lo que dice el experimento 8 sobre el sitio en el cromosoma sale de una sola tabla de código, en la que los códigos son raros. Con un
  cromosoma más largo hay más sitio, pero también es más fácil encontrar un código. Se repite con las tablas 1 y 2, en las que los códigos son 9 y 13,5 veces más corrientes:
  - tercera parte (tóxicos por zonas): 34, 75 y 150 letras, y el control con los tóxicos por igual con 150. Hallazgos 8.19, 8.20, 8.21 y 8.23;
  - segunda parte (sin tóxicos): 34 y 150 letras, y 51 si da tiempo. Hallazgos 8.10 a 8.13 (el 8.10, solo como estimación).
- Ocho semillas nuevas (201 a 208) en cada condición: 112 simulaciones, entre 200 y 225 minutos calculados para unos 215 útiles. La tercera parte, que es la que decide, cabe con margen; la segunda puede quedarse a medias.
- Comprobado que las simulaciones están montadas como las originales: con la semilla 1, 75 letras y la tabla de la nota sale la serie guardada, muestra a muestra, en 14 años.
- El programa de análisis, pasado por las series ya publicadas, da lo mismo que la auditoría (los dos especialistas a la vez en 3, 3, 4 y 5 semillas de 6 con 75, 102, 150 y 300 letras).

## Conclusiones

**De las simulaciones, ninguna todavía.** De preparar el plan (son cuentas, no simulaciones):

- El auditor tenía razón con las tablas: en la 0, la 1 y la 2 todas las capacidades que se usan son igual de probables; en las 3 a 9, 11 y 12, no. La 10 también vale.
- Con 34 letras y las tablas 1 o 2, encontrar el código de una resistencia es al menos tan fácil como con 150 letras y la tabla de la nota (de 1,2 a 3 veces más). Por eso la prueba
  separa las dos cosas: si con 34 letras las zonas con tóxico siguen vacías, no será porque el código sea raro, sino porque no cabe una resistencia suficiente junto a lo demás.
- Las dos tablas no pesan igual: la 1 cambia casi solo lo raro del código; la 2 cambia también lo fácil que es subir de nivel. Si no coinciden, cuenta más la 1.

## Decisiones que he tomado yo y que puedes cambiar

- Ocho semillas por condición (alternativa: doce, dejando fuera la segunda parte).
- «Conviven los dos especialistas» quiere decir los dos a la vez, en la misma muestra y con el 10 % cada uno, en más de la mitad de las muestras (alternativa: dos nichos cualesquiera, que es
  lo que contaba el texto actual).
- Un hallazgo solo se confirma, o se cambia, si las dos tablas dicen lo mismo; si las dos deciden y no coinciden, el veredicto es «depende de la tabla» (alternativa: juntarlas, que tiene más fuerza pero taparía que dependa de la tabla).
- El control con los tóxicos por igual se simula 60 años y no 100, porque cuesta el doble por año. Se compara con los años 50 a 100 de la otra serie y, como dato secundario, con los mismos años.
- Las cifras de nichos, de niveles por zona y de muertes por depredación se calculan ya con las correcciones de la auditoría de las herramientas, así que no son exactamente las del experimento 8.
- **La comprobación del 8.24 (la depredación que vacía zonas) no está en la cola:** no cabe. Está escrita en el plan, con su criterio, para lanzarla otro día (75 minutos). Aviso: con 18 semillas
  solo saldría que sí el 57 % de las veces, aunque el efecto fuera el que se ha visto hasta ahora.

### Qué he hecho con la revisión independiente

La revisión es `revisiones/diseno-compC.md`. **He aplicado todo lo serio y los menores de criterio**, y no he descartado nada de fondo. El detalle, con el antes y el después, está al final de `PLAN.md`:

- 8.19 pasa a ser una estimación («tantas de 16, con su intervalo»); solo se dirá «es lo normal» desde 13 de 16.
- El CSV guarda la fracción exacta de cada especialista. La especialización se mide en los años 50 a 100. El cuarto con los dos tóxicos se cuenta sin las series de 34 letras.
- 8.10 se queda sin veredicto: con 34 letras solo caben dos genes y no podía salir otra cosa.
- En 8.11 he ido un poco más lejos que la revisión: la fotosíntesis no se juzga, porque sin ella no se vive y «se conserva» saldría siempre.
- **Lo único que no he hecho es encolar una `compC-3`.** Contando los topes de lo que tiene delante no acabaría antes del lunes a las 11:00. Si al acabar `compC-2` falta algo y la cola va adelantada, se pone entonces.

## Ideas que han surgido

- La tabla 10 también tiene todas las capacidades igual de probables: serviría como tercera tabla si las dos primeras no coinciden.
- Separar las dos caras de «falta de sitio»: que no quepan las capacidades o que no queden letras libres donde aparezca un código. Se podría ver dando ya puesto el código de una resistencia en el arranque.

## Pendiente

Cuando en `/tmp/eco-cola/registro.txt` salga `ACABA  compC-2`:

1. Ver qué falta: `LISTA=1 bash experimentos/comprobaciones-8/lanza.sh` (desde el worktree). Si quedan simulaciones de la primera parte o de la segunda con 34 y 150 letras, y da tiempo antes del lunes a las 11:00, poner en la cola `compC-3` con la misma orden
   (`bash …/cola.sh compC-3 120 -- bash experimentos/comprobaciones-8/lanza.sh 6 112`); sigue donde se quedó. Las de 51 letras pueden quedarse sin hacer.
2. `node experimentos/comprobaciones-8/analiza.mjs --csv experimentos/comprobaciones-8/resultados/por-simulacion.csv` (el informe está también en `resultados/informe.txt`).
3. Comitear los resultados y escribir aquí la propuesta de redacción de cada hallazgo. No se tocan `HALLAZGOS.md` ni la ficha.
