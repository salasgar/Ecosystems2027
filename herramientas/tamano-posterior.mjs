// Cuentas del experimento 31 POSTERIORES a los datos: nada de esto estaba en los criterios de la ficha.
//   node herramientas/tamano-posterior.mjs CRUDOS RESULTADOS [EXTRA]
// Lee los JSON de tamano.mjs y deja en RESULTADOS/posterior/:
//   posterior.txt        lo que cita la ficha
//   simulaciones.csv     una fila por simulación: nacimientos, población final, energía desperdiciada, cuándo llega
//   histogramas.csv      por serie y clase de ln s: vivos, recién nacidos y muertos por causa (segunda mitad)
//   ciega-0.064.csv, unico-b2.5-almacen-2.csv y app-captacion-3.csv   simulaciones posteriores (en EXTRA)
//   caza-0.064.csv       población y tamaño de cada simulación de esa serie, cada 10 días
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { SERIES, BASE } from './tamano-series.mjs';
import { conMutacion, cuenta, mayorFertil, optimo } from './tamano-prediccion.mjs';
import { intervalo } from './tamano-analisis.mjs';
import { numeroCsv } from './argumentos.mjs';

const [crudos, resultados] = process.argv.slice(2);
const destino = `${resultados}/posterior`;
mkdirSync(destino, { recursive: true });
const leer = (carpeta) => readdirSync(carpeta).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(`${carpeta}/${f}`, 'utf8')));
const sims = leer(crudos).sort((a, b) => a.serie.localeCompare(b.serie) || a.arranque.localeCompare(b.arranque) || a.semilla - b.semilla);
const cif = (v, n = 3) => (Number.isFinite(v) ? String(Number(v.toPrecision(n))).replace('.', ',') : '—');
const media = (v) => (v.length ? v.reduce((a, b) => a + b, 0) / v.length : NaN);
const texto = [];
const di = (t = '') => texto.push(t);

// Simulaciones hechas DESPUÉS de ver los datos, cortas. Se guarda una fila de cada una; si se da la carpeta EXTRA, se rehacen:
//   node herramientas/tamano.mjs --serie caza-ciega-0.016 --arranque p|g --semilla 1…8 --salida EXTRA/ciega-0.064 frecuenciaAtaque=0.064
//   node herramientas/tamano.mjs --serie base --arranque p --semilla 1…8 --anios 1.5 --salida EXTRA/app-captacion-3 expCaptacion=3
//   node herramientas/tamano.mjs --serie unico-b2.5 --arranque p|g --semilla 1…8 --salida EXTRA/unico-b2.5-almacen-2 almacenTamano=2
function extra(nombre) {
  const archivo = `${destino}/${nombre}.csv`;
  if (process.argv[4]) writeFileSync(archivo, `arranque;semilla;ln;tamano;poblacionMedia;poblacionFinal;poblacionMinima\n${leer(`${process.argv[4]}/${nombre}`).map((d) => [d.arranque, d.semilla, numeroCsv(d.ln), numeroCsv(Math.exp(d.ln)), numeroCsv(d.ocupacion * d.parametros.columnas * d.parametros.filas), d.muestras.at(-1).N, Math.min(...d.muestras.filter((m) => m.dia > 100).map((m) => m.N))].join(';')).join('\n')}\n`);
  return readFileSync(archivo, 'utf8').trim().split('\n').slice(1).map((l) => l.split(';')).map(([arranque, ...x]) => { const [semilla, ln, , poblacion, final, minima] = x.map((v) => Number(v.replace(',', '.'))); return { arranque, semilla, ln, poblacion, final, minima }; });
}
function resumenExtra(nombre) {
  const v = extra(nombre);
  const tam = (w) => { const i = intervalo(w.map((f) => f.ln)); return `${cif(Math.exp(i.m), 4)} [${cif(Math.exp(i.a), 4)}; ${cif(Math.exp(i.b), 4)}]`; };
  const n = intervalo(v.map((f) => f.poblacion));
  return `${v.length} simulaciones; tamaño desde pequeños ${tam(v.filter((f) => f.arranque === 'p'))}, desde grandes ${tam(v.filter((f) => f.arranque === 'g'))}; población media de la 2.ª mitad ${cif(n.m)} [${cif(n.a)}; ${cif(n.b)}], el último día ${Math.min(...v.map((f) => f.final))}-${Math.max(...v.map((f) => f.final))}; la más baja desde el día 100, según la simulación, ${Math.min(...v.map((f) => f.minima))}-${Math.max(...v.map((f) => f.minima))}`;
}

