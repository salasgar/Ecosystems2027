// Rutas metabólicas con nutrientes y tóxicos en el medio (experimento 32): cálculo previo, sin
// simular. Para cada tabla de rutas mira si la mejor manera de vivir depende de la zona.
//
//   node herramientas/rutas-medio.mjs [--tablas 1-100] [--luz 2] [--nutriente 2] [--toxico 1]
//        [--costes 0.1,0.2,0.3] [--rutas 5] [--detalle si] [--azar 20000 --prob 0.5]
//
// Cuatro zonas: al oeste entra A y al este, B (`nutriente` unidades por ciclo de cada una); en la
// mitad sur entra además C (`toxico` por ciclo). C daña al acumularse, venga del medio o de las
// rutas del propio organismo, en cualquier zona. La luz es igual en todas. Un tóxico no hace daño si alguna ruta del organismo puede gastar todo lo que entra; si
// no, se acumula y mata. Es el régimen estacionario de js/motor/rutas.js con esas entradas.
//
// Se recorren todos los conjuntos de hasta `rutas` rutas, sin las que queman reserva (nunca
// ayudan a vivir). El ESPECIALISTA de una zona es el de más margen en ella. El GENERALISTA es
// el conjunto viable en todas las zonas comparadas con más margen medio. La VENTAJA del
// especialista es cuánto más margen tiene en su zona, en tanto por uno: (especialista −
// generalista) / especialista, y de las zonas comparadas se toma la menor.
//
// Con --azar N, en vez de eso sortea N organismos por tabla, cada ruta y cada uno de los 4
// testigos con probabilidad `prob`, y cuenta cuántos son viables en cada zona.

import { tablaDeRutas, textoRuta, LUZ, ENERGIA } from '../js/motor/rutas.js';
import { crearAzar, uniforme } from '../js/motor/azar.js';

const args = process.argv.slice(2);
const opcion = (n, d) => { const k = args.indexOf(`--${n}`); return k < 0 ? d : args[k + 1]; };
const [desde, hasta] = opcion('tablas', '1-100').split('-').map(Number);
const luz = Number(opcion('luz', 2)), nutriente = Number(opcion('nutriente', 2)), toxico = Number(opcion('toxico', 1));
const costes = opcion('costes', '0.1,0.2,0.3').split(',').map(Number);
const MAX = Number(opcion('rutas', 5));
const S = 6, R = 24, Q = 4, GASTO = 1.01, A = 2, B = 3, C = 4;
const ZONAS = [
  { nombre: 'oeste', entra: { [A]: nutriente }, toxicas: [C] },
  { nombre: 'este', entra: { [B]: nutriente }, toxicas: [C] },
  { nombre: 'oeste con tóxico', entra: { [A]: nutriente, [C]: toxico }, toxicas: [C] },
  { nombre: 'este con tóxico', entra: { [B]: nutriente, [C]: toxico }, toxicas: [C] },
];

const cuantas = new Int32Array(S), entra = new Float64Array(S), nueva = new Float64Array(S), sale = new Float64Array(S);
/** Energía neta por ciclo con las rutas `rs` en una zona; −Infinity si se envenena. */
function neta(t, rs, n, aporte, toxicas) {
  cuantas.fill(0);
  for (let i = 0; i < n; i++) cuantas[t.reactivo[rs[i]]]++;
  entra.set(aporte);
  for (let v = 0; v < 200; v++) {
    for (let s = 0; s < S; s++) sale[s] = cuantas[s] ? Math.min(Q, entra[s] / cuantas[s]) : 0;
    if (cuantas[ENERGIA]) sale[ENERGIA] = Q; // las que queman reserva gastan siempre el máximo
    nueva.set(aporte);
    for (let i = 0; i < n; i++) { const p = t.producto[rs[i]]; if (p !== LUZ) nueva[p] += t.rendimiento[rs[i]] * sale[t.reactivo[rs[i]]]; }
    let cambio = 0;
    for (let s = 2; s < S; s++) { cambio = Math.max(cambio, Math.abs(nueva[s] - entra[s])); entra[s] = nueva[s]; }
    entra[ENERGIA] = 0;
    if (cambio < 1e-9) break;
  }
  for (const s of toxicas) if (entra[s] > cuantas[s] * Q + 1e-9 || (entra[s] > 1e-9 && cuantas[s] === 0)) return -Infinity;
  return nueva[ENERGIA] - cuantas[ENERGIA] * Q;
}

const aportes = ZONAS.map((z) => { const v = new Float64Array(S); v[LUZ] = luz; for (const [s, x] of Object.entries(z.entra)) v[s] = x; return v; });
const COMPARACIONES = { nutrientes: [0, 1], toxico: [0, 2], 'las dos cosas': [0, 1, 2, 3] };
const cuenta = {};
const f = (v) => (Number.isFinite(v) ? v.toFixed(2).replace('.', ',') : '—');

