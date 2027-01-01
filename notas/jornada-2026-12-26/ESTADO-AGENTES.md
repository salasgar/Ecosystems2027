# Estado de los agentes de la jornada (lo mantiene la sesión coordinadora)

Sirve para la **ronda de vigilancia** (cada media hora) y para retomar tras un corte (límite de tokens de
5 horas, cierre del editor). Estados: `trabajando` (tiene encargo en curso y aún no ha entregado),
`espera:TANDA` (entregó; hay que reanudarlo cuando en `/tmp/eco-cola/registro.txt` salga `ACABA  TANDA`),
`terminado`.
Las horas escritas en las notas de la tabla son aproximadas (alguna va 10-15 minutos adelantada).

> **28-12, 17:30:** `origin/main` está en **`67be694`** desde las 17:29 del 28-12 (experimento 28, carroña, sobre `31f1a3e`; 914/914 pasados por mí; **toca el motor**: `js/motor/carrona.js`, `capacidades.js`, `ciclo.js`, `mundo.js`, `parametros.js`, `serializar.js`, y `app.js`, `mapa.js`, `visibles.js`, `simulador.js`, `capturas.mjs`). Con esto están en `main` las reglas del 26, 28 y 29: quien junte `main` (exp18, compA, compC) repite tests y «apagado = main». Las líneas siguientes quedan como historia.
> **28-12, 17:17:** `origin/main` está en **`31f1a3e`** desde las 17:15 del 28-12 (experimento 29, recursos, sobre `269deda`; 890/890 pasados por mí; **toca el motor**: `js/motor/recursos.js`, `ciclo.js`, `mundo.js`, `parametros.js`, `serializar.js`, y `app.js`, `mapa.js`, `visibles.js`, `capturas.mjs`). Las líneas siguientes quedan como historia.
> **28-12, 17:00:** `origin/main` está en **`269deda`** desde las 16:56 del 28-12 (experimento 26, trueque, sobre `4623f12`; 865/865 pasados por mí; **toca el motor**: `js/motor/trueque.js`, `ciclo.js`, `mundo.js`, `parametros.js`, `serializar.js`, y `js/ui/app.js`, `mapa.js`, `visibles.js`, `herramientas/capturas.mjs`). Quien junte `main` desde ahora: conflictos probables en `ciclo.js`, `app.js`, `mapa.js` y `capturas.mjs`; repetir tests, «apagado = main» y la propia tanda con la regla encendida. La línea siguiente queda como historia.
> **28-12, 7:57:** `origin/main` está en **`4623f12`** desde las 15:21 del 28-12 (comprobaciones del 8 sobre `696786a`; 847/847; no toca `js/`); al reanudar a cualquier agente, darle `4623f12`. Antes: `696786a` desde las 15:03 (experimento 31 sobre `e0626a3`; 837/837; toca el motor); al reanudar a cualquier agente, darle `696786a`. Antes: `e0626a3` desde antes de las 14:47 (commit de Juan Luis o de otra sesión suya, «Notas de trabajo y parámetros exportados del 24 al 28 de diciembre»: mete en git `notas/jornada-2026-12-26/` y otras notas, 89 archivos, sin tocar `js/`, `herramientas/`, `tests/` ni `HALLAZGOS.md`; su árbol principal local ya está en ese commit; `ESTADO-AGENTES.md` sigue sin seguimiento); al reanudar a cualquier agente, darle `e0626a3`. Antes: `6264232` desde las 14:19 (experimento 30 sobre `3d7b8d5`; 812/812; toca el motor); al reanudar a cualquier agente, darle `6264232`. Antes: `3d7b8d5` desde las 13:51 (experimento 27 sobre `18d2b4e`; 785/785; toca el motor); al reanudar a cualquier agente, darle `3d7b8d5`. Antes: `18d2b4e` desde las 8:11 (ampliación de los bordes del 25 sobre `975882b`; 767/767); al reanudar a cualquier agente, darle `18d2b4e`. Antes: `975882b` desde las 7:59 (`96087be` → `ca1a64a`, tercera versión del artículo, de otra sesión → `975882b`, añadido de C5 de compB; 767/767). Al reanudar a cualquier agente, darle `975882b`.

## Ronda de vigilancia: qué hacer en cada una

1. `ListAgents`: todo agente que aquí figure `trabajando` y NO esté ocupado se ha parado a medias
   (límite de tokens, corte). Reanudarlo con `SendMessage`: «Te paraste a medias (límite de tokens o
   corte). Mira `git status` en tu worktree y sigue donde lo dejaste, con el mismo encargo y la misma
   entrega». No reanudar a los `terminado` ni a los `espera:` cuya tanda no ha acabado.
2. `grep -E "^[0-9-]+ [0-9:]+ (ACABA|TOPE) " /tmp/eco-cola/registro.txt` (así, anclado: hay órdenes encoladas que
   llevan `TOPE=` dentro y dan falsos avisos): por cada tanda acabada que aquí siga en
   `espera:`, reanudar a su agente para el análisis (ver «Al reanudar para el análisis») y pasarlo a
   `trabajando`. Si acabó con TOPE o código distinto de 0, que el agente decida si la reencola.
3. Comprobar que la cola sigue viva (`cola.sh --estado`: hay turnos y, si no cede el paso, una
   simulación en marcha) y que queda un `caffeinate -i -s`. Si las tandas 26, 28 o 29 han entrado detrás
   de las de biodiversidad, `bash reordenar-cola.sh prioridades.txt`.
4. Al recibir el informe final de un experimento: lanzar su revisor de conclusiones (apartado B de
   `ENCARGO-REVISOR.md`), pasar el informe del revisor al autor, y cuando lo corrija, que fusione en
   `main` y suba si cumple las condiciones (turno con `cola.sh --tomar-fusion`).
5. Actualizar esta tabla. Si no hay nada que hacer, no escribir nada al usuario.

## Al reanudar para el análisis (decírselo siempre)

- Leer el final de `INSTRUCCIONES-AGENTES.md` (lecciones 12 y 13 y el aviso del cierre de VS Code; la
  cola ha cambiado) si no lo han leído ya.
- Leer su apartado de `bibliografia-a-fondo.md` y el apartado 8 («medidas sin simular más»).
- Leer `auditoria-herramientas.md` y `auditoria-motor.md` por si tocan sus medidas.
- Entrega completa: ficha, hallazgos «sin revisar por Juan Luis», README, IDEAS, descripción, selector,
  traspaso, notas. Sin fusionar hasta pasar la revisión de conclusiones.
- Que los informes a la coordinadora sean de 15 líneas como mucho y el detalle vaya a sus notas.

## COLA SUELTA a las 19:35 del 27-12 (estuvo retenida desde las 09:44 por el turno `pausa-bolsa`)

