// Informe del experimento 30 (sucesión en tierra nueva) a partir de los JSON que deja
// herramientas/sucesion.mjs. Los criterios son los de la ficha, escritos antes de la tanda.
//
//   node herramientas/sucesion-analisis.mjs CARPETA_DE_JSON CARPETA_DEL_INFORME series.json
//
// La unidad es la semilla: de cada una sale un número por medida y los intervalos (95 %) son
// entre semillas. Las series se tratan como muestras independientes, también con semillas iguales.

import { readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const SEGUIDAS = 3;        // muestras seguidas que tiene que durar una mayoría para contar
const RETRASO_MINIMO = 3;  // muestras entre la llegada y el relevo para que haya relevo
const FINAL = 10;          // muestras del final que se promedian
const MINIMO = 8;          // semillas que hacen falta para un veredicto

/**
 * Lo que tiene que pedir un organismo para no poder mantenerse en la roca pelada: quien pide
 * más gasta allí más de lo que recibe. Sale de los parámetros, no de los resultados.
 */
export function corteDeRoca(p) {
  return ((p.luzSinSuelo * p.ganancia) / 2 + p.rendimientoSuelo * p.rocaPorCiclo - p.mantenimiento) / p.costePedir;
}

/** 0: pide poco (menos de la mitad del corte); 1: algo; 2: mucho (no se mantiene en la roca). */
export function clase(q, corte) {
  return q >= corte ? 2 : q >= corte / 2 ? 1 : 0;
}

// ---------------------------------------------------------------------------
// Estadística
// ---------------------------------------------------------------------------

const T975 = [NaN, 12.706, 4.303, 3.182, 2.776, 2.571, 2.447, 2.365, 2.306, 2.262, 2.228, 2.201, 2.179, 2.16, 2.145, 2.131, 2.12, 2.11, 2.101, 2.093, 2.086];
const t975 = (gl) => (gl < 1 ? NaN : gl <= 20 ? T975[Math.floor(gl)] : 1.96 + 2.5 / gl);

/** Media de una lista con su intervalo de confianza del 95 % (t de Student). */
export function media(v) {
  const x = v.filter((a) => Number.isFinite(a));
  const n = x.length;
  const m = x.reduce((a, b) => a + b, 0) / n;
  const s2 = x.reduce((a, b) => a + (b - m) ** 2, 0) / (n - 1);
  const e = t975(n - 1) * Math.sqrt(s2 / n);
  return { n, m, s2, lo: m - e, hi: m + e };
}

/** Razón de medias geométricas a/b con su intervalo del 95 % (Welch sobre los logaritmos). */
export function razon(a, b) {
  const x = media(a.map(Math.log));
  const y = media(b.map(Math.log));
  const ex = x.s2 / x.n;
  const ey = y.s2 / y.n;
  const gl = ex + ey === 0 ? 1e6 : (ex + ey) ** 2 / (ex ** 2 / (x.n - 1) + ey ** 2 / (y.n - 1));
  const e = t975(gl) * Math.sqrt(ex + ey);
  return { n: Math.min(x.n, y.n), m: Math.exp(x.m - y.m), lo: Math.exp(x.m - y.m - e), hi: Math.exp(x.m - y.m + e) };
}

// ---------------------------------------------------------------------------
// Medidas de una simulación
// ---------------------------------------------------------------------------

/** Primera muestra, desde `desde`, a partir de la cual `cumple` se da SEGUIDAS veces seguidas; -1 si no. */
export function primeraVez(n, cumple, desde = 0) {
  let van = 0;
  for (let k = desde; k < n; k++) {
    van = cumple(k) ? van + 1 : 0;
    if (van === SEGUIDAS) return k - SEGUIDAS + 1;
  }
  return -1;
}

/** Grupos de un histograma: máximos con un valle entre ellos de la mitad del menor o menos, y el 10 % de los individuos cada uno. */
export function gruposDe(cajas) {
  const total = cajas.reduce((a, b) => a + b, 0);
  if (total === 0) return 0;
  const h = cajas.map((_, k) => ((cajas[k - 1] ?? 0) + cajas[k] + (cajas[k + 1] ?? 0)) / 3);
  // Trozos separados por valles: se van uniendo los vecinos hasta que todos los valles valen.
  let trozos = h.map((v, k) => ({ desde: k, hasta: k, pico: v }));
  for (;;) {
    let peor = -1;
    let peorRazon = 0.5;
    for (let k = 0; k + 1 < trozos.length; k++) {
      const valle = Math.min(h[trozos[k].hasta], h[trozos[k + 1].desde]);
      const menor = Math.min(trozos[k].pico, trozos[k + 1].pico);
      const r = menor === 0 ? 1 : valle / menor;
      if (r > peorRazon) { peor = k; peorRazon = r; }
    }
    if (peor < 0) break;
    const [a, b] = [trozos[peor], trozos[peor + 1]];
    trozos.splice(peor, 2, { desde: a.desde, hasta: b.hasta, pico: Math.max(a.pico, b.pico) });
  }
  return trozos.filter((x) => { let s = 0; for (let k = x.desde; k <= x.hasta; k++) s += cajas[k]; return s >= 0.1 * total; }).length;
}

/** Medidas de una simulación (el JSON que deja sucesion.mjs). */
export function medir(d) {
  const M = d.muestras;
  const nF = d.casillas.length;
  const interiores = [];
  for (let b = 2; b < nF; b++) interiores.push(b); // la franja 1 linda con la tierra vieja y no cuenta
  const mitad = (b) => d.casillas[b] / 2;
  const franjas = [];
  for (let b = 1; b < nF; b++) {
    const f = (k) => M[k].franjas[b];
    const kO = M.findIndex((x) => x.franjas[b].n >= mitad(b));
    if (kO < 0) { franjas.push({ b, kO, kE: -1, primeros: null, relevo: false, relevoTestigo: false }); continue; }
    const kE = primeraVez(M.length, (k) => f(k).clases[2] >= mitad(b), kO);
    const eranPocos = f(kO).clases[2] < f(kO).n / 2;
    // El testigo, partido por el medio de lo sembrado y en cualquiera de los dos sentidos.
    const alto = f(kO).testigo[1] >= f(kO).n / 2 ? 1 : 0;
    const kT = primeraVez(M.length, (k) => f(k).testigo[1 - alto] >= mitad(b), kO);
    franjas.push({
      b, kO, kE, primeros: f(kO).q,
      relevo: eranPocos && kE >= 0 && kE - kO >= RETRASO_MINIMO,
      relevoTestigo: kT >= 0 && kT - kO >= RETRASO_MINIMO,
    });
  }
  const dentro = franjas.filter((x) => x.b >= 2);
  const llegan = dentro.filter((x) => x.kO >= 0);
  const suficientes = interiores.length - 1; // en todas las franjas interiores menos una, como mucho
  const alFinal = (g, n = FINAL, salto = 0) => {
    const trozo = M.slice(Math.max(0, M.length - n - salto), M.length - salto);
    const v = trozo.map((x) => { let a = 0, c = 0; for (const b of interiores) { const [y, z] = g(x.franjas[b], b); a += y; c += z; } return c > 0 ? a / c : NaN; }).filter(Number.isFinite);
    return v.reduce((a, b) => a + b, 0) / v.length;
  };
  const deQ = (f) => [f.n > 0 ? f.q * f.n : 0, f.n];
  const seguidas = (clave) => { let van = 0, mejor = 0; for (const x of M) { van = gruposDe(x[clave]) >= 2 ? van + 1 : 0; mejor = Math.max(mejor, van); } return mejor; };
  const medios = M.map((x) => { let a = 0, c = 0; for (const b of interiores) { a += x.franjas[b].clases[1]; c += x.franjas[b].n; } return c >= 100 ? a / c : 0; });
  // De dónde descienden los que piden mucho cuando llenan la mitad de una franja interior.
  let deDentro = 0, deTodos = 0;
  for (const b of interiores) { const r = d.relevo?.[b]; if (r) { deDentro += r.de[b]; deTodos += r.de.reduce((a, v) => a + v, 0); } }
  const kFin = M.length - 1;
  return {
    serie: d.serie, semilla: d.semilla, cada: d.cada, ancho: d.ancho, kFin, franjas,
    conDatos: llegan.length >= suficientes,
    relevo: dentro.filter((x) => x.relevo).length >= suficientes,
    relevoTestigo: dentro.filter((x) => x.relevoTestigo).length >= suficientes,
    // Retraso medio del relevo; si no llega antes del final, cuenta lo que va hasta el final (cota inferior).
    retraso: llegan.length ? (d.cada * llegan.reduce((a, x) => a + ((x.kE < 0 ? kFin : x.kE) - x.kO), 0)) / llegan.length : NaN,
    sinRelevo: llegan.filter((x) => x.kE < 0).length,
    primeros: llegan.length ? llegan.reduce((a, x) => a + x.primeros, 0) / llegan.length : NaN,
    pedidoFinal: alFinal(deQ), pedidoAntes: alFinal(deQ, FINAL, FINAL),
    parteFinal: alFinal((f, b) => [f.clases[2], d.casillas[b]]),
    testigoFinal: alFinal((f) => [f.n > 0 ? f.w * f.n : 0, f.n]),
    sueloFinal: alFinal((f) => [f.suelo, 1]),
    ocupacionFinal: alFinal((f, b) => [f.n, d.casillas[b]]),
    maximoMedio: Math.max(...medios),
    dosGrupos: seguidas('cajas'), dosGruposTestigo: seguidas('cajasTestigo'),
    deDentro: deTodos > 0 ? deDentro / deTodos : NaN,
  };
}

/**
 * Velocidad (columnas por cada 1000 ciclos) entre la franja 1 y la franja K, según `campo` (kO: se
 * ocupa; kE: los que piden mucho llenan la mitad). Si no llega a la 2, la cota de arriba.
 */
export function velocidad(x, campo, K) {
  const t = x.franjas.map((f) => f[campo]);
  if (t[0] < 0) return NaN;
  let k = 0;
  while (k + 1 < K && t[k + 1] >= 0) k++;
  const pasos = (k === 0 ? x.kFin : t[k]) - t[0];
  return (x.ancho * Math.max(1, k)) / (Math.max(1, pasos) * (x.cada / 1000));
}

/** Hasta qué franja llegan los que piden mucho en todas las simulaciones de las dos listas. */
export function franjaComun(a, b) {
  return Math.min(...[...a, ...b].map((x) => { let k = 0; while (k < x.franjas.length && x.franjas[k].kE >= 0) k++; return k; }));
}

// ---------------------------------------------------------------------------
// Veredictos (los criterios de la ficha)
// ---------------------------------------------------------------------------

const cuantos = (v, f) => v.filter(f).length;
const casiTodas = (k, n) => k >= Math.ceil(0.8 * n);
const casiNinguna = (k, n) => k <= Math.floor(0.25 * n);

export function veredictoOrden(v) {
  const x = v.filter((s) => s.conDatos);
  if (x.length < MINIMO) return `sin datos suficientes (${x.length} semillas)`;
  const k = cuantos(x, (s) => s.relevo);
  const kt = cuantos(x, (s) => s.relevoTestigo);
  if (casiNinguna(k, x.length)) return 'NO';
  if (casiTodas(k, x.length) && casiNinguna(kt, x.length)) return 'SÍ';
  return 'no concluyente';
}

export function veredictoMuertos(base, sin) {
  if (sin.length < MINIMO || base.length < MINIMO) return 'sin datos suficientes';
  if (veredictoOrden(base) !== 'SÍ') return 'no se puede evaluar: sin relevo en la serie principal';
  const a = media(base.map((s) => s.parteFinal));
  const b = media(sin.map((s) => s.parteFinal));
  if (!(a.lo > 0.5)) return 'no se puede evaluar: en la principal no son mayoría al final';
  return b.hi < 0.05 ? 'SÍ' : b.lo > 0.5 ? 'NO' : 'no concluyente';
}

export function veredictoHecho(base, hecho) {
  if (hecho.length < MINIMO || base.length < MINIMO) return 'sin datos suficientes';
  if (veredictoOrden(base) !== 'SÍ') return 'no se puede evaluar: sin relevo en la serie principal';
  const a = media(base.map((s) => s.retraso));
  const b = media(hecho.map((s) => s.retraso));
  return b.hi < a.lo / 4 ? 'SÍ' : b.lo > 0.75 * a.hi ? 'NO' : 'no concluyente';
}

/** Quién va más deprisa: los que piden X detrás de los que piden poco, o solos. */
export function veredictoPareja(con, sin) {
  if (con.length < MINIMO || sin.length < MINIMO) return { texto: 'sin datos suficientes' };
  const K = franjaComun(con, sin);
  if (K < 3) return { texto: `no concluyente (solo llegan todas a la franja ${K})`, K };
  const r = razon(con.map((s) => velocidad(s, 'kE', K)), sin.map((s) => velocidad(s, 'kE', K)));
  const texto = r.lo > 1.25 ? 'los primeros abren la puerta' : r.hi < 0.8 ? 'los primeros estorban' : r.lo > 0.8 && r.hi < 1.25 ? 'da igual' : 'no concluyente';
  return { texto, r, K };
}

export function veredictoGrupos(v) {
  if (v.length < MINIMO) return 'sin datos suficientes';
  const k = cuantos(v, (s) => s.dosGrupos >= 10);
  const kt = cuantos(v, (s) => s.dosGruposTestigo >= 10);
  if (casiNinguna(k, v.length)) return 'NO';
  return casiTodas(k, v.length) && casiNinguna(kt, v.length) ? 'SÍ' : 'no concluyente';
}

// ---------------------------------------------------------------------------
// Informe
// ---------------------------------------------------------------------------

const num = (v, d = 2) => (Number.isFinite(v) ? v.toFixed(d).replace('.', ',') : '—');
const conIC = (x, d = 2) => `${num(x.m, d)} [${num(x.lo, d)}; ${num(x.hi, d)}]`;
const csv = (v) => (typeof v === 'number' ? (Number.isFinite(v) ? String(Number(v.toPrecision(6))).replace('.', ',') : '') : String(v));

export function informar(crudos, salida, plan) {
  mkdirSync(salida, { recursive: true });
  const series = plan === null ? null : JSON.parse(readFileSync(plan, 'utf8')).series;
  const por = new Map((series ?? []).map((s) => [s.serie, { ...s, sims: [], medidas: [] }]));
  for (const f of readdirSync(crudos).filter((x) => x.endsWith('.json')).sort()) {
    const d = JSON.parse(readFileSync(join(crudos, f), 'utf8'));
    if (!por.has(d.serie)) { if (series !== null) continue; por.set(d.serie, { serie: d.serie, que: '', sims: [], medidas: [] }); }
    por.get(d.serie).sims.push(d);
  }
  // Una serie a medias no se analiza: las simulaciones que acaban antes no son una muestra al azar.
  const incompletas = [];
  for (const s of por.values()) {
    s.sims.sort((a, b) => a.semilla - b.semilla);
    if (s.semillas && s.sims.length < s.semillas.length) { incompletas.push(`${s.serie} (${s.sims.length} de ${s.semillas.length})`); continue; }
    s.medidas = s.sims.map(medir);
  }
  const de = (n) => por.get(n)?.medidas ?? [];
  const L = ['# Experimento 30: informe de la tanda', '', `Hecho por herramientas/sucesion-analisis.mjs. Series completas: ${[...por.values()].filter((s) => s.medidas.length).length} de ${por.size}.`];
  if (incompletas.length) L.push('', `**Series sin acabar, que no se analizan:** ${incompletas.join(', ')}.`);
  L.push('', 'Entre corchetes, el intervalo de confianza del 95 % entre semillas. «Los que piden mucho» son los que no se mantienen en la roca pelada.', '');
  L.push('## Todas las series', '', '| serie | qué es | semillas | relevo | relevo en el testigo | pedido por los primeros | pedido al final | parte de casillas con los que piden mucho, al final | retraso del relevo (miles de ciclos) | franjas sin relevo | suelo al final | descienden de los primeros |', '|---|---|---|---|---|---|---|---|---|---|---|---|');
  for (const s of por.values()) {
    const v = s.medidas;
    if (!v.length) continue;
    const n = cuantos(v, (x) => x.conDatos);
    L.push(`| ${s.serie} | ${s.que ?? ''} | ${v.length} | ${cuantos(v, (x) => x.conDatos && x.relevo)} de ${n} | ${cuantos(v, (x) => x.conDatos && x.relevoTestigo)} de ${n} | ${conIC(media(v.map((x) => x.primeros)))} | ${conIC(media(v.map((x) => x.pedidoFinal)))} | ${conIC(media(v.map((x) => x.parteFinal)))} | ${conIC(media(v.map((x) => x.retraso / 1000)), 1)} | ${v.reduce((a, x) => a + x.sinRelevo, 0)} | ${conIC(media(v.map((x) => x.sueloFinal)), 0)} | ${conIC(media(v.map((x) => x.deDentro)))} |`);
  }
  const base = de('base');
  L.push('', '## Veredictos', '');
  L.push(`- **A. Hay relevo, siempre en el mismo orden:** ${veredictoOrden(base)}.`);
  if (base.length) L.push(`  La tierra nueva se ocupa a ${conIC(media(base.map((x) => velocidad(x, 'kO', x.franjas.length))))} columnas por cada 1000 ciclos y los que piden mucho avanzan a ${conIC(media(base.map((x) => velocidad(x, 'kE', x.franjas.length))))}.`);
  L.push(`- **B1. Hace falta lo que dejan los muertos:** ${veredictoMuertos(base, de('restos-0'))}.`);
  L.push(`- **B2. Con el suelo ya hecho no hay que esperar:** ${veredictoHecho(base, de('suelo-hecho'))}.`);
  L.push(`- **B3. Si pedir no sirve, no hay relevo** (se espera NO): ${veredictoOrden(de('no-sirve'))}.`);
  L.push(`- **B4. Sin coste ni provecho, no hay relevo** (se espera NO): ${veredictoOrden(de('sin-efecto'))}.`);
  L.push(`- **D. También hay relevo tras una lava que borra parte de un tablero ya asentado:** ${veredictoOrden(de('lava'))}.`);
  L.push(`- **E. Dos grupos separados a la vez en la tierra nueva:** ${veredictoGrupos(base)} (${cuantos(base, (x) => x.dosGrupos >= 10)} semillas; en el testigo, ${cuantos(base, (x) => x.dosGruposTestigo >= 10)}; de ${base.length}). El grupo intermedio llega como mucho a ser esta parte de los ocupantes: ${conIC(media(base.map((x) => x.maximoMedio)))}.`);
  L.push('', '### B5. ¿Abren la puerta los primeros?', '', 'Velocidad de los que piden X (sin mutación), con los que piden 0,1 sembrados al lado y sin ellos, hasta la franja K a la que llegan todas.', '', 'La última columna no decide nada: es en qué momento llegan a la franja K.', '', '| X | con | sin | con/sin | K | veredicto | miles de ciclos hasta la franja K: con, sin |', '|---|---|---|---|---|---|---|');
  for (const X of ['0.5', '0.7', '0.9', '1.1', '1.3']) {
    const con = de(`con-${X}`);
    const sin = de(`solos-${X}`);
    const r = veredictoPareja(con, sin);
    const v = (l) => (r.K >= 2 ? conIC(media(l.map((s) => velocidad(s, 'kE', r.K)))) : '—');
    L.push(`| ${X.replace('.', ',')} | ${v(con)} | ${v(sin)} | ${r.r ? conIC(r.r) : '—'} | ${r.K ?? '—'} | ${r.texto} | ${r.K >= 1 ? [con, sin].map((l) => conIC(media(l.map((s) => (s.franjas[r.K - 1].kE * s.cada) / 1000)), 1)).join(', ') : '—'} |`);
  }
  L.push('', '### C. Gradación de lo que dejan los muertos', '', '| parte que queda | r/(1 − f), con el tope de luz | pedido al final | cambio en las últimas muestras | parte de casillas con los que piden mucho | ¿mayoría? |', '|---|---|---|---|---|---|');
  for (const [serie, f] of [['restos-0', 0], ['restos-0.5', 0.5], ['restos-0.7', 0.7], ['restos-0.8', 0.8], ['base', 0.9], ['restos-0.95', 0.95]]) {
    const v = de(serie);
    if (!v.length) continue;
    const p = por.get(serie).sims[0].parametros;
    const tope = ((1 - p.luzSinSuelo) * p.ganancia) / 2 / p.rendimientoSuelo;
    const parte = media(v.map((x) => x.parteFinal));
    L.push(`| ${num(f)} | ${num(Math.min(tope, p.rocaPorCiclo / (1 - f)))} | ${conIC(media(v.map((x) => x.pedidoFinal)))} | ${num(100 * media(v.map((x) => x.pedidoFinal / x.pedidoAntes - 1)).m, 1)} % | ${conIC(parte)} | ${v.length < MINIMO ? 'pocas semillas' : parte.lo > 0.5 ? 'sí' : parte.hi < 0.5 ? 'no' : 'no concluyente'} |`);
  }
  writeFileSync(join(salida, 'informe.md'), `${L.join('\n')}\n`);

  const campos = ['conDatos', 'relevo', 'relevoTestigo', 'retraso', 'sinRelevo', 'primeros', 'pedidoFinal', 'pedidoAntes', 'parteFinal', 'testigoFinal', 'sueloFinal', 'ocupacionFinal', 'maximoMedio', 'dosGrupos', 'dosGruposTestigo', 'deDentro'];
  const S = [['serie', 'semilla', ...campos, 'ocupadas', 'relevos'].join(';')];
  const F = [['serie', 'ciclo', 'franja', 'ocupacion', 'suelo', 'pedido', 'testigo', 'piden_poco', 'piden_algo', 'piden_mucho'].join(';')];
  for (const s of por.values()) {
    if (!s.medidas.length) continue;
    for (const x of s.medidas) S.push([s.serie, x.semilla, ...campos.map((c) => csv(typeof x[c] === 'boolean' ? Number(x[c]) : x[c])), x.franjas.map((f) => (f.kO < 0 ? '-' : f.kO)).join(' '), x.franjas.map((f) => (f.kE < 0 ? '-' : f.kE)).join(' ')].join(';'));
    // Media entre semillas, cada 2000 ciclos: para las gráficas.
    const d0 = s.sims[0];
    for (let k = 0; k < d0.muestras.length; k += 2) {
      for (let b = 0; b < d0.casillas.length; b++) {
        const f = s.sims.map((d) => d.muestras[k]?.franjas[b]).filter(Boolean);
        const prom = (g) => { const v = f.map(g).filter(Number.isFinite); return v.length ? v.reduce((a, c) => a + c, 0) / v.length : NaN; };
        const c = d0.casillas[b];
        F.push([s.serie, d0.muestras[k].ciclo, b, prom((x) => x.n / c), prom((x) => x.suelo), prom((x) => x.q ?? NaN), prom((x) => x.w ?? NaN), prom((x) => x.clases[0] / c), prom((x) => x.clases[1] / c), prom((x) => x.clases[2] / c)].map(csv).join(';'));
      }
    }
  }
  writeFileSync(join(salida, 'semillas.csv'), `${S.join('\n')}\n`);
  writeFileSync(join(salida, 'franjas.csv'), `${F.join('\n')}\n`);
}

if (process.argv[1] && process.argv[1].endsWith('sucesion-analisis.mjs')) {
  const [crudos, salida, plan] = process.argv.slice(2);
  if (!crudos || !salida) { console.error('uso: node herramientas/sucesion-analisis.mjs CARPETA_DE_JSON CARPETA_DEL_INFORME [series.json]'); process.exit(1); }
  informar(crudos, salida, plan ?? null);
}
