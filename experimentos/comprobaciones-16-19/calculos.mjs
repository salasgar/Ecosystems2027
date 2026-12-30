// Cuentas de las comprobaciones de los experimentos 16 y 19 y del artículo «Callejones con puerta
// trasera». Solo funciones: no leen ni simulan nada. Las usa analisis.mjs; se prueban en
// tests/comprobaciones-16-19.test.js. Los criterios que aplican están en PLAN.md.

import { luzDelDia } from '../../js/motor/astronomia.js';

export const media = (v) => (v.length ? v.reduce((a, b) => a + b, 0) / v.length : NaN);
export const varianza = (v) => { const m = media(v); return v.length > 1 ? v.reduce((a, b) => a + (b - m) ** 2, 0) / (v.length - 1) : NaN; };

const lnGamma = (x) => { // Lanczos
  const c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5];
  let y = x; const t = x + 5.5 - (x + 0.5) * Math.log(x + 5.5); let s = 1.000000000190015;
  for (const k of c) s += k / ++y;
  return -t + Math.log((2.5066282746310005 * s) / x);
};
/** Beta incompleta regularizada (fracción continua). */
export function beta(a, b, x) {
  if (x <= 0) return 0; if (x >= 1) return 1;
  if (x > (a + 1) / (a + b + 2)) return 1 - beta(b, a, 1 - x);
  const f = Math.exp(lnGamma(a + b) - lnGamma(a) - lnGamma(b) + a * Math.log(x) + b * Math.log(1 - x));
  let c = 1, d = 1 / (1 - ((a + b) * x) / (a + 1)), h = d;
  for (let m = 1; m < 300; m++) {
    const u = (m * (b - m) * x) / ((a + 2 * m - 1) * (a + 2 * m));
    d = 1 / (1 + u * d); c = 1 + u / c; h *= d * c;
    const w = (-(a + m) * (a + b + m) * x) / ((a + 2 * m) * (a + 2 * m + 1));
    d = 1 / (1 + w * d); c = 1 + w / c; const e = d * c; h *= e;
    if (Math.abs(e - 1) < 1e-13) break;
  }
  return (f * h) / a;
}
const biseccion = (f, a, b) => { for (let k = 0; k < 200; k++) { const m = (a + b) / 2; if (f(m) > 0) b = m; else a = m; } return (a + b) / 2; };
/** t de Student con `gl` grados de libertad que deja `confianza` en el centro. */
export const tDe = (gl, confianza = 0.95) => biseccion((t) => 1 - beta(gl / 2, 0.5, gl / (gl + t * t)) - confianza, 0, 1000);

/** Media de una lista con su intervalo. */
export function intervalo(v, confianza = 0.95) {
  const m = media(v), e = Math.sqrt(varianza(v) / v.length), t = v.length > 1 ? tDe(v.length - 1, confianza) : NaN;
  return { m, min: m - t * e, max: m + t * e, n: v.length };
}
/** Media de x menos media de y, con el intervalo de Welch. */
export function diferencia(x, y, confianza = 0.95) {
  const a = varianza(x) / x.length, b = varianza(y) / y.length;
  const gl = (a + b) ** 2 / (a ** 2 / (x.length - 1) + b ** 2 / (y.length - 1));
  const m = media(x) - media(y), t = tDe(gl, confianza) * Math.sqrt(a + b);
  return { m, min: m - t, max: m + t };
}
/** Intervalo exacto (Clopper y Pearson) de una proporción de k entre n. */
export const proporcion = (k, n, confianza = 0.95) => {
  const c = (1 - confianza) / 2;
  return {
    min: k === 0 ? 0 : biseccion((p) => beta(k, n - k + 1, p) - c, 0, 1),
    max: k === n ? 1 : biseccion((p) => beta(k + 1, n - k, p) - (1 - c), 0, 1),
  };
};
/** Convivencia de las tres formas en un mundo. `serie`: [{a: año, N, c: [cazadores, expuestas, protegidas, …]}]. */
export function convivencia(serie, corte, desde = 10, muestras = 114) {
  const vale = (x) => x.N > 0 && Math.min(x.c[0], x.c[1], x.c[2]) / x.N >= corte;
  const dentro = serie.filter((x) => x.a > desde);
  // Racha más larga en los 20 años, sea cuando sea.
  let racha = 0, inicio = null;
  for (const x of serie) {
    if (!vale(x)) { inicio = null; continue; }
    if (inicio === null) inicio = x.a;
    racha = Math.max(racha, x.a - inicio);
  }
  // Si el mundo se extingue faltan muestras (de 114 en los años 10 a 20): cuentan como «no conviven».
  const parte = dentro.filter(vale).length / Math.max(muestras, dentro.length);
  return { parte, racha };
}

/**
 * Prueba exacta de que la proporción es la misma en varios grupos (Fisher para una tabla de 2 columnas).
 * `k` y `n`: aciertos y tamaño de cada grupo. Suma los repartos de los mismos aciertos no más probables que el visto.
 */
export function exacta(k, n) {
  const lnC = (x, y) => lnGamma(x + 1) - lnGamma(y + 1) - lnGamma(x - y + 1);
  const K = k.reduce((a, b) => a + b, 0), N = n.reduce((a, b) => a + b, 0), todos = lnC(N, K);
  const visto = k.reduce((a, x, g) => a + lnC(n[g], x), 0) - todos;
  let s = 0;
  const seguir = (g, quedan, ln) => {
    if (g === n.length) { if (quedan === 0 && ln - todos <= visto + 1e-7) s += Math.exp(ln - todos); return; }
    for (let x = 0; x <= Math.min(n[g], quedan); x++) seguir(g + 1, quedan - x, ln + lnC(n[g], x));
  };
  seguir(0, K, 0);
  return Math.min(1, s);
}

