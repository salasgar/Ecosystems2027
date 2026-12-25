#!/bin/zsh
# Experimento 4, fase 5 (robustez): 4 puntos por parejas, T = 50 años, tablero de 128 × 64,
# semillas 241 en adelante. Plan aprobado por Juan Luis el 2026-12-25 (ver EXPERIMENTO.md).
# Uso, desde la raíz del repositorio: zsh experimentos/04-depredadores/resultados/robustez/lanza.sh
#
# - Usa una copia congelada del motor (el commit de abajo), para que los cambios que hagan
#   otras sesiones en el árbol no se mezclen a mitad de lote.
# - Paradas: 50 años por rama o quedarse sin animales; 90 minutos por tanda (se mata el
#   proceso); y pasadas 9 horas no se empieza ninguna tanda más.
# - Si se corta, al relanzarlo se salta las tandas ya hechas.
export PATH=/opt/homebrew/bin:$PATH
COMMIT=a0b8be5
TOPE_TANDA=5400
TOPE_TOTAL=32400
RAIZ=$PWD
D=$RAIZ/experimentos/04-depredadores/resultados/robustez
P=experimentos/04-depredadores/parametros.json
[[ -d $D ]] || { echo "Hay que lanzarlo desde la raíz del repositorio"; exit 1; }
MOTOR=$(mktemp -d) || exit 1
trap 'rm -rf $MOTOR' EXIT
git archive $COMMIT js herramientas package.json $P | tar -x -C $MOTOR || exit 1
cd $MOTOR

con_tope() { # con_tope segundos orden…  (macOS no trae timeout)
  perl -e 'my $t=shift; my $p=fork; if(!$p){setpgrp(0,0); exec @ARGV or exit 127}
    $SIG{ALRM}=sub{kill "KILL",-$p; waitpid $p,0; exit 142};
    $SIG{TERM}=$SIG{INT}=$SIG{HUP}=sub{kill "KILL",-$p; waitpid $p,0; exit 143};
    alarm $t; waitpid $p,0; exit($? & 127 ? 1 : $?>>8)' "$@"
}

punto() { # punto nombre parejas clave=valor…
  local nombre=$1 parejas=$2; shift 2
  mkdir -p $D/$nombre
  local a b f r ini
  for ((a = 241; a < 241 + parejas; a += 6)); do
    b=$((a + 5 < 240 + parejas ? a + 5 : 240 + parejas))
    f=$D/$nombre/s$a-$b
    [[ -s $f.txt && -s $f.csv.gz ]] && { echo "ya hecha $nombre $a-$b"; continue; }
    ((SECONDS > TOPE_TOTAL)) && { echo "TOPE TOTAL: no se empieza $nombre $a-$b"; continue; }
    ini=$SECONDS
    con_tope $TOPE_TANDA node herramientas/cadena.mjs --parametros $P --semillas $(seq -s, $a $b | sed 's/,$//') \
      --anios 50 --censo-dias 10 --pareja-anio 0 --pareja-densidad 0.01 --hilos 6 densidadCarnivoros=0 "$@" \
      --salida $f.csv > $f.tmp 2> $f.err
    r=$?
    if ((r == 0)) && [[ -s $f.csv ]]; then
      gzip -9 -f $f.csv && mv $f.tmp $f.txt && rm -f $f.err
      echo "hecha $nombre $a-$b · $((SECONDS - ini)) s · $(date +%H:%M)"
    else
      echo "FALLO $nombre $a-$b · salida $r · $((SECONDS - ini)) s · $(date +%H:%M)"
    fi
  done
}

punto dia-noche-luz3.6 40 modoLuz=binaria ganancia=3.6
punto estaciones45-luz2.4 40 modoLuz=binaria inclinacion=45
punto carnivoros-100 20 eficienciaCarnivoro=1
punto luz4.8 20 ganancia=4.8
echo "fin $(date +%H:%M)"
