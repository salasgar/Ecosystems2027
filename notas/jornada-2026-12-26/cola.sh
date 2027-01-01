#!/bin/bash
# Cola única de simulaciones de la jornada autónoma del 2026-12-26 (Juan Luis fuera todo el día).
# El Mac tiene 8 núcleos y 8 GB: las simulaciones largas van DE UNA EN UNA, por orden de llegada.
#
#   bash cola.sh NOMBRE MINUTOS_MAX -- ORDEN [ARGUMENTOS…]     tanda larga: se suelta, espera su turno y la ejecuta
#                                                              (la orden vuelve en el acto; no hace falta nohup ni &)
#   bash cola.sh --prueba SEGUNDOS_MAX -- ORDEN [ARGUMENTOS…]  prueba corta (≤ 120 s, 1 hilo): se ejecuta ya
#   bash cola.sh --estado                                      quién espera y qué hay en marcha
#   bash cola.sh --tomar-fusion NOMBRE | --soltar-fusion NOMBRE   turno para fusionar en main y subir
#
# Tanda larga:
#   - Se ejecuta con el directorio de trabajo desde el que se llama. Al pasar MINUTOS_MAX se mata el grupo entero.
#   - Antes de empezar cede el paso a las simulaciones de OTRAS sesiones: espera a que no haya ninguna
#     «node …herramientas/….mjs» en marcha ni ningún «esperar-mac-libre.sh» aguardando (esos lotes llevan
#     horas esperando y caducan a las 12 horas), durante 90 s seguidos.
#   - Deja una línea al entrar, al empezar y al acabar en /tmp/eco-cola/registro.txt.
# Prueba corta:
#   - Para probar una herramienta mientras otros esperan. La orden tiene que ser «node herramientas/x.mjs …»
#     lanzada desde la raíz del worktree: se ejecuta a través de un enlace para que los lotes ajenos que
#     esperan «Mac libre» no la cuenten como simulación y no se les reinicie la espera de 10 minutos.
#   - NUNCA lances «node herramientas/….mjs» directamente, ni siquiera un segundo: usa esto.
set -u
D=/tmp/eco-cola; mkdir -p "$D/turnos"
PATRON='^([^ ]*/)?node .*herramientas/[^ ]*\.mjs'
reg() { echo "$(date '+%d-%m %H:%M:%S') $*" >> "$D/registro.txt"; }
sims() { ps -axo command= | grep -E "$PATRON" | grep -vcE 'servidor|servir'; }
esperando() { ps -axo command= | grep -cE '^(/bin/)?bash [^ ]*esperar-mac-libre\.sh'; }