**Señal del artículo (HECHO a las 4:31 del 28-12):** `articulo-aviso` era un turno más y estaba el último de la cola; lo adelanté con `reordenar-cola.sh prioridades.txt` en cuanto compB quedó fusionado. Va el segundo, detrás de `exp25-principal` (en marcha, tope 7:06): dejará la señal en `reparto-experimentos/salidas/articulo-tandas-acabadas.txt` cuando acabe el 25. 25 turnos antes y después; cada turno conserva su carpeta (`lsof`). **COMPROBADO: la señal salió a las 5:53 del 28-12** (`articulo-tandas-acabadas.txt`, 12 683 bytes; `articulo-aviso` acabó con código 0). Lo que haga el lanzador con ella ya no es cosa de esta sesión. `git fetch origin main` falló una vez («did not send all necessary objects»); `git ls-remote` y el objeto local bastan.

**Reordenada a las 16:29 del 28-12:** `compA-3` (encolada a las 16:22, tope 90) pasa de última a tercera, detrás de `compC-3` y delante de las ajenas, por la misma orden de Juan Luis de adelantar las tandas de la jornada. Hecho con `exp18-ampliacion` ya corriendo. 11 turnos antes y después, carpetas conservadas (`lsof`). Orden: exp18-ampliacion (corre desde las 16:28), compC-3, compA-3, exp8bio-tanda2, exp8bio-tanda3, exp19-por-ciclo, exp19-por-ciclo-120, exp8nut-principal, exp8cortos-principal, exp8-aviso, exp32-principal.

**Reordenada a las 14:44 del 28-12, por orden de Juan Luis («Adelanta las cuatro tandas de la jornada»):** las cuatro (`exp26-principal-2`, `exp28-principal-2`, `exp29-principal-2`, `exp18-ampliacion`) ya iban las primeras detrás de `compA-2`; lo único que cambió es `compC-3` (encolada por compC a las 14:42, tope 120, tanda del 8.26), que pasa de última a quinta, detrás de `exp18-ampliacion` y delante de las ajenas (decisión mía, por el mismo motivo; si no la quiere ahí, se devuelve al final quitándola de `prioridades.txt`). 14 turnos antes y después, carpetas conservadas (`lsof`). Copia de la lista anterior en el scratchpad (`prioridades.antes-1445.txt`).

**Reordenada a las 6:37 del 28-12:** adelantadas las dos tandas cortas que cierran trabajo ya revisado, `comp16-19-resto` (compB, C5 con γ = 1,5; al acabar reanudar a `a7b5837560066e1c8`) y `exp25-bordes` (al acabar reanudar a `a8e3bc7bf4754d901`): van detrás de `compC-1`. 24 turnos antes y después, carpetas conservadas. El vigilante `bbncruym9` avisa con las dos. En `INSTRUCCIONES-AGENTES.md` queda anulado el límite antiguo «lunes 28 a las 11:00».

**Estado a las 19:40 del 27-12:** la sesión de la bolsa soltó la cola a las 19:35 («cola suelta, sigue en su orden»). `EMPIEZA exp24-principal` a las 19:37 (tope 255 min con el factor 150). Quedan 28 turnos en el orden de `prioridades.txt`. Ya se puede reordenar otra vez si hace falta. Ronda otra vez cada media hora: job `7a3252f2` («13,43 * * * *»; el horario `bcfb59eb` está borrado). Vigilante de fondo `b66e16ofu` (rearmado a las 16:29 del 28-12, 9 horas; mismo filtro; lo siguiente es `exp18-ampliacion` → exp18 `a16873d9eaea3d142`, `compC-3` → compC `aacfe93c6552c362e`, `compA-3` → compA `adb85e0c121b07b34`). `compA-3` YA movida. Anterior: `b290o054f` (rearmado a las 16:23 del 28-12, 9 horas; mismo filtro; lo siguiente es `exp28-principal-2` → exp28 `a69aae580dc9573a1`, `exp29-principal-2` → exp29 `a95bf3234609241b3`, `exp18-ampliacion` → exp18 `a16873d9eaea3d142`, `compC-3` → compC, `compA-3` → compA). PENDIENTE: `compA-3` entró a las 16:22 (tope 90) y está la ÚLTIMA; moverla detrás de `compC-3` con `reordenar-cola.sh` cuando esté corriendo una tanda larga (`exp18-ampliacion`), no durante las segundas del 28 y 29, que pueden durar segundos. Anterior: `bftwsm3fv` (rearmado a las 16:22 del 28-12, 9 horas; el filtro incluye `compC-3` y `compA-3`; lo siguiente es `exp26-principal-2` → exp26 `a152bdb23a44885f2`, luego `exp28-principal-2` → exp28 `a69aae580dc9573a1`, `exp29-principal-2` → exp29 `a95bf3234609241b3`, `exp18-ampliacion` → exp18 `a16873d9eaea3d142`, `compC-3` → compC `aacfe93c6552c362e`). Anterior: `bsn3xyx12` (rearmado a las 14:31 del 28-12, 9 horas; el filtro incluye ahora `compC-3`; lo siguiente es `compA-2` → compA `adb85e0c121b07b34`). Anterior: `brtmcj16g` (rearmado a las 14:10 del 28-12, 9 horas; mismo filtro; lo siguiente es `compC-2` → compC `aacfe93c6552c362e`, y después `compA-2` → compA `adb85e0c121b07b34`). Anterior: `bmuborh20` (rearmado a las 13:53 del 28-12, 9 horas; mismo filtro; lo siguiente es `exp31-principal` → exp31 `a87bfad65b26b8b65`, y después `compC-2` → compC `aacfe93c6552c362e` y `compA-2` → compA `adb85e0c121b07b34`). Anterior: `b0ffhujf4` (rearmado a las 13:25 del 28-12, 9 horas; mismo filtro; `exp26-principal` acabó a las 13:25, código 0, 54 min, y el 26 espera su segunda tanda; lo siguiente es `exp30-principal` → exp30 `a703dd32c65814c76`). Anterior: `b3d495h7c` (rearmado a las 13:20 del 28-12, 9 horas; mismo filtro; avisará de `exp26-principal`, que NO pide reanudar porque el 26 tiene segunda tanda; después `exp30-principal` → exp30 `a703dd32c65814c76` y `exp31-principal` → exp31 `a87bfad65b26b8b65`). Corridas mientras la sesión estaba parada (9:50-13:20 del 28-12): `compA-1` 8:05-9:57 (84 simulaciones, quedaron «no cabe» para `compA-2`), `exp27-principal` 9:59-10:39, `exp28-principal` 10:41-11:50, `exp29-principal` 11:52-12:29 (28 y 29 esperan su segunda tanda); `exp26-principal` corre desde las 12:31. Anterior: `bjkl94os0` (rearmado a las 8:04 del 28-12, 9 horas; mismo filtro; lo siguiente que avisa es `exp27-principal` → reanudar a exp27 `a20d5b6be1b6e8437`; `compA-1` no avisa). Anterior: `bkqdjb908` (rearmado a las 7:54 del 28-12, 9 horas; mismo filtro; lo siguiente es `exp25-bordes` → reanudar a exp25 `a8e3bc7bf4754d901`). Anterior: `bbncruym9` (rearmado a las 5:55 del 28-12, 9 horas; `EMPIEZA compC-1` a las 5:55, tope 180 min; solo avisa con `ACABA`/`TOPE` de tandas `exp*`, `comp16*`, `compC-2` y `compA-2`: `compC-1` y `compA-1` no piden nada). Anterior: `b1u178jfp` (rearmado a las 5:53 del 28-12; avisa a cada `ACABA`/`TOPE`: `articulo-aviso` → comprobar la señal; `compC-1` y `compA-1` → NO reanudar, esperan a sus segundas; `exp27-principal` → reanudar a exp27 `a20d5b6be1b6e8437`). Anterior: `bta1fq4kd`. Anterior: `bna1a140y` (rearmado a las 2:18 del 28-12; `compB-2` acabó a las 2:17, código 0, 110 min, con series aún sin veredicto que cubre `compB-3`; corre `compB-3`: **al acabar, reanudar a compB `a7b5837560066e1c8`**). Anterior: `be6pgfw9w`. Anterior: `b23260kds` (rearmado a las 22:45; `EMPIEZA exp8pt-principal-2` a las 22:45, tope 180 min; antes `bpdye7xky`) (avisa al primer `ACABA` o `TOPE`; 6 horas; rearmarlo a cada aviso). Previsión a ojo, a unos 100-120 min por tanda: 24 hasta las 21:30-23:50, réplica 2 hacia la 1:00-1:30, `compB-2` y `compB-3` de madrugada (la señal del artículo saldría hacia las 4:00-6:00 del 28-12), 25 y `compC-1` por la mañana. Lo que sigue en este apartado es la historia de la retención.


