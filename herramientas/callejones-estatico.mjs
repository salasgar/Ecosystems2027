// Qué niveles caben a la vez en dos genes pegados, sin simular nada (experimento 18).
//   node herramientas/callejones-estatico.mjs [--sorteadas 100]
// La fotosíntesis va delante y la reproducción empieza D letras después. En las letras que comparten, cada posición solo puede
// acertar para un gen (o para los dos, si piden la misma); poner una letra que no pide ninguno nunca mejora a ninguno. Así que
// basta con probar las dos opciones en cada posición en disputa. No cuenta que un gen se copie en otro sitio: eso va aparte.
import { tablaDeCodigo, copiasDe, probabilidadDelCodigo, FRECUENCIAS, LARGO_CODIGO, LARGO_NIVEL, PRIMA_MINIMA } from '../js/motor/cromosoma.js';

const LARGO = LARGO_CODIGO + LARGO_NIVEL;
const VIVIR = 7.07;   // nivel de fotosíntesis que cubre gastos con la luz 4 (lo imprime callejones.mjs)
const R_BUENA = 12;   // reproducción por encima de la cual se calculó el techo de la ficha
const MARGEN = 1e-9;
const f = (x, d = 2) => (Number.isFinite(x) ? x.toFixed(d).replace('.', ',').replace(/,?0+$/, (c) => (c.includes(',') ? '' : c)) : '—');

/** Todas las parejas de niveles [F, R] que caben con la reproducción D letras después de la fotosíntesis. */
function parejas(codigo, D) {
  const { fotosintesis: F, reproduccion: R } = tablaDeCodigo(codigo);
  const L = 4 * LARGO;
  const v = new Uint8Array(L);
  v.set(F, 0); v.set(R, D);
  const disputa = [];
  for (let k = D; k < LARGO; k++) if (F[k] !== R[k - D]) disputa.push(k);
  const nivel = (gen, pos) => copiasDe(v, 0, L, gen).find((c) => c.posicion === pos)?.nivel ?? 0;
  const lista = [];
  for (let bits = 0; bits < 2 ** disputa.length; bits++) {
    disputa.forEach((k, i) => { v[k] = (bits >> i) & 1 ? F[k] : R[k - D]; });
    lista.push([nivel(F, 0), nivel(R, D), bits]);
  }
  return lista;
}

/** Las que ninguna otra mejora en un gen sin empeorar el otro. */
function frontera(lista) {
  const mejor = [];
  for (const [F, R] of [...lista].sort((a, b) => b[1] - a[1] || b[0] - a[0])) {
    if (mejor.length === 0 || F > mejor.at(-1)[0] + MARGEN) mejor.push([F, R]);
  }
  return mejor;
}

const techo = (lista) => Math.max(...lista.filter(([, R]) => R >= R_BUENA).map(([F]) => F));

/** Probabilidad de que 17 letras cualesquiera, con las frecuencias de la mutación, tengan el código Y ADEMÁS lleguen a más nivel que `minimo`. */
function probabilidadDeSuperar(gen, minimo) {
  let total = 0;
  const seguir = (k, nivel, prima, prob) => {
    if (k === LARGO) { if (nivel > minimo + MARGEN) total += prob; return; }
    const p = FRECUENCIAS[gen[k]];
    seguir(k + 1, nivel + prima, prima, prob * p);
    if (prima / 2 < PRIMA_MINIMA) { if (nivel > minimo + MARGEN) total += prob * (1 - p); } else seguir(k + 1, nivel, prima / 2, prob * (1 - p));
  };
  seguir(LARGO_CODIGO, 1, 1, probabilidadDelCodigo(gen));
  return total;
}

const i = process.argv.indexOf('--sorteadas');
const cuantas = i > 0 ? Number(process.argv[i + 1]) : 100;
const PROPIAS = [0, 1, 2, 5];

console.log('Niveles que caben a la vez con los dos genes pegados, sin simular (fotosíntesis / reproducción, de 14 cada una)');
for (const D of [10, 12, 14]) {
  console.log(`\n== ${D} letras de la fotosíntesis a la reproducción`);
  for (const t of PROPIAS) {
    const lista = parejas(t, D);
    console.log(`  tabla ${t}: techo con la reproducción en ${R_BUENA} o más ${f(techo(lista))} · parejas que nada mejora: ${frontera(lista).filter(([, R]) => R > 0).map(([F, R]) => `${f(F)}/${f(R)}`).join('  ')}`);
  }
}

