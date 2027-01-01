#!/bin/bash
# Series del experimento 28 (carroña). Desde la raíz del repositorio:
#   bash experimentos/28-carrona/lanza.sh [hilos] [segundos]
# Pasados esos segundos no empieza otra serie (6000 si no se dice). Va en dos tandas con la misma lista: la segunda
# salta lo que ya esté hecho y sigue por donde se quedó la primera.
# Cada semilla deja su JSON en CRUDOS y no se repite si ya está: se puede cortar y volver a lanzar.
# Con HASTA=AAAAMMDDhhmm en el entorno, no empieza ninguna serie después de ese momento.
# El orden es el de importancia: si la tanda llega a su tope, falta lo último.
set -u
[ "${HASTA:-}" = 202612281330 ] && HASTA=202612301330 # la cola estuvo retenida el 27-12; hora límite ampliada por la coordinadora
cd "$(dirname "$0")/../.." || exit 1
export PATH="/opt/homebrew/bin:$PATH"
HILOS="${1:-6}"
PLAZO="${2:-6000}"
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
serie nada                $D fraccionCarrona=0
serie s3                  $D --bifurca $((ANIOS / 2))
serie s1                  $D exponenteCarronero=1
serie s3-cuerpo0          $D cuerpoCarrona=0
serie s3-sin-ataque-igual $D frecuenciaAtaque=0 mortalidad=4.5e-4 fraccionCarrona=0.55
serie s2.5                $D exponenteCarronero=2.5
serie s3-d0.002           $D descomposicion=0.002
serie s3-tarde            $D --enciende 2
serie s2                  $D exponenteCarronero=2
serie s3-sin-ataque       $D frecuenciaAtaque=0 mortalidad=4.5e-4
serie minima              $D exponenteCarronero=1 cuerpoCarrona=0 descomposicion=0.01
serie s3-d0.003           $D descomposicion=0.003
serie s3-mitad            $D fraccionCarrona=0.5
serie s3-d0.01            $D descomposicion=0.01
serie s3-estaciones       $S modoLuz=binaria inclinacion=23.44
serie nada-estaciones     $S modoLuz=binaria inclinacion=23.44 fraccionCarrona=0
serie s2-tarde            $S exponenteCarronero=2 --enciende 2

analiza() { "$NODE" herramientas/carrona-analisis.mjs "$CRUDOS" "$E/resultados" > /dev/null || echo "análisis: ERROR"; }
for s in "${SERIES[@]}"; do
  # La cola mata la tanda al llegar a su tope, y para entonces tiene que estar hecho el informe.
  [ $SECONDS -gt "$PLAZO" ] && { echo "Sin tiempo para $s y las siguientes"; break; }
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
