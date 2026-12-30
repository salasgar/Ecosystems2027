// Medidas y cuentas de las comprobaciones del experimento 8. Las usa analiza.mjs; los tests, tests/comprobaciones-8.test.js.

import { readFileSync } from 'node:fs';

const CASILLAS_ZONA = 32 * 16;
export const CONVIVE = 0.10;   // un nicho cuenta si es al menos esta parte de la población
export const MITAD = 0.5;      // «más de la mitad de las muestras» y «zona poblada» (ocupación media)

// --- Estadística
export const media = (v) => { const w = v.filter(Number.isFinite); return w.length ? w.reduce((a, b) => a + b, 0) / w.length : NaN; };
const varianza = (v) => { const m = media(v); return v.reduce((a, b) => a + (b - m) ** 2, 0) / (v.length - 1); };
function lnGamma(x) {
  const c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5];
  let y = x, s = 1.000000000190015;
  const t = x + 5.5 - (x + 0.5) * Math.log(x + 5.5);
  for (const k of c) s += k / ++y;
  return -t + Math.log(2.5066282746310005 * s / x);
}
/** Beta incompleta regularizada I_x(a, b), por fracción continua. */
function beta(x, a, b) {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  if (x > (a + 1) / (a + b + 2)) return 1 - beta(1 - x, b, a);
  let c = 1, d = 1 - (a + b) * x / (a + 1);
  d = 1 / (Math.abs(d) < 1e-300 ? 1e-300 : d);
  let h = d;
  for (let m = 1; m <= 500; m++) {
    for (const an of [m * (b - m) * x / ((a + 2 * m - 1) * (a + 2 * m)), -(a + m) * (a + b + m) * x / ((a + 2 * m) * (a + 2 * m + 1))]) {
      d = 1 + an * d; d = 1 / (Math.abs(d) < 1e-300 ? 1e-300 : d);
      c = 1 + an / c; if (Math.abs(c) < 1e-300) c = 1e-300;
      h *= d * c;
    }
    if (Math.abs(d * c - 1) < 1e-12) break;
  }
  return Math.exp(lnGamma(a + b) - lnGamma(a) - lnGamma(b) + a * Math.log(x) + b * Math.log(1 - x)) * h / a;
}
const bisecar = (f, a, b) => { for (let k = 0; k < 100; k++) { const m = (a + b) / 2; if (f(m) > 0) b = m; else a = m; } return (a + b) / 2; };
/** Valor de la t de Student que deja el 2,5 % a cada lado. */
export const t975 = (g) => bisecar((t) => 1 - beta(g / (g + t * t), g / 2, 0.5) / 2 - 0.975, 0, 1000);
/** Media e intervalo del 95 % entre semillas. */
export function intervalo(v) {
  const w = v.filter(Number.isFinite);
  if (w.length < 2) return { m: media(w), a: NaN, b: NaN, n: w.length };
  const m = media(w), e = t975(w.length - 1) * Math.sqrt(varianza(w) / w.length);
  return { m, a: m - e, b: m + e, n: w.length };
}
/** Diferencia de medias (u − v) e intervalo del 95 %, de Welch. */
export function diferencia(u, v) {
  const x = u.filter(Number.isFinite), y = v.filter(Number.isFinite);
  const m = media(x) - media(y);
  if (x.length < 2 || y.length < 2) return { m, a: NaN, b: NaN, n: Math.min(x.length, y.length) };
  const p = varianza(x) / x.length, q = varianza(y) / y.length;
  if (p + q === 0) return { m, a: m, b: m, n: Math.min(x.length, y.length) };
  const e = t975((p + q) ** 2 / (p * p / (x.length - 1) + q * q / (y.length - 1))) * Math.sqrt(p + q);
  return { m, a: m - e, b: m + e, n: Math.min(x.length, y.length) };
}
/** Intervalo del 95 % de Clopper y Pearson para k de n. */
export function clopper(k, n) {
  return [k === 0 ? 0 : bisecar((p) => beta(p, k, n - k + 1) - 0.025, 0, 1), k === n ? 1 : bisecar((p) => beta(p, k + 1, n - k) - 0.975, 0, 1)];
}

// --- Leer
const num = (s) => (s === '' || s === undefined ? NaN : Number(s.replace(',', '.')));
export function leer(url) {
  return deTexto(readFileSync(url, 'utf8'));
}
/** Texto de un CSV con «;» y coma decimal → una fila por muestra. */
export function deTexto(texto) {
  const [cab, ...filas] = texto.trim().split('\n').map((l) => l.split(';'));
  return filas.map((f) => Object.fromEntries(cab.map((c, k) => [c, /^(tipo|clase|nicho)_\d$/.test(c) ? f[k] : num(f[k])])));
}

