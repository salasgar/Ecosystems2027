// Resumen del barrido: por punto y semilla, especies de herbívoros vivas al final en cada
// rama (la medida principal), herbívoros y carnívoros que quedan, y día de la última censa.
//   node resume.mjs archivo.csv [más.csv ...]
import { readFileSync } from 'node:fs';
import { basename } from 'node:path';

const H = ['H-err', 'H-her', 'H-tra', 'H-giro'];
const C = ['C-err', 'C-her', 'C-tra', 'C-giro'];
for (const archivo of process.argv.slice(2)) {
  const [cab, ...lineas] = readFileSync(archivo, 'utf8').trim().split('\n').map((l) => l.split(';'));
  const col = (nombre) => cab.indexOf(`${nombre} n`);
  const ultima = new Map();
  for (const l of lineas) if (l[1] !== 'comun') ultima.set(`${l[0]} ${l[1]}`, l);
  const semillas = [...new Set(lineas.map((l) => l[0]))];
  let sumaSin = 0, sumaCon = 0, conCarn = 0, mejorCon = 0, mejorSin = 0;
  const filas = [];
  for (const s of semillas) {
    const sin = ultima.get(`${s} sin`);
    const con = ultima.get(`${s} con`);
    const vivas = (l) => H.filter((h) => +l[col(h)] > 0).length;
    const tot = (l, g) => g.reduce((a, h) => a + +l[col(h)], 0);
    const vs = vivas(sin), vc = vivas(con), cc = tot(con, C);
    sumaSin += vs; sumaCon += vc; if (cc > 0) conCarn++;
    if (vc > vs) mejorCon++; if (vs > vc) mejorSin++;
    filas.push(`  ${s}: sin ${vs} especies (${tot(sin, H)} H, día ${sin[2]}) · con ${vc} especies (${tot(con, H)} H, ${cc} C, día ${con[2]})`);
  }
  console.log(`${basename(archivo, '.csv')}: carnívoros vivos al final en ${conCarn}/${semillas.length}; especies de herbívoros vivas, media sin ${(sumaSin / semillas.length).toFixed(2)} y con ${(sumaCon / semillas.length).toFixed(2)}; parejas con más en «con» ${mejorCon}, en «sin» ${mejorSin}`);
  console.log(filas.join('\n'));
}
