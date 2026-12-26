// Informe de las comprobaciones: aplica los criterios de PLAN.md a lo que haya en resultados/.
// Solo lee; no simula nada. Vale con la tanda a medias: donde faltan simulaciones lo dice y no da veredicto.
//   node experimentos/comprobaciones-16-19/analisis.mjs [carpeta de resultados]
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { media, varianza, intervalo, diferencia, proporcion, fisher, convivencia, dosMontones, giro } from './calculos.mjs';

const R = process.argv[2] ?? fileURLToPath(new URL('./resultados', import.meta.url));
const f = (x, d = 1) => (Number.isFinite(x) ? x.toFixed(d).replace('.', ',') : '—');
const pct = (x) => `${f(100 * x, 0)} %`;
const ic = (d, n = 1) => `${f(d.m, n)} [${f(d.min, n)}, ${f(d.max, n)}]`;
const leerJson = (r) => JSON.parse(readFileSync(r, 'utf8'));
const L = [];
const di = (...x) => L.push(...x);

// ------------------------------------------------------------ C1. El 19.5: ¿acorta el coste del tóxico?
const MITADES = ['a', 'b'];
const resumenes = (serie) => (MITADES.every((m) => existsSync(`${R}/longitud/${serie}-${m}.json`))
  ? MITADES.flatMap((m) => leerJson(`${R}/longitud/${serie}-${m}.json`).resumenes) : null);
const validos = (v) => v.filter((x) => typeof x === 'number' && Number.isFinite(x));
di('## C1. Hallazgo 19.5: ¿acorta el cromosoma el coste del tóxico, o tener dos capacidades más en el código?');
{
  const s = Object.fromEntries(['base', 'toxicos', 'toxicos-gratis'].map((n) => [n, resumenes(n)]));
  if (Object.values(s).some((x) => !x)) di('Faltan series: sin veredicto.');
  else {
    const l = Object.fromEntries(Object.entries(s).map(([k, v]) => [k, validos(v.map((r) => r.letras))]));
    for (const [k, v] of Object.entries(s)) di(`${k}: ${ic(intervalo(l[k]))} letras (${l[k].length} de ${v.length} semillas con vida) · ocupación ${f(media(validos(v.map((r) => r.ocupacion))), 2)} · semillas ${v.map((r) => f(r.letras)).join(' ')}`);
    const total = diferencia(l.base, l.toxicos), coste = diferencia(l['toxicos-gratis'], l.toxicos), codigo = diferencia(l.base, l['toxicos-gratis']);
    di(`Efecto total (base − tóxicos): ${ic(total)}`, `Efecto del coste (tóxicos gratis − tóxicos): ${ic(coste)}`, `Efecto de las dos capacidades de más (base − tóxicos gratis): ${ic(codigo)}`);
    const MITAD = 8.75; // la mitad de la diferencia publicada
    let v;
    if (Object.values(l).some((x) => x.length < 8)) v = 'NO CONCLUYENTE: menos de 8 semillas con vida en alguna serie';
    else if (!(total.min > 0)) v = 'EL ACORTAMIENTO NO SE REPITE con semillas nuevas';
    else if (coste.min > 0 && codigo.max < MITAD) v = 'SE CONFIRMA que acorta el coste del tóxico; las capacidades de más explican menos de la mitad';
    else if (coste.min > 0 && codigo.min > 0) v = 'CAMBIAR LA FRASE: acortan las dos cosas, el coste y las capacidades de más';
    else if (coste.min > 0) v = 'EL COSTE ACORTA; no se puede descartar que las capacidades de más también';
    else if (codigo.min > 0 && coste.max < MITAD) v = 'CAMBIAR LA FRASE: acorta tener dos capacidades más en el código, no el coste';
    else v = 'NO CONCLUYENTE sobre la causa';
    di(`VEREDICTO C1: ${v}.`);
  }
}

