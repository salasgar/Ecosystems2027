// Los ejemplos del selector de automatas.html. Lo que se dice de cada uno está medido en
// la ficha del experimento 20 (experimentos/20-automatas-presa-depredador/EXPERIMENTO.md).
export const EJEMPLOS = [
  { nombre: 'Praderas y frentes que las recorren', regla: 'B345/S012/a2/b1/h2', semilla: 1, lado: 128, texto: 'Las praderas crecen, un frente de depredadores las recorre y detrás queda un vacío donde vuelven a crecer. Las dos poblaciones suben y bajan con un periodo de unos 160 pasos, y los depredadores van detrás.' },
  { nombre: 'La misma idea, sin que nadie aguante el hambre', regla: 'B3/S234/a2/b1/h0', semilla: 1, lado: 128, texto: 'Una presa que nace con tres vecinas, como en el Juego de la Vida, y un depredador que muere en cuanto pasa un paso sin comer. También oscila, con un periodo de unos 110 pasos.' },
  { nombre: 'La nave más pequeña', regla: 'B2/S0123/a1/b3/h0', semilla: 1, lado: 64, figura: 'DP/DP', texto: 'Dos presas que huyen y dos depredadores pegados detrás. Avanza una casilla por paso, aunque nadie se mueve de la suya: delante nacen presas nuevas, las de antes son comidas y los depredadores mueren de hambre.' },
  { nombre: 'Un tablero lleno de naves', regla: 'B2/S0/a1/b1/h0', semilla: 1, lado: 128, texto: 'Otra regla, desde una sopa al azar. Las naves salen solas de la sopa. Aquí la más pequeña tiene seis casillas: dos presas y cuatro depredadores.' },
  { nombre: 'Naves más grandes y más lentas', regla: 'B34/S1234/a2/b1/h1', semilla: 1, lado: 128, texto: 'Aquí las presas nacen con tres o cuatro vecinas y las naves avanzan una casilla cada dos pasos.' },
  { nombre: 'Cacerías que al final se ordenan', regla: 'B2/S5/a1/b3/h1', semilla: 1, lado: 128, texto: 'Sigue agitado miles de pasos, pero en 3 de las 4 sopas de este tamaño el tablero acabó repitiéndose. En esta, desde el paso 63 511.' },
  { nombre: 'Lo más corriente: un hervor', regla: 'B1/S456/a1/b2/h2', semilla: 1, lado: 128, texto: 'Una de las doce reglas elegidas al azar. Las dos especies seguían vivas y activas a los 100 000 pasos, pero a la vista no hay ninguna estructura.' },
  { nombre: 'Laberintos que se persiguen', regla: 'B1234/S12345/a3/b1/h2', semilla: 1, lado: 128, texto: 'Otra de las elegidas al azar. Hay zonas y bandas, pero no figuras sueltas.' },
  { nombre: 'El Juego de la Vida con depredadores', regla: 'B3/S23/a1/b1/h0', semilla: 1, lado: 128, texto: 'Si basta un depredador vecino para que una presa sea comida, se comen todo lo que tocan y mueren de hambre: aquí no queda ninguno desde el paso 14.' },
  { nombre: 'El Juego de la Vida con depredadores que esperan', regla: 'B3/S23/a2/b1/h2', semilla: 1, lado: 128, texto: 'Si hacen falta dos para comerse a una presa, alguno acaba quieto junto a unas presas y allí se queda para siempre. En esta sopa quedan tres, y el tablero se repite desde el paso 827.' },
  { nombre: 'El Juego de la Vida, sin depredadores', regla: 'B3/S23/a0/b1/h0', semilla: 1, lado: 128, texto: 'El de Conway, para comparar.' },
];
