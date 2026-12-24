#!/bin/zsh
# Barrido del tablero grande con reposición en el arranque (semillas de calibración 101-106).
# Uso: zsh barrido.sh   (desde la raíz del repositorio)
D=experimentos/04-depredadores/resultados/calibracion-arranque
for mc in 0.4 0.5 0.6 0.7; do
  for ca in 0.1 0.5; do
    node herramientas/cadena.mjs --parametros $D/base.json --semillas 101,102,103,104,105,106 \
      --anios 3 --censo-dias 2 --pareja-anio 0 --pareja-densidad 0.01 --hilos 6 \
      mantenimientoCarnivoro=$mc costeAtaque=$ca \
      --salida $D/mc${mc}_ca${ca}.csv > $D/mc${mc}_ca${ca}.txt 2> /dev/null
    echo "hecho mc=$mc ca=$ca $(date +%H:%M)"
  done
done
