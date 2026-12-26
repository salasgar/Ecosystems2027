// Informe del experimento 22 a partir de las corridas de crias.mjs, con las medidas y
// criterios de la ficha.
//
//   node herramientas/resumen-crias.mjs [--dir experimentos/22-crias-baratas-o-caras/resultados]
//
// Lee <dir>/corridas/<condición>_s<semilla>.json (solo las terminadas) y escribe
// <dir>/informe.txt, <dir>/resumen.csv (una fila por corrida y franja) y
// <dir>/serie.csv (reserva y testigo por año, condición y franja).

import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { numeroCsv } from './argumentos.mjs';

const i0 = process.argv.indexOf('--dir');
const dir = i0 > 0 ? process.argv[i0 + 1] : 'experimentos/22-crias-baratas-o-caras/resultados';
const CONDICIONES = ['base', 'sinest', 'diacorto', 'diacorto-sinest'];
const FRANJAS = ['0-22,5°', '22,5-45°', '45-67,5°', '67,5-90°'];
const OTONIO = 2, VERANO = 1;

const corridas = readdirSync(`${dir}/corridas`).filter((f) => f.endsWith('.json')).map((f) => {
  const r = JSON.parse(readFileSync(`${dir}/corridas/${f}`, 'utf8'));
  r.condicion = f.replace(/_s\d+\.json$/, '');
  return r;
}).sort((a, b) => CONDICIONES.indexOf(a.condicion) - CONDICIONES.indexOf(b.condicion) || a.semilla - b.semilla);

const media = (v) => (v.length ? v.reduce((a, b) => a + b, 0) / v.length : null);
const dt = (v) => { const m = media(v); return v.length > 1 ? Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / (v.length - 1)) : null; };
const f = (x, d = 3) => (x == null || !Number.isFinite(x) ? '—' : x.toFixed(d).replace('.', ','));
const lineas = [];
const di = (s = '') => lineas.push(s);

/** Muestras de los años medidos de una corrida: franja, estación y filtro de año. */
const de = (r, banda, est, filtro = () => true) =>
  r.muestras.filter((m) => m.banda === banda && m.est === est && m.anio >= r.anios - r.ventana && filtro(m));
const prom = (ms, fn) => media(ms.map(fn).filter((x) => x != null));

/** Cifras de una corrida y una franja en una estación. */
function cifras(r, banda, est = OTONIO) {
  const ms = de(r, banda, est).filter((m) => m.reserva);
  const c = { n: prom(ms, (m) => m.n), ocupacion: prom(de(r, banda, est), (m) => m.ocupacion) };
  for (const g of ['reserva', 'cap', 'umbral', 'vel', 'testigoReserva', 'testigoCap', 'testigoUmbral', 'testigoVel']) {
    c[g] = prom(ms, (m) => m[g][0]);
    c['dt_' + g] = prom(ms, (m) => m[g][1]);
  }
  c.dtTestigos = media([c.dt_testigoReserva, c.dt_testigoCap, c.dt_testigoUmbral].filter((x) => x != null));
  c.fundadores = prom(ms, (m) => m.fundadores100);
  // Medio año después de repartir las marcas solo vale el otoño del norte (cuarto 2):
  // el del sur cae el día del reparto.
  c.marcasCorto = est === OTONIO ? prom(ms.filter((m) => m.anio % 10 === 0 && m.cuarto === 2), (m) => m.marcas100)
    : prom(ms.filter((m) => m.anio % 10 === 0), (m) => m.marcas100);
  c.marcasLargo = prom(ms.filter((m) => m.anio % 10 === 9), (m) => m.marcas100);
  return c;
}

const porCond = (cond) => corridas.filter((r) => r.condicion === cond && r.terminada);
const conds = CONDICIONES.filter((c) => porCond(c).length);

di('Experimento 22. Años medidos: los 30 últimos. Franjas de |latitud|, norte y sur juntos.');
for (const c of conds) di(`${c}: semillas ${porCond(c).map((r) => r.semilla).join(', ')} (${porCond(c)[0].anios} años)`);

di('\n== 1. Reserva al nacer y su testigo (mediana, en unidades; media de las semillas), equinoccio de otoño ==');
di('condición     franja      reserva  testigo   ocup.  semilla a semilla (reserva)');
for (const c of conds) {
  for (let b = 0; b < 4; b++) {
    const v = porCond(c).map((r) => cifras(r, b));
    di(`${c.padEnd(16)} ${FRANJAS[b].padEnd(10)} ${f(Math.exp(media(v.map((x) => x.reserva))), 1).padStart(7)} ${f(Math.exp(media(v.map((x) => x.testigoReserva))), 1).padStart(8)} ${f(media(v.map((x) => x.ocupacion)), 2).padStart(6)}  ${v.map((x) => f(Math.exp(x.reserva), 0)).join(' ')}`);
  }
}

