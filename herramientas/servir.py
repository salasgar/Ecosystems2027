#!/usr/bin/env python3
"""Sirve la app en local sin que el navegador guarde nada en caché.

    python3 herramientas/servir.py [puerto]      (por defecto, 8027)

Hace lo mismo que `python3 -m http.server`, pero añade `Cache-Control: no-store`.
Sin esa cabecera, Chrome decide por su cuenta cuánto tiempo da por bueno cada archivo
(más cuanto más antiguo sea) y, tras un cambio en el código, puede cargar unos módulos
nuevos y otros viejos de su caché: la página se abre, pero con piezas de dos versiones.

Sirve la carpeta del repositorio (o del árbol de trabajo) en la que está este archivo,
se lance desde donde se lance, y solo escucha en 127.0.0.1.
"""

import sys
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent


class SinCache(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()


class Servidor(ThreadingHTTPServer):
    request_queue_size = 128  # con la cola de 5 por defecto se cortaban conexiones: la página pide más de 30 módulos a la vez


def main():
    puerto = int(sys.argv[1]) if len(sys.argv) > 1 else 8027
    servidor = Servidor(('127.0.0.1', puerto), partial(SinCache, directory=str(RAIZ)))
    print(f'Sirviendo {RAIZ} en http://127.0.0.1:{puerto}/ (Ctrl+C para parar)', flush=True)
    try:
        servidor.serve_forever()
    except KeyboardInterrupt:
        pass


if __name__ == '__main__':
    main()