// ------------------------------------------------------------ C2 y C3. Las tres formas de vida
const CORTES = [0.05, 0.10];
/** De tramos de medio nivel a tramos de un nivel. */
const porNiveles = (h) => Array.from({ length: 15 }, (_, k) => h[2 * k] + (h[2 * k + 1] ?? 0));
function leerMundos(lista) {
  return lista.map(([t, s]) => {
    const n = `${R}/mundos/t${t}-s${s}`;
    if (!existsSync(`${n}-formas.json`)) return { t, s, falta: true };
    const m = leerJson(`${n}-formas.json`).muestras, g = leerJson(`${n}.json`), ultima = m.at(-1);
    const ventana = m.filter((x) => x.a > 10), con = ventana.filter((x) => x.fila.u !== null);
    const suma = (q, k) => con.reduce((a, x) => a + x.fila[q][k], 0);
    return {
      t, s, encendido: !ultima.arranque && ultima.N > 0, final: ultima.N,
      cazadores: Math.max(0, ...m.filter((x) => x.N > 1000).map((x) => x.fila.c[0] / x.N)),
      conv: Object.fromEntries(['fila', 'ecuador'].map((q) => [q, Object.fromEntries([0.03, ...CORTES].map((c) => [c, convivencia(m.map((x) => ({ a: x.a, N: x.N, c: x[q].c })), c)]))])),
      // Linaje duradero, con la definición y la clasificación del artículo: 2 años o más y el 1 % de la población.
      duradero: g.linajes.grandes.some((l) => l.dura >= 2 && l.maximo >= 0.01 * Math.max(...m.map((x) => x.N))),
      asentados: ventana.length > 0 && con.length / ventana.length >= 0.5,
      montonesD: media(con.map((x) => (dosMontones(porNiveles(x.fila.defensa)) ? 1 : 0))),
      montonesN: media(con.map((x) => (dosMontones(porNiveles(x.fila.neutra)) ? 1 : 0))),
      // De cada forma, latitud media (sin signo) y parte que está en las dos filas extremas; pesan los organismos.
      donde: [0, 1, 2].map((k) => ({ lat: con.reduce((a, x) => a + (x.fila.lat[k] ?? 0) * x.fila.c[k], 0) / suma('c', k), polo: suma('polo', k) / suma('c', k) })),
    };
  });
}
const cumple = (x, corte, q = 'fila') => x.conv[q][corte].parte > 0.5;
function tablaMundos(v) {
  di('mundo | encendido | N final | máximo de cazadores | tiempo que conviven, años 10-20 (3 % / 5 % / 10 %) | lo mismo con el umbral del ecuador | racha más larga con el 5 % | linaje duradero | dos montones: defensa / sin efecto | latitud media de cazadores, expuestas y protegidas (parte en las filas extremas)');
  for (const x of v) {
    if (x.falta) { di(`t${x.t}-s${x.s} | falta`); continue; }
    const partes = (q) => [0.03, ...CORTES].map((c) => pct(x.conv[q][c].parte)).join(' / ');
    di(`t${x.t}-s${x.s} | ${x.encendido ? 'sí' : 'no'} | ${x.final} | ${pct(x.cazadores)} | ${partes('fila')} | ${partes('ecuador')} | ${f(x.conv.fila[0.05].racha)} años | ${x.duradero ? 'sí' : 'no'} | ${x.asentados ? `${pct(x.montonesD)} / ${pct(x.montonesN)}` : 'sin cazadores bastantes'} | ${x.donde.map((q) => `${f(q.lat, 0)}° (${f(100 * q.polo, 1)} %)`).join(', ')}`);
  }
}
function frecuencia(k, n) {
  const p = proporcion(k, n), t = `${k} de ${n} (IC del 95 %: de ${pct(p.min)} a ${pct(p.max)})`;
  if (n < 12) return `NO CONCLUYENTE, faltan mundos: ${t}`;
  if (p.min > 0.25) return `ES FRECUENTE: ${t}`;
  if (k === 0) return `NO SE REPITE, y no pasa de algo más de uno de cada cuatro mundos: ${t}`;
  if (p.max < 0.5) return `ES POCO FRECUENTE, menos de la mitad de los mundos: ${t}`;
  return `PASA A VECES, y con 12 mundos no se puede decir si es raro o frecuente: ${t}`;
}
function informeMundos(lista, letra) {
  const v = leerMundos(lista);
  tablaMundos(v);
  // Si la tanda se cortó, solo cuentan los del principio de la lista sin huecos: los que acaban antes no son una muestra al azar.
  const hueco = v.findIndex((x) => x.falta), w = hueco < 0 ? v : v.slice(0, hueco);
  if (!w.length) { di('Sin mundos todavía: sin veredicto.'); return null; }
  const cuantos = (g) => frecuencia(w.filter(g).length, w.length);
  di(`VEREDICTO ${letra} (corte principal, 5 %; umbral por fila): ${cuantos((x) => cumple(x, 0.05))}.`);
  di(`Con el corte del 10 %: ${cuantos((x) => cumple(x, 0.10))}.`);
  di(`Con el umbral del ecuador, como en el artículo: con el 5 %, ${cuantos((x) => cumple(x, 0.05, 'ecuador'))}; con el 10 %, ${cuantos((x) => cumple(x, 0.10, 'ecuador'))}.`);
  di(`Medida de apoyo (racha seguida de 2 años o más con el 5 %, en cualquier momento): ${cuantos((x) => x.conv.fila[0.05].racha >= 2)}.`);
  di(`Mundos con algún linaje duradero de cazadores: ${cuantos((x) => x.duradero)}. Encendidos: ${w.filter((x) => x.encendido).length} de ${w.length}.`);
  return w;
}
di('', '## C2. Artículo: ¿conviven las tres formas de vida en el mundo de las 03:32 con otras semillas? (tabla de código 0)');
const c2 = informeMundos(Array.from({ length: 12 }, (_, k) => [0, k + 2]), 'C2');
di('', 'El mundo del artículo (semilla 1), con las dos clasificaciones; no cuenta para los veredictos:');
tablaMundos(leerMundos([[0, 1]]));
di('', '## C2b. ¿Son «expuestas» y «protegidas» dos grupos, o dos lados de un corte?');
{
  const w = (c2 ?? []).filter((x) => x.asentados);
  if (c2 === null || c2.length < 12) di('Faltan mundos: sin veredicto.');
  else if (w.length < 8) di(`Mundos con cazadores bastantes: ${w.length}. VEREDICTO C2b: NO CONCLUYENTE, hacen falta 8.`);
  else {
    const d = intervalo(w.map((x) => x.montonesD - x.montonesN)); // dos medidas del mismo mundo: se restan
    const mitad = w.filter((x) => x.montonesD > 0.5).length;
    di(`Tiempo con dos montones, defensa menos capacidad sin efecto: ${ic({ m: 100 * d.m, min: 100 * d.min, max: 100 * d.max })} puntos. Defensa con dos montones más de la mitad del tiempo en ${mitad} de ${w.length} mundos.`);
    di(`VEREDICTO C2b: ${d.min > 0 && mitad >= w.length / 2 ? 'SON DOS GRUPOS: la defensa tiene dos montones más a menudo que una capacidad que no hace nada' : d.max < 0.1 ? 'NO SE VEN DOS GRUPOS propios de la defensa' : 'NO CONCLUYENTE'}.`);
  }
}
di('', '## C3. El mismo mundo con las tablas de código 1, 2 y 3');
const c3 = informeMundos([2, 3, 4, 5].flatMap((s) => [1, 2, 3].map((t) => [t, s])), 'C3');
if (c2?.length === 12 && c3?.length === 12) {
  const a = c2.filter((x) => cumple(x, 0.05)).length, b = c3.filter((x) => cumple(x, 0.05)).length, p = fisher(a, 12, b, 12);
  di(`Tabla 0 frente a las otras tres juntas: ${a} de 12 y ${b} de 12, p = ${f(p, 3)} (Fisher). VEREDICTO C3b: ${p < 0.05 ? 'DEPENDE DE LA TABLA' : 'NO SE HA VISTO que dependa de la tabla, y con 12 y 12 mundos solo se vería una diferencia grande'}.`);
}

