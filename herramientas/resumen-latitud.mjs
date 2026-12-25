// Tablas a partir de los archivos que escribe latitud.mjs.
//
//   node herramientas/resumen-latitud.mjs archivo.json [...]          informe de texto
//   node herramientas/resumen-latitud.mjs --csv archivo.json [...]    una tabla CSV
//
// El informe da, de cada archivo, la tabla por latitud del último periodo y la
// evolución de las medianas periodo a periodo. El CSV lleva una fila por archivo,
// periodo y banda de latitud, con «;» y coma decimal.
//
// Lee también los archivos del modelo anterior, que tenía un solo gen testigo
// (el de la velocidad, gratis): sale en la columna del testigo de la velocidad
// y las de los otros testigos quedan vacías.

import { readFileSync } from 'node:fs';
import { basename } from 'node:path';

const argumentos = process.argv.slice(2);
const csv = argumentos.includes('--csv');
const archivos = argumentos.filter((a) => a !== '--csv');
if (archivos.length === 0) { console.error('Faltan los archivos .json'); process.exit(1); }

const GENES = ['vel', 'cap', 'umbral', 'reserva'];
const TESTIGOS = ['testigoVel', 'testigoCap', 'testigoUmbral', 'testigoReserva'];
/** Mediana de un gen en una banda (null si la banda está vacía o el gen no existe). */
const mediana = (b, g) => (b[g] ?? (g === 'testigoVel' ? b.testigo : null))?.[1] ?? null;
const decimales = (g) => (g.toLowerCase().endsWith('vel') ? 3 : g.endsWith('eserva') ? 1 : 0);

const leidos = archivos.map((a) => ({ archivo: basename(a), ...JSON.parse(readFileSync(a, 'utf8')) }));

if (csv) {
  const num = (x) => (x == null ? '' : String(Number(x.toPrecision(6))).replace('.', ','));
  const columnas = ['archivo', 'semilla', 'inclinacion', 'testigos', 'periodo', 'latMin', 'latMax', 'muestreados',
    'ocupacionPrimavera', 'ocupacionVerano', 'ocupacionOtonio', 'ocupacionInvierno', 'inmoviles',
    ...GENES.flatMap((g) => [`${g}Q25`, `${g}Mediana`, `${g}Q75`]), 'capQ2', 'capMedianaNorte', 'capMedianaSur',
    ...TESTIGOS.map((g) => `${g}Mediana`)];
  console.log(columnas.join(';'));
  for (const r of leidos) {
    // Tres épocas: el modelo anterior (un solo testigo, llamado «testigo»); el del
    // 2026-12-09 (cuatro testigos siempre, de pago salvo costeTestigos = no); y el
    // actual (testigos = uno, por defecto, o cinco, uno por gen).
    const b0 = r.periodos[0].bandas[0];
    const pago = r.cambios.costeTestigos === 'no' ? 'gratis' : 'de pago';
    const testigos = b0.testigo !== undefined || b0.testigoCap === undefined ? 'uno, gratis'
      : r.cambios.testigos === 'cinco' ? `uno por gen, ${pago}` : `cuatro, ${pago}`;
    for (const p of r.periodos) {
      for (const b of p.bandas) {
        console.log([r.archivo, r.semilla, num(r.cambios.inclinacion ?? 23.44), testigos, p.nombre, num(b.latMin), num(b.latMax), b.n,
          ...b.ocupacion.map(num), num(b.inmoviles),
          ...GENES.flatMap((g) => (b[g] ?? [null, null, null]).map(num)), num(b.capMin), num(b.capN), num(b.capS),
          ...TESTIGOS.map((g) => num(mediana(b, g)))].join(';'));
      }
    }
  }
} else {
  const f = (x, d = 0) => (x == null ? '—' : x.toFixed(d).replace('.', ','));
  for (const r of leidos) {
    console.log(`\n# ${r.archivo} · semilla ${r.semilla} · ${JSON.stringify(r.cambios)} · ${r.anios} años${r.extinguida ? ' · EXTINGUIDA' : ''}`);
    if (r.cont) {
      const c = r.cont;
      const pc = (x) => (x == null ? '—' : ((100 * x) / c.ingreso).toFixed(2).replace('.', ',') + ' %');
      console.log(`Sobre la energía almacenada en toda la simulación: movimiento ${pc(c.movimiento)}, capacidad ${pc(c.gastoCapacidad)}, reproducción ${pc(c.reproduccion)}, genes testigo ${pc(c.testigos)}.`);
    }
    const p = r.periodos.at(-1);
    console.log(`\n${p.nombre}: medianas por banda de |latitud| (norte y sur juntos). t· = gen testigo.`);
    console.log('latitud    ocup.ver ocup.inv  inmóv.     vel   t·vel     cap   t·cap  umbral   t·umb  reserva   t·res');
    for (const b of p.bandas) {
      console.log(
        `${f(b.latMin).padStart(2)}–${f(b.latMax)}°`.padEnd(9) +
        `${f(b.ocupacion[1], 2).padStart(9)} ${f(b.ocupacion[3], 2).padStart(8)} ${f(b.inmoviles, 2).padStart(7)}` +
        [...GENES.flatMap((g, i) => [g, TESTIGOS[i]])].map((g) => f(mediana(b, g), decimales(g)).padStart(8)).join('') );
    }
    console.log('\nMediana por periodo; cada columna es una banda, del ecuador al polo.');
    for (const g of [...GENES, ...TESTIGOS]) {
      if (p.bandas.every((b) => mediana(b, g) == null)) continue;
      console.log(g);
      for (const q of r.periodos) console.log('  ' + q.nombre.padEnd(12) + q.bandas.map((b) => f(mediana(b, g), g.toLowerCase().endsWith('vel') ? 2 : 0).padStart(6)).join(''));
    }
  }
}
