# Experimento 5, tanda 1: análisis

Generado por `analisis/analiza.mjs --tanda 1` a partir de `resultados/tanda-1/`. 6 semillas, 40 años, 8 disposiciones más el control.
Diferencias: disposición menos control, con la misma semilla y medidas con las mismas regiones. «Signos»: semillas en que la diferencia es positiva y negativa. «¿Efecto?»: sí, si las seis van en el mismo sentido (prueba de los signos, p = 0,03).

## Extinciones

Ninguna: en las 54 simulaciones la población llega viva al año 40.

## Valores medios (media de las seis semillas)

| Tablero | Organismos (últimos 10 años) | Estrategias en el tablero | Estrategias por región | Separación de los testigos, año 1 | Año 40 | Depredación por organismo y año |
|---|---:|---:|---:|---:|---:|---:|
| Sin barreras, regiones de 32 | 8192 | 4,73 | 4,63 | 0,2 | 0,16 | 0,921 |
| Regiones de 32, hueco 4 % | 7827 | 4,74 | 4,60 | 0,33 | 0,25 | 0,665 |
| Regiones de 32, hueco 8 % | 7842 | 4,75 | 4,62 | 0,35 | 0,29 | 0,697 |
| Regiones de 32, hueco 16 % | 7873 | 4,78 | 4,66 | 0,27 | 0,23 | 0,849 |
| Sin barreras, regiones de 16 | 8192 | 4,73 | 4,37 | 0,31 | 0,25 | 0,921 |
| Regiones de 16, hueco 4 % | 7355 | 4,75 | 4,22 | 0,62 | 0,49 | 0,329 |
| Regiones de 16, hueco 8 % | 7390 | 4,71 | 4,17 | 0,51 | 0,42 | 0,424 |
| Regiones de 16, hueco 16 % | 7460 | 4,75 | 4,29 | 0,45 | 0,38 | 0,526 |
| Sin barreras, regiones de 8 | 8192 | 4,73 | 3,70 | 0,45 | 0,37 | 0,921 |
| Regiones de 8, hueco 8 % | 6529 | 5,03 | 3,30 | 0,76 | 0,67 | 0,228 |
| Regiones de 8, hueco 16 % | 6673 | 4,85 | 3,32 | 0,65 | 0,6 | 0,236 |

En el control, las estrategias en el tablero cambian un poco con el lado porque no cuentan los organismos que están en sitio de pared.

## Pregunta 1: estabilidad

### Estrategias en el tablero, media de los últimos 10 años (medida principal)

| Disposición | s1 | s2 | s3 | s4 | s5 | s6 | Media ± IC 95 % | Signos | ¿Efecto? |
|---|---:|---:|---:|---:|---:|---:|---:|:---:|:---:|
| Regiones de 8, hueco 8 % | +0,2 | +0,26 | +0,38 | +0,3 | +0,33 | +0,33 | +0,3 ± 0,065 | 6+ 0− | **sí** |
| Regiones de 8, hueco 16 % | −0,11 | +0,077 | +0,19 | +0,26 | +0,14 | +0,13 | +0,12 ± 0,13 | 5+ 1− | no |
| Regiones de 16, hueco 4 % | −0,073 | +0,017 | +0,056 | +0,062 | −0,046 | +0,12 | +0,023 ± 0,076 | 4+ 2− | no |
| Regiones de 16, hueco 8 % | −0,053 | −0,24 | +0,095 | −0,035 | −0,059 | +0,17 | −0,021 ± 0,15 | 2+ 4− | no |
| Regiones de 16, hueco 16 % | −0,093 | −0,18 | +0,23 | −0,026 | +0,083 | +0,11 | +0,02 ± 0,16 | 3+ 3− | no |
| Regiones de 32, hueco 4 % | −0,13 | +0,05 | −0,021 | +0,0074 | −0,03 | +0,14 | +0,0029 ± 0,095 | 3+ 3− | no |
| Regiones de 32, hueco 8 % | −0,18 | −0,069 | +0,17 | +0,024 | −0,12 | +0,26 | +0,014 ± 0,18 | 3+ 3− | no |
| Regiones de 32, hueco 16 % | −0,069 | −0,0017 | +0,18 | +0,089 | +0,054 | +0,049 | +0,05 ± 0,087 | 4+ 2− | no |

### Estrategias por región, media de los últimos 10 años

| Disposición | s1 | s2 | s3 | s4 | s5 | s6 | Media ± IC 95 % | Signos | ¿Efecto? |
|---|---:|---:|---:|---:|---:|---:|---:|:---:|:---:|
| Regiones de 8, hueco 8 % | −0,45 | −0,42 | −0,47 | −0,34 | −0,38 | −0,34 | −0,4 ± 0,06 | 0+ 6− | **sí** |
| Regiones de 8, hueco 16 % | −0,37 | −0,46 | −0,35 | −0,33 | −0,4 | −0,35 | −0,38 ± 0,049 | 0+ 6− | **sí** |
| Regiones de 16, hueco 4 % | −0,18 | −0,29 | −0,12 | −0,13 | −0,19 | +0,011 | −0,15 ± 0,1 | 1+ 5− | no |
| Regiones de 16, hueco 8 % | −0,21 | −0,44 | −0,032 | −0,21 | −0,27 | −0,042 | −0,2 ± 0,16 | 0+ 6− | **sí** |
| Regiones de 16, hueco 16 % | −0,17 | −0,32 | +0,087 | −0,094 | +0,033 | −0,043 | −0,085 ± 0,15 | 2+ 4− | no |
| Regiones de 32, hueco 4 % | −0,16 | −0,0049 | −0,12 | +0,014 | −0,02 | +0,073 | −0,035 ± 0,09 | 2+ 4− | no |
| Regiones de 32, hueco 8 % | −0,14 | −0,14 | +0,15 | −0,013 | −0,11 | +0,2 | −0,0078 ± 0,16 | 2+ 4− | no |
| Regiones de 32, hueco 16 % | −0,043 | −0,081 | +0,13 | +0,064 | +0,059 | +0,037 | +0,027 ± 0,08 | 4+ 2− | no |

