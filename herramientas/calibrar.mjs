// Ejecuta la simulación sin interfaz y resume cada año en una línea. Sirve para
// comprobar que un juego de parámetros da una población viva y con presión
// selectiva antes de fijarlo como valor por defecto.
//
//   node herramientas/calibrar.mjs [--semillas 1,2,3] [--anios 20] [--barreras archivo.txt] [clave=valor ...]
//
// Con --barreras, el mapa de barreras del fichero (sin él, o con «ninguna», no hay barreras).
//
// Ejemplo: node herramientas/calibrar.mjs --anios 10 ganancia=2.1 costeCapacidad=8e-5

import { crearMundo, sembrar } from '../js/motor/mundo.js';
import { Registro, avanzarConRegistro, ESCALARES } from '../js/motor/estadisticas.js';
import { definicion } from '../js/motor/parametros.js';
import { cargarBarrerasTexto } from '../js/motor/barreras.js';
import { cargarBarreras, anunciarBarreras, nombreDeBarreras } from './argumentos.mjs';

const argumentos = process.argv.slice(2);
let semillas = [1];
let anios = 20;
let archivoBarreras = null;
const cambios = {};
for (let i = 0; i < argumentos.length; i++) {
  const a = argumentos[i];
  if (a === '--semillas') semillas = argumentos[++i].split(',').map(Number);
  else if (a === '--anios') anios = Number(argumentos[++i]);
  else if (a === '--barreras') archivoBarreras = argumentos[++i];
  else if (a.includes('=')) {
    const [clave, valor] = a.split('=');
    if (!definicion(clave)) { console.error(`Parámetro desconocido: ${clave}`); process.exit(1); }
    cambios[clave] = definicion(clave).opciones ? valor : Number(valor);
  }
}

const barreras = archivoBarreras && archivoBarreras !== 'ninguna' ? cargarBarreras(archivoBarreras, cambios) : null;
anunciarBarreras(barreras);

const IDX = Object.fromEntries(ESCALARES.map((nombre, i) => [nombre, i]));
const f = (v, n = 3) => (Number.isFinite(v) ? Number(v.toPrecision(n)).toString() : '—');

console.log(`# ${JSON.stringify(cambios)}  años=${anios}  barreras: ${nombreDeBarreras(barreras)}`);
for (const semilla of semillas) {
  const mundo = crearMundo(cambios, semilla);
  if (barreras) cargarBarrerasTexto(mundo, barreras.texto);
  sembrar(mundo);
  // Capacidad de sobra para que la serie no se resuma: un punto por día.
  const registro = new Registro(mundo, { capacidad: 1 << 16 });
  const A = mundo.p.diasPorAnio;
  const D = mundo.p.ciclosPorDia;
  const inicio = performance.now();
  console.log(`## semilla ${semilla}`);
  console.log('año  ocup.mín ocup.máx   v(med)  testigo   C(med)   umbral  reserva  mov/ingr  despl.saltos  inmóv.  azar/muertes');
  let extinguida = false;
  for (let anio = 1; anio <= anios && !extinguida; anio++) {
    avanzarConRegistro(mundo, registro, A * D);
    extinguida = mundo.N === 0;
    const esc = registro.escalares;
    const k = esc.canales;
    const desde = Math.max(0, esc.longitud - A);
    let ocMin = 1, ocMax = 0, mov = 0, ing = 0, despl = 0, azar = 0, inan = 0;
    for (let j = desde; j < esc.longitud; j++) {
      const v = (nombre) => esc.datos[j * k + IDX[nombre]];
      ocMin = Math.min(ocMin, v('ocupacion'));
      ocMax = Math.max(ocMax, v('ocupacion'));
      if (v('movimiento') === v('movimiento')) { mov += v('movimiento'); ing += v('ingreso'); }
      if (Math.abs(v('desplSaltos')) > Math.abs(despl)) despl = v('desplSaltos');
      azar += v('muertesAzar');
      inan += v('muertesInanicion');
    }
    const ultimo = (nombre) => esc.datos[(esc.longitud - 1) * k + IDX[nombre]];
    console.log([
      String(anio).padStart(3),
      f(ocMin, 2).padStart(9), f(ocMax, 2).padStart(8),
      f(ultimo('velMediana')).padStart(8), f(ultimo('testigoVelMediana')).padStart(8),
      f(ultimo('capMediana')).padStart(8), f(ultimo('umbralMediana')).padStart(8),
      f(ultimo('reservaMediana')).padStart(8),
      f(mov / ing, 2).padStart(9), `${f(despl, 2)}°`.padStart(13),
      f(ultimo('inmoviles'), 2).padStart(7), f(azar / (azar + inan), 2).padStart(13),
    ].join(' '));
  }
  const segundos = (performance.now() - inicio) / 1000;
  console.log(extinguida ? `-> EXTINGUIDA  (${segundos.toFixed(0)} s)` : `-> viva, N = ${mundo.N}  (${segundos.toFixed(0)} s)`);
}
