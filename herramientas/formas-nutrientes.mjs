// Los nutrientes del experimento 8 (tercera parte): UNA simulación, en un solo hilo, que
// guarda qué formas de aprovechar los nutrientes hay en cada zona. Las medidas están en
// medidas-nutrientes.mjs y los criterios, en experimentos/08-cromosoma-circular/nutrientes/analiza.mjs.
//
//   node herramientas/formas-nutrientes.mjs --parametros archivo.json --semilla 301 --salida ruta/nombre
//        [--despues 60] [--maximoArranque 60] [--muestra 100] [clave=valor ...]
//
//   --despues         años que se simulan desde que acaba el arranque (así todas las simulaciones evolucionan
//                     el mismo tiempo, tarde lo que tarde en encenderse la vida)
//   --maximoArranque  años que se espera como mucho a que acabe el arranque
//   --muestra         días entre muestras
//   --segundos        si es mayor que 0, para al pasar ese tiempo de reloj (para las pruebas cortas)
//
// Escribe nombre.csv (una fila por muestra, con recuentos), nombre-censo.csv (el nivel de cada capacidad de cada
// organismo al final) y, lo último, nombre.json (parámetros, cuándo acabó el arranque, si se extinguió y
// cuánto tardó): si está el .json, la simulación está entera.

import { renameSync, writeFileSync } from 'node:fs';
import { crearMundo, sembrar } from '../js/motor/mundo.js';
import { avanzar } from '../js/motor/ciclo.js';
import { activas, nivelesDe } from '../js/motor/cromosoma.js';
import { leerArgumentos, numeroCsv } from './argumentos.mjs';
import { medirFormas } from './medidas-nutrientes.mjs';

const { parametros, opciones } = leerArgumentos(process.argv.slice(2), {
  semilla: 1, despues: 60, maximoArranque: 60, muestra: 100, segundos: 0, salida: null,
});
const mundo = crearMundo(parametros, opciones.semilla);
const { p } = mundo;
if (p.cromosoma !== 'si' || p.nutrientes < 2) { console.error('Hace falta cromosoma=si y nutrientes=2.'); process.exit(1); }
if (!opciones.salida) { console.error('Falta --salida.'); process.exit(1); }
sembrar(mundo);

const D = p.ciclosPorDia;
const A = p.diasPorAnio;
const inicio = Date.now();
const filas = [];
let dia = 0;
let extincion = null;
let cortada = false;
const anotar = () => {
  const c = mundo.cont;
  filas.push({
    dia, anio: dia / A, arranque: mundo.arranque.activo ? 1 : 0, ...medirFormas(mundo),
    nacimientos: c.nacimientos, depredacion: c.muertesDepredacion, inanicion: c.muertesInanicion, azar: c.muertesAzar,
    ingreso: c.ingreso, ingreso_presas: c.ingresoPresas, ingreso_nutrientes: c.ingresoNutrientes,
  });
};
anotar();
for (;;) {
  avanzar(mundo, D);
  dia++;
  const fin = mundo.arranque.activo ? opciones.maximoArranque * A : mundo.arranque.diaFin + opciones.despues * A;
  if (mundo.N === 0 && !mundo.arranque.activo) extincion = dia;
  cortada = opciones.segundos > 0 && Date.now() - inicio > 1000 * opciones.segundos;
  const ultimo = extincion !== null || dia >= fin || cortada;
  if (dia % opciones.muestra === 0 || ultimo) anotar();
  if (dia % (5 * A) === 0 || ultimo) {
    const f = filas[filas.length - 1];
    const de = (forma) => Math.round((100 * (f[`${forma}_NO`] + f[`${forma}_NE`] + f[`${forma}_SO`] + f[`${forma}_SE`])) / Math.max(1, f.organismos));
    process.stderr.write(`semilla ${opciones.semilla} · año ${(dia / A).toFixed(1)}${mundo.arranque.activo ? ' (arranque)' : ''} · ${mundo.N} organismos · solo 1: ${de('solo1')} % · solo 2: ${de('solo2')} % · ambos: ${de('ambos')} % · ${Math.round((Date.now() - inicio) / 1000)} s\n`);
  }
  if (ultimo) break;
}

const escribir = (nombre, texto) => { writeFileSync(`${nombre}.parcial`, texto); renameSync(`${nombre}.parcial`, nombre); };
const columnas = Object.keys(filas[0]);
escribir(`${opciones.salida}.csv`, `${[columnas.join(';'), ...filas.map((f) => columnas.map((c) => numeroCsv(f[c])).join(';'))].join('\n')}\n`);
const caps = activas(p);
const censo = Array.from({ length: mundo.N }, (_, i) => {
  const niveles = nivelesDe(mundo, i);
  return [mundo.fila[i], mundo.col[i], ...caps.map((c) => String(Number(niveles[c].toFixed(2))).replace('.', ','))].join(';');
});
escribir(`${opciones.salida}-censo.csv`, `${[['fila', 'columna', ...caps].join(';'), ...censo].join('\n')}\n`);
escribir(`${opciones.salida}.json`, `${JSON.stringify({
  semilla: opciones.semilla, despues: opciones.despues, maximoArranque: opciones.maximoArranque, muestra: opciones.muestra,
  diaFinArranque: mundo.arranque.activo ? null : mundo.arranque.diaFin, diaFinal: dia, extincion, cortada,
  segundos: Math.round((Date.now() - inicio) / 1000), segundosCpu: Math.round(process.cpuUsage().user / 1e6), parametros: p,
}, null, 1)}\n`);
