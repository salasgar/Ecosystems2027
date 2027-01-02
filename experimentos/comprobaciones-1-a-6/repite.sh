#!/bin/bash
# Repite con el motor actual los tramos iniciales de la tanda. Desde la raíz del repositorio:
#   bash experimentos/comprobaciones-1-a-6/repite.sh CARPETA_DE_SALIDA
#   python3 experimentos/comprobaciones-1-a-6/repite.py CARPETA_DE_SALIDA
# Cada orden es una prueba corta de la cola (120 s como mucho, un hilo). La de desplazamiento no escribe una fila
# por año: para compararla hay que correr la misma orden en una copia del motor de la tanda (commit cec9e3f1),
# con «git archive cec9e3f1 | tar x -C COPIA», y dejar su salida en CARPETA/vida-tanda.txt.
W=$PWD; S=$1; mkdir -p "$S"; C=/Users/salasgar/Documents/git/Ecosystems2027/notas/jornada-2026-12-26/cola.sh
E2="--parametros experimentos/02-dos-especies/parametros.json"; E3="--parametros experimentos/03-herencia-del-rumbo/parametros.json"
E4="--parametros experimentos/04-depredadores/parametros.json"; E6="--parametros experimentos/06-ataque-fotosintesis-defensa/parametros.json"
CH="columnas=64 filas=32"; SOLO="fraccionConRumbo=0 fraccionHerederos=1"; PAR="--censo-dias 10 --pareja-anio 0 --pareja-densidad 0.01 densidadCarnivoros=0"
cd $W
p() { n=$1; shift; t=$(date +%s); bash $C --prueba 120 -- node "$@" > $S/$n.txt 2> $S/$n.log; echo "$n código $? $(( $(date +%s)-t )) s"; }
p con herramientas/especies.mjs $E2 --anios 10 $CH --semillas 11 --hilos 1 --salida $S/con.csv
p recambio herramientas/especies.mjs $E2 --anios 8 $CH inclinacion=0 mortalidad=0.0000147 --semillas 11 --hilos 1 --salida $S/recambio.csv
p abajo herramientas/especies.mjs $E3 --anios 10 $CH $SOLO fidelidadInicialMin=0 fidelidadInicialMax=0.1 --semillas 11 --hilos 1 --salida $S/abajo.csv
p bajada herramientas/especies.mjs $E3 --anios 3 $SOLO --semillas 11 --hilos 1 --salida $S/bajada.csv
p uniforme herramientas/cadena.mjs $E4 --anios 16 $PAR $CH minimoArranque=3 --semillas 301 --hilos 1 --salida $S/uniforme.csv
p grande herramientas/cadena.mjs $E4 --anios 1 $PAR modoLuz=binaria ganancia=3.6 columnas=256 filas=128 minimoArranque=40 --semillas 281 --hilos 1 --salida $S/grande.csv
p ataque herramientas/capacidades.mjs $E6 --anios 8 --muestra 10 --media 2 $CH poblacionArranque=125 parentesco=si ganancia=4 --semillas 11 --hilos 1 --salida $S/ataque.csv
p vida herramientas/desplazamiento.mjs $E2 --anios 6 --medida 3 $CH --semillas 11 --hilos 1