### Cuántas veces más estrategias hay en el tablero que en una región, últimos 10 años (exploratorio)

| Disposición | s1 | s2 | s3 | s4 | s5 | s6 | Media ± IC 95 % | Signos | ¿Efecto? |
|---|---:|---:|---:|---:|---:|---:|---:|:---:|:---:|
| Regiones de 8, hueco 8 % | +0,24 | +0,24 | +0,31 | +0,22 | +0,25 | +0,23 | +0,25 ± 0,034 | 6+ 0− | **sí** |
| Regiones de 8, hueco 16 % | +0,11 | +0,2 | +0,2 | +0,2 | +0,2 | +0,17 | +0,18 ± 0,038 | 6+ 0− | **sí** |
| Regiones de 16, hueco 4 % | +0,028 | +0,08 | +0,044 | +0,046 | +0,039 | +0,025 | +0,044 ± 0,021 | 6+ 0− | **sí** |
| Regiones de 16, hueco 8 % | +0,04 | +0,059 | +0,03 | +0,047 | +0,057 | +0,05 | +0,047 ± 0,011 | 6+ 0− | **sí** |
| Regiones de 16, hueco 16 % | +0,022 | +0,039 | +0,032 | +0,018 | +0,011 | +0,036 | +0,026 ± 0,012 | 6+ 0− | **sí** |
| Regiones de 32, hueco 4 % | +0,0063 | +0,012 | +0,023 | −0,0014 | −0,002 | +0,014 | +0,0086 ± 0,01 | 4+ 2− | no |
| Regiones de 32, hueco 8 % | −0,0066 | +0,015 | +0,0033 | +0,008 | −0,0014 | +0,01 | +0,0048 ± 0,0084 | 4+ 2− | no |
| Regiones de 32, hueco 16 % | −0,0051 | +0,017 | +0,011 | +0,005 | −0,0015 | +0,0024 | +0,0048 ± 0,0086 | 4+ 2− | no |

### Estrategias en el tablero, por tramos de años (exploratorio; media de las seis semillas)

| Tablero | 0-1 | 1-5 | 5-10 | 10-20 | 20-30 | 30-40 |
|---|---:|---:|---:|---:|---:|---:|
| Sin barreras | 5,22 | 4,69 | 4,58 | 4,65 | 4,72 | 4,73 |
| Regiones de 8, hueco 8 % | 6,06 | 5,62 | 5,31 | 5,17 | 5,08 | 5,03 |
| Regiones de 8, hueco 16 % | 5,96 | 5,33 | 5,07 | 4,94 | 4,87 | 4,85 |
| Regiones de 16, hueco 4 % | 5,75 | 4,98 | 4,86 | 4,76 | 4,75 | 4,75 |
| Regiones de 16, hueco 8 % | 5,73 | 4,90 | 4,75 | 4,73 | 4,74 | 4,71 |
| Regiones de 16, hueco 16 % | 5,77 | 4,95 | 4,83 | 4,77 | 4,76 | 4,75 |
| Regiones de 32, hueco 4 % | 5,32 | 4,72 | 4,59 | 4,65 | 4,76 | 4,74 |
| Regiones de 32, hueco 8 % | 5,23 | 4,55 | 4,54 | 4,61 | 4,73 | 4,75 |
| Regiones de 32, hueco 16 % | 5,24 | 4,73 | 4,69 | 4,73 | 4,79 | 4,78 |

### Año en que cada tipo baja del 0,1 % y no vuelve a superarlo

Media de las seis semillas; «—» si no baja en ninguna. Entre paréntesis, en cuántas no baja. Diferencias: en cuántas semillas baja más tarde (+) o antes (−) que en el control; no bajar cuenta como más tarde que cualquier año.

| Tablero | planta | cazador | acorazado | mixto |
|---|---:|---:|---:|---:|
| Sin barreras | — | 2,09 | 2,43 | — |
| Regiones de 8, hueco 8 % | — · 0+ 0− | 3,69 · 1+ 5− | 7,21 · 1+ 5− | — · 0+ 0− |
| Regiones de 8, hueco 16 % | — · 0+ 0− | 1,71 · 1+ 5− | 0,94 · 1+ 5− | — · 0+ 0− |
| Regiones de 16, hueco 4 % | — · 0+ 0− | 4,80 · 3+ 3− | 6,68 · 2+ 4− | — · 0+ 0− |
| Regiones de 16, hueco 8 % | — · 0+ 0− | 1,31 · 1+ 4− | 7,32 · 4+ 2− | — · 0+ 0− |
| Regiones de 16, hueco 16 % | — · 0+ 0− | 8,54 · 3+ 3− | 3,99 · 3+ 3− | — · 0+ 0− |
| Regiones de 32, hueco 4 % | — · 0+ 0− | 10,27 · 4+ 2− | 10,34 · 4+ 2− | — · 0+ 0− |
| Regiones de 32, hueco 8 % | — · 0+ 0− | 5,55 · 3+ 3− | 2,10 · 3+ 3− | — · 0+ 0− |
| Regiones de 32, hueco 16 % | — · 0+ 0− | 2,44 · 4+ 2− | 2,26 · 4+ 2− | — · 0+ 0− |

### Muertes por depredación por organismo y año, años 0-40

