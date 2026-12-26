// Tablero toroidal del autómata de presa y depredador: sopa al azar, paso y huella.
import { crearAzar, uniforme } from '../motor/azar.js';
import { DEPREDADOR, PRESA, VACIA, hambriento, tablaDeRegla } from './regla.js';

const UNOS = 0x01010101;
const APORTE = 0x11111111;

/** El ancho tiene que ser múltiplo de 4 (las casillas se tratan de cuatro en cuatro). */
export function crearTablero(regla, ancho, alto) {
  if (ancho % 4 || ancho < 4 || alto < 3) throw new Error('El ancho tiene que ser múltiplo de 4, y el alto, 3 o más.');
  const bytes = [new Uint8Array(ancho * alto), new Uint8Array(ancho * alto)];
  return {
    regla, tabla: tablaDeRegla(regla), ancho, alto,
    casillas: bytes[0], otras: bytes[1],
    palabras: new Uint32Array(bytes[0].buffer), otrasPalabras: new Uint32Array(bytes[1].buffer),
    columnas: new Uint32Array(ancho / 4),
    paso: 0, presas: 0, depredadores: 0,
  };
}

export function contar(t) {
  let presas = 0, depredadores = 0;
  for (const c of t.casillas) { if (c === PRESA) presas++; else if (c !== VACIA) depredadores++; }
  t.presas = presas; t.depredadores = depredadores;
  return t;
}

/**
 * Sopa al azar: cada casilla es presa con probabilidad `densPresas` y depredador con
 * probabilidad `densDepredadores`. Con `lado`, solo en un cuadrado de ese lado en el centro.
 */
export function sembrarSopa(t, semilla, densPresas, densDepredadores, lado = 0) {
  const azar = crearAzar(semilla);
  t.casillas.fill(VACIA);
  const ancho = lado || t.ancho, alto = lado || t.alto;
  const x0 = (t.ancho - ancho) >> 1, y0 = (t.alto - alto) >> 1;
  for (let y = 0; y < alto; y++) {
    for (let x = 0; x < ancho; x++) {
      const u = uniforme(azar);
      t.casillas[(y0 + y) * t.ancho + x0 + x] = u < densPresas ? PRESA : u < densPresas + densDepredadores ? DEPREDADOR : VACIA;
    }
  }
  t.paso = 0;
  return contar(t);
}

/** Un paso de todo el tablero a la vez. Deja contadas las presas y los depredadores. */
export function dar(t) {
  const { alto, tabla, columnas: v, palabras: S, otrasPalabras: D } = t;
  const W = t.ancho >> 2;
  let presas = 0, depredadores = 0;
  for (let y = 0; y < alto; y++) {
    const m = y * W, u = (y === 0 ? alto - 1 : y - 1) * W, d = (y === alto - 1 ? 0 : y + 1) * W;
    for (let i = 0; i < W; i++) v[i] = (S[u + i] & APORTE) + (S[m + i] & APORTE) + (S[d + i] & APORTE);
    for (let i = 0; i < W; i++) {
      const c = v[i], izq = v[i === 0 ? W - 1 : i - 1], der = v[i === W - 1 ? 0 : i + 1], yo = S[m + i];
      const s = (((((c + ((c << 8) | (izq >>> 24))) | 0) + ((c >>> 8) | (der << 24))) | 0) - (yo & APORTE)) | 0;
      if ((s | yo) === 0) { D[m + i] = 0; continue; }
      const n = tabla[((yo & 255) << 8) | (s & 255)] |
        (tabla[(yo & 0xff00) | ((s >>> 8) & 255)] << 8) |
        (tabla[((yo >>> 8) & 0xff00) | ((s >>> 16) & 255)] << 16) |
        (tabla[((yo >>> 16) & 0xff00) | (s >>> 24)] << 24);
      D[m + i] = n;
      presas += Math.imul(n & UNOS, UNOS) >>> 24;
      depredadores += Math.imul((n >>> 4) & UNOS, UNOS) >>> 24;
    }
  }
  [t.casillas, t.otras] = [t.otras, t.casillas];
  t.palabras = D; t.otrasPalabras = S;
  t.presas = presas; t.depredadores = depredadores;
  t.paso++;
}

/** Huella de 53 bits del tablero, para detectar cuándo se repite. */
export function huella(t) {
  const S = t.palabras;
  let h1 = 0, h2 = 0;
  for (let i = 0; i < S.length; i++) {
    const n = S[i];
    if (n === 0) continue;
    let x = Math.imul(n ^ Math.imul(i + 1, 0x9e3779b1), 0x85ebca6b);
    x ^= x >>> 15;
    x = Math.imul(x, 0xc2b2ae35);
    h1 = (h1 + (x ^ (x >>> 13))) | 0;
    x = Math.imul(x ^ (x >>> 16), 0x27d4eb2f);
    h2 = (h2 + (x ^ (x >>> 14))) | 0;
  }
  return (h1 >>> 0) * 2097152 + (h2 >>> 11);
}

// ---- Figuras escritas como texto: «P.D/DP.», una letra por casilla y «/» entre filas.
// «.» vacía, P presa, D depredador recién comido, E lleva un paso sin comer, F dos, …

const LETRAS = ['D', 'E', 'F', 'G', 'H', 'I', 'J'];
export const letraDe = (c) => (c === VACIA ? '.' : c === PRESA ? 'P' : LETRAS[(c - DEPREDADOR) / 32]);
export function casillaDe(letra) {
  if (letra === '.') return VACIA;
  if (letra === 'P') return PRESA;
  const k = LETRAS.indexOf(letra);
  if (k < 0) throw new Error(`Letra desconocida en la figura: ${letra}`);
  return hambriento(k);
}

/** Pone una figura con su esquina superior izquierda en (x, y); sin (x, y), en el centro. */
export function ponerFigura(t, texto, x = null, y = null) {
  const filas = texto.split('/');
  const x0 = x ?? (t.ancho - Math.max(...filas.map((f) => f.length))) >> 1;
  const y0 = y ?? (t.alto - filas.length) >> 1;
  filas.forEach((fila, j) => [...fila].forEach((letra, i) => {
    const c = casillaDe(letra);
    if (c > hambriento(t.regla.h)) throw new Error(`«${letra}» no existe con h = ${t.regla.h}.`);
    t.casillas[((y0 + j + t.alto) % t.alto) * t.ancho + ((x0 + i + t.ancho) % t.ancho)] = c;
  }));
  return contar(t);
}
