// Los ejemplos del selector de automatas.html. Lo que se dice de cada uno está medido en
// la ficha del experimento 20 (experimentos/20-automatas-presa-depredador/EXPERIMENTO.md).
export const EJEMPLOS = [
  { nombre: 'Praderas y frentes', regla: 'B3/S0123456/a3/b1/h0', semilla: 1, lado: 128, texto: 'Las presas forman praderas que crecen despacio y los depredadores avanzan por el borde.' },
  { nombre: 'Cacerías que viajan', regla: 'B2/S5/a1/b3/h1', semilla: 1, lado: 128, texto: 'Parejas de presas que huyen con los depredadores pegados detrás. El conjunto avanza sin deshacerse.' },
  { nombre: 'El Juego de la Vida, sin depredadores', regla: 'B3/S23/a0/b1/h0', semilla: 1, lado: 128, texto: 'El de Conway, para comparar.' },
];
