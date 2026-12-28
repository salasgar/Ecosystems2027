// Análisis POSTERIOR del experimento 24: cuentas pensadas DESPUÉS de ver los datos de la tanda, porque
// los parásitos especializados se extinguieron en todas las semillas y tres preguntas quedaron sin contestar.
// No deciden ningún criterio de la ficha; los que deciden están en herramientas/parasitos-analisis.mjs.
//
//   node herramientas/parasitos-posterior.mjs [carpeta de crudos] [carpeta de resultados]
//
// Escribe posterior.txt (lo mismo que sale por pantalla), posterior-semillas.csv, posterior-lustros.csv
// y posterior-primeros-anios.csv.

import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const E = fileURLToPath(new URL('../experimentos/24-parasitos/', import.meta.url));
const CRUDOS = process.argv[2] ?? '/tmp/eco-cola/exp24-crudos';
const R = process.argv[3] ?? join(E, 'resultados');
const DISTINTA = 0.702;
const T975 = [NaN, 12.706, 4.303, 3.182, 2.776, 2.571, 2.447, 2.365, 2.306, 2.262, 2.228, 2.201, 2.179, 2.16, 2.145, 2.131, 2.12, 2.11, 2.101, 2.093, 2.086, 2.08, 2.074];

const val = (v) => v.filter(Number.isFinite);
const suma = (v) => v.reduce((a, b) => a + b, 0);
const media = (v) => { const w = val(v); return w.length ? suma(w) / w.length : NaN; };
const geo = (v) => Math.exp(media(v.map((x) => (x > 0 ? Math.log(x) : NaN))));
const varianza = (v) => { const w = val(v), m = media(w); return suma(w.map((x) => (x - m) ** 2)) / (w.length - 1); };
const cifra = (x, n = 3) => (Number.isFinite(x) ? String(Number(x.toPrecision(n))).replace('.', ',') : '—');
const t975 = (gl) => T975[Math.max(1, Math.min(T975.length - 1, Math.floor(gl)))]; // hacia abajo: intervalo algo más ancho
/** Media de v e intervalo del 95 %. */
const intervalo = (v) => { const w = val(v), e = t975(w.length - 1) * Math.sqrt(varianza(w) / w.length); return { n: w.length, m: media(w), a: media(w) - e, b: media(w) + e }; };
/** Diferencia de medias de dos muestras independientes (Welch). */
function independientes(x, y) {
  const a = val(x), b = val(y), va = varianza(a) / a.length, vb = varianza(b) / b.length;
  const gl = (va + vb) ** 2 / (va ** 2 / (a.length - 1) + vb ** 2 / (b.length - 1));
  const m = media(a) - media(b), e = t975(gl) * Math.sqrt(va + vb);
  return { n: `${a.length} y ${b.length}`, m, a: m - e, b: m + e };
}
const texto = (q, g = (x) => x) => (q.n === 0 || (typeof q.n === 'number' && q.n < 3) ? `${cifra(g(q.m))} (${q.n} semillas)` : `${cifra(g(q.m))} (95 %: ${cifra(g(q.a))} a ${cifra(g(q.b))}; ${q.n} semillas)`);
const corregida = (d) => (d < 0.65 ? -DISTINTA * Math.log(1 - d / DISTINTA) : NaN);

const S = new Map();
for (const f of readdirSync(CRUDOS).filter((a) => a.endsWith('.json')).sort()) {
  const [, serie, semilla] = f.match(/^(.*)-(\d+)\.json$/);
  const d = JSON.parse(readFileSync(join(CRUDOS, f), 'utf8'));
  delete d.genomas;
  if (!S.has(serie)) S.set(serie, new Map());
  S.get(serie).set(Number(semilla), d);
}
const corridas = (s) => [...S.get(s)].sort((a, b) => a[0] - b[0]);
const A = [...S.values()][0].values().next().value.parametros.diasPorAnio;
const anio = (x) => x.dia / A;
const salida = [];
const di = (t = '') => { salida.push(t); console.log(t); };

di('Experimento 24, análisis POSTERIOR (pensado después de ver los datos; no decide ningún criterio)');

