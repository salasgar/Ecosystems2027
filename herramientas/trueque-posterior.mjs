// Experimento 26 (trueque): lo que se ha mirado DESPUÉS de ver los datos. No decide ningún
// criterio; los veredictos son los de herramientas/trueque-analisis.mjs. No simula nada.
//
//   node herramientas/trueque-posterior.mjs CARPETA_CRUDOS [CARPETA_RESULTADOS]
//
// Escribe por la salida estándar y, si se da la segunda carpeta, posterior.txt y
// distancia-semillas.csv (cada semilla, por distancia a la frontera, años 8 a 12).

import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { cifras, numeroCsv } from './argumentos.mjs';

const T = { 6: 2.571, 12: 2.201 }; // t de Student al 95 % según las semillas de la serie
const [crudos, resultados] = process.argv.slice(2);
const S = {};
for (const f of readdirSync(crudos).filter((x) => x.endsWith('.json')).sort()) {
  const j = JSON.parse(readFileSync(join(crudos, f), 'utf8'));
  (S[j.serie] ??= []).push(j);
}
for (const js of Object.values(S)) js.sort((a, b) => a.semilla - b.semilla);
const suma = (v) => v.reduce((a, b) => a + b, 0);
const media = (v) => suma(v) / v.length;
const varianza = (v) => { const m = media(v); return suma(v.map((x) => (x - m) ** 2)) / (v.length - 1); };
const ver = (m, e) => `${cifras(m)} [${cifras(m - e)}; ${cifras(m + e)}]`;
const intervalo = (v) => ver(media(v), T[v.length] * Math.sqrt(varianza(v) / v.length));
/** Diferencia de dos series de 12 semillas (Welch, con los grados de libertad más prudentes: 11). */
const diferencia = (u, v) => ver(media(u) - media(v), T[12] * Math.sqrt(varianza(u) / u.length + varianza(v) / v.length));
const V = (j) => j.registros.filter((r) => r.anio > j.anios - 5);
/** Media de `campo` entre las distancias a..b, pesando por organismos. */
const zona = (j, campo, a, b) => {
  let s = 0; let n = 0;
  for (const r of V(j)) for (let z = a - 1; z < b; z++) if (r.n[z] > 0) { s += r[campo][z] * r.n[z]; n += r.n[z]; }
  return s / n;
};
const exceso = (j, a, b) => zona(j, 'disposicion', a, b) - zona(j, 'testigo', a, b);
const crias = (j, a, b) => suma(V(j).map((r) => suma(r.criasEn.slice(a - 1, b)))) / suma(V(j).map((r) => suma(r.n.slice(a - 1, b))));
const porSemilla = (s, f) => S[s].map((j) => f(j));
const lineas = [];
const di = (t = '') => lineas.push(t);

di('EXPERIMENTO 26 · MIRADO DESPUÉS DE VER LOS DATOS (no cambia ningún veredicto)');
di('Medias de los años 8 a 12; intervalos del 95 % entre semillas (12, o 6 en las exploratorias).');

di();
di('A. Hasta qué distancia de la frontera queda la disposición por encima de su testigo (exceso)');
for (const s of ['c0.8', 'desde1-c0.8', 'c0.9', 'huecos-quietos']) {
  di(`   ${s}: ${[1, 2, 3, 4, 5, 6, 8, 10, 12, 16].map((d) => `a ${d}, ${intervalo(porSemilla(s, (j) => exceso(j, d, d)))}`).join(' · ')}`);
}
di(`   c0.8, semilla a semilla, en F: ${porSemilla('c0.8', (j) => cifras(exceso(j, 1, 2), 2)).join(' ')}`);

di();
di('B. Crías por organismo en la columna que toca la frontera y en la siguiente, sobre las de dentro, menos 1');
for (const s of ['c0.8', 'desde1-c0.8', 'sin-efecto', 'c0.9']) {
  di(`   ${s}: a 1, ${intervalo(porSemilla(s, (j) => crias(j, 1, 1) / crias(j, 9, 16) - 1))} · a 2, ${intervalo(porSemilla(s, (j) => crias(j, 2, 2) / crias(j, 9, 16) - 1))}`);
}

