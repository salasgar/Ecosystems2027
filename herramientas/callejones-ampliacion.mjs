// Análisis de la ampliación del experimento 18 (corridas de 100 años), con los criterios escritos en el
// apartado «Ampliación» de la ficha antes de simular. Vale con la tanda a medias.
//
//   node herramientas/callejones-ampliacion.mjs [carpeta de resultados]

import { readFileSync, existsSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { cifras as f } from './argumentos.mjs';

const R = process.argv[2] ?? fileURLToPath(new URL('../experimentos/18-callejones/resultados', import.meta.url));
const ANIOS = 100;
const REPRODUCCION_MINIMA = 11.6; // la del libre (13,6 en todas las corridas de la tanda principal) menos 2
// Cuántas veces más que con la tabla de la nota se saldría con la 2, según la explicación (resultados/estatico.txt).
const EXPLICACIONES = [['manda el código', 13.5], ['manda pasar del techo', 70]];
const NOTA = { salidas: 0, anios: 1400 }; // la tabla de la nota a 10 letras: bloques d10 y largo

const num = (t) => (t === '' ? NaN : Number(t.replace(',', '.')));
const media = (v) => v.reduce((a, b) => a + b, 0) / v.length;
const error = (v) => { const m = media(v); return Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / (v.length - 1) / v.length); };
const mas = (v) => `${f(media(v), 3)} ± ${f(error(v), 2)}`;

/** Series de varios bloques juntos: Map «historia/regla/semilla» → muestras. */
function leer(...nombres) {
  const series = new Map();
  for (const n of nombres) {
    const ruta = `${R}/${n}.csv.gz`;
    if (!existsSync(ruta)) continue;
    const [cab, ...filas] = gunzipSync(readFileSync(ruta)).toString().trim().split('\n').map((l) => l.split(';'));
    for (const v of filas) {
      const m = Object.fromEntries(cab.map((c, k) => [c, k < 2 ? v[k] : num(v[k])]));
      const clave = `${m.historia}/${m.copias}/${m.semilla}`;
      if (!series.has(clave)) series.set(clave, []);
      series.get(clave).push(m);
    }
  }
  return series;
}
const semillasDe = (series, h, r) => [...series.keys()].filter((k) => k.startsWith(`${h}/${r}/`)).map((k) => Number(k.split('/')[2])).sort((a, b) => a - b);
const tramo = (serie, campo, a, b) => { const v = serie.filter((m) => m['año'] > a && m['año'] <= b + 1e-9 && m.N > 0).map((m) => m[campo]); return v.length ? media(v) : NaN; };

/** Año en que sale un linaje pegado, o null: la definición reforzada de la ficha, con la reproducción mínima fija. */
function salida(serie) {
  const fuera = (m) => m.N > 0 && m.F > serie[0].F + 1 && m.R >= REPRODUCCION_MINIMA;
  const ultima = serie.filter((m) => m['año'] > 0.75 * ANIOS);
  if (!(ultima.filter(fuera).length > ultima.length / 2)) return null;
  let k = serie.length - 1;
  while (k > 0 && fuera(serie[k - 1])) k--;
  return serie[fuera(serie.at(-1)) ? k : serie.findIndex(fuera)]['año'];
}

