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
const FRANJA = 5;          // franja hasta la que se comparan los que piden X con y sin los que piden poco
export const CAJA = 0.1;   // ancho de las cajas de los histogramas

/** Suma, entre las franjas de la tierra nueva, del histograma `clave` de una muestra. */
const histograma = (x, clave) => x.franjas[0][clave].map((_, k) => x.franjas.slice(1).reduce((a, f) => a + f[clave][k], 0));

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

/**
 * Medidas de una simulación (el JSON que deja sucesion.mjs). Con `corte` (múltiplo de CAJA), los
 * que piden mucho se cuentan en los histogramas con ese corte en vez del de la roca.
 */
export function medir(d, corte = null) {
  const mucho = corte === null ? (f) => f.clases[2] : (f) => { let s = 0; for (let k = Math.round(corte / CAJA); k < f.cajas.length; k++) s += f.cajas[k]; return s; };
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
    const kE = primeraVez(M.length, (k) => mucho(f(k)) >= mitad(b), kO);
    const eranPocos = mucho(f(kO)) < f(kO).n / 2;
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
  const seguidas = (clave) => { let van = 0, mejor = 0; for (const x of M) { van = gruposDe(histograma(x, clave)) >= 2 ? van + 1 : 0; mejor = Math.max(mejor, van); } return mejor; };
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
    parteFinal: alFinal((f, b) => [mucho(f), d.casillas[b]]),
    testigoFinal: alFinal((f) => [f.n > 0 ? f.w * f.n : 0, f.n]),
    sueloFinal: alFinal((f) => [f.suelo, 1]),
    ocupacionFinal: alFinal((f, b) => [f.n, d.casillas[b]]),
    maximoMedio: Math.max(...medios),
    dosGrupos: seguidas('cajas'), dosGruposTestigo: seguidas('cajasTestigo'),
    deDentro: deTodos > 0 ? deDentro / deTodos : NaN,
  };
}

/** Velocidad media (columnas por cada 1000 ciclos) entre la franja 1 y la última a la que llega, según `campo` (kO o kE). */
export function velocidad(x, campo) {
  const t = x.franjas.map((f) => f[campo]);
  let k = 0;
  while (k + 1 < t.length && t[k + 1] >= 0) k++;
  return t[0] >= 0 && k > 0 ? (x.ancho * k) / (Math.max(1, t[k] - t[0]) * (x.cada / 1000)) : NaN;
}

/**
 * Cuándo tienen los que piden mucho la mitad de la franja K (`llegada`, en miles de ciclos) y a qué
 * velocidad han ido desde la 1. Si no llegan antes del final (`falta`), la llegada es el final (en
 * realidad es más tarde) y la velocidad, la que habrían llevado llegando justo entonces (es menor).
 */
export function avance(x, K) {
  const t1 = x.franjas[0].kE;
  const tK = x.franjas[K - 1].kE;
  const falta = tK < 0;
  const fin = falta ? x.kFin : tK;
  return { falta, llegada: (Math.max(1, fin) * x.cada) / 1000, velocidad: t1 < 0 ? NaN : (x.ancho * (K - 1)) / (Math.max(1, fin - t1) * (x.cada / 1000)) };
}

// ---------------------------------------------------------------------------
// Veredictos (los criterios de la ficha)
// ---------------------------------------------------------------------------

const cuantos = (v, f) => v.filter(f).length;
const casiTodas = (k, n) => k >= Math.ceil(0.8 * n);
const casiNinguna = (k, n) => k <= Math.floor(0.25 * n);

/** Si lo pedido casi no cambia entre las dos últimas tandas de muestras: menos del 5 %, o menos de 0,02. */
export function estable(v) {
  const antes = media(v.map((s) => s.pedidoAntes)).m;
  const cambio = Math.abs(media(v.map((s) => s.pedidoFinal)).m - antes);
  return cambio < 0.02 || cambio < 0.05 * antes;
}

