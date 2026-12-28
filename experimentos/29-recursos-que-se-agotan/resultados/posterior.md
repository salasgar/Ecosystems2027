# Experimento 29: cuentas posteriores a los datos

Lo escribe `herramientas/recursos-posterior.mjs` a partir de `medidas.tar.gz`. Son descripciones, elegidas **después de ver los datos**: no deciden nada. Ocho semillas por serie. «Grupo» es siempre un grupo del 10 % de la población o más.

## Grupos en cada semilla

Muestras: las de la segunda mitad, una cada medio año. Entre semillas, en el orden de las semillas.

| Serie | Grupos al acabar | Parte de las muestras con dos grupos o más | Veces que cambia el número de grupos entre dos muestras seguidas (media) |
|---|---|---|---|
| `completo` | 3 3 3 3 3 3 3 3 | 100 % · 100 % · 100 % · 100 % · 100 % · 100 % · 100 % · 100 % | 0,0 de 23 |
| `comun` | 3 1 2 2 1 2 1 2 | 100 % · 67 % · 100 % · 100 % · 0 % · 100 % · 29 % · 100 % | 0,9 de 23 |
| `completo-2` | 3 3 3 3 3 3 3 3 | 100 % · 100 % · 100 % · 100 % · 100 % · 100 % · 100 % · 100 % | 0,0 de 1 |
| `comun-2` | 3 2 3 3 3 2 3 3 | 100 % · 100 % · 100 % · 100 % · 100 % · 100 % · 100 % · 100 % | 0,0 de 1 |
| `sin-coste` | 1 1 1 1 1 1 1 1 | 0 % · 0 % · 0 % · 0 % · 0 % · 0 % · 0 % · 0 % | 0,0 de 23 |
| `abundante` | 1 1 1 1 1 1 1 1 | 0 % · 0 % · 0 % · 0 % · 0 % · 0 % · 0 % · 0 % | 0,0 de 23 |
| `neutro` | 1 1 1 1 1 1 1 1 | 0 % · 0 % · 0 % · 0 % · 0 % · 0 % · 0 % · 0 % | 0,0 de 23 |
| `radio1` | 1 1 1 1 1 1 1 1 | 0 % · 0 % · 0 % · 0 % · 0 % · 0 % · 0 % · 0 % | 0,0 de 23 |
| `s1.25` | 3 3 3 3 3 3 3 3 | 100 % · 100 % · 100 % · 100 % · 100 % · 100 % · 100 % · 100 % | 0,0 de 15 |
| `s1.1` | 1 1 1 1 1 1 1 1 | 0 % · 0 % · 0 % · 0 % · 0 % · 0 % · 0 % · 0 % | 0,0 de 15 |
| `s1.2` | 3 2 3 1 3 2 2 3 | 88 % · 100 % · 94 % · 94 % · 100 % · 94 % · 81 % · 94 % | 7,4 de 15 |
| `radio2` | 3 3 3 3 3 3 3 3 | 100 % · 100 % · 100 % · 100 % · 100 % · 100 % · 100 % · 100 % | 0,0 de 15 |
| `radio2-s1.2` | 1 1 1 1 1 1 1 1 | 0 % · 0 % · 0 % · 0 % · 0 % · 0 % · 0 % · 0 % | 0,0 de 15 |
| `radio1-s2` | 1 1 1 1 1 1 1 1 | 4 % · 4 % · 0 % · 8 % · 0 % · 4 % · 13 % · 4 % | 2,3 de 23 |
| `desde-uno` | 3 3 3 3 3 3 3 3 | 100 % · 100 % · 100 % · 100 % · 100 % · 100 % · 100 % · 100 % | 0,0 de 15 |
| `comun-desde-uno` | 1 1 1 1 1 1 1 1 | 0 % · 0 % · 0 % · 0 % · 0 % · 0 % · 0 % · 0 % | 0,0 de 15 |
| `sin-agotar` | 1 2 1 2 1 1 2 2 | 0 % · 100 % · 79 % · 100 % · 0 % · 17 % · 100 % · 100 % | 1,0 de 23 |
| `comida-x1.5` | 3 3 3 3 3 3 3 3 | 100 % · 100 % · 100 % · 100 % · 100 % · 100 % · 100 % · 100 % | 0,0 de 11 |
| `comida-x2` | 3 3 3 3 3 3 3 3 | 100 % · 100 % · 100 % · 100 % · 100 % · 100 % · 100 % · 100 % | 0,0 de 11 |
| `radio1-s2.25` | 2 2 2 1 1 1 2 1 | 63 % · 63 % · 50 % · 44 % · 50 % · 75 % · 31 % · 63 % | 7,0 de 15 |
| `s2` | 3 3 3 3 3 3 3 3 | 100 % · 100 % · 100 % · 100 % · 100 % · 100 % · 100 % · 100 % | 0,0 de 15 |

## Cómo son los grupos