| Disposición | s1 | s2 | s3 | s4 | s5 | s6 | Media ± IC 95 % | Signos | ¿Efecto? |
|---|---:|---:|---:|---:|---:|---:|---:|:---:|:---:|
| Regiones de 8, hueco 8 % | −0,826 | −0,732 | −1,044 | −0,693 | −0,604 | −0,26 | −0,693 ± 0,273 | 0+ 6− | **sí** |
| Regiones de 8, hueco 16 % | −0,859 | −0,653 | −1,062 | −0,694 | −0,531 | −0,31 | −0,685 ± 0,273 | 0+ 6− | **sí** |
| Regiones de 16, hueco 4 % | −0,753 | −0,551 | −0,974 | −0,512 | −0,529 | −0,231 | −0,592 ± 0,263 | 0+ 6− | **sí** |
| Regiones de 16, hueco 8 % | −0,388 | −0,562 | −0,979 | −0,386 | −0,564 | −0,105 | −0,497 ± 0,303 | 0+ 6− | **sí** |
| Regiones de 16, hueco 16 % | −0,711 | −0,249 | −0,636 | −0,56 | −0,307 | +0,0925 | −0,395 ± 0,315 | 1+ 5− | no |
| Regiones de 32, hueco 4 % | −0,501 | +0,0436 | −0,813 | −0,384 | −0,158 | +0,276 | −0,256 ± 0,412 | 2+ 4− | no |
| Regiones de 32, hueco 8 % | −0,466 | −0,286 | −0,498 | −0,232 | −0,159 | +0,299 | −0,223 ± 0,302 | 1+ 5− | no |
| Regiones de 32, hueco 16 % | −0,596 | +0,547 | −0,751 | +0,476 | −0,343 | +0,238 | −0,0714 ± 0,592 | 3+ 3− | no |

### Muertes por depredación por organismo y año, por tramos (exploratorio)

| Tablero | 0-5 | 5-10 | 10-20 | 20-40 |
|---|---:|---:|---:|---:|
| Sin barreras | 7,235 | 0,0203 | 0,0186 | 0,0234 |
| Regiones de 8, hueco 8 % | 1,383 | 0,131 | 0,0766 | 0,0418 |
| Regiones de 8, hueco 16 % | 1,564 | 0,0736 | 0,0581 | 0,0355 |
| Regiones de 16, hueco 4 % | 2,338 | 0,0484 | 0,0463 | 0,0417 |
| Regiones de 16, hueco 8 % | 3,162 | 0,0364 | 0,0421 | 0,0305 |
| Regiones de 16, hueco 16 % | 3,853 | 0,0405 | 0,103 | 0,0298 |
| Regiones de 32, hueco 4 % | 5,097 | 0,0741 | 0,0224 | 0,0317 |
| Regiones de 32, hueco 8 % | 5,431 | 0,0168 | 0,018 | 0,0282 |
| Regiones de 32, hueco 16 % | 6,610 | 0,0277 | 0,0261 | 0,033 |

### Muertes por depredación por organismo y año, años 0-5 (exploratorio)

| Disposición | s1 | s2 | s3 | s4 | s5 | s6 | Media ± IC 95 % | Signos | ¿Efecto? |
|---|---:|---:|---:|---:|---:|---:|---:|:---:|:---:|
| Regiones de 8, hueco 8 % | −6,972 | −6,064 | −8,598 | −5,916 | −5,078 | −2,485 | −5,852 ± 2,140 | 0+ 6− | **sí** |
| Regiones de 8, hueco 16 % | −7,030 | −5,258 | −8,809 | −5,693 | −4,564 | −2,674 | −5,671 ± 2,205 | 0+ 6− | **sí** |
| Regiones de 16, hueco 4 % | −6,133 | −4,479 | −7,927 | −4,197 | −4,514 | −2,132 | −4,897 ± 2,055 | 0+ 6− | **sí** |
| Regiones de 16, hueco 8 % | −3,074 | −4,553 | −8,237 | −3,132 | −4,555 | −0,888 | −4,073 ± 2,563 | 0+ 6− | **sí** |
| Regiones de 16, hueco 16 % | −5,993 | −2,105 | −5,797 | −4,654 | −2,469 | +0,729 | −3,382 ± 2,722 | 1+ 5− | no |
| Regiones de 32, hueco 4 % | −4,152 | +0,311 | −6,553 | −3,326 | −1,287 | +2,180 | −2,138 ± 3,330 | 2+ 4− | no |
| Regiones de 32, hueco 8 % | −3,690 | −2,230 | −4,093 | −1,847 | −1,261 | +2,296 | −1,804 ± 2,397 | 1+ 5− | no |
| Regiones de 32, hueco 16 % | −4,834 | +4,452 | −6,124 | +3,719 | −2,863 | +1,902 | −0,625 ± 4,786 | 3+ 3− | no |

### Muertes por depredación por organismo y año, años 20-40 (exploratorio)

| Disposición | s1 | s2 | s3 | s4 | s5 | s6 | Media ± IC 95 % | Signos | ¿Efecto? |
|---|---:|---:|---:|---:|---:|---:|---:|:---:|:---:|
| Regiones de 8, hueco 8 % | +0,024 | +0,0179 | +0,0158 | +0,0288 | +0,011 | +0,0129 | +0,0184 ± 0,00714 | 6+ 0− | **sí** |
| Regiones de 8, hueco 16 % | +0,0159 | −0,00563 | +0,0153 | +0,0133 | +0,0244 | +0,00933 | +0,0121 ± 0,0105 | 5+ 1− | no |
| Regiones de 16, hueco 4 % | +0,0108 | +0,0181 | +0,0132 | +0,00219 | +0,0228 | +0,0427 | +0,0183 ± 0,0145 | 6+ 0− | **sí** |
| Regiones de 16, hueco 8 % | −0,0047 | −0,00791 | +0,0364 | +0,00972 | +0,00274 | +0,00641 | +0,0071 ± 0,0166 | 4+ 2− | no |
| Regiones de 16, hueco 16 % | −0,00528 | +0,0314 | +0,00904 | +0,00633 | −0,00286 | −0,00028 | +0,00639 ± 0,0141 | 3+ 3− | no |
| Regiones de 32, hueco 4 % | +0,0335 | +0,00253 | +0,00767 | +0,00434 | −0,00297 | +0,00487 | +0,00832 ± 0,0135 | 5+ 1− | no |
| Regiones de 32, hueco 8 % | −0,00586 | −0,0106 | +0,022 | +0,00513 | −0,00623 | +0,0242 | +0,00478 ± 0,0159 | 3+ 3− | no |
| Regiones de 32, hueco 16 % | +0,00574 | −0,00889 | +0,0202 | +0,0162 | +0,0249 | −0,000629 | +0,00958 ± 0,0137 | 4+ 2− | no |