export function veredictoOrden(v) {
  const x = v.filter((s) => s.conDatos);
  if (x.length < MINIMO) return `sin datos suficientes (${x.length} semillas)`;
  const k = cuantos(x, (s) => s.relevo);
  const kt = cuantos(x, (s) => s.relevoTestigo);
  if (casiNinguna(k, x.length)) return media(x.map((s) => s.parteFinal)).hi < 0.5 && estable(x) ? 'NO' : 'no en este plazo (sigue cambiando, o ya eran mayoría)';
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

/**
 * Los que piden X, con los que piden poco (`a`) o en la otra serie (`b`), hasta la franja K. `rv`: razón
 * de velocidades a/b. `rt`: cuántas veces antes llegan en `a` (tiempo de b / tiempo de a). Quien no
 * llega entra con una cota, así que solo vale lo que esa cota permite decir: si falta alguien en `b`, las
 * razones de verdad son mayores; si falta en `a`, menores; si falta en las dos, nada.
 */
export function comparar(a, b, K = FRANJA) {
  const x = a.map((s) => avance(s, K));
  const y = b.map((s) => avance(s, K));
  const faltanA = cuantos(x, (s) => s.falta);
  const faltanB = cuantos(y, (s) => s.falta);
  const rv = razon(x.map((s) => s.velocidad), y.map((s) => s.velocidad));
  const rt = razon(y.map((s) => s.llegada), x.map((s) => s.llegada));
  return { x, y, faltanA, faltanB, rv, rt, mas: faltanA === 0, menos: faltanB === 0 };
}

/** ¿Abren la puerta los que piden poco? Hacen falta la velocidad y la llegada. */
export function veredictoPareja(con, solos, K = FRANJA) {
  if (con.length < MINIMO || solos.length < MINIMO) return { texto: 'sin datos suficientes' };
  const c = comparar(con, solos, K);
  const { rv, rt } = c;
  let texto = 'no concluyente';
  // Con alguna sin franja 1 no hay velocidad y no se puede decir nada.
  if (rv.n >= MINIMO && rv.n === Math.min(con.length, solos.length)) {
    if (c.mas && rv.lo > 1.25 && rt.lo > 1) texto = 'abren la puerta';
    else if (c.menos && rv.hi < 0.8 && rt.hi < 1) texto = 'estorban';
    else if (c.mas && c.menos && rv.lo > 1.25 && rt.hi < 1) texto = 'estorban al principio y ayudan después';
    else if (c.mas && c.menos && rv.lo > 0.8 && rv.hi < 1.25 && rt.lo > 0.8 && rt.hi < 1.25) texto = 'da igual';
    else if (c.mas && rv.lo > 1.25) texto = 'avanzan más deprisa, pero no está claro que lleguen antes';
  }
  return { texto, ...c };
}

/** ¿Es el suelo de los primeros lo que ayuda? Los mismos primeros, dejando suelo (`con`) y sin dejarlo (`mudos`). */
export function veredictoSuelo(con, mudos, K = FRANJA) {
  if (con.length < MINIMO || mudos.length < MINIMO) return { texto: 'sin datos suficientes' };
  const c = comparar(con, mudos, K);
  const texto = c.mas && c.rt.lo > 1.25 ? 'SÍ' : c.mas && c.menos && c.rt.lo > 0.8 && c.rt.hi < 1.25 ? 'NO' : 'no concluyente';
  return { texto, ...c };
}

/** Casillas (de las que se miden) de los que piden mucho en la muestra `k`, en la tierra nueva o, con `todo`, en todo el tablero. */
export function casillasDeMucho(d, k, todo = false) {
  return d.muestras[k].franjas.slice(todo ? 0 : 1).reduce((a, f) => a + f.clases[2], 0);
}

/** Suelo por casilla en todo el tablero en la muestra `k`. */
function sueloMedio(d, k) {
  return d.muestras[k].franjas.reduce((a, f, b) => a + f.suelo * d.casillas[b], 0) / d.casillas.reduce((a, c) => a + c, 0);
}

/**
 * Los colonos se instalan si al final tienen al menos diez veces las casillas con que llegaron. Si llegan
 * a muchas a la vez (más de una de cada diez), si tienen al menos tantas; si se siembran en roca, si queda alguno.
 */
export function seInstalan(d) {
  const fin = casillasDeMucho(d, d.muestras.length - 1, true);
  const n = d.colonos.cuantos;
  if (!n) return fin > 0;
  return fin >= (10 * n > d.casillas.reduce((a, c) => a + c, 0) ? n : 10 * n);
}

export function veredictoColonos(sims) {
  if (sims.length < MINIMO) return 'sin datos suficientes';
  const k = cuantos(sims, seInstalan);
  return casiTodas(k, sims.length) ? 'SÍ' : casiNinguna(k, sims.length) ? 'NO' : 'no concluyente';
}

/** Al borrar la tierra vieja, los que ya habían entrado ¿siguen hasta la franja K o pierden terreno? */
export function veredictoBorrada(sims, K = FRANJA) {
  if (sims.length < MINIMO) return 'sin datos suficientes';
  const pierde = (d) => casillasDeMucho(d, d.muestras.length - 1) < casillasDeMucho(d, d.borrarVieja / d.cada);
  const llegan = cuantos(sims, (d) => !pierde(d) && medir(d).franjas[K - 1].kE >= 0);
  const pierden = cuantos(sims, pierde);
  return casiTodas(llegan, sims.length) ? 'siguen avanzando solos' : casiTodas(pierden, sims.length) ? 'pierden terreno' : 'no concluyente';
}

/** Lo pedido al final frente a lo que predice la cuenta r/(1 − f), con un 20 % de margen. */
export function veredictoCuenta(v, prediccion) {
  if (v.length < MINIMO) return 'pocas semillas';
  if (!estable(v)) return 'sin estabilizar';
  const m = media(v.map((s) => s.pedidoFinal));
  if (m.lo > 0.8 * prediccion && m.hi < 1.2 * prediccion) return 'sí';
  return m.hi < 0.8 * prediccion || m.lo > 1.2 * prediccion ? 'no' : 'no concluyente';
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
    s.medidas = s.sims.map((d) => medir(d)); // map(medir) le pasaría el puesto como corte
  }
  const de = (n) => por.get(n)?.medidas ?? [];
  const L = ['# Experimento 30: informe de la tanda', '', `Hecho por herramientas/sucesion-analisis.mjs. Series completas: ${[...por.values()].filter((s) => s.medidas.length).length} de ${por.size}.`];
  if (incompletas.length) L.push('', `**Series sin acabar, que no se analizan:** ${incompletas.join(', ')}.`);
  L.push('', 'Entre corchetes, el intervalo de confianza del 95 % entre semillas. «Los que piden mucho» son los que no se mantienen en la roca pelada.', '');
  L.push('## Todas las series', '', '| serie | qué es | semillas | relevo | relevo en el testigo | pedido por los primeros | pedido al final | parte de casillas con los que piden mucho, al final | retraso del relevo (miles de ciclos) | franjas sin relevo | suelo al final | descienden de los primeros |', '|---|---|---|---|---|---|---|---|---|---|---|---|');
  for (const s of por.values()) {
    const v = s.medidas;
    if (!v.length || s.sims[0].colonos) continue; // los colonos, en su apartado
    const n = cuantos(v, (x) => x.conDatos);
    L.push(`| ${s.serie} | ${s.que ?? ''} | ${v.length} | ${cuantos(v, (x) => x.conDatos && x.relevo)} de ${n} | ${cuantos(v, (x) => x.conDatos && x.relevoTestigo)} de ${n} | ${conIC(media(v.map((x) => x.primeros)))} | ${conIC(media(v.map((x) => x.pedidoFinal)))} | ${conIC(media(v.map((x) => x.parteFinal)))} | ${conIC(media(v.map((x) => x.retraso / 1000)), 1)} | ${v.reduce((a, x) => a + x.sinRelevo, 0)} | ${conIC(media(v.map((x) => x.sueloFinal)), 0)} | ${conIC(media(v.map((x) => x.deDentro)))} |`);
  }
  const base = de('base');
  L.push('', '## Veredictos', '');
  L.push(`- **A. Hay relevo, siempre en el mismo orden:** ${veredictoOrden(base)}.`);
  if (base.length) L.push(`  La tierra nueva se ocupa a ${conIC(media(base.map((x) => velocidad(x, 'kO'))))} columnas por cada 1000 ciclos y los que piden mucho avanzan a ${conIC(media(base.map((x) => velocidad(x, 'kE'))))}.`);
  const conDatos = [...por.values()].find((s) => s.serie === 'base');
  if (base.length) L.push(`  Con otros cortes en vez de 0,4 (no decide): ${[0.3, 0.6, 0.8].map((c) => `${num(c, 1)}, ${veredictoOrden(conDatos.sims.map((d) => medir(d, c)))}`).join('; ')}.`);
  L.push(`- **B1. Hace falta lo que dejan los muertos:** ${veredictoMuertos(base, de('restos-0'))}.`);
  L.push(`- **B2. Con el suelo ya hecho no hay que esperar:** ${veredictoHecho(base, de('suelo-hecho'))}.`);
  L.push(`- **B3. Si pedir no sirve, no hay relevo** (se espera NO): ${veredictoOrden(de('no-sirve'))}.`);
  L.push(`- **D. También hay relevo tras una lava que borra parte de un tablero ya asentado:** ${veredictoOrden(de('lava'))}.`);
  L.push(`- **E. Dos grupos separados a la vez en la tierra nueva:** ${veredictoGrupos(base)} (${cuantos(base, (x) => x.dosGrupos >= 10)} semillas; en el testigo, ${cuantos(base, (x) => x.dosGruposTestigo >= 10)}; de ${base.length}). El grupo intermedio llega como mucho a ser esta parte de los ocupantes: ${conIC(media(base.map((x) => x.maximoMedio)))}.`);
  L.push('', '### B4. ¿Abren la puerta los primeros?', '', `Los que piden X (sin mutación), con los que piden 0,1 sembrados entre ellos y sin ellos, hasta la franja ${FRANJA}. «Veces antes»: tiempo hasta esa franja sin ellos, dividido por el tiempo con ellos.`, '',
    '| X | velocidad con | velocidad solos | razón de velocidades | llegada con (miles de ciclos) | llegada solos | veces antes | no llegan: con, solos | veredicto | ¿al menos el doble de despacio solos? | veredicto con franja 3, 4 y 6 (no decide) |', '|---|---|---|---|---|---|---|---|---|---|---|');
  const fila = (r) => `${conIC(media(r.x.map((s) => s.velocidad)))} | ${conIC(media(r.y.map((s) => s.velocidad)))} | ${conIC(r.rv)} | ${conIC(media(r.x.map((s) => s.llegada)), 1)} | ${conIC(media(r.y.map((s) => s.llegada)), 1)} | ${conIC(r.rt)} | ${r.faltanA}, ${r.faltanB}`;
  for (const X of ['0.5', '0.7', '0.9', '1.1', '1.3']) {
    const con = de(`con-${X}`);
    const solos = de(`solos-${X}`);
    const r = veredictoPareja(con, solos);
    if (!r.rv) { L.push(`| ${X.replace('.', ',')} |${' — |'.repeat(7)} ${r.texto} | — | — |`); continue; }
    const doble = r.mas && r.rv.lo > 2 ? 'sí' : r.menos && r.rv.hi < 2 ? 'no' : 'no concluyente';
    L.push(`| ${X.replace('.', ',')} | ${fila(r)} | ${r.texto} | ${doble} | ${[3, 4, 6].map((K) => veredictoPareja(con, solos, K).texto).join('; ')} |`);
  }
  L.push('', '### B5. ¿Es el suelo de los primeros lo que ayuda?', '', `Los mismos primeros, dejando suelo al morir y sin dejarlo (en las dos tierras). Hasta la franja ${FRANJA}. Decide la llegada.`, '',
    '| X | velocidad con | velocidad con primeros que no dejan suelo | razón de velocidades | llegada con (miles de ciclos) | llegada con primeros que no dejan suelo | veces antes | no llegan | ¿es su suelo? |', '|---|---|---|---|---|---|---|---|---|');
  for (const X of ['0.7', '1.1']) {
    const r = veredictoSuelo(de(`con-${X}`), de(`mudos-${X}`));
    L.push(r.rt ? `| ${X.replace('.', ',')} | ${fila(r)} | ${r.texto} |` : `| ${X.replace('.', ',')} |${' — |'.repeat(7)} ${r.texto} |`);
  }
  L.push('', '### B6. Sin la tierra vieja al lado: colonos en un tablero de roca', '', 'Se instalan si al final tienen al menos diez veces las casillas con que llegaron; si llegan 1440, si tienen al menos tantas; si se siembran en roca por medio tablero, si queda alguno.', '',
    '| serie | qué es | semillas en que se instalan | casillas al final | suelo por casilla al llegar | ¿se instalan? |', '|---|---|---|---|---|---|');
  for (const x of por.values()) {
    if (!x.medidas.length || !x.sims[0].colonos) continue;
    L.push(`| ${x.serie} | ${x.que} | ${cuantos(x.sims, seInstalan)} de ${x.sims.length} | ${conIC(media(x.sims.map((d) => casillasDeMucho(d, d.muestras.length - 1, true))), 0)} | ${conIC(media(x.sims.map((d) => sueloMedio(d, 0))), 0)} | ${veredictoColonos(x.sims)} |`);
  }
  L.push('', '### B7. Si se borra la tierra vieja cuando ya han entrado', '', '| X | casillas al borrarla | casillas al final | simulaciones que llegan a la franja 5 | veces antes que sin borrarla | veredicto |', '|---|---|---|---|---|---|');
  for (const x of por.values()) {
    if (!x.medidas.length || !x.sims[0].borrarVieja) continue;
    const X = String(x.sims[0].siembra[0]);
    const cuando = `${X.replace('.', ',')}, borrada en el ciclo ${x.sims[0].borrarVieja}`;
    const r = de(`solos-${X}`).length ? comparar(x.medidas, de(`solos-${X}`)) : null;
    L.push(`| ${cuando} | ${conIC(media(x.sims.map((d) => casillasDeMucho(d, d.borrarVieja / d.cada))), 0)} | ${conIC(media(x.sims.map((d) => casillasDeMucho(d, d.muestras.length - 1))), 0)} | ${cuantos(x.medidas, (m) => m.franjas[FRANJA - 1].kE >= 0)} de ${x.sims.length} | ${r ? conIC(r.rt) : '—'} | ${veredictoBorrada(x.sims)} |`);
  }
  L.push('', '### C. Gradación de lo que dejan los muertos', '', '| parte que queda | r/(1 − f), con el tope de luz | pedido al final | cambio en las últimas muestras | ¿sigue la cuenta? (±20 %) | parte de casillas con los que piden mucho | ¿mayoría? |', '|---|---|---|---|---|---|---|');
  for (const [serie, f] of [['restos-0', 0], ['restos-0.5', 0.5], ['restos-0.7', 0.7], ['restos-0.8', 0.8], ['base', 0.9], ['restos-0.95', 0.95]]) {
    const v = de(serie);
    if (!v.length) continue;
    const p = por.get(serie).sims[0].parametros;
    const tope = ((1 - p.luzSinSuelo) * p.ganancia) / 2 / p.rendimientoSuelo;
    const parte = media(v.map((x) => x.parteFinal));
    const cuenta = Math.min(tope, p.rocaPorCiclo / (1 - f));
    L.push(`| ${num(f)} | ${num(cuenta)} | ${conIC(media(v.map((x) => x.pedidoFinal)))} | ${num(100 * media(v.map((x) => x.pedidoFinal / x.pedidoAntes - 1)).m, 1)} % | ${veredictoCuenta(v, cuenta)} | ${conIC(parte)} | ${v.length < MINIMO ? 'pocas semillas' : parte.lo > 0.5 ? 'sí' : parte.hi < 0.5 ? 'no' : 'no concluyente'} |`);
  }
  writeFileSync(join(salida, 'informe.md'), `${L.join('\n')}\n`);

  const campos = ['conDatos', 'relevo', 'relevoTestigo', 'retraso', 'sinRelevo', 'primeros', 'pedidoFinal', 'pedidoAntes', 'parteFinal', 'testigoFinal', 'sueloFinal', 'ocupacionFinal', 'maximoMedio', 'dosGrupos', 'dosGruposTestigo', 'deDentro'];
  const S = [['serie', 'semilla', ...campos, 'ocupadas', 'relevos', 'piden_mucho_al_final', 'piden_mucho_al_borrar', 'suelo_al_empezar'].join(';')];
  const F = [['serie', 'ciclo', 'franja', 'ocupacion', 'suelo', 'pedido', 'testigo', 'piden_poco', 'piden_algo', 'piden_mucho'].join(';')];
  for (const s of por.values()) {
    if (!s.medidas.length) continue;
    // Las tres últimas columnas (casillas, casillas y unidades por casilla) son las de B6 y B7. Al final: con colonos, de todo el tablero; si no, de la tierra nueva.
    s.medidas.forEach((x, k) => {
      const d = s.sims[k];
      S.push([s.serie, x.semilla, ...campos.map((c) => csv(typeof x[c] === 'boolean' ? Number(x[c]) : x[c])), x.franjas.map((f) => (f.kO < 0 ? '-' : f.kO)).join(' '), x.franjas.map((f) => (f.kE < 0 ? '-' : f.kE)).join(' '),
        casillasDeMucho(d, d.muestras.length - 1, Boolean(d.colonos)), d.borrarVieja ? casillasDeMucho(d, d.borrarVieja / d.cada) : '', csv(sueloMedio(d, 0))].join(';'));
    });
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