di('\nA. Cuándo se extinguen (años desde el principio; los parásitos entran en el año 5)');
di('   Una corrida en la que los hospedadores mueren antes de que entren los parásitos no dice nada de los parásitos.');
const filas = [];
for (const [s] of S) {
  if (/sin/.test(s)) continue;
  const f = corridas(s).map(([n, d]) => ({
    n, antes: d.siembra === null, parasitos: d.sinParasitos === null ? NaN : d.sinParasitos / A, hosp: d.extinta === null ? NaN : d.extinta / A,
  }));
  const p = val(f.filter((x) => !x.antes).map((x) => x.parasitos)).sort((a, b) => a - b);
  const entran = f.filter((x) => !x.antes).length;
  di(`   ${s}: parásitos extinguidos en ${p.length} de ${entran}${p.length ? ` (año ${cifra(p[0])} a ${cifra(p.at(-1))}, mediana ${cifra((p[(p.length - 1) >> 1] + p[p.length >> 1]) / 2)})` : ''}; hospedadores extinguidos con ellos en ${f.filter((x) => !x.antes && x.hosp > 0).length}${f.some((x) => x.antes) ? `; ${f.filter((x) => x.antes).length} sin parásitos, los hospedadores murieron antes` : ''}`);
}

// ------------------------------------------------------------------ mientras hay parásitos
const ESPECIALIZADAS = ['u0.05', 'u0.1', 'u0.15', 'u0.2', 'u0.3', 'u0.2-m0.25'];
const conInfectados = (d) => d.anuales.filter((x) => anio(x) > 10 && x.gen !== undefined && x.infectadosAntes >= 0.05);
const ventaja = (x) => (x?.mismoNivel && x.mismoNivel.n >= 150 && x.mismoNivel.descendientes >= 150 && x.mismoNivel.descendencia3.every(Number.isFinite) ? x.mismoNivel.descendencia3[0] - x.mismoNivel.descendencia3[2] : NaN);
const ritmo = (v, mu) => { const w = v.filter((x) => x && x.gen > 0 && Number.isFinite(x.cambioInutiles)); return w.length ? suma(w.map((x) => corregida(x.cambioInutiles))) / (suma(w.map((x) => x.gen)) * mu * DISTINTA) : NaN; };
di('\nB. Mientras hay parásitos: años 11 en adelante que empiezan con un 5 % de infectados o más, y los MISMOS años de los controles con');
di('   la misma semilla (son el mismo mundo hasta el año 5). Cuenta la semilla que tenga 5 años así.');
for (const s of ESPECIALIZADAS) {
  if (!S.has(s)) continue;
  const m025 = s.endsWith('m0.25');
  for (const c of m025 ? ['todos-m0.25'] : ['sin', 'todos']) {
    const v = [], r = [], t = [], propias = [], rp = [];
    for (const [n, d] of corridas(s)) {
      const k = S.get(c)?.get(n);
      if (!k) continue;
      const aa = conInfectados(d);
      const deK = new Map(k.anuales.map((x) => [x.dia, x]));
      const pares = aa.map((x) => [ventaja(x), ventaja(deK.get(x.dia))]).filter((q) => q.every(Number.isFinite));
      if (pares.length >= 5) { v.push(media(pares.map((q) => q[0] - q[1]))); propias.push(media(pares.map((q) => q[0]))); }
      const rr = aa.length >= 5 ? ritmo(aa, d.parametros.mutacionLetra) : NaN, rk = aa.length >= 5 ? ritmo(aa.map((x) => deK.get(x.dia)), d.parametros.mutacionLetra) : NaN;
      r.push(Math.log(rr / rk)); rp.push(rr);
      const deM = new Map(k.muestras.map((x) => [x.dia, x]));
      const ma = d.muestras.filter((x) => anio(x) > 10 && x.infectados >= 0.05 * x.N && deM.has(x.dia));
      const tt = aa.length >= 5 ? media(ma.map((x) => Math.log(x.hosp.tipos / deM.get(x.dia).hosp.tipos))) : NaN;
      t.push(tt);
      filas.push([s, n, c, aa.length, pares.length, pares.length >= 5 ? propias.at(-1) : NaN, pares.length >= 5 ? v.at(-1) : NaN, rr, Math.exp(r.at(-1)), Math.exp(tt)]);
    }
    di(`   ${s} frente a ${c}: ventaja de los raros del mismo nivel, diferencia ${texto(intervalo(v))}; ritmo, cociente ${texto(intervalo(r), Math.exp)}; tipos, cociente ${texto(intervalo(t), Math.exp)}`);
  }
}

