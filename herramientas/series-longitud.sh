#!/bin/bash
# Series del experimento 19 (longitud del cromosoma). Trece series de 40 años, semillas 1 a 6.
#
#   bash herramientas/series-longitud.sh [hilos]          (6 por defecto: una semilla en cada uno)
#
# Va de una en una y salta las terminadas: se puede cortar y volver a lanzar. Cada serie tiene un
# tope de 40 minutos (TOPE, en segundos). SOLAS="base solo-luz" lanza solo esas. Prueba en miniatura: ANIOS=1 SALIDA=/ruta/de/prueba bash …
# Las corridas hechas usan la regla antigua (insertar o borrar al nacer, con probabilidad por letra);
# `parametros.json` lleva la nueva, por individuo y ciclo. Para correr con la nueva, sin tocar los resultados antiguos:
#   PARAMETROS=parametros.json SALIDA=experimentos/19-longitud-del-cromosoma/resultados-por-ciclo bash herramientas/series-longitud.sh
set -u
cd "$(dirname "$0")/.." || exit 1
export PATH="/opt/homebrew/bin:$PATH"
HILOS="${1:-6}"
E=experimentos/19-longitud-del-cromosoma
R="${SALIDA:-$E/resultados}"
ANIOS="${ANIOS:-40}"
TOPE="${TOPE:-2400}"
SOLAS="${SOLAS:-}"
PARAMETROS="${PARAMETROS:-parametros-por-letra.json}"
mkdir -p "$R"
SOLO="ataqueCromosoma=no movilidadCromosoma=no reproduccionCromosoma=no"

serie() {
  local n="$1"; shift
  if [ -n "$SOLAS" ] && [[ " $SOLAS " != *" $n "* ]]; then return; fi
  if [ -s "$R/$n.json" ]; then echo "$n: ya estaba"; return; fi
  if nice -n 5 perl -e 'alarm shift; exec @ARGV' "$TOPE" node herramientas/longitud-cromosoma.mjs --parametros "$E/$PARAMETROS" \
      --hilos "$HILOS" --semillas 1,2,3,4,5,6 --anios "$ANIOS" --salida "$R/$n.csv" --resumenes "$R/$n.json.parcial" "$@" \
      > "$R/$n.txt" 2> "$R/$n.log"; then
    mv "$R/$n.json.parcial" "$R/$n.json"   # el .json va el último: dice que la serie está entera
    echo "$(date '+%H:%M') $n: $(grep '^Letras:' "$R/$n.txt")"
  else
    echo "$(date '+%H:%M') $n: NO ha terminado (tope de tiempo o error; ver $R/$n.log)"
  fi
}
trap 'echo Cortado; exit 130' INT TERM

serie base
serie desde-80 longitudCromosoma=80
serie desde-20 longitudCromosoma=20
serie solo-luz $SOLO
serie toxicos toxicos=2
serie nutrientes nutrientes=2
serie mas-luz ganancia=12
serie poco-recambio mortalidad=3.5e-5
serie coste-0.02 costeLetra=0.02
serie coste-0.005 costeLetra=0.005
serie gratis costeLetra=0
serie solo-luz-coste-0.02 $SOLO costeLetra=0.02
# Añadida después de ver las otras doce: el control que faltaba para saber si es el gasto lo que acorta.
serie solo-luz-gratis $SOLO costeLetra=0
