#!/bin/bash
# ¿Por qué los cromosomas cortos no pueblan las zonas con tóxico? (experimento 8, tercera parte)
# El plan y los criterios, en ../EXPERIMENTO.md, «Los cromosomas cortos».
#
#   bash experimentos/08-cromosoma-circular/cortos/lanza.sh [hilos] [minutos]     (6 y 110 por defecto)
#
# Cada simulación es un proceso de un hilo; van por orden de `lista`, de lo más necesario a lo menos.
# Reanudable: las terminadas se saltan y las que estaban a medias siguen donde quedaron (guardan su
# estado cada 25 años y al acabarse los minutos). Pasados los minutos no se empieza ninguna y las que
# corren se guardan al acabar su año. El informe se rehace tras cada una.
# Sin simular nada: LISTA=1 bash …/lanza.sh escribe lo que queda.
set -u
cd "$(dirname "$0")/../../.." || exit 1
export PATH=/opt/homebrew/bin:$PATH
HILOS="${1:-6}"
export MINUTOS="${2:-110}"
export INICIO; INICIO=$(date +%s)
export E=experimentos/08-cromosoma-circular/cortos
export R="$E/resultados"
export ESTADOS="${ESTADOS:-/tmp/eco-cola/exp8cortos/estados}"
SEMILLAS="${SEMILLAS:-301 302 303 304 305 306 307 308}"
mkdir -p "$R" "$ESTADOS"

# Una línea por simulación: serie, semilla, años como mucho, parámetros.
lista() {
  local s
  local alivio="ataqueCromosoma=no movilidadCromosoma=no reproduccionCromosoma=no"
  for s in $SEMILLAS; do echo "base-L34 $s 300 longitudCromosoma=34"; echo "alivio-L34 $s 300 longitudCromosoma=34 $alivio"; done
  for s in $SEMILLAS; do echo "base-L150 $s 100 longitudCromosoma=150"; done
  for s in $SEMILLAS; do echo "base-L51 $s 300 longitudCromosoma=51"; done
  for s in $SEMILLAS; do echo "alivio-L150 $s 100 longitudCromosoma=150 $alivio"; done
  for s in $SEMILLAS; do echo "exigente-L34 $s 300 longitudCromosoma=34 ganancia=3 costeToxico=0.5"; done
}

una() {
  local serie="$1" s="$2" anios="$3"; shift 3
  local f="$R/$serie-s$s"
  [ -s "$f.json" ] && return 0
  local quedan=$(( MINUTOS - ($(date +%s) - INICIO) / 60 ))
  if [ "$quedan" -lt 3 ]; then echo "$serie-s$s: queda para la siguiente tanda"; return 0; fi
  node herramientas/cromosoma-cruce.mjs --parametros experimentos/08-cromosoma-circular/parametros.json --semilla "$s" --anios "$anios" \
    --minutos "$quedan" --estado "$ESTADOS/$serie-s$s.eco" --salida "$f.json" columnas=64 filas=32 poblacionArranque=125 \
    ataqueCromosoma=si movilidadCromosoma=si reproduccionCromosoma=si mortalidad=3.5e-5 mutacionLetra=0.005 toxicos=2 costeToxico=1 "$@" 2> "$ESTADOS/$serie-s$s.txt"
  local codigo=$?
  case $codigo in
    0) echo "$(date '+%d-%m %H:%M') $serie-s$s: $(tail -1 "$ESTADOS/$serie-s$s.txt")"
       node "$E/analiza.mjs" > "$R/informe.$$" 2> "$R/informe.$$.err" && mv "$R/informe.$$" "$R/informe.txt"
       [ -s "$R/informe.$$.err" ] && cat "$R/informe.$$.err"; rm -f "$R/informe.$$" "$R/informe.$$.err";;
    3) echo "$(date '+%d-%m %H:%M') $serie-s$s: guardada a medias";;
    *) echo "$(date '+%d-%m %H:%M') $serie-s$s: ERROR $codigo, ver $ESTADOS/$serie-s$s.txt";;
  esac
  return 0
}
export -f una

if [ -n "${LISTA:-}" ]; then
  lista | while read -r n s resto; do [ -s "$R/$n-s$s.json" ] || echo "$n $s $resto"; done; exit 0
fi
lista | tr '\n' '\0' | xargs -0 -n 1 -P "$HILOS" bash -c 'una $0'
node "$E/analiza.mjs" > "$R/informe.txt"
echo "Quedan $(LISTA=1 bash "$E/lanza.sh" | wc -l | tr -d ' ') simulaciones · $(( ($(date +%s) - INICIO) / 60 )) min"
