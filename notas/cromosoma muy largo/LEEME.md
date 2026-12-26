# Qué parámetros del experimento 19 llevan a cromosomas muy largos

Exploración del 2026-12-26 (Claude, a petición de Juan Luis). Tres semillas por combinación, una sola tabla de código
y criterios sin fijar de antemano: es un piloto, no un hallazgo.

**Valores:** los del experimento 19, cambiando `costeLetra=0`, `mutacionLongitud=0.05`, `mutacionLetra=0.0005`,
`mortalidad=0.001`, `ganancia=12`, `longitudMaxima=2000`. Listos para importar en la app:
`parametros-cromosoma-muy-largo.json`.

## Tablero de 64 × 32, desde 40 letras

| Generación | Semilla 1 | Semilla 2 | Semilla 3 |
|---|---|---|---|
| 1000 | 99 | 139 | 79 |
| 2000 | 168 | 355 | 175 |
| 3000 | 308 | 475 | 229 |
| 4000 | 334 | 817 | 316 |
| 5000 (unos 17,5 años) | 339 | 911 | 495 |

Quedan unos 1500 organismos de 2048 casillas. Útiles, de 49 a 55 letras: el 86-94 % es ADN basura.

## Tablero de 32 × 16, 2000 generaciones (letras al final, semillas 1, 2 y 3)

Todas con mortalidad 0,001 y, salvo donde se dice, letras gratis, luz 12 y `mutacionLetra` 0,0005.

| Combinación | Letras |
|---|---|
| `mutacionLongitud` 0,02 | 141, 147, 73 |
| `mutacionLongitud` 0,05 | 256, 184, 186 |
| `mutacionLongitud` 0,1 | 153 (14 organismos), extinta, 180 (124 organismos) |
| 0,1 y letra a 0,01 | extintas las tres |
| 0,1 y `mutacionLetra` 0,005 | extintas las tres |
| 0,1 y solo fotosíntesis | 107, 24, 163 |
| 0,05 y letra a 0,001 | 181, 203, 122 |
| 0,05 y letra a 0,005 | 45, 55, 86 |
| 0,05 y letra a 0,01 | 31, 69, 36 |
| 0,05 y `mutacionLetra` 0,005 | 113, 116, 337 |
| 0,05 y luz 6 | 236, 97, 96 |

## Explicación propuesta

Entre genes, insertar y borrar letras es igual de inofensivo y se compensa. Pero justo delante de cada gen se puede insertar sin
daño y no borrar. Si la letra es gratis, la basura crece de media (genes útiles) × `mutacionLongitud` / 2 por generación, sin tope:
con 3 genes y 0,05, unas 375 letras en 5000 generaciones. Salen 298, 871 y 452 letras más. Cuadra en el orden de magnitud, con mucha
dispersión; no está demostrado que sea la única causa.

## Sin comprobar

- La mortalidad 0,001 se eligió para que pasen más generaciones por año (unas 290, frente a unas 34-40 con la publicada). No se ha
  probado `mutacionLongitud` 0,05 con la mortalidad publicada.
- Si el crecimiento se frena a más plazo, y qué pasa con otras tablas de código.

`datos/`: guion, órdenes y series. El guion importa el motor de una copia (`./motor/`) de `origin/main` del 26-12.