// ------------------------------------------------------------ C4. El 19.1: tres longitudes de partida
di('', '## C4. Hallazgo 19.1: ¿hay una longitud óptima? ¿Deja huella la de partida? (120 años)');
{
  const n = { 20: 'desde-20-120', 40: 'base-120', 80: 'desde-80-120' };
  const decadas = {};
  for (const [k, s] of Object.entries(n)) {
    if (!resumenes(s)) continue;
    const porSemilla = new Map();
    for (const m of MITADES) {
      const [cab, ...filas] = readFileSync(`${R}/longitud/${s}-${m}.csv`, 'utf8').trim().split('\n').map((l) => l.split(';'));
      const [cS, cA, cL] = ['semilla', 'anio', 'letras'].map((x) => cab.indexOf(x)), num = (t) => (t === '' ? NaN : Number(t.replace(',', '.')));
      for (const x of filas) { if (!porSemilla.has(x[cS])) porSemilla.set(x[cS], []); porSemilla.get(x[cS]).push([num(x[cA]), num(x[cL])]); }
    }
    const entre = (v, a, b) => media(validos(v.filter((x) => x[0] > a && x[0] <= b).map((x) => x[1])));
    decadas[k] = [...porSemilla.values()].map((v) => ({ d50: entre(v, 50, 60), d110: entre(v, 110, 120), final: entre(v, 90, 120) })).filter((x) => Number.isFinite(x.final));
  }
  if (Object.keys(decadas).length < 3) di('Faltan series: sin veredicto.');
  else {
    for (const k of [20, 40, 80]) di(`Desde ${k}: años 90-120, ${ic(intervalo(decadas[k].map((x) => x.final)))} letras (desviación entre semillas, ${f(Math.sqrt(varianza(decadas[k].map((x) => x.final))))}; ${decadas[k].length} semillas)`);
    const juicios = [[20, 40], [40, 80], [20, 80]].map(([a, b]) => {
      const x = decadas[b], y = decadas[a];
      const final = diferencia(x.map((q) => q.final), y.map((q) => q.final), 1 - 0.05 / 3);
      const estrecho = diferencia(x.map((q) => q.final), y.map((q) => q.final), 0.90);
      const antes = diferencia(x.map((q) => q.d50), y.map((q) => q.d50));
      const cambio = diferencia(x.map((q) => q.d110 - q.d50), y.map((q) => q.d110 - q.d50));
      const j = x.length < 8 || y.length < 8 ? 'no concluyente' : final.min > 0 || final.max < 0 ? 'distintas' : estrecho.min > -10 && estrecho.max < 10 ? 'iguales' : 'no concluyente';
      const huella = j === 'distintas' ? (final.m > 0 && antes.min > 0 ? 'deja huella' : 'se separaron después: no es huella') : j === 'iguales' ? 'no deja huella' : 'no concluyente';
      const paso = cambio.max < 0 ? 'se acercan' : cambio.min > 0 ? 'se separan' : 'no se ve que se acerquen ni que se separen';
      di(`${b} menos ${a}: años 90-120, ${ic(final)} (98,3 %) → ${j}. Años 50-60, ${ic(antes)}. Cambio entre los años 50-60 y 110-120, ${ic(cambio)} → ${paso}. Huella: ${huella}.`);
      return { j, huella };
    });
    const js = juicios.map((x) => x.j);
    di(`VEREDICTO C4 (óptimo): ${js.includes('distintas') ? 'SE CONFIRMA que en 120 años no se llega a una longitud única' : js.every((x) => x === 'iguales') ? 'CAMBIAR: las tres partidas llegan a lo mismo (menos de 10 letras de diferencia)' : 'NO CONCLUYENTE'}.`);
    di(`VEREDICTO C4 (huella): de 20 a 40, ${juicios[0].huella}; de 40 a 80, ${juicios[1].huella}.`);
  }
}

