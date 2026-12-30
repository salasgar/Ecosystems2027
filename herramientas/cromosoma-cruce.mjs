// Cuánto tarda una población de la zona limpia en poblar una zona con un tóxico, y qué le
// falta mientras tanto (experimento 8, tercera parte). Una simulación, un hilo.
//
//   node herramientas/cromosoma-cruce.mjs --parametros F.json --semilla 1 --anios 300 --salida F.json
//        [--ocupacion 0.5] [--cadaVecindario 20] [--minutos 0] [--estado F.eco] [clave=valor …]
//
// Acaba al llegar a --anios, al extinguirse o al CRUZAR: cuando los organismos de una de las
// dos zonas con un solo tóxico (noreste y suroeste) pasan de --ocupacion por casilla (se mira
// cada 20 días). Con --minutos mayor que 0, si se pasa de ese tiempo guarda el estado en
// --estado al acabar el año y sale con código 3; la misma orden sigue desde ahí y da el
// mismo resultado que sin parar.
//
// Una fila por año, con sumas (el análisis divide):
//   dias, organismos y zonas[4]     sumas diarias (noroeste, noreste, suroeste, sureste)
//   nacimientos    todos; vistos: los que siguen vivos al acabar su día y no son de la reposición
//   gananCodigo    vistos que tienen el código de una resistencia que su madre no tenía
//   nuevosViables  vistos que podrían vivir con uno de los tóxicos y cuya madre no podía con ninguno;
//                  nuevosEnZona, los que además han nacido en una casilla con ese tóxico solo
//   viablesEnZona  suma diaria de organismos que viven en una zona con un tóxico y pueden hacerlo
//   maxOcupacion   la mayor ocupación de una de esas dos zonas
//   limpia         suma, en el último día del año, sobre los de la zona limpia: n, niveles de
//                  fotosíntesis, reproducción y defensa, con fotosíntesis de 13 o más, con código, y viables
//   vecindario     sumas sobre las madres de los nacidos un día de cada --cadaVecindario (ver
//                  vecindario.mjs), para los dos tóxicos juntos. Las que ya pueden vivir con alguno solo
//                  se cuentan (adaptadas); de las demás: madres, mejora, codigo, conMadre, viable, intacta; neutra: ganar el código de la capacidad sin efecto (vara de medir de
//                  UN código: `codigo` suma dos); libres: letras libres; foto: fotosíntesis; foto13.
//
// «Madre»: el antepasado que estaba vivo al empezar el día. Ninguna medida gasta azar del mundo.
import { readFileSync, writeFileSync, renameSync, existsSync, rmSync } from 'node:fs';
import { leerArgumentos } from './argumentos.mjs';
import { crearMundo, sembrar } from '../js/motor/mundo.js';
import { avanzar } from '../js/motor/ciclo.js';
import { estadoDeMundo, mundoDeEstado, empaquetar, desempaquetar } from '../js/motor/serializar.js';
import { nivelDe, activas, CIFRA_POR_NIVEL, NIVEL_MAXIMO } from '../js/motor/cromosoma.js';
import { vecindario, ganarCodigo, letrasLibres, margenConToxico } from './vecindario.mjs';

const { parametros, opciones: o } = leerArgumentos(process.argv.slice(2), {
  semilla: 1, anios: 100, ocupacion: 0.5, cadaVecindario: 20, minutos: 0, estado: null, salida: null,
});
if (!o.salida) { console.error('Falta --salida archivo.json'); process.exit(1); }
const TOXICOS = ['toxico1', 'toxico2'];
const MUESTRA = 20;       // cada cuántos días se mira si ha cruzado
const FOTO_ALTA = 13;     // con 13 basta una resistencia mayor que 2,14
const GUARDAR_CADA = 25;  // años entre dos copias del estado
const t0 = Date.now();

let mundo;
let filas = [];
let dia = 0;
let segundosAntes = 0;
if (o.estado && existsSync(o.estado)) {
  const b = readFileSync(o.estado);
  const e = desempaquetar(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength));
  mundo = mundoDeEstado(e.mundo);
  ({ filas, dia, segundos: segundosAntes } = e);
} else {
  mundo = crearMundo(parametros, o.semilla);
  sembrar(mundo);
}
const p = mundo.p;
if (p.cromosoma !== 'si' || p.toxicos !== 2 || p.repartoSustancias !== 'zonas' || p.mutacionLongitud > 0) {
  console.error('Hace falta cromosoma = si, toxicos = 2, repartoSustancias = zonas y longitud fija.');
  process.exit(1);
}
const tabla = mundo.tablaCodigo;
const L = mundo.largoCromosoma;
const otras = ['reproduccion', 'defensa'].filter((c) => activas(p).includes(c));
const casillasZona = (mundo.n * mundo.m) / 4;
mundo.rastroLargo = 1;
mundo.rastro = new Int32Array(mundo.capacidad).fill(-1); // de quién desciende: su puesto al empezar el día

