// Medidas del apartado «Los nutrientes» del experimento 8 (tercera parte): qué nutrientes
// aprovecha cada organismo, en qué zonas podría vivir sin cazar y si cada forma está en
// su sitio. Son funciones sin estado: las usan formas-nutrientes.mjs (que simula) y el
// analiza.mjs del experimento (que aplica los criterios), y las prueba
// tests/medidas-nutrientes.test.js. Las definiciones están en la ficha.

import { activas, balanceEn, nivelesDe, sustanciasEn, NIVEL_MAXIMO } from '../js/motor/cromosoma.js';

/**
 * Un organismo «aprovecha» un nutriente si le daría al menos esta energía por ciclo en
 * una casilla que lo tenga entero: la décima parte de lo que cuesta seguir vivo (1,01).
 * Con gananciaNutriente = 1 es un nivel de 1,4 o más: con el código suelto (nivel 1) no llega.
 */
export const APROVECHA = 0.1;

export const ZONAS = ['NO', 'NE', 'SO', 'SE'];
export const FORMAS = ['ninguno', 'solo1', 'solo2', 'ambos'];
/** Nichos que se guardan con nombre propio; el resto va a «otros». */
export const NICHOS = ['NO+NE+SO+SE', 'NO+NE+SO', 'NO+SO', 'NO+NE', 'NO', 'ninguna'];

/** Zona (0 a 3, en el orden de ZONAS) de la casilla de la fila `f` y la columna `c`. */
export const zonaDe = (f, c, n, m) => (c >= n / 2 ? 1 : 0) + (f >= m / 2 ? 2 : 0);

/** Energía por ciclo que da un nutriente entero con ese nivel de absorción. */
export const energiaDe = (p, nivel) => (p.gananciaNutriente * nivel) / NIVEL_MAXIMO;

/** Forma de un organismo según qué nutrientes aprovecha. Solo mira sus genes, no dónde está. */
export function formaDe(p, nivel1, nivel2) {
  const uno = energiaDe(p, nivel1) >= APROVECHA;
  const dos = energiaDe(p, nivel2) >= APROVECHA;
  return uno ? (dos ? 'ambos' : 'solo1') : (dos ? 'solo2' : 'ninguno');
}

/**
 * Zonas en las que el organismo ganaría energía sin cazar SI los nutrientes estuvieran
 * repartidos por zonas, estén como estén en su mundo. Así el control uniforme también
 * puede tener varios nichos: con su propio reparto, las cuatro zonas son iguales y solo
 * cabrían «todas» o «ninguna» (lo que falló en el hallazgo 8.20).
 */
export function nichoPotencial(p, niveles, capacidad, letras) {
  const porZonas = p.repartoSustancias === 'zonas' ? p : { ...p, repartoSustancias: 'zonas' };
  const v = ZONAS.filter((_, z) => balanceEn(porZonas, niveles, capacidad,
    sustanciasEn(porZonas, z >= 2 ? 1 : 0, z % 2, 2, 2), letras) > 0);
  return v.length ? v.join('+') : 'ninguna';
}

/**
 * Recuento del estado del mundo, como objeto plano (una fila del CSV). Por zona: los
 * organismos, cuántos hay de cada forma y el nivel medio de cada capacidad. En total: los
 * nichos potenciales, los que llevan cada código y los que «aprovecharían» la capacidad
 * sin efecto si alimentara como un nutriente (la vara de medir).
 */
export function medirFormas(mundo) {
  const { p, n, m, N } = mundo;
  const caps = activas(p);
  const r = { organismos: N };
  const suma = ZONAS.map(() => Object.fromEntries(caps.map((c) => [c, 0])));
  for (const z of ZONAS) { r[`n_${z}`] = 0; for (const f of FORMAS) r[`${f}_${z}`] = 0; }
  const nichos = Object.fromEntries([...NICHOS, 'otros'].map((k) => [k, 0]));
  let codigo1 = 0, codigo2 = 0, neutra = 0;
  for (let i = 0; i < N; i++) {
    const niveles = nivelesDe(mundo, i);
    const z = zonaDe(mundo.fila[i], mundo.col[i], n, m);
    const a1 = niveles.nutriente1 ?? 0;
    const a2 = niveles.nutriente2 ?? 0;
    r[`n_${ZONAS[z]}`]++;
    r[`${formaDe(p, a1, a2)}_${ZONAS[z]}`]++;
    for (const c of caps) suma[z][c] += niveles[c];
    const nicho = nichoPotencial(p, niveles, mundo.cap[i], mundo.letras[i]);
    nichos[nicho in nichos ? nicho : 'otros']++;
    if (a1 > 0) codigo1++;
    if (a2 > 0) codigo2++;
    if (energiaDe(p, niveles.neutra) >= APROVECHA) neutra++;
  }
  for (const [k, v] of Object.entries(nichos)) r[`nicho_${k}`] = v;
  Object.assign(r, { codigo1, codigo2, neutra });
  ZONAS.forEach((z, k) => { for (const c of caps) r[`nivel_${c}_${z}`] = r[`n_${z}`] > 0 ? suma[k][c] / r[`n_${z}`] : NaN; });
  return r;
}

const total = (fila, forma) => ZONAS.reduce((s, z) => s + fila[`${forma}_${z}`], 0);

/** Si en esa muestra hay a la vez al menos una parte `minimo` de especialistas de cada nutriente. */
export const convivenFormas = (fila, minimo) => fila.organismos > 0
  && total(fila, 'solo1') >= minimo * fila.organismos && total(fila, 'solo2') >= minimo * fila.organismos;

