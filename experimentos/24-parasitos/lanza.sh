#!/bin/bash
# Series del experimento 24 (parásitos con un hospedador modelo). Desde la raíz del repositorio:
#   bash experimentos/24-parasitos/lanza.sh [hilos]
# Cada semilla deja su JSON en CRUDOS y no se repite si ya está: se puede cortar y volver a lanzar.
set -u
cd "$(dirname "$0")/../.." || exit 1
export PATH="/opt/homebrew/bin:$PATH"
HILOS="${1:-6}"
E=experimentos/24-parasitos
CRUDOS="${CRUDOS:-/tmp/eco-cola/exp24-crudos}"
trap 'echo Cortado; exit 130' INT TERM

serie() { # nombre semillas años parámetros…
  local n="$1" s="$2" a="$3"; shift 3
  nice -n 5 node herramientas/parasitos.mjs --parametros "$E/parametros.json" --serie "$n" --salida "$CRUDOS" \
    --hilos "$HILOS" --semillas "$s" --anios "$a" "$@" || echo "$n: ERROR"
}
# Semillas: la 1 y las de 101 en adelante se gastaron en pilotos. Valen las que acaban el arranque antes del año 4
# (herramientas/parasitos.mjs --arranque 4) con la mortalidad de su serie.
D=2,3,4,5,6,7,8,9,10,11,12,13 # las tres series que deciden
O=2,3,4,5,6,7,8,9
S=2,3,4,5,6,9
POCO="roboInicialMin=0.001 roboInicialMax=0.001"

# 1. Principal, con sus dos controles.
serie sin $D 50 parasitosIniciales=0
serie todos $D 50 umbralInfeccion=1
# Con --tras 0 siguen hasta el año 50 aunque se extingan los parásitos: escapar de ellos también puede dejar diversidad.
serie u0.2 $D 50 --tras 0 umbralInfeccion=0.2
# 2. Parásitos que no evolucionan, y los demás umbrales.
serie u0.2-fijo $O 50 umbralInfeccion=0.2 mutacionModelo=0
serie u0.1 $O 50 --tras 0 umbralInfeccion=0.1
for u in 0.15 0.3 0.05; do serie u$u $O 50 umbralInfeccion=$u; done
# 3. Virulencia.
serie todos-poco $S 30 umbralInfeccion=1 $POCO
serie todos-m0.25 $S 50 umbralInfeccion=1 mortalidad=2.5e-5 # 50 años: tiene cuatro veces menos generaciones
serie todos-m4 $S 30 umbralInfeccion=1 mortalidad=4e-4
serie todos-m0.5 $S 30 umbralInfeccion=1 mortalidad=5e-5
serie todos-m2 $S 30 umbralInfeccion=1 mortalidad=2e-4
# 4. Alcance del contagio.
serie todos-poco-r2 $S 30 umbralInfeccion=1 radioContagio=2 $POCO
serie todos-poco-r4 $S 30 umbralInfeccion=1 radioContagio=4 $POCO
serie todos-poco-tablero $S 30 umbralInfeccion=1 radioContagio=32 $POCO
serie todos-r4 $S 30 umbralInfeccion=1 radioContagio=4
serie u0.2-r2 $S 50 umbralInfeccion=0.2 radioContagio=2
# 5. Otras.
serie todos-mucho $S 30 umbralInfeccion=1 roboInicialMin=0.01 roboInicialMax=0.01
serie todos-constante $S 30 umbralInfeccion=1 modoLuz=uniforme
serie todos-cantidad $S 30 umbralInfeccion=1 tipoRobo=cantidad roboInicialMin=0.05 roboInicialMax=2
serie u0.2-m0.25 $S 30 umbralInfeccion=0.2 mortalidad=2.5e-5
serie u0.2-m4 $S 30 umbralInfeccion=0.2 mortalidad=4e-4
serie u0.1-muta $O 50 umbralInfeccion=0.1 mutacionModelo=0.002
# 6. Tablero cuatro veces mayor.
G="columnas=128 filas=64 poblacionArranque=500 parasitosIniciales"
serie grande-sin 2,3,4 30 $G=0
serie grande-u0.2 2,3,4 30 $G=400 umbralInfeccion=0.2

node herramientas/parasitos-analisis.mjs "$CRUDOS" "$E/resultados" > /dev/null || echo "análisis: ERROR"
# Los JSON por semilla, en un solo archivo junto a la ficha (no va a git): /tmp se borra al reiniciar.
tar -czf "$E/crudos.tar.gz" -C "$CRUDOS" --exclude '*.eco' . && ls -la "$E/crudos.tar.gz"
