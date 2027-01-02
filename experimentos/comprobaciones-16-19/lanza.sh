#!/bin/bash
# Tanda de las comprobaciones (PLAN.md), por orden de necesidad. Reanudable: se salta lo hecho, y antes de empezar cada
# simulación mira si cabe en lo que queda de tanda. Rehace el informe tras cada bloque.
#   bash experimentos/comprobaciones-16-19/lanza.sh [minutos de tope] [hilos]
set -u
cd "$(dirname "$0")/../.." || exit 1
export PATH=/opt/homebrew/bin:$PATH
E=experimentos/comprobaciones-16-19; export R="${SALIDA:-$E/resultados}" T="${TRABAJO:-/tmp/eco-cola/compB-trabajo}"; H=${2:-6}
FIN=$(( $(date +%s) + (${1:-120} - 4) * 60 ))
TARDE=$(date -j -f '%Y-%m-%d %H:%M:%S' '2026-12-30 13:30:00' +%s) # la cola estuvo retenida el 27-12; hora límite ampliada por la coordinadora
[ $FIN -gt "$TARDE" ] && FIN=$TARDE
export FIN NODO="${NODO:-node}"
mkdir -p "$R/longitud" "$R/mundos" "$R/armas" "$T"
rm -rf "$T"/t[0-9]*-s*/ "$T/analizando" # restos de una tanda cortada
dicho() { echo "$(date '+%d-%m %H:%M') $*"; }
cabe() { [ $(( $(date +%s) + $1 * 60 )) -le "$FIN" ]; }
informe() { "$NODO" $E/analisis.mjs "$R" > "$R/informe.parcial" && mv "$R/informe.parcial" "$R/informe.txt"; }

# longitud NOMBRE MITAD MINUTOS AÑOS [clave=valor…]     seis semillas: a, de la 7 a la 12; b, de la 13 a la 18
longitud() {
  local n=$1-$2 semillas=7,8,9,10,11,12 min=$3 anios=$4; [ "$2" = b ] && semillas=13,14,15,16,17,18; shift 4
  [ -s "$R/longitud/$n.json" ] && return
  cabe "$min" || { dicho "$n: no cabe en lo que queda de tanda"; return; }
  if nice -n 5 "$NODO" herramientas/longitud-cromosoma.mjs --parametros experimentos/19-longitud-del-cromosoma/parametros-por-letra.json --hilos "$H" \
      --semillas $semillas --anios "${ANIOS_LONGITUD:-$anios}" --salida "$R/longitud/$n.csv" --resumenes "$T/$n.json" "$@" > "$R/longitud/$n.txt" 2> "$T/$n.log"; then
    mv "$T/$n.json" "$R/longitud/$n.json"; dicho "$n: $(grep '^Letras:' "$R/longitud/$n.txt")" # el .json, el último: dice que está entera
  else dicho "$n: ha fallado; ver $T/$n.log"; fi
}
# armas EXPONENTE MITAD     desde la copia congelada de la rama del experimento 16
C=/tmp/comp16-copia; COMMIT=0e4a79d0b0744d5d56f6c7d73059e1e859ef3bf5
armas() {
  local n=g$1-$2 semillas=7,8,9,10,11,12 aqui; [ "$2" = b ] && semillas=13,14,15,16,17,18; aqui=$(cd "$R" && pwd)
  [ -s "$R/armas/$n.csv" ] && return
  cabe 17 || { dicho "armas $n: no cabe en lo que queda de tanda"; return; }
  if [ ! -d $C ]; then git worktree add --detach $C $COMMIT > /dev/null 2>&1 && git -C $C apply "$PWD/$E/armas-series.patch"; fi
  [ "$(git -C $C rev-parse HEAD)" = $COMMIT ] && grep -q opciones.series $C/herramientas/armas.mjs || { dicho "la copia del 16 no es la esperada: no se simula"; return; }
  if (cd $C && nice -n 5 "$NODO" herramientas/armas.mjs --parametros experimentos/16-especialistas-y-generalistas/parametros.json --semillas $semillas --hilos "$H" \
      --anios "${ANIOS_ARMAS:-40}" --series "$T/$n.csv" ganancia=10 aprovechamientoPresa=0.5 frecuenciaAtaque=0.2 armas=3 exponenteArmas="$1") > "$aqui/armas/$n.txt" 2> "$T/$n.log"; then
    mv "$T/$n.csv" "$R/armas/$n.csv"; dicho "armas $n: hecho"
  else dicho "armas $n: ha fallado; ver $T/$n.log"; fi
}
mundos() { printf '%s\n' "$@" | xargs -n 1 -P "$H" bash -c 'bash '$E'/mundo.sh ${0%-*} ${0#*-}'; }

dicho "Tanda hasta las $(date -r "$FIN" '+%d-%m %H:%M')"
for m in a b; do
  longitud toxicos $m 6 40 toxicos=2
  longitud base $m 6 40
done
informe
# En una sola llamada, para que ningún hilo espere al mundo más lento: C2, el del artículo (0-1) y C3.
mundos 0-2 0-3 0-4 0-5 0-6 0-7 0-8 0-9 0-10 0-11 0-12 0-13 0-1 1-2 2-2 10-2 1-3 2-3 10-3 1-4 2-4 10-4 1-5 2-5 10-5; informe
for m in a b; do longitud gasto $m 6 40 mantenimiento=1.67; done; informe
for m in a b; do
  longitud base-120 $m 18 120
  longitud desde-20-120 $m 18 120 longitudCromosoma=20
  longitud desde-80-120 $m 18 120 longitudCromosoma=80
  informe
done
for g in 1 1.5; do armas $g a; armas $g b; informe; done
dicho 'Fin de la tanda'; cat "$R/informe.txt"