La sesión «Simulador de mercado de acciones» (reparto BOL) puso el turno `pausa-bolsa` detrás de `exp8pt-principal`
para que el lanzador pueda abrir sesiones. **No es mío: no quitarlo, no matarlo.** Consta en el registro de la cola.
- `exp8pt-principal` acaba sola (hacia las 10:50). Después NO corre nada hasta que se suelte: a las 8:00 del 28-12
  como tarde, o antes si esa sesión termina (`touch ~/.claude/lanzador/pausa-simulaciones/bolsa-20261227/soltar`
  lo hace ella o Juan Luis, no yo).
- Mientras esté, `reordenar-cola.sh` dice «No sé reponer pausa-bolsa» y no toca nada: es lo esperado. No reordenar.
- **Consecuencias:** la señal del artículo (compB-3) ya no sale el 27; si se suelta el lunes a las 8:00, antes de las
  13:00 solo caben 24, réplica 2 y compB-2. Las tandas con `HASTA=202612281330` (28, 29, 26 y sus segundas, 30, 31)
  no llegarán: **al soltarse la cola hay que reponerlas con un `HASTA` posterior** (añadir al registro una línea
  `ENTRA` con la orden nueva y usar `reordenar-cola.sh`, o que cada agente reencole) y rehacer la previsión.
- **Horas límite (aviso de la sesión «Pausa de simulaciones Ecosystems2027», 09:55):** además de las de `HASTA` en la orden, llevan hora DENTRO del guion `compA-1/2` (`TARDE`, 10:45 del 28-12), `compB-2/3` (`LUNES`, 13:30 del 28-12, fija) y `exp27-principal` (`LIMITE`, 13:30 del 28-12). Si les toca después, salen casi sin simular y, en compB, `articulo-aviso` dejaría la señal del artículo con las comprobaciones incompletas. **Decisión mía (10:00 del 27-12): la hora límite de todas pasa al miércoles 30-12-2026 a las 13:30.** Lo hace el agente a47ea95de827ab31d editando los guiones en cada worktree (sin reencolar; el guion se lee al empezar el turno), con commit en cada rama. No toca la réplica (su `lanza.sh` está corriendo). Decírselo a cada agente al reanudarlo.
- **HECHO a las 10:10 del 27-12:** las 13 tandas con hora límite paran ahora el 30-12-2026 a las 13:30, comprobado en seco. Commits (solo el guion, en cada rama, sin subir): exp28 3aaa286, exp29 eef0074, exp26 bc94bcd, exp30 7f41fe7, exp31 2177ebb, compA d55f6c9, compB 02e37ee (la variable `LUNES` se llama ahora `TARDE`), exp27 95c61fa. Sin hora límite: 24, 25, compC, ampliación del 18 y réplica. **Textos que quedan falsos, a corregir por cada autor al reanudarlo:** `27-…/EXPERIMENTO.md` líneas 76 y 195; `31-…/EXPERIMENTO.md` 134; `comprobaciones-1-a-6/PLAN.md` 15; `comprobaciones-16-19/PLAN.md` 187; `comprobaciones-8/PLAN.md` 168 (descartaba una `compC-3` por no llegar al lunes: ese motivo ha caducado). Margen: si se suelta el 28-12 a las 8:00 y todas agotan su tope × 1,5, la última con límite (exp29-principal-2) acaba el 30-12 hacia las 12:30. El `caffeinate -i -s` general (pid 25911) acaba el lunes a las 14:00; después solo queda el `caffeinate -i -w` de cada turno (impide el reposo por inactividad mientras haya turnos, no el de cerrar la tapa): decírselo a Juan Luis el lunes.
- **Agente «estado del arte en vida artificial» (Opus, `ae0021852ae95ccdc`): TERMINADO a las 15:10 del 27-12** (encargo directo de Juan Luis). Informe en `estado-del-arte-vida-artificial.md` (75 referencias; Google Scholar, MIT Press y Semantic Scholar no respondieron: se hizo con OpenAlex y arXiv). Comprobadas por mí 13 referencias (10 DOI en Crossref y 3 de arXiv): todas existen y coinciden título, autores y año; el contenido no lo he cotejado. Enviado a Juan Luis con `SendUserFile` a las 15:15. Sus «cinco cosas baratas que se podrían probar» (apartado 6) quedan como propuestas: no se monta nada hasta que él lo diga o se suelte la cola.
- **`origin/main` = `96087be` desde las 6:42 del 28-12 (experimento 25, que toca el motor); los agentes juntan ESE.** Antes `f022c98` desde las 4:29 del 28-12 (comprobaciones 16-19). Antes `922bfc8` desde las 0:52 del 28-12 (réplica de la puerta trasera). Antes `505e031` desde las 23:25 del 27-12 (experimento 24). Antes, `29bec10` desde las 13:44 del 27-12: otra sesión (`exp19-optimo`) fusionó «Experimento 19, óptimo por gasto» (hallazgos 19.6-19.8 sin revisar; toca `experimentos/HALLAZGOS.md` e `IDEAS.md` y una carpeta nueva del 19). Los agentes de la jornada tienen que juntar este commit, no `292466a`, antes de fusionar; ojo a conflictos en `HALLAZGOS.md`.
- **Tokens:** Juan Luis ha dado prioridad al lanzador (reparto BOL), que gasta de la misma cuota de 5 horas. Hasta
  que se suelte la cola: NO lanzar trabajo nuevo grande; solo rondas, lo que llegue de las tandas y el resumen.

## Pausa de `exp22-principal`: TERMINADA

