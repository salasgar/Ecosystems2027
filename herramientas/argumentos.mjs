// Lectura de argumentos común a las herramientas de los experimentos.
//
// Parámetros del modelo, de menos a más prioridad:
//   --parametros archivo.json   un juego completo (los de experimentos/*/parametros.json)
//   clave=valor                 cambios sueltos sobre lo anterior
// Lo que no se indique queda en su valor por defecto (js/motor/parametros.js).

import { readFileSync } from 'node:fs';
import { definicion } from '../js/motor/parametros.js';

/**
 * Separa los argumentos en parámetros del modelo y opciones de la herramienta.
 * `opciones` es un objeto { nombre: valorPorDefecto }: cada `--nombre valor` se
 * convierte al tipo de su valor por defecto (número, lista de números separados
 * por comas, o texto; null = texto opcional).
 */
export function leerArgumentos(argumentos, opciones = {}) {
  const parametros = {};
  const o = { ...opciones };
  for (let i = 0; i < argumentos.length; i++) {
    const a = argumentos[i];
    if (a === '--parametros') {
      // Vale el formato que exporta la app ({ semilla, parametros }) y también el objeto a secas.
      const archivo = JSON.parse(readFileSync(argumentos[++i], 'utf8'));
      for (const [clave, valor] of Object.entries(archivo.parametros ?? archivo)) {
        if (!definicion(clave)) { console.error(`Parámetro desconocido en el archivo: ${clave}`); process.exit(1); }
        parametros[clave] = valor;
      }
    } else if (a.startsWith('--') && a.slice(2) in o) {
      const nombre = a.slice(2);
      const texto = argumentos[++i];
      const porDefecto = opciones[nombre];
      if (Array.isArray(porDefecto)) o[nombre] = texto.split(',').map(Number);
      else if (typeof porDefecto === 'number') o[nombre] = Number(texto);
      else o[nombre] = texto;
    } else if (!a.startsWith('--') && a.includes('=')) {
      const [clave, texto] = a.split('=');
      if (!definicion(clave)) { console.error(`Parámetro desconocido: ${clave}`); process.exit(1); }
      parametros[clave] = definicion(clave).opciones ? texto : Number(texto);
    } else {
      console.error(`Argumento no reconocido: ${a}`);
      process.exit(1);
    }
  }
  return { parametros, opciones: o };
}

/** Número con `n` cifras significativas, o una raya si no es un número. */
export function cifras(v, n = 3) {
  return Number.isFinite(v) ? String(Number(v.toPrecision(n))) : '—';
}

/** Número para un CSV de hoja de cálculo en español: coma decimal. */
export function numeroCsv(v) {
  return Number.isFinite(v) ? String(Number(v.toPrecision(6))).replace('.', ',') : '';
}