/** Parte del total entre la primera y la última muestra: `parte` y `todo` son columnas acumuladas. Sin ellas, NaN. */
function deTotales(v, parte, todo) {
  const d = (c) => v[v.length - 1][c] - v[0][c];
  if (v.length < 2 || !(parte in v[0])) return NaN;
  const total = todo.reduce((a, c) => a + d(c), 0);
  return total > 0 ? d(parte) / total : NaN;
}
const depredacion = (v) => deTotales(v, 'total_depredacion', ['total_depredacion', 'total_inanicion', 'total_azar']);
const presas = (v) => deTotales(v, 'total_ingreso_presas', ['total_ingreso', 'total_ingreso_presas']);

/** Medidas de una simulación con tóxicos entre los años `desde` y `hasta`. */
export function medirSustancias(filas, desde, hasta) {
  const v = filas.filter((f) => f.anio > desde && f.anio <= hasta && f.organismos > 0);
  const nicho = (f, cual) => [1, 2, 3].reduce((s, k) => s + (f[`nicho_${k}`] === cual ? f[`fraccion_nicho_${k}`] : 0), 0);
  // «Los dos especialistas a la vez»: NO+NE (aguanta el tóxico 1 y no el 2) y NO+SO (al revés), con el 10 % cada uno
  // en la misma muestra. La fracción exacta está en el CSV (--detalle si). En las series del experimento 8 no: solo los tres
  // nichos más frecuentes, y si no salen y lo que falta suma un 10 % o más, la muestra es dudosa.
  let ambos = 0, dudosas = 0;
  for (const f of v) {
    const exacta = 'nicho_solo_toxico1' in f;
    if ((exacta ? f.nicho_solo_toxico1 : nicho(f, 'NO+NE')) >= CONVIVE && (exacta ? f.nicho_solo_toxico2 : nicho(f, 'NO+SO')) >= CONVIVE) ambos++;
    else if (!exacta && 1 - [1, 2, 3].reduce((s, k) => s + (f[`fraccion_nicho_${k}`] || 0), 0) >= CONVIVE) dudosas++;
  }
  // Número efectivo de nichos sin contar a los que no podrían vivir en ninguna zona.
  const nichosVivos = (f) => {
    const q = f.nicho_ninguna ?? nicho(f, 'ninguna');
    return q < 1 ? (1 - q) ** 2 / (1 / f.nichos_efectivos - q * q) : NaN;
  };
  // Nivel medio de una capacidad en una zona, contando igual a cada organismo (y no a cada muestra).
  const enZona = (c, z) => {
    const w = v.filter((f) => f[`organismos_${z}`] > 0);
    return w.reduce((a, f) => a + f[`organismos_${z}`] * f[`nivel_${c}_${z}`], 0) / w.reduce((a, f) => a + f[`organismos_${z}`], 0);
  };
  const r1 = enZona('toxico1', 'noreste') - enZona('toxico1', 'suroeste');
  const r2 = enZona('toxico2', 'suroeste') - enZona('toxico2', 'noreste');
  // Nivel de una resistencia en quienes llevan su código.
  const deQuienLaLleva = (c) => v.reduce((a, f) => a + f.organismos * f[`nivel_${c}`], 0) / v.reduce((a, f) => a + f.organismos * f[`con_${c}`], 0);
  const oc = (z) => media(v.map((f) => f[`organismos_${z}`] / CASILLAS_ZONA));
  const pobladas = {};
  for (const z of ['noreste', 'suroeste']) {
    const k = filas.findIndex((f) => f.anio <= hasta && f[`organismos_${z}`] / CASILLAS_ZONA > MITAD);
    pobladas[z] = k < 0 ? null : filas[k].anio;
    pobladas[`${z}Vacia`] = k >= 0 && filas.slice(k).some((f) => f.anio <= hasta && f[`organismos_${z}`] / CASILLAS_ZONA < 0.10);
  }
  return {
    ambos: ambos / v.length, dudosas: dudosas / v.length, r1, r2, especializacion: (r1 + r2) / 2,
    neutra: enZona('neutra', 'noreste') - enZona('neutra', 'suroeste'),
    llevan1: deQuienLaLleva('toxico1'), llevan2: deQuienLaLleva('toxico2'),
    nichosEfectivos: media(v.map(nichosVivos)), clasesEfectivas: media(v.map((f) => f.clases_efectivas)),
    clasesConviven: media(v.map((f) => f.clases_conviven)), generalistas: media(v.map((f) => f.generalistas)),
    razon: media(v.map((f) => f.distancia_entre / f.distancia_dentro)),
    NO: oc('noroeste'), NE: oc('noreste'), SO: oc('suroeste'), SE: oc('sureste'),
    // El código ha aparecido y ha llegado a algo: lo lleva el 5 % de la población en alguna muestra, a cualquier edad.
    codigo: filas.some((f) => f.anio <= hasta && !f.arranque && (f.con_toxico1 >= 0.05 || f.con_toxico2 >= 0.05)),
    anioNE: pobladas.noreste, anioSO: pobladas.suroeste, vacias: Number(pobladas.noresteVacia) + Number(pobladas.suroesteVacia),
    depredacion: depredacion(v), organismos: media(v.map((f) => f.organismos)),
  };
}
/** Medidas de una simulación de la segunda parte (sin tóxicos), entre los años `desde` y `hasta`. */
export function medirCapacidades(filas, desde, hasta) {
  const v = filas.filter((f) => f.anio > desde && f.anio <= hasta && f.organismos > 0);
  const m = (c) => media(v.map((f) => f[c]));
  return {
    suma: m('suma_niveles'), fotosintesis: m('nivel_fotosintesis'), ataque: m('nivel_ataque'), defensa: m('nivel_defensa'),
    movilidad: m('nivel_movilidad'), reproduccion: m('nivel_reproduccion'), tipos: m('tipos_efectivos'), cazadores: m('cazadores'),
    cazan: v.filter((f) => f.cazadores >= CONVIVE).length / v.length, depredacion: depredacion(v), presas: presas(v), cubren: media(v.map((f) => f.plantas + f.mixtos)), organismos: m('organismos'),
  };
}

