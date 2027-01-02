// Aplica a las simulaciones de resultados/ los criterios del apartado «Los nutrientes» de la ficha
// (../EXPERIMENTO.md). No simula nada: solo lee.
//
//   node experimentos/08-cromosoma-circular/nutrientes/analiza.mjs [carpeta de resultados]
//
// Un veredicto solo se da con las 8 semillas terminadas de todas las series que usa; mientras falten, dice
// «faltan simulaciones» y las medias llevan escrito de cuántas salen.

import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  FORMAS, ZONAS, clopper, convivenDependientes, convivenFormas, deTotales, diferencia, fisher, intervalo, media, nivelEnZona, separacion,
} from '../../../herramientas/medidas-nutrientes.mjs';

const R = process.argv[2] ?? fileURLToPath(new URL('./resultados/', import.meta.url));
const SEMILLAS = [301, 302, 303, 304, 305, 306, 307, 308];

// --- Cifras de los criterios (están en la ficha). No se tocan después de simular.
const CONVIVE = 0.10;      // parte de la población que tiene que ser cada especialista
const MITAD = 0.5;         // parte de las muestras de la ventana en que tiene que pasar
const DESDE = 25;          // la ventana empieza estos años después de acabar el arranque (y llega al final, 50)
const BASTANTES = 5;       // simulaciones de 8, como poco, en que conviven
const SEPARA = 0.25;       // separación mínima que se considera algo
const PRESENTE = 0.05;     // un código «se ha encontrado» si lo lleva esta parte de la población en alguna muestra
const ENCONTRADOS = 6;     // simulaciones de 8 en que se tienen que haber encontrado los dos
const MAX_FUERA = 2;       // simulaciones de 8 sin vida (no se enciende o se extingue) con que aún se decide

const SERIES = [
  ['zonas-l2.4-L75', 'Principal: por zonas, luz 2,4, 75 letras'],
  ['uniforme-l2.4-L75', 'Control: lo mismo con los nutrientes por igual'],
  ['zonas-l2.4-L300', 'Por zonas, luz 2,4, 300 letras'],
  ['zonas-l4-L75', 'Por zonas, luz 4, 75 letras'],
  ['zonas-l2.4-L51', 'Apoyo: por zonas, luz 2,4, 51 letras'],
  ['toxicos-l4-L75', 'Apoyo: nutrientes y tóxicos por zonas, luz 4, 75 letras'],
];

const leer = (ruta) => {
  const [cab, ...filas] = readFileSync(ruta, 'utf8').trim().split('\n').map((l) => l.split(';'));
  return filas.map((f) => Object.fromEntries(cab.map((c, k) => [c, f[k] === '' ? NaN : Number(f[k].replace(',', '.'))])));
};

