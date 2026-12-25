#!/bin/zsh
# corre.sh nombre semillas años segundos_max clave=valor…   (una tanda de parejas, con parada por tiempo)
export PATH=/opt/homebrew/bin:$PATH
S=/private/tmp/claude-501/s/147833436171/scratchpad
n=$1; sem=$2; a=$3; lim=$4; shift 4
cd $S/motor
[[ -s $S/cal/$n.txt ]] && { echo "ya $n"; exit 0; }
ini=$SECONDS
perl -e 'my $t=shift; my $p=fork; if(!$p){setpgrp(0,0); exec @ARGV or exit 127} $SIG{ALRM}=sub{kill "KILL",-$p; waitpid $p,0; exit 142}; $SIG{TERM}=$SIG{INT}=sub{kill "KILL",-$p; exit 143}; alarm $t; waitpid $p,0; exit($?>>8)' $lim \
 node herramientas/cadena.mjs --parametros experimentos/04-depredadores/parametros.json --semillas $sem --anios $a --censo-dias 10 \
 --pareja-anio 0 --pareja-densidad 0.01 --hilos 6 densidadCarnivoros=0 "$@" --salida $S/cal/$n.csv > $S/cal/$n.tmp 2> $S/cal/$n.err
r=$?
[[ $r -eq 0 ]] && mv $S/cal/$n.tmp $S/cal/$n.txt
echo "$n: salida $r, $((SECONDS-ini)) s"
