#!/bin/bash
# Simulaciones de comprobación de los hallazgos del experimento 8. El plan y los criterios: PLAN.md
#
#   bash experimentos/comprobaciones-8/lanza.sh [hilos] [minutos]      (6 hilos y 112 minutos por defecto)
#
# Cada simulación es un proceso de un hilo; se reparten entre los hilos por orden de la lista (`lista`, abajo),
# que va por semillas: cada semilla completa todas las condiciones antes de pasar a la siguiente. No se
# empieza ninguna que no fuera a acabar dentro de los minutos dados. Reanudable: las terminadas se saltan, así que
# la segunda tanda es la misma orden. Tras cada simulación se rehace resultados/informe.txt.
# Sin simular nada: LISTA=1 bash …/lanza.sh   escribe la lista con lo que queda.
set -u
cd "$(dirname "$0")/../.." || exit 1
export PATH=/opt/homebrew/bin:$PATH
HILOS="${1:-6}"
export MINUTOS="${2:-112}"
export INICIO; INICIO=$(date +%s)
export E=experimentos/comprobaciones-8
export R="$E/resultados"
export P=experimentos/08-cromosoma-circular/parametros.json
SEMILLAS="${SEMILLAS:-201 202 203 204 205 206 207 208}"
mkdir -p "$R"

# Una línea por simulación: nombre, semilla, años, 1 de cada tantas muestras al CSV, minutos que puede tardar, parámetros.
lista() {
  local s t l
  # Primera comprobación: tercera parte (tóxicos por zonas) con las tablas de código 1 y 2, y su control.
  for s in $SEMILLAS; do for t in 1 2; do
    echo "sustancias-tabla$t-L34 $s 100 10 8 mutacionLetra=0.005 toxicos=2 costeToxico=1 longitudCromosoma=34 semillaCodigo=$t"
    echo "sustancias-tabla$t-L75 $s 100 10 21 mutacionLetra=0.005 toxicos=2 costeToxico=1 longitudCromosoma=75 semillaCodigo=$t"
    echo "sustancias-tabla$t-L150 $s 100 10 25 mutacionLetra=0.005 toxicos=2 costeToxico=1 longitudCromosoma=150 semillaCodigo=$t"
    echo "sustancias-uniforme-tabla$t-L150 $s 60 10 24 mutacionLetra=0.005 toxicos=2 costeToxico=1 longitudCromosoma=150 semillaCodigo=$t repartoSustancias=uniforme"
  done; done
  # Segunda comprobación: segunda parte (sin tóxicos) con las mismas tablas. Los de 51 letras, al final: solo los usa 2C.
  local grupo
  for grupo in "34 150" "51"; do for s in $SEMILLAS; do for t in 1 2; do for l in $grupo; do
    echo "capacidades-tabla$t-L$l $s 40 4 14 longitudCromosoma=$l semillaCodigo=$t"
  done; done; done; done
}

una() {
  local nombre="$1" semilla="$2" anios="$3" cada="$4" tarda="$5"; shift 5
  local f="$R/$nombre-s$semilla"
  [ -s "$f.txt" ] && return 0
  if [ $(( $(date +%s) - INICIO + tarda * 60 )) -gt $(( MINUTOS * 60 )) ]; then echo "$nombre-s$semilla: no cabe, queda para la siguiente tanda"; return 0; fi
  local t0; t0=$(date +%s)
  if node herramientas/cromosoma-capacidades.mjs --parametros "$P" --hilos 1 --semillas "$semilla" --anios "$anios" --cadaCsv "$cada" --detalle si \
      --salida "$f.csv.parcial" columnas=64 filas=32 poblacionArranque=125 ataqueCromosoma=si movilidadCromosoma=si reproduccionCromosoma=si \
      mortalidad=3.5e-5 "$@" > "$f.txt.parcial" 2> "$f.seguimiento"; then
    mv "$f.csv.parcial" "$f.csv" && mv "$f.txt.parcial" "$f.txt" && rm -f "$f.seguimiento"
    echo "$(date '+%d-%m %H:%M') $nombre-s$semilla: $(( ($(date +%s) - t0) / 60 )) min"
    node "$E/analiza.mjs" > "$R/informe.$$" 2> "$R/informe.$$.err" && mv "$R/informe.$$" "$R/informe.txt"
    [ -s "$R/informe.$$.err" ] && cat "$R/informe.$$.err"; rm -f "$R/informe.$$" "$R/informe.$$.err"
  else
    echo "$(date '+%d-%m %H:%M') $nombre-s$semilla: ERROR, ver $f.seguimiento"
  fi
}
export -f una

if [ -n "${LISTA:-}" ]; then
  lista | while read -r n s resto; do [ -s "$R/$n-s$s.txt" ] || echo "$n $s $resto"; done; exit 0
fi
lista | tr '\n' '\0' | xargs -0 -n 1 -P "$HILOS" bash -c 'una $0'
node "$E/analiza.mjs" > "$R/informe.txt"
echo "Quedan $(LISTA=1 bash "$E/lanza.sh" | wc -l | tr -d ' ') simulaciones · $(( ($(date +%s) - INICIO) / 60 )) min"
