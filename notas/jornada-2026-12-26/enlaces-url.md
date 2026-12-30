# Enlaces que abren la app con un experimento ya configurado

Rama `enlaces-url`, commits `8dc836e` y `e514bd9`, en `.claude/worktrees/enlaces-url`. Sin fusionar ni subir.

## Qué hace

- La app lee la dirección al abrirse y pone el experimento, los parámetros cambiados y la semilla.
  También si se pega otro enlace en la misma pestaña.
- Dos botones al final del panel de parámetros. Los dos dejan además el enlace escrito debajo, por si el
  navegador no permite copiar:
  - **«Copiar enlace a esta configuración»**: corto, solo lo que cambia respecto a la ficha.
  - **«Copiar enlace completo, para publicar»**: con los 132 parámetros, unos 2600 caracteres. **Es el
    que conviene para el artículo**: abre siempre los mismos parámetros, aunque se cambie la ficha.
- Lo que no se entiende del enlace se ignora y se avisa encima de los parámetros. El resto se aplica.
- La cabecera dice qué cambia respecto a la ficha, como hasta ahora, y «Restaurar el experimento»
  vuelve a ella.

## Formato

    https://salasgar.github.io/Ecosystems2027/#exp=08/capacidades&ficha=1580cd86&semilla=7&mutacionLetra=0.01&auto=1&ritmo=max

El completo es igual, sin `ficha` y con todos los parámetros.

| Clave | Valor |
|---|---|
| `exp` | Número del experimento, con su parte si la tiene (`08/capacidades`, `08/sustancias`). También valen `8` y el nombre entero de la carpeta. Sin `exp`: parámetros libres, a partir de los valores por defecto. |
| `ficha` | Huella de la ficha con la que se hizo el enlace (8 cifras hexadecimales). La pone el botón del enlace corto. Si la ficha ya no es la misma, el enlace se abre y se avisa. A mano no hace falta. |
| `semilla` | Entero de 0 a 4294967295. Si falta, la de la ficha. |
| cualquier parámetro | Su clave en `js/motor/parametros.js` y su valor, con punto decimal. Solo los que cambian respecto a la ficha. |
| `auto` | `1`: arranca sola. Necesita `exp`, `semilla` o algún parámetro; si va solo, se avisa. |
| `ritmo` | `20`, `100`, `1000` o `max`. Si falta, el que tuviera el lector. Solo, tampoco basta. |

- El orden da igual. Si algo se repite, vale lo último.
- Un valor fuera de rango se ignora; no se recorta. Si un valor está en su rango pero no casa con los
  demás (un mínimo mayor que su máximo, por ejemplo), el motor lo ajusta y se avisa.
- Si el experimento no existe, no se cambia nada y se avisa.
- Un enlace de más de 20 000 caracteres no se lee.
- Si el artículo es HTML escrito a mano, cada `&` del enlace se escribe `&amp;`. Si no, en el texto a la
  vista `&parentesco` puede salir como «¶entesco».

## Decisiones que puedes cambiar

1. **Los botones copian lo que dice el panel, no lo que está en marcha** (al revés que «Exportar
   parámetros»). El enlace abre lo mismo que saldría al pulsar «Reiniciar». Si no coincide con lo que
   está en marcha, o ha habido cambios en marcha, lo dice al copiar.
2. **`auto` y `ritmo` no los escriben los botones**: se añaden a mano en el artículo.
3. **Al cambiar algo en el panel, el enlace desaparece de la barra de direcciones.** Así, al recargar
   se sigue con lo último y no se vuelve al enlace. Mientras no se toque nada, recargar lo repite.
4. **Abrir un enlace sustituye los parámetros recordados en ese navegador**, igual que elegir un
   experimento en el selector. Si tienes algo a medias en el panel, expórtalo antes.
5. El enlace no lleva el color del mapa, la pestaña de gráficas ni «Parar a los N años». Para el
   artículo podrían venir bien; serían claves nuevas, como `ritmo`.

