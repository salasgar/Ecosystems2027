#!/bin/bash
export PATH=/opt/homebrew/bin:$PATH; cd "$(dirname "$0")"
M="mutacionLongitud=0.05 mutacionLetra=0.0005"
lista() { for s in 1 2 3; do
  echo "c001 300 $s costeLetra=0.001 mortalidad=0.001 ganancia=12 $M maxGen=2000"
  echo "c005 300 $s costeLetra=0.005 mortalidad=0.001 ganancia=12 $M maxGen=2000"
  echo "c010 300 $s costeLetra=0.01 mortalidad=0.001 ganancia=12 $M maxGen=2000"
  echo "letra5 300 $s costeLetra=0 mortalidad=0.001 ganancia=12 mutacionLongitud=0.05 mutacionLetra=0.005 maxGen=2000"
  echo "luz6 300 $s costeLetra=0 mortalidad=0.001 ganancia=6 $M maxGen=2000"
done
for s in 1 2 3; do echo "grande 1500 $s costeLetra=0 mortalidad=0.001 ganancia=12 $M columnas=64 filas=32 longitudMaxima=2000 maxGen=5000"; done; }
lista | xargs -P 3 -L 1 bash -c 'n=$0; t=$1; s=$2; shift 2; nice -n 10 perl -e "alarm shift; exec @ARGV" $((t+60)) node piloto.mjs $n $t $s "$@"'
echo FIN