### Año de la paz armada: desde él, todos los años con menos de 0,1 muertes por depredación por organismo (exploratorio)

| Disposición | s1 | s2 | s3 | s4 | s5 | s6 | Media ± IC 95 % | Signos | ¿Efecto? |
|---|---:|---:|---:|---:|---:|---:|---:|:---:|:---:|
| Regiones de 8, hueco 8 % | +33 | +30 | +7 | +36 | +26 | +17 | +25 ± 11 | 6+ 0− | **sí** |
| Regiones de 8, hueco 16 % | +33 | −1 | +14 | +20 | +30 | +13 | +18 ± 13 | 5+ 1− | no |
| Regiones de 16, hueco 4 % | +17 | +28 | +16 | +3 | +32 | +32 | +21 ± 12 | 6+ 0− | **sí** |
| Regiones de 16, hueco 8 % | −1 | +11 | +27 | +28 | +30 | 0 | +16 ± 15 | 4+ 1− | no |
| Regiones de 16, hueco 16 % | +11 | +29 | +13 | +14 | −2 | +2 | +11 ± 11 | 5+ 1− | no |
| Regiones de 32, hueco 4 % | +34 | +25 | +1 | +11 | +2 | +26 | +17 ± 14 | 6+ 0− | **sí** |
| Regiones de 32, hueco 8 % | −1 | −3 | +32 | 0 | +1 | +22 | +9 ± 15 | 3+ 2− | no |
| Regiones de 32, hueco 16 % | +29 | 0 | +31 | +33 | +29 | +1 | +21 ± 16 | 5+ 0− | no |

### Reparto medio A / F / D, últimos 10 años (exploratorio)

| Tablero | A | F | D |
|---|---:|---:|---:|
| Sin barreras | 6,36 | 63,57 | 30,07 |
| Regiones de 8, hueco 8 % | 6,94 | 65,17 | 27,89 |
| Regiones de 8, hueco 16 % | 6,91 | 64,81 | 28,28 |
| Regiones de 16, hueco 4 % | 6,56 | 64,53 | 28,91 |
| Regiones de 16, hueco 8 % | 6,41 | 64,48 | 29,12 |
| Regiones de 16, hueco 16 % | 6,39 | 64,23 | 29,38 |
| Regiones de 32, hueco 4 % | 6,50 | 63,83 | 29,67 |
| Regiones de 32, hueco 8 % | 6,33 | 64,01 | 29,66 |
| Regiones de 32, hueco 16 % | 6,39 | 63,95 | 29,66 |

### Organismos, media de los últimos 10 años (exploratorio: cuánto sitio quitan las paredes)

| Disposición | s1 | s2 | s3 | s4 | s5 | s6 | Media ± IC 95 % | Signos | ¿Efecto? |
|---|---:|---:|---:|---:|---:|---:|---:|:---:|:---:|
| Regiones de 8, hueco 8 % | −1663 | −1663 | −1663 | −1663 | −1663 | −1663 | −1663 ± 0,1 | 0+ 6− | **sí** |
| Regiones de 8, hueco 16 % | −1519 | −1519 | −1519 | −1519 | −1519 | −1519 | −1519 ± 0,1 | 0+ 6− | **sí** |
| Regiones de 16, hueco 4 % | −837 | −837 | −837 | −837 | −837 | −837 | −837 ± 0,1 | 0+ 6− | **sí** |
| Regiones de 16, hueco 8 % | −802 | −802 | −802 | −802 | −802 | −802 | −802 ± 0,04 | 0+ 6− | **sí** |
| Regiones de 16, hueco 16 % | −732 | −732 | −732 | −732 | −732 | −732 | −732 ± 0,2 | 0+ 6− | **sí** |
| Regiones de 32, hueco 4 % | −365 | −365 | −365 | −365 | −365 | −365 | −365 ± 0,1 | 0+ 6− | **sí** |
| Regiones de 32, hueco 8 % | −350 | −350 | −350 | −350 | −350 | −350 | −350 ± 0,04 | 0+ 6− | **sí** |
| Regiones de 32, hueco 16 % | −319 | −319 | −319 | −319 | −319 | −319 | −319 ± 0,09 | 0+ 6− | **sí** |

## Pregunta 4: deriva

### Separación de los testigos (media de los cuatro) en el año 40 (medida principal)

