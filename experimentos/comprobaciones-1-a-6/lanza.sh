#!/bin/bash
# Simulaciones de comprobación de los hallazgos de los experimentos 1, 2, 3, 4 y 6 (ver PLAN.md).
# Desde la raíz del repositorio, y siempre por la cola:
#   bash …/cola.sh compA-1 120 -- bash experimentos/comprobaciones-1-a-6/lanza.sh 6 114
#   hilos (6) y minutos (114): pasado ese tiempo no empieza ninguna simulación que no vaya a caber.
# Es reanudable: cada semilla es un proceso con su archivo, y lo que ya está hecho no se repite. Las dos
# tandas (compA-1 y compA-2) usan la misma orden: la segunda sigue donde se quedó la primera.
# Para ensayar: SALIDA=/ruta ENSAYO=1 PREFIJO="bash …/cola.sh --prueba 120 --" bash …/lanza.sh 1 10
set -u
export PATH=/opt/homebrew/bin:$PATH
HILOS="${1:-6}"; LIMITE="${2:-114}"
AQUI=experimentos/comprobaciones-1-a-6
export SALIDA="${SALIDA:-$AQUI/resultados}" ENSAYO="${ENSAYO:-}" PREFIJO="${PREFIJO:-}"
export FIN=$(( $(date +%s) + LIMITE * 60 ))
# Nada puede quedar corriendo el lunes 28 a las 11:00: la última simulación tiene que caber antes de las 10:45.
TARDE=$(date -j -f '%Y-%m-%d %H:%M:%S' "${HASTA:-2026-12-28 10:45:00}" +%s); [ "$FIN" -gt "$TARDE" ] && FIN=$TARDE
mkdir -p "$SALIDA"

# Una simulación: SERIE SEMILLA MINUTOS_PREVISTOS HERRAMIENTA ARGUMENTOS…
una() {
  serie=$1; semilla=$2; minutos=$3; h=$4; shift 4
  d="$SALIDA/$serie"; b="$d/s$semilla"; mkdir -p "$d"
  [ -e "$b.txt" ] && return 0
  if [ $(( $(date +%s) + minutos * 60 )) -gt "$FIN" ]; then echo "$(date '+%H:%M:%S') no cabe: $serie s$semilla"; return 0; fi
  csv=(); [ "$h" = desplazamiento ] || csv=(--salida "$b.csv.parcial")
  t=$(date +%s)
  if $PREFIJO node "herramientas/$h.mjs" "$@" --semillas "$semilla" --hilos 1 ${csv[@]+"${csv[@]}"} > "$b.txt.parcial" 2> "$b.log"; then
    [ "$h" = desplazamiento ] || { gzip -9 -c "$b.csv.parcial" > "$b.csv.gz" && rm -f "$b.csv.parcial"; }
    mv "$b.txt.parcial" "$b.txt"; echo "$(date '+%H:%M:%S') hecha: $serie s$semilla ($(( $(date +%s) - t )) s)"
  else echo "$(date '+%H:%M:%S') FALLA: $serie s$semilla (ver $b.log)"; fi
}
export -f una

# Un bloque: lee de la entrada una simulación por línea, las reparte entre los hilos y rehace el informe.
bloque() {
  echo "$(date '+%H:%M:%S') == bloque $1"
  tr '\n' '\0' | xargs -0 -n 1 -P "$HILOS" bash -c 'una $0'
  node "$AQUI/analiza.mjs" "$SALIDA" > "$SALIDA/informe.txt.parcial" && mv "$SALIDA/informe.txt.parcial" "$SALIDA/informe.txt"
}
a() { [ -n "$ENSAYO" ] && echo "$2" || echo "$1"; } # años: los del plan, o los del ensayo
semillas() { [ -n "$ENSAYO" ] && echo $((900 + $1)) || seq "$1" "$2"; }

E2="--parametros experimentos/02-dos-especies/parametros.json"
E3="--parametros experimentos/03-herencia-del-rumbo/parametros.json"
E4="--parametros experimentos/04-depredadores/parametros.json"
E6="--parametros experimentos/06-ataque-fotosintesis-defensa/parametros.json"
CHICO="columnas=64 filas=32"
RECAMBIO="0.0000105"   # muerte al azar que iguala, sin estaciones, el recambio que hay con ellas (ver PLAN.md)

