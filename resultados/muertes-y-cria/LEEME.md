# Muertes al azar y gasto al criar

Medido el 2026-12-09 con `herramientas/muertes-y-cria.mjs`. Hay tres configuraciones, con 3
semillas cada una y 10 años por ejecución, y se resumen los años 8 a 10. Los parámetros de
partida son los del experimento 1 (`experimentos/01-coste-de-moverse/parametros.json`), es
decir, solo errantes con los antiguos valores por defecto. Cada `.txt` es la salida tal cual
de su orden:

```
P=experimentos/01-coste-de-moverse/parametros.json
node herramientas/muertes-y-cria.mjs --parametros $P                                      > por-defecto.txt
node herramientas/muertes-y-cria.mjs --parametros $P ganancia=2.1                         > g-2.1.txt
node herramientas/muertes-y-cria.mjs --parametros $P ganancia=2.1 costeCapacidad=2e-4     > g-2.1_almacenar-caro.txt
```

Por «gasto al criar» se entiende la reserva que recibe la cría más el coste de criar (30 fijos
más el 10 % de la reserva). Se compara con la energía que tiene el progenitor justo antes.

## Lo medido

Los rangos son el de las tres semillas.

| | Por defecto | g = 2,1 | g = 2,1, almacenar caro (b = 2·10⁻⁴) |
|---|---|---|---|
| Muertes al azar por organismo y año | 0,97–0,98 | 0,95–0,97 | 0,91 |
| Muertes por inanición por organismo y año | 2,5–2,8 | 3,3–3,5 | 4,2–4,7 |
| Parte de las muertes que es al azar | 26–28 % | 21–23 % | 16–18 % |
| Vecinas ocupadas medias (de 8) | 7,8–7,9 | 7,7–7,8 | 7,3 |
| Gasto / energía al criar, mediana | 34–38 % | 49–53 % | 61–64 % |
| Ídem, p10–p90 | 11–84 % | 21–94 % | 43–96 % |
| De eso, reserva que recibe la cría (mediana) | 21–24 % | 30–32 % | 36 % |
| Gasto / capacidad, mediana | 14–16 % | 21–24 % | 43–45 % |
| Energía al criar / umbral, mediana | 1,6–1,7 | 1,2 | 1,04–1,05 |

- **La muerte al azar es casi una tasa fija.** Con las 8 vecinas ocupadas sería
  μ · 8 · 35 600 ciclos ≈ 1,0 por organismo y año, y se mide entre 0,91 y 0,98: los organismos
  viven casi siempre rodeados, aunque la ocupación del tablero sea más baja. Lo que cambia de
  una configuración a otra es la inanición, y con ella la parte de las muertes que es al azar,
  que va de una cuarta parte a una sexta.
- **Vida media**, estimada a partir de las muertes totales y suponiendo población estable:
  unos 100 días por defecto, 80 con g = 2,1 y 65 con almacenar caro.
- **Criar cuesta más, en proporción, cuanto más dura es la configuración**: de un tercio de la
  energía por defecto a casi dos tercios con almacenar caro. Más de un tercio de lo que pierde
  el progenitor es coste y no le llega a la cría.
- **Con los valores por defecto crían con bastante más energía de la que pide el umbral**
  (mediana 1,7 veces; p90, unas 5 veces). Con almacenar caro crían casi justo al pasarlo.

## Hipótesis sin comprobar

Cuando las vecinas están casi todas ocupadas, el sondeo de una casilla al azar suele fallar,
porque cada intento mira una sola casilla. Mientras tanto el organismo sigue acumulando
energía de día y cría muy por encima del umbral, con lo que el gasto le pesa menos. Con menos
vecinas (g = 2,1, almacenar caro) el sondeo acierta antes. Se comprobaría contando los sondeos
fallidos por cría.

## Reservas

Son 3 semillas y ejecuciones de 10 años; la calibración se hizo a 25. No se han medido los
experimentos 2 y 3, que tienen otras especies.

El motor no anota la energía al criar. La herramienta simula con una copia temporal del motor
que avisa al nacer cada cría, sin usar el generador aleatorio. Se comprobó que da lo mismo que
el motor sin tocar: con la semilla 1, la población y las muertes del año 2 coinciden con una
ejecución del motor de `fc3ee28`.
