// Cuentas para comparar cuánto tardan en cruzar varias series de cromosoma-cruce.mjs
// (experimento 8, los cromosomas cortos). Funciones sin estado, probadas en tests/cruces.test.js;
// las usa experimentos/08-cromosoma-circular/cortos/analiza.mjs.
import { crearAzar, uniforme } from '../js/motor/azar.js';

const DIAS = 356; // días de un año del modelo

/** Probabilidad de sacar `k` o menos aciertos de `n`, cada uno con probabilidad `q`. */
export function binomialHasta(k, n, q) {
  if (k < 0) return 0;
  if (k >= n) return 1;
  if (q <= 0) return 1;
  if (q >= 1) return 0;
  let logTermino = n * Math.log1p(-q);
  let suma = Math.exp(logTermino);
  for (let i = 1; i <= k; i++) {
    logTermino += Math.log((n - i + 1) / i) + Math.log(q) - Math.log1p(-q);
    suma += Math.exp(logTermino);
  }
  return Math.min(1, suma);
}

/** Intervalo exacto (Clopper y Pearson) de una proporción, `k` de `n`; `cola` en cada lado. */
export function intervaloProporcion(k, n, cola = 0.025) {
  if (n === 0) return [0, 1];
  const buscar = (f) => { let a = 0, b = 1; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (f(m)) a = m; else b = m; } return (a + b) / 2; };
  return [k === 0 ? 0 : buscar((q) => 1 - binomialHasta(k - 1, n, q) < cola), k === n ? 1 : buscar((q) => binomialHasta(k, n, q) > cola)];
}

/**
 * Cociente entre dos tasas, (k1/e1) / (k0/e0), con su intervalo exacto: dados los k1 + k0
 * sucesos, los del primer grupo son una binomial. `e` es la exposición (años o nacimientos).
 */
export function cocienteDeTasas(k1, e1, k0, e0, cola = 0.025) {
  const [a, b] = intervaloProporcion(k1, k1 + k0, cola);
  const pasar = (q) => (q >= 1 ? Infinity : (q / (1 - q)) * (e0 / e1));
  return { cociente: k0 === 0 ? (k1 === 0 ? NaN : Infinity) : (k1 / e1) / (k0 / e0), desde: pasar(a), hasta: pasar(b) };
}

/** Estadístico de rangos logarítmicos: cruces observados menos esperados en el grupo 1. `datos`: [tiempo, cruza, grupo]. */
export function rangosLogaritmicos(datos) {
  let suma = 0;
  for (const t of new Set(datos.filter((d) => d[1]).map((d) => d[0]))) {
    let n = 0, n1 = 0, d = 0, d1 = 0;
    for (const [ti, cruza, g] of datos) {
      if (ti < t) continue;
      n++; n1 += g;
      if (ti === t && cruza) { d++; d1 += g; }
    }
    suma += d1 - (d * n1) / n;
  }
  return suma;
}

/**
 * Probabilidad, por permutación exacta de los grupos, de que el grupo `uno` cruce antes que
 * `cero` tanto o más de lo observado (una cola). Cada grupo: lista de { tiempo, cruza }.
 */
export function pruebaDeCruce(uno, cero) {
  const todos = [...uno, ...cero];
  const n = todos.length;
  const valor = (enUno) => rangosLogaritmicos(todos.map((x, i) => [x.tiempo, x.cruza, enUno.has(i) ? 1 : 0]));
  const observado = valor(new Set(uno.map((_, i) => i)));
  let iguales = 0;
  let total = 0;
  const elegir = (desde, faltan, lista) => {
    if (faltan === 0) { total++; if (valor(new Set(lista)) >= observado - 1e-9) iguales++; return; }
    for (let i = desde; i <= n - faltan; i++) elegir(i + 1, faltan - 1, [...lista, i]);
  };
  elegir(0, uno.length, []);
  return iguales / total;
}

/** Probabilidad, por permutación exacta, de que la media de `uno` supere a la de `cero` tanto o más de lo observado (una cola). */
export function pruebaDeMedias(uno, cero) {
  const todos = [...uno, ...cero];
  const objetivo = uno.reduce((a, b) => a + b, 0);
  let iguales = 0;
  let total = 0;
  const elegir = (desde, faltan, suma) => {
    if (faltan === 0) { total++; if (suma >= objetivo - 1e-9 * Math.abs(objetivo)) iguales++; return; }
    for (let i = desde; i <= todos.length - faltan; i++) elegir(i + 1, faltan - 1, suma + todos[i]);
  };
  elegir(0, uno.length, 0);
  return iguales / total;
}

