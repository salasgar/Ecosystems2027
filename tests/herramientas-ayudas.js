// Utilidades de los tests de las herramientas (no es un test: no termina en .test.js).
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';

/** Carpeta temporal propia del archivo de tests; se borra al acabar. */
export function carpetaTemporal() {
  const ruta = mkdtempSync(join(tmpdir(), 'eco-herramientas-'));
  test.after(() => rmSync(ruta, { recursive: true, force: true }));
  return ruta;
}

/** Ejecuta `fn` y devuelve lo que ha escrito con console.log, callando el seguimiento. */
export async function salidaDe(fn) {
  const { log, error } = console;
  const escribir = process.stderr.write;
  const lineas = [];
  console.log = (...t) => lineas.push(t.join(' '));
  console.error = () => {};
  process.stderr.write = () => true;
  try {
    await fn();
  } finally {
    console.log = log;
    console.error = error;
    process.stderr.write = escribir;
  }
  return lineas.join('\n');
}

export const cerca = (a, b, tol = 1e-9) => assert.ok(
  Math.abs(a - b) <= tol * Math.max(1, Math.abs(a), Math.abs(b)), `${a} ≠ ${b}`);

/** Lee un CSV con «;» y comprueba que todas las filas tienen tantas columnas como la cabecera. */
export function leerCsv(texto) {
  const [cabecera, ...filas] = texto.trimEnd().split('\n').map((l) => l.split(';'));
  return { cabecera, filas };
}
