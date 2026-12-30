C=/private/tmp/claude-501/s/147833436171/scratchpad/corre.sh; s=111,112,113,114,115,116
r(){ n=$1; shift; zsh $C $n $s 10 400 "$@"; }
r a-base
r b-g1.2 ganancia=1.2
r b-g1.6 ganancia=1.6
r b-g3.6 ganancia=3.6
r b-g4.8 ganancia=4.8
r b-g7.2 ganancia=7.2
r c-dianoche modoLuz=binaria
r c-est23 modoLuz=binaria inclinacion=23.44
r c-est45 modoLuz=binaria inclinacion=45
r d-efC0.5 eficienciaCarnivoro=0.5
r d-efC0.65 eficienciaCarnivoro=0.65
r d-efC1 eficienciaCarnivoro=1
r e-64x32 columnas=64 filas=32
C=/private/tmp/claude-501/s/147833436171/scratchpad/corre.sh; s=111,112,113,114,115,116
r(){ n=$1; a=$2; shift 2; zsh $C $n $s $a 900 "$@"; }
r f-est45-g3.6 12 modoLuz=binaria inclinacion=45 ganancia=3.6
r f-est45-g4.8 12 modoLuz=binaria inclinacion=45 ganancia=4.8
r f-est23-g3.6 12 modoLuz=binaria inclinacion=23.44 ganancia=3.6
r f-est23-g4.8 12 modoLuz=binaria inclinacion=23.44 ganancia=4.8
r g-64x32-g3.6 30 columnas=64 filas=32 ganancia=3.6
r g-64x32-g4.8 30 columnas=64 filas=32 ganancia=4.8
r g-64x32-g7.2 30 columnas=64 filas=32 ganancia=7.2
r g-48x24-g4.8 30 columnas=48 filas=24 ganancia=4.8
r g-48x24-g7.2 30 columnas=48 filas=24 ganancia=7.2
C=/private/tmp/claude-501/s/147833436171/scratchpad/corre.sh; s=111,112,113,114,115,116
r(){ n=$1; a=$2; shift 2; zsh $C $n $s $a 600 "$@"; }
r h-dianoche-g3.6 12 modoLuz=binaria ganancia=3.6
r h-dianoche-g4.8 12 modoLuz=binaria ganancia=4.8
r h-est23-g3 12 modoLuz=binaria inclinacion=23.44 ganancia=3
r h-est45-g3 12 modoLuz=binaria inclinacion=45 ganancia=3
r i-efH0.8 12 eficienciaHerbivoro=0.8
r i-efH1 12 eficienciaHerbivoro=1
r i-mantH0.5 12 mantenimientoHerbivoro=0.5
r i-est45-efH1 12 modoLuz=binaria inclinacion=45 eficienciaHerbivoro=1
