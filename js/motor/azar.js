// Azar con semilla para el motor.
//
// Generador sfc32 (Chris Doty-Humphrey): estado de 4 enteros de 32 bits, periodo
// mínimo 2^64. El estado vive en un Int32Array(4) para poder guardarlo con la
// simulación y reanudarla idéntica. El bucle caliente de ciclo.js copia el estado
// a variables locales y repite estas mismas cuentas en línea: si se cambia una,
// hay que cambiar la otra.

const DOS32 = 4294967296;

/** Crea el estado del generador a partir de una semilla entera. */
export function crearAzar(semilla) {
  // splitmix32 para repartir la semilla entre las palabras del estado.
  let z = (semilla >>> 0) || 0x9e3779b9;
  const mezcla = () => {
    z = (z + 0x9e3779b9) | 0;
    let r = z ^ (z >>> 16);
    r = Math.imul(r, 0x21f0aaad);
    r ^= r >>> 15;
    r = Math.imul(r, 0x735a2d97);
    r ^= r >>> 15;
    return r | 0;
  };
  const estado = new Int32Array(4);
  estado[0] = mezcla();
  estado[1] = mezcla();
  estado[2] = mezcla();
  estado[3] = 1;
  for (let i = 0; i < 15; i++) entero32(estado);
  return estado;
}

/** Siguiente entero sin signo de 32 bits. */
export function entero32(s) {
  const t = (((s[0] + s[1]) | 0) + s[3]) | 0;
  s[3] = (s[3] + 1) | 0;
  s[0] = s[1] ^ (s[1] >>> 9);
  s[1] = (s[2] + (s[2] << 3)) | 0;
  s[2] = (s[2] << 21) | (s[2] >>> 11);
  s[2] = (s[2] + t) | 0;
  return t >>> 0;
}

/** Uniforme en [0, 1). */
export function uniforme(s) {
  return entero32(s) / DOS32;
}

/** Entero uniforme en 0..n-1. */
export function enteroMenorQue(s, n) {
  return Math.floor((entero32(s) / DOS32) * n);
}

/** Normal N(0, 1) exacta (Box–Muller). */
export function normal(s) {
  const u1 = (entero32(s) + 1) / (DOS32 + 1);
  const u2 = entero32(s) / DOS32;
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(6.283185307179586 * u2);
}

/**
 * Geométrica: número de ensayos hasta el primer éxito (1, 2, 3…) cuando cada
 * ensayo acierta con probabilidad p. Con p <= 0 devuelve Infinity.
 */
export function geometrica(s, p) {
  if (!(p > 0)) return Infinity;
  if (p >= 1) return 1;
  const u = (entero32(s) + 1) / (DOS32 + 1);
  return 1 + Math.floor(Math.log(u) / Math.log(1 - p));
}

/** Inversa de la función de distribución normal (algoritmo de Acklam). */
export function cuantilNormal(p) {
  const a = [-3.969683028665376e1, 2.209460984245205e2, -2.759285104469687e2,
    1.38357751867269e2, -3.066479806614716e1, 2.506628277459239];
  const b = [-5.447609879822406e1, 1.615858368580409e2, -1.556989798598866e2,
    6.680131188771972e1, -1.328068155288572e1];
  const c = [-7.784894002430293e-3, -3.223964580411365e-1, -2.400758277161838,
    -2.549732539343734, 4.374664141464968, 2.938163982698783];
  const d = [7.784695709041462e-3, 3.224671290700398e-1, 2.445134137142996,
    3.754408661907416];
  const bajo = 0.02425;
  if (p < bajo) {
    const q = Math.sqrt(-2 * Math.log(p));
    return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
      ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
  }
  if (p <= 1 - bajo) {
    const q = p - 0.5;
    const r = q * q;
    return ((((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q) /
      (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
  }
  const q = Math.sqrt(-2 * Math.log(1 - p));
  return -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
    ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
}

/**
 * Tabla de 65 536 cuantiles de N(0, 1), reescalada para que su varianza sea
 * exactamente 1. Un entero de 32 bits da dos índices de 16 bits, o sea, las dos
 * normales de un salto con una sola tirada. La cola queda cortada en ±4,2σ.
 */
export const TABLA_NORMAL = (() => {
  const n = 65536;
  const tabla = new Float64Array(n);
  let suma2 = 0;
  for (let i = 0; i < n; i++) {
    tabla[i] = cuantilNormal((i + 0.5) / n);
    suma2 += tabla[i] * tabla[i];
  }
  const escala = 1 / Math.sqrt(suma2 / n);
  for (let i = 0; i < n; i++) tabla[i] *= escala;
  return tabla;
})();
