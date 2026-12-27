# Traspaso: experimento 22 (crías baratas o caras según la latitud)

**Estado (27-12-2026):** terminado y documentado en la rama `experimento-22`, con `origin/main` (`f81d212`) juntado.
**Sin fusionar en `main` ni subir:** la revisión de conclusiones pidió seis correcciones de texto, ya hechas; falta su segunda pasada.

**Lo que no está claro:** con noches de 50 ciclos la reserva por latitud no pasa el criterio; con días de 10 ciclos hay columnas en déficit de luz y no se sabe si causan la diferencia.

- Ficha, criterios y resultados: `experimentos/22-crias-baratas-o-caras/EXPERIMENTO.md`.
- Herramientas: `herramientas/crias.mjs` (simula), `resumen-crias.mjs` (criterios), `posterior-crias.mjs` (análisis
  posteriores y gráficas), `corridas-crias.mjs` (lectura). Ninguna regla nueva en el motor.

**Siguiente paso:** segunda pasada del revisor; después, fusión (turno con `cola.sh --tomar-fusion exp22`,
`git push origin HEAD:main`). Al fusionar con enlaces-url, mirar el aviso M3 de `notas/jornada-2026-12-26/ensayo-fusion.md`
(la ficha del 22 ya no tiene los mismos parámetros que la del 1, así que debería desaparecer).