di('\nC. Distancia del modelo a su propio hospedador, partida por el umbral, y parte de los hospedadores que un parásito medio podría infectar');
di('   (muestras con 50 infectados o más; «años 8 a 10» y «el último año con 50 infectados»)');
for (const s of ['u0.05', 'u0.1', 'u0.15', 'u0.2', 'u0.3', 'u0.2-fijo', 'u0.1-muta', 'grande-u0.2', 'todos']) {
  if (!S.has(s)) continue;
  const q = corridas(s).map(([, d]) => {
    const M = d.muestras.filter((x) => x.infectados >= 50), u = d.parametros.umbralInfeccion;
    const tarde = M.slice(-4), pronto = M.filter((x) => anio(x) > 7 && anio(x) <= 10);
    const f = (w, k, y = 1) => media(w.map((x) => x[k] / y));
    return [f(pronto, 'distanciaPropia', u), f(tarde, 'distanciaPropia', u), f(pronto, 'alcance'), f(tarde, 'alcance')];
  });
  di(`   ${s}: distancia/umbral ${cifra(media(q.map((x) => x[0])))} → ${cifra(media(q.map((x) => x[1])))}; podría infectar a ${cifra(media(q.map((x) => x[2])))} → ${cifra(media(q.map((x) => x[3])))}`);
}

di('\nD. Tipos efectivos por lustros (media geométrica de las semillas; todas las corridas, tengan parásitos o no)');
const decadas = [];
const LUSTROS = [5, 10, 15, 20, 25, 30, 35, 40, 45];
di(`   años: ${LUSTROS.map((a) => `${a}-${a + 5}`).join(' · ')}`);
for (const s of ['sin', 'todos', 'u0.1', 'u0.2', 'u0.3']) {
  const f = LUSTROS.map((a) => corridas(s).map(([, d]) => (d.cortada === null || d.cortada > (a + 5) * A ? geo(d.muestras.filter((x) => x.N && anio(x) > a && anio(x) <= a + 5).map((x) => x.hosp.tipos)) : NaN)));
  di(`   ${s}: ${f.map((v) => (val(v).length < corridas(s).length ? `${cifra(geo(v))} [${val(v).length}]` : cifra(geo(v)))).join(' · ')}`);
  f.forEach((v, k) => decadas.push([s, LUSTROS[k], LUSTROS[k] + 5, val(v).length, geo(v)]));
}
di('   Entre corchetes, cuántas semillas quedan cuando no están todas.');

di('\nE. Las comparaciones de la ficha, repetidas con muestras independientes (Welch)');
di('   La primera hacía falta: con otra mortalidad, la misma semilla da otro mundo desde el primer día y emparejar no vale.');
di('   En las demás, las dos series son el mismo mundo hasta el año 5, pero desde ahí el azar va por su lado.');
const robo = (s) => corridas(s).map(([, d]) => (d.sinParasitos !== null || d.extinta !== null ? NaN : Math.log(geo(d.muestras.filter((x) => x.infectados > 0 && anio(x) > (2 * d.anios) / 3).map((x) => x.robo)))));
di(`   robo, todos-m4 / todos-m0.25: ${texto(independientes(robo('todos-m4'), robo('todos-m0.25')), Math.exp)}`);
for (const s of ['todos-poco-r2', 'todos-poco-r4', 'todos-poco-tablero']) di(`   robo, ${s} / todos-poco: ${texto(independientes(robo(s), robo('todos-poco')), Math.exp)}`);
const tipos = (s) => corridas(s).map(([, d]) => Math.log(geo(d.muestras.filter((x) => x.N && anio(x) > d.anios / 2).map((x) => x.hosp.tipos))));
for (const [a, b] of [['todos', 'sin'], ['u0.2', 'sin'], ['u0.2', 'todos'], ['u0.1', 'sin'], ['u0.1', 'todos']]) di(`   tipos en los años 25 a 50, todas las semillas, ${a} / ${b}: ${texto(independientes(tipos(a), tipos(b)), Math.exp)}`);
di(`   tipos con tablero grande, sin parásitos, años 15 a 30: grande-sin ${cifra(geo(corridas('grande-sin').map(([, d]) => geo(d.muestras.filter((x) => anio(x) > 15).map((x) => x.hosp.tipos)))))}; sin, mismos años: ${cifra(geo(corridas('sin').map(([, d]) => geo(d.muestras.filter((x) => anio(x) > 15 && anio(x) <= 30).map((x) => x.hosp.tipos)))))}`);