di('\nCriterio 1: D = ln reserva (67,5-90°) − ln reserva (0-22,5°); Dt, lo mismo con el testigo. Decide D − Dt.');
const resumen1 = {};
for (const c of conds) {
  const D = porCond(c).map((r) => cifras(r, 3).reserva - cifras(r, 0).reserva);
  const Dt = porCond(c).map((r) => cifras(r, 3).testigoReserva - cifras(r, 0).testigoReserva);
  const E = D.map((x, i) => x - Dt[i]);
  resumen1[c] = { E: media(E), neg: E.filter((x) => x < 0).length, n: E.length };
  di(`${c.padEnd(16)} D = ${f(media(D))} (${D.map((x) => f(x, 2)).join(' ')})   Dt = ${f(media(Dt))} (${Dt.map((x) => f(x, 2)).join(' ')})`);
  di(`${''.padEnd(16)} D − Dt = ${f(media(E))} ± ${f(dt(E) / Math.sqrt(E.length))} (negativo en ${resumen1[c].neg} de ${E.length}: ${E.map((x) => f(x, 2)).join(' ')})`);
}
for (const [con, sin] of [['base', 'sinest'], ['diacorto', 'diacorto-sinest']]) {
  if (!resumen1[con]) continue;
  const a = resumen1[con], s = resumen1[sin];
  const signo = Math.max(a.neg, a.n - a.neg);
  const cumple = a.n === 6 && signo === 6 && Math.abs(a.E) >= 0.1 && s && Math.abs(s.E) < Math.abs(a.E) / 2;
  di(`  ${con}: D − Dt con el mismo signo en ${signo} de ${a.n}; |media| ≥ 0,10: ${Math.abs(a.E) >= 0.1 ? 'sí' : 'no'}; control sin estaciones < mitad: ${s ? (Math.abs(s.E) < Math.abs(a.E) / 2 ? 'sí' : 'no') : '—'} → ${cumple ? 'HAY' : 'NO hay'} diferencia por latitud según el criterio`);
}
di('\nLn reserva − ln testigo en cada franja, equinoccio de otoño (negativo = reserva por debajo de su testigo)');
for (const c of conds) {
  di(`${c.padEnd(16)} ` + [0, 1, 2, 3].map((b) => {
    const v = porCond(c).map((r) => { const x = cifras(r, b); return x.reserva - x.testigoReserva; });
    return `${FRANJAS[b]}: ${f(media(v))} (neg. en ${v.filter((x) => x < 0).length} de ${v.length})`;
  }).join('  '));
}

di('\n== 2. Vida y crías (nacidos en los años medidos, menos los dos últimos), por franja de nacimiento ==');
for (const c of conds) {
  di(`\n${c}`);
  di('franja     reserva  crías/org.  llega a criar  hijos que crían | por quintil de reserva: reserva / crías / hijos que crían');
  for (let b = 0; b < 4; b++) {
    const v = porCond(c).map((r) => r.vidas[b]);
    const m = (fn) => media(v.map(fn));
    di(`${FRANJAS[b].padEnd(10)} ${f(m((x) => x.reserva), 1).padStart(7)} ${f(m((x) => x.hijos), 2).padStart(11)} ${f(m((x) => x.crian), 3).padStart(14)} ${f(m((x) => x.hijosQueCrian), 3).padStart(16)} | ` +
      [0, 1, 2, 3, 4].map((q) => `${f(m((x) => x.quintiles[q].reserva), 0)}/${f(m((x) => x.quintiles[q].hijos), 2)}/${f(m((x) => x.quintiles[q].hijosQueCrian), 3)}`).join('  '));
  }
  const mejor = [0, 1, 2, 3].map((b) => porCond(c).map((r) => {
    const q = r.vidas[b].quintiles.map((x) => x.hijosQueCrian);
    return q.indexOf(Math.max(...q)) + 1;
  }));
  di(`quintil (1 = reserva más baja) con más hijos que crían, semilla a semilla: ${mejor.map((v, b) => `${FRANJAS[b]}: ${v.join('')}`).join('  ')}`);
  di('  según la estación local de nacimiento (primavera, verano, otoño, invierno): reserva / hijos que crían');
  for (let b = 0; b < 4; b++) {
    di(`  ${FRANJAS[b].padEnd(10)} ` + [0, 1, 2, 3].map((e) => {
      const v = porCond(c).map((r) => r.vidas[b].porEstacion[e]).filter((x) => x.nacidos > 100);
      return v.length ? `${f(media(v.map((x) => x.reserva)), 0)}/${f(media(v.map((x) => x.hijosQueCrian)), 3)}` : '—';
    }).join('  '));
  }
}

