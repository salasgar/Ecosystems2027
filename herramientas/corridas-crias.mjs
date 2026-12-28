// Lectura de las corridas del experimento 22 (.json o .json.gz).

import { readFileSync, readdirSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';

export const CONDICIONES = ['base', 'sinest', 'diacorto', 'diacorto-sinest'];

export function leerCorridas(dir) {
  return readdirSync(`${dir}/corridas`).filter((f) => /\.json(\.gz)?$/.test(f)).map((f) => {
    const bytes = readFileSync(`${dir}/corridas/${f}`);
    const r = JSON.parse(f.endsWith('.gz') ? gunzipSync(bytes) : bytes);
    r.condicion = f.replace(/_s\d+\.json(\.gz)?$/, '');
    return r;
  }).filter((r) => r.terminada)
    .sort((a, b) => CONDICIONES.indexOf(a.condicion) - CONDICIONES.indexOf(b.condicion) || a.semilla - b.semilla);
}
