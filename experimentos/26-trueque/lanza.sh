#!/bin/bash
# Series del experimento 26 (trueque). Desde la raíz del repositorio:
#   bash experimentos/26-trueque/lanza.sh [hilos]
# Cada semilla deja su JSON en CRUDOS y no se repite si ya está: se puede cortar y volver a lanzar.
# Se encola dos veces (exp26-principal y exp26-principal-2): la segunda acaba lo que la primera no haya empezado.
# Con HASTA=AAAAMMDDHHMM, a partir de esa hora no empieza otra serie.
# El orden es el de importancia: si la tanda llega a su tope, falta lo último.
set -u
[ "${HASTA:-}" = 202612281330 ] && HASTA=202612301330 # la cola estuvo retenida el 27-12; hora límite ampliada por la coordinadora
cd "$(dirname "$0")/../.." || exit 1
export PATH="/opt/homebrew/bin:$PATH"
HILOS="${1:-6}"
NODE="${NODE:-node}" # NODE=echo enseña las órdenes sin ejecutarlas
E=experimentos/26-trueque
CRUDOS="${CRUDOS:-/tmp/eco-cola/exp26-crudos}"
ANIOS=12
mkdir -p "$CRUDOS"; : > "$CRUDOS/previstas.txt"
trap 'echo Cortado; exit 130' INT TERM

SERIES=() # se apuntan todas antes de empezar, para que el análisis sepa cuáles faltan
serie() { SERIES+=("$*"); echo "$1 $(echo "$2" | tr ',' '\n' | grep -c .)" >> "$CRUDOS/previstas.txt"; }
D=1,2,3,4,5,6,7,8,9,10,11,12 # las que deciden algún criterio: 2 rondas de 6 hilos
S=1,2,3,4,5,6 # las exploratorias: 1 ronda

serie c0.8         $D
serie sin-efecto   $D truequeMueve=no
serie neutro       $D truequeMueve=no turnoTrueque=no
serie c0           $D contrasteMinerales=0
serie huecos       $D mortalidad=0.001
serie huecos-nada  $D mortalidad=0.001 truequeMueve=no
serie huecos-ralo  $D mortalidad=0.001 contrasteMinerales=0 aporteMineral=0.045 # tantos organismos como en huecos, sin nada que ir a buscar
serie c0.6         $D contrasteMinerales=0.6
serie c0.7         $D contrasteMinerales=0.7
serie c0.9         $D contrasteMinerales=0.9
serie c0.4         $D contrasteMinerales=0.4
serie huecos-c0.4  $D mortalidad=0.001 contrasteMinerales=0.4
serie desde1-c0.8  $D truequeInicialMin=1 truequeInicialMax=1
serie desde1-c0.6  $D truequeInicialMin=1 truequeInicialMax=1 contrasteMinerales=0.6
# Exploratorias, sin veredicto.
serie huecos-c0    $S mortalidad=0.001 contrasteMinerales=0
serie precio       $S tipoCambio=heredable
serie huecos-quietos $S mortalidad=0.001 velocidadInicialMax=0 sigmaVelocidad=0
serie franjas8     $S franjasMinerales=8
serie lote8        $S loteTrueque=8

analiza() { "$NODE" herramientas/trueque-analisis.mjs "$CRUDOS" "$E/resultados" > /dev/null || echo "análisis: ERROR"; }
for s in "${SERIES[@]}"; do
  # Pasados 100 minutos no se empieza otra serie: la cola mata la tanda a los 130, y tiene que quedar hecho el informe.
  [ $SECONDS -gt 6000 ] && { echo "Sin tiempo para $s y las siguientes"; break; }
  [ -n "${HASTA:-}" ] && [ "$(date +%Y%m%d%H%M)" -ge "$HASTA" ] && { echo "Pasada la hora límite ($HASTA): faltan $s y las siguientes"; break; }
  read -r nombre semillas resto <<< "$s"
  # shellcheck disable=SC2086
  nice -n 5 "$NODE" herramientas/trueque.mjs --parametros "$E/parametros.json" --serie "$nombre" --salida "$CRUDOS" \
    --hilos "$HILOS" --semillas "$semillas" --anios "$ANIOS" $resto || echo "$nombre: ERROR"
  analiza # tras cada serie, por si la tanda se corta
done

# Los JSON por semilla, en un solo archivo junto a la ficha (no va a git): /tmp se borra al reiniciar.
tar -czf "$E/crudos.tar.gz" -C "$CRUDOS" --exclude '*.eco' . && ls -la "$E/crudos.tar.gz"