console.log('\n== A 10 letras: cambios de una sola letra compartida que suben la fotosíntesis desde la partida, y cómo queda la reproducción');
for (const t of PROPIAS) {
  const lista = parejas(t, 10);
  const F0 = lista[0][0];
  const suben = lista.filter(([F, , bits]) => bits > 0 && (bits & (bits - 1)) === 0 && F > F0 + MARGEN).sort((a, b) => b[1] - a[1]);
  console.log(`  tabla ${t}, desde ${f(F0)}/14: ${suben.map(([F, R]) => `${f(F)}/${f(R)}`).join('  ') || 'ninguno'}`);
}

console.log('\n== Una copia nueva en otro sitio, con la regla «mejor»: no estorba, pero no sirve hasta que pasa del techo');
console.log('   (probabilidad de que 17 letras cualesquiera, con las frecuencias con que muta el cromosoma, lo cumplan; por millón)');
for (const t of PROPIAS) {
  const gen = tablaDeCodigo(t).fotosintesis;
  const T = techo(parejas(t, 10));
  const [codigo, ambas] = [probabilidadDelCodigo(gen), probabilidadDeSuperar(gen, T)];
  console.log(`  tabla ${t}: tener el código ${f(1e6 * codigo, 1)} · tenerlo y además pasar del techo (${f(T)}) ${f(1e6 * ambas, 3)} · pasar del techo, si ya está el código ${f((1e6 * ambas) / codigo, 0)}`);
}

// Otras tablas: las de número 1001 en adelante, que no se han usado para nada. El motor sortea su fotosíntesis letra a letra.
const otras = Array.from({ length: cuantas }, (_, k) => {
  const lista = parejas(1001 + k, 10);
  const gen = tablaDeCodigo(1001 + k).fotosintesis;
  const T = techo(lista);
  return { partida: lista[0][0], techo: T, codigo: 1e6 * probabilidadDelCodigo(gen), pasar: 1e6 * probabilidadDeSuperar(gen, T), siYaEsta: (1e6 * probabilidadDeSuperar(gen, T)) / probabilidadDelCodigo(gen) };
});
console.log(`\n== Dónde caen las cuatro tablas entre ${cuantas} sorteadas (1001 a ${1000 + cuantas}), a 10 letras`);
const cuantil = (v, q) => { const s = [...v].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(q * s.length))]; };
for (const [clave, nombre, d] of [['techo', 'techo', 2], ['codigo', 'el código sale por azar, por millón', 1], ['pasar', 'el código sale y además se pasa del techo, por millón', 3],
  ['siYaEsta', 'se pasa del techo, si ya está el código, por millón', 0]]) {
  const v = otras.map((o) => o[clave]);
  console.log(`  ${nombre}: mínimo ${f(Math.min(...v), d)} · cuartiles ${[0.25, 0.5, 0.75].map((q) => f(cuantil(v, q), d)).join(' / ')} · máximo ${f(Math.max(...v), d)}`);
  for (const t of PROPIAS) {
    const lista = parejas(t, 10); const gen = tablaDeCodigo(t).fotosintesis; const T = techo(lista);
    const x = { techo: T, codigo: 1e6 * probabilidadDelCodigo(gen), pasar: 1e6 * probabilidadDeSuperar(gen, T), siYaEsta: (1e6 * probabilidadDeSuperar(gen, T)) / probabilidadDelCodigo(gen) }[clave];
    console.log(`    tabla ${t}: ${f(x, d)}, por encima de ${v.filter((y) => y < x - MARGEN).length} de ${cuantas}`);
  }
}
console.log(`  no dan para vivir en la partida (nivel de ${f(VIVIR)} o menos): ${otras.filter((o) => o.partida <= VIVIR).length} de ${cuantas}`);
console.log(`  techo de 11 o más (el solape casi no estorbaría a un linaje libre, que en 40 años llega a 11): ${otras.filter((o) => o.techo >= 11).length} de ${cuantas}`);