# 1. Hallazgo 12: ¿ganan los que tienen rumbo sin tierra que se vacíe?
for s in $(semillas 11 22); do
  echo "2-con-estaciones $s 9 especies $E2 --anios $(a 60 2) $CHICO"
  echo "2-sin-estaciones $s 12 especies $E2 --anios $(a 60 2) $CHICO inclinacion=0"
  echo "2-sin-estaciones-recambio $s 12 especies $E2 --anios $(a 60 2) $CHICO inclinacion=0 mortalidad=$RECAMBIO"
done | bloque 1

# 2. Hallazgo 14: ¿el precio de colonizar es de la especie o del sitio?
for s in $(semillas 11 22); do
  echo "2-vida-juntos $s 4 desplazamiento $E2 --anios $(a 20 2) --medida $(a 10 1) $CHICO"
  echo "2-vida-solo-errantes $s 4 desplazamiento $E2 --anios $(a 20 2) --medida $(a 10 1) $CHICO fraccionConRumbo=0"
  echo "2-vida-solo-con-rumbo $s 4 desplazamiento $E2 --anios $(a 20 2) --medida $(a 10 1) $CHICO fraccionConRumbo=1"
  echo "2-vida-juntos-sin-estaciones $s 5 desplazamiento $E2 --anios $(a 20 2) --medida $(a 10 1) $CHICO inclinacion=0"
done | bloque 2

PAREJA="--censo-dias 10 --pareja-anio 0 --pareja-densidad 0.01 densidadCarnivoros=0"
# 3. Hallazgo 4.2: el hundimiento con día y noche, en un tablero cuatro veces mayor.
for s in $(semillas 281 292); do
  if [ -n "$ENSAYO" ]; then T="columnas=48 filas=24"; else T="columnas=256 filas=128"; fi
  echo "4-dia-noche-256x128 $s 25 cadena $E4 --anios $(a 10 1) $PAREJA modoLuz=binaria ganancia=3.6 $T"
done | bloque 3
# 4. Hallazgo 4.2: y con luz uniforme, en uno cuatro veces menor.
for s in $(semillas 301 324); do echo "4-uniforme-64x32 $s 7 cadena $E4 --anios $(a 50 1) $PAREJA $CHICO"; done | bloque 4

COMUN6="$E6 --anios $(a 40 2) --muestra 10 --media $(a 10 1) $CHICO poblacionArranque=125 parentesco=si"
parentesco() { # semillas desde, hasta
  for g in 10 4; do for s in $(semillas "$1" "$2"); do
    echo "6-con-ataque-g$g $s 9 capacidades $COMUN6 ganancia=$g"
    echo "6-sin-ataque-g$g $s 9 capacidades $COMUN6 ganancia=$g frecuenciaAtaque=0"
  done; done
}
# 5. Hallazgo 6.11: ¿está seleccionado el umbral de parentesco?
parentesco 11 22 | bloque 5

# 6a. Hallazgo 19: dónde se detiene la fidelidad, empezando desde arriba.
SOLO="fraccionConRumbo=0 fraccionHerederos=1"
for s in $(semillas 11 22); do echo "3-fidelidad-desde-arriba $s 22 especies $E3 --anios $(a 150 2) $CHICO $SOLO fidelidadInicialMin=0.9 fidelidadInicialMax=1"; done | bloque 6a

# 7. Hallazgo 20: la bajada inicial de la fidelidad, en el tablero por defecto y con semillas nuevas.
for s in $(semillas 11 22); do
  if [ -n "$ENSAYO" ]; then T="$CHICO"; else T=""; fi
  echo "3-bajada-inicial $s 8 especies $E3 --anios $(a 15 1) $SOLO $T"
done | bloque 7

# 6b. La otra mitad del hallazgo 19 (va detrás del 7 porque cuesta el triple que él).
for s in $(semillas 11 22); do echo "3-fidelidad-desde-abajo $s 22 especies $E3 --anios $(a 150 2) $CHICO $SOLO fidelidadInicialMin=0 fidelidadInicialMax=0.1"; done | bloque 6b

# 8. Ampliación del bloque 5: seis semillas más en cada serie.
[ -n "$ENSAYO" ] || parentesco 23 28 | bloque 8
# 9. Apoyo del bloque 4: el arranque repone hasta 10 animales por especie, sea cual sea el tablero; aquí, 3.
for s in $(semillas 301 324); do echo "4-uniforme-64x32-arranque3 $s 7 cadena $E4 --anios $(a 50 1) $PAREJA $CHICO minimoArranque=3"; done | bloque 9
echo "$(date '+%H:%M:%S') fin; simulaciones hechas: $(ls "$SALIDA"/*/s*.txt | wc -l)"
