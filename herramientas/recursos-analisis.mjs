// Informe del experimento 29 a partir de los JSON que deja herramientas/recursos.mjs.
//
//   node herramientas/recursos-analisis.mjs CARPETA_DE_CRUDOS CARPETA_DEL_INFORME [series.json]
//
// Escribe informe.md, simulaciones.csv (una fila por simulación) y series.csv (una por serie).
// Los criterios son los de la ficha, fijados antes de la tanda. No los cambies aquí después.

import { existsSync, mkdirSync, readFileSync, readdirSync, realpathSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { seguirGrupos } from './recursos-grupos.mjs';

export const CRITERIOS = {
  corte: 0.10,       // parte mínima de la población para que un grupo cuente
  corteBajo: 0.05,   // el otro corte: se da, no decide
  muestras: 0.9,     // parte de las muestras del último tramo con dos grupos o más
  tramo: 0.5,        // último tramo: esta parte final de la simulación
  semillas: 8,       // con menos semillas acabadas no hay veredicto
  si: 7 / 8,         // presencia «sí»: esta parte de las semillas o más
  no: 1 / 8,         // presencia «no»: esta parte o menos
  extintas: 2,       // con estas semillas extinguidas o más, la serie «se extingue»
  vuelta: 0.5,       // «vuelve»: el intervalo del 95 % de la recuperación queda entero por encima
};

const T95 = [NaN, 12.706, 4.303, 3.182, 2.776, 2.571, 2.447, 2.365, 2.306, 2.262, 2.228, 2.201, 2.179, 2.160, 2.145, 2.131];
const media = (v) => (v.length ? v.reduce((a, x) => a + x, 0) / v.length : NaN);
const mediana = (v) => { if (!v.length) return NaN; const o = [...v].sort((a, b) => a - b); const h = o.length >> 1; return o.length % 2 ? o[h] : (o[h - 1] + o[h]) / 2; };

/** Media e intervalo del 95 % (t de Student) entre semillas. */
export function intervalo(valores) {
  const v = valores.filter(Number.isFinite);
  const m = media(v);
  if (v.length < 2) return { n: v.length, media: m, bajo: NaN, alto: NaN };
  const s = Math.sqrt(v.reduce((a, x) => a + (x - m) ** 2, 0) / (v.length - 1));
  const e = ((T95[v.length - 1] ?? 1.96) * s) / Math.sqrt(v.length);
  return { n: v.length, media: m, bajo: m - e, alto: m + e };
}

/** Lo que se mide en una simulación. */
export function medir(sim) {
  const { muestras: M, ramas, anuales, parametros: p } = sim;
  const fin = M.slice(Math.floor(M.length * (1 - CRITERIOS.tramo)));
  const cuantos = (g, corte) => g.filter((x) => x.parte >= corte).length;
  const con2 = (campo, corte) => media(fin.map((x) => (cuantos(x[campo], corte) >= 2 ? 1 : 0)));
  const u = M.at(-1) ?? {};
  const r = {
    serie: sim.serie, semilla: sim.semilla, anios: sim.anios, extinta: sim.extinta,
    generaciones: u.generaciones ?? NaN, N: media(fin.map((x) => x.N)), energia: media(fin.map((x) => x.energia)),
    existencias: media(fin.map((x) => media(x.existencias))),
    especializacion: media(fin.map((x) => x.especializacion)), especializacionTestigo: media(fin.map((x) => x.especializacionTestigo)),
    grupos: mediana(fin.map((x) => cuantos(x.grupos, CRITERIOS.corte))), gruposBajo: mediana(fin.map((x) => cuantos(x.grupos, CRITERIOS.corteBajo))),
    con2: con2('grupos', CRITERIOS.corte), con2Bajo: con2('grupos', CRITERIOS.corteBajo),
    con2Testigo: con2('gruposTestigo', CRITERIOS.corte), con2TestigoBajo: con2('gruposTestigo', CRITERIOS.corteBajo),
    desde: NaN, duracion: NaN, dieta: NaN, recuperacion: NaN, recuperacionMedia: NaN, ventajaRaro: NaN, vaiven: NaN, pendiente: NaN, cambian: NaN, gruposSinMutacion: NaN,
  };
  if (sim.extinta !== null && sim.extinta !== undefined) { r.con2 = r.con2Bajo = r.con2Testigo = r.con2TestigoBajo = 0; return r; }
  // Desde qué año hay siempre dos grupos o más, y cuánto llevan los grupos del final (años).
  let k = M.length;
  while (k > 0 && cuantos(M[k - 1].grupos, CRITERIOS.corte) >= 2) k--;
  if (k < M.length) r.desde = M[k].anio;
  const vidas = seguirGrupos(M.map((x) => x.grupos), CRITERIOS.corte).filter((g) => g.hasta === M.length - 1);
  if (vidas.length >= 2) r.duracion = media(vidas.map((g) => (g.hasta - g.desde) / 2));
  // Dieta: de lo que come un organismo del centro del grupo, la parte que sale de su recurso principal.
  const grandes = (u.grupos ?? []).filter((g) => g.parte >= CRITERIOS.corte);
  if (grandes.length) {
    r.dieta = media(grandes.map((g) => {
      const come = g.centro.map((a, q) => a ** p.exponenteRecursos * u.existencias[q]);
      return Math.max(...come) / come.reduce((a, x) => a + x, 0);
    }));
  }
  // Enrarecer: 1 si el grupo recupera su parte de antes, 0 si se queda donde lo dejamos.
  // Se compara la media del último año de la rama con el momento justo después de enrarecerlo.
  const raras = ramas.filter((x) => x.tipo === 'enrarecido');
  if (raras.length) {
    const gen = u.nacimientos / u.N / 2; // generaciones por cuarto de año (las muestras son de medio)
    const logit = (f) => Math.log(Math.max(f, 1e-3) / Math.max(1 - f, 1e-3));
    // Vale la del grupo que menos se recupera: si uno es mejor sin más, vuelve él y los otros no, y la media no lo notaría.
    const cada = raras.map((x) => {
      const f = x.partes.map((v) => v[x.grupo]);
      return (media(f.slice(-4)) - f[0]) / (x.original - f[0]);
    });
    r.recuperacion = Math.min(...cada);
    r.recuperacionMedia = media(cada);
    r.ventajaRaro = media(raras.map((x) => (logit(x.partes[1][x.grupo]) - logit(x.partes[0][x.grupo])) / gen));
    const intacta = ramas.find((x) => x.tipo === 'intacta');
    if (intacta) r.vaiven = media(intacta.partes[0].map((f0, q) => Math.abs(media(intacta.partes.slice(-4).map((v) => v[q])) - f0)));
  }
  // Descendencia por cabeza de cada grupo un año después, frente a su parte de la población.
  const puntos = [];
  let vienen = 0, cambian = 0;
  for (const a of anuales.slice(Math.floor(anuales.length * (1 - CRITERIOS.tramo)))) {
    if (a.antes.length < 2) continue;
    a.antes.forEach((n, q) => {
      const f = n / a.N0;
      if (f < CRITERIOS.corteBajo) return;
      const fila = a.tabla[q];
      const hijos = fila.reduce((s, x) => s + x, 0);
      puntos.push([f, (hijos / a.N) / f]);
      vienen += hijos; cambian += hijos - Math.max(...fila);
    });
  }
  if (vienen > 0) r.cambian = cambian / vienen;
  if (puntos.length >= 6) {
    const mx = media(puntos.map((q) => q[0])); const my = media(puntos.map((q) => q[1]));
    const sxx = puntos.reduce((s, q) => s + (q[0] - mx) ** 2, 0);
    if (sxx > 0) r.pendiente = puntos.reduce((s, q) => s + (q[0] - mx) * (q[1] - my), 0) / sxx;
  }
  const sin = ramas.find((x) => x.tipo === 'sinMutacion');
  if (sin && sin.grupos.length) r.gruposSinMutacion = cuantos(sin.grupos.at(-1), CRITERIOS.corte);
  return r;
}

/** Los tres veredictos de una serie, con las medidas de sus simulaciones acabadas. */
export function juzgar(sims, previstas = sims.length) {
  const C = CRITERIOS;
  const n = sims.length;
  const pasa = sims.filter((x) => x.con2 >= C.muestras).length;
  const pasaBajo = sims.filter((x) => x.con2Bajo >= C.muestras).length;
  const pasaTestigo = sims.filter((x) => x.con2Testigo >= C.muestras).length;
  const recuperacion = intervalo(sims.map((x) => x.recuperacion));
  const completa = n >= previstas && n >= C.semillas;
  let presencia = 'sin datos';
  if (completa) {
    if (pasa >= C.si * n) presencia = pasaTestigo <= C.no * n ? 'sí' : 'no concluyente';
    else presencia = pasa <= C.no * n ? 'no' : 'a veces';
  }
  // Con ramas solo en algunas semillas se estarían mirando justo las que tienen grupos: no decide.
  let vuelta = 'no se mira';
  if (completa && recuperacion.n >= C.si * n) {
    if (recuperacion.bajo > C.vuelta) vuelta = 'sí';
    else if (recuperacion.alto < C.vuelta) vuelta = 'no';
    else vuelta = 'no concluyente';
  }
  const extintas = sims.filter((x) => x.extinta).length;
  let veredicto = 'no concluyente';
  if (presencia === 'sin datos') veredicto = 'sin datos';
  else if (extintas >= C.extintas) veredicto = 'se extingue';
  else if (presencia === 'no') veredicto = 'un oficio';
  else if (presencia === 'sí' && vuelta === 'sí') veredicto = 'oficios estables';
  else if (vuelta === 'no') veredicto = 'oficios sin equilibrio'; // haya grupos siempre o solo a veces: si no vuelven, no son estables
  return { n, previstas, pasa, pasaBajo, pasaTestigo, presencia, recuperacion, vuelta, veredicto };
}

/**
 * ¿Hace falta el ingrediente que se quita en las series `sin`? Basta con que una lo conteste, si ninguna la contradice.
 * Las series cortas solo cuentan si `completoCorto`, la misma con todo puesto, da oficios estables.
 */
export function haceFalta(completo, sin, neutro, cortas = [], completoCorto = null) {
  if (completoCorto?.veredicto === 'oficios estables') sin = [...sin, ...cortas];
  const listas = sin.filter((x) => x && x.veredicto !== 'sin datos');
  if (!completo || !neutro || !listas.length || completo.veredicto === 'sin datos' || neutro.veredicto === 'sin datos') return 'sin datos';
  if (neutro.veredicto !== 'un oficio') return 'no concluyente: el control neutro no da un solo grupo';
  if (completo.veredicto !== 'oficios estables') return 'no se puede decir: con todo puesto no hay oficios estables';
  const estables = listas.filter((x) => x.veredicto === 'oficios estables');
  const caen = listas.filter((x) => x.veredicto === 'un oficio' || x.veredicto === 'oficios sin equilibrio');
  if (estables.length && caen.length) return 'no concluyente: las series sin él se contradicen';
  if (estables.length) return 'no hace falta';
  if (caen.length) return `hace falta (sin él, ${[...new Set(caen.map((x) => x.veredicto))].join(' y ')})`;
  return 'no concluyente';
}

const INGREDIENTES = [['que cada recurso se agote por su lado', ['comun'], ['comun-2']], ['escasez de comida', ['abundante'], []], ['coste de ser generalista', ['sin-coste'], []], ['comer lejos (radio 3 en vez de 1)', ['radio1'], []]];
const esc = (v, d = 2) => (Number.isFinite(v) ? v.toFixed(d).replace('.', ',') : '–');

export function informar(crudos, carpeta, rutaPlan = null) {
  const plan = rutaPlan ? JSON.parse(readFileSync(rutaPlan, 'utf8')).series : [];
  const porSerie = new Map(plan.map((s) => [s.serie, { previstas: s.semillas.length, que: s.que ?? '', sims: [] }]));
  for (const f of readdirSync(crudos).filter((x) => x.endsWith('.json')).sort()) {
    const sim = JSON.parse(readFileSync(join(crudos, f), 'utf8'));
    if (!sim.muestras) continue;
    if (!porSerie.has(sim.serie)) { if (rutaPlan) continue; porSerie.set(sim.serie, { previstas: 0, que: '', sims: [] }); }
    porSerie.get(sim.serie).sims.push(medir(sim));
  }
  const J = new Map();
  for (const [nombre, x] of porSerie) { x.sims.sort((a, b) => a.semilla - b.semilla); J.set(nombre, juzgar(x.sims, x.previstas || x.sims.length)); }

  const L = ['# Experimento 29: informe automático', '', 'Lo escribe `herramientas/recursos-analisis.mjs`. Los criterios están en [EXPERIMENTO.md](../EXPERIMENTO.md).', ''];
  const faltan = [...J].filter(([, j]) => j.n < j.previstas).map(([s, j]) => `${s} (${j.n} de ${j.previstas})`);
  L.push(faltan.length ? `**Series sin acabar:** ${faltan.join(', ')}.` : 'Todas las series están acabadas.', '');
  L.push('## ¿Qué ingredientes hacen falta, con s = 1,5?', '', '| Ingrediente | Serie sin él | Resultado |', '|---|---|---|');
  for (const [que, series, cortas] of INGREDIENTES) L.push(`| ${que} | ${[...series, ...cortas].map((s) => `\`${s}\``).join(', ')} | ${haceFalta(J.get('completo'), series.map((s) => J.get(s)), J.get('neutro'), cortas.map((s) => J.get(s)), J.get('completo-2'))} |`);
  L.push('', '## Veredicto de cada serie', '',
    'Dos grupos: semillas en las que hay dos grupos o más del 10 % en el 90 % de las muestras de la segunda mitad; entre paréntesis, con el corte del 5 %. Testigo: lo mismo con el reparto que muta igual y no hace nada. Recuperación: 1 si el grupo enrarecido recupera su parte, 0 si se queda donde se dejó; de cada mundo vale la del grupo que menos se recupera (media e intervalo del 95 % entre semillas).', '',
    '| Serie | Semillas | Dos grupos | Testigo | Recuperación | ¿Vuelve? | Veredicto |', '|---|---|---|---|---|---|---|');
  for (const [s, j] of J) {
    const q = j.recuperacion;
    L.push(`| \`${s}\` | ${j.n} de ${j.previstas} | ${j.pasa} (${j.pasaBajo}) | ${j.pasaTestigo} | ${q.n ? `${esc(q.media)} [${esc(q.bajo)}; ${esc(q.alto)}], ${q.n} semillas` : '–'} | ${j.vuelta} | ${j.veredicto} |`);
  }
  L.push('', '## Descripción de cada serie', '',
    'Medias entre semillas, casi todas de la segunda mitad. Especialización: la mayor de las tres aptitudes (0,33 en un generalista, 1 en quien solo vale para un recurso). Dieta: de lo que come cada grupo, la parte que sale de su recurso principal. Duración: años que llevan seguidos los grupos del final. Ventaja del raro: cuánto gana por generación, en el primer cuarto de año, el grupo enrarecido (cambio del logaritmo de su razón de partes). Pendiente: descendencia por cabeza frente a la parte de la población; sale negativa hasta por puro azar, así que solo vale comparada con otra serie. Cambian: descendientes que un año después están en otro grupo que la mayoría de los suyos.', '',
    '| Serie | Generaciones | Población | Energía | Existencias | Especialización | Testigo | Grupos ≥10 % (≥5 %) | Dieta | Desde el año | Duración | Ventaja del raro | Pendiente | Cambian | Grupos sin mutación |', '|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|');
  const COL = [['generaciones', 0], ['N', 0], ['energia', 0], ['existencias', 1], ['especializacion', 2], ['especializacionTestigo', 2], ['grupos', 1], ['dieta', 2], ['desde', 1], ['duracion', 1], ['ventajaRaro', 3], ['pendiente', 1], ['cambian', 3], ['gruposSinMutacion', 1]];
  for (const [s, x] of porSerie) {
    if (!x.sims.length) continue;
    const m = (c, d) => esc(media(x.sims.map((q) => q[c]).filter(Number.isFinite)), d);
    L.push(`| \`${s}\` | ${COL.map(([c, d]) => (c === 'grupos' ? `${m('grupos', d)} (${m('gruposBajo', d)})` : m(c, d))).join(' | ')} |`);
  }
  const extintas = [...porSerie].flatMap(([s, x]) => x.sims.filter((q) => q.extinta).map((q) => `${s} semilla ${q.semilla} (año ${esc(q.extinta, 1)})`));
  L.push('', extintas.length ? `**Poblaciones extinguidas:** ${extintas.join(', ')}. Cuentan como simulaciones sin dos grupos; con dos o más, la serie no sirve ni para los ingredientes ni para el umbral.` : 'No se ha extinguido ninguna población.', '');

  mkdirSync(carpeta, { recursive: true });
  writeFileSync(join(carpeta, 'informe.md'), L.join('\n'));
  const num = (v) => (typeof v === 'number' ? (Number.isFinite(v) ? String(Number(v.toPrecision(6))).replace('.', ',') : '') : v ?? '');
  const todas = [...porSerie].flatMap(([, x]) => x.sims);
  if (todas.length) {
    const campos = Object.keys(todas[0]);
    writeFileSync(join(carpeta, 'simulaciones.csv'), [campos.join(';'), ...todas.map((x) => campos.map((c) => num(x[c])).join(';'))].join('\n') + '\n');
  }
  writeFileSync(join(carpeta, 'series.csv'), ['serie;semillas;previstas;dos_grupos_10;dos_grupos_5;testigo;recuperacion;recuperacion_bajo;recuperacion_alto;semillas_con_ramas;presencia;vuelta;veredicto',
    ...[...J].map(([s, j]) => [s, j.n, j.previstas, j.pasa, j.pasaBajo, j.pasaTestigo, j.recuperacion.media, j.recuperacion.bajo, j.recuperacion.alto, j.recuperacion.n, j.presencia, j.vuelta, j.veredicto].map(num).join(';'))].join('\n') + '\n');
  return J;
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [crudos, carpeta, plan] = process.argv.slice(2);
  if (!carpeta || !existsSync(crudos)) { console.error('Uso: node herramientas/recursos-analisis.mjs CRUDOS INFORME [series.json]'); process.exit(1); }
  informar(crudos, carpeta, plan ?? null);
}
