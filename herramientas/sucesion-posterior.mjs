// Cuentas del experimento 30 hechas DESPUÉS de ver los datos de la tanda. No deciden ningún
// criterio de la ficha: los de antes de simular están en herramientas/sucesion-analisis.mjs.
//
//   node herramientas/sucesion-posterior.mjs CARPETA_DE_JSON CARPETA_DEL_INFORME
//
// La unidad es la semilla y los intervalos son del 95 % entre semillas.

import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { medir, media, razon, avance, primeraVez, veredictoOrden } from './sucesion-analisis.mjs';

const num = (v, d = 2) => (Number.isFinite(v) ? v.toFixed(d).replace('.', ',') : '—');
const conIC = (x, d = 2) => `${num(x.m, d)} [${num(x.lo, d)}; ${num(x.hi, d)}]`;
const promedio = (v) => v.reduce((a, b) => a + b, 0) / v.length;
const INTERIORES = [2, 3, 4, 5, 6];
const MUTAN = ['base', 'lava', 'restos-0.95', 'restos-0.8', 'restos-0.7', 'restos-0.5', 'restos-0', 'no-sirve', 'suelo-hecho'];
const VALORES = ['0.5', '0.7', '0.9', '1.1', '1.3'];

/** Cuánto cambian lo pedido (`q`) y el testigo (`w`) entre la llegada a cada franja interior y el final. */
export function cambios(d) {
  const M = d.muestras;
  const x = medir(d);
  const deFranjas = (g) => promedio(INTERIORES.map(g));
  const final = (b, c) => promedio(M.slice(-10).map((m) => m.franjas[b][c]));
  const alLlegar = (b, c) => M[x.franjas[b - 1].kO].franjas[b][c];
  return { q: deFranjas((b) => final(b, 'q') - alLlegar(b, 'q')), w: deFranjas((b) => final(b, 'w') - alLlegar(b, 'w')) };
}

/** El relevo del testigo en cada franja interior: hacia dónde va y si llega no más tarde que el de lo pedido. */
export function relevosDelTestigo(d) {
  const M = d.muestras;
  const x = medir(d);
  return INTERIORES.map((b) => {
    const { kO, kE } = x.franjas[b - 1];
    if (kO < 0) return null;
    const f = (k) => M[k].franjas[b];
    const alto = f(kO).testigo[1] >= f(kO).n / 2 ? 1 : 0;
    const kT = primeraVez(M.length, (k) => f(k).testigo[1 - alto] >= d.casillas[b] / 2, kO);
    const hay = kT >= 0 && kT - kO >= 3;
    return { hay, sube: alto === 0, aTiempo: hay && kE >= 0 && kT <= kE, retraso: hay ? (kT - kO) * d.cada : NaN };
  });
}

