#!/bin/bash
# Un mundo de las 03:32: simula, resume y borra la genealogía (medio giga). La llama lanza.sh.
#   bash experimentos/comprobaciones-16-19/mundo.sh TABLA SEMILLA     (con R, T y FIN en el entorno)
set -u
t=$1; s=$2; E=experimentos/comprobaciones-16-19; n=t$t-s$s; D=$T/$n
[ -s "$R/mundos/$n-formas.json" ] && { echo "$n: ya estaba"; exit 0; }
dura=$(cat "$T/minutos-mundo" 2>/dev/null || echo 45)
[ "$dura" -ge 35 ] || dura=35 # que un mundo que se apaga pronto no haga creer que los demás son cortos
[ $(( $(date +%s) + dura * 60 )) -le "$FIN" ] || { echo "$n: no cabe en lo que queda de tanda"; exit 0; }
libres=$(df -g "$T" | awk 'NR==2{print $4}')
[ "$libres" -ge 4 ] || { echo "$n: solo quedan $libres GB de disco; no se simula"; exit 0; }
i=$(date +%s); rm -rf "$D"; mkdir -p "$D"
nice -n 5 "$NODO" herramientas/genealogia-cromosoma.mjs --parametros $E/mundo-0332.json --semilla "$s" --anios "${ANIOS_MUNDO:-20}" --muestra 40 \
  --salida "$D" semillaCodigo="$t" 2> "$T/$n.log" || { echo "$n: la simulación ha fallado; ver $T/$n.log"; rm -rf "$D"; exit 0; }
# El análisis ocupa más de un giga de memoria: de uno en uno.
until mkdir "$T/analizando" 2>/dev/null; do sleep 3; done
nice -n 5 "$NODO" herramientas/analizar-genealogia.mjs --entrada "$D" --desde 10 --arbol 0 --json "$D/a.json" > "$D/a.txt" 2>> "$T/$n.log" \
  && "$NODO" $E/resume.mjs "$D" "$D/m.json" "$D/m.br" 2>> "$T/$n.log"
ok=$?; rmdir "$T/analizando"
if [ $ok -eq 0 ]; then
  mv "$D/a.json" "$R/mundos/$n.json"; mv "$D/a.txt" "$R/mundos/$n.txt"; mv "$D/m.br" "$R/mundos/$n-crudo.br"; mv "$D/m.json" "$R/mundos/$n-formas.json" # este, el último: dice que está entero
  m=$(( ($(date +%s) - i) / 60 + 1 )); echo "$(date '+%d-%m %H:%M') $n: hecho en $m min"
  "$NODO" $E/analisis.mjs "$R" > "$T/informe-$n" && mv "$T/informe-$n" "$R/informe.txt" # tras cada mundo, por si la tanda se corta
  [ "$m" -gt "$(cat "$T/minutos-mundo" 2>/dev/null || echo 0)" ] && echo "$m" > "$T/minutos-mundo"
else echo "$n: el análisis ha fallado; ver $T/$n.log"; fi
rm -rf "$D"