const filas = sims.map((d) => {
  const segunda = (c) => (d.contMitad ? d.cont[c] - d.contMitad[c] : NaN);
  const llega = d.ln === null ? undefined : d.muestras.find((m) => m.N > 0 && Math.abs(m.ln - d.ln) < 0.1);
  return {
    serie: d.serie, arranque: d.arranque, semilla: d.semilla, extinta: d.extinta ? 1 : 0,
    nacimientos: d.cont.nacimientos, nacimientosMitad: segunda('nacimientos'),
    poblacionInicial: d.inicial.N, poblacionMaxima: Math.max(...d.muestras.slice(3).map((m) => m.N)), poblacionFinal: d.extinta ? 0 : d.muestras.at(-1).N,
    tamanoFinal: d.extinta ? NaN : Math.exp(d.muestras.at(-1).ln), tamanoMaximo: Math.exp(Math.max(...d.muestras.filter((m) => m.N > 0).map((m) => m.ln))),
    desperdicio: segunda('desperdicio') / (segunda('desperdicio') + segunda('ingreso')), diaLlega: llega ? llega.dia : NaN,
    diaMenosDe50: d.muestras.find((m) => m.N < 50)?.dia ?? NaN,
  };
});
const cab = Object.keys(filas[0]);
writeFileSync(`${destino}/simulaciones.csv`, `${[cab, ...filas.map((f) => cab.map((c) => (typeof f[c] === 'string' ? f[c] : numeroCsv(f[c]))))].map((f) => f.join(';')).join('\n')}\n`);
const de = (serie, arranque) => filas.filter((f) => f.serie === serie && (!arranque || f.arranque === arranque));

// Histogramas por serie, los dos arranques y todas las semillas juntos.
const QUE = { vivos: (d) => d.vivos, recien: (d) => d.recien, azar: (d) => d.muertos.azar, hambre: (d) => d.muertos.hambre, comidos: (d) => d.muertos.comidos };
const juntos = {};
const lineas = [`serie;desde;hasta;${Object.keys(QUE).join(';')}`];
for (const { nombre } of SERIES) {
  const h = {};
  for (const [k, f] of Object.entries(QUE)) for (const d of sims) if (d.serie === nombre) for (const [c, v] of Object.entries(f(d).hist)) { (h[c] ??= {})[k] = (h[c][k] ?? 0) + v; }
  juntos[nombre] = h;
  for (const c of Object.keys(h).map(Number).sort((a, b) => a - b)) lineas.push([nombre, cif(Math.exp(c * 0.05), 4), cif(Math.exp((c + 1) * 0.05), 4), ...Object.keys(QUE).map((k) => h[c][k] ?? 0)].join(';'));
}
writeFileSync(`${destino}/histogramas.csv`, `${lineas.join('\n')}\n`);
/** Máximos del histograma de vivos, alisado con la media de tres clases; se cuentan los que pasan del 2 % del mayor. */
function picos(nombre) {
  const h = juntos[nombre];
  const xs = Object.keys(h).map(Number).filter((c) => h[c].vivos);
  const [a, b] = [Math.min(...xs) - 1, Math.max(...xs) + 1];
  const v = Array.from({ length: b - a + 1 }, (_, k) => h[a + k]?.vivos ?? 0);
  const s = v.map((_, k) => ((v[k - 1] ?? 0) + v[k] + (v[k + 1] ?? 0)) / 3);
  const tope = Math.max(...s);
  return s.flatMap((y, k) => (k > 0 && k < s.length - 1 && y > s[k - 1] && y >= s[k + 1] && y > 0.02 * tope ? [Math.exp((a + k + 0.5) * 0.05)] : []));
}

di('Experimento 31, cuentas posteriores a los datos (no estaban en los criterios).');
di(`Simulaciones leídas: ${sims.length}`);
di();
di('SERIE | energía que no cupo en el almacén, 2.ª mitad | días hasta quedar a menos de 0,1 (ln) de su tamaño: peq.; gr. | picos del reparto de tamaños | nacimientos en la 2.ª mitad (mín-máx): peq.; gr. | recién nacidos − vivos; comidos − vivos (ln)');
for (const { nombre } of SERIES) {
  const nac = (ar) => { const v = de(nombre, ar).map((f) => f.nacimientosMitad).filter(Number.isFinite); return v.length ? `${Math.min(...v)}-${Math.max(...v)}` : '—'; };
  const lnDe = (f) => { const v = sims.filter((d) => d.serie === nombre && f(d) !== null && d.vivos.ln !== null).map((d) => f(d) - d.vivos.ln); return v.length ? cif(media(v), 2) : '—'; };
  di([nombre, `${cif(100 * media(de(nombre).map((f) => f.desperdicio).filter(Number.isFinite)), 3)} %`,
    `${cif(media(de(nombre, 'p').map((f) => f.diaLlega).filter(Number.isFinite)), 3)}; ${cif(media(de(nombre, 'g').map((f) => f.diaLlega).filter(Number.isFinite)), 3)}`,
    picos(nombre).map((x) => cif(x)).join(' y '), `${nac('p')}; ${nac('g')}`, `${lnDe((d) => d.recien.ln)}; ${lnDe((d) => d.muertos.comidos.ln)}`].join(' | '));
}