/** Si el informe de una simulación (una sola semilla) dice que se extinguió o que no acabó el arranque. */
export function fracasa(informe) {
  const m = informe.match(/acaban el arranque: (\d+) de \d+ · se extinguen después: (\d+)/);
  if (!m) throw new Error('El informe no dice si la simulación acabó el arranque ni si se extinguió');
  return m[1] === '0' || m[2] !== '0';
}
/**
 * La simulación, para las medias: si fracasó, sus cifras no cuentan (NaN), que en los recuentos es «no pasa».
 * Es la regla de PLAN.md: «cuenta como “no pasa” en los recuentos y se excluye de las medias».
 */
export function paraMedias(m) {
  if (!m.fracasa) return m;
  return Object.fromEntries(Object.entries(m).map(([k, x]) => [k, typeof x === 'number' ? NaN : x]));
}
/** Prueba exacta de Fisher, dos colas: k de n frente a j de m. */
export function fisher(k, n, j, m) {
  const lc = (a, b) => lnGamma(a + 1) - lnGamma(b + 1) - lnGamma(a - b + 1), t = k + j;
  const p = (x) => Math.exp(lc(n, x) + lc(m, t - x) - lc(n + m, t)), visto = p(k);
  let s = 0;
  for (let x = Math.max(0, t - m); x <= Math.min(n, t); x++) if (p(x) <= visto * (1 + 1e-7)) s += p(x);
  return Math.min(1, s);
}
/** Muertes de una simulación entre los años `desde` y `hasta`, con las columnas acumuladas del CSV (--detalle si). */
export function medirMuertes(filas, desde, hasta) {
  const v = filas.filter((f) => f.anio > desde && f.anio <= hasta && f.organismos > 0);
  const d = (c) => (v.length < 2 ? NaN : (v[v.length - 1][c] - v[0][c]) / (v[v.length - 1].dia - v[0].dia));
  const comidos = d('total_depredacion'), otras = d('total_inanicion') + d('total_azar');
  return {
    parte: comidos / (comidos + otras), comidos, otras,
    deLuz: media(v.map((f) => f.plantas + f.mixtos)), presas: presas(v), organismos: media(v.map((f) => f.organismos)),
    maximo: Math.max(...filas.map((f) => f.organismos)), ultimo: filas[filas.length - 1].anio,
  };
}
/** Cociente de medias geométricas (u / v) e intervalo del 95 %: Welch sobre los logaritmos. */
export function cociente(u, v) {
  const d = diferencia(u.map(Math.log), v.map(Math.log));
  return { m: Math.exp(d.m), a: Math.exp(d.a), b: Math.exp(d.b), n: d.n };
}
/** La medida antigua de la depredación: media de los porcentajes de cada muestra, tal como la da el informe de una simulación. De 0 a 1. */
export function parteDelInforme(informe) {
  const m = informe.match(/muertes por depredación ([\d.]+) ± /);
  if (!m) throw new Error('El informe no dice la parte de muertes por depredación');
  return Number(m[1]) / 100;
}
/** Lo que ataques.mjs lee del informe de una simulación: si fracasó y, solo si no, la medida antigua (de una extinguida puede no haberla). */
export function leerInforme(informe) {
  const f = fracasa(informe);
  return { fracasa: f, antigua: f ? NaN : parteDelInforme(informe) };
}
