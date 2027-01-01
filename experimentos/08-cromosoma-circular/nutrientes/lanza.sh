#!/bin/bash
# Simulaciones del apartado «Los nutrientes» del experimento 8. El diseño y los criterios: ../EXPERIMENTO.md
#
#   bash experimentos/08-cromosoma-circular/nutrientes/lanza.sh [hilos] [minutos]    (6 y 138 por defecto)
#
# Cada simulación es un proceso de un hilo; se reparten por orden de la lista, que va de más a menos necesaria.
# Reanudable: las terminadas (las que tienen .json) se saltan, así que la segunda tanda es la misma orden.
# Corte por tiempo: no se empieza ninguna que no fuera a acabar dentro de los minutos dados, contando que tarde
# lo que diga la lista o lo que haya tardado la más lenta de las terminadas en esta tanda, lo que sea más.
# Tras cada simulación se rehace resultados/informe.txt.
#   LISTA=1 bash …/lanza.sh     escribe lo que queda, sin simular
# Para ensayarlo: RES (carpeta de resultados), ANTES (lo que va delante de «node»), EXTRA (más parámetros), ANIOS y SERIES.
set -u
cd "$(dirname "$0")/../../.." || exit 1
export PATH=/opt/homebrew/bin:$PATH
HILOS="${1:-6}"
export MINUTOS="${2:-138}"
export INICIO; INICIO=$(date +%s)
export E=experimentos/08-cromosoma-circular
export R="${RES:-$E/nutrientes/resultados}"
export ANIOS="${ANIOS:-50}" ANTES="${ANTES:-}" EXTRA="${EXTRA:-}"
SEMILLAS="301 302 303 304 305 306 307 308"
mkdir -p "$R"; export RITMO="$R/ritmo.$$.parcial"; : > "$RITMO"
trap 'rm -f "$RITMO"' EXIT

# Una línea por simulación: serie, semilla, minutos que puede tardar, parámetros.
lista() {
  local s
  for s in $SEMILLAS; do
    echo "zonas-l2.4-L75 $s 20 ganancia=2.4 longitudCromosoma=75"
    echo "uniforme-l2.4-L75 $s 20 ganancia=2.4 longitudCromosoma=75 repartoSustancias=uniforme"
  done
  for s in $SEMILLAS; do echo "zonas-l2.4-L300 $s 25 ganancia=2.4 longitudCromosoma=300"; done
  for s in $SEMILLAS; do echo "zonas-l4-L75 $s 20 ganancia=4 longitudCromosoma=75"; done
  # De apoyo: no deciden ningún criterio. Solo si sobra tiempo.
  for s in $SEMILLAS; do echo "zonas-l2.4-L51 $s 20 ganancia=2.4 longitudCromosoma=51"; done
  for s in $SEMILLAS; do echo "toxicos-l4-L75 $s 20 ganancia=4 longitudCromosoma=75 toxicos=2 costeToxico=1"; done
}
quedan() { lista | while read -r n s resto; do case " ${SERIES:-$n} " in *" $n "*) [ -s "$R/$n-s$s.json" ] || echo "$n $s $resto";; esac; done; }

una() {
  local nombre="$1" semilla="$2" tarda=$(( $3 * 60 )); shift 3
  local f="$R/$nombre-s$semilla" t0 lenta
  [ -s "$f.json" ] && return 0
  t0=$(date +%s); lenta=$(sort -n "$RITMO" | tail -1)
  [ "${lenta:-0}" -gt "$tarda" ] && tarda=$lenta
  if [ $(( t0 - INICIO + tarda )) -gt $(( MINUTOS * 60 )) ]; then echo "$nombre-s$semilla: no cabe, queda para la siguiente tanda"; return 0; fi
  # shellcheck disable=SC2086
  if $ANTES node herramientas/formas-nutrientes.mjs --parametros "$E/parametros.json" --semilla "$semilla" --despues "$ANIOS" --salida "$f" \
      columnas=64 filas=32 poblacionArranque=125 ataqueCromosoma=si movilidadCromosoma=si reproduccionCromosoma=si mortalidad=3.5e-5 \
      mutacionLetra=0.005 nutrientes=2 gananciaNutriente=1 "$@" $EXTRA 2> "$f.seguimiento.parcial"; then
    echo $(( $(date +%s) - t0 )) >> "$RITMO"; rm -f "$f.seguimiento.parcial"
    echo "$(date '+%d-%m %H:%M') $nombre-s$semilla: $(( ($(date +%s) - t0) / 60 )) min"
    informe
  else
    echo "$(date '+%d-%m %H:%M') $nombre-s$semilla: ERROR"; tail -3 "$f.seguimiento.parcial"
  fi
}
informe() { node "$E/nutrientes/analiza.mjs" "$R" > "$R/informe.$$.parcial" && mv "$R/informe.$$.parcial" "$R/informe.txt"; }
export -f una informe

if [ -n "${LISTA:-}" ]; then quedan; exit 0; fi
quedan | tr '\n' '\0' | xargs -0 -n 1 -P "$HILOS" bash -c 'una $0'
informe
echo "Quedan $(quedan | wc -l | tr -d ' ') simulaciones · $(( ($(date +%s) - INICIO) / 60 )) min"
