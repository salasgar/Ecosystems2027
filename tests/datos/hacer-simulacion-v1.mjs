// Genera simulacion-v1.eco: una simulación guardada con el modelo anterior
// (un solo gen testigo, gratis; versión 1 del formato). tests/testigos.test.js
// la usa para comprobar que los archivos antiguos se siguen pudiendo abrir.
//
// El motor actual ya no escribe la versión 1, así que hay que darle el de antes:
//
//   git archive fc3ee28 js | tar -x -C /tmp/motor-v1
//   node tests/datos/hacer-simulacion-v1.mjs /tmp/motor-v1 tests/datos/simulacion-v1.eco
//
// Por la salida estándar da los datos que el test compara tras la conversión.
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
if (process.argv.length < 4) { console.error('Uso: node hacer-simulacion-v1.mjs <carpeta con el motor antiguo> <salida.eco>'); process.exit(1); }
const R = pathToFileURL(resolve(process.argv[2], 'js/motor')).href + '/';
const { crearMundo, sembrar } = await import(R + 'mundo.js');
const { Registro, avanzarConRegistro, ESCALARES, GENES } = await import(R + 'estadisticas.js');
const { guardarSimulacion } = await import(R + 'serializar.js');
import { writeFileSync } from 'node:fs';
const mundo = crearMundo({ columnas: 16, filas: 8, ciclosPorDia: 20, diasPorAnio: 20, mortalidad: 1e-3 }, 5);
sembrar(mundo);
const registro = new Registro(mundo, { capacidad: 32 });
avanzarConRegistro(mundo, registro, 20 * 50 + 7);
const buffer = guardarSimulacion(mundo, registro);
writeFileSync(process.argv[3], new Uint8Array(buffer));
console.log(JSON.stringify({ bytes: buffer.byteLength, N: mundo.N, t: mundo.t, escalares: ESCALARES, genes: GENES.map(g => g.clave),
  testigoMedio: Array.from(mundo.testigo.subarray(0, mundo.N)).reduce((a, b) => a + b, 0) / mundo.N,
  energia: Array.from(mundo.energia.subarray(0, mundo.N)).reduce((a, b) => a + b, 0), longitud: registro.escalares.longitud, paso: registro.escalares.paso }));