| Disposición | s1 | s2 | s3 | s4 | s5 | s6 | Media ± IC 95 % | Signos | ¿Efecto? |
|---|---:|---:|---:|---:|---:|---:|---:|:---:|:---:|
| Regiones de 8, hueco 8 % | +0,33 | +0,28 | +0,3 | +0,36 | +0,29 | +0,24 | +0,3 ± 0,045 | 6+ 0− | **sí** |
| Regiones de 8, hueco 16 % | +0,27 | +0,18 | +0,22 | +0,25 | +0,26 | +0,2 | +0,23 ± 0,037 | 6+ 0− | **sí** |
| Regiones de 16, hueco 4 % | +0,31 | +0,21 | +0,19 | +0,26 | +0,27 | +0,14 | +0,23 ± 0,066 | 6+ 0− | **sí** |
| Regiones de 16, hueco 8 % | +0,29 | +0,1 | +0,099 | +0,18 | +0,2 | +0,12 | +0,16 ± 0,076 | 6+ 0− | **sí** |
| Regiones de 16, hueco 16 % | +0,15 | +0,14 | +0,11 | +0,12 | +0,095 | +0,14 | +0,12 ± 0,022 | 6+ 0− | **sí** |
| Regiones de 32, hueco 4 % | +0,086 | +0,031 | +0,068 | +0,15 | +0,14 | +0,022 | +0,082 ± 0,055 | 6+ 0− | **sí** |
| Regiones de 32, hueco 8 % | +0,14 | +0,21 | +0,12 | +0,13 | +0,029 | +0,12 | +0,12 ± 0,061 | 6+ 0− | **sí** |
| Regiones de 32, hueco 16 % | +0,076 | +0,034 | +0,018 | +0,1 | +0,048 | +0,096 | +0,062 ± 0,035 | 6+ 0− | **sí** |

### Separación de los testigos por año (media de las seis semillas)

| Tablero | Año 1 | Año 10 | Año 20 | Año 30 | Año 40 |
|---|---:|---:|---:|---:|---:|
| Sin barreras, regiones de 32 | 0,2 | 0,2 | 0,18 | 0,17 | 0,16 |
| Regiones de 32, hueco 4 % | 0,33 | 0,33 | 0,3 | 0,26 | 0,25 |
| Regiones de 32, hueco 8 % | 0,35 | 0,37 | 0,34 | 0,3 | 0,29 |
| Regiones de 32, hueco 16 % | 0,27 | 0,26 | 0,24 | 0,23 | 0,23 |
| Sin barreras, regiones de 16 | 0,31 | 0,3 | 0,28 | 0,26 | 0,25 |
| Regiones de 16, hueco 4 % | 0,62 | 0,58 | 0,53 | 0,5 | 0,49 |
| Regiones de 16, hueco 8 % | 0,51 | 0,49 | 0,45 | 0,44 | 0,42 |
| Regiones de 16, hueco 16 % | 0,45 | 0,44 | 0,41 | 0,39 | 0,38 |
| Sin barreras, regiones de 8 | 0,45 | 0,42 | 0,39 | 0,38 | 0,37 |
| Regiones de 8, hueco 8 % | 0,76 | 0,72 | 0,69 | 0,67 | 0,67 |
| Regiones de 8, hueco 16 % | 0,65 | 0,64 | 0,61 | 0,61 | 0,6 |

### Fundadores: separación de los testigos en el año 1

| Disposición | s1 | s2 | s3 | s4 | s5 | s6 | Media ± IC 95 % | Signos | ¿Efecto? |
|---|---:|---:|---:|---:|---:|---:|---:|:---:|:---:|
| Regiones de 8, hueco 8 % | +0,37 | +0,32 | +0,32 | +0,34 | +0,29 | +0,23 | +0,31 ± 0,05 | 6+ 0− | **sí** |
| Regiones de 8, hueco 16 % | +0,26 | +0,17 | +0,22 | +0,27 | +0,17 | +0,16 | +0,21 ± 0,05 | 6+ 0− | **sí** |
| Regiones de 16, hueco 4 % | +0,37 | +0,33 | +0,27 | +0,34 | +0,33 | +0,18 | +0,31 ± 0,071 | 6+ 0− | **sí** |
| Regiones de 16, hueco 8 % | +0,26 | +0,21 | +0,16 | +0,19 | +0,17 | +0,17 | +0,19 ± 0,039 | 6+ 0− | **sí** |
| Regiones de 16, hueco 16 % | +0,13 | +0,13 | +0,13 | +0,14 | +0,17 | +0,13 | +0,14 ± 0,02 | 6+ 0− | **sí** |
| Regiones de 32, hueco 4 % | +0,17 | −0,023 | +0,13 | +0,21 | +0,21 | +0,097 | +0,13 ± 0,093 | 5+ 1− | no |
| Regiones de 32, hueco 8 % | +0,21 | +0,22 | +0,15 | +0,19 | −0,000058 | +0,16 | +0,15 ± 0,084 | 5+ 1− | no |
| Regiones de 32, hueco 16 % | +0,13 | +0,03 | −0,011 | +0,1 | +0,062 | +0,12 | +0,072 ± 0,057 | 5+ 1− | no |

### Deriva: lo que crece la separación de los testigos del año 1 al 40

| Disposición | s1 | s2 | s3 | s4 | s5 | s6 | Media ± IC 95 % | Signos | ¿Efecto? |
|---|---:|---:|---:|---:|---:|---:|---:|:---:|:---:|
| Regiones de 8, hueco 8 % | −0,039 | −0,043 | −0,017 | +0,017 | −0,00073 | +0,0039 | −0,013 ± 0,025 | 2+ 4− | no |
| Regiones de 8, hueco 16 % | +0,0082 | +0,01 | −0,002 | −0,012 | +0,088 | +0,046 | +0,023 ± 0,039 | 4+ 2− | no |
| Regiones de 16, hueco 4 % | −0,058 | −0,12 | −0,083 | −0,077 | −0,059 | −0,041 | −0,073 ± 0,03 | 0+ 6− | **sí** |
| Regiones de 16, hueco 8 % | +0,028 | −0,11 | −0,06 | −0,014 | +0,026 | −0,047 | −0,029 ± 0,055 | 2+ 4− | no |
| Regiones de 16, hueco 16 % | +0,024 | +0,015 | −0,026 | −0,023 | −0,079 | +0,012 | −0,013 ± 0,04 | 3+ 3− | no |
| Regiones de 32, hueco 4 % | −0,081 | +0,053 | −0,062 | −0,068 | −0,073 | −0,075 | −0,051 ± 0,054 | 1+ 5− | no |
| Regiones de 32, hueco 8 % | −0,07 | −0,0097 | −0,027 | −0,054 | +0,029 | −0,041 | −0,029 ± 0,037 | 1+ 5− | no |
| Regiones de 32, hueco 16 % | −0,053 | +0,0038 | +0,029 | −0,00017 | −0,014 | −0,024 | −0,0097 ± 0,029 | 2+ 4− | no |