const azar = Number(opcion('azar', 0));
if (azar > 0) {
  const prob = Number(opcion('prob', 0.5));
  const rs = new Int32Array(R);
  console.log(`luz ${luz}, nutriente ${nutriente}, tóxico ${toxico}: viables de ${azar} organismos al azar por tabla, cada ruta con probabilidad ${prob}`);
  for (const coste of costes) {
    const suma = ZONAS.map(() => []);
    for (let semilla = desde; semilla <= hasta; semilla++) {
      const t = tablaDeRutas(semilla, S, R);
      const est = crearAzar(1000000 + semilla);
      const viables = ZONAS.map(() => 0);
      for (let k = 0; k < azar; k++) {
        let n = 0, testigos = 0;
        for (let r = 0; r < R; r++) if (uniforme(est) < prob) rs[n++] = r;
        for (let r = 0; r < 4; r++) if (uniforme(est) < prob) testigos++;
        ZONAS.forEach((z, j) => { if (neta(t, rs, n, aportes[j], z.toxicas) > GASTO + coste * (n + testigos)) viables[j]++; });
      }
      viables.forEach((v, j) => suma[j].push(v / azar));
    }
    ZONAS.forEach((z, j) => {
      const o = suma[j].sort((a, b) => a - b);
      console.log(`coste ${coste} | ${z.nombre} | mediana ${(100 * o[o.length >> 1]).toFixed(3)} % | tablas con alguno ${o.filter((v) => v > 0).length} de ${o.length}`);
    });
  }
  process.exit(0);
}

for (let semilla = desde; semilla <= hasta; semilla++) {
  const t = tablaDeRutas(semilla, S, R);
  const utiles = [...Array(R).keys()].filter((r) => t.reactivo[r] !== ENERGIA);
  const lista = [];
  const rs = new Int32Array(MAX);
  const recorrer = (k, n) => {
    if (n > 0) {
      const e = ZONAS.map((z, j) => neta(t, rs, n, aportes[j], z.toxicas));
      if (e.some((x) => x > GASTO)) lista.push([Array.from(rs.subarray(0, n)), e]);
    }
    if (n === MAX) return;
    for (let i = k; i < utiles.length; i++) { rs[n] = utiles[i]; recorrer(i + 1, n + 1); }
  };
  recorrer(0, 0);
  for (const coste of costes) {
    const margen = (x, z) => x[1][z] - GASTO - coste * x[0].length;
    const mejor = ZONAS.map((_, z) => lista.reduce((m, x) => (margen(x, z) > (m ? margen(m, z) : 0) ? x : m), null));
    for (const [nombre, zonas] of Object.entries(COMPARACIONES)) {
      const c = (cuenta[`${coste}|${nombre}`] ??= { tablas: 0, todas: 0, distintos: 0, sinGeneralista: 0, v5: 0, v20: 0, buenas: [] });
      c.tablas++;
      if (zonas.some((z) => !mejor[z])) continue;
      c.todas++;
      const firmas = new Set(zonas.map((z) => mejor[z][0].join(',')));
      if (firmas.size < 2) continue;
      c.distintos++;
      let g = null, mg = -Infinity;
      for (const x of lista) {
        const ms = zonas.map((z) => margen(x, z));
        if (ms.some((v) => !(v > 0))) continue;
        const media = ms.reduce((a, b) => a + b, 0) / ms.length;
        if (media > mg) { mg = media; g = x; }
      }
      const ventaja = g ? Math.min(...zonas.map((z) => 1 - margen(g, z) / margen(mejor[z], z))) : Infinity;
      if (!g) c.sinGeneralista++;
      if (ventaja >= 0.05) c.v5++;
      if (ventaja >= 0.2) { c.v20++; c.buenas.push(semilla); }
      if (opcion('detalle', 'no') === 'si') {
        console.log(`tabla ${semilla} coste ${coste} ${nombre}: ${zonas.map((z) => `${ZONAS[z].nombre} [${mejor[z][0].map((r) => textoRuta(t, r)).join('; ')}] margen ${f(margen(mejor[z], z))}`).join(' | ')} | generalista ${g ? `[${g[0]}] ${zonas.map((z) => f(margen(g, z))).join(' / ')}` : 'ninguno'} | ventaja ${f(ventaja)}`);
      }
    }
  }
}
console.log(`luz ${luz}, nutriente ${nutriente}, tóxico ${toxico}, hasta ${MAX} rutas, tablas ${desde}-${hasta}`);
console.log('coste | qué cambia entre zonas | tablas | con vida posible en todas | mejor conjunto distinto | ventaja ≥ 5 % | ventaja ≥ 20 % | sin generalista de hasta ese número de rutas');
for (const [k, c] of Object.entries(cuenta)) console.log(`${k.replace('|', ' | ')} | ${c.tablas} | ${c.todas} | ${c.distintos} | ${c.v5} | ${c.v20} | ${c.sinGeneralista} | ${c.buenas.join(',')}`);
