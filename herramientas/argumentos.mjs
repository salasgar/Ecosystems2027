// Lectura de argumentos común a las herramientas de los experimentos.
//
// Parámetros del modelo, de menos a más prioridad:
//   --parametros archivo.json   un juego completo (los de experimentos/*/parametros.json)
//   clave=valor                 cambios sueltos sobre lo anterior
// Lo que no se indique queda en su valor por defecto (js/motor/parametros.js).
//
// Barreras geográficas:
//   --barreras archivo.txt      mapa de barreras (formato de js/motor/barreras.js)
//   --barreras ninguna          sin barreras, aunque haya un barreras.txt junto a --parametros
// Sin --barreras, si el --parametros elegido tiene un barreras.txt en su carpeta, se carga solo.

import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { definicion } from '../js/motor/parametros.js';
import { leerBarreras, cargarBarrerasTexto } from '../js/motor/barreras.js';

/**
 * Lee un fichero de barreras y lo valida contra el tablero de `parametros`
 * (columnas y filas, o las de por defecto). Si no casa, para con el mensaje del lector.
 * Devuelve { archivo, texto, casillas } (el texto es lo que se pasa a los hilos).
 */
export function cargarBarreras(archivo, parametros = {}, validar = true) {
  let texto;
  try {
    texto = readFileSync(archivo, 'utf8');
    const n = parametros.columnas ?? definicion('columnas').defecto;
    const m = parametros.filas ?? definicion('filas').defecto;
    const mapa = validar ? leerBarreras(texto, n, m) : leerBarreras(texto);
    return { archivo, texto, casillas: mapa.reduce((s, v) => s + v, 0) };
  } catch (error) {
    console.error(`Barreras (${archivo}): ${error.message}`);
    process.exit(1);
  }
}

/** Una línea (a la salida de errores) que dice qué barreras usa la herramienta. */
export function anunciarBarreras(barreras) {
  console.error(barreras ? `# Barreras: ${barreras.archivo} (${barreras.casillas} casillas)` : '# Barreras: sin barreras');
}

/** El nombre del fichero de barreras, o «ninguna», para los CSV y resúmenes. */
export function nombreDeBarreras(barreras) {
  return barreras ? barreras.archivo : 'ninguna';
}

/** Pone en el mundo (recién creado, antes de sembrar) las barreras leídas; `cargar` puede ser la del motor copiado. */
export function ponerBarreras(mundo, texto, cargar = cargarBarrerasTexto) {
  if (texto) cargar(mundo, texto);
}

/**
 * Decide qué fichero de barreras toca: el de `--barreras`, o el `barreras.txt` junto
 * al `--parametros`, o ninguno. Devuelve la ruta, o null.
 */
export function rutaDeBarreras(barrerasArg, archivoParametros) {
  if (barrerasArg === 'ninguna') return null;
  if (barrerasArg) return barrerasArg;
  if (archivoParametros) {
    const junto = join(dirname(archivoParametros), 'barreras.txt');
    if (existsSync(junto)) return junto;
  }
  return null;
}

/**
 * Separa los argumentos en parámetros del modelo y opciones de la herramienta.
 * `opciones` es un objeto { nombre: valorPorDefecto }: cada `--nombre valor` se
 * convierte al tipo de su valor por defecto (número, lista de números separados
 * por comas, o texto; null = texto opcional).
 */
export function leerArgumentos(argumentos, opciones = {}) {
  const parametros = {};
  const o = { ...opciones };
  let archivoParametros = null;
  let barrerasArg = null;
  for (let i = 0; i < argumentos.length; i++) {
    const a = argumentos[i];
    if (a === '--parametros') {
      // Vale el formato que exporta la app ({ semilla, parametros }) y también el objeto a secas.
      archivoParametros = argumentos[++i];
      const archivo = JSON.parse(readFileSync(archivoParametros, 'utf8'));
      for (const [clave, valor] of Object.entries(archivo.parametros ?? archivo)) {
        if (!definicion(clave)) { console.error(`Parámetro desconocido en el archivo: ${clave}`); process.exit(1); }
        parametros[clave] = valor;
      }
    } else if (a === '--barreras') {
      barrerasArg = argumentos[++i];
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
  const ruta = rutaDeBarreras(barrerasArg, archivoParametros);
  const barreras = ruta ? cargarBarreras(ruta, parametros) : null;
  anunciarBarreras(barreras);
  return { parametros, opciones: o, barreras };
}

/** Número con `n` cifras significativas, o una raya si no es un número. */
export function cifras(v, n = 3) {
  return Number.isFinite(v) ? String(Number(v.toPrecision(n))) : '—';
}

/** Número para un CSV de hoja de cálculo en español: coma decimal. */
export function numeroCsv(v) {
  return Number.isFinite(v) ? String(Number(v.toPrecision(6))).replace('.', ',') : '';
}
