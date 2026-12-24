#!/bin/zsh
# Experimento 4 (fase 4): 40 parejas, semillas 201-240, T = 50 años, tablero de 128 × 64.
# Parámetros: los de experimentos/04-depredadores/parametros.json, con densidadCarnivoros = 0
# en la base (los carnívoros, al 1 %, solo se añaden a la rama «con», en el instante 0).
# Va en tandas de 6 semillas, cada una con su archivo, para no perderlo todo si algo falla.
# Uso: zsh lanza.sh   (desde la raíz del repositorio)
D=experimentos/04-depredadores/resultados/experimento
P=experimentos/04-depredadores/parametros.json
for tanda in 201,202,203,204,205,206 207,208,209,210,211,212 213,214,215,216,217,218 \
             219,220,221,222,223,224 225,226,227,228,229,230 231,232,233,234,235,236 237,238,239,240; do
  nombre=s${tanda%%,*}-${tanda##*,}
  [[ -s $D/$nombre.txt ]] && { echo "ya hecha $nombre"; continue; }
  node herramientas/cadena.mjs --parametros $P --semillas $tanda --anios 50 --censo-dias 10 \
    --pareja-anio 0 --pareja-densidad 0.01 --hilos 6 densidadCarnivoros=0 \
    --salida $D/$nombre.csv > $D/$nombre.tmp 2> /dev/null && mv $D/$nombre.tmp $D/$nombre.txt && gzip -9 $D/$nombre.csv
  echo "hecha $nombre $(date +%H:%M)"
done
