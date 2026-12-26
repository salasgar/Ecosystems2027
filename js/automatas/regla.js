// «Vida con depredadores»: autómata determinista de presa y depredador (experimento 20).
//
// Cada casilla está vacía, tiene una presa o tiene un depredador. En cada paso todas
// cambian a la vez, mirando solo cuántas de sus 8 vecinas son presas y cuántas son
// depredadores:
//
//   1. En una casilla vacía nace una presa si el número de presas vecinas está en B.
//   2. Una presa con al menos `a` depredadores vecinos es comida: su casilla pasa a ser
//      un depredador. Si no la comen, sigue viva si sus presas vecinas están en S; si no, muere.
//   3. Un depredador con al menos `b` presas vecinas come y sigue vivo.
//   4. Si no come, aguanta `h` pasos seguidos sin comer; al siguiente, muere.
//
// Se escribe B3/S23/a1/b1/h0. Las letras B y S son las del Juego de la Vida: sin
// depredadores, B3/S23 es exactamente el Juego de la Vida de Conway.
//
// Una casilla es un byte: 0 vacía, 1 presa, 16 depredador recién comido, 16 + 32·k
// depredador que lleva k pasos sin comer. Así «byte & 0x11» es lo que la casilla aporta
// a la cuenta de sus vecinas (presas en los 4 bits bajos, depredadores en los altos) y
// las cuentas se suman de cuatro en cuatro casillas, con enteros de 32 bits.

export const VACIA = 0;
export const PRESA = 1;
export const DEPREDADOR = 16;
export const HAMBRE_MAXIMA = 6;

/** Código de un depredador que lleva `k` pasos sin comer. */
export const hambriento = (k) => DEPREDADOR + 32 * k;

/** Lee «B3/S23/a1/b1/h0» (las barras y las mayúsculas dan igual; a0 = nadie es comido). */
export function leerRegla(texto) {
  const m = /^B([0-8]*)\/?S([0-8]*)(?:\/?a([0-9])\/?b([0-9])(?:\/?h([0-9]))?)?$/i.exec(String(texto).replace(/\s+/g, ''));
  if (!m) throw new Error(`Regla no válida: ${texto}`);
  const cifras = (s) => [...new Set([...s].map(Number))].sort((x, y) => x - y);
  const regla = {
    nace: cifras(m[1]),
    vive: cifras(m[2]),
    a: m[3] === undefined ? 0 : Number(m[3]),
    b: m[4] === undefined ? 1 : Number(m[4]),
    h: m[5] === undefined ? 0 : Number(m[5]),
  };
  if (regla.nace.includes(0)) throw new Error('No puede nacer una presa sin presas vecinas (B0).');
  if (regla.b < 1) throw new Error('b tiene que ser 1 o más: un depredador no vive sin comer.');
  if (regla.h > HAMBRE_MAXIMA) throw new Error(`h no puede pasar de ${HAMBRE_MAXIMA}.`);
  return regla;
}

export const escribirRegla = (r) => `B${r.nace.join('')}/S${r.vive.join('')}/a${r.a}/b${r.b}/h${r.h}`;

/** Tabla de la regla: tabla[(casilla << 8) | (presas vecinas + 16 · depredadores vecinos)]. */
export function tablaDeRegla(r) {
  const tabla = new Uint8Array(256 * 256);
  for (let presas = 0; presas <= 8; presas++) {
    for (let depredadores = 0; depredadores + presas <= 8; depredadores++) {
      const suma = presas + 16 * depredadores;
      tabla[(VACIA << 8) | suma] = r.nace.includes(presas) ? PRESA : VACIA;
      const comida = r.a > 0 && depredadores >= r.a;
      tabla[(PRESA << 8) | suma] = comida ? DEPREDADOR : r.vive.includes(presas) ? PRESA : VACIA;
      for (let k = 0; k <= r.h; k++) {
        tabla[(hambriento(k) << 8) | suma] = presas >= r.b ? DEPREDADOR : k < r.h ? hambriento(k + 1) : VACIA;
      }
    }
  }
  return tabla;
}
