// Tamaño del cuerpo (experimento 31). Con `tamano = si`, cada organismo tiene un gen de
// tamaño s que se hereda con mutación, y de él sale lo que capta, lo que gasta, lo que
// guarda, lo que cuesta cada cría y su fuerza:
//
//   capta por ciclo       luz · s^expCaptacion             (superficie: 2)
//   gasta por ciclo       mantenimiento · s^expMantenimiento   (volumen: 3)
//   da a la cría          r · s^expCria                    (r = reservaCriaTamano)
//   le cuesta una cría    K(s) = coste fijo + (1 + coste proporcional) · r · s^expCria
//   umbral para criar     K(s)
//   capacidad             almacenTamano · K(s)
//   ataque y defensa      cifra del reparto · s^expFuerza
//
// La capacidad, el umbral y la reserva dejan de ser genes: los fija el tamaño. La cría
// nace con el tamaño de su madre, mutado, y no crece. El testigo del tamaño muta igual y
// no hace nada.
//
// Con `tamano = no` no se llama a nada de aquí, no se gasta azar y los campos valen 0.
import { entero32 } from './azar.js';

const DOS32 = 4294967296;
const DOS_PI = 6.283185307179586;

/** Si hay gen de tamaño. No actúa con la cadena trófica ni con las rutas metabólicas, que tienen su propia luz y sus gastos. */
export function conTamano(p) {
  return p.tamano === 'si' && p.cadenaTrofica !== 'si' && p.rutas !== 'si';
}

/** Lo que le cuesta una cría a un organismo de tamaño s, con la reserva que le da. */
export function costeDeCria(p, s) {
  return p.costeCriaFijo + (1 + p.costeCriaProporcional) * p.reservaCriaTamano * Math.pow(s, p.expCria);
}

/**
 * Pone en el organismo i todo lo que sale de su tamaño. Se llama con los derivados de
 * siempre ya calculados (gastoFijo y pesoFijo): solo les cambia la parte del
 * mantenimiento y la de la capacidad. Devuelve la energía que ya no le cabe.
 */
export function ponerCuerpo(mundo, i) {
  const p = mundo.p;
  const s = mundo.tamano[i];
  const cap = p.almacenTamano * costeDeCria(p, s);
  const masCapacidad = cap - mundo.cap[i];
  mundo.gastoFijo[i] += p.mantenimiento * (Math.pow(s, p.expMantenimiento) - 1) + p.costeCapacidad * masCapacidad;
  mundo.pesoFijo[i] += p.pesoCapacidad * masCapacidad;
  mundo.cap[i] = cap;
  mundo.umbral[i] = costeDeCria(p, s);
  mundo.reserva[i] = p.reservaCriaTamano * Math.pow(s, p.expCria);
  mundo.captacion[i] = Math.pow(s, p.expCaptacion);
  mundo.fuerzaCuerpo[i] = Math.pow(s, p.expFuerza);
  const sobra = mundo.energia[i] - cap;
  if (!(sobra > 0)) return 0;
  mundo.energia[i] = cap;
  return sobra;
}

/** Tamaño y testigo de la cría j del organismo i: los suyos por e elevado a una normal. Gasta dos números de `est`. */
export function nacerConTamano(mundo, i, j, est) {
  const u1 = (entero32(est) + 1) / (DOS32 + 1);
  const u2 = entero32(est) / DOS32;
  const radio = mundo.p.sigmaTamano * Math.sqrt(-2 * Math.log(u1));
  mundo.tamano[j] = mundo.tamano[i] * Math.exp(radio * Math.cos(DOS_PI * u2));
  mundo.testigoTamano[j] = mundo.testigoTamano[i] * Math.exp(radio * Math.sin(DOS_PI * u2));
}
