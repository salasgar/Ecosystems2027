// ¿Se podía cumplir el criterio de convivencia del experimento 16? Una cuenta, sin simular nada.
//
//   node herramientas/armas-talones-criterio.mjs > experimentos/16-especialistas-y-generalistas/resultados/criterio-alcanzable.txt
//
// Tres partes:
//   1. Qué parte de los repartos uniformes (sin selección) son especialistas y generalistas.
//   2. Un modelo sencillo de la selección. En cada zona del tablero las presas exponen de media el talón v, y un
//      reparto s de las armas pesa exp(fuerza · Σ sᵢ^γ · vᵢ), normalizado dentro de la zona. Una parte de las zonas
//      tiene los talones parejos; en las demás domina uno. Es un modelo, no el simulador: supone que la ventaja de
//      un arma es solo lo que caza, y que lo que se caza vale lo mismo siempre.
//   3. Cuánta ventaja real sobre el testigo haría falta para pasar en 5 de 6 semillas con el ruido que hubo en la
//      fase 1 (se lee de resultados/barrido-*.txt).
// Hecha el 29-12-2026, después de ver los datos.

import { readFileSync } from 'node:fs';
import { crearAzar, uniforme, normal } from '../js/motor/azar.js';

const RESULTADOS = new URL('../experimentos/16-especialistas-y-generalistas/resultados/', import.meta.url);
const GAMMAS = [0.5, 0.6, 0.7, 0.8, 0.9, 1, 1.5, 2, 3];
const FUERZAS = [0.5, 1, 2, 3, 5, 8, 10, 14, 20, 40, 80];
const TALONES = [0.4, 0.5, 0.6, 0.7, 0.85, 1]; // parte de la vulnerabilidad en el arma que domina
const PAREJAS = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.75, 0.9, 1]; // parte de las zonas con los talones parejos
const f1 = (x) => x.toFixed(1).replace('.', ',');
const c = (x) => String(x).replace('.', ',');
const azar = crearAzar(16);

/** `cuantos` repartos uniformes entre `n` armas, con su clase: 1, especialista; 2, generalista; 0, intermedio. */
function repartos(n, cuantos) {
  const s = new Float64Array(cuantos * n);
  const clase = new Uint8Array(cuantos);
  for (let i = 0; i < cuantos; i++) {
    let suma = 0;
    for (let a = 0; a < n; a++) suma += s[i * n + a] = -Math.log(1 - uniforme(azar));
    let mayor = 0, cuadrados = 0;
    for (let a = 0; a < n; a++) {
      const x = s[i * n + a] /= suma;
      if (x > mayor) mayor = x;
      cuadrados += x * x;
    }
    clase[i] = mayor >= 0.8 ? 1 : 1 / cuadrados >= 0.8 * n ? 2 : 0;
  }
  return { n, cuantos, s, clase };
}

/** [% de especialistas, % de generalistas] con cada reparto pesado por exp(fuerza · ganancia). */
function pesados({ cuantos, clase }, ganancia, fuerza) {
  let maxima = -Infinity;
  for (const g of ganancia) if (g > maxima) maxima = g;
  const suma = [0, 0, 0];
  for (let i = 0; i < cuantos; i++) suma[clase[i]] += Math.exp(fuerza * (ganancia[i] - maxima));
  const total = suma[0] + suma[1] + suma[2];
  return [(100 * suma[1]) / total, (100 * suma[2]) / total];
}

/** Todas las combinaciones del modelo: {g, talon, fuerza, parejas, S, G}. */
function modelo(R) {
  const { n, cuantos, s } = R;
  const lista = [];
  for (const g of GAMMAS) {
    const potencias = s.map((x) => x ** g);
    const iguales = new Float64Array(cuantos);
    for (let i = 0; i < cuantos; i++) for (let a = 0; a < n; a++) iguales[i] += potencias[i * n + a] / n;
    const parejo = FUERZAS.map((b) => pesados(R, iguales, b));
    for (const talon of TALONES) {
      const resto = (1 - talon) / (n - 1);
      const domina = new Float64Array(cuantos);
      for (let i = 0; i < cuantos; i++) for (let a = 0; a < n; a++) domina[i] += potencias[i * n + a] * (a === 0 ? talon : resto);
      FUERZAS.forEach((fuerza, k) => {
        const uno = pesados(R, domina, fuerza);
        for (const q of PAREJAS) lista.push({ g, talon, fuerza, parejas: q, S: (1 - q) * uno[0] + q * parejo[k][0], G: (1 - q) * uno[1] + q * parejo[k][1] });
      });
    }
  }
  return lista;
}

/** Fase 1: por semilla, [especialistas, su testigo, generalistas, su testigo], en %. */
function medido(n, g) {
  const texto = readFileSync(new URL(`barrido-n${n}-g${g}.txt`, RESULTADOS), 'utf8').split('## 2. ')[1].split('Histograma')[0];
  return texto.split('\n').map((l) => [...l.matchAll(/([\d.e-]+) % \(([\d.e-]+) %\)/g)]).filter((m) => m.length === 3)
    .map((m) => [+m[0][1], +m[0][2], +m[2][1], +m[2][2]]);
}
const media = (x) => x.reduce((a, b) => a + b, 0) / x.length;

