// Rutas metabólicas al azar (experimento 17): ¿qué fracción de los organismos al
// azar es viable? Es un cálculo, no una simulación: para cada tabla de rutas se
// recorren TODOS los subconjuntos de rutas y se calcula la energía neta por ciclo
// que saca cada uno de la luz en régimen estacionario (js/motor/rutas.js).
//
//   node herramientas/rutas-al-azar.mjs [--tablas 1-100] [--luces 6,5,4,3,2.5,2]
//        [--costes 0.05,0.1,0.2] [--sustancias 6] [--rutas 24] [--capacidadRuta 4]
//        [--testigos 4] [--gasto 1.01] [--detalle 0] [--muestra 0] [--energiaInicial 180]
//        [--ciclosPorDia 100] [--hilos 4]
//
// Un organismo es viable si la energía neta supera el gasto fijo más el coste de
// las rutas que tiene: neta > gasto + costeRuta · (rutas + testigos).
// «luz» es la que recibe por ciclo (ganancia / 2 con luz uniforme).
//
// Un subconjunto viable es MÍNIMO si ningún subconjunto suyo es viable: son las
// maneras distintas de vivir que admite la tabla.
//
// Con --muestra N se sortean además N organismos por tabla, cada ruta y cada testigo
// con probabilidad 1/2, como en la siembra. Sirve para dos cosas: cotejar la
// fracción viable del recuento exacto y saber cuántos de los que no son viables
// siguen vivos al día siguiente (los que la reposición puede clonar). Lo que dura
// uno que pierde energía es energiaInicial / pérdida por ciclo.
//
// --detalle 1 escribe cada tabla; --detalle 2, además, sus maneras mínimas.

import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { tablaDeRutas, textoRuta } from '../js/motor/rutas.js';
import { crearAzar, entero32 } from '../js/motor/azar.js';
import { crearEvaluador, candidatosDe, minimosDe, bits, combinaciones } from './rutas-maneras.mjs';

const f = (v, n = 3) => (Number.isFinite(v) ? String(Number(v.toPrecision(n))).replace('.', ',') : '—');
const unoDeCada = (fr) => (fr > 0 ? `1 de cada ${f(1 / fr)}` : 'ninguno');