di('\n== 3. ¿Una joroba o dos? Fracción de muestras con dos jorobas (todas las fechas) ==');
for (const c of conds) {
  di(`${c.padEnd(16)} ` + [0, 1, 2, 3].map((b) => {
    const ms = porCond(c).flatMap((r) => [0, 1, 2, 3].flatMap((e) => de(r, b, e))).filter((m) => m.reservaJorobas != null);
    return `${FRANJAS[b]}: ${f(100 * media(ms.map((m) => m.reservaJorobas)), 1)} % (testigo ${f(100 * media(ms.map((m) => m.testigoReservaJorobas)), 1)} %, ${ms.length} muestras)`;
  }).join('  '));
}

di('\n== 4. Variedad por franja (media de las semillas) ==');
const MEDIDAS = [['dtTestigos', 'MEDIDA PRINCIPAL: desv. de ln de los testigos (reserva, capacidad, umbral)', 3],
  ['marcasCorto', 'marcas distintas en 100, medio año después de repartirlas', 1],
  ['marcasLargo', 'marcas distintas en 100, nueve años y medio después', 1],
  ['fundadores', 'fundadores distintos en 100', 2],
  ['dt_reserva', 'desv. de ln de la reserva', 3], ['dt_cap', 'desv. de ln de la capacidad', 3],
  ['dt_umbral', 'desv. de ln del umbral', 3], ['dt_vel', 'desv. de la velocidad', 4]];
for (const est of [OTONIO, VERANO]) {
  di(`\n-- ${est === OTONIO ? 'Equinoccio de otoño (todo lleno)' : 'Solsticio de verano'} --`);
  for (const [clave, nombre, d] of MEDIDAS) {
    di(nombre);
    for (const c of conds) {
      const v = porCond(c).map((r) => [0, 1, 2, 3].map((b) => cifras(r, b, est)[clave]));
      const razon = v.map((x) => x[0] / x[3]).filter(Number.isFinite);
      di(`  ${c.padEnd(16)} ` + [0, 1, 2, 3].map((b) => f(media(v.map((x) => x[b]).filter((x) => x != null)), d).padStart(7)).join(' ') +
        `   ecuador/polo ${f(media(razon), 2)} (≥1,2 en ${razon.filter((x) => x >= 1.2).length} de ${razon.length})`);
    }
  }
}

di('\n== 5. Los otros genes (mediana: gen | testigo), equinoccio de otoño ==');
for (const g of ['cap', 'umbral', 'vel']) {
  const G = g[0].toUpperCase() + g.slice(1);
  di(g);
  for (const c of conds) {
    di(`  ${c.padEnd(16)} ` + [0, 1, 2, 3].map((b) => {
      const v = porCond(c).map((r) => cifras(r, b));
      const u = (x) => (g === 'vel' ? f(x, 3) : f(Math.exp(x), 0));
      return `${u(media(v.map((x) => x[g])))}|${u(media(v.map((x) => x['testigo' + G])))}`.padStart(13);
    }).join(' '));
  }
}

writeFileSync(`${dir}/informe.txt`, lineas.join('\n') + '\n');
console.log(lineas.join('\n'));

// CSV por corrida y franja.
const claves = ['n', 'ocupacion', 'reserva', 'testigoReserva', 'cap', 'testigoCap', 'umbral', 'testigoUmbral', 'vel', 'testigoVel',
  'dt_reserva', 'dt_cap', 'dt_umbral', 'dt_vel', 'dtTestigos', 'fundadores', 'marcasCorto', 'marcasLargo'];
const csv = [['condicion', 'semilla', 'franja', 'estacion', ...claves, 'criasPorOrganismo', 'fraccionCrian', 'hijosQueCrian'].join(';')];
for (const r of corridas.filter((x) => x.terminada)) {
  for (let b = 0; b < 4; b++) {
    for (const e of [0, 1, 2, 3]) {
      const c = cifras(r, b, e);
      const v = e === OTONIO ? r.vidas[b] : null;
      csv.push([r.condicion, r.semilla, FRANJAS[b], ['primavera', 'verano', 'otoño', 'invierno'][e], ...claves.map((k) => numeroCsv(c[k])),
        ...(v ? [v.hijos, v.crian, v.hijosQueCrian].map(numeroCsv) : ['', '', ''])].join(';'));
    }
  }
}
writeFileSync(`${dir}/resumen.csv`, csv.join('\n') + '\n');

const serie = ['condicion;anio;franja;reserva;testigoReserva;semillas'];
for (const c of conds) {
  const rs = porCond(c);
  for (let a = 0; a < rs[0].anios; a++) {
    for (let b = 0; b < 4; b++) {
      const ms = rs.flatMap((r) => r.muestras.filter((m) => m.anio === a && m.banda === b && m.est === OTONIO && m.reserva));
      if (ms.length) serie.push([c, a + 1, FRANJAS[b], numeroCsv(Math.exp(media(ms.map((m) => m.reserva[0])))), numeroCsv(Math.exp(media(ms.map((m) => m.testigoReserva[0])))), rs.length].join(';'));
    }
  }
}
writeFileSync(`${dir}/serie.csv`, serie.join('\n') + '\n');