**Ojo para el artículo:** si se cambia el `parametros.json` de una ficha, los enlaces cortos ya publicados
abrirán otra cosa (la app lo avisa). Los completos, no. Ninguno de los dos protege de un cambio en el
motor: con otras reglas, los mismos parámetros dan otra simulación.

## Tras la revisión (commit `e514bd9`)

Otro agente revisó la rama. Aplicado:

1. Un número larguísimo en el enlace congelaba la pestaña. Corregido, con un largo máximo.
2. Con dos enlaces seguidos, o un enlace y una elección en el selector, podía quedar puesto el primero.
   Ahora vale siempre lo último que se pide.
3. Huella de la ficha y enlace completo (arriba). La huella solo cuenta los parámetros distintos de su
   valor por defecto, para que no cambie cada vez que se añade uno. **Puede fallar si algún día se cambia un
   valor por defecto**: avisaría sin que la ficha hubiera cambiado. La semilla no cuenta, porque los
   botones siempre la escriben. Comprobado con todas las versiones guardadas en git: las 10 fichas tienen
   una sola huella, salvo la del 4 y la del 6, que cambiaron de parámetros de verdad al montarlas (el
   9 y el 24 de diciembre).
4. `auto`, `ritmo` o `ficha` solos: se avisa de que no bastan.
5. Un enlace codificado entero (`#exp%3D06%26semilla%3D7`) se entiende.
6. «Descripción», en la cabecera, vuelve a mover el foco del teclado a la sección.
7. La lógica de la dirección está ahora en `js/ui/direccion.js`, sin navegador, con 11 pruebas en
   `tests/direccion.test.js`: la carrera, pegar otro enlace y quitarlo de la barra.
8. Ya no hay `await` de nivel superior ni `Object.hasOwn`: estos enlaces no piden un navegador más nuevo
   que el que ya hacía falta.

No he descartado ningún punto. Del 7 queda sin prueba en el repositorio copiar al portapapeles, que sigue
en `app.js`; está comprobado con el navegador simulado.

## Qué he probado

- `npm test`: 531 pruebas, todas en verde. 44 son nuevas (`tests/enlaces.test.js` y `tests/direccion.test.js`): ida y vuelta con los 10
  `parametros.json` de `experimentos/`, cambiando cada parámetro; parámetros desconocidos, valores que no
  valen, caracteres raros, HTML en el enlace, enlace vacío, y los ejemplos de los README.
- La página entera con un navegador simulado en node (jsdom, fuera del repositorio) y el motor de verdad:
  abrir con enlace corto y completo, arranque automático, copiar con y sin permiso, cambiar un parámetro,
  pegar otro enlace, dos seguidos, restaurar, valores por defecto,
  experimento que no existe, y elegir en el selector.
- Fusión de prueba con las demás ramas: ningún conflicto que no tuvieran ya con `main` (`barreras` y
  `experimento-16`).

## Qué no he probado

- **No se ha visto en un navegador de verdad.** Falta mirar cómo quedan los botones y la casilla del enlace,
  que se copie al portapapeles, y el móvil.
- Los enlaces a `salasgar.github.io` no funcionarán hasta que esto esté en `main` y subido.

## Cómo probarlo en dos minutos

    cd /Users/salasgar/Documents/git/Ecosystems2027/.claude/worktrees/enlaces-url
    python3 herramientas/servir.py 8031

1. Abre <http://localhost:8031/#exp=08/capacidades&semilla=2&auto=1&ritmo=max>. Tiene que arrancar sola,
   con la semilla 2 y la cabecera en «8 · Segunda parte».
2. En la misma pestaña, pega <http://localhost:8031/#exp=06&semilla=7&columnas=64&inventado=1>. Tiene que
   cambiar al 6 con 64 columnas y avisar de que no conoce `inventado`.
3. Cambia un parámetro (el enlace desaparece de la barra), pulsa «Copiar enlace a esta configuración» y
   pégalo en otra pestaña: tiene que salir lo mismo. Repítelo con el enlace completo.

Con el puerto 8031 no se tocan los parámetros que tengas guardados en el 8027 ni en la web publicada.
