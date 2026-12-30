// Deja que una herramienta se pueda importar (para probar sus cuentas en
// tests/herramientas-*.test.js) sin que se ponga a simular: el programa solo
// arranca si el archivo es el que se ha pedido ejecutar.

import { realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

/** Si el módulo de `url` es el guion que se le ha dado a node (también a través de un enlace). */
export function esPrograma(url) {
  if (!process.argv[1]) return false;
  try {
    return realpathSync(process.argv[1]) === realpathSync(fileURLToPath(url));
  } catch {
    return false;
  }
}
