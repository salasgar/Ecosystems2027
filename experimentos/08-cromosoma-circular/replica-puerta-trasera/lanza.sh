#!/bin/bash
# Tanda de la réplica (REPLICA.md). Para sola hacia los 98 minutos y no empieza nada más; repetir la orden sigue donde se
# quedó, hasta tener 25 mundos topados o las 80 semillas. Mientras falte algo, el informe solo dice qué falta.
# Al acabar la última tanda, los mundos se han comprimido en resultados/mundos.tar.gz.
# Uso, desde la raíz del repositorio: bash experimentos/08-cromosoma-circular/replica-puerta-trasera/lanza.sh [hilos]
set -eu
export PATH=/opt/homebrew/bin:$PATH
R=experimentos/08-cromosoma-circular/replica-puerta-trasera
SEMILLAS=$(seq -s, 1001 1080 | sed 's/,$//')
nice -n 5 node herramientas/puerta-trasera.mjs --parametros $R/parametros.json --semillas "$SEMILLAS" --hilos "${1:-6}" \
  --anioMax 12 --horizonte 10 --objetivo 25 --minutosTareas 98 --sinAtaqueHasta 1024 --salida $R/resultados/mundos --estados /tmp/eco-cola/exp8pt
node herramientas/puerta-trasera-analisis.mjs --entrada $R/resultados/mundos --csv $R/resultados/mundos.csv > $R/resultados/informe.txt || [ $? -eq 3 ]
cat $R/resultados/informe.txt
