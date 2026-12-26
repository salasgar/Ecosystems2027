# Experimento 19: la longitud del cromosoma

**Característica:** 8, el ritmo de la evolución ([FILOSOFIA.md](../../FILOSOFIA.md)): qué tamaño de
cromosoma sale de la mutación y del coste. Es una variante del
[experimento 8](../08-cromosoma-circular/EXPERIMENTO.md), propuesta por Juan Luis el 2026-12-26.

**La pregunta.** Se añade una mutación que inserta o borra una letra del cromosoma, y un gasto de energía
por cada letra. ¿Cuál es la longitud óptima del cromosoma en cada ecosistema?

## En qué cambia el modelo

Todo lo del experimento 8, segunda parte, sigue igual. Lo nuevo:

- **`mutacionLongitud`** (0: apagada). En cada nacimiento, después de las mutaciones de letra, cada letra
  tiene esa probabilidad de provocar un cambio: la mitad de las veces se borra y la otra mitad se inserta
  delante de ella una letra al azar, con las frecuencias de siempre. Va por letra, como la otra mutación:
  si fuera por cromosoma, uno largo protegería a sus genes solo por ser largo.
- Insertar y borrar son igual de probables: **la mutación sola no alarga ni acorta de media**. Si la
  longitud media se mueve siempre hacia el mismo lado, es selección.
- Una letra insertada o borrada dentro de un gen corre a las de detrás y suele estropearlo.
- **`costeLetra`** (0: gratis). Cada letra cuesta esa energía por ciclo, haga algo o no.
- **`longitudMaxima`** (1000): sitio reservado en memoria. El mínimo son 4 letras, las de un código.
- `longitudCromosoma` pasa a ser la longitud de los organismos al azar del arranque.

Con los dos primeros a 0, los experimentos anteriores dan lo mismo, número a número.

## Pilotos

Semilla 101, de 6 a 12 años; no cuentan como resultado. Sirvieron para elegir la base:

- Con luz 4 y gastos de 0,001 a 0,003 por letra, 150 letras se quedan en unas 150 con más de 90 inútiles.
  Con el tablero lleno, casi todos tienen la reserva llena: la energía que ahorra un cromosoma corto se
  desperdicia, y cría quien tiene al lado un hueco. Subir la mortalidad cambia poco.
- Con luz 6 y 0,02 por letra, 40 letras bajan a unas 35, casi todas útiles.

Por eso la base usa gastos de ese orden, que hacen que las letras pesen en el balance.

## Corridas

Base (`parametros.json`): tablero de 64 × 32, cinco capacidades (fotosíntesis, ataque, defensa, movilidad y
reproducción), luz 6, mortalidad 10⁻⁴, 40 letras al empezar, las dos mutaciones a 0,005 y gasto de 0,01
por letra. Seis semillas (1 a 6) y 40 años, unas 1 200 generaciones. Todas con
`bash herramientas/series-longitud.sh`.

| Serie | Qué cambia respecto a la base |
|---|---|
| `base` | nada |
| `solo-luz` | solo la fotosíntesis: sin ataque, defensa, movilidad ni reproducción |
| `toxicos` | dos tóxicos por mitades cruzadas del tablero (`toxicos=2`) |
| `nutrientes` | dos nutrientes por mitades cruzadas (`nutrientes=2`) |
| `mas-luz` | luz 12 |
| `poco-recambio` | mortalidad 3,5 · 10⁻⁵ |
| `gratis`, `coste-0.005`, `coste-0.02` | gasto por letra 0, 0,005 y 0,02 |
| `desde-20`, `desde-80` | 20 y 80 letras al empezar |
| `solo-luz-coste-0.02` | solo la fotosíntesis, con gasto 0,02 |

## Medidas, fijadas antes de las corridas

Muestra cada 20 días; el resumen de cada semilla es la media de los años 20 a 40, y el de cada serie, la
media de las semillas ± error típico.

- **Letras:** longitud media de los cromosomas de la población.
- **Útiles:** letras que ocupan las copias que cuentan (17 cada una) de las capacidades que tiene el
  organismo, sin la que no hace nada. Las compartidas se cuentan una vez.
- **De más:** las demás.
- **Deriva:** letras en el último cuarto menos letras en el tercero.

**Qué se llamará longitud óptima.** Aquella a la que se llega se parta de donde se parta: `desde-20`,
`base` y `desde-80` tienen que coincidir en el último cuarto, con diferencias menores que el doble de su
error típico combinado y que el 15 %. Si no coinciden, no se ha encontrado un óptimo: o no existe uno solo, o
no ha dado tiempo, y se dará el intervalo.

**Predicciones de Claude, antes de las corridas:** (1) gratis, la longitud vaga sin rumbo y cada semilla
acaba en un sitio; (2) cuanto más cuesta la letra, más corto y con menos letras de más; (3) solo luz < cinco
capacidades < tóxicos o nutrientes; (4) con más luz, más largo; (5) con menos recambio, más largo; (6) ni con
solo luz se queda en 17: siempre sobra algo.