Duró de las 23:33 del 26-12 a la 01:17 del 27-12 (el lanzador se quedó sin cuota y `reanudar.py` las soltó). La tanda acabó a la 01:21 con código 0. Si otra sesión vuelve a pausar simulaciones: no matarlas ni relanzarlas; se reanudan solas, o con `python3 ~/.claude/lanzador/pausa-simulaciones/reanudar.py`.

## Tabla

**Ojo con las horas de la madrugada del 27-12:** las anotadas entre «03:05» y «04:55» van adelantadas; todo eso ocurrió entre las 02:58 y las 03:11 reales (los agentes tardaron minutos). Fiarse de `date` y del registro de la cola.

| Agente | Id | Estado | Notas |
|---|---|---|---|
| exp18 callejones | a16873d9eaea3d142 | FUSIONADO (`5ea96f7`, 27-12). Ampliación: **espera:exp18-ampliacion-2**. `exp18-ampliacion` acabó a las 18:07 del 28-12 con código 1, incompleta (hechas `amp-tabla-2-a`, `amp-tabla-2-b`, `amp-d12-a`; faltaba `amp-d12-b`, 6 semillas de 12: la ficha pide 10 de 12). Encolada a las 18:08 `exp18-ampliacion-2` (`ampliacion.sh 6 90`, tope 90; se salta lo hecho; copia el código de `HEAD` = `5ea96f7`: **no juntar `main` ni cambiar de commit en ese worktree hasta que corra**). Reordenación de las 18:09: va tercera, detrás de `compC-3` (corriendo desde las 18:08) y `compA-3`; 11 turnos antes y después, carpetas iguales (`prioridades.antes-1809.txt` en el scratchpad). El agente vio el nivel final de cada simulación en la salida de la tanda, sin aplicar criterios (anotado en sus notas) | al salir `ACABA exp18-ampliacion-2`: reanudarlo (leer `resultados/ampliacion.txt`, aplicar criterios ya escritos tal cual, ajustar 18.3 y 18.5 en commit aparte, juntar `main` = `67be694` o posterior, tests, revisión corta con `a6320ef53d7350804`, subir con turno) |
| exp20 autómatas | aac9ca7381703cf84 | terminado y FUSIONADO | subido a `origin/main`: `714739a` (avance directo desde 5ea96f7). Dos pasadas del revisor afdc9f5168b8202fa (`revisiones/conclusiones-20.md`). 649/649 (repetidos por mí sobre 714739a). Notas `20-automatas.md`. Sin comprobar: la web publicada. Aviso ajeno: `herramientas/servir.py` corta conexiones (igual en main) |
| exp21 fósiles | a9825b81231563599 | terminado y FUSIONADO | subido a `origin/main` a las 08:54 del 27-12: `f1ca854` (avance directo desde 716b338). Dos pasadas del revisor ad9ffb8127b15276f (`revisiones/conclusiones-21.md`). 687/687 (repetidos por mí). Notas `21-fosiles.md`. Borró `/tmp/eco-exp21` (datos crudos, 76 MB): las cifras de la ficha están en `resultados/`, pero rehacer `posterior.txt` o las crisis pide volver a correr `lanza.sh` (unos 90 min) |
| exp22 crías (Sonnet) | ac24c3fd74b79ac42 | terminado y FUSIONADO | subido a `origin/main` a las 03:13 del 27-12: `8e9a83e` (avance directo desde f81d212). Dos pasadas del revisor Opus (`revisiones/conclusiones-22.md`). Repetí yo `npm test` sobre 8e9a83e: 615/615 en 25 s. Único desfase: `traspaso-experimento-22.md` aún dice «sin fusionar» (arreglarlo en cualquier commit posterior). Notas `22-crias.md` |
| exp23 sexo | ad840b4ad270e3b62 | terminado y FUSIONADO (con el añadido) | experimento en `origin/main` desde las 07:30 del 27-12 (`716b338`); añadido de la cuenta de Cooper subido a las 08:58 (`b4c2eeb`, con el 21 juntado, `js/` idéntico a f1ca854). Revisor a1fa38f24214c327e: dos pasadas y un vistazo al añadido (`revisiones/conclusiones-23.md`). 687/687 (repetidos por mí). Notas `23-sexo.md`. Quedan en `/tmp/eco-cola/`: `exp23-estados` (28 MB; lo lee `cruces-laboratorio.mjs` para rehacer `laboratorio.txt`: NO borrar sin decisión de Juan Luis), `exp23-crudos` (42 MB), `exp23-variantes` (9 MB, ya en `resultados/`) y pilotos (5 MB). Sin arreglar y en su traspaso: `genesLeidos[].secuencia` vieja (nadie la lee); la app no avisa de `sexo = gen` con `umbralCromosoma` |
| exp24 parásitos | a580c506ee4a18451 | **FUSIONADO Y SUBIDO** a las 23:25 del 27-12: `8691bb2` + `505e031` (traspaso). Comprobado por mí: `origin/main` = `505e031`, worktree limpio, `FUSION` tomada 23:22 y soltada 23:25, `npm test` 716 de 716 sobre `505e031` | nada. Datos temporales: `crudos.tar.gz` en su worktree (no quitar el worktree sin avisar) y `/tmp/eco-cola/exp24-crudos` |
| revisor conclusiones 24 (Opus, solo lectura) | acd8de880cbf6f675 | TERMINADO: segunda pasada sobre `1c1cf32`, «se puede fusionar», 716 de 716; cuatro retoques menores pasados al autor | — |
| exp25 colonias | a8e3bc7bf4754d901 | **terminado y fusionado** (`96087be`, y la ampliación de los bordes en **`18d2b4e`**, 28-12 a las 8:11; comprobado por mí: `ls-remote`, `git status` vacío, turno soltado, 767/767 sobre el commit subido). Revisor `a14ad2c2665e39ebb` | nada. No borrar su worktree, `crudos.tar.gz` ni `/tmp/eco-cola/exp25-bordes/` (los `.eco` y `.json` enteros solo están ahí; se pierden al reiniciar el Mac; decide Juan Luis) |
| revisor conclusiones 25 (Opus, solo lectura) | a14ad2c2665e39ebb | TERMINADO: segunda pasada sobre `eeedeac`, «se puede fusionar», 767 de 767; cinco retoques menores pasados al autor | quizá una revisión corta del añadido de los bordes |
| réplica puerta trasera | a1a261c535643bb89 | **FUSIONADA Y SUBIDA** a las 0:52 del 28-12: `922bfc8`. Comprobado por mí: `origin/main` = `922bfc8`, worktree limpio, `FUSION` tomada y soltada 0:52, `npm test` 733 de 733 sobre `922bfc8`; no toca `js/` ni `index.html` | nada. La propuesta para el artículo está al final de `08-replica-puerta-trasera.md`; la señal del artículo (`articulo-aviso`) saldrá sola al acabar `compB-3` |
| revisor conclusiones réplica (Opus, solo lectura) | a7f57ebf923ea350f | TERMINADO: segunda pasada sobre `aab7d7f`, «se puede fusionar», 733 de 733; cinco retoques menores pasados al autor | — |
| exp26 trueque | a152bdb23a44885f2 | **terminado y fusionado** a las 16:56 del 28-12: `269deda` en `origin/main` (comprobado por mí a las 16:58: `ls-remote`, turno soltado, worktree limpio, 865/865 sobre el commit subido; toca motor, app, herramientas y los 21 `parametros.json` ajenos). Revisor `a1698399ce70eb438`, dos pasadas. Resumen puesto al día | nada. No borrar el worktree (`crudos.tar.gz` fuera de git) ni `/tmp/eco-cola/exp26-crudos` |
| exp27 luz | a20d5b6be1b6e8437 | **terminado y fusionado** en **`3d7b8d5`** (28-12 a las 13:51; toca el motor; comprobado por mí: `ls-remote`, `git status` vacío, turno soltado, 785/785 sobre el commit subido). Revisor `a55228ad512155c08` (dos pasadas) | nada. No borrar su worktree, `crudos.tar.gz` ni `/tmp/eco-cola/exp27-crudos` (decide Juan Luis) |
| exp28 carroña | a69aae580dc9573a1 | **terminado y fusionado** a las 17:29 del 28-12: `67be694` en `origin/main` (= `489b207`, que comprobé yo con 914/914 y 25 fichas iguales apagado, más dos líneas del traspaso; `ls-remote`, turno soltado y worktree limpio comprobados a las 17:30). Revisor `ae50dcef6c374779a`, dos pasadas. Resumen puesto al día | nada. No borrar el worktree ni `/tmp/eco-cola/exp28-crudos`. Guiones de comparación del autor en mi scratchpad, `exp28/comp` |
| exp29 recursos | a95bf3234609241b3 | **terminado y fusionado** a las 17:15 del 28-12: `31f1a3e` en `origin/main` (comprobado por mí a las 17:17: `ls-remote`, turno soltado, worktree limpio, 890/890 sobre el commit subido; toca motor, app, herramientas y los `parametros.json` ajenos). Revisor `a502ff552bb86e2b2`, dos pasadas. Resumen puesto al día | nada. No borrar el worktree ni `/tmp/eco-cola/exp29-crudos` |
| exp30 sucesión ecológica | a703dd32c65814c76 | **terminado y fusionado** en **`6264232`** (28-12 a las 14:19; toca el motor; comprobado por mí: `ls-remote`, `git status` vacío, turno soltado, 812/812 sobre el commit subido). Revisor `ac68cf3be698e7292` (dos pasadas) | nada. No borrar su worktree: `crudos.tar.gz` (86 MB) solo está ahí y en `/tmp/eco-cola/exp30-crudos` (decide Juan Luis) |
| exp31 tamaño | a87bfad65b26b8b65 | **terminado y fusionado** en **`696786a`** (28-12 a las 15:03; toca el motor; comprobado por mí: `ls-remote`, `git status` vacío, turno soltado, 837/837 sobre el commit subido). Revisor `aeb0a5db4645550f4` (dos pasadas) | nada. No borrar su worktree ni `crudos.tar.gz` (decide Juan Luis). Su nota `31-tamano.md` queda modificada sin commit en el árbol principal |
| tests de herramientas (Sonnet) | abaf2af05b3d073e8 | terminado | rama `tests-herramientas` (8b1a7ef; 75 tests nuevos, 562/562). Segunda pasada del revisor: «se puede fusionar entera». Sin fusionar: decide Juan Luis |
| auditoría 8.26-8.30 | a3ea0a48edeab391f | terminado | `auditoria-hallazgos-8-26-a-30.md`: 1 sólido, 4 con matices. Pasada a correcciones-auditoria. Pide una tanda (1 y 4 tipos, 150 y 300 letras, `--cadaCsv 1`, ~50 min): pedírsela a compC al reanudarlo |
| revisor conclusiones 22 (Opus) | a832aa4fc27cbfecc | terminado | dos pasadas; `revisiones/conclusiones-22.md` |
| revisor ampliación del 30 (Opus) | abf2206b0e58eb90c | terminado | «conviene corregir antes de correr» (falta la pareja pocos/muchos con algo de suelo). Pasado al 30 a las 04:25 del 27-12 |
| verificación de main (Opus) | ac2327715fb49e9d0 | terminado | `verificacion-main.md` (09:35 del 27-12): la app va en Chrome sin ventana con los 15 experimentos y `automatas.html`; lo nuevo encendido (18, 21, 23) avanza; guardar y cargar bien; `b4c2eeb` con todo apagado = `3cd49dd` (12 fichas × 3 semillas y 8 más a 64 × 32 y 3 años); 687/687. Fallo importante solo en local: `servir.py` (22 de 37 cargas fallan; cola de 5 conexiones). Menores, para Juan Luis: «Lo sombreado es de noche» con luz uniforme; «Enlace copiado» no se ve con el autómata en marcha; «Día del año al empezar» con luz uniforme; enlace roto en `experimentos/IDEAS.md:92`; falta `favicon.ico`. Sin comprobar: Safari, Firefox, móvil, la web publicada entera |
| arreglo de servir.py (Sonnet) | ac0d3414e96a4edaa | terminado y FUSIONADO | rama `arreglo-servir`, commit `292466a` (+5/−1 en `herramientas/servir.py`: `request_queue_size = 128`). 1200 peticiones en ráfagas de 40: antes 847 fallos, después 0. 687/687. **FUSIONADO a las 09:50 del 27-12 por orden de Juan Luis («Fusiona arreglo-servir en main»):** `origin/main` = `292466a` (avance directo desde b4c2eeb; 687/687 antes de subir) |
| piloto de saltos (Opus) | a09f46baef66b0fe8 | terminado | entregó a las 03:50 del 27-12 y se lo conté a Juan Luis. Las 16 series (96 simulaciones) completas. Según los criterios del plan, la idea sigue (los números se extienden en las 14 series con saltos), con reservas: listón del 10 % bajo, falta control de deriva, series no independientes. Resultados en `saltos/PILOTO.md` (107 líneas al final) y `saltos/resultados/por-semilla.txt`, SIN commit (decide Juan Luis). Quedan sin actualizar el «Estado… sin correr» y el «Pendientes.» de arriba de PILOTO.md. Fallo visto y sin tocar: en `herramientas/longitud-cromosoma.mjs`, la lista «los que más sirven» de los `.txt` saca los positivos más pequeños, no los más frecuentes (`Object.fromEntries` reordena las claves enteras); `.json` y tablas, bien |
| ensayo de fusión | a2da92ecd3f7128c4 | terminado | `ensayo-fusion.md` (23:44 del 26-12). Rama local `ensayo-fusion` (`6884ee3`, sin subir, NO fusionarla tal cual: es chuleta, `git show ensayo-fusion:RUTA`). Entran las 14 ramas de experimento y las 7 del dueño sobre `origin/main` `6a4b3d4`; 955/955 tests; apagado = main en 30 de 30; encendido = su rama en 36 de 36 (simulaciones cortas). Ver «Qué sale del ensayo de fusión» abajo |
| lecturas pendientes | a608c67e5a69c0c73 | terminado | `bibliografia-pendientes.md`. Misevic 2010 y Redfield 1997 siguen sin conseguirse (enlaces en el documento para probar a mano). Ver «Pendiente de reenviar» abajo |
| predicciones del 19 (regla nueva) | a4a183708665b46c6 | espera:exp19-por-ciclo-120 | predicciones escritas (ficha, líneas 93-196, sin commit). Añadió un apartado a la ficha del 19 en el worktree `mutacion-longitud-por-ciclo` (cambios SIN COMMIT de otra sesión: no comitear, no limpiar). Tandas `exp19-por-ciclo` y `exp19-por-ciclo-120`, las últimas de la cola; encargo de la sesión «Probabilidad de mutación por individuo» (`notas/pendiente-corridas-19-regla-nueva.md`). **El análisis posterior («Al acabar» de la nota) es mío desde las 23:10**: esa sesión se cierra. Al salir `ACABA  exp19-por-ciclo-120`: reanudar a este agente (o uno nuevo) para tablas e imágenes en carpetas propias (`resultados-por-ciclo`, `imagenes-por-ciclo` y las de `-120`), comparar con la regla antigua, revisar 19.1-19.5 y contárselo a Juan Luis. Todo SIN commit ni fusión hasta que él dé el visto bueno al cambio de regla; si pide fusionar antes de que corran, hacerlo desde otro worktree |
| compA (1-6) | adb85e0c121b07b34 | **espera:compA-3** (encolada a las 16:22 del 28-12, tope 90, `bash experimentos/comprobaciones-1-a-6/lanza.sh 6 84`; faltan 36 simulaciones, unos 47 min: 12 del 6.11 con luz 4, 12 de `2-vida-juntos-sin-estaciones`, 12 de la fidelidad desde abajo (19), recuperada con criterio comiteado antes, `0aaf057`). Hechas 192 (no 276: el 192 de `compA-2` incluía las 84 de `compA-1`), enteras. Repaso del análisis: sin fallos (`b3cb5be`, guiones `enteras.py` y `repaso.py`). Último commit `cec9e3f`; no ha juntado `main`; `resultados/` (9 MB) sin comitear hasta acabar | PENDIENTE MÍO: mover `compA-3` detrás de `compC-3`. Al salir `ACABA compA-3`: reanudarlo para análisis y entrega (juntar entonces `main`), revisor Opus (`revisiones/conclusiones-compA.md`), dos pasadas y fusión. Avisos suyos: hallazgo 12 (una sola especie entre los años 17 y 57) y que no fue ciego del todo en el 4.2 |
| revisor exp26 | a7688e4d636fae198 | terminado | «conviene corregir antes de correr» |
| revisor exp28 | aad24049075af04fc | terminado | «conviene corregir antes de correr» |
| revisor exp30 | a0e28527aa6fd74b4 | terminado | «conviene corregir antes de correr» |
| revisor exp31 | afdbc2ad816f9f1ff | terminado | «la tanda puede correr tal cual; corregir análisis y ficha» |
| revisor tests-herramientas | a441dd000d55cbe7d | terminado | segunda pasada: «se puede fusionar entera»; las 26 roturas se detectan |
| revisor exp29 | a0166e126e70c53e2 | terminado | «conviene corregir antes de correr» |
| revisor compA | a0cc22c7503b6d957 | terminado | «conviene corregir antes de correr» |
| revisor correcciones | a0802dc5f02446ab6 | terminado | «se puede fusionar tras corregir cuatro textos» |
| compB (16-19, artículo) | a7b5837560066e1c8 | **terminado y fusionado** (`f022c98`, y el añadido de C5 con γ = 1,5 en **`975882b`**, 28-12 a las 7:59; comprobado por mí: `ls-remote`, `git status` vacío, turno soltado, 767/767 sobre el commit subido). Revisor `a74728c0894dcc830` | nada. NO borrar su worktree: `resultados/mundos/*-crudo.br` (139 MB) solo están ahí y no en git (decide Juan Luis). `/tmp/comp16-copia` ya no hace falta, pero tampoco lo borro sin que lo diga |
| revisor conclusiones compB (Opus, solo lectura) | a74728c0894dcc830 | TERMINADO: segunda pasada sobre `07e0d10`, «se puede fusionar», 739 de 739; cuatro retoques menores pasados al autor | — |
| compC (8) | aacfe93c6552c362e | **trabajando** desde las 19:40 del 28-12: `compC-3` acabó a las 19:39 con código 0 (40 simulaciones, 90 min). Analiza el 8.26 (repasar `ataques.mjs` a mano, criterios tal cual), añade veredictos a `RESULTADOS.md` y `HALLAZGOS.md`, junta `67be694` y comprueba que el motor nuevo repite la tanda. Lo demás ya estaba **fusionado** en `4623f12` | cuando diga «LISTO PARA REVISIÓN»: revisión corta con el mismo revisor `a576092e4c8baa410` (`SendMessage`; apartado nuevo en `revisiones/conclusiones-compC.md`), retoques, fusión con turno (`compC`), comprobar yo y añadir el 8.26 al resumen. Después, reanudar `correcciones-auditoria` cuando acabe también compA |
| correcciones-auditoria | a6c06a9a6e924c882 | terminado | auditoría de 8.26-8.30 aplicada (b6d68d5, 3b1e7f9; 15 commits, 487 tests). Rama sin fusionar (decide Juan Luis). Choca con `experimento-18` (textos) y `experimento-16`. Reanudarlo cuando acaben compA, compB y compC para resolver los avisos «en revisión» |
| enlaces-url | aec4ff4581f9c9425 | terminado | rama sin fusionar; falta verlo en navegador |
| arreglo clonarVivos | af310e85cbc394832 | terminado | rama sin fusionar; decisión de Juan Luis |
| auditorías (hallazgos ×3, motor, herramientas), bibliografía ×2 | — | terminado | |