const zonaDe = (i) => (mundo.col[i] >= mundo.n / 2 ? 1 : 0) + (mundo.fila[i] >= mundo.m / 2 ? 2 : 0);
const foto = (i) => mundo.fotosintesis[i] / CIFRA_POR_NIVEL;
const resistencia = [(i) => (1 - mundo.sinResistencia1[i]) * NIVEL_MAXIMO, (i) => (1 - mundo.sinResistencia2[i]) * NIVEL_MAXIMO];
const puede = (i, k) => margenConToxico(p, mundo.cap[i], foto(i), resistencia[k](i)) > 0;
/** Bits: 1 y 2, tiene el código de la resistencia 1 y 2; 4 y 8, puede vivir con el tóxico 1 y 2. */
const claseDe = (i) => (mundo.sinResistencia1[i] < 1 ? 1 : 0) + (mundo.sinResistencia2[i] < 1 ? 2 : 0) + (puede(i, 0) ? 4 : 0) + (puede(i, 1) ? 8 : 0);

const filaNueva = (anio) => ({
  anio, dias: 0, organismos: 0, zonas: [0, 0, 0, 0], arranque: false, nacimientos: -mundo.cont.nacimientos,
  depredacion: -mundo.cont.muertesDepredacion, vistos: 0,
  gananCodigo: 0, nuevosViables: 0, nuevosEnZona: 0, viablesEnZona: 0, maxOcupacion: 0, limpia: null,
  vecindario: { madres: 0, adaptadas: 0, mejora: 0, codigo: 0, conMadre: 0, viable: 0, intacta: 0, neutra: 0, libres: 0, foto: 0, foto13: 0 },
});

function guardarEstado() {
  if (!o.estado) return;
  writeFileSync(`${o.estado}.parcial`, Buffer.from(empaquetar({ mundo: estadoDeMundo(mundo), filas, dia, segundos: segundosAntes + (Date.now() - t0) / 1000 })));
  renameSync(`${o.estado}.parcial`, o.estado);
}

const clases = new Uint8Array(mundo.capacidad);
let cromosomas = null;
let capacidades = null;
const total = Math.round(o.anios * p.diasPorAnio);
let fin = null;
let F = filaNueva(Math.floor(dia / p.diasPorAnio) + 1);