console.log('# Experimento 16: ¿se podía cumplir el criterio de convivencia?');
console.log('# Cuenta posterior a los datos (29-12-2026). La parte 2 es un modelo sencillo, no una simulación.');
for (const n of [3, 5]) {
  const R = repartos(n, n === 3 ? 60000 : 200000);
  const neutro = pesados(R, new Float64Array(R.cuantos), 0);
  console.log(`\n## ${n} armas\n\n1. Sin selección: ${f1(neutro[0])} % de especialistas y ${f1(neutro[1])} % de generalistas.`);

  const lista = modelo(R);
  const piden = [Math.max(10, neutro[0]), Math.max(10, neutro[1])];
  console.log(`\n2. Modelo. Combinaciones de talón, fuerza y zonas en que los dos grupos llegan al 10 % y superan a lo que sale sin selección`);
  console.log('   (en más de 0,3 puntos, para no contar redondeos):');
  console.log('   γ      cumplen    fuerza mínima');
  for (const g of GAMMAS) {
    const suyas = lista.filter((x) => x.g === g);
    const bien = suyas.filter((x) => x.S > piden[0] + 0.3 && x.G > piden[1] + 0.3);
    console.log(`   ${c(g).padEnd(4)} ${String(bien.length).padStart(4)} de ${suyas.length}   ${bien.length ? c(Math.min(...bien.map((x) => x.fuerza))) : '—'}`);
  }

  if (n === 3) {
    const datos = new Map([0.5, 1, 1.5].map((g) => { const m = medido(3, g); return [g, [media(m.map((x) => x[0])), media(m.map((x) => x[2]))]]; }));
    const porCaso = new Map();
    for (const x of lista) {
      const k = `${x.talon}|${x.fuerza}|${x.parejas}`;
      if (!porCaso.has(k)) porCaso.set(k, new Map());
      porCaso.get(k).set(x.g, x);
    }
    const ajustes = [...porCaso.values()].map((m) => ({ m, error: [...datos].reduce((e, [g, d]) => e + (m.get(g).S - d[0]) ** 2 + (m.get(g).G - d[1]) ** 2, 0) }))
      .sort((a, b) => a.error - b.error).slice(0, 3);
    console.log('\n   Los tres casos del modelo que más se parecen a lo medido con γ = 0,5, 1 y 1,5 (especialistas / generalistas, en %):');
    console.log(`   medido: ${[...datos].map(([g, d]) => `γ ${c(g)}: ${f1(d[0])} / ${f1(d[1])}`).join('   ')}`);
    for (const { m } of ajustes) {
      const x = m.get(1);
      console.log(`   talón ${c(x.talon)}, fuerza ${c(x.fuerza)}, zonas parejas ${c(x.parejas)}: ${GAMMAS.filter((g) => g <= 1.5).map((g) => `γ ${c(g)}: ${f1(m.get(g).S)} / ${f1(m.get(g).G)}`).join('   ')}`);
    }
  }

  // 3. Ruido: covarianza, dentro de cada γ, de las diferencias con el testigo.
  let a = 0, b = 0, ab = 0, grados = 0;
  for (const g of [0.5, 1, 1.5, 2, 3]) {
    const dif = medido(n, g).map((x) => [x[0] - x[1], x[2] - x[3]]);
    const m0 = media(dif.map((x) => x[0])), m1 = media(dif.map((x) => x[1]));
    for (const [x, y] of dif) { a += (x - m0) ** 2; b += (y - m1) ** 2; ab += (x - m0) * (y - m1); }
    grados += dif.length - 1;
  }
  const s0 = Math.sqrt(a / grados), s1 = Math.sqrt(b / grados), r = ab / Math.sqrt(a * b);
  console.log(`\n3. Diferencia con el testigo entre semillas: desviación de ${f1(s0)} puntos en los especialistas y ${f1(s1)} en los generalistas (correlación ${r.toFixed(2).replace('.', ',').replace('-', '−')}).`);
  console.log('   Probabilidad de superar a los dos testigos en al menos 5 de 6 semillas, según la ventaja real (puntos, igual en los dos grupos):');
  const filas = [];
  for (const ventaja of [0, 2, 4, 6, 8, 9, 10, 12]) {
    let pasa = 0;
    for (let k = 0; k < 20000; k++) {
      let bien = 0;
      for (let j = 0; j < 6; j++) {
        const z = normal(azar), y = r * z + Math.sqrt(1 - r * r) * normal(azar);
        if (ventaja + s0 * z > 0 && ventaja + s1 * y > 0) bien++;
      }
      if (bien >= 5) pasa++;
    }
    filas.push(`${ventaja}: ${Math.round(pasa / 200)} %`);
  }
  console.log(`   ${filas.join('   ')}`);
}