di();
di('C. Dónde se hacen los tratos: parte de ellos a distancia 1, a 2 y a 3 o más');
for (const s of ['c0.4', 'c0.6', 'c0.7', 'c0.8', 'c0.9', 'huecos-quietos', 'huecos', 'huecos-c0.4']) {
  const parte = (j, a, b) => suma(V(j).map((r) => suma(r.tratosEn.slice(a - 1, b)))) / suma(V(j).map((r) => suma(r.tratosEn)));
  di(`   ${s}: ${intervalo(porSemilla(s, (j) => parte(j, 1, 1)))} · ${intervalo(porSemilla(s, (j) => parte(j, 2, 2)))} · ${intervalo(porSemilla(s, (j) => parte(j, 3, 16)))}`);
}

di();
di('D. Listos para criar (tienen los dos minerales) dentro, según el contraste; y la cuenta: ciclos que tarda en juntarse el mineral escaso de una cría, 10 / (0,1 · (1 − c)),');
di('   frente a los que pasan entre cría y cría cuando el tablero está lleno (35 600 ciclos al año entre las crías por organismo)');
for (const [s, c] of [['c0', 0], ['c0.4', 0.4], ['c0.6', 0.6], ['c0.7', 0.7], ['c0.8', 0.8], ['c0.9', 0.9]]) {
  di(`   ${s}: listos ${intervalo(porSemilla(s, (j) => zona(j, 'listos', 9, 16)))} · cuenta ${cifras(100 / (1 - c))} ciclos · entre cría y cría ${intervalo(porSemilla(s, (j) => 35600 / crias(j, 9, 16)))}`);
}

di();
di('E. Con contraste 0,9, dentro no hay tratos y aun así la disposición es alta');
di(`   exceso dentro ${intervalo(porSemilla('c0.9', (j) => exceso(j, 9, 16)))} · tratos por organismo y año dentro ${intervalo(porSemilla('c0.9', (j) => suma(V(j).map((r) => suma(r.tratosEn.slice(8)))) / suma(V(j).map((r) => suma(r.n.slice(8))))))}`);

di();
di('F. ¿Gana el conjunto? Nacimientos al año en todo el tablero');
for (const [a, b] of [['c0.8', 'sin-efecto'], ['huecos', 'huecos-nada']]) {
  const n = (s) => porSemilla(s, (j) => media(V(j).map((r) => r.nacimientos)));
  const base = media(n(b));
  di(`   ${a} ${intervalo(n(a))} · ${b} ${intervalo(n(b))} · diferencia, en tanto por uno ${diferencia(n(a).map((x) => x / base), n(b).map((x) => x / base))}`);
}

di();
di('G. El testigo de la velocidad no sirve de vara en los mundos con huecos: por semilla, velocidad y testigo');
for (const s of ['huecos', 'huecos-nada', 'huecos-ralo']) {
  di(`   ${s}: ${S[s].map((j) => `${cifras(zona(j, 'vel', 1, 16), 2)} (${cifras(zona(j, 'testigoVel', 1, 16), 2)})`).join(' · ')}`);
}

di();
di('H. ¿Había acabado el cambio? Disposición en F, media de las semillas, años 6, 8, 10 y 12');
for (const s of ['c0', 'c0.4', 'c0.6', 'c0.7', 'c0.8', 'c0.9', 'desde1-c0.8', 'desde1-c0.6', 'sin-efecto', 'neutro']) {
  const en = (j, y) => { const r = j.registros[y - 1]; return (r.disposicion[0] * r.n[0] + r.disposicion[1] * r.n[1]) / (r.n[0] + r.n[1]); };
  di(`   ${s}: ${[6, 8, 10, 12].map((y) => cifras(media(porSemilla(s, (j) => en(j, y))))).join(' · ')}`);
}

