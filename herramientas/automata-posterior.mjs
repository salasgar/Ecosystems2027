// Análisis del experimento 20 hechos DESPUÉS de ver los resultados de la tanda (no estaban en la ficha
// de antes de simular). Lee los CSV, repite unas pocas sopas y escribe resultados/posterior.txt.
//
//   node herramientas/automata-posterior.mjs --carpeta experimentos/20-automatas-presa-depredador
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { DEPREDADOR, PRESA, leerRegla } from '../js/automatas/regla.js';
import { crearTablero, dar, ponerFigura, sembrarSopa } from '../js/automatas/tablero.js';
import { clasificarFigura, postura, trozos } from '../js/automatas/medidas.js';

const i0 = process.argv.indexOf('--carpeta');
const R = `${process.argv[i0 + 1]}/resultados`;
if (i0 < 0 || !existsSync(R)) { console.error('Falta --carpeta'); process.exit(1); }
function leer(nombre) {
  const ruta = `${R}/${nombre}.csv`;
  const crudo = existsSync(ruta) ? readFileSync(ruta, 'utf8') : gunzipSync(readFileSync(`${ruta}.gz`)).toString();
  const [cab, ...filas] = crudo.trim().split('\n').map((l) => l.split(';'));
  return filas.map((f) => Object.fromEntries(cab.map((c, i) => [c, f[i] ?? ''])));
}
const num = (s) => (s === '' ? NaN : s === 'siempre' ? Infinity : Number(s.replace(',', '.')));
const agrupar = (l, clave) => { const m = new Map(); for (const f of l) { const k = clave(f); if (!m.has(k)) m.set(k, []); m.get(k).push(f); } return m; };
const contar = (l, clave) => [...agrupar(l, clave)].map(([k, v]) => [k, v.length]).sort((a, b) => b[1] - a[1]);
const pc = (a, b) => `${(100 * a / b).toFixed(1).replace('.', ',')} %`;
const es = (v) => String(Number(v.toPrecision(3))).replace('.', ',');
const lineas = [];
const di = (s = '') => { lineas.push(s); console.log(s); };
di('ANÁLISIS POSTERIORES A LA TANDA (nada de esto estaba previsto en la ficha antes de simular)');

// ---- A. ¿Qué queda en B3/S23 cuando quedan depredadores?
{
  const filas = leer('conway'), con = filas.filter((f) => leerRegla(f.regla).a > 0);
  const vivos = con.filter((f) => num(f.depredadores) > 0);
  let quietos = 0, total = 0, sopasQuietas = 0;
  for (const f of vivos) {
    const t = crearTablero(leerRegla(f.regla), num(f.lado), num(f.lado));
    sembrarSopa(t, num(f.semilla), 0.3, 0.05);
    while (t.paso < num(f.desde)) dar(t);
    const donde = () => [...t.casillas.keys()].filter((i) => t.casillas[i] >= DEPREDADOR && t.casillas[i] !== PRESA);
    const d0 = donde(); dar(t); const s1 = new Set(donde());
    if (d0.length !== num(f.depredadores)) throw new Error(`No sale lo mismo que en la tanda: ${f.regla} ${f.lado} ${f.semilla}: ${d0.length} frente a ${f.depredadores}`);
    const fijos = d0.filter((i) => s1.has(i)).length;
    quietos += fijos; total += d0.length; if (fijos === d0.length && s1.size === d0.length) sopasQuietas++;
  }
  di(); di('A. B3/S23 con depredadores: en qué acaban las sopas');
  di(`Quedan depredadores en ${vivos.length} de ${con.length} sopas. Periodo del final: ${contar(vivos, (f) => f.periodo).map(([k, n]) => `${k} (${n} sopas)`).join(', ')}. Depredadores por tablero: de ${Math.min(...vivos.map((f) => num(f.depredadores)))} a ${Math.max(...vivos.map((f) => num(f.depredadores)))}.`);
  di(`Repetidas esas sopas: ${quietos} de los ${total} depredadores no se mueven de su casilla de un paso al siguiente; en ${sopasQuietas} de ${vivos.length} sopas, ninguno.`);
  di(`Sopas de las 27 variantes que no se han repetido en 10 000 pasos: ${con.filter((f) => f.periodo === '0').length}.`);
}

