// Cuarta comprobación (8.26): aplica los criterios de PLAN.md a resultados/ataques/. No simula nada.
//
//   node experimentos/comprobaciones-8/ataques.mjs [--carpeta ruta/] [--ventana 50 100]
//
// Las opciones solo sirven para probar el programa con simulaciones cortas.

import { readFileSync, existsSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { intervalo, diferencia, cociente, clopper, leer, medirMuertes, parteDelInforme, fracasa } from './medidas.mjs';

const op = (n) => process.argv.indexOf(n);
const R = op('--carpeta') > 0 ? pathToFileURL(process.argv[op('--carpeta') + 1]) : new URL('./resultados/ataques/', import.meta.url);
const [DESDE, HASTA] = op('--ventana') > 0 ? process.argv.slice(op('--ventana') + 1).map(Number) : [50, 100];

// --- Cifras de los criterios (PLAN.md). No se tocan después de simular.
const SEMILLAS = { 1: [201, 202, 203, 204, 205, 206, 207, 208], 4: [201, 202, 203, 204, 205, 206, 207, 208, 209, 210, 211, 212] };
const LETRAS = [150, 300];
const PUBLICADO = { 150: 0.31, 300: 0.25 };   // con cuatro tipos, promediando porcentajes
const ESTIMADO = { 150: 0.46, 300: 0.36 };    // con cuatro tipos, por totales, con 1 muestra de cada 20 (auditoría)
const VECES = { 150: 15, 300: 7 };            // comidos por día, cuatro tipos entre uno (auditoría)
const MINIMO = 6;                             // supervivientes en cada condición para dar un veredicto
const ARRANCA = 1000;                         // organismos: si nunca los alcanza, es un arranque fallido

const c = (x, d = 1) => (Number.isFinite(x) ? x.toFixed(d).replace('.', ',').replace('-', '−') : '—');
const ic = (i, d = 1, k = 1) => `${c(k * i.m, d)} [${c(k * i.a, d)} a ${c(k * i.b, d)}]`;
const deN = (k, n) => `${k} de ${n} (IC ${clopper(k, n).map((x) => c(100 * x, 0)).join('-')} %)`;

const vivas = {}, faltan = [];
for (const l of LETRAS) for (const t of [1, 4]) {
  console.log(`\n${l} letras, ${t} ${t === 1 ? 'tipo' : 'tipos'} de ataque, años ${DESDE} a ${HASTA}\nsemilla | muertes por depredación | ídem, con la medida antigua | comidos al día | otras muertes al día | viven de la luz | energía de presas | organismos`);
  const sims = [];
  for (const s of SEMILLAS[t]) {
    const base = new URL(`L${l}-t${t}-s${s}`, R).href;
    if (!existsSync(new URL(`${base}.txt`))) { faltan.push(`L${l}-t${t}-s${s}`); continue; }
    const m = medirMuertes(leer(new URL(`${base}.csv`)), DESDE, HASTA);
    const informe = readFileSync(new URL(`${base}.txt`), 'utf8');
    m.fracasa = fracasa(informe);
    m.antigua = parteDelInforme(informe);   // media de los porcentajes de cada muestra, como lo publicado
    sims.push(m);
    console.log(m.fracasa ? `${s} | ${m.maximo < ARRANCA ? 'arranque fallido' : 'EXTINGUIDA ya asentada'}: última muestra, año ${c(m.ultimo)}; llegó a ${m.maximo} organismos`
      : [s, `${c(100 * m.parte)} %`, `${c(100 * m.antigua)} %`, c(m.comidos), c(m.otras), `${c(100 * m.deLuz)} %`, `${c(100 * m.presas)} %`, c(m.organismos, 0)].join(' | '));
  }
  const v = vivas[`${l}-${t}`] = sims.filter((m) => !m.fracasa);
  const col = (k) => intervalo(v.map((m) => m[k]));
  console.log(`medias de ${v.length} [IC 95 %]: depredación ${ic(col('parte'), 1, 100)} % · con la medida antigua ${ic(col('antigua'), 1, 100)} % · comidos ${ic(col('comidos'))} · otras ${ic(col('otras'))} · de la luz ${ic(col('deLuz'), 1, 100)} % · energía de presas ${ic(col('presas'), 2, 100)} %`);
  const asentadas = sims.filter((m) => m.maximo >= ARRANCA);
  console.log(`extinguidas ya asentadas: ${asentadas.length ? deN(asentadas.filter((m) => m.fracasa).length, asentadas.length) : '—'} · arranques fallidos: ${sims.length - asentadas.length} de ${sims.length}`);
}

console.log('');
for (const l of LETRAS) {
  const a = vivas[`${l}-1`], b = vivas[`${l}-4`], col = (v, k) => v.map((m) => m[k]);
  const listo = faltan.every((x) => !x.startsWith(`L${l}-`)) && a.length >= MINIMO && b.length >= MINIMO;
  const di = (t, d, v) => console.log(`>> ${t}, ${l} letras: ${d}\n   ${listo ? `VEREDICTO: ${v}` : 'Sin veredicto: faltan simulaciones o supervivientes.'}`);
  const dif = diferencia(col(b, 'parte'), col(a, 'parte'));
  di('4A. Puntos que añaden cuatro tipos sobre uno', ic(dif, 1, 100), dif.a > 0 ? 'SE CONFIRMA: añaden depredación' : dif.b < 0 ? 'ES AL REVÉS' : 'NO CONCLUYENTE');
  const p = intervalo(col(b, 'parte')), P = PUBLICADO[l], dentro = (x, i) => x >= i.a && x <= i.b;
  di('4B. Parte de las muertes con cuatro tipos', `${ic(p, 1, 100)} %; publicado, ${c(100 * P, 0)} %; estimado por la auditoría, ${c(100 * ESTIMADO[l], 0)} %`,
    p.a > P ? `la cifra publicada SE QUEDA CORTA${dentro(ESTIMADO[l], p) ? '; la de la auditoría cabe en el intervalo' : '; la de la auditoría tampoco cabe en el intervalo'}` : p.b < P ? 'la cifra publicada SE PASA' : dentro(ESTIMADO[l], p) ? 'NO CONCLUYENTE: caben las dos' : 'la publicada CABE y la de la auditoría no');
  // Descriptivo, añadido por la revisión antes de simular: sin veredicto. Las dos medidas son de la misma simulación, así que se restan una a una.
  const vieja = intervalo(col(b, 'antigua')), rebaja = intervalo(b.map((m) => m.parte - m.antigua));
  console.log(`   De dónde sale la distancia con lo publicado, ${l} letras (sin veredicto): con la medida antigua, estas simulaciones dan ${ic(vieja, 1, 100)} % (publicado, ${c(100 * P, 0)} %); dividiendo totales sale ${ic(rebaja, 1, 100)} puntos más`);
  const v = cociente(col(b, 'comidos'), col(a, 'comidos')), o = cociente(col(b, 'otras'), col(a, 'otras'));
  di('4C. Comidos al día, veces', ic(v), `la estimación de la auditoría (por ${VECES[l]}) ${dentro(VECES[l], v) ? 'cabe' : 'NO cabe'} en el intervalo`);
  di('4D. Las demás muertes al día, veces', ic(o, 2), o.a > 0.9 && o.b < 1.1 ? 'NO CAMBIAN' : o.a > 1.1 || o.b < 0.9 ? 'CAMBIAN' : 'NO CONCLUYENTE');
}
if (faltan.length) console.log(`\nFaltan ${faltan.length}: ${faltan.join(', ')}`);