// Cuentas exactas.
const lnFact = (n) => { let s = 0; for (let i = 2; i <= n; i++) s += Math.log(i); return s; };
const binomial = (k, n, p) => (p <= 0 ? +(k === 0) : p >= 1 ? +(k === n) : Math.exp(lnFact(n) - lnFact(k) - lnFact(n - k) + k * Math.log(p) + (n - k) * Math.log(1 - p)));
const suma = (a, b, g) => { let s = 0; for (let i = a; i <= b; i++) s += g(i); return s; };
/** Donde `g`, que decrece, pasa de positiva a negativa entre a y b. */
const raiz = (g, a, b) => { for (let i = 0; i < 100; i++) { const m = (a + b) / 2; if (g(m) > 0) a = m; else b = m; } return a; };
/** Intervalo del 95 % de una proporción (Clopper-Pearson). */
const proporcion = (k, n) => [
  k === 0 ? 0 : raiz((p) => 0.025 - suma(k, n, (i) => binomial(i, n, p)), 0, 1),
  k === n ? 1 : raiz((p) => suma(0, k, (i) => binomial(i, n, p)) - 0.025, 0, 1),
];
/** Intervalo del 95 % (dos lados) del número esperado cuando se han visto `n` sucesos (Poisson). */
const poisson = (n) => {
  const hasta = (k, x) => suma(0, k, (i) => Math.exp(-x + i * Math.log(x) - lnFact(i)));
  return [n === 0 ? 0 : raiz((x) => 0.025 - (1 - hasta(n - 1, x)), 1e-9, 500), raiz((x) => hasta(n, x) - 0.025, 1e-9, 500)];
};
/** Prueba exacta de Fisher de un lado: probabilidad de `a` o más de `n` frente a `b` de `m` si diera igual. */
const fisher = (a, n, b, m) => {
  const c = (x, y) => lnFact(x) - lnFact(y) - lnFact(x - y);
  return suma(a, Math.min(a + b, n), (i) => (a + b - i > m ? 0 : Math.exp(c(n, i) + c(m, a + b - i) - c(n + m, a + b))));
};

const L = [];
const di = (t = '') => L.push(t);
di('Ampliación del experimento 18: 100 años. Criterios de la ficha, escritos antes de simular.');

{
  const S = leer('amp-tabla-2-a', 'amp-tabla-2-b');
  const semillas = semillasDe(S, 'pegado', 'mejor');
  di(); di(`== Tabla 2, 10 letras, regla «mejor»: ${semillas.length} linajes pegados nuevos`);
  if (semillas.length) {
    let n = 0, anios = 0, movidos = 0, caida = 0;
    for (const s of semillas) {
      const v = S.get(`pegado/mejor/${s}`); const x = salida(v); const u = v.at(-1);
      const lejos = u.separacion >= 17 && u.separacion <= 133 && u.conEsaSeparacion > 0.5;
      if (x !== null) n++;
      if (lejos) movidos++;
      if (Math.min(...v.filter((m) => m.N > 0).map((m) => m.R)) < 10) caida++;
      anios += x ?? u['año'];
      di(`  semilla ${s}: ${x === null ? 'no ha salido' : `sale el año ${f(x)}`} · al acabar, fotosíntesis ${f(u.F)}, reproducción ${f(u.R)}, ${lejos ? 'el gen está en otro sitio' : 'el gen sigue pegado o sin mayoría'}${u.N === 0 ? ' · EXTINGUIDA' : ''}`);
    }
    const [a, b] = poisson(n).map((x) => (100 * x) / anios);
    const parte = anios / (anios + NOTA.anios); // si las tasas fueran iguales, parte de las salidas que tocaría aquí
    const p = Math.min(1, 2 * suma(n, n + NOTA.salidas, (i) => binomial(i, n + NOTA.salidas, parte)));
    di(`  ${n} salidas en ${f(anios, 4)} años de linaje: ${f((100 * n) / anios)} % por año (intervalo del 95 %: ${f(a, 2)} a ${f(b, 2)} %). La nota: ${NOTA.salidas} en ${NOTA.anios}.`);
    di(`  Prueba exacta de tasas iguales, dos lados: p = ${f(p, 2)}`);
    di(`  VEREDICTO${semillas.length < 24 ? ' PROVISIONAL (faltan semillas)' : ''}: ${n > 0 && p < 0.05 ? 'la tasa es distinta (mayor)' : b < 0.5 ? 'la tasa no llega al 0.5 % por año: no hay una diferencia apreciable' : 'no concluyente'}`);
    di(`  De apoyo, solo linajes de 100 años: ${n} de ${semillas.length} frente a 0 de 10 (bloque largo), Fisher de un lado p = ${f(fisher(n, semillas.length, 0, 10), 2)}`);
    // Añadido el 27-12, antes de que corriera: ver «Qué puede decir la ampliación de por qué se sale» en la ficha.
    const q = EXPLICACIONES.map(([, r]) => ((r * anios) / (r * anios + NOTA.anios)) ** n);
    di(`  Por qué se sale: probabilidad de ver 0 en la nota ${EXPLICACIONES.map(([e, r], k) => `si ${e} (${r} veces más) ${f(q[k], 2)}`).join(' · ')}: ${q[1] < 0.05 ? 'no encaja con ninguna de las dos' : q[0] < 0.05 ? 'en contra de que mande solo el código' : 'no las distingue'}`);
    di(`  De apoyo: el gen está en otro sitio al acabar en ${movidos}; la reproducción bajó de 10 en algún momento en ${caida}.`);
  }
}