di('\nF. Robo de los parásitos especializados mientras viven (muestras del año 11 en adelante con 50 infectados o más)');
for (const s of ESPECIALIZADAS) {
  const v = corridas(s).map(([, d]) => geo(d.muestras.filter((x) => anio(x) > 10 && x.infectados >= 50 && x.alcance < 0.5).map((x) => x.robo)));
  const w = corridas(s).map(([, d]) => geo(d.muestras.filter((x) => anio(x) > 10 && x.infectados >= 50 && x.alcance >= 0.9).map((x) => x.robo)));
  di(`   ${s}: ${cifra(geo(v))} cuando encajan con menos de la mitad de los hospedadores (${val(v).length} semillas); ${cifra(geo(w))} cuando encajan con el 90 % o más (${val(w).length} semillas)`);
}

// ------------------------------------------------------------------ añadido tras la revisión independiente de las conclusiones (27-12)
di('\nG. Diversidad frente a «sin» en los primeros años, según el umbral (cociente, muestras independientes)');
di('   Añadida tras la revisión de las conclusiones: el apartado B empieza en el año 11 y no veía los umbrales estrechos. Todas las semillas que');
di('   llegan al final del tramo, tengan parásitos o no. Menos en u0.1 y u0.2, las corridas se cortan 5 años después de la extinción.');
const enTramo = (d, a, b, f) => (d.cortada !== null && d.cortada <= b * A ? NaN : media(d.muestras.filter((x) => x.N && anio(x) > a && anio(x) <= b).map((x) => Math.log(f(x)))));
const deSerie = (s, a, b, f) => corridas(s).map(([, d]) => enTramo(d, a, b, f));
const TIPOS = (x) => x.hosp.tipos;
const primeros = [];
for (const s of ['u0.05', 'u0.1', 'u0.1-muta', 'u0.15', 'u0.2', 'u0.3', 'todos']) {
  for (const [nombre, clave, tramos] of [['tipos', 'tipos', [[5, 10], [7, 12], [10, 15], [15, 20]]], ['tipos con el doble de corte', 'tiposAnchos', [[5, 10], [10, 15]]], ['distancia media', 'distancia', [[5, 10], [10, 15]]]]) {
    di(`   ${s}, ${nombre}: ${tramos.map(([a, b]) => {
      const v = deSerie(s, a, b, (x) => x.hosp[clave]), q = independientes(v, deSerie('sin', a, b, (x) => x.hosp[clave]));
      if (clave === 'tipos') primeros.push([s, a, b, val(v).length, geo(v.map(Math.exp)), Math.exp(q.m), Math.exp(q.a), Math.exp(q.b)]);
      return `años ${a}-${b}, ${texto(q, Math.exp)}`;
    }).join(' · ')}`);
  }
}
di('   Tipos, solo en las muestras del año 6 en adelante con un 5 % de infectados o más, frente a las mismas fechas de «sin» (media de sus 12 semillas):');
const deSin = new Map();
for (const [, d] of corridas('sin')) for (const x of d.muestras) if (x.N) deSin.set(x.dia, [...(deSin.get(x.dia) ?? []), Math.log(x.hosp.tipos)]);
for (const s of ['u0.05', 'u0.1', 'u0.1-muta', 'u0.15', 'u0.2', 'u0.3']) {
  const v = corridas(s).map(([, d]) => media(d.muestras.filter((x) => anio(x) > 6 && x.infectados >= 0.05 * x.N && deSin.has(x.dia)).map((x) => Math.log(x.hosp.tipos) - media(deSin.get(x.dia)))));
  di(`   ${s}: ${texto(intervalo(v), Math.exp)}; semillas por encima de 1: ${val(v).filter((x) => x > 0).length}`);
}
di('   Tipos efectivos (sin comparar) en los años 5-10, 10-15 y 15-20:');
for (const s of ['sin', 'u0.05', 'u0.1', 'u0.1-muta', 'u0.15']) di(`   ${s}: ${[[5, 10], [10, 15], [15, 20]].map(([a, b]) => { const v = deSerie(s, a, b, TIPOS); return `${cifra(Math.exp(media(v)))} (${val(v).length} semillas)`; }).join(' · ')}`);