function medir(nombre, semilla) {
  const ruta = join(R, `${nombre}-s${semilla}`);
  if (!existsSync(`${ruta}.json`)) return null;
  const fin = JSON.parse(readFileSync(`${ruta}.json`, 'utf8'));
  const A = fin.parametros.diasPorAnio;
  const encendida = fin.diaFinArranque !== null;
  const base = { semilla, viva: encendida && fin.extincion === null, encendida, extincion: fin.extincion,
    arranque: encendida ? fin.diaFinArranque / A : NaN, minutos: fin.segundos / 60, conviven: 0, dependientes: 0 };
  if (!base.viva) return base;
  const despues = leer(`${ruta}.csv`).filter((f) => f.dia > fin.diaFinArranque);
  const v = despues.filter((f) => f.dia > fin.diaFinArranque + DESDE * A);
  const encontrado = (c) => { const f = despues.find((x) => x[c] >= PRESENTE * x.organismos); return f ? f.anio - base.arranque : NaN; };
  const deTodos = (forma) => v.reduce((a, f) => a + ZONAS.reduce((s, z) => s + f[`${forma}_${z}`], 0), 0) / v.reduce((a, f) => a + f.organismos, 0);
  const partes = Object.fromEntries(FORMAS.map((k) => [k, deTodos(k)]));
  const enNO = (forma) => v.reduce((a, f) => a + f[`${forma}_NO`], 0) / v.reduce((a, f) => a + f.n_NO, 0);
  return {
    ...base,
    conviven: v.filter((f) => convivenFormas(f, CONVIVE)).length / v.length,
    dependientes: v.filter((f) => convivenDependientes(f, CONVIVE)).length / v.length,
    separacion: separacion(v), partes, efectivas: 1 / FORMAS.reduce((a, k) => a + partes[k] ** 2, 0),
    ambosNO: enNO('ambos'), unoNO: enNO('solo1') + enNO('solo2'),
    neutra: v.reduce((a, f) => a + f.neutra, 0) / v.reduce((a, f) => a + f.organismos, 0),
    // Cada absorción donde solo está su nutriente, menos la capacidad sin efecto en la misma zona.
    sobre1: nivelEnZona(v, 'nutriente1', 'SO') - nivelEnZona(v, 'neutra', 'SO'),
    sobre2: nivelEnZona(v, 'nutriente2', 'NE') - nivelEnZona(v, 'neutra', 'NE'),
    fotosintesis: ZONAS.map((z) => nivelEnZona(v, 'fotosintesis', z)),
    ocupacion: ZONAS.map((z) => media(v.map((f) => f[`n_${z}`])) / ((fin.parametros.columnas * fin.parametros.filas) / 4)),
    anio1: encontrado('codigo1'), anio2: encontrado('codigo2'),
    deNutrientes: deTotales(v, 'ingreso_nutrientes', ['ingreso', 'ingreso_presas']),
    depredacion: deTotales(v, 'depredacion', ['depredacion', 'inanicion', 'azar']),
  };
}

const c = (x, d = 2) => (Number.isFinite(x) ? x.toFixed(d).replace('.', ',').replace('-', '−') : '—');
const pct = (x) => (Number.isFinite(x) ? `${Math.round(100 * x)} %` : '—');
const ic = (i, d = 2) => `${c(i.m, d)} [${c(i.a, d)} a ${c(i.b, d)}]`;
const deN = (k, n) => { const [a, b] = clopper(k, n); return `${k} de ${n} (IC ${pct(a)} a ${pct(b)})`; };
const di = (...l) => console.log(l.join('\n'));

const datos = Object.fromEntries(SERIES.map(([n]) => [n, SEMILLAS.map((s) => medir(n, s)).filter(Boolean)]));
const vivas = (n) => datos[n].filter((m) => m.viva);
const entera = (n) => datos[n].length === SEMILLAS.length;
const decide = (n) => entera(n) && SEMILLAS.length - vivas(n).length <= MAX_FUERA;
const cuantas = (n, campo) => datos[n].filter((m) => m[campo] > MITAD).length;
const seps = (n) => vivas(n).map((m) => m.separacion);

di('Los nutrientes repartidos de forma desigual (experimento 8, tercera parte). Criterios y definiciones, en la ficha.',
  `Ventana: de los ${DESDE} a los 50 años después de acabar el arranque. Intervalos del 95 % entre simulaciones.`);
for (const [n, titulo] of SERIES) {
  if (datos[n].length === 0) { di('', `${titulo} (${n}): sin simulaciones`); continue; }
  di('', `${titulo} (${n}), ${datos[n].length} de ${SEMILLAS.length} simulaciones`,
    'semilla | arranque (años) | conviven los dos | y dependen de su nutriente | separación | ninguno / solo 1 / solo 2 / ambos | formas ef. | en el NO: ambos, uno | nivel sobre la sin efecto (1, 2) | «aprovechan» la sin efecto | fotosíntesis NO/NE/SO/SE | ocupación | códigos al 5 % (años 1, 2) | energía de nutrientes | muertes dep. | min');
  for (const m of datos[n]) {
    di(m.viva ? [m.semilla, c(m.arranque, 1), pct(m.conviven), pct(m.dependientes), c(m.separacion), FORMAS.map((k) => pct(m.partes[k])).join(' / '), c(m.efectivas),
      `${pct(m.ambosNO)}, ${pct(m.unoNO)}`, `${c(m.sobre1, 1)}, ${c(m.sobre2, 1)}`, pct(m.neutra), m.fotosintesis.map((x) => c(x, 1)).join('/'), m.ocupacion.map(pct).join('/'),
      `${c(m.anio1, 1)}, ${c(m.anio2, 1)}`, pct(m.deNutrientes), pct(m.depredacion), c(m.minutos, 0)].join(' | ')
      : `${m.semilla} | ${m.encendida ? `se extingue el día ${m.extincion}` : 'no se enciende'} (cuenta como «no conviven» y no entra en las medias)`);
  }
  di(`conviven los dos especialistas: ${deN(cuantas(n, 'conviven'), datos[n].length)} · además dependen de su nutriente: ${deN(cuantas(n, 'dependientes'), datos[n].length)}`);
  if (vivas(n).length > 1) {
    const i = (campo) => ic(intervalo(vivas(n).map((m) => m[campo])));
    di(`medias de ${vivas(n).length}: separación ${i('separacion')} · formas efectivas ${i('efectivas')} · nivel sobre la sin efecto: absorción 1 ${i('sobre1')}, absorción 2 ${i('sobre2')}`);
  }
}