// ---- B. Las reglas ricas, frente a las mismas presas sin depredadores
const barrido = agrupar(leer('barrido'), (f) => f.regla);
const clase = (f) => (f.quedan === 'nadie' ? 'nadie' : f.periodo === '0' ? 'no se repite' : f.periodo === '1' ? 'quieto' : 'ciclo');
const deRegla = (fs) => { const [k, n] = contar(fs, clase)[0]; return n >= 3 ? k : 'depende de la sopa'; };
const con = [...barrido.keys()].filter((r) => leerRegla(r).a > 0);
const presas = (r) => r.split('/').slice(0, 2).join('/');
const solo = new Map([...barrido].filter(([r]) => leerRegla(r).a === 0).map(([r, fs]) => [presas(r), deRegla(fs)]));
const esRica = (r) => barrido.get(r).length === 4 && barrido.get(r).every((f) => f.quedan === 'ambos' && f.periodo === '0' && num(f.renovacion) >= 0.01);
const ricas = con.filter(esRica), rica = new Set(ricas);
di(); di('B. Qué hacen, SIN depredadores, las presas de las reglas ricas');
for (const [k, n] of contar(ricas, (r) => solo.get(presas(r)))) di(`  ${k.padEnd(20)} ${n} de ${ricas.length} (${pc(n, ricas.length)})`);
const azar = leer('seleccion').filter((f) => f.grupo === 'azar').map((f) => f.regla);
di(`  Las 12 al azar: ${contar(azar, (r) => solo.get(presas(r))).map(([k, n]) => `${k}, ${n}`).join('; ')}.`);
di(`  Las reglas en las que las presas solas no se repiten: ${con.filter((r) => solo.get(presas(r)) === 'no se repite').length}; de ellas, ricas con depredadores, ${pc(ricas.filter((r) => solo.get(presas(r)) === 'no se repite').length, con.filter((r) => solo.get(presas(r)) === 'no se repite').length)}.`);

// ---- C. Las naves mixtas y el primer número de B
const inicio = (r) => leerRegla(r).nace[0];
const figuras = [...agrupar(leer('barrido-figuras').filter((f) => f.tipo === 'mixta' && f.clase === 'nave'), (f) => `${f.regla} ${f.figura}`).values()];
const sale = figuras.filter((fs) => new Set(fs.filter((f) => num(f.veces) > 0).map((f) => f.semilla + f.densPresas)).size >= 2 && fs.reduce((s, f) => s + num(f.veces), 0) >= 3 * Math.max(1, fs.reduce((s, f) => s + num(f.barajadas), 0)));
const conSola = new Set(sale.map((fs) => fs[0].regla)), conAlguna = new Set(figuras.filter((fs) => fs.some((f) => num(f.veces) > 0)).map((fs) => fs[0].regla));
di(); di('C. Naves mixtas en el barrido (censo en 2 de las 4 sopas de cada regla)');
di(`  Ricas en las que alguna aparece sola (en las 2 sopas y el triple que barajando): ${ricas.filter((r) => conSola.has(r)).length} de ${ricas.length} (${pc(ricas.filter((r) => conSola.has(r)).length, ricas.length)}). En las que sale alguna, aunque sea una vez: ${ricas.filter((r) => conAlguna.has(r)).length} (${pc(ricas.filter((r) => conAlguna.has(r)).length, ricas.length)}).`);
for (const b of [1, 2, 3]) { const l = ricas.filter((r) => inicio(r) === b); di(`  Ricas con B desde ${b}: ${l.length}; con alguna nave mixta que aparece sola, ${l.filter((r) => conSola.has(r)).length} (${pc(l.filter((r) => conSola.has(r)).length, l.length)})`); }
di(`  Las 12 al azar: ${contar(azar, inicio).map(([k, n]) => `B desde ${k}, ${n}`).join('; ')}.`);
{
  const censado = (r) => barrido.get(r).filter((f) => f.trozosSueltos !== '');
  const nada = (l) => l.filter((r) => censado(r).every((f) => f.trozosSueltos === '0')).length;
  for (const b of [1, 2, 3]) { const l = ricas.filter((r) => inicio(r) === b); di(`  Ricas con B desde ${b} sin ningún trozo suelto que mirar: ${nada(l)} de ${l.length} (${pc(nada(l), l.length)})`); }
}