/**
 * Sumas de una simulación (el JSON de cromosoma-cruce.mjs) entre el fin del arranque y el año
 * `hasta`: años, nacimientos de madres no adaptadas (y los que acabaron vivos el día) y las sumas del vecindario de esas madres.
 */
export function sumasDe(sim, hasta = Infinity) {
  const s = { anios: 0, nacimientos: 0, vistos: 0, nuevosViables: 0, madres: 0, codigo: 0, conMadre: 0, viable: 0, intacta: 0, mejora: 0, neutra: 0, libres: 0, foto: 0, foto13: 0 };
  for (const f of sim.filas) {
    if (f.arranque || f.anio > hasta) continue;
    const v = f.vecindario;
    s.anios += f.dias / DIAS;
    s.nacimientos += v.madres + v.adaptadas > 0 ? (f.nacimientos * v.madres) / (v.madres + v.adaptadas) : 0;
    s.vistos += v.madres + v.adaptadas > 0 ? (f.vistos * v.madres) / (v.madres + v.adaptadas) : 0;
    s.nuevosViables += f.nuevosViables;
    for (const c of ['madres', 'codigo', 'conMadre', 'viable', 'intacta', 'mejora', 'neutra', 'libres', 'foto', 'foto13']) s[c] += v[c];
  }
  return s;
}

const MINIMO = 1e-12;

/**
 * Las cuatro cosas de cuyo producto salen las crías capaces de vivir con un tóxico que se
 * esperan al año (por ganar el código): nacimientos al año · códigos ganados por nacimiento ·
 * parte de ellos con madre de fotosíntesis bastante · parte de esos en que el código no la rompe.
 */
export function factores(lista) {
  const t = {};
  for (const s of lista) for (const [c, x] of Object.entries(s)) t[c] = (t[c] ?? 0) + x;
  return {
    ritmo: t.nacimientos / t.anios,
    ensayos: Math.max(t.codigo / t.madres, MINIMO),
    foto: Math.max(t.conMadre, MINIMO) / Math.max(t.codigo, MINIMO),
    sinRomper: Math.max(t.viable, MINIMO) / Math.max(t.conMadre, MINIMO),
    porAnio: (t.nacimientos / t.anios) * Math.max(t.viable / t.madres, MINIMO),
    parteEnsayo: t.viable + t.mejora > 0 ? t.viable / (t.viable + t.mejora) : NaN,
  };
}

/**
 * De cuánto es la diferencia entre dos series y qué parte pone cada cosa, en logaritmos (suman 1):
 * sitio (ensayos y sin romper), foto y ritmo.
 */
export function reparto(largos, cortos) {
  const a = factores(largos);
  const b = factores(cortos);
  const ln = (c) => Math.log(a[c] / b[c]);
  const total = ln('ritmo') + ln('ensayos') + ln('foto') + ln('sinRomper');
  return {
    veces: Math.exp(total), sitio: (ln('ensayos') + ln('sinRomper')) / total, foto: ln('foto') / total, ritmo: ln('ritmo') / total,
    vecesDe: { ritmo: Math.exp(ln('ritmo')), ensayos: Math.exp(ln('ensayos')), foto: Math.exp(ln('foto')), sinRomper: Math.exp(ln('sinRomper')) },
  };
}

/** `reparto` con sus intervalos del 95 %, remuestreando simulaciones enteras en cada serie. */
export function repartoConIntervalo(largos, cortos, veces = 4000, semilla = 1) {
  const est = crearAzar(semilla);
  const sacar = (v) => v.map(() => v[Math.floor(uniforme(est) * v.length)]);
  const claves = ['veces', 'sitio', 'foto', 'ritmo'];
  const muestras = Object.fromEntries(claves.map((c) => [c, []]));
  for (let k = 0; k < veces; k++) {
    const r = reparto(sacar(largos), sacar(cortos));
    for (const c of claves) muestras[c].push(r[c]);
  }
  const r = reparto(largos, cortos);
  const intervalo = {};
  for (const c of claves) {
    const v = muestras[c].filter((x) => !Number.isNaN(x)).sort((x, y) => x - y);
    intervalo[c] = [v[Math.floor(0.025 * v.length)], v[Math.min(v.length - 1, Math.floor(0.975 * v.length))]];
  }
  return { ...r, intervalo };
}