di('\nH. El cociente de tipos de u0.2, partido: mientras se extinguen los parásitos y cuando ya no queda ninguno (el último, en el año 33,1)');
for (const [a, b] of [[25, 35], [35, 50]]) for (const c of ['sin', 'todos']) di(`   años ${a} a ${b}, u0.2 / ${c}: ${texto(independientes(deSerie('u0.2', a, b, TIPOS), deSerie(c, a, b, TIPOS)), Math.exp)}`);
di(`   ritmo de cambio de las letras inútiles de u0.2 en los años 35 a 50: ${texto(intervalo(corridas('u0.2').map(([, d]) => ritmo(d.anuales.filter((x) => anio(x) > 35 && x.gen !== undefined), d.parametros.mutacionLetra))))}`);

di('\nI. El robo con cada mortalidad frente a la normal (todos; muestras independientes)');
for (const s of ['todos-m0.25', 'todos-m0.5', 'todos-m2', 'todos-m4']) di(`   ${s} / todos: ${texto(independientes(robo(s), robo('todos')), Math.exp)}`);
for (const s of ['todos-m0.25', 'todos']) di(`   ${s}, robo en los años 35-40, 40-45 y 45-50: ${[35, 40, 45].map((a) => cifra(Math.exp(media(corridas(s).map(([, d]) => media(d.muestras.filter((x) => x.infectados > 0 && anio(x) > a && anio(x) <= a + 5).map((x) => Math.log(x.robo)))))))).join(' · ')}`);

di('\nJ. La ventaja de los raros de u0.2 (apartado B), según cuántos años con parásitos se pidan a cada semilla');
for (const minimo of [3, 5, 10]) {
  for (const c of ['sin', 'todos']) {
    const v = corridas('u0.2').map(([n, d]) => {
      const deK = new Map(S.get(c).get(n).anuales.map((x) => [x.dia, x]));
      const pares = conInfectados(d).map((x) => ventaja(x) - ventaja(deK.get(x.dia))).filter(Number.isFinite);
      return pares.length >= minimo ? media(pares) : NaN;
    });
    di(`   ${minimo} años o más, frente a ${c}: ${texto(intervalo(v))}`);
  }
}

mkdirSync(R, { recursive: true });
const csv = (cab, f) => `${[cab.join(';'), ...f.map((q) => q.map((x) => (typeof x === 'number' ? (Number.isFinite(x) ? cifra(x, 5) : '') : x)).join(';'))].join('\n')}\n`;
writeFileSync(join(R, 'posterior-semillas.csv'), csv(['serie', 'semilla', 'control', 'aniosConInfectados', 'aniosComparados', 'ventajaRaros', 'diferenciaVentaja', 'ritmo', 'cocienteRitmo', 'cocienteTipos'], filas));
writeFileSync(join(R, 'posterior-lustros.csv'), csv(['serie', 'desde', 'hasta', 'semillas', 'tipos'], decadas));
writeFileSync(join(R, 'posterior-primeros-anios.csv'), csv(['serie', 'desde', 'hasta', 'semillas', 'tipos', 'cocienteConSin', 'intervaloDesde', 'intervaloHasta'], primeros));
writeFileSync(join(R, 'posterior.txt'), `${salida.join('\n')}\n`);
