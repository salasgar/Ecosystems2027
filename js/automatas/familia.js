// La familia de reglas que se explora en el experimento 20: B y S son tramos seguidos
// («nacen con entre 2 y 3 vecinas») y a, b y h, números pequeños.
import { escribirRegla } from './regla.js';

const tramos = (desde, hasta) => {
  const salida = [];
  for (let i = desde; i <= hasta; i++) for (let j = i; j <= hasta; j++) salida.push(Array.from({ length: j - i + 1 }, (_, k) => i + k));
  return salida;
};

/** 15 tramos de B (de 1 a 5) × 28 de S (de 0 a 6) × a, b de 1 a 3 × h de 0 a 2: 11 340 reglas. */
export function familia() {
  const reglas = [];
  for (const nace of tramos(1, 5)) for (const vive of tramos(0, 6)) {
    for (let a = 1; a <= 3; a++) for (let b = 1; b <= 3; b++) for (let h = 0; h <= 2; h++) {
      reglas.push(escribirRegla({ nace, vive, a, b, h }));
    }
  }
  return reglas;
}

/** Las mismas presas sin depredadores: 420 reglas de control. */
export function familiaSinDepredadores() {
  const reglas = [];
  for (const nace of tramos(1, 5)) for (const vive of tramos(0, 6)) reglas.push(escribirRegla({ nace, vive, a: 0, b: 1, h: 0 }));
  return reglas;
}
