#!/bin/bash
# Reordena los turnos que ESPERAN en la cola (no toca el primero, que está en marcha o a punto).
#   bash reordenar-cola.sh prioridades.txt
# prioridades.txt: un nombre de tanda por línea, de más a menos urgente. Una línea «---» marca dónde van
# las tandas en espera que no estén en la lista (si no hay «---», van al final).
# Cómo lo hace: apunta de cada turno su carpeta (lsof), su tope y su orden (última línea ENTRA del
# registro), mata los turnos en espera (cola.sh borra su turno al morir) y los vuelve a encolar en el
# orden pedido. Solo para tandas de esta jornada; las órdenes no pueden llevar espacios dentro de un argumento.
set -u
D=/tmp/eco-cola; C="$(cd "$(dirname "$0")" && pwd)/cola.sh"; lista="${1:?falta el archivo de prioridades}"
tmp=$(mktemp -d)
ls "$D/turnos" | sort | tail -n +2 > "$tmp/espera"
[ -s "$tmp/espera" ] || { echo "No hay turnos en espera."; exit 0; }
while read -r t; do
  pid=$(cat "$D/turnos/$t"); nombre="${t#*-*-}"
  dir=$(lsof -a -p "$pid" -d cwd -Fn 2>/dev/null | sed -n 's/^n//p')
  linea=$(grep -F "ENTRA  $nombre (tope " "$D/registro.txt" | tail -1)
  min=$(echo "$linea" | sed -E 's/.*\(tope ([0-9]+) min\).*/\1/'); orden="${linea#*· }"
  [ -n "$dir" ] && [ -n "$min" ] && [ -n "$orden" ] || { echo "No sé reponer $nombre (pid $pid): no toco nada."; exit 1; }
  printf '%s\t%s\t%s\t%s\t%s\n' "$nombre" "$pid" "$dir" "$min" "$orden" >> "$tmp/datos"
done < "$tmp/espera"
# orden final
: > "$tmp/final"; : > "$tmp/despues"; destino="$tmp/final"
while read -r n; do
  [ "$n" = "---" ] && { destino="$tmp/despues"; continue; }
  [ -n "$n" ] && cut -f1 "$tmp/datos" | grep -qxF "$n" && echo "$n" >> "$destino"
done < "$lista"
cut -f1 "$tmp/datos" | while read -r n; do grep -qxF "$n" "$tmp/final" "$tmp/despues" || echo "$n" >> "$tmp/final"; done
cat "$tmp/despues" >> "$tmp/final"
echo "$(date '+%d-%m %H:%M:%S') REORDENA la cola: $(tr '\n' ' ' < "$tmp/final")" >> "$D/registro.txt"
cut -f2 "$tmp/datos" | xargs kill 2>/dev/null; sleep 3
while read -r n; do
  IFS=$'\t' read -r nombre pid dir min orden < <(grep -P "^\Q$n\E\t" "$tmp/datos" 2>/dev/null || awk -F'\t' -v n="$n" '$1==n' "$tmp/datos")
  ( cd "$dir" && bash "$C" "$nombre" "$min" -- $orden ); sleep 2
done < "$tmp/final"
sleep 2; ls "$D/turnos"; rm -rf "$tmp"