## Orden de la cola (rehecho a las 02:58 del 27-12)

**09:05 del 27-12, por orden de Juan Luis («Adelanta compB-2 y compB-3»):** van ahora detrás de `exp8pt-principal-2`, para que la señal del artículo (`articulo-aviso`: espera a todas las `exp8pt-principal*` y `compB-*`) salga antes; calculo hacia las 18:30-19:30 del 27-12. Orden: exp8pt-principal (corre desde las 08:49), exp24, exp8pt-2, compB-2, compB-3, exp25, compC-1, compA-1, exp27, exp28, exp29, exp26, exp30, exp31, compC-2, compA-2, exp26-2, exp28-2, exp29-2, exp18-ampliacion, y las ajenas. Esto retrasa 30 y 31 unas cuatro horas: vigilar su `HASTA` (lunes 13:30) y el de las segundas de 26, 28 y 29; si no llegan, reencolarlas sin `HASTA`. Copia de la lista anterior: `…/scratchpad/prioridades.antes-0905.txt`.
**Al acabar `compB-3`:** reanudar a compB (a7b5837560066e1c8) enseguida; y al acabar `exp8pt-principal-2`, a la réplica (a1a261c535643bb89). Si alguno necesita otra tanda (`compB-4`, `exp8pt-principal-3`), la señal del artículo espera por ella.
**09:03 del 27-12, Juan Luis:** «Tendrás que seguir planificando y sacando adelante trabajo durante el día de hoy tú solo sin mi intervención». No preguntar; decidir y anotar.