// ---- D. La nave más pequeña: dos presas en columna y los depredadores detrás
{
  // Se pone la pareja de presas con una columna de depredadores detrás; a los 8 pasos la cola ya tiene su forma.
  const casillas = new Map();
  const esNave = (r) => {
    const t = crearTablero(leerRegla(r), 32, 16);
    ponerFigura(t, 'DP/DP');
    for (let i = 0; i < 8; i++) dar(t);
    const antes = t.casillas.slice(); dar(t);
    casillas.set(r, t.presas + t.depredadores);
    return t.presas === 2 && t.depredadores > 0 && t.casillas.every((c, i) => c === antes[(i % 32 + 31) % 32 + 32 * Math.floor(i / 32)]);
  };
  const naves = new Set(con.filter(esNave));
  const formula = (r) => inicio(r) === 2 && leerRegla(r).a <= 2;
  const tres = new Set(leer('semillas').filter((f) => leerRegla(f.regla).a > 0 && num(f.navesMixtas) > 0).map((f) => f.regla));
  di(); di('D. La nave más pequeña: DP/DP con la cola que le corresponda, una casilla por paso');
  di(`  Funciona en ${naves.size} reglas. Las que cumplen «B empieza en 2 y a es 1 o 2»: ${con.filter(formula).length}; coinciden una a una: ${con.every((r) => naves.has(r) === formula(r)) ? 'sí' : 'no'}.`);
  di(`  Reglas con alguna nave mixta entre las figuras de 3 × 2: ${tres.size}; son las mismas: ${con.every((r) => tres.has(r) === naves.has(r)) ? 'sí' : 'no'}.`);
  for (const [k, l] of [...agrupar([...naves], (r) => `b${leerRegla(r).b}/h${leerRegla(r).h}`)].sort()) {
    const vidas = contar(l, (r) => clasificarFigura(leerRegla(r), 'DP/DP').vida);
    di(`    ${k}: ${contar(l, (r) => casillas.get(r)).map(([n, m]) => `${n} casillas (${m} reglas, ${l.filter((r) => esRica(r)).length} de ellas ricas)`).join('; ')}; el organismo que más dura, ${vidas.map(([v]) => v).join(' o ')} pasos`);
  }
  const menor = leer('semillas-figuras').filter((f) => f.clase === 'nave' && f.tipo === 'mixta').reduce((m, f) => Math.min(m, num(f.presas) + num(f.depredadores)), Infinity);
  di(`  Nave mixta con menos casillas (media de sus fases) de todas las que salen de las figuras de 3 × 2: ${menor}.`);
  di(`  De esas ${naves.size}, son ricas ${ricas.filter((r) => naves.has(r)).length}. Alguna nave mixta aparece sola en ${[...conSola].filter((r) => naves.has(r)).length} de ellas y en ${[...conSola].filter((r) => !naves.has(r)).length} de las otras ${con.length - naves.size} reglas.`);
}

// ---- E. Las que oscilan en el tablero de 128, en los demás
{
  const oscila = (f) => num(f.periodo) >= 6 && num(f.periodo) <= 512 && num(f.nitidez) >= 0.3 && num(f.coherencia) >= 0.5 && num(f.desfase) > 0 && num(f.desfase) < 0.5 && num(f.bandaPresas) >= 0.05;
  const reglas = leer('reglas').filter((f) => f.oscila === 'sí').map((f) => f.regla);
  const ta = agrupar(leer('tamanos'), (f) => `${f.regla}|${f.lado}`);
  di(); di('E. Las que oscilan en el tablero de 128: sopas que cumplen el criterio y amplitud media de las presas en cada tamaño');
  di(`${'regla'.padEnd(26)}${[64, 128, 256, 512].map((l) => `lado ${l}`.padEnd(20)).join('')}`);
  for (const r of reglas) di(`${r.padEnd(26)}${[64, 128, 256, 512].map((l) => { const s = ta.get(`${r}|${l}`) ?? [], v = s.filter((f) => f.conviven === '1' && f.ciclo === '0'); return `${s.filter((f) => f.conviven === '1' && f.ciclo === '0' && oscila(f)).length}/${s.length}  ${v.length ? `${es(100 * v.reduce((a, f) => a + num(f.bandaPresas), 0) / v.length)} %` : '—'}`.padEnd(20); }).join('')}`);
}

// ---- F. ¿Cuánto de esa variedad es la misma nave repetida?
{
  const solas = new Map();
  for (const [, fs] of agrupar(leer('censo').filter((f) => f.clase !== 'fija' && f.tipo === 'mixta'), (f) => `${f.regla} ${f.figura}`)) {
    const v = fs.reduce((s, f) => s + num(f.veces), 0), b = fs.reduce((s, f) => s + num(f.barajadas), 0);
    if (new Set(fs.filter((f) => num(f.veces) > 0).map((f) => f.semilla)).size >= 2 && v >= 3 * Math.max(1, b)) { if (!solas.has(fs[0].regla)) solas.set(fs[0].regla, []); solas.get(fs[0].regla).push({ ...fs[0], total: v }); }
  }
  const todas = [...solas.values()].flat().filter((f) => f.clase === 'nave');
  const lisas = todas.filter((f) => f.periodo === '1' && f.dx === '1');
  di(); di('F. Las naves mixtas del censo de las 28 reglas miradas a fondo');
  di(`  ${todas.length} naves mixtas (cada forma se cuenta una vez por regla), ${new Set(todas.map((f) => f.figura)).size} formas distintas. De periodo 1 y una casilla por paso: ${lisas.length}; de otra clase: ${todas.length - lisas.length}.`);
  const lentas = todas.filter((f) => f.dx !== f.periodo);
  di(`  A menos de una casilla por paso: ${lentas.length} (${contar(lentas, (f) => f.regla).map(([k, n]) => `${k}, ${n}`).join('; ')}).`);
  for (const f of todas.filter((g) => !lisas.includes(g)).sort((a, b) => b.total - a.total).slice(0, 12)) di(`    ${f.regla.padEnd(24)} periodo ${f.periodo}, se mueve ${f.dx},${f.dy}; ${f.total} veces  ${f.figura}`);
  const r = leer('reglas'), moviles = (x) => ['osciladoresPuras', 'osciladoresMixtas', 'navesPuras', 'navesMixtas'].reduce((s, k) => s + num(x[k]), 0);
  const conway = moviles(r.find((x) => x.regla === 'B3/S23/a0/b1/h0')), mas = r.filter((x) => x.grupo !== 'control' && moviles(x) > conway);
  di(`  Reglas miradas a fondo con más naves y osciladores distintos que el Juego de la Vida (${conway}): ${mas.length} de ${r.filter((x) => x.grupo !== 'control').length}; de las 12 al azar, ${mas.filter((x) => x.grupo === 'azar').length}.`);
}