// ------------------------------------------------------------ C5. El 16-b: ¿hay persecución?
di('', '## C5. Experimento 16: ¿hay persecución entre armas y talones? (3 armas, últimos 30 de 40 años)');
for (const g of ['1', '1.5']) {
  const rutas = MITADES.map((m) => `${R}/armas/g${g}-${m}.csv`);
  if (!rutas.every(existsSync)) { di(`γ = ${g}: faltan series, sin veredicto.`); continue; }
  const porSemilla = new Map();
  for (const r of rutas) {
    for (const l of readFileSync(r, 'utf8').trim().split('\n').slice(1)) {
      const x = l.split(';').map((t) => Number(t.replace(',', '.')));
      if (!porSemilla.has(x[0])) porSemilla.set(x[0], []);
      porSemilla.get(x[0]).push({ dia: x[1], N: x[2], e: x.slice(3, 6), v: x.slice(6, 9), te: x.slice(9, 12), tv: x.slice(12, 15) });
    }
  }
  const DIAS = 356, mayor = (v) => v.indexOf(Math.max(...v));
  const cambios = (m, c) => {
    const anual = new Map();
    for (const x of m) { const a = Math.ceil(x.dia / DIAS); if (!anual.has(a)) anual.set(a, [0, 0, 0]); x[c].forEach((y, k) => { anual.get(a)[k] += y; }); }
    const v = [...anual].sort((p, q) => p[0] - q[0]).map(([, s]) => mayor(s));
    return v.slice(1).filter((x, k) => x !== v[k]).length;
  };
  const s = [...porSemilla.values()].map((m) => m.filter((x) => x.dia > 10 * DIAS && x.N > 0)).filter((m) => m.length > 1000).map((m) => {
    const r = m.filter((x) => x.dia % 10 === 0);
    return { real: cambios(m, 'e'), testigo: cambios(m, 'te'), giro: giro(r.map((x) => x.e), r.map((x) => x.v), 36), giroT: giro(r.map((x) => x.te), r.map((x) => x.tv), 36) };
  });
  di(`γ = ${g}, ${s.length} semillas. Cambios del arma más eficaz: ${ic(intervalo(s.map((x) => x.real)))}; en los repartos testigo, ${ic(intervalo(s.map((x) => x.testigo)))}; sorteándola cada año, 19,3.`);
  const G = intervalo(s.map((x) => x.giro)), T = intervalo(s.map((x) => x.giroT)), D = intervalo(s.map((x) => x.giro - x.giroT));
  di(`Giro: ${ic(G, 3)}; en los testigos, ${ic(T, 3)}; diferencia, ${ic(D, 3)}.`);
  di(`VEREDICTO C5 (γ = ${g}): ${s.length < 8 ? 'NO CONCLUYENTE, menos de 8 semillas' : G.min > 0 && D.min > 0 ? (G.max < 0.1 ? 'HAY PERSECUCIÓN, PERO MUY DÉBIL' : 'SE CONFIRMA que hay persecución') : G.max < 0.1 ? 'CAMBIAR LA FRASE: no hay persecución medible' : 'NO CONCLUYENTE'}.`);
}
console.log(L.join('\n'));
