#!/bin/bash
# Series del experimento 28 (carroña). Desde la raíz del repositorio:
#   bash experimentos/28-carrona/lanza.sh [hilos]
# Cada semilla deja su JSON en CRUDOS y no se repite si ya está: se puede cortar y volver a lanzar.
# Con HASTA=AAAAMMDDhhmm en el entorno, no empieza ninguna serie después de ese momento.
# El orden es el de importancia: si la tanda llega a su tope, falta lo último.
set -u
cd "$(dirname "$0")/../.." || exit 1
export PATH="/opt/homebrew/bin:$PATH"
HILOS="${1:-6}"
NODE="${NODE:-node}" # NODE=echo enseña las órdenes sin ejecutarlas
E=experimentos/28-carrona
CRUDOS="${CRUDOS:-/tmp/eco-cola/exp28-crudos}"
ANIOS="${ANIOS:-10}"
mkdir -p "$CRUDOS"; : > "$CRUDOS/previstas.txt"
trap 'echo Cortado; exit 130' INT TERM

SERIES=() # se apuntan todas antes de empezar, para que el análisis sepa cuáles faltan
serie() { SERIES+=("$*"); echo "$1 $(echo "$2" | tr ',' '\n' | grep -c .)" >> "$CRUDOS/previstas.txt"; }
D=${SEMILLAS_D:-1,2,3,4,5,6,7,8,9,10,11,12} # las que deciden
S=${SEMILLAS_S:-1,2,3,4,5,6} # las de apoyo

# parametros.json es la serie s3: cuerpo de 30, 0,1 % de descomposición por ciclo y s = 3.
serie nada            $D fraccionCarrona=0
serie s3              $D --bifurca $((ANIOS / 2))
serie s1              $D exponenteCarronero=1
serie minima          $D exponenteCarronero=1 cuerpoCarrona=0 descomposicion=0.01
serie s3-sin-ataque   $D frecuenciaAtaque=0 mortalidad=4.5e-4
serie s3-d0.01        $D descomposicion=0.01
serie s3-tarde        $D --enciende 2
serie s2              $D exponenteCarronero=2
serie s3-d0.002       $D descomposicion=0.002
serie s3-d0.003       $D descomposicion=0.003
serie s1.5            $S exponenteCarronero=1.5
serie s3-mitad        $S fraccionCarrona=0.5
serie s3-cuerpo0      $S cuerpoCarrona=0
serie s3-estaciones   $S modoLuz=binaria inclinacion=23.44
serie nada-estaciones $S modoLuz=binaria inclinacion=23.44 fraccionCarrona=0
serie s2-tarde        $S exponenteCarronero=2 --enciende 2

analiza() { "$NODE" herramientas/carrona-analisis.mjs "$CRUDOS" "$E/resultados" > /dev/null || echo "análisis: ERROR"; }
for s in "${SERIES[@]}"; do
  # Pasados 100 minutos no se empieza otra serie: la cola mata la tanda a los 120, y tiene que quedar hecho el informe.
  [ $SECONDS -gt 6000 ] && { echo "Sin tiempo para $s y las siguientes"; break; }
  [ -n "${HASTA:-}" ] && [ "$(date +%Y%m%d%H%M)" -ge "$HASTA" ] && { echo "Pasada la hora límite para $s y las siguientes"; break; }
  read -r nombre semillas resto <<< "$s"
  # shellcheck disable=SC2086
  nice -n 5 "$NODE" herramientas/carrona.mjs --parametros "$E/parametros.json" --serie "$nombre" --salida "$CRUDOS" \
    --hilos "$HILOS" --semillas "$semillas" --anios "$ANIOS" $resto || echo "$nombre: ERROR"
  echo "$nombre: a los $((SECONDS / 60)) min"
  analiza # tras cada serie, por si la tanda se corta
done

# Los JSON por semilla, en un solo archivo junto a la ficha (no va a git): /tmp se borra al reiniciar.
tar -czf "$E/crudos.tar.gz" -C "$CRUDOS" --exclude '*.eco' . && ls -la "$E/crudos.tar.gz"