/** Todo lo de una tabla: devuelve { texto, filas }. */
function calculaTabla(semilla, o, luces, costes) {
  const S = o.sustancias, R = o.rutas, q = o.capacidadRuta, T = o.testigos, gasto = o.gasto;
  const tabla = tablaDeRutas(semilla, S, R);
  const { reactivo, producto, rendimiento } = tabla;
  const totalGenomas = 2 ** (R + T);
  const lineas = [];

  const evalua = crearEvaluador(tabla, q);
  const luzMax = luces[0];
  // Candidatos: los que con la luz mayor sacan más que el gasto fijo.
  const candidatos = candidatosDe(tabla, q, luzMax, gasto, evalua);

  if (o.detalle) {
    lineas.push(`\n## Tabla ${semilla}`);
    for (let r = 0; r < R; r++) lineas.push(`  ruta ${String(r).padStart(2)}: ${textoRuta(tabla, r)}`);
  }

  // Muestra sorteada: viables y vivos al día siguiente, por luz y coste.
  const deMuestra = new Map();
  if (o.muestra > 0) {
    const az = crearAzar(1000000 + semilla);
    for (const luz of luces) for (const coste of costes) deMuestra.set(`${luz}|${coste}`, [0, 0, 0]);
    for (let k = 0; k < o.muestra; k++) {
      const mascara = entero32(az) >>> (32 - R);
      const n = bits(mascara) + (T > 0 ? bits(entero32(az) >>> (32 - T)) : 0);
      for (const luz of luces) {
        const neta = evalua(mascara, luz);
        for (const coste of costes) {
          const c = deMuestra.get(`${luz}|${coste}`);
          const balance = neta - gasto - coste * n;
          if (balance > 0) { c[0]++; continue; }
          const vida = o.energiaInicial / -balance;
          if (vida > o.ciclosPorDia) c[1]++;
          if (vida > 2 * o.ciclosPorDia) c[2]++;
        }
      }
    }
  }

  const filas = [];
  let actuales = candidatos;
  for (const luz of luces) {
    const conNeta = [];
    for (const mascara of actuales) {
      const neta = evalua(mascara, luz);
      if (neta > gasto) conNeta.push([mascara, neta, bits(mascara)]);
    }
    actuales = conNeta.map((x) => x[0]);
    for (const coste of costes) {
      let viables = 0, conTestigos = 0, mejor = -Infinity, mejorMascara = 0;
      const lista = [];
      for (const [mascara, neta, n] of conNeta) {
        const margen = neta - gasto - coste * n;
        if (!(margen > 0)) continue;
        viables++;
        for (let t = 0; t <= T && coste * t < margen; t++) conTestigos += combinaciones(T, t);
        lista.push([mascara, n, margen]);
        if (margen > mejor) { mejor = margen; mejorMascara = mascara; }
      }
      // Mínimos: los viables que no contienen a otro viable.
      const minimos = minimosDe(lista);
      const fila = {
        tabla: semilla, luz, coste, viables, fraccion: conTestigos / totalGenomas, minimos: minimos.length,
        menor: minimos.length ? minimos[0][1] : 0,
        mayor: minimos.length ? minimos[minimos.length - 1][1] : 0,
        mejor, rutasDelMejor: bits(mejorMascara),
        unaSola: minimos.some((m) => m[1] === 1),
      };
      if (o.muestra > 0) {
        const [v, d1, d2] = deMuestra.get(`${luz}|${coste}`);
        fila.viablesMuestra = v / o.muestra; fila.vivosUnDia = d1 / o.muestra; fila.vivosDosDias = d2 / o.muestra;
      }
      filas.push(fila);
      if (o.detalle) {
        lineas.push(`  luz ${f(luz)}, costeRuta ${f(coste)}: viables ${viables} (${unoDeCada(fila.fraccion)}), ` +
          (o.muestra > 0 ? `en la muestra, viables ${f(100 * fila.viablesMuestra)} %, vivos al día siguiente sin ser viables ${f(100 * fila.vivosUnDia)} %, a los dos días ${f(100 * fila.vivosDosDias)} %; ` : '') +
          `maneras mínimas ${minimos.length}` + (minimos.length ? `, de ${fila.menor} a ${fila.mayor} rutas; mejor margen ${f(mejor)} con ${fila.rutasDelMejor} rutas` : ''));
        if (o.detalle > 1) {
          for (const [mascara, n, margen] of minimos.slice(0, 12)) {
            const rutas = [];
            for (let r = 0; r < R; r++) if ((mascara >>> r) & 1) rutas.push(`${r}: ${textoRuta(tabla, r)}`);
            lineas.push(`      [${n} rutas, margen ${f(margen)}] ${rutas.join(' · ')}`);
          }
          if (minimos.length > 12) lineas.push(`      … y ${minimos.length - 12} más`);
        }
      }
    }
  }
  return { semilla, texto: lineas.join('\n'), filas };
}