`prioridades.txt`. La pausa y la saturación costaron unas 6 horas. A las 02:58 adelanté `exp30-principal` y
`exp31-principal` a justo detrás de `exp26-principal`: con los topes nominales, las principales de todos los
experimentos acaban hacia el lunes 11:00 (antes de su `HASTA` de las 13:30 y de la renovación de la cuota); las
segundas tandas de las comprobaciones y de 26, 28 y 29 van después y pueden pasar del lunes a mediodía. Las de
`compA/B/C` gastan su tiempo entero (llevan el presupuesto en minutos en la orden); las de los experimentos suelen
acabar antes del tope (el 18 gastó 11 de 25 min; el piloto de saltos, 39 de 120). Copia de la lista anterior:
`/private/tmp/claude-501/s/779390949202/scratchpad/prioridades.antes-0300.txt`.
- **Ojo con `compB-N` y `exp8pt-principal*`:** otra sesión dejó `aviso-articulo.sh` (turno `articulo-aviso`), que
  cuando ninguna de esas tandas tenga turno deja una señal para que el lanzador abra la tarea 33 del reparto EXP (el
  artículo). No retrasarlas más de lo necesario; si encolo `compB-4` o `exp8pt-principal-3`, la señal espera también
  por ellas. Lo mismo `aviso-exp8.sh` (turno `exp8-aviso`) con las tandas del 8 de otras sesiones.