di();
di('I. Precio que piden, por semilla (y su testigo)');
di(`   ${S.precio.map((j) => `${cifras(Math.exp(zona(j, 'precio', 1, 2)), 2)} (${cifras(Math.exp(zona(j, 'testigoPrecio', 1, 2)), 2)})`).join(' · ')} · en F`);
// De aquí en adelante, añadido tras la revisión independiente de las conclusiones (28-12-2026).
di();
di('J. Con huecos, dónde y para qué se cambia: parte de los tratos dentro de una misma zona (uno da el mineral que allí escasea);');
di('   parte del mineral escaso de las crías que puede venir del trueque, como mucho; y cuántas veces más mineral cruza a pie que en un trato entre zonas');
for (const s of ['huecos', 'huecos-c0.4', 'c0.8']) {
  const total = (j, c) => suma(V(j).map((r) => r[c]));
  const P = (j) => j.parametros;
  // La misma cota que en trueque-analisis.mjs: cada trato da a cada uno un lote de lo que menos tiene, y una cría pide mineralPorCria de eso.
  di(`   ${s}: ${intervalo(porSemilla(s, (j) => total(j, 'tratosReventa') / total(j, 'tratos')))} · ${intervalo(porSemilla(s, (j) => (2 * P(j).loteTrueque * total(j, 'tratos')) / (P(j).mineralPorCria * total(j, 'nacimientos'))))} · ${intervalo(porSemilla(s, (j) => (total(j, 'acarreoAhaciaB') + total(j, 'acarreoBhaciaA')) / (total(j, 'truequeAhaciaB') + total(j, 'truequeBhaciaA'))))} veces`);
}

di();
di('K. Lo que añade el trueque a las crías de la frontera: lo de B, menos lo mismo en sin-efecto (c0.8, en puntos por uno)');
for (const [n, a, b] of [['a 1', 1, 1], ['a 2', 2, 2], ['F (1 y 2)', 1, 2]]) {
  const f = (j) => crias(j, a, b) / crias(j, 9, 16) - 1;
  di(`   ${n}: c0.8 ${intervalo(porSemilla('c0.8', f))} · sin-efecto ${intervalo(porSemilla('sin-efecto', f))} · diferencia ${diferencia(porSemilla('c0.8', f), porSemilla('sin-efecto', f))}`);
}

di();
di('L. Aparecer y mantenerse, con contraste 0,8 (F): empezando en 1 menos empezando en 0');
for (const [n, f] of [['exceso', (j) => exceso(j, 1, 2)], ['testigo', (j) => zona(j, 'testigo', 1, 2)], ['disposición', (j) => zona(j, 'disposicion', 1, 2)]]) {
  di(`   ${n}: desde 1 ${intervalo(porSemilla('desde1-c0.8', f))} · desde 0 ${intervalo(porSemilla('c0.8', f))} · diferencia ${diferencia(porSemilla('desde1-c0.8', f), porSemilla('c0.8', f))}`);
}

di();
di('M. El precio en F, media de las semillas (media geométrica dentro de cada mundo), y su testigo; y huecos-c0, la exploratoria que faltaba por contar (todo el tablero)');
di(`   precio ${intervalo(porSemilla('precio', (j) => Math.exp(zona(j, 'precio', 1, 2))))} · testigo ${intervalo(porSemilla('precio', (j) => Math.exp(zona(j, 'testigoPrecio', 1, 2))))}`);
di(`   huecos-c0: disposición ${intervalo(porSemilla('huecos-c0', (j) => zona(j, 'disposicion', 1, 16)))} · testigo ${intervalo(porSemilla('huecos-c0', (j) => zona(j, 'testigo', 1, 16)))}`);

di();
di('N. Con el tablero lleno casi nadie se mueve: saltos a otra casilla por organismo y año');
di(`   c0.8: ${intervalo(porSemilla('c0.8', (j) => suma(V(j).map((r) => r.cambiosLogrados)) / suma(V(j).map((r) => suma(r.n)))))} · nacimientos por organismo y año ${intervalo(porSemilla('c0.8', (j) => crias(j, 1, 16)))}`);
console.log(lineas.join('\n'));

if (resultados) {
  writeFileSync(join(resultados, 'posterior.txt'), `${lineas.join('\n')}\n`);
  const campos = ['disposicion', 'testigo', 'vel', 'testigoVel', 'listos'];
  const filas = [['serie', 'semilla', 'distancia', ...campos, 'organismosPorCasilla', 'crias', 'tratos'].join(';')];
  for (const js of Object.values(S)) for (const j of js) j.columnasEn.forEach((col, z) => {
    const n = suma(V(j).map((r) => r.n[z]));
    filas.push([j.serie, j.semilla, z + 1, ...campos.map((c) => numeroCsv(zona(j, c, z + 1, z + 1))), numeroCsv(n / V(j).length / col / j.parametros.filas),
      numeroCsv(suma(V(j).map((r) => r.criasEn[z])) / n), numeroCsv(suma(V(j).map((r) => r.tratosEn[z])) / n)].join(';'));
  });
  writeFileSync(join(resultados, 'distancia-semillas.csv'), `${filas.join('\n')}\n`);
}