di();
di('La pared del almacén: el mayor tamaño que puede criar (el almacén se llena antes de pagar el gasto del ciclo)');
di('SERIE | óptimo de la cuenta | mayor que puede criar | límite de vida');
for (const s of SERIES) {
  const p = { ...BASE, ...s.cambios };
  const q = cuenta(p);
  const vida = q.b > q.a ? (q.L / q.M) ** (1 / (q.b - q.a)) : Infinity;
  const f = mayorFertil(p);
  di([s.nombre, cif(optimo(s).s), f === Infinity ? 'todos' : cif(f, 4), cif(vida, 4) + (f < vida ? '   ← la pared queda por debajo del límite de vida' : '')].join(' | '));
}

const u = SERIES.find((s) => s.nombre === 'unico-b2.5');
di();
di('unico-b2.5: la ecuación sin espacio, con mutación, a los 213 600 ciclos');
for (const [rotulo, extra, pared] of [['almacén 1,2, sin contar la pared (la de antes de simular)', {}, false], ['almacén 1,2, contando la pared', {}, true], ['almacén 2, contando la pared', { almacenTamano: 2 }, true]]) {
  const r = ['p', 'g'].map((ar) => { const m = conMutacion({ ...BASE, ...u.cambios, ...extra }, u[ar], 213600, 4, pared); return cif(Math.exp(m.at(-1)[1])); });
  di(`  ${rotulo}: desde pequeños ${r[0]}, desde grandes ${r[1]}`);
}
const g = de('unico-b2.5', 'g');
di(`  medido, almacén 1,2, desde grandes: nacimientos en toda la simulación ${Math.min(...g.map((f) => f.nacimientos))}-${Math.max(...g.map((f) => f.nacimientos))}; población inicial ${cif(media(g.map((f) => f.poblacionInicial)))}, final ${cif(media(g.map((f) => f.poblacionFinal)))}`);
di(`  medido, almacén 2: ${resumenExtra('unico-b2.5-almacen-2')}`);
{
  const s = optimo(u).s;
  di(`    razón con lo predicho (${cif(s)}): ${['p', 'g'].map((ar) => { const i = intervalo(extra('unico-b2.5-almacen-2').filter((f) => f.arranque === ar).map((f) => f.ln)); return `${ar === 'p' ? 'desde pequeños' : 'desde grandes'} ${[i.m, i.a, i.b].map((v) => cif(Math.exp(v) / s, 4)).join(' ')}`; }).join('; ')}`);
}

const c = de('caza-0.064');
di();
di('caza-0.064: la población se hunde');
di(`  población final, ordenada: ${c.map((f) => f.poblacionFinal).sort((a, b) => a - b).join(' ')}`);
for (const ar of ['p', 'g']) {
  const v = c.filter((f) => f.arranque === ar);
  const rango = (k) => `${Math.min(...v.map((f) => f[k]))}-${Math.max(...v.map((f) => f[k]))}`;
  di(`  desde ${ar === 'p' ? 'pequeños' : 'grandes'}: población máxima (desde el día 30) ${rango('poblacionMaxima')}; día en que baja de 50: ${rango('diaMenosDe50')}; tamaño final (vivas) ${cif(Math.min(...v.map((f) => f.tamanoFinal).filter(Number.isFinite)))}-${cif(Math.max(...v.map((f) => f.tamanoFinal).filter(Number.isFinite)))}; nacimientos en la 2.ª mitad ${rango('nacimientosMitad')}`);
}
di(`  control, los mismos ataques (0,064) pero gana siempre quien ataca: ${resumenExtra('ciega-0.064')}`);
{
  const xs = [[0.9, 1.3], [1.3, 1.6], [1.6, 1.9], [1.9, 2.1]].map(([a, b]) => { const m = sims.filter((d) => d.serie === 'caza-0.064' && d.arranque === 'p').flatMap((d) => d.muestras).filter((q) => q.N > 0 && q.dia >= 30 && Math.exp(q.ln) >= a && Math.exp(q.ln) < b); return `${cif(a)}-${cif(b)}: ${cif(media(m.map((q) => q.N)))}`; });
  di(`  desde pequeños, población media según el tamaño medio de ese día (día 30 en adelante): ${xs.join('; ')}`);
}
writeFileSync(`${destino}/caza-0.064.csv`, `arranque;semilla;dia;poblacion;tamano\n${sims.filter((d) => d.serie === 'caza-0.064').flatMap((d) => d.muestras.map((m) => [d.arranque, d.semilla, m.dia, m.N, m.N ? cif(Math.exp(m.ln), 4) : ''].join(';'))).join('\n')}\n`);