di('', 'VEREDICTOS');
const [Z, U, L300, L4] = SERIES.map(([n]) => n);
function principal() {
  if (!entera(Z) || !entera(U)) return 'faltan simulaciones';
  const kz = cuantas(Z, 'conviven'), ku = cuantas(U, 'conviven');
  const p = fisher(kz, SEMILLAS.length, ku, SEMILLAS.length);
  const cifras = `conviven en ${kz} de 8 por zonas y ${ku} de 8 por igual, p = ${c(p, 3)}`;
  if (!decide(Z) || !decide(U)) return `NO CONCLUYENTE: más de ${MAX_FUERA} simulaciones sin vida en una serie (${cifras})`;
  const s = intervalo(seps(Z));
  const encontrados = datos[Z].filter((m) => m.anio1 >= 0 && m.anio2 >= 0).length;
  const todo = `${cifras}; separación ${ic(s)}; los dos códigos encontrados en ${encontrados} de 8`;
  if (kz >= BASTANTES && kz > ku && p < 0.05 && s.a > SEPARA) return `SÍ: hay dos formas de vida, cada una en su sitio, y se debe al reparto (${todo})`;
  if (kz >= BASTANTES && ku >= BASTANTES && s.a > SEPARA) return `EL REPARTO LAS ORDENA, PERO NO LAS CREA: también conviven con los nutrientes por igual (${todo})`;
  if (encontrados >= ENCONTRADOS && s.b < SEPARA) return `NO: con los dos códigos a mano, las formas no se separan por zonas (${todo})`;
  return `NO CONCLUYENTE (${todo})`;
}
function comparar(a, b, mas, menos) {
  if (!entera(a) || !entera(b)) return 'faltan simulaciones';
  if (!decide(a) || !decide(b)) return `NO CONCLUYENTE: más de ${MAX_FUERA} simulaciones sin vida en una serie`;
  // Si no hay nada que se separe en ninguna de las dos, compararlas no contesta nada.
  if (intervalo(seps(a)).a <= 0 && intervalo(seps(b)).a <= 0) return 'NO CONCLUYENTE: en ninguna de las dos series la separación se distingue de 0';
  const d = diferencia(seps(a), seps(b));
  const texto = `diferencia de separación ${ic(d)}`;
  if (d.a > 0) return `${mas} (${texto})`;
  if (d.b < 0) return `${menos} (${texto})`;
  if (d.a > -SEPARA && d.b < SEPARA) return `NO CAMBIA en más de ${c(SEPARA)} (${texto})`;
  return `NO CONCLUYENTE (${texto})`;
}
di(`N1. ¿Dan formas de vida distintas los nutrientes desiguales? ${principal()}`);
di(`N2. ¿Hace más la escasez de luz? (luz 2,4 menos luz 4) ${comparar(Z, L4, 'SÍ: con poca luz se separan más', 'AL REVÉS: con más luz se separan más')}`);
di(`N3. ¿Lo favorece que falte sitio? (75 menos 300 letras) ${comparar(Z, L300, 'SÍ: con el cromosoma corto se separan más', 'AL REVÉS: con el largo se separan más')}`);
