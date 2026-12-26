#!/bin/bash
export PATH=/opt/homebrew/bin:$PATH; cd "$(dirname "$0")"
R="mortalidad=0.001 ganancia=12"
lista() { for s in 1 2 3; do
  echo "mu10 $s costeLetra=0 $R mutacionLongitud=0.1 mutacionLetra=0.0005"
  echo "mu05 $s costeLetra=0 $R mutacionLongitud=0.05 mutacionLetra=0.0005"
  echo "mu02 $s costeLetra=0 $R mutacionLongitud=0.02 mutacionLetra=0.0005"
  echo "mu10-cara $s costeLetra=0.01 $R mutacionLongitud=0.1 mutacionLetra=0.0005"
  echo "mu10-luz $s costeLetra=0 $R mutacionLongitud=0.1 mutacionLetra=0.0005 ataqueCromosoma=no movilidadCromosoma=no reproduccionCromosoma=no"
  echo "mu10-letra5 $s costeLetra=0 $R mutacionLongitud=0.1 mutacionLetra=0.005"
done; }
lista | xargs -P 3 -L 1 bash -c 'n=$0; s=$1; shift; nice -n 10 perl -e "alarm shift; exec @ARGV" 300 node piloto.mjs $n 240 $s "$@" maxGen=2000'
echo FIN
