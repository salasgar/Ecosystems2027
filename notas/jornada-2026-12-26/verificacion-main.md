# Verificación de `main` (`b4c2eeb`), 27-12-2026

Se ha comprobado la app en el navegador con los cinco experimentos nuevos juntos, y si con lo nuevo apagado `main` da lo mismo que antes de la jornada (`3cd49dd`). No se ha arreglado nada.

## Resultado

- **La app funciona**: los 15 experimentos del selector y `automatas.html` van sin errores de consola, sin excepciones y sin archivos que falten.
- **Con lo nuevo apagado, el resultado es el mismo número a número** en las 12 fichas que había, con las semillas 7, 9 y 11.
- `npm test`: 687 de 687.
- **Un fallo importante, solo en local**: `servir.py` corta conexiones y la app a menudo no arranca (15 de 37 cargas). La web publicada no usa ese servidor.
- Tres detalles menores de la interfaz y un enlace roto, más abajo.

## Fallos

### 1. `herramientas/servir.py` corta conexiones (importante, solo en local)

Es reproducible. Mensaje de Chrome, con un módulo distinto cada vez:

    Failed to load resource: net::ERR_CONNECTION_RESET http://127.0.0.1:8471/js/ui/controles.js

Si se pierde un módulo de la página o del Worker, la app se queda con «—» en todos los marcadores.

**Causa**: `ThreadingHTTPServer` hereda `request_queue_size = 5`, o sea, solo caben 5 conexiones esperando a ser aceptadas. La página pide más de 30 módulos casi a la vez, cada uno con su conexión, y macOS corta las que no caben. Hoy el Mac iba cargado con la cola de simulaciones, lo que probablemente lo empeora. `python3 -m http.server` tiene la misma cola y **falla igual**, así que no sirve de alternativa.

| Servidor | Cargas en las que arranca | Ráfagas de 40 peticiones (800 en total) |
|---|---|---|
| `servir.py` | 10 de 12 y, en otra tanda, 5 de 25 | 417 bien |
| `python3 -m http.server` | 10 de 12 | 448 bien |
| Copia de `servir.py` con cola de 128 | 25 de 25 | 800 bien |

**Arreglo propuesto** (`herramientas/servir.py`, en `main()`), probado en una copia fuera del repositorio:

```python
class Servidor(ThreadingHTTPServer):
    request_queue_size = 128  # la página pide más de 30 módulos a la vez
```

y usar `Servidor(...)` en lugar de `ThreadingHTTPServer(...)`.

### 2. «Lo sombreado es de noche» con luz uniforme (menor, anterior a la jornada)

Con luz uniforme no hay noche ni sombra, pero la nota sigue bajo el mapa (se ve en las capturas del 21 y del 23). `js/ui/app.js`, líneas 1028 y 1137: solo mira la casilla «Mapa sin día ni noche». Arreglo: esconderla también si `enMundo?.modoLuz === 'uniforme'`, y actualizarla al recibir `creado` y `parametros`.

### 3. «Enlace copiado» no se ve con el autómata en marcha (menor)

`js/automatas/pagina.js`: el botón escribe el mensaje en `#estado` (línea 205) y `pintar()` lo sobrescribe en el fotograma siguiente (línea 70). Arreglo: un elemento aparte para el mensaje, o que `pintar()` lo respete un par de segundos.

### 4. «Día del año al empezar» se enseña con luz uniforme (menor)

En 18, 21, 23 y 32, cambiarlo de 0 a 100 dejó igual la población, los contadores, el azar y los genes a los 2 años; solo cambiaron campos de fecha y de referencia (`nacimiento`, `finTramo`, `yRef`, `candidato`). No tiene regla en `js/ui/visibles.js`. Antes de esconderlo hay que mirar si cuenta con el cambio de luz, el ambiente que cambia o los tóxicos con año de inicio, que dependen del calendario; eso no se ha probado.

### 5. Enlace roto en `experimentos/IDEAS.md`, línea 92 (menor, anterior a la jornada)

Apunta a `../reparto/proyecto.md`. La carpeta `reparto/` está excluida de git, así que en GitHub no existe. Arreglo: quitar el enlace y dejar el texto.

## Tarea 1: la app en el navegador

Chrome 159 sin ventana, con perfil temporal, conducido por el protocolo de depuración; se recogían errores, excepciones y respuestas 4xx de la página y del Worker. El sitio se sirvió con la copia de `servir.py` con cola de 128. Lo único que faltó fue `favicon.ico` (404), que el sitio no tiene.