### Crecimiento del año 1 al 40, sin restar el control (media ± IC 95 %, signos)

| Tablero | Crecimiento | Signos |
|---|---:|:---:|
| Sin barreras, regiones de 32 | −0,036 ± 0,031 | 0+ 6− |
| Regiones de 32, hueco 4 % | −0,087 ± 0,029 | 0+ 6− |
| Regiones de 32, hueco 8 % | −0,065 ± 0,034 | 0+ 6− |
| Regiones de 32, hueco 16 % | −0,046 ± 0,026 | 0+ 6− |
| Sin barreras, regiones de 16 | −0,062 ± 0,02 | 0+ 6− |
| Regiones de 16, hueco 4 % | −0,14 ± 0,033 | 0+ 6− |
| Regiones de 16, hueco 8 % | −0,091 ± 0,05 | 0+ 6− |
| Regiones de 16, hueco 16 % | −0,075 ± 0,053 | 0+ 6− |
| Sin barreras, regiones de 8 | −0,078 ± 0,03 | 0+ 6− |
| Regiones de 8, hueco 8 % | −0,091 ± 0,027 | 0+ 6− |
| Regiones de 8, hueco 16 % | −0,055 ± 0,034 | 0+ 6− |

### Genes de verdad frente a su testigo, año 40

Separación del gen menos la de su testigo, en el mismo tablero (media ± IC 95 %, signos). Negativo: el gen se separa menos que su testigo, la selección lo sujeta.

| Tablero | vel | cap | umbral | reserva |
|---|---:|---:|---:|---:|
| Sin barreras, regiones de 32 | −0,092 ± 0,07 (1+ 5−) | −0,22 ± 0,16 (0+ 6−) | −0,0037 ± 0,082 (4+ 2−) | +0,014 ± 0,13 (3+ 3−) |
| Regiones de 32, hueco 4 % | −0,064 ± 0,052 (1+ 5−) | −0,2 ± 0,13 (1+ 5−) | −0,018 ± 0,12 (3+ 3−) | −0,0078 ± 0,13 (3+ 3−) |
| Regiones de 32, hueco 8 % | −0,15 ± 0,16 (0+ 6−) | −0,28 ± 0,14 (0+ 6−) | −0,15 ± 0,073 (0+ 6−) | −0,13 ± 0,088 (0+ 6−) |
| Regiones de 32, hueco 16 % | −0,16 ± 0,09 (0+ 6−) | −0,07 ± 0,093 (0+ 6−) | −0,16 ± 0,098 (0+ 6−) | −0,1 ± 0,097 (0+ 6−) |
| Sin barreras, regiones de 16 | −0,14 ± 0,1 (0+ 6−) | −0,2 ± 0,12 (0+ 6−) | −0,0023 ± 0,086 (3+ 3−) | +0,0049 ± 0,14 (2+ 4−) |
| Regiones de 16, hueco 4 % | −0,31 ± 0,088 (0+ 6−) | −0,18 ± 0,11 (0+ 6−) | −0,16 ± 0,12 (1+ 5−) | −0,08 ± 0,13 (1+ 5−) |
| Regiones de 16, hueco 8 % | −0,2 ± 0,065 (0+ 6−) | −0,18 ± 0,11 (0+ 6−) | −0,087 ± 0,12 (2+ 4−) | −0,031 ± 0,11 (2+ 4−) |
| Regiones de 16, hueco 16 % | −0,21 ± 0,088 (0+ 6−) | −0,22 ± 0,13 (0+ 6−) | −0,08 ± 0,062 (0+ 6−) | +0,037 ± 0,12 (3+ 3−) |
| Sin barreras, regiones de 8 | −0,17 ± 0,082 (0+ 6−) | −0,19 ± 0,088 (0+ 6−) | −0,03 ± 0,084 (3+ 3−) | +0,0092 ± 0,12 (3+ 3−) |
| Regiones de 8, hueco 8 % | −0,27 ± 0,035 (0+ 6−) | −0,081 ± 0,093 (1+ 5−) | −0,082 ± 0,046 (0+ 6−) | −0,043 ± 0,051 (1+ 5−) |
| Regiones de 8, hueco 16 % | −0,23 ± 0,081 (0+ 6−) | −0,093 ± 0,051 (0+ 6−) | −0,069 ± 0,064 (1+ 5−) | −0,011 ± 0,056 (3+ 3−) |

### Genes del reparto frente a la media de los testigos, año 40 (exploratorio)

El ataque y la defensa no tienen testigo propio: se restan de la media de los cuatro que hay. Positivo: las regiones se diferencian más en ese gen que en los que no hacen nada (media ± IC 95 %, signos).