| Serie | Parte de cada grupo en la segunda mitad (de la menor a la mayor) | Parte del mayor al acabar (media) | Aptitud principal del centro de cada grupo al acabar |
|---|---|---|---|
| `completo` | 0,31 a 0,35 | 34 % | 0,88 a 0,90 |
| `comun` | 0,10 a 1,00 | 78 % | 0,91 a 0,92 |
| `sin-agotar` | 0,11 a 1,00 | 82 % | 0,88 a 0,90 |
| `desde-uno` | 0,31 a 0,35 | 34 % | 0,88 a 0,90 |
| `comun-desde-uno` | 1,00 a 1,00 | 100 % | 0,91 a 0,92 |
| `s1.25` | 0,29 a 0,36 | 34 % | 0,80 a 0,86 |
| `s2` | 0,32 a 0,36 | 34 % | 0,91 a 0,92 |
| `radio2` | 0,29 a 0,36 | 34 % | 0,81 a 0,87 |
| `comida-x1.5` | 0,32 a 0,35 | 34 % | 0,89 a 0,91 |
| `comida-x2` | 0,32 a 0,35 | 34 % | 0,89 a 0,91 |
| `radio1-s2.25` | 0,13 a 1,00 | 78 % | 0,34 a 0,53 |

## ¿Cambian de grupo los linajes?

De los descendientes de cada grupo un año después, cuántos están en un grupo cuyo recurso principal es otro. No cuentan los que quedan sueltos ni los grupos de menos del 5 %, ni de origen ni de destino. Segunda mitad de cada simulación, salvo donde dice «entera». Los grupos se apuntan por primera vez al acabar el año 1: lo que pasa antes no se ve aquí.

| Serie | Cambian al año | Años en que pasa alguno | Semillas en que pasa alguno |
|---|---|---|---|
| `completo` | 0 de 95395 (0,000 %) | 0 de 96 | 0 de 8 |
| `completo`, entera | 0 de 182806 (0,000 %) | 0 de 184 | 0 de 8 |
| `comun` | 0 de 76132 (0,000 %) | 0 de 77 | 0 de 8 |
| `s1.25` | 160 de 62334 (0,257 %) | 33 de 64 | 8 de 8 |
| `radio2` | 247 de 61173 (0,404 %) | 35 de 64 | 8 de 8 |
| `s2` | 0 de 63705 (0,000 %) | 0 de 64 | 0 de 8 |
| `desde-uno` | 0 de 63294 (0,000 %) | 0 de 64 | 0 de 8 |
| `desde-uno`, entera | 665 de 118979 (0,559 %) | 2 de 120 | 2 de 8 |
| `comida-x1.5` | 0 de 66216 (0,000 %) | 0 de 48 | 0 de 8 |
| `comida-x2` | 0 de 82357 (0,000 %) | 0 de 48 | 0 de 8 |

## La vuelta, cuarto de año a cuarto de año

| Serie | Ramas | Parte antes | Parte al enrarecerlo | Un cuarto de año después | Dos años después | Un cuarto de año después, en cada rama | Recuperación media de los grupos de cada mundo, en vez de la del que menos |
|---|---|---|---|---|---|---|---|
| `completo` | 24 | 0,333 | 0,083 | 0,335 | 0,332 | 0,321 a 0,350 | 1,00 [0,99; 1,01], 8 semillas |
| `comun` | 12 | 0,417 | 0,104 | 0,103 | 0,098 | 0,010 a 0,180 | 0,02 [−0,08; 0,12], 5 semillas |
| `completo-2` | 24 | 0,333 | 0,083 | 0,333 | 0,333 | 0,317 a 0,350 | 1,00 [0,99; 1,01], 8 semillas |
| `comun-2` | 23 | 0,348 | 0,087 | 0,073 | 0,063 | 0,006 a 0,177 | −0,08 [−0,20; 0,04], 8 semillas |
| `s1.25` | 24 | 0,333 | 0,083 | 0,333 | 0,331 | 0,316 a 0,363 | 0,99 [0,99; 1,00], 8 semillas |
| `s1.2` | 18 | 0,389 | 0,097 | 0,376 | 0,388 | 0,284 a 0,666 | 0,99 [0,97; 1,01], 7 semillas |
| `radio2` | 24 | 0,333 | 0,083 | 0,330 | 0,334 | 0,307 a 0,345 | 1,00 [0,99; 1,01], 8 semillas |
| `desde-uno` | 24 | 0,333 | 0,083 | 0,333 | 0,333 | 0,315 a 0,347 | 1,00 [1,00; 1,01], 8 semillas |
| `sin-agotar` | 8 | 0,500 | 0,125 | 0,153 | 0,173 | 0,019 a 0,268 | 0,11 [−0,30; 0,52], 4 semillas |
| `comida-x1.5` | 24 | 0,333 | 0,083 | 0,332 | 0,332 | 0,320 a 0,341 | 1,00 [0,99; 1,01], 8 semillas |
| `comida-x2` | 24 | 0,333 | 0,083 | 0,334 | 0,333 | 0,324 a 0,343 | 1,00 [1,00; 1,01], 8 semillas |
| `radio1-s2.25` | 10 | 0,500 | 0,125 | 0,351 | 0,442 | 0,089 a 0,548 | 0,83 [0,65; 1,02], 5 semillas |
| `s2` | 24 | 0,333 | 0,083 | 0,335 | 0,333 | 0,327 a 0,347 | 1,00 [1,00; 1,00], 8 semillas |

## Diez años sin mutación, desde el final de `completo`

Grupos en cada semilla: 3 3 3 3 3 3 3 3. Parte de cada grupo: 0,32 a 0,35.

## De qué comen los grupos de `completo` al acabar

Calculada con el reparto medio de cada grupo y las existencias medias: parte de la comida que sale del recurso principal, en los 24 grupos: 0,966 a 0,977.
