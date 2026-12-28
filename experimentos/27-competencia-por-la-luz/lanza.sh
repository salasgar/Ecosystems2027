#!/bin/bash
# Series del experimento 27 (competencia por la luz). Desde la raíz del repositorio:
#   bash experimentos/27-competencia-por-la-luz/lanza.sh [hilos]
# Cada semilla deja su JSON en CRUDOS y no se repite si ya está: se puede cortar y volver a lanzar.
# El orden es el de importancia: si la tanda llega a su tope, falta lo último.
set -u
cd "$(dirname "$0")/../.." || exit 1
export PATH="/opt/homebrew/bin:$PATH"
HILOS="${1:-6}"
NODE="${NODE:-node}" # NODE=echo enseña las órdenes sin ejecutarlas
E=experimentos/27-competencia-por-la-luz
CRUDOS="${CRUDOS:-/tmp/eco-cola/exp27-crudos}"
CORTE="${CORTE:-5400}" # segundos: pasados 90 minutos no se empieza otra serie (el tope de la cola son 110)
# Hora a partir de la cual tampoco se empieza ninguna (la cola estuvo retenida el 27-12; hora límite ampliada por la coordinadora).
# LIMITE=0 lo quita.
LIMITE="${LIMITE:-$(date -j -f "%Y-%m-%d %H:%M" "2026-12-30 13:30" +%s)}"
mkdir -p "$CRUDOS"; : > "$CRUDOS/previstas.txt"
trap 'echo Cortado; exit 130' INT TERM

SERIES=() # se apuntan todas antes de empezar, para que el análisis sepa cuáles faltan
serie() { SERIES+=("$*"); echo "$1 $(echo "$2" | tr ',' '\n' | grep -c .)" >> "$CRUDOS/previstas.txt"; } # nombre semillas años ventana cambios…
T=1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18
D=1,2,3,4,5,6,7,8,9,10,11,12 # las que deciden
N=3,4,5,6,7,8,9,10,11,12,13,14 # lo mismo sin la 1 y la 2, que se vieron en una prueba de «altura» antes de escribir una predicción
S=1,2,3,4,5,6                # las de apoyo. Cada serie espera a la anterior: con 6 hilos se cuenta por rondas de 6
SORTEO="ordenLuz=sorteo"     # la prioridad no se hereda: el gen de la altura cuesta y no sirve

serie altura            $N 12 4
serie sorteo            $D 8 3 $SORTEO
serie sorteo-vuelve     $D 8 3 $SORTEO excesoLuz=vuelve
serie sorteo-r16        $D 8 3 $SORTEO radioCria=16
serie sorteo-vuelve-r16 $D 8 3 $SORTEO radioCria=16 excesoLuz=vuelve
# Captura igual para todos: con cuál se aprovecha más luz.
for c in 0.05 0.1 0.15 0.2 0.3 0.5 0.7 0.9; do serie "fija$c" $S 2.5 1 $SORTEO capturaFija=$c; done
serie altura-gratis     $D 5 2 costeAltura=0
serie neutro            $T 4 2 $SORTEO costeAltura=0 capturaFija=0.125
serie lado1             $D 4 2 ladoZona=1
# Hasta dónde llega la carrera: la suerte en el orden quita valor a la altura. Con más suerte tarda más en subir.
serie suerte64          $D 16 4 suerteAltura=64
serie suerte256         $D 16 4 suerteAltura=256
serie suerte128         $D 16 4 suerteAltura=128
serie suerte16          $D 12 4 suerteAltura=16
serie suerte1024        $D 12 4 suerteAltura=1024
serie edad              $D 8 3 ordenLuz=edad
serie altura-r16        $D 12 4 radioCria=16
serie altura-fija       $D 12 4 capturaFija=0.125
serie altura-vuelve     $D 12 4 excesoLuz=vuelve
# Apoyo, sin veredicto.
serie sorteo-r2         $S 8 3 $SORTEO radioCria=2
serie sorteo-r4         $S 8 3 $SORTEO radioCria=4
serie sorteo-desde0     $S 8 3 $SORTEO capturaInicialMax=0.1
serie sorteo-desde1     $S 8 3 $SORTEO capturaInicialMin=0.9
serie lado2             $S 12 4 ladoZona=2
serie lado8             $S 12 4 ladoZona=8
serie sorteo-lado2      $S 8 3 $SORTEO ladoZona=2
serie sorteo-lado8      $S 8 3 $SORTEO ladoZona=8
serie coste-captura     $S 8 3 $SORTEO costeCaptura=0.5
serie coste-captura-vuelve $S 8 3 $SORTEO costeCaptura=0.5 excesoLuz=vuelve
serie altura-libres     $S 12 4 sigmaLog=0.1
serie sorteo-libres     $S 8 3 $SORTEO sigmaLog=0.1
# Sin suerte, cambiar el coste equivale a cambiar el tamaño de las mutaciones de la altura.
serie coste5            $D 12 4 costeAltura=5
serie coste0.1          $D 12 4 costeAltura=0.1

analiza() { "$NODE" herramientas/luz-analisis.mjs "$CRUDOS" "$E/resultados" > /dev/null || echo "análisis: ERROR"; }
for s in "${SERIES[@]}"; do
  [ $SECONDS -gt "$CORTE" ] && { echo "Sin tiempo para ${s%% *} y las siguientes"; break; }
  [ "$LIMITE" -gt 0 ] && [ "$(date +%s)" -gt "$LIMITE" ] && { echo "Pasada la hora límite: no se empieza ${s%% *}"; break; }
  read -r nombre semillas anios ventana resto <<< "$s"
  # shellcheck disable=SC2086
  nice -n 5 "$NODE" herramientas/luz.mjs --parametros "$E/parametros.json" --serie "$nombre" --salida "$CRUDOS" \
    --hilos "$HILOS" --semillas "$semillas" --anios "$anios" --ventana "$ventana" $resto || echo "$nombre: ERROR"
  analiza # tras cada serie, por si la tanda se corta
  echo "· $nombre acabada a los $SECONDS s"
done

# Los JSON por semilla, en un solo archivo junto a la ficha (no va a git): /tmp se borra al reiniciar.
[ "$NODE" = echo ] || { tar -czf "$E/crudos.tar.gz" -C "$CRUDOS" --exclude '*.eco' . && ls -la "$E/crudos.tar.gz"; }