| Tablero | ataque | defensa |
|---|---:|---:|
| Sin barreras, regiones de 32 | −0,15 ± 0,043 (0+ 6−) | −0,15 ± 0,038 (0+ 6−) |
| Regiones de 32, hueco 4 % | −0,23 ± 0,069 (0+ 6−) | −0,23 ± 0,064 (0+ 6−) |
| Regiones de 32, hueco 8 % | −0,28 ± 0,054 (0+ 6−) | −0,26 ± 0,058 (0+ 6−) |
| Regiones de 32, hueco 16 % | −0,21 ± 0,04 (0+ 6−) | −0,21 ± 0,035 (0+ 6−) |
| Sin barreras, regiones de 16 | −0,22 ± 0,045 (0+ 6−) | −0,2 ± 0,039 (0+ 6−) |
| Regiones de 16, hueco 4 % | −0,43 ± 0,038 (0+ 6−) | −0,4 ± 0,05 (0+ 6−) |
| Regiones de 16, hueco 8 % | −0,36 ± 0,05 (0+ 6−) | −0,32 ± 0,061 (0+ 6−) |
| Regiones de 16, hueco 16 % | −0,34 ± 0,027 (0+ 6−) | −0,31 ± 0,026 (0+ 6−) |
| Sin barreras, regiones de 8 | −0,26 ± 0,026 (0+ 6−) | −0,23 ± 0,03 (0+ 6−) |
| Regiones de 8, hueco 8 % | −0,44 ± 0,024 (0+ 6−) | −0,33 ± 0,024 (0+ 6−) |
| Regiones de 8, hueco 16 % | −0,4 ± 0,042 (0+ 6−) | −0,32 ± 0,053 (0+ 6−) |

### Separación de los genes de verdad en el año 40, menos el control (media ± IC 95 %, signos)

| Disposición | vel | cap | umbral | reserva | ataque | defensa |
|---|---:|---:|---:|---:|---:|---:|
| Regiones de 8, hueco 8 % | +0,15 ± 0,073 (6+ 0−) | +0,38 ± 0,12 (6+ 0−) | +0,31 ± 0,051 (6+ 0−) | +0,26 ± 0,068 (6+ 0−) | +0,12 ± 0,02 (6+ 0−) | +0,2 ± 0,028 (6+ 0−) |
| Regiones de 8, hueco 16 % | +0,12 ± 0,052 (6+ 0−) | +0,32 ± 0,13 (6+ 0−) | +0,25 ± 0,066 (6+ 0−) | +0,21 ± 0,083 (6+ 0−) | +0,09 ± 0,032 (6+ 0−) | +0,14 ± 0,029 (6+ 0−) |
| Regiones de 16, hueco 4 % | +0,054 ± 0,08 (4+ 2−) | +0,26 ± 0,11 (6+ 0−) | +0,14 ± 0,056 (6+ 0−) | +0,095 ± 0,11 (5+ 1−) | +0,022 ± 0,02 (5+ 1−) | +0,042 ± 0,035 (5+ 1−) |
| Regiones de 16, hueco 8 % | +0,02 ± 0,075 (4+ 2−) | +0,18 ± 0,11 (6+ 0−) | +0,13 ± 0,12 (5+ 1−) | +0,17 ± 0,065 (6+ 0−) | +0,025 ± 0,0079 (6+ 0−) | +0,047 ± 0,012 (6+ 0−) |
| Regiones de 16, hueco 16 % | +0,033 ± 0,022 (6+ 0−) | +0,12 ± 0,11 (6+ 0−) | +0,1 ± 0,088 (5+ 1−) | +0,11 ± 0,13 (4+ 2−) | +0,007 ± 0,02 (4+ 2−) | +0,02 ± 0,011 (6+ 0−) |
| Regiones de 32, hueco 4 % | +0,024 ± 0,049 (5+ 1−) | +0,13 ± 0,15 (4+ 2−) | +0,068 ± 0,074 (5+ 1−) | +0,12 ± 0,14 (6+ 0−) | +0,0036 ± 0,0068 (3+ 3−) | +0,0069 ± 0,018 (4+ 2−) |
| Regiones de 32, hueco 8 % | +0,0026 ± 0,052 (5+ 1−) | +0,076 ± 0,16 (4+ 2−) | +0,026 ± 0,068 (4+ 2−) | −0,019 ± 0,13 (2+ 4−) | −0,0025 ± 0,015 (3+ 3−) | +0,0096 ± 0,01 (5+ 1−) |
| Regiones de 32, hueco 16 % | −0,0023 ± 0,045 (5+ 1−) | +0,076 ± 0,1 (5+ 1−) | −0,0021 ± 0,062 (3+ 3−) | −0,0065 ± 0,13 (3+ 3−) | −0,0016 ± 0,0089 (3+ 3−) | +0,0012 ± 0,0082 (2+ 4−) |

## Preguntas 2 y 3: huecos y tamaños

Diferencias entre dos disposiciones con la misma semilla (la primera menos la segunda): media ± IC 95 % y signos. Los huecos se comparan dentro de un mismo tamaño de región (limpio: la pared apenas cambia). Los tamaños, con el mismo hueco (mezcla aislar con quitar sitio).