case "${1:-}" in
  --estado)
    echo "== turnos (el primero es el que está en marcha o a punto):"; ls "$D/turnos" 2>/dev/null
    echo "== simulaciones en marcha: $(sims) · lotes ajenos esperando: $(esperando)"
    ps -axo pid=,etime=,command= | grep -E "node .*herramientas/[^ ]*\.mjs|esperar-mac-libre" | grep -v grep | cut -c1-230
    echo "== fusión: $(cat "$D/fusion.lock/quien" 2>/dev/null || echo libre)"
    echo "== últimas líneas del registro:"; tail -12 "$D/registro.txt" 2>/dev/null; exit 0;;
  --tomar-fusion)
    n="${2:?falta el nombre}"
    if mkdir "$D/fusion.lock" 2>/dev/null; then echo "$n $(date '+%d-%m %H:%M')" > "$D/fusion.lock/quien"; reg "FUSION tomada por $n"; echo "tuyo"; exit 0; fi
    # un turno de fusión de más de 60 minutos se da por abandonado
    if [ -n "$(find "$D/fusion.lock" -maxdepth 0 -mmin +60 2>/dev/null)" ]; then
      reg "FUSION caducada ($(cat "$D/fusion.lock/quien" 2>/dev/null)); la toma $n"; echo "$n $(date '+%d-%m %H:%M')" > "$D/fusion.lock/quien"; touch "$D/fusion.lock"; echo "tuyo"; exit 0; fi
    echo "ocupado por: $(cat "$D/fusion.lock/quien" 2>/dev/null). Espera 2 minutos y vuelve a intentarlo."; exit 1;;
  --soltar-fusion)
    n="${2:?falta el nombre}"; rm -rf "$D/fusion.lock"; reg "FUSION soltada por $n"; echo "soltado"; exit 0;;
  --prueba)
    seg="${2:?faltan los segundos}"; [ "${3:-}" = "--" ] || { echo "uso: cola.sh --prueba SEGUNDOS -- node herramientas/x.mjs …"; exit 2; }
    shift 3
    [ "$seg" -le 120 ] || { echo "Una prueba dura 120 s como mucho; lo más largo va por la cola."; exit 2; }
    [ "${1:-}" = "node" ] || { echo "La prueba tiene que empezar por «node herramientas/….mjs»."; exit 2; }
    guion="${2:?falta el guion}"; shift 2
    case "$guion" in herramientas/*) ;; *) echo "El guion tiene que ser herramientas/….mjs, relativo a la raíz del worktree."; exit 2;; esac
    enlace="$D/h-$(pwd | cksum | cut -d' ' -f1)"; [ -e "$enlace" ] || ln -s "$(pwd)/herramientas" "$enlace"
    exec perl -e 'alarm shift; exec @ARGV or die "no se pudo ejecutar: $!"' "$seg" /opt/homebrew/bin/node "$enlace/${guion#herramientas/}" "$@";;
esac

nombre="${1:?falta el nombre}"; minutos="${2:?faltan los minutos}"; [ "${3:-}" = "--" ] || { echo "uso: cola.sh NOMBRE MINUTOS -- ORDEN …"; exit 2; }
shift 3; [ $# -gt 0 ] || { echo "Falta la orden."; exit 2; }
export PATH=/opt/homebrew/bin:$PATH
# Soltarse de quien llama (añadido el 26-12 a las 20:45: se cerró VS Code y murió la cola entera, con la
# tanda que corría y los caffeinate). El turno pasa a un proceso con sesión propia e hijo de launchd, que
# sobrevive al editor y a la sesión de Claude. Por eso esta orden VUELVE EN EL ACTO: la tanda sigue sola.
# Si la salida no va a un archivo, se guarda en /tmp/eco-cola/salida-NOMBRE.txt.
if [ -z "${ECO_COLA_SUELTA:-}" ]; then
  export ECO_COLA_SUELTA=1
  exec python3 -c '
import os, sys, stat
if os.fork(): os._exit(0)
os.setsid()
if os.fork(): os._exit(0)
def es_archivo(fd):
    try: return stat.S_ISREG(os.fstat(fd).st_mode)
    except OSError: return False
s = os.open("/tmp/eco-cola/salida-%s.txt" % sys.argv[1], os.O_WRONLY | os.O_CREAT | os.O_APPEND, 0o644)
for fd in (1, 2):
    if not es_archivo(fd): os.dup2(s, fd)
os.dup2(os.open("/dev/null", os.O_RDONLY), 0)
os.execv("/bin/bash", ["bash"] + sys.argv[2:])
' "$nombre" "$0" "$nombre" "$minutos" -- "$@"
fi
turno="$D/turnos/$(date +%s)-$$-$nombre"; echo $$ > "$turno"
hijo=""; guardian=""
limpiar() { [ -n "$guardian" ] && kill "$guardian" 2>/dev/null; [ -n "$hijo" ] && kill -TERM -- "-$hijo" 2>/dev/null; rm -f "$turno"; }
trap limpiar EXIT; trap 'exit 143' TERM INT HUP
caffeinate -i -w $$ &
reg "ENTRA  $nombre (tope $minutos min) · $*"

# 1. Mi turno dentro de la cola: soy el primero entre los turnos cuyo proceso sigue vivo.
while :; do
  for t in "$D"/turnos/*; do [ -e "$t" ] || continue; p=$(cat "$t" 2>/dev/null); [ -n "$p" ] && kill -0 "$p" 2>/dev/null || rm -f "$t"; done
  primero=$(ls "$D/turnos" | sort | head -1)
  [ "$D/turnos/$primero" = "$turno" ] && break
  sleep 20
done
# 2. Ceder el paso a los lotes de otras sesiones: 90 s seguidos sin simulaciones ni lotes esperando.
desde=$(date +%s); avisado=0
while :; do
  if [ "$(sims)" -gt 0 ] || [ "$(esperando)" -gt 0 ]; then
    desde=$(date +%s); [ $avisado -eq 0 ] && { reg "CEDE   $nombre: hay simulaciones o lotes de otras sesiones"; avisado=1; }
  fi
  [ $(( $(date +%s) - desde )) -ge 90 ] && break
  sleep 15
done
# 3. Ejecutar, con tope de tiempo para el grupo entero.
reg "EMPIEZA $nombre"; inicio=$(date +%s)
perl -e 'setpgrp(0,0); exec @ARGV or die "no se pudo ejecutar: $!"' "$@" &
hijo=$!
# El tope se multiplica por el porcentaje de $D/factor-tope (100 si no existe): lo sube la coordinadora
# cuando el Mac va saturado por otras sesiones y las tandas tardan el doble, para no matar corridas a medias.
factor=$(cat "$D/factor-tope" 2>/dev/null); case "$factor" in ''|*[!0-9]*) factor=100;; esac
[ "$factor" -ne 100 ] && { minutos=$(( minutos * factor / 100 )); reg "NOTA   $nombre: tope ajustado al $factor % = $minutos min (Mac saturado)"; }
( sleep $((minutos * 60)); echo "$(date '+%d-%m %H:%M:%S') TOPE   $nombre: pasados $minutos min, se mata" >> "$D/registro.txt"; kill -TERM -- "-$hijo" 2>/dev/null; sleep 10; kill -KILL -- "-$hijo" 2>/dev/null ) &
guardian=$!
wait "$hijo"; codigo=$?
kill "$guardian" 2>/dev/null; guardian=""; hijo=""
reg "ACABA  $nombre · código $codigo · $(( ($(date +%s) - inicio) / 60 )) min"
exit $codigo