while (fin === null) {
  // --- Un día. Se apunta cómo estaba cada uno al empezar, para comparar a los que nazcan con su madre.
  const N0 = mundo.N;
  const conVecindario = dia % o.cadaVecindario === 0;
  for (let i = 0; i < N0; i++) { mundo.rastro[i] = i; clases[i] = claseDe(i); }
  if (conVecindario) { cromosomas = mundo.cromosoma.slice(0, N0 * L); capacidades = mundo.cap.slice(0, N0); }
  const desde = mundo.t;
  avanzar(mundo, p.ciclosPorDia);
  dia++;
  F.dias++;
  F.organismos += mundo.N;
  if (mundo.arranque.activo) F.arranque = true;
  const porZona = [0, 0, 0, 0];
  for (let i = 0; i < mundo.N; i++) {
    const z = zonaDe(i);
    porZona[z]++;
    const k = z === 1 ? 0 : z === 2 ? 1 : -1; // el tóxico de una zona que solo tiene uno
    if (k >= 0 && puede(i, k)) F.viablesEnZona++;
    const m = mundo.rastro[i];
    if (mundo.nacimiento[i] < desde || m < 0) continue;
    F.vistos++;
    const ahora = claseDe(i);
    const gana = ahora & ~clases[m];
    if (gana & 3) F.gananCodigo++;
    if ((ahora & 12) && !(clases[m] & 12)) {
      F.nuevosViables++;
      if (k >= 0 && ahora & (4 << k)) F.nuevosEnZona++;
    }
    if (conVecindario) {
      const letras = cromosomas.subarray(m * L, (m + 1) * L);
      const V = F.vecindario;
      if (clases[m] & 12) { V.adaptadas++; continue; }
      for (const toxico of TOXICOS) {
        const v = vecindario(p, tabla, letras, capacidades[m], toxico, otras);
        for (const c of ['mejora', 'codigo', 'conMadre', 'viable', 'intacta']) V[c] += v[c];
      }
      V.madres++;
      V.neutra += ganarCodigo(p, letras, tabla.neutra);
      V.libres += letrasLibres(letras, tabla, ['fotosintesis', ...otras]);
      const f = nivelDe(letras, 0, L, tabla.fotosintesis);
      V.foto += f;
      if (f >= FOTO_ALTA) V.foto13++;
    }
  }
  for (let z = 0; z < 4; z++) F.zonas[z] += porZona[z];
  F.maxOcupacion = Math.max(F.maxOcupacion, porZona[1] / casillasZona, porZona[2] / casillasZona);

  // --- ¿Se acaba?
  if (dia % MUESTRA === 0 && !mundo.arranque.activo) {
    const k = porZona[1] >= porZona[2] ? 0 : 1;
    if (porZona[k + 1] > o.ocupacion * casillasZona) {
      let nf = 0, nr = 0, nv = 0, n = 0;
      for (let i = 0; i < mundo.N; i++) if (zonaDe(i) === k + 1) { n++; nf += foto(i); nr += resistencia[k](i); if (puede(i, k)) nv++; }
      fin = { motivo: 'cruza', toxico: k + 1, foto: nf / n, resistencia: nr / n, viables: nv / n };
    }
  }
  if (fin === null && mundo.N === 0 && !mundo.arranque.activo) fin = { motivo: 'extincion' };
  if (fin === null && dia >= total) fin = { motivo: 'plazo' };

  if (dia % p.diasPorAnio === 0 || fin !== null) {
    F.nacimientos += mundo.cont.nacimientos;
    F.depredacion += mundo.cont.muertesDepredacion;
    const s = { n: 0, foto: 0, reproduccion: 0, defensa: 0, foto13: 0, conCodigo: 0, viables: 0 };
    for (let i = 0; i < mundo.N; i++) {
      if (zonaDe(i) !== 0) continue;
      s.n++;
      s.foto += foto(i);
      if (mundo.cria !== null) s.reproduccion += mundo.cria[i] / CIFRA_POR_NIVEL;
      s.defensa += mundo.defensa[i] / CIFRA_POR_NIVEL;
      if (foto(i) >= FOTO_ALTA) s.foto13++;
      const c = claseDe(i);
      if (c & 3) s.conCodigo++;
      if (c & 12) s.viables++;
    }
    F.limpia = s;
    filas.push(F);
    const anio = dia / p.diasPorAnio;
    const segundos = Math.round((Date.now() - t0) / 1000);
    process.stderr.write(`año ${anio.toFixed(2)} · ${mundo.N} organismos · zonas ${porZona.join('/')} · f ${(s.foto / s.n).toFixed(1)} · nuevos viables ${F.nuevosViables} · ${segundos} s (${Math.round(process.cpuUsage().user / 1e6)} de procesador)\n`);
    if (fin === null) {
      F = filaNueva(Math.floor(anio) + 1);
      // Sin redondear: con años de menos de medio segundo, `segundos` se queda en 0 y no pararía nunca.
      if (o.minutos > 0 && Date.now() - t0 > o.minutos * 60000) { guardarEstado(); process.stderr.write('se acaba el tiempo: queda guardado\n'); process.exit(3); }
      if (anio % GUARDAR_CADA === 0) guardarEstado();
    }
  }
}
writeFileSync(`${o.salida}.parcial`, JSON.stringify({
  semilla: mundo.semilla, letras: L, anios: dia / p.diasPorAnio, plazo: o.anios, diaFinArranque: mundo.arranque.diaFin, fin,
  segundos: Math.round(segundosAntes + (Date.now() - t0) / 1000),
  parametros: Object.fromEntries(['ganancia', 'costeToxico', 'mutacionLetra', 'ataqueCromosoma', 'movilidadCromosoma', 'reproduccionCromosoma', 'semillaCodigo', 'columnas', 'filas'].map((c) => [c, p[c]])),
  filas,
}, (_, x) => (typeof x === 'number' && !Number.isInteger(x) ? Number(x.toPrecision(6)) : x)));
renameSync(`${o.salida}.parcial`, o.salida);
if (o.estado) rmSync(o.estado, { force: true });