/** ¿Tiene un histograma (tramos de un nivel) dos montones separados por un valle? Con `corte`, el valle tiene que caer a un nivel de él o menos. */
export function dosMontones(h, corte = null, minimo = 0.05) {
  const total = h.reduce((a, b) => a + b, 0);
  if (!(total > 0)) return false;
  for (let v = 1; v < h.length - 1; v++) {
    if (corte !== null && Math.abs(v + 0.5 - corte) > 1) continue;
    const izq = h.slice(0, v), der = h.slice(v + 1);
    const bajo = Math.min(Math.max(...izq), Math.max(...der));
    const parte = Math.min(izq.reduce((a, b) => a + b, 0), der.reduce((a, b) => a + b, 0)) / total;
    if (parte >= minimo && h[v] <= bajo / 2) return true;
  }
  return false;
}

/**
 * Giro entre armas y talones: media, para retrasos de 1 a `retrasos` muestras, de
 * corr(talón ahora, arma después) − corr(arma ahora, talón después). Positivo si las armas van
 * detrás de los talones y los talones huyen de las armas; 0 si las dos series fluctúan sin
 * orden en el tiempo, aunque estén relacionadas. Cada serie: lista de muestras con un valor por arma.
 */
export function giro(armas, talones, retrasos) {
  const partes = (s) => s.map((x) => { const t = x.reduce((a, b) => a + b, 0); return x.map((y) => (t > 0 ? y / t : 0)); });
  const E = partes(armas), V = partes(talones), n = E[0].length;
  const corr = (x, y) => {
    const a = media(x), b = media(y); let xy = 0, xx = 0, yy = 0;
    for (let i = 0; i < x.length; i++) { xy += (x[i] - a) * (y[i] - b); xx += (x[i] - a) ** 2; yy += (y[i] - b) ** 2; }
    return xx > 0 && yy > 0 ? xy / Math.sqrt(xx * yy) : 0;
  };
  const g = [];
  for (let a = 0; a < n; a++) {
    const e = E.map((x) => x[a]), v = V.map((x) => x[a]);
    for (let r = 1; r <= retrasos; r++) g.push(corr(v.slice(0, -r), e.slice(r)) - corr(e.slice(0, -r), v.slice(r)));
  }
  return media(g);
}

/** Nivel de fotosíntesis que cubre el gasto de seguir vivo en cada fila, con la luz media de un año. */
export function nivelViablePorFila(p) {
  const m = p.filas, semiancho = new Float64Array(m), sen = new Float64Array(m), cos = new Float64Array(m), luz = new Float64Array(m);
  const gasto = p.mantenimiento + p.costeCapacidad * p.capacidadInicialMax;
  if (p.modoLuz === 'uniforme') return luz.fill((gasto * 14) / (p.ganancia / 2));
  for (let dia = 0; dia < p.diasPorAnio; dia++) {
    luzDelDia(dia, p, semiancho, sen, cos);
    for (let r = 0; r < m; r++) for (let h = 0; h < 96; h++) luz[r] += Math.max(0, sen[r] + cos[r] * Math.cos((2 * Math.PI * h) / 96));
  }
  return luz.map((s) => (gasto * 14) / (((p.ganancia * Math.PI) / 2) * (s / 96 / p.diasPorAnio)));
}

/**
 * Formas de vida de una muestra, con las definiciones del artículo. `t`: 7 bloques de N octetos (fila y niveles × 10 de
 * fotosíntesis, ataque, defensa, movilidad, reproducción y sin efecto). `viable`: nivel que cubre gastos en cada fila.
 * Devuelve c = [cazadores, plantas expuestas, protegidas, ni luz ni ataque, plantas sin decidir]; u, el ataque mediano de los
 * cazadores (con menos de 50, null); lat, la latitud media de cada clase sin signo; polo, cuántos hay en las dos filas extremas;
 * y los repartos en tramos de medio nivel de la defensa y la capacidad sin efecto de las plantas y del ataque de los cazadores.
 */
export function clasificar(t, N, viable, latitudes) {
  const F = (i) => t[N + i] / 10, A = (i) => t[2 * N + i] / 10, D = (i) => t[3 * N + i] / 10;
  const ataques = [];
  for (let i = 0; i < N; i++) if (F(i) <= viable[t[i]] && A(i) > 0) ataques.push(A(i));
  ataques.sort((a, b) => a - b);
  const u = ataques.length >= 50 ? ataques[Math.ceil(ataques.length / 2) - 1] : null;
  const c = [0, 0, 0, 0, 0], lat = [0, 0, 0, 0, 0], polo = [0, 0, 0, 0, 0];
  const defensa = Array(29).fill(0), neutra = Array(29).fill(0), ataque = Array(29).fill(0);
  for (let i = 0; i < N; i++) {
    const planta = F(i) > viable[t[i]];
    const k = planta ? (u === null ? 4 : D(i) >= u ? 2 : 1) : A(i) > 0 ? 0 : 3;
    c[k]++; lat[k] += latitudes[t[i]];
    if (t[i] === 0 || t[i] === viable.length - 1) polo[k]++;
    if (planta) { defensa[Math.floor(t[3 * N + i] / 5)]++; neutra[Math.floor(t[6 * N + i] / 5)]++; } else if (k === 0) ataque[Math.floor(t[2 * N + i] / 5)]++;
  }
  return { c, u, lat: lat.map((x, k) => (c[k] ? x / c[k] : null)), polo, defensa, neutra, ataque };
}
