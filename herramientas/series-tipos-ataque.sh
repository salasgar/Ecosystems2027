#!/bin/bash
# Series del experimento 8 con 1, 2, 3 y 4 tipos de ataque (órdenes 18 a 20 de la ficha,
# «Corridas de los tipos de ataque»). Doce series de 100 años con las semillas 1 a 6.
#
#   bash herramientas/series-tipos-ataque.sh [hilos]          (6 por defecto)
#
# Va de una en una y, dentro de cada una, reparte las semillas entre los hilos. Se puede
# cortar (Ctrl+C) y volver a lanzar: las terminadas se saltan. Cada serie tiene un tope de
# 3 horas; si lo pasa, se corta, se dice y se sigue con la siguiente. Mientras corre, el Mac
# no se duerme. El avance (una línea por semilla y año) queda en resultados/tipos/NOMBRE.log,
# que no se guarda en git.
#
# Para probar el lote entero en miniatura: ANIOS=0.3 SALIDA=/ruta/de/prueba bash …
set -u
cd "$(dirname "$0")/.." || exit 1
export PATH="/opt/homebrew/bin:$PATH"
HILOS="${1:-6}"
P=experimentos/08-cromosoma-circular/capacidades/parametros.json
R="${SALIDA:-experimentos/08-cromosoma-circular/resultados/tipos}"
ANIOS="${ANIOS:-100}"
TOPE=10800
mkdir -p "$R"

serie() {
  local nombre="$1"; shift
  if [ -s "$R/$nombre.json" ]; then echo "$nombre: ya estaba"; return; fi
  echo "$(date '+%H:%M') $nombre: empieza"
  if caffeinate -i perl -e 'alarm shift; exec @ARGV' "$TOPE" node herramientas/cromosoma-capacidades.mjs \
      --parametros "$P" --hilos "$HILOS" --semillas 1,2,3,4,5,6 --anios "$ANIOS" --armas 1 --cadaCsv 20 \
      --salida "$R/$nombre.csv.parcial" --resumenes "$R/$nombre.json.parcial" \
      mutacionLetra=0.005 "$@" > "$R/$nombre.txt.parcial" 2> "$R/$nombre.log"; then
    # El .json va el último: es el que dice que la serie está entera.
    mv "$R/$nombre.txt.parcial" "$R/$nombre.txt" && mv "$R/$nombre.csv.parcial" "$R/$nombre.csv" \
      && mv "$R/$nombre.json.parcial" "$R/$nombre.json"
    echo "$(date '+%H:%M') $nombre: terminada"
  else
    echo "$(date '+%H:%M') $nombre: NO ha terminado (tope de tiempo o error; ver $R/$nombre.log)"
  fi
}

trap 'echo "Cortado. Al volver a lanzarlo se saltan las terminadas."; exit 130' INT TERM

# 18. Los tipos de ataque, con sitio justo (150 letras) y de sobra (300).
for L in 150 300; do
  for T in 1 2 3 4; do serie "L$L-t$T" longitudCromosoma=$L tiposAtaqueCromosoma=$T; done
done
# 19. Control: los códigos están, pero nadie ataca. Vale para 1, 2, 3 y 4 tipos.
for L in 150 300; do serie "L$L-control" longitudCromosoma=$L tiposAtaqueCromosoma=4 frecuenciaAtaque=0; done
# 20. La otra regla: se ataca con el ataque que más ventaja da contra esa presa.
for L in 150 300; do serie "L$L-t4-mejor" longitudCromosoma=$L tiposAtaqueCromosoma=4 usoAtaques=mejor; done

echo; node herramientas/comparar-tipos-ataque.mjs "$R"