{
  const S = leer('amp-d12-a', 'amp-d12-b');
  const semillas = semillasDe(S, 'pegado', 'suma');
  const n = semillas.length;
  di(); di(`== 12 letras, tabla de la nota: ${n} semillas`);
  if (n) {
    const cuenta = {};
    for (const r of ['suma', 'mejor']) {
      const x = semillas.map((s) => salida(S.get(`pegado/${r}/${s}`)));
      cuenta[r] = x.filter((y) => y !== null).length;
      di(`  «${r}»: salen ${cuenta[r]} de ${n}`);
      semillas.forEach((s, k) => {
        const v = S.get(`pegado/${r}/${s}`);
        di(`    semilla ${s}: ${x[k] === null ? 'no ha salido' : `sale el año ${f(x[k])}`} · fotosíntesis en los años 35-40 ${f(tramo(v, 'F', 35, 40))}, 75-100 ${f(tramo(v, 'F', 75, 100))}; copias en los años 75-100 ${f(tramo(v, 'copiasF', 75, 100))}`);
      });
      const hueco = (a, b) => semillas.map((s) => tramo(S.get(`libre/${r}/${s}`), 'F', a, b) - tramo(S.get(`pegado/${r}/${s}`), 'F', a, b));
      const tercera = hueco(50, 75);
      const cambio = hueco(75, 100).map((y, k) => y - tercera[k]);
      const [m, e] = [media(cambio), error(cambio)];
      di(`    hueco por cuartas partes: ${[0, 25, 50, 75].map((a) => mas(hueco(a, a + 25))).join(' | ')}`);
      di(`    última menos tercera: ${mas(cambio)}: ${m + 2 * e < 0.3 && m - 2 * e > -0.3 ? 'está parado (menos de 0.3 niveles)' : Math.abs(m) > 2 * e ? (m > 0 ? 'sigue creciendo' : 'se está cerrando') : 'no concluyente'}`);
    }
    const [a, b] = proporcion(cuenta.suma, n);
    const p = fisher(cuenta.suma, n, cuenta.mejor, n);
    di(`  Con «suma» sale el ${f((100 * cuenta.suma) / n)} % (intervalo del 95 %: ${f(100 * a, 2)} a ${f(100 * b, 2)} %). Frente a «mejor», Fisher de un lado: p = ${f(p, 2)}`);
    di(`  VEREDICTO${n < 12 ? ' PROVISIONAL (faltan semillas)' : ''}: ${p < 0.05 ? (a > 0.5 ? 'la suma abre la salida también a 12 letras: en 100 años sale la mayoría' : 'la suma ayuda a salir, pero no se sabe si en 100 años sale la mayoría') : b < 0.5 ? 'en 100 años no sale la mayoría' : 'no concluyente'}`);
    di(`  De las cinco que subían a los 40 años (1, 3, 4, 5 y 6) han salido: ${[1, 3, 4, 5, 6].filter((s) => semillas.includes(s) && salida(S.get(`pegado/suma/${s}`)) !== null).join(', ') || 'ninguna'}`);
    let iguales = 0, total = 0;
    for (const [clave, v] of leer('d12')) {
      const w = S.get(clave);
      if (!w) continue;
      total++;
      if (v.every((m, k) => w[k].F === m.F && w[k].N === m.N)) iguales++;
    }
    di(`  Comprobación: ${iguales} de ${total} series repetidas coinciden muestra a muestra con las de 40 años.`);
  }
}
console.log(L.join('\n').replace(/(\d)\.(\d)/g, '$1,$2'));
