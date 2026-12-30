# Rendimiento del motor (25-12-2026)

## Perfil

Configuraciones A = `parametros-20261225-0047.json` y B = `parametros-20261224-2032.json`,
unos 24.000-29.000 organismos, unos 75 ns por organismo y ciclo. Reparto aproximado
(muestreo por línea de código, motor y estadísticas en Node, sin el dibujo del navegador):

| Parte | % del tiempo |
|---|---|
| Salto | ~25 |
| Luz | ~18 |
| Reproducción y mutación | ~15 |
| Coste de moverse | 6-10 |
| Ataque | ~8 |
| Recorrer la lista y leer cada organismo | ~6 |
| Estadísticas | ~6 |
| Compactar muertos | ~3 |
| Gasto fijo | ~3 |
| Inanición y muerte al azar | ~3 |

## Pruebas (en una copia, el repositorio no se ha tocado)

Método: cada estado se calienta 20.000 ciclos y se guarda; después se miden 4.000 ciclos,
tres veces cada variante. Valores: mediana, en ns por organismo y ciclo (menos es mejor).

| Variante | A | B |
|---|---|---|
| Actual | 78,8 | 76,6 |
| Luz sin el `if (senElev > 0)` | 82,1 (+4 %) | 82,4 (+8 %) |
| Reordenar en memoria cada 10 ciclos | 79,9 (+1 %) | 71,8 (−6 %) |
| Reordenar cada 100 ciclos | 66,3 (−16 %) | 67,9 (−11 %) |
| Reordenar cada 1.000 ciclos | 77,8 (−1 %) | 81,9 (+7 %) |
| Sin movimiento, radio de nacimiento 1 | 64,0 (−19 %) | 57,9 (−24 %) |
| Sin movimiento, radio 3 | 58,6 (−26 %) | 59,4 (−22 %) |
| Sin movimiento, radio 8 | 59,3 (−25 %) | 59,5 (−22 %) |
| Sin movimiento, radio 1, reordenando cada 100 | 50,9 (−35 %) | 56,7 (−26 %) |

«Sin movimiento» = `velocidadInicialMin`, `velocidadInicialMax` y `sigmaVelocidad` a 0.
No hace falta cambiar código.

## Conclusiones

- **Luz: descartado.** Sin el `if` va más lento, con resultados idénticos bit a bit.
- **Reordenar cada 100 ciclos: gana un 11-16 %** (1,13 a 1,19 veces más rápido).
- **Sin movimiento: gana un 19-26 %**, sin tocar código.
- Radio de nacimiento mayor no cuesta más tiempo.

## Reservas

- Reordenar cambia el orden en que actúan los organismos: pasa a seguir, en parte, su
  posición en el tablero. Una misma semilla da otra simulación, y podría haber un sesgo
  espacial (quién gana una casilla o ataca primero). En estas pruebas cortas N, velocidad
  media y fotosíntesis media salen parecidas, pero no bastan para descartarlo. Los
  nacimientos varían entre variantes (3,2 a 4,0 por mil en A).
- Quitar el movimiento **sí cambia la ecología** en estas configuraciones: en A, los
  nacimientos por mil organismos y ciclo pasan de 3,5 (con movimiento) a 7,1 (radio 1),
  1,0 (radio 3) y 0,7 (radio 8). La equivalencia entre moverse y nacer lejos hay que
  comprobarla experimento a experimento.
- Las comparaciones «sin movimiento» son entre poblaciones distintas (N y genes distintos).

## Distancia de nacimiento como gen (hecho, rama `distancia-nacimiento`)

`distanciaHeredable = si` (apagada por defecto). Commit `0050ed5`, fusionado en `main` y subido a GitHub el 25-12-2026.

- Apagada, el motor da exactamente lo mismo que antes (3 configuraciones, 3.000 ciclos,
  mismo estado bit a bit). 278 tests en verde.
- Encendida y sin movimiento: 58-67 ns por organismo y ciclo (con seno y coseno eran
  73-86; ahora la dirección sale de una tabla).
- Corrida corta con la configuración A sin movimiento, 3 semillas, 60.000 ciclos (unos
  2 años): media geométrica del gen frente a su testigo 4,3/2,5, 3,3/4,1 y 5,1/6,2.
  **No hay señal**: ni se puede decir que el gen esté seleccionado ni que no.
- Conflicto de fusión solo con `barreras`, en `index.html`, y ya existía antes.