- **Arranque por defecto**: de 2434 organismos el día 1 a 5367 el día 55.
- **Cada experimento, en página limpia**: carga, avanza, se abren todas sus pestañas, y la descripción sale con todas sus imágenes. Los valores del panel son los de la ficha y se ven justo los parámetros que dicen las reglas de `visibles.js`.
- **Los 15 seguidos en la misma página, ida y vuelta, en marcha**: sin errores, con los parámetros y un color del mapa adecuados en cada uno. También van recargar, restaurar, exportar e importar parámetros, «Ninguno» y los valores por defecto.
- **18 con `copiasGen = suma`**: avanza (2041 organismos el año 3).
- **23 con `sexo = gen`**: avanza (1354 el año 3) y aparece `parejaSexo`.
- **21 con el tóxico actuando**: en la ficha empieza el año 15 y sube durante 20. Se corrió 18 años en el navegador (2047 organismos). Adelantado al año 1 y con subida en 2, la población se extingue el año 3 y la app lo dice bien.
- **22**: avanza sin errores.
- **Guardar y cargar** (18, 21, 22 y 23): sin errores, vuelve a la misma fecha y población y sigue. En el motor, con 18, 21, 22, 23 y 32 (semilla 7), guardar y cargar da lo mismo que parar en ese punto sin guardar, en todos los campos.
- **Parámetros a la vista que no hacen nada**: en 18, 21, 22, 23 y 32 se cambió cada parámetro visible, salvo tamaño y calendario. Aparte del punto 4, los que no movieron nada son interruptores o cuentan solo en ciertos casos: `diasEstablesArranque`, `longevidadCromosoma` (18), `velocidadInicialMin` (su máximo es 0), y `aniosCambioLuz` (la ganancia final es igual a la inicial) y `poblacionArranque` en el 22.
- **`automatas.html`**: van los botones, los 11 ejemplos, dibujar, cambiar regla y lado, y los enlaces con figura, con paso y con marcha. Una regla mal escrita da un aviso y no rompe nada. Sus 5 imágenes cargan y la ficha del 20 existe en GitHub.
- **Enlaces**: 324 revisados en los `.md` y `.html`, con sus anclas; solo falla el del punto 5. Las fichas de 18, 20, 21, 22 y 23 responden en GitHub.
- **Web publicada**: responde, y los cinco archivos comparados (entre ellos `index.html`, `automatas.html` y `visibles.js`) son idénticos a los de `b4c2eeb`.

Capturas, en `verificacion-main/`: `21-toxico.png`, `23-sexo-en-el-cromosoma.png` y `20-automatas.png`.

## Tarea 2: comparación con `3cd49dd`

Se corrió cada uno de los 12 `parametros.json` de `3cd49dd` con el motor viejo y con el nuevo: tablero de 32 × 16, 1 año, semillas 7, 9 y 11. Se compararon población, energía total, contadores, estado del azar, huella de cada array del mundo y todas las series, columna a columna.

- **33 de 36 corridas, idénticas en todo.**
- **Las 3 del experimento 17 solo difieren en el tamaño de una memoria de trabajo**: `sumasRutas` pasa de 4 a 5 casillas. Es a propósito: la quinta es el daño del tóxico, del experimento 32 (`83ab104`). Se vacía en cada ciclo y al final está a cero en los dos motores. Estado, energía y series son iguales.
- **Tableros de 64 × 32, 3 años, semilla 7** (fichas 2, 4, 6, 17, 19 y las tres del 8): mismo resultado, con la misma diferencia en el 17.
- **Control**: con `copiasGen = suma` solo en el motor nuevo, la comparación da distinto en las 3 semillas, así que sí detecta cambios.
- **Valores por defecto**: ninguno de los 132 que había ha cambiado; hay 29 nuevos. Las fichas antiguas del selector solo han ganado esos 29, con su valor por defecto. Las series tienen 5 columnas nuevas.

En 32 × 16 hay corridas con muy pocos nacimientos (la ficha 8 con las semillas 9 y 11, y la 17 con la 11). Por eso se hicieron también las de 64 × 32.

## Sin comprobar

- Safari, Firefox, móvil y Chrome con ventana.
- El tóxico del 21 con todo su coste (año 35).
- Los 12 enlaces a sitios externos.
- La web publicada entera: solo los cinco archivos citados.