di();
for (const [nombre, limite] of [['sin-coste-fijo', 0.1], ['todo-al-cubo', 5]]) {
  const v = de(nombre).map((f) => f.tamanoFinal).sort((a, b) => a - b);
  const serie = SERIES.find((s) => s.nombre === nombre);
  di(`${nombre}: tamaño el último día, de ${cif(v[0])} a ${cif(v.at(-1))}`);
  for (const ar of ['p', 'g']) {
    const s = sims.filter((d) => d.serie === nombre && d.arranque === ar);
    const enDia = (dia) => s.map((d) => Math.exp(d.muestras.find((m) => m.dia === dia).ln));
    const pasa = s.map((d) => d.muestras.find((m) => (limite < 1 ? Math.exp(m.ln) < limite : Math.exp(m.ln) > limite)).dia);
    const m = conMutacion({ ...BASE, ...serie.cambios }, serie[ar], 213600);
    di(`  ${ar === 'p' ? 'desde pequeños' : 'desde grandes'}: el último día ${cif(Math.exp(media(de(nombre, ar).map((f) => Math.log(f.tamanoFinal)))))} de media geométrica (la ecuación con mutación decía ${cif(Math.exp(m.at(-1)[1]))}); pasa de ${cif(limite)} entre los días ${Math.min(...pasa)} y ${Math.max(...pasa)}; al año (día 360), de ${cif(Math.min(...enDia(360)))} a ${cif(Math.max(...enDia(360)))}`);
  }
}

// Lo que propone la descripción de la app: con sus parámetros se empieza en 0,3.
di();
di('Lo que se ve en la app, que empieza cerca de 0,3 (cada serie, sus semillas; tamaño medio y población)');
const enDias = (muestras, dias) => dias.map((dia) => { const m = muestras.filter((x) => x.dia === dia); const s = m.map((x) => x.s); const n = m.map((x) => x.N); return `día ${dia}: ${cif(Math.min(...s), 2)}-${cif(Math.max(...s), 2)}, ${Math.min(...n)}-${Math.max(...n)}`; }).join(' | ');
const deSerie = (nombre) => sims.filter((d) => d.serie === nombre && d.arranque === 'p').flatMap((d) => d.muestras.map((m) => ({ dia: m.dia, N: m.N, s: Math.exp(m.ln) })));
di(`  tal cual (base, 12): ${enDias(deSerie('base'), [30, 60, 100, 120, 150])}`);
di(`  gasto por seguir vivo 1,5 (gasto-1.5, 8): ${enDias(deSerie('gasto-1.5'), [120, 240, 360, 480, 600])}`);
{
  const archivo = `${destino}/app-captacion-3.csv`;
  if (process.argv[4]) writeFileSync(archivo, `semilla;dia;poblacion;tamano\n${leer(`${process.argv[4]}/app-captacion-3`).flatMap((d) => d.muestras.map((m) => [d.semilla, m.dia, m.N, numeroCsv(Math.exp(m.ln))].join(';'))).join('\n')}\n`);
  const v = readFileSync(archivo, 'utf8').trim().split('\n').slice(1).map((l) => l.split(';').map((x) => Number(x.replace(',', '.')))).map(([, dia, N, s]) => ({ dia, N, s }));
  di(`  exponente de la captación 3 (simulaciones posteriores, 8, año y medio): ${enDias(v, [0, 10, 60, 120, 180, 240, 300, 360, 420, 480, 530])}`);
}
di();
const orden = ['caza-0', 'caza-0.004', 'caza-0.016', 'caza-ciega-0.016'].map((n) => { const i = intervalo(sims.filter((d) => d.serie === n).map((d) => d.ocupacion)); return `${n} ${cif(i.m)} [${cif(i.a)}; ${cif(i.b)}]`; });
di(`Ocupación con caza: ${orden.join('; ')}`);
writeFileSync(`${destino}/posterior.txt`, `${texto.join('\n')}\n`);
console.log(texto.join('\n'));