// ---- G. ¿Se copia alguna figura mixta de las que aparecen solas? El censo de la tanda no lo guardaba.
{
  const MAXIMO = 600;
  let miradas = 0, sinMirar = 0, vacias = 0; const copias = [], clases = new Map(), borde = [];
  for (const { regla } of leer('seleccion')) {
    const r = leerRegla(regla), t = sembrarSopa(crearTablero(r, 256, 256), 1, 0.3, 0.05), veces = new Map();
    for (const fecha of [2000, 3000, 4000, 5000]) {
      while (t.paso < fecha) dar(t);
      for (const z of trozos(t)) if (z.length <= 60) { const p = postura(z); if (p.includes('P') && /[D-J]/.test(p)) veces.set(p, (veces.get(p) ?? 0) + 1); }
    }
    const orden = [...veces].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
    sinMirar += Math.max(0, orden.length - MAXIMO);
    if (!orden.length) vacias++;
    for (const [p] of orden.slice(0, MAXIMO)) {
      const f = clasificarFigura(r, p, { tope: 256, lado: 64 });
      miradas++; clases.set(f.clase, (clases.get(f.clase) ?? 0) + 1);
      if (f.clase === 'crece') borde.push(f.paso);
      if (f.copia) copias.push(`${regla} ${p} (paso ${f.copia})`);
    }
  }
  di(); di('G. ¿Se copia alguna figura mixta de las que aparecen solas? (28 reglas, 1 sopa de 256 × 256, pasos 2 000, 3 000, 4 000 y 5 000)');
  di(`  Formas mixtas distintas de cada regla puestas solas en un tablero vacío, 256 pasos como mucho: ${miradas}; sin mirar, por ser las menos frecuentes de su regla: ${sinMirar}.`);
  di(`  En algún paso solo quedan dos o más copias exactas y separadas: ${copias.length}${copias.length ? ` (${copias.slice(0, 5).join('; ')})` : ''}. Qué hacen: ${[...clases].sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k}, ${n}`).join('; ')}.`);
  borde.sort((a, b) => a - b);
  di(`  Las que crecen se dejan de seguir al llegar al borde de un tablero de 64 × 64: entre los pasos ${borde[0]} y ${borde.at(-1)}, mediana ${borde[borde.length >> 1]}. Reglas sin ninguna forma mixta suelta: ${vacias} de 28.`);
}

// ---- H. Cuánto dicen 12 reglas
{
  const comb = (n, k) => (k === 0 ? 1 : comb(n - 1, k - 1) * n / k);
  const alMenos = (k, n, p) => { let s = 0; for (let i = k; i <= n; i++) s += comb(n, i) * p ** i * (1 - p) ** (n - i); return s; };
  const biseca = (f) => { let a = 0, b = 1; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (f(m)) a = m; else b = m; } return a; };
  const bajo = biseca((p) => alMenos(11, 12, p) < 0.025), alto = biseca((p) => 1 - alMenos(12, 12, p) > 0.025);
  di(); di('H. Cuánto dicen 12 reglas elegidas al azar');
  di(`  Caos en 11 de 12: intervalo del 95 % (Clopper y Pearson), de ${pc(bajo, 1)} a ${pc(alto, 1)}.`);
  for (const [nombre, n] of [['aparecen solas', ricas.filter((r) => conSola.has(r)).length], ['salen alguna vez', ricas.filter((r) => conAlguna.has(r)).length]]) {
    const p = n / ricas.length;
    di(`  Si las naves mixtas salen en la misma parte que en el barrido (${nombre}: ${pc(n, ricas.length)}), de 12 reglas se esperan ${es(12 * p)}, y 3 o más tienen una probabilidad de ${es(alMenos(3, 12, p))}.`);
  }
}
writeFileSync(`${R}/posterior.txt`, `${lineas.join('\n')}\n`);
