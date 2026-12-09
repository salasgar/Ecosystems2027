#!/bin/zsh
# Ejecutar desde esta carpeta.
# uso: run.sh  -> lanza todas las variantes, 8 semillas, 400000 ciclos, 6 en paralelo
cd "$(dirname "$0")"
C=400000
job() { nombre=$1; semilla=$2; shift 2; env "$@" node sim.mjs $C $semilla > salida/$nombre.s$semilla.txt }
{
for s in 1 2 3 4 5 6 7 8; do
 echo "A $s"
 echo "Av $s VFIJO=0.3"
 echo "B $s VFIJO=0.3 AGOT=0 F=10 KCAP=400"
 echo "C $s BLOQ_MOV=0"
 echo "Cv $s VFIJO=0.3 BLOQ_MOV=0"
 echo "C2v $s VFIJO=0.3 BLOQ_MOV=0 BLOQ_CRIA=0"
 echo "BCv $s VFIJO=0.3 AGOT=0 F=10 KCAP=400 BLOQ_MOV=0"
done
} | xargs -P 6 -L 1 zsh -c 'n=$0; s=$1; shift; env "$@" node sim.mjs 400000 $s > salida/$n.s$s.txt'