- Revisar la previsión el domingo por la tarde con las duraciones reales y volver a ordenar si hace falta.

## `origin/main` se mueve

(03:28 del 27-12: `origin/main` va por `5ea96f7`, con los experimentos 22 y 18 dentro. Desde ahora `main` trae `nivelLeido`, `copiasGen`, `completar-parametros.mjs` y la regla del 18 en `visibles.js`: el arreglo G3 del 23 ya tiene su base.)

(Después: `origin/main` va por `714739a`, con el 20 dentro; el 20 no toca el motor.)

(07:30 del 27-12: `origin/main` va por `716b338`, con el 23 dentro: 22, 18, 20 y 23 fusionados.)

(08:54 del 27-12: `origin/main` va por `f1ca854`, con el 21 dentro: 22, 18, 20, 23 y 21 fusionados.)

(08:58 del 27-12: `origin/main` va por `b4c2eeb`, con el añadido del 23.)

(09:50 del 27-12: `origin/main` va por `292466a`, con el arreglo de `servir.py`.)

A las 22:45 del 26-12 `origin/main` iba ya por `4ace9fd` (antes `869f43e`; Juan Luis sigue subiendo cosas esta noche desde otras sesiones) (un commit de otra sesión de Juan Luis sobre el cromosoma);
las ramas de la jornada salen de `3cd49dd`. Al reanudar a cada agente para fusionar: que junte `origin/main`,
repita tests y huellas, y lea `ensayo-fusion.md`.

## Juan Luis quiere cerrar la sesión (pedido a las 23:05 del 26-12; AVISADO a las 23:50)

A las 23:50 del 26-12 no queda ningún agente `trabajando` y se le ha avisado (mensaje y `PushNotification`) de que
puede cerrarla. **No lanzar agentes nuevos** hasta que acabe una tanda (la cola está en pausa hasta las 8:00 del
27-12 como tarde). Si la cierra, al reabrir ESTA MISMA conversación («sigue»): volver a crear la ronda
(`CronCreate`, «13,43 * * * *», mismo texto: la ronda es de sesión y se pierde al cerrar), rearmar el vigilante
de la cola y seguir esta tabla. La ronda sobrevive a la compactación (comprobado a las 23:45).

## Qué sale del ensayo de fusión (23:44 del 26-12): decírselo a cada agente AL REANUDARLO para fusionar

Detalle y parches escritos en `ensayo-fusion.md` (apartados G1 a G5, M1 a M3 y «Receta para cada fusión»).

- **Todos:** leer `ensayo-fusion.md`; pasar `herramientas/completar-parametros.mjs` (está en la rama
  `ensayo-fusion`) o falla `experimentos.test.js`; añadir sus reglas a `js/ui/visibles.js` (G4; ya escritas en el
  ensayo). **No juntar `origin/main` en un worktree con tandas en cola** (los `lanza.sh` corren con el código vivo
  de la carpeta; el 18 es la excepción, copia a `/tmp`).
- **18:** parche G1 completo (los cambios `nivelLeido` y `CON_TOPE` JUNTOS; con solo el primero salen un umbral
  de -138,6 y un riesgo de -0,67) y reglas del panel.
- **23:** G2 (los cinco genes nuevos de main cambian la secuencia del gen del sexo: sin arreglo, las corridas con
  `sexo = gen` no se repiten), G3 (energía por encima de la capacidad al cambiar el ambiente; necesita antes el
  parche del 18) y panel. Borrar antes `herramientas/huellas.mjs`, que está sin seguimiento.
- **28:** renombrar `luzDe` a `luzGanada` (choca con el 27) y copiar `carronero` en los clones, CUANDO ACABEN sus
  tandas.
- **31 y 25:** una exclusión en `validar` cada una (M2); en el 31, sin ella, guardar y cargar cambia la simulación.
- **21 y del 24 al 31:** reglas del panel (G4).
- **enlaces-url:** conflicto en `README.md` y `app.js`, y un test que falla al entrar el 22 (M3); resuelto en el
  ensayo.
- **Orden recomendado:** ramas limpias del dueño; 18; correcciones-auditoria; 23, 21, 22, 20 y réplica; del 24 al
  31 según acaben; enlaces-url cuando se quiera.
- `mutacion-longitud-por-ciclo` (otra sesión) chocará en `ciclo.js` con todas del 24 al 31.
- **Sin comprobar:** la web en el navegador, corridas largas y la velocidad (ruido de medida del 16 %: no se
  descarta un 10 % de lentitud; medir con el Mac libre).
- `origin/main` a las 23:44: `de85ccf` (solo cambia el artículo; no está en el ensayo y no choca).

## Aviso para la fusión del 18 y del 23 (de la sesión «Capacidades dependientes del cromosoma circular», 23:15 del 26-12)

