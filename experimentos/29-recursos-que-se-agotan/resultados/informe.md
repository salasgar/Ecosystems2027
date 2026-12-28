# Experimento 29: informe automático

Lo escribe `herramientas/recursos-analisis.mjs`. Los criterios están en [EXPERIMENTO.md](../EXPERIMENTO.md).

Todas las series están acabadas.

## ¿Qué ingredientes hacen falta, con s = 1,5?

| Ingrediente | Serie sin él | Resultado |
|---|---|---|
| que cada recurso se agote por su lado | `comun`, `comun-2` | hace falta (sin él, oficios sin equilibrio) |
| escasez de comida | `abundante` | hace falta (sin él, un oficio) |
| coste de ser generalista | `sin-coste` | hace falta (sin él, un oficio) |
| comer lejos (radio 3 en vez de 1) | `radio1` | hace falta (sin él, un oficio) |

## Veredicto de cada serie

Dos grupos: semillas en las que hay dos grupos o más del 10 % en el 90 % de las muestras de la segunda mitad; entre paréntesis, con el corte del 5 %. Testigo: lo mismo con el reparto que muta igual y no hace nada. Recuperación: 1 si el grupo enrarecido recupera su parte, 0 si se queda donde se dejó; de cada mundo vale la del grupo que menos se recupera (media e intervalo del 95 % entre semillas).

| Serie | Semillas | Dos grupos | Testigo | Recuperación | ¿Vuelve? | Veredicto |
|---|---|---|---|---|---|---|
| `completo` | 8 de 8 | 8 (8) | 0 | 0,97 [0,95; 0,98], 8 semillas | sí | oficios estables |
| `comun` | 8 de 8 | 5 (5) | 0 | -0,15 [-0,30; -0,00], 5 semillas | no se mira | no concluyente |
| `completo-2` | 8 de 8 | 8 (8) | 0 | 0,97 [0,96; 0,99], 8 semillas | sí | oficios estables |
| `comun-2` | 8 de 8 | 8 (8) | 0 | -0,26 [-0,35; -0,16], 8 semillas | no | oficios sin equilibrio |
| `sin-coste` | 8 de 8 | 0 (0) | 0 | – | no se mira | un oficio |
| `abundante` | 8 de 8 | 0 (0) | 0 | – | no se mira | un oficio |
| `neutro` | 8 de 8 | 0 (0) | 0 | – | no se mira | un oficio |
| `radio1` | 8 de 8 | 0 (0) | 0 | – | no se mira | un oficio |
| `s1.25` | 8 de 8 | 8 (8) | 0 | 0,95 [0,93; 0,97], 8 semillas | sí | oficios estables |
| `s1.1` | 8 de 8 | 0 (0) | 0 | – | no se mira | un oficio |
| `s1.2` | 8 de 8 | 6 (6) | 0 | 0,94 [0,91; 0,97], 7 semillas | sí | no concluyente |
| `radio2` | 8 de 8 | 8 (8) | 0 | 0,96 [0,94; 0,97], 8 semillas | sí | oficios estables |
| `radio2-s1.2` | 8 de 8 | 0 (0) | 0 | – | no se mira | un oficio |
| `radio1-s2` | 8 de 8 | 0 (0) | 0 | – | no se mira | un oficio |
| `desde-uno` | 8 de 8 | 8 (8) | 0 | 0,97 [0,96; 0,98], 8 semillas | sí | oficios estables |
| `comun-desde-uno` | 8 de 8 | 0 (0) | 0 | – | no se mira | un oficio |
| `sin-agotar` | 8 de 8 | 4 (5) | 0 | -0,02 [-0,31; 0,27], 4 semillas | no se mira | no concluyente |
| `comida-x1.5` | 8 de 8 | 8 (8) | 0 | 0,97 [0,96; 0,98], 8 semillas | sí | oficios estables |
| `comida-x2` | 8 de 8 | 8 (8) | 0 | 0,98 [0,96; 0,99], 8 semillas | sí | oficios estables |
| `radio1-s2.25` | 8 de 8 | 0 (0) | 0 | 0,72 [0,51; 0,94], 5 semillas | no se mira | un oficio |
| `s2` | 8 de 8 | 8 (8) | 0 | 0,98 [0,97; 0,98], 8 semillas | sí | oficios estables |

## Descripción de cada serie

Medias entre semillas, casi todas de la segunda mitad. Especialización: la mayor de las tres aptitudes (0,33 en un generalista, 1 en quien solo vale para un recurso). Dieta: de lo que come cada grupo, la parte que sale de su recurso principal. Duración: años que llevan seguidos los grupos del final. Ventaja del raro: cuánto gana por generación, en el primer cuarto de año, el grupo enrarecido (cambio del logaritmo de su razón de partes). Pendiente: descendencia por cabeza frente a la parte de la población; sale negativa hasta por puro azar, así que solo vale comparada con otra serie. Cambian: descendientes que un año después están en otro grupo que la mayoría de los suyos.