| Comparación | Estrategias en el tablero | Estrategias por región | Testigos, año 40 | Testigos, año 1 | Crecimiento 1→40 | Depredación | Organismos |
|---|---:|---:|---:|---:|---:|---:|---:|
| r32-h04 − r32-h08 | −0,011 ± 0,13 (3+ 3−) | −0,028 ± 0,16 (3+ 3−) | −0,042 ± 0,1 (2+ 4−) | −0,02 ± 0,15 (2+ 4−) | −0,022 ± 0,056 (1+ 5−) | −0,0326 ± 0,223 (2+ 4−) | −15 ± 0,1 (0+ 6−) |
| r32-h04 − r32-h16 | −0,047 ± 0,11 (2+ 4−) | −0,063 ± 0,12 (2+ 4−) | +0,02 ± 0,059 (4+ 2−) | +0,061 ± 0,091 (4+ 2−) | −0,041 ± 0,051 (1+ 5−) | −0,185 ± 0,43 (3+ 3−) | −46 ± 0,05 (0+ 6−) |
| r32-h08 − r32-h16 | −0,036 ± 0,14 (1+ 5−) | −0,035 ± 0,12 (2+ 4−) | +0,062 ± 0,072 (5+ 1−) | +0,081 ± 0,093 (5+ 1−) | −0,019 ± 0,038 (1+ 5−) | −0,152 ± 0,509 (4+ 2−) | −31 ± 0,1 (0+ 6−) |
| r16-h04 − r16-h08 | +0,044 ± 0,12 (3+ 3−) | +0,051 ± 0,084 (5+ 1−) | +0,068 ± 0,038 (6+ 0−) | +0,11 ± 0,056 (6+ 0−) | −0,045 ± 0,041 (1+ 5−) | −0,0943 ± 0,158 (3+ 3−) | −35 ± 0,1 (0+ 6−) |
| r16-h04 − r16-h16 | +0,0026 ± 0,15 (4+ 2−) | −0,064 ± 0,13 (2+ 4−) | +0,11 ± 0,07 (6+ 0−) | +0,17 ± 0,068 (6+ 0−) | −0,06 ± 0,053 (1+ 5−) | −0,197 ± 0,17 (1+ 5−) | −105 ± 0,2 (0+ 6−) |
| r16-h08 − r16-h16 | −0,041 ± 0,091 (2+ 4−) | −0,12 ± 0,11 (1+ 5−) | +0,04 ± 0,074 (3+ 3−) | +0,056 ± 0,05 (5+ 1−) | −0,016 ± 0,08 (3+ 3−) | −0,102 ± 0,294 (2+ 4−) | −70 ± 0,2 (0+ 6−) |
| r08-h08 − r08-h16 | +0,19 ± 0,092 (6+ 0−) | −0,025 ± 0,066 (3+ 3−) | +0,067 ± 0,035 (6+ 0−) | +0,1 ± 0,027 (6+ 0−) | −0,036 ± 0,042 (1+ 5−) | −0,00823 ± 0,0573 (4+ 2−) | −144 ± 0,2 (0+ 6−) |
| r16-h04 − r32-h04 | +0,019 ± 0,05 (3+ 3−) | −0,38 ± 0,11 (0+ 6−) | +0,24 ± 0,053 (6+ 0−) | +0,29 ± 0,086 (6+ 0−) | −0,048 ± 0,054 (0+ 6−) | −0,336 ± 0,198 (0+ 6−) | −472 ± 0,1 (0+ 6−) |
| r16-h08 − r32-h08 | −0,036 ± 0,12 (2+ 4−) | −0,46 ± 0,099 (0+ 6−) | +0,13 ± 0,1 (5+ 1−) | +0,16 ± 0,083 (6+ 0−) | −0,026 ± 0,049 (2+ 4−) | −0,274 ± 0,218 (1+ 5−) | −452 ± 0,06 (0+ 6−) |
| r08-h08 − r32-h08 | +0,29 ± 0,14 (6+ 0−) | −1,33 ± 0,16 (0+ 6−) | +0,38 ± 0,064 (6+ 0−) | +0,4 ± 0,073 (6+ 0−) | −0,026 ± 0,047 (2+ 4−) | −0,47 ± 0,077 (0+ 6−) | −1313 ± 0,1 (0+ 6−) |
| r08-h08 − r16-h08 | +0,32 ± 0,11 (6+ 0−) | −0,87 ± 0,17 (0+ 6−) | +0,25 ± 0,052 (6+ 0−) | +0,25 ± 0,02 (6+ 0−) | −0,00054 ± 0,038 (3+ 3−) | −0,196 ± 0,159 (0+ 6−) | −861 ± 0,09 (0+ 6−) |
| r16-h16 − r32-h16 | −0,03 ± 0,1 (3+ 3−) | −0,37 ± 0,093 (0+ 6−) | +0,15 ± 0,046 (6+ 0−) | +0,18 ± 0,042 (6+ 0−) | −0,029 ± 0,062 (2+ 4−) | −0,324 ± 0,498 (2+ 4−) | −413 ± 0,2 (0+ 6−) |
| r08-h16 − r32-h16 | +0,067 ± 0,078 (4+ 2−) | −1,34 ± 0,051 (0+ 6−) | +0,37 ± 0,045 (6+ 0−) | +0,38 ± 0,034 (6+ 0−) | −0,0092 ± 0,05 (3+ 3−) | −0,613 ± 0,482 (0+ 6−) | −1200 ± 0,1 (0+ 6−) |
| r08-h16 − r16-h16 | +0,097 ± 0,15 (4+ 2−) | −0,96 ± 0,11 (0+ 6−) | +0,22 ± 0,055 (6+ 0−) | +0,2 ± 0,05 (6+ 0−) | +0,02 ± 0,075 (3+ 3−) | −0,29 ± 0,143 (0+ 6−) | −787 ± 0,2 (0+ 6−) |

## Regla de la segunda tanda

Fijada de antemano: la disposición que más se aleja del control en estrategias en el tablero, la que más se aleja en separación de los testigos y, si es la misma, la segunda en separación. «Se aleja» = valor absoluto de la diferencia media.

- Estrategias en el tablero, de más a menos lejos: r08-h08 (+0,3), r08-h16 (+0,12), r32-h16 (+0,05), r16-h04 (+0,023), r16-h08 (−0,021), r16-h16 (+0,02), r32-h08 (+0,014), r32-h04 (+0,0029).
- Separación de los testigos, año 40: r08-h08 (+0,3), r16-h04 (+0,23), r08-h16 (+0,23), r16-h08 (+0,16), r16-h16 (+0,12), r32-h08 (+0,12), r32-h04 (+0,082), r32-h16 (+0,062).
- **Salen: r08-h08 y r16-h04.**