`origin/main` (`1c9abad`) trae cinco capacidades más leídas del cromosoma, apagadas por defecto (almacenamiento,
umbral, energía para la cría, distancia, longevidad; `GENES_LEIDOS`), que leen el nivel con `nivelDe`. En
`experimento-18` existe `nivelLeido` (opción `copiasGen = suma`). **Git no avisa**: al fusionar el 18 hay que
cambiar a mano tres llamadas en `js/motor/cromosoma.js` (en `valorDeGen`, en `cifraDeGen` y en el bucle de
`mundo.genesLeidos` al final de `nivelesDe`): `nivelDe(mundo.cromosoma, i * mundo.largoCromosoma, mundo.letras[i], gen.secuencia)`
pasa a ser `nivelLeido(mundo, i, gen.nombre)`. Y añadir un test con dos copias de uno de esos genes y
`copiasGen = suma` (`fallosDeCromosoma` no detecta el olvido). No afecta a corridas hechas ni encoladas.
**Segundo paso, obligatorio junto con el primero (aviso de las 23:20):** añadir las cinco a `CON_TOPE` en
`js/motor/cromosoma.js` del 18: 'almacen', 'umbral', 'reserva', 'distancia', 'longevidad'. Sin tope, por encima del
nivel 14 sus valores se salen del intervalo (riesgo de morir al azar negativo desde el nivel 16; umbral de cría
negativo desde el 20). `nivelLeido` sin el tope queda peor que no cambiar nada. El test debe comprobar también que
el valor no pasa del de nivel 14.
En el 23: conflicto pequeño en `cromosoma.js` (`activas` y `nivelesDe`); se dejan las dos cosas.
Decírselo al agente del 18 (a16873d9eaea3d142) y al del 23 (ad840b4ad270e3b62) al reanudarlos para fusionar; el
agente del ensayo de fusión ya lo sabe y lo recogerá en `ensayo-fusion.md`.

## Pendiente de reenviar a los agentes (de `bibliografia-pendientes.md`), ANTES de que corran sus tandas

**Hecho a las 03:05 del 27-12 para 30, 28 y 26** (reanudados con su aviso). 23 y 18: se les dice al analizar (al 18 ya, a las 03:05).
- **exp30** (a703dd32c65814c76): en el modelo de Koffel los tardíos no entran siendo pocos pero se mantienen siendo
  muchos; que en los pilotos entren solos puede deberse a la franja vieja de al lado. Valorar una serie que siembre
  unos pocos, lejos de ella.
- **exp28** (a69aae580dc9573a1): Ruxton y Houston: vivir solo de carroña compensa si impide cazar bien; lo esperable
  es que casi todos coman un poco. Yoshida (2026) puede ser lo más parecido y está sin leer: leerlo antes de dar el
  28 por nuevo.
- **exp26** (a152bdb23a44885f2): mantenerse no es aparecer: valorar una serie que empiece con el gen alto.
- **exp23** (ad840b4ad270e3b62), al analizar: contar cuántas mutaciones buenas compiten a la vez (Cooper); sin eso un
  «no» dice poco.
- **exp18** (a16873d9eaea3d142), al analizar: Kirsch (2026) concluye que los solapes NO son callejones (hebras
  opuestas, genes largos, código redundante): citarlo y explicar la diferencia; la matriz de niveles compatibles por
  tabla y separación se calcula sin simular.
- A todos, al reanudarlos para el análisis: leer su apartado de `bibliografia-pendientes.md`.

## Tandas de otras sesiones de Juan Luis en la cola

(00:25 del 27-12: han entrado al final, de otras sesiones, `exp8cortos-principal`, `exp8-aviso`, `exp32-principal`
(tope 120 min) y `articulo-aviso` (tope 5 min; su guion `aviso-articulo.sh` está en esta carpeta y no es mío). No
tocarlas; si se reordena la cola, quedan detrás de `---` como las demás ajenas.)

`saltos-piloto` (de su sesión «saltos de lectura», worktree `saltos-de-lectura`, tope 120) entró en la cola a las 22:16.
La he puesto la primera de las que esperan: es trabajo suyo de esta noche. A las 23:22 la sesión «Experimento 8 de Ecosystems2027» encoló `exp8nut-principal` (worktree de la rama
`experimento-8-nutrientes`, tope 150) y encolará `exp8cortos-…`: **van al final por decisión de Juan Luis**, no son de
la jornada, no se adelantan, no se vacían al cerrar y sus worktrees no se tocan. En `prioridades.txt` el marcador
`---` está ahora al final: todo turno no listado queda el último.
`reordenar-cola.sh` repone también
los turnos ajenos (misma orden y carpeta); si aparece otra tanda que no sea mía, ponerla delante en
`prioridades.txt` salvo que sea larguísima, y decírselo.

## Topes de la cola multiplicados (22:55 del 26-12)

**02:58 del 27-12: `factor-tope` bajado de 200 a 150** (el Mac va suelto: carga 9 con una tanda de 6 hilos). Si vuelve a saturarse (el lanzador abre sesiones al renovarse la cuota de 5 horas), subirlo a 200; si sigue suelto el domingo por la tarde, se puede dejar en 130.

`cola.sh` multiplica el tope de cada tanda por el porcentaje de `/tmp/eco-cola/factor-tope` (ahora 200), porque
el Mac va saturado por otras sesiones de Juan Luis y las corridas van 2-3 veces más lentas. Copia anterior del
guion: `scratchpad/cola.sh.antes-del-factor`. **En cada ronda:** mirar `uptime` y el ritmo de la tanda en marcha;
cuando la carga vuelva a ser normal (mañana, con él fuera), bajar el factor a 100 o 130 con
`echo 130 > /tmp/eco-cola/factor-tope` (vale para las tandas que EMPIECEN después). Si una tanda deja series sin
hacer por sus cortes internos, el agente decide al reanudarlo.

## Disco y memoria (22:30 del 26-12)

El disco tiene 5 GB libres (98 % lleno) y el intercambio de memoria ocupa 8 GB. Si se llena, pueden fallar las
simulaciones. No hay nada grande mío que borrar (scratchpad 1 GB, `/tmp/eco-cola` 33 MB). En cada ronda, mirar
`df -h /Users | tail -1`; si baja de 2 GB, borrar `scratchpad/verif-clonar` (226 MB, agente terminado) y los
temporales de pilotos de agentes ya entregados, y avisar a Juan Luis. Respaldo de las genealogías del artículo
(4,6 GB, clon que no ocupa mientras exista el original): `~/eco-respaldo-genealogias-2026-12-26/gen/`.

## Resumen para Juan Luis

`RESUMEN-PARA-JUAN-LUIS.md` (creado a las 10:45 del 27-12 y enviado): cómo quedó cada experimento fusionado, lo que falta y sus decisiones. **Ponerlo al día** (y cambiar la hora del título) cada vez que se fusione otro experimento o cambie el estado de la cola; reenviarlo solo si cambia de verdad. El «Cómo quedó» del `LEEME.md` remite a él.

## Ideas en reserva para más trabajo (si sobran tokens y cabe en la cola)

- Revisor de conclusiones (B) de cada experimento según vayan acabando.
- Artículo de hallazgos (HTML con enlaces) cuando estén las correcciones de la auditoría y los enlaces.
- Experimentos sin lanzar: sucesión ecológica, red de colonias, tamaño/superficie/volumen; el 8.24 con
  18 semillas (diseñado en `comprobaciones-8`); medir el efecto de los polos como refugio.
- Tests para las herramientas de medida (ninguna tiene).
- El 8.26 (depredación con cuatro tipos) solo se puede estimar: los CSV guardan 1 muestra de cada 20. Para
  cerrarlo hay que repetir sus series guardando totales; no está en ninguna tanda. Pedírselo a compC cuando
  se le reanude (o tanda aparte). `resultados/tipos/comparacion.txt` del 8 está vacío en git y la ficha lo cita.
