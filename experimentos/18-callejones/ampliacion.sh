#!/bin/bash
# Ampliación del experimento 18: corridas de 100 años (ver «Ampliación» en EXPERIMENTO.md).
#   bash experimentos/18-callejones/ampliacion.sh [HILOS] [MINUTOS]      desde la raíz del repositorio
# Bloques por orden de importancia, con semillas completas en cada uno. Los hechos se saltan. Antes de cada bloque
# se comprueba que cabe en MINUTOS (por defecto, 140); si no, se para. Tras cada bloque se rehace el informe.
# El código se copia al empezar a una carpeta temporal: así se puede fusionar en la rama con esto en marcha.
# Esa carpeta (/tmp/exp18-codigo.…, menos de 2 MB) se queda ahí; la borra el sistema.
set -u
HILOS=${1:-6}; TOPE=$(( ${2:-140} * 60 ))
R=$PWD/experimentos/18-callejones/resultados; mkdir -p "$R"
T=$(mktemp -d /tmp/exp18-codigo.XXXXXX) || exit 1
git archive HEAD package.json js herramientas experimentos/18-callejones/parametros.json | tar -x -C "$T" || exit 1
echo "código del commit $(git rev-parse --short HEAD), copiado en $T"
cd "$T" || exit 1
bloque() { # nombre, minutos que se le calculan (con margen), argumentos de la herramienta
  local n=$1 min=$2; shift 2
  [ -s "$R/$n.txt" ] && { echo "$n: ya estaba"; return 0; }
  if [ $(( SECONDS + min * 60 )) -gt "$TOPE" ]; then echo "$n: no cabe ($(( SECONDS / 60 )) min gastados); se para aquí"; return 1; fi
  local inicio=$SECONDS
  echo "$(date '+%d-%m %H:%M:%S') empieza $n"
  nice -n 5 node herramientas/callejones.mjs --parametros experimentos/18-callejones/parametros.json --hilos "$HILOS" --anios 100 "$@" \
    --salida "$R/$n.csv.parcial" > "$R/$n.txt.parcial" || { echo "$n: ha fallado"; return 1; }
  mv "$R/$n.csv.parcial" "$R/$n.csv" && gzip -9 -f "$R/$n.csv" && mv "$R/$n.txt.parcial" "$R/$n.txt"
  echo "$(date '+%d-%m %H:%M:%S') acaba $n · $(( (SECONDS - inicio) / 60 )) min"
  node herramientas/callejones-ampliacion.mjs "$R" > "$R/ampliacion.txt.parcial" && mv "$R/ampliacion.txt.parcial" "$R/ampliacion.txt"
}
bloque amp-tabla-2-a 24 --historias pegado --reglas mejor --semillas 21,22,23,24,25,26,27,28,29,30,31,32 semillaCodigo=2 &&
bloque amp-tabla-2-b 24 --historias pegado --reglas mejor --semillas 33,34,35,36,37,38,39,40,41,42,43,44 semillaCodigo=2 &&
bloque amp-d12-a 47 --distancia 12 --semillas 1,2,3,4,5,6 &&
bloque amp-d12-b 47 --distancia 12 --semillas 7,8,9,10,11,12
