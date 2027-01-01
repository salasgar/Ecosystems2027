# Pendiente: repetir las corridas del experimento 19 con la regla nueva

Estado: **CERRADO.** Juan Luis dio el visto bueno a la regla nueva el 2027-01-01 y ese día se fusionó en `main`, con los resultados. Lo de abajo queda como registro.

Antes: **SIMULADAS** (30-12-2026) **Y ANALIZADAS** el 2026-12-31 por la sesión «Simulaciones adicionales». Resultados, ficha, `descripcion.html` y `HALLAZGOS.md`, en el worktree `mutacion-longitud-por-ciclo`, **sin commit**: falta el visto bueno de Juan Luis para la regla nueva. Antes: **VUELTAS A ENCOLAR** el 2026-12-29 a las 18:24 por la sesión «Simulaciones adicionales», a petición de Juan Luis: el Mac se reinició ese día a las 08:33 y se perdió la cola sin que hubieran empezado. Mismas órdenes, con `nice -n 10` delante. Antes: encoladas el 2026-12-26 a las 23:10 por la sesión coordinadora de la jornada autónoma («Trabajo autónomo con subagentes y experimentos»): tandas `exp19-por-ciclo` y `exp19-por-ciclo-120` (esta, con la misma orden metida en `notas/jornada-2026-12-26/exp19-por-ciclo-120.sh`), las últimas de la cola (detrás de todo, también de las de biodiversidad). No volver a lanzarlas. Las predicciones de la ficha las escribe esa sesión antes de que empiecen, y también hará lo de «Al acabar» (sin commit ni fusión hasta el visto bueno de Juan Luis). · Pedido por Juan Luis el 2026-12-26 por la noche: que las lance otra sesión cuando el
Mac esté desocupado. Quien las coja, que cambie esta línea (sesión, fecha y hora) para que no se lancen dos veces.

## Qué cambia

La longitud del cromosoma muta ahora con `mutacionLongitudCiclo`: en cada ciclo, cada organismo vivo tiene esa
probabilidad (0,0002) de ganar o perder una letra, tenga las que tenga. Todos los resultados del 19 son de la
regla antigua (`mutacionLongitud`: al nacer y por letra).

## Dónde está el código

Worktree `/Users/salasgar/Documents/git/Ecosystems2027/.claude/worktrees/mutacion-longitud-por-ciclo`, rama
`mutacion-longitud-por-ciclo`, que sale de `3cd49dd`. 492 tests en verde.

**Los cambios están SIN COMMIT: no borrar ese worktree ni descartar sus cambios.** El commit, la fusión en `main` y
la subida esperan el visto bueno de Juan Luis; este encargo es solo de las corridas.

## Cuándo

Con el Mac libre: detrás de la cola de la jornada (`bash notas/jornada-2026-12-26/cola.sh --estado`), que está llena
hasta el lunes 28. No adelantarlas. Con el Mac libre y 6 hilos, las equivalentes de la regla antigua tardaron unos 55 minutos cada tanda.

## Antes de lanzar

Escribir en la ficha (`experimentos/19-longitud-del-cromosoma/EXPERIMENTO.md` del worktree) las predicciones para la
regla nueva. El criterio de longitud óptima y las medidas son los que ya hay. Una idea por comprobar: ahora un cromosoma
largo no muta más que uno corto, así que las letras de más protegen a los genes, y podría salir más largo que antes.

## Órdenes

Desde la raíz del worktree. Son reanudables: saltan las series terminadas. No tocan los resultados antiguos.

    COLA=/Users/salasgar/Documents/git/Ecosystems2027/notas/jornada-2026-12-26/cola.sh
    X=experimentos/19-longitud-del-cromosoma

    # 13 series de 40 años, semillas 1 a 6
    bash $COLA exp19-por-ciclo 110 -- env PARAMETROS=parametros.json SALIDA=$X/resultados-por-ciclo \
      bash herramientas/series-longitud.sh 6

    # 4 series de 120 años
    bash $COLA exp19-por-ciclo-120 110 -- env PARAMETROS=parametros.json SALIDA=$X/resultados-por-ciclo-120 \
      ANIOS=120 TOPE=7200 SOLAS="base desde-20 desde-80 solo-luz" bash herramientas/series-longitud.sh 6

Si la cola ya no existe, lo mismo desde `env`, con `caffeinate -i` delante.

## Al acabar

1. Tablas y gráficas, en carpetas propias para no pisar las antiguas:
   `node herramientas/comparar-longitud.mjs $X/resultados-por-ciclo $X/imagenes-por-ciclo` (y lo mismo con `-120`).
2. Comparar con la regla antigua y revisar uno a uno los hallazgos 19.1 a 19.5. Leer antes el apartado del 19 de
   `notas/jornada-2026-12-26/auditoria-hallazgos-16-17-19.md`: dice cuáles van justos y qué control falta en el 19.5
   (`toxicos=2 costeToxico=0`, unos 4 minutos más).
3. Actualizar la ficha, `descripcion.html` y `HALLAZGOS.md` (los tres avisan ahora de que los resultados son de la regla
   antigua) y contárselo a Juan Luis.

## Al fusionar, cuando él lo diga

`main` ya va por delante (`7f2bdde`) y trae `js/ui/visibles.js`, que decide qué parámetros se ven. Hay que añadirle
`mutacionLongitudCiclo` y contar con ella en `longitudMaxima` y en el color `letras`, que solo miran `mutacionLongitud`.