/** Lo mismo con los que solo podrían vivir donde está «su» nutriente (nichos NO+SO y NO+NE). */
export const convivenDependientes = (fila, minimo) => fila.organismos > 0
  && fila['nicho_NO+SO'] >= minimo * fila.organismos && fila['nicho_NO+NE'] >= minimo * fila.organismos;

/**
 * Separación, de −1 a 1: cuánto más frecuente es cada especialista en la zona donde solo
 * está su nutriente que en la zona donde solo está el otro. Media de dos restas: parte de
 * «solo1» en el suroeste menos en el noreste, y parte de «solo2» en el noreste menos en
 * el suroeste. Vale 0 si están repartidos sin que importe la zona y 1 si cada zona es solo de
 * los suyos. Se juntan todas las filas: pesa igual cada organismo, no cada muestra.
 */
export function separacion(filas) {
  const s = (campo) => filas.reduce((a, f) => a + f[campo], 0);
  const parte = (forma, z) => s(`${forma}_${z}`) / s(`n_${z}`);
  return (parte('solo1', 'SO') - parte('solo1', 'NE') + parte('solo2', 'NE') - parte('solo2', 'SO')) / 2;
}

/** Nivel medio de una capacidad en una zona, contando igual a cada organismo. */
export function nivelEnZona(filas, capacidad, z) {
  const v = filas.filter((f) => f[`n_${z}`] > 0);
  return v.reduce((a, f) => a + f[`n_${z}`] * f[`nivel_${capacidad}_${z}`], 0) / v.reduce((a, f) => a + f[`n_${z}`], 0);
}

/** Parte de un total acumulado entre la primera y la última fila (cociente de totales, no media de cocientes). */
export function deTotales(filas, parte, todo) {
  if (filas.length < 2) return NaN;
  const d = (c) => filas[filas.length - 1][c] - filas[0][c];
  const t = todo.reduce((a, c) => a + d(c), 0);
  return t > 0 ? d(parte) / t : NaN;
}

// --- Estadística entre simulaciones --------------------------------------------------

export const media = (v) => v.reduce((a, b) => a + b, 0) / v.length;
const varianza = (v) => { const m = media(v); return v.reduce((a, b) => a + (b - m) ** 2, 0) / (v.length - 1); };

const lnFactorial = [0];
function lnF(n) { for (let k = lnFactorial.length; k <= n; k++) lnFactorial[k] = lnFactorial[k - 1] + Math.log(k); return lnFactorial[n]; }
const lnComb = (n, k) => lnF(n) - lnF(k) - lnF(n - k);

const bisecar = (f, a, b) => { for (let k = 0; k < 200; k++) { const c = (a + b) / 2; if (f(c) > 0) b = c; else a = c; } return (a + b) / 2; };

/** P(|T| > t) de la t de Student con `g` grados de libertad, integrando la densidad (Simpson, con t = √g · tan u). */
export function colaT(t, g) {
  const desde = Math.atan(t / Math.sqrt(g));
  const h = (Math.PI / 2 - desde) / 2000;
  const f = (u) => Math.max(0, Math.cos(u)) ** (g - 1);
  const area = (a, paso) => { let s = f(a) + f(a + 2000 * paso); for (let k = 1; k < 2000; k++) s += (k % 2 ? 4 : 2) * f(a + k * paso); return (s * paso) / 3; };
  return area(desde, h) / area(0, Math.PI / 4000);
}
const t975 = (g) => bisecar((t) => 0.05 - colaT(t, g), 0, 1000);

/** Media e intervalo del 95 % entre simulaciones (t de Student): { m, a, b, n }. */
export function intervalo(v) {
  if (v.length < 2) return { m: media(v), a: NaN, b: NaN, n: v.length };
  const m = media(v);
  const e = t975(v.length - 1) * Math.sqrt(varianza(v) / v.length);
  return { m, a: m - e, b: m + e, n: v.length };
}

/** Diferencia de medias u − v e intervalo del 95 %, de Welch: muestras independientes, no parejas por semilla. */
export function diferencia(u, v) {
  const m = media(u) - media(v);
  if (u.length < 2 || v.length < 2) return { m, a: NaN, b: NaN };
  const p = varianza(u) / u.length;
  const q = varianza(v) / v.length;
  if (p + q === 0) return { m, a: m, b: m };
  const e = t975((p + q) ** 2 / ((p * p) / (u.length - 1) + (q * q) / (v.length - 1))) * Math.sqrt(p + q);
  return { m, a: m - e, b: m + e };
}

/** Intervalo del 95 % de Clopper y Pearson para k de n. */
export function clopper(k, n) {
  const hasta = (j, x) => { let s = 0; for (let i = 0; i <= j; i++) s += Math.exp(lnComb(n, i) + i * Math.log(x) + (n - i) * Math.log(1 - x)); return s; };
  return [k === 0 ? 0 : bisecar((x) => 1 - hasta(k - 1, x) - 0.025, 0, 1), k === n ? 1 : bisecar((x) => 0.025 - hasta(k, x), 0, 1)];
}

/** Prueba exacta de Fisher, de dos colas: a de n frente a b de m. */
export function fisher(a, n, b, m) {
  const k = a + b;
  const prob = (x) => Math.exp(lnComb(n, x) + lnComb(m, k - x) - lnComb(n + m, k));
  let s = 0;
  for (let x = Math.max(0, k - m); x <= Math.min(n, k); x++) if (prob(x) <= prob(a) * (1 + 1e-9)) s += prob(x);
  return Math.min(1, s);
}