if (!isMainThread) {
  const { o, luces, costes } = workerData;
  parentPort.on('message', (semilla) => {
    if (semilla === null) process.exit(0);
    parentPort.postMessage(calculaTabla(semilla, o, luces, costes));
  });
} else {
  const o = {
    tablas: '1-100', luces: '6,5,4,3,2.5,2', costes: '0.05,0.1,0.2', sustancias: 6, rutas: 24,
    capacidadRuta: 4, testigos: 4, gasto: 1.01, detalle: 0, muestra: 0, energiaInicial: 180, ciclosPorDia: 100, hilos: 4,
  };
  const args = process.argv.slice(2);
  for (let i = 0; i < args.length; i += 2) {
    const nombre = args[i].replace(/^--/, '');
    if (!(nombre in o)) { console.error(`Opción desconocida: ${args[i]}`); process.exit(1); }
    o[nombre] = typeof o[nombre] === 'number' ? Number(args[i + 1]) : args[i + 1];
  }
  const [desde, hasta] = o.tablas.includes('-') ? o.tablas.split('-').map(Number) : [Number(o.tablas), Number(o.tablas)];
  const luces = o.luces.split(',').map(Number).sort((a, b) => b - a);
  const costes = o.costes.split(',').map(Number);
  if (o.rutas > 30) { console.error('Como mucho 30 rutas.'); process.exit(1); }

  console.log(`# sustancias=${o.sustancias} rutas=${o.rutas} capacidadRuta=${o.capacidadRuta} testigos=${o.testigos} gasto=${o.gasto} tablas=${desde}-${hasta}` +
    (o.muestra > 0 ? ` muestra=${o.muestra} energiaInicial=${o.energiaInicial} ciclosPorDia=${o.ciclosPorDia}` : ''));
  console.log(`# luces=${luces.join(' ')} costes=${costes.join(' ')}`);

  const resultados = new Map();
  let siguiente = desde, escrita = desde;
  await new Promise((resuelve) => {
    let vivos = 0;
    for (let h = 0; h < Math.min(o.hilos, hasta - desde + 1); h++) {
      const w = new Worker(new URL(import.meta.url), { workerData: { o, luces, costes } });
      vivos++;
      const dar = () => { w.postMessage(siguiente <= hasta ? siguiente++ : null); };
      w.on('message', (res) => {
        resultados.set(res.semilla, res);
        // Se escribe en orden de tabla, según van estando.
        while (resultados.has(escrita)) { const t = resultados.get(escrita).texto; if (t) console.log(t); escrita++; }
        dar();
      });
      w.on('exit', () => { if (--vivos === 0) resuelve(); });
      dar();
    }
  });

  const mediana = (v) => { const s = [...v].sort((a, b) => a - b); return s.length ? (s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2) : NaN; };
  console.log('\n## Resumen por luz y coste de cada ruta');
  console.log('«en rango»: viable entre 1 de cada 10 000 y 1 de cada 10 millones. «varias»: en rango y con 3 o más maneras mínimas. «varias sin atajo»: además, ninguna de una sola ruta.');
  console.log('luz;costeRuta;tablas;con algún viable;viable 1 de cada (mediana entre las que tienen);en rango;varias;varias sin atajo;maneras mínimas (mediana);rutas de la menor (mediana)' +
    (o.muestra > 0 ? ';% vivos al día siguiente sin ser viables (mediana de todas)' : ''));
  for (const luz of luces) {
    for (const coste of costes) {
      const filas = [];
      for (let t = desde; t <= hasta; t++) filas.push(...resultados.get(t).filas.filter((x) => x.luz === luz && x.coste === coste));
      const con = filas.filter((x) => x.viables > 0);
      const enRango = con.filter((x) => x.fraccion <= 1e-4 && x.fraccion >= 1e-7);
      const varias = enRango.filter((x) => x.minimos >= 3);
      console.log([f(luz), f(coste), filas.length, con.length, f(1 / mediana(con.map((x) => x.fraccion))), enRango.length,
        varias.length, varias.filter((x) => !x.unaSola).length, f(mediana(con.map((x) => x.minimos))), f(mediana(con.map((x) => x.menor))),
        ...(o.muestra > 0 ? [f(100 * mediana(filas.map((x) => x.vivosUnDia)))] : [])].join(';'));
    }
  }
  console.log('\n## Tablas «varias sin atajo», por luz y coste');
  for (const luz of luces) {
    for (const coste of costes) {
      const lista = [];
      for (let t = desde; t <= hasta; t++) {
        for (const x of resultados.get(t).filas) {
          if (x.luz === luz && x.coste === coste && x.fraccion <= 1e-4 && x.fraccion >= 1e-7 && x.minimos >= 3 && !x.unaSola) lista.push(`${t} (${x.minimos} maneras, ${unoDeCada(x.fraccion)})`);
        }
      }
      if (lista.length) console.log(`luz ${f(luz)}, costeRuta ${f(coste)}: ${lista.join(' · ')}`);
    }
  }
}