| Serie | Generaciones | Población | Energía | Existencias | Especialización | Testigo | Grupos ≥10 % (≥5 %) | Dieta | Desde el año | Duración | Ventaja del raro | Pendiente | Cambian | Grupos sin mutación |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `completo` | 1273 | 996 | 114 | 6,2 | 0,89 | 0,61 | 3,0 (3,0) | 0,97 | 1,0 | 23,0 | 0,129 | -2,9 | 0,002 | 3,0 |
| `comun` | 1267 | 995 | 117 | 5,6 | 0,92 | 0,61 | 2,1 (2,1) | 0,98 | 0,5 | 21,4 | -0,002 | -0,1 | 0,000 | – |
| `completo-2` | 107 | 992 | 114 | 6,2 | 0,89 | 0,60 | 3,0 (3,0) | 0,97 | 1,0 | 1,0 | 0,128 | – | 0,004 | – |
| `comun-2` | 106 | 991 | 118 | 5,7 | 0,92 | 0,59 | 2,8 (2,9) | 0,98 | 0,5 | 1,5 | -0,019 | – | 0,000 | – |
| `sin-coste` | 1263 | 997 | 117 | 5,2 | 0,50 | 0,61 | 1,0 (1,0) | 0,34 | – | – | – | – | – | – |
| `abundante` | 2663 | 2041 | 488 | 193,0 | 0,61 | 0,61 | 1,0 (1,0) | 0,39 | – | – | – | – | – | – |
| `neutro` | 1264 | 994 | 118 | 5,1 | 0,61 | 0,61 | 1,0 (1,0) | 0,41 | – | – | – | – | 0,008 | – |
| `radio1` | 1203 | 988 | 113 | 9,6 | 0,46 | 0,61 | 1,0 (1,0) | 0,34 | – | – | – | – | – | – |
| `s1.25` | 844 | 996 | 116 | 6,0 | 0,83 | 0,61 | 3,0 (3,0) | 0,90 | 2,1 | 13,5 | 0,128 | -3,0 | 0,019 | – |
| `s1.1` | 842 | 996 | 117 | 5,7 | 0,56 | 0,61 | 1,0 (1,0) | 0,34 | – | – | – | – | 0,001 | – |
| `s1.2` | 845 | 996 | 116 | 5,9 | 0,78 | 0,61 | 2,8 (2,8) | 0,71 | 10,9 | 0,7 | 0,135 | -0,1 | 0,134 | – |
| `radio2` | 838 | 985 | 111 | 7,1 | 0,83 | 0,61 | 3,0 (3,0) | 0,94 | 2,4 | 13,0 | 0,130 | -2,6 | 0,026 | – |
| `radio2-s1.2` | 833 | 1000 | 116 | 6,5 | 0,52 | 0,61 | 1,0 (1,0) | 0,34 | – | – | – | – | 0,003 | – |
| `radio1-s2` | 1075 | 859 | 109 | 13,3 | 0,55 | 0,61 | 1,0 (1,0) | 0,36 | – | – | – | – | 0,008 | – |
| `desde-uno` | 840 | 993 | 114 | 6,2 | 0,89 | 0,61 | 3,0 (3,0) | 0,97 | 0,8 | 15,0 | 0,128 | -3,2 | 0,002 | – |
| `comun-desde-uno` | 845 | 995 | 117 | 5,6 | 0,92 | 0,61 | 1,0 (1,0) | 0,98 | – | – | – | – | – | – |
| `sin-agotar` | 2615 | 2025 | 195 | 8,0 | 0,89 | 0,61 | 1,8 (1,8) | 0,97 | 0,5 | 22,1 | 0,003 | -0,0 | 0,001 | – |
| `comida-x1.5` | 899 | 1381 | 118 | 6,6 | 0,90 | 0,61 | 3,0 (3,0) | 0,97 | 0,7 | 11,2 | 0,091 | -2,8 | 0,001 | – |
| `comida-x2` | 1123 | 1717 | 123 | 7,0 | 0,90 | 0,61 | 3,0 (3,0) | 0,97 | 0,5 | 11,5 | 0,073 | -2,6 | 0,001 | – |
| `radio1-s2.25` | 662 | 789 | 107 | 14,9 | 0,57 | 0,61 | 1,6 (1,6) | 0,52 | 15,3 | 1,4 | 0,128 | -0,2 | 0,062 | – |
| `s2` | 855 | 995 | 112 | 6,4 | 0,92 | 0,61 | 3,0 (3,0) | 1,00 | 0,5 | 15,5 | 0,128 | -3,1 | 0,000 | – |

No se ha extinguido ninguna población.