function informar(crudos, salida) {
  const por = new Map();
  for (const f of readdirSync(crudos).filter((x) => x.endsWith('.json'))) {
    const d = JSON.parse(readFileSync(join(crudos, f), 'utf8'));
    if (!por.has(d.serie)) por.set(d.serie, []);
    por.get(d.serie).push(d);
  }
  const de = (s) => por.get(s);
  const cuantos = (v, f) => v.filter(f).length;
  const L = ['# Experimento 30: cuentas posteriores a los datos', '', 'Hecho por herramientas/sucesion-posterior.mjs. **Nada de esto estaba previsto antes de simular ni decide ningún criterio.** Entre corchetes, el intervalo del 95 % entre semillas.'];

  L.push('', '## 1. Hacia dónde cambian lo pedido y el testigo', '', 'Cambio medio, en las cinco franjas interiores, entre la llegada y el final.', '',
    '| serie | semillas | cambio de lo pedido | sube en | cambio del testigo | sube en |', '|---|---|---|---|---|---|');
  for (const s of MUTAN) {
    const c = de(s).map(cambios);
    L.push(`| ${s} | ${c.length} | ${conIC(media(c.map((x) => x.q)))} | ${cuantos(c, (x) => x.q > 0)} | ${conIC(media(c.map((x) => x.w)))} | ${cuantos(c, (x) => x.w > 0)} |`);
  }

  L.push('', '## 2. El relevo del testigo', '', 'La misma definición que en el criterio A (en 4 de 5 franjas). «A tiempo»: el del testigo llega no más tarde que el de lo pedido en esa franja. Cuentan las franjas de todas las semillas.', '',
    '| serie | semillas con relevo del testigo | con relevo del testigo a tiempo | franjas con relevo del testigo | de ellas, hacia arriba | retraso del testigo (miles de ciclos, media por semilla) |', '|---|---|---|---|---|---|');
  for (const s of [...MUTAN, ...VALORES.flatMap((X) => [`con-${X}`, `solos-${X}`]), 'mudos-0.7', 'mudos-1.1']) {
    const r = de(s).map((d) => relevosDelTestigo(d).filter(Boolean));
    const t = r.flat();
    const ret = r.map((v) => v.map((x) => x.retraso).filter(Number.isFinite)).filter((v) => v.length).map(promedio);
    L.push(`| ${s} | ${cuantos(r, (v) => cuantos(v, (x) => x.hay) >= 4)} de ${r.length} | ${cuantos(r, (v) => cuantos(v, (x) => x.aTiempo) >= 4)} | ${cuantos(t, (x) => x.hay)} de ${t.length} | ${cuantos(t, (x) => x.hay && x.sube)} | ${conIC(media(ret.map((x) => x / 1000)), 1)} |`);
  }

  const m = (s) => de(s).map((d) => medir(d));
  L.push('', '## 3. Lo que habrían medido B1 y B2', '', '| serie | parte de casillas con los que piden mucho, al final | retraso del relevo (miles de ciclos) | retraso, de la semilla más corta a la más larga |', '|---|---|---|---|');
  for (const s of ['base', 'lava', 'restos-0', 'suelo-hecho']) {
    const r = m(s).map((x) => x.retraso / 1000);
    L.push(`| ${s} | ${conIC(media(m(s).map((x) => x.parteFinal)), 3)} | ${conIC(media(r), 1)} | ${num(Math.min(...r), 1)} a ${num(Math.max(...r), 1)} |`);
  }

  L.push('', '## 4. Cuándo llegan los que piden X a cada franja', '', 'Miles de ciclos hasta tener la mitad de la franja (media de las semillas que llegan; entre paréntesis, cuántas no llegan).', '',
    '| serie | 1 | 2 | 3 | 4 | 5 | 6 |', '|---|---|---|---|---|---|---|');
  for (const s of [...VALORES.flatMap((X) => [`con-${X}`, `solos-${X}`]), 'mudos-0.7', 'mudos-1.1']) {
    const v = m(s);
    L.push(`| ${s} | ${[0, 1, 2, 3, 4, 5].map((b) => { const t = v.map((x) => x.franjas[b].kE).filter((k) => k >= 0); return `${t.length ? num(promedio(t), 1) : '—'}${t.length < v.length ? ` (${v.length - t.length})` : ''}`; }).join(' | ')} |`);
  }

  L.push('', '## 5. `mudos` frente a `solos`', '', '| X | llegada a la franja 5 con primeros que no dejan suelo | llegada solos | razón | en `mudos`, casillas de los que piden X al final: tierra vieja | tierra nueva |', '|---|---|---|---|---|---|');
  for (const X of ['0.7', '1.1']) {
    const a = m(`mudos-${X}`).map((x) => avance(x, 5));
    const b = m(`solos-${X}`).map((x) => avance(x, 5));
    const fin = (g) => media(de(`mudos-${X}`).map((d) => g(d.muestras.at(-1).franjas)));
    L.push(`| ${X.replace('.', ',')} | ${cuantos(a, (x) => x.falta)} de ${a.length} no llegan en 90 000 ciclos | ${conIC(media(b.map((x) => x.llegada)), 1)} | más de ${num(razon(a.map((x) => x.llegada), b.map((x) => x.llegada)).lo)} | ${conIC(fin((f) => f[0].clases[2]), 0)} | ${conIC(fin((f) => f.slice(1).reduce((s, x) => s + x.clases[2], 0)), 0)} |`);
  }

  L.push('', '## 6. Lo pedido y el suelo en las franjas interiores, a lo largo del tiempo', '', '| serie | ciclo | pedido | suelo |', '|---|---|---|---|');
  for (const s of ['base', 'restos-0.95', 'suelo-hecho', 'lava']) {
    const total = de(s)[0].muestras.length - 1;
    for (const k of [5, 10, 20, 30, 40, 50, 60, 80, 100, 120, 150].filter((x) => x <= total)) {
      const pedido = de(s).map((d) => { const f = INTERIORES.map((b) => d.muestras[k].franjas[b]); const n = f.reduce((a, x) => a + x.n, 0); return n ? f.reduce((a, x) => a + (x.q ?? 0) * x.n, 0) / n : NaN; });
      L.push(`| ${s} | ${k * 1000} | ${conIC(media(pedido))} | ${conIC(media(de(s).map((d) => promedio(INTERIORES.map((b) => d.muestras[k].franjas[b].suelo)))), 0)} |`);
    }
  }

  L.push('', '## 7. Tierra vieja borrada pronto', '', `Casillas de los que piden 1,1 en la tierra nueva al final, por semilla: ${de('borrada-pronto-1.1').sort((a, b) => a.semilla - b.semilla).map((d) => d.muestras.at(-1).franjas.slice(1).reduce((a, f) => a + f.clases[2], 0)).join(', ')}.`,
    `En \`tras-5000-1.1\`, en todo el tablero: ${de('tras-5000-1.1').sort((a, b) => a.semilla - b.semilla).map((d) => d.muestras.at(-1).franjas.reduce((a, f) => a + f.clases[2], 0)).join(', ')}.`);

  // Pedidas por la revisión de las conclusiones (28-12-2026).
  L.push('', '## 8. El relevo según lo que dure la simulación', '', '`lava` y `restos-0` duran 80 000 ciclos, y `base`, 150 000. Cada serie, cortada en ese ciclo: semillas (de 12) con relevo de lo pedido y del testigo, franjas (de 60) con relevo del testigo, y lo que diría el criterio A.', '',
    '| serie | cortada en el ciclo | relevo de lo pedido | relevo del testigo | franjas con relevo del testigo | criterio A |', '|---|---|---|---|---|---|');
  for (const [s, cortes] of [['base', [60, 80, 100, 110, 130, 150]], ['lava', [60, 80]], ['restos-0', [60, 80]]]) {
    for (const c of cortes) {
      const d = de(s).map((x) => ({ ...x, muestras: x.muestras.slice(0, c + 1) }));
      const v = d.map((x) => medir(x));
      L.push(`| ${s} | ${c * 1000} | ${cuantos(v, (x) => x.relevo)} | ${cuantos(v, (x) => x.relevoTestigo)} | ${cuantos(d.flatMap(relevosDelTestigo), (x) => x?.hay)} | ${veredictoOrden(v)} |`);
    }
  }

  L.push('', '## 9. Los colonos que piden 1,1, donde los primeros llevan 5000 ciclos', '', 'Casillas de las que se miden; media de las 12 semillas.', '',
    '| ciclos desde que llegan | 12 colonos: los que piden 1,1 | 12 colonos: los primeros | 1440 colonos: los que piden 1,1 | 1440 colonos: los primeros |', '|---|---|---|---|---|');
  for (const k of [0, 1, 2, 3, 5, 10, 30]) {
    const cuenta = (s, c) => num(promedio(de(s).map((d) => d.muestras[k].franjas.reduce((a, f) => a + f.clases[c], 0))), 1);
    L.push(`| ${k * 1000} | ${cuenta('tras-5000-1.1', 2)} | ${cuenta('tras-5000-1.1', 0)} | ${cuenta('tras-5000-muchos-1.1', 2)} | ${cuenta('tras-5000-muchos-1.1', 0)} |`);
  }

  const llena = (d, k) => (100 * d.muestras[k].franjas.slice(1).reduce((a, f) => a + f.n, 0)) / d.casillas.slice(1).reduce((a, c) => a + c, 0);
  const uno = de('base').find((d) => d.semilla === 1);
  L.push('', '## 10. Cuánta roca está ocupada en `base` (%)', '', '| ciclo | semilla 1, la de la app | las 12 |', '|---|---|---|');
  for (const k of [5, 10, 14, 15, 18, 20, 25]) L.push(`| ${k * 1000} | ${num(llena(uno, k), 0)} | ${conIC(media(de('base').map((d) => llena(d, k))), 0)} |`);
  writeFileSync(join(salida, 'posterior.md'), `${L.join('\n')}\n`);
}

if (process.argv[1] && process.argv[1].endsWith('sucesion-posterior.mjs')) {
  const [crudos, salida] = process.argv.slice(2);
  if (!crudos || !salida) { console.error('uso: node herramientas/sucesion-posterior.mjs CARPETA_DE_JSON CARPETA_DEL_INFORME'); process.exit(1); }
  informar(crudos, salida);
}
