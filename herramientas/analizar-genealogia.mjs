// Analiza lo que guarda herramientas/genealogia-cromosoma.mjs: qué formas de vida hay,
// si se heredan, cuánto duran los linajes de cazadores y si pueden volver a la luz.
// Las medidas están definidas en articulos/callejones-evolutivos/PROTOCOLO.md.
//
//   node herramientas/analizar-genealogia.mjs --entrada carpeta [--desde 10] [--hasta 999]
//        [--arbol 90] [--json salida.json] [--umbral-luz ecuador|fila]
//        [--linajes grupos|pasos]
//
//   --desde, --hasta   años entre los que se calculan las medidas
//   --arbol            organismos vivos al final con los que se dibuja el árbol genealógico
//   --umbral-luz       qué fotosíntesis cubre gastos cuando la luz va por latitud. «ecuador»
//                      (por defecto, el del artículo): la misma para todo el tablero. «fila»:
//                      la de la luz que llega a cada fila; entonces es cazadora también toda
//                      planta con algo de ataque que esté donde su luz no le basta.
//   --linajes          qué cuenta el apartado 4. «grupos» (por defecto, el del artículo): todo
//                      linaje de cazadores; los que no tienen antepasado en la muestra anterior,
//                      juntos. «pasos»: cuenta aparte como paso de planta a cazador solo el
//                      linaje cuyo antepasado en la muestra anterior existe y no cazaba.
//
// Por la salida estándar, el informe; en el JSON, lo mismo y los datos de las gráficas.

import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  nivelDe, posicionDe, tablaDeCodigo, textoDeLetras, nivelViable, FRECUENCIAS, LETRAS,
} from '../js/motor/cromosoma.js';
import { luzDelDia } from '../js/motor/astronomia.js';
import { crearAzar, entero32 } from '../js/motor/azar.js';
import { leerArgumentos, cifras as f } from './argumentos.mjs';
import { esPrograma } from './programa.mjs';
import { umbralesPorFila } from './viable.mjs';

const MINIMO_CAZADORES = 50; // con menos no se decide qué defensa protege
const PARTE_CONVIVE = 0.05;
const CAZADOR = 0, EXPUESTA = 1, PROTEGIDA = 2, NADA = 3, SIN_DECIDIR = 4;
const NOMBRES = ['cazadores', 'plantas expuestas', 'plantas protegidas', 'ni luz ni ataque', 'plantas (sin decidir)'];

// El cuerpo va sin sangrar para que se lea igual que cuando era el guion entero.
export async function programa(argumentos) {
const { opciones: o } = leerArgumentos(argumentos, { entrada: null, desde: 10, hasta: 999, arbol: 90, json: null, 'umbral-luz': 'ecuador', linajes: 'grupos' });
if (!['grupos', 'pasos'].includes(o.linajes)) throw new Error('--linajes tiene que ser grupos o pasos.');
if (!['ecuador', 'fila'].includes(o['umbral-luz'])) throw new Error('--umbral-luz tiene que ser ecuador o fila.');
const J = JSON.parse(readFileSync(join(o.entrada, 'indice.json'), 'utf8'));
const p = J.parametros;
const L = p.longitudCromosoma;
const T = J.muestras.length;
const N = J.muestras.map((m) => m.N);
const anio = J.muestras.map((m) => m.dia / p.diasPorAnio);
const ini = [0];
for (const n of N) ini.push(ini[ini.length - 1] + n);
const leer = (nombre) => { const b = readFileSync(join(o.entrada, `${nombre}.bin`)); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength); };
const padre = new Int32Array(leer('genealogia').slice(0, 4 * ini[T]));
const celda = new Int32Array(leer('celdas').slice(0, 4 * ini[T]));
// Las genealogías antiguas guardan los niveles × 10 en un byte; las nuevas, × escalaNiveles en dos.
const escala = J.escalaNiveles ?? 10;
const niv = J.escalaNiveles ? new Uint16Array(leer('niveles')) : new Uint8Array(leer('niveles'));
const crom = new Uint8Array(leer('cromosomas'));
const porPasos = o.linajes === 'pasos';
const fundador = porPasos && J.fundadores ? new Int32Array(leer('fundadores').slice(0, 4 * ini[T])) : null; // las antiguas no lo tienen
const tabla = tablaDeCodigo(p.semillaCodigo);
const viable = nivelViable(p, p.capacidadInicialMax); // con la luz uniforme
const porLatitud = p.modoLuz === 'elevacion';
const porFila = o['umbral-luz'] === 'fila' && porLatitud; // con los demás modos de luz, todas las filas son iguales
const umbralFila = porFila ? umbralesPorFila(p, p.capacidadInicialMax) : new Float64Array(p.filas).fill(viable);
const filaDe = (g) => Math.floor(celda[g] / p.columnas);
const viableDe = (g) => umbralFila[filaDe(g)]; // lo que necesita donde está
const F = (g) => niv[6 * g] / escala, A = (g) => niv[6 * g + 1] / escala, D = (g) => niv[6 * g + 2] / escala;
const pct = (v, c = 3) => (Number.isFinite(v) ? `${f(100 * v, c)} %` : '—');
const lineas = [];
const datos = { entrada: o.entrada.split('/').pop(), semilla: J.semilla, viable, L };
if (porFila) datos.umbralLuz = 'fila';

// --- Clase de cada organismo en cada muestra, y el nivel de defensa que protege.
const clase = new Uint8Array(ini[T]);
const umbral = new Float64Array(T).fill(NaN);
const cuenta = [];
for (let t = 0; t < T; t++) {
  const ataques = [];
  for (let g = ini[t]; g < ini[t + 1]; g++) if (F(g) <= viableDe(g) && A(g) > 0) ataques.push(A(g));
  if (ataques.length >= MINIMO_CAZADORES) {
    ataques.sort((a, b) => a - b);
    umbral[t] = ataques[Math.ceil(ataques.length / 2) - 1]; // con esta defensa, la mitad no puede con él
  }
  const c = [0, 0, 0, 0, 0];
  for (let g = ini[t]; g < ini[t + 1]; g++) {
    const k = F(g) <= viableDe(g) ? (A(g) > 0 ? CAZADOR : NADA)
      : Number.isNaN(umbral[t]) ? SIN_DECIDIR : D(g) >= umbral[t] ? PROTEGIDA : EXPUESTA;
    clase[g] = k;
    c[k]++;
  }
  cuenta.push(c);
}
const dentro = [];
for (let t = 1; t < T; t++) if (anio[t] > o.desde && anio[t] <= o.hasta && N[t] > 0) dentro.push(t);

lineas.push(`${datos.entrada} · semilla ${J.semilla} · ${f(anio[T - 1], 4)} años · ${N[T - 1]} organismos al final · nivel de fotosíntesis que cubre gastos: más de ${f(viable, 3)}`
  + (porFila ? ` con luz uniforme; con la luz por latitud, cada fila el suyo, de ${f(Math.min(...umbralFila), 3)} a ${f(Math.max(...umbralFila), 3)}` : ''));
if (porFila) lineas.push('Con --umbral-luz fila: son cazadoras también las plantas con algo de ataque que están donde su luz no les basta. No es la definición del artículo.');
lineas.push(`Medidas entre los años ${o.desde} y ${f(Math.min(o.hasta, anio[T - 1]), 4)} (${dentro.length} muestras).`);
lineas.push('');

// --- 1. Convivencia.
const conviven = dentro.filter((t) => [CAZADOR, EXPUESTA, PROTEGIDA].every((k) => cuenta[t][k] / N[t] >= PARTE_CONVIVE));
const medio = (k) => dentro.reduce((s, t) => s + cuenta[t][k] / N[t], 0) / dentro.length;
datos.convivencia = conviven.length / dentro.length;
datos.medias = [0, 1, 2, 3, 4].map(medio);
datos.maximoCazadores = Math.max(...cuenta.map((c, t) => (N[t] > 1000 ? c[0] / N[t] : 0)));
lineas.push(`1. Conviven las tres formas (${100 * PARTE_CONVIVE} % cada una): ${pct(datos.convivencia)} de las muestras.`);
lineas.push(`   Media: ${NOMBRES.map((n, k) => `${n} ${pct(datos.medias[k])}`).join(' · ')}. Máximo de cazadores: ${pct(datos.maximoCazadores)}.`);
datos.serie = J.muestras.map((m, t) => ({
  a: +anio[t].toFixed(3), N: N[t], c: cuenta[t], u: Number.isNaN(umbral[t]) ? null : umbral[t],
  dep: t ? (m.muertesDepredacion - J.muestras[t - 1].muertesDepredacion)
    / Math.max(1, m.muertesDepredacion + m.muertesAzar + m.muertesInanicion
      - J.muestras[t - 1].muertesDepredacion - J.muestras[t - 1].muertesAzar - J.muestras[t - 1].muertesInanicion) : 0,
}));

// --- 2. De qué viven los cazadores. La luz: toda la que podría recibir cada uno según su
// nivel, su latitud y el día (cota superior, porque quien está lleno la desperdicia).
// Quién cazaba de cada clase lo apunta la simulación; con umbral por fila hace falta `cazaFila`.
const cazaDe = (m) => (porFila ? m.cazaFila : m.caza);
if (porFila && J.muestras[0].caza && !J.muestras[0].cazaFila) {
  const aviso = 'esta genealogía no guardó quién cazaba con el umbral de cada fila (es anterior a --umbral-luz): hay que volver a simularla';
  console.error(`Aviso: ${aviso}.`);
  lineas.push(`2. Energía de los cazadores que viene de presas: no se calcula, porque ${aviso}.`);
} else if (J.muestras[0].caza && dentro.length) {
  const m = p.filas;
  const semiancho = new Float64Array(m), sen = new Float64Array(m), cos = new Float64Array(m);
  let luzCaz = 0, luzTodos = 0;
  for (const t of dentro) {
    luzDelDia(J.muestras[t].dia, p, semiancho, sen, cos);
    const porFila = new Float64Array(m);
    for (let r = 0; r < m; r++) {
      if (p.modoLuz === 'uniforme') { porFila[r] = p.ganancia / 2; continue; }
      let s = 0;
      for (let h = 0; h < 96; h++) s += Math.max(0, sen[r] + cos[r] * Math.cos((2 * Math.PI * h) / 96));
      porFila[r] = ((p.ganancia * Math.PI) / 2) * (s / 96);
    }
    const ciclos = (J.muestras[t].dia - J.muestras[t - 1].dia) * p.ciclosPorDia;
    for (let g = ini[t]; g < ini[t + 1]; g++) {
      const luz = (F(g) / 14) * porFila[Math.floor(celda[g] / p.columnas)] * ciclos;
      luzTodos += luz;
      if (clase[g] === CAZADOR) luzCaz += luz;
    }
  }
  const a = J.muestras[dentro[0] - 1], b = J.muestras[dentro[dentro.length - 1]];
  const ca = cazaDe(a), cb = cazaDe(b);
  const presas = cb.energia[0] + cb.energia[1] - ca.energia[0] - ca.energia[1];
  const nP = [0, 1, 2].map((k) => cb.presas[k] - ca.presas[k]);
  const real = b.ingreso - a.ingreso + b.desperdicio - a.desperdicio;
  datos.energia = { partePresas: presas / (presas + luzCaz), presasPorAtacante: nP, control: luzTodos / real };
  const def = [0, 1].reduce((v, k) => v.map((x, i) => x + cb.defensa[k][i] - ca.defensa[k][i]), Array(15).fill(0));
  datos.energia.defensaDePresas = def;
  lineas.push(`2. Energía de los cazadores que viene de presas: al menos el ${pct(datos.energia.partePresas)}. (Comprobación: la luz calculada así para todos es ${f(datos.energia.control, 3)} veces la del motor.)`);
  lineas.push(`   Presas cazadas por organismos sin fotosíntesis ${nP[0]}, con ella pero insuficiente ${nP[1]}, y que viven de la luz ${nP[2]}.`);
}

// --- 3. Consistencia: en qué grupo están los descendientes al cabo de 1, 2 y 4 años.
function antepasados(t1, t0) { // número en la muestra t0 del antepasado de cada organismo de t1
  let v = new Int32Array(N[t1]);
  for (let i = 0; i < N[t1]; i++) v[i] = i;
  for (let t = t1; t > t0; t--) for (let i = 0; i < v.length; i++) if (v[i] >= 0) v[i] = padre[ini[t] + v[i]];
  return v;
}
datos.consistencia = {};
for (const plazo of [1, 2, 4]) {
  const pasos = Math.round((plazo * p.diasPorAnio) / J.muestra);
  const M = [0, 1, 2, 3].map(() => [0, 0, 0, 0]);
  const azar = [0, 0, 0, 0];
  let total = 0, parejas = 0;
  for (const t0 of dentro) {
    const t1 = t0 + pasos;
    if (t1 >= T || Number.isNaN(umbral[t0]) || Number.isNaN(umbral[t1])) continue;
    if (plazo > 1 && (t0 - dentro[0]) % 3 !== 0) continue; // para no repetir de más
    const v = antepasados(t1, t0);
    parejas++;
    for (let i = 0; i < v.length; i++) {
      const c1 = clase[ini[t1] + i];
      azar[c1]++; total++;
      if (v[i] >= 0) M[clase[ini[t0] + v[i]]][c1]++;
    }
  }
  datos.consistencia[plazo] = { M, azar: azar.map((x) => x / total), parejas };
  lineas.push(`3. Dónde están los descendientes al cabo de ${plazo} año${plazo > 1 ? 's' : ''} (${parejas} parejas de muestras):`);
  for (const k of [CAZADOR, EXPUESTA, PROTEGIDA]) {
    const s = M[k].reduce((a, b) => a + b, 0);
    lineas.push(`   de ${NOMBRES[k].padEnd(19)} siguen ${pct(M[k][k] / s).padStart(7)} (por azar, ${pct(azar[k] / total)}) · ${[0, 1, 2, 3].filter((j) => j !== k).map((j) => `${NOMBRES[j]} ${pct(M[k][j] / s, 2)}`).join(' · ')} · descendientes contados ${s}`);
  }
}

// --- 4 y 5b. Linajes de cazadores: cada vez que un linaje de plantas se hace cazador.
// `origen`: qué paso a cazador fue; `lleva`: cuántas muestras seguidas llevan cazando sus antepasados.
const origen = new Int32Array(ini[T]).fill(-1);
const lleva = new Uint16Array(ini[T]);
const linajes = [];
for (let t = 1; t < T; t++) {
  for (let i = 0; i < N[t]; i++) {
    const g = ini[t] + i;
    if (clase[g] !== CAZADOR) continue;
    const q = padre[g];
    const a = q >= 0 ? ini[t - 1] + q : -1;
    if (a >= 0 && clase[a] === CAZADOR && origen[a] >= 0) { origen[g] = origen[a]; lleva[g] = lleva[a] + 1; } else {
      // Los que se hacen cazadores en el mismo tramo desde el mismo antepasado cuentan como un linaje.
      // Sin antepasado en la muestra anterior (q < 0: sembrado, repuesto, clonado o cría suya de
      // este tramo) van juntos; con --linajes pasos, los del mismo fundador (si está guardado).
      const clave = q < 0 && fundador ? `${t}:f${fundador[g]}` : `${t}:${q}`;
      let k = linajes.length - 1;
      while (k >= 0 && linajes[k].t0 === t && linajes[k].clave !== clave) k--;
      if (k < 0 || linajes[k].t0 !== t) { k = linajes.length; linajes.push({ clave, paso: a >= 0 && clase[a] !== CAZADOR, t0: t, t1: t, maximo: 0, tamanos: new Map() }); }
      origen[g] = k;
    }
    const l = linajes[origen[g]];
    l.t1 = t;
    l.tamanos.set(t, (l.tamanos.get(t) ?? 0) + 1);
  }
}
for (const l of linajes) l.maximo = Math.max(...l.tamanos.values());
const grandes = linajes.map((l, k) => ({ ...l, k })).filter((l) => l.maximo >= MINIMO_CAZADORES).sort((a, b) => b.maximo - a.maximo);
const letras = (g) => textoDeLetras(crom, g * L, L);
const azar = crearAzar(20261226);
const alguno = (n) => Math.floor((entero32(azar) / 4294967296) * n);
datos.linajes = { total: linajes.length, grandes: [] };
const pasos = linajes.filter((l) => l.paso).length;
if (porPasos) Object.assign(datos.linajes, { pasos, sinPaso: linajes.length - pasos });
lineas.push((porPasos
  ? `4. Veces que un linaje de plantas se hace cazador (su antepasado en la muestra anterior no cazaba): ${pasos}. Linajes de cazadores sin ese paso (sembrados, repuestos, clonados o crías suyas, y los que ya cazaban al principio): ${linajes.length - pasos}.`
  : `4. Veces que un linaje de plantas se hace cazador: ${linajes.length}.`) + ` Llegan a ${MINIMO_CAZADORES} cazadores: ${grandes.length}. Los mayores:`);
lineas.push('   nace (año) | dura (años) | máximo | cromosomas distintos en su máximo | letras distintas entre dos cualesquiera | ataque al nacer → en su máximo | sigue vivo al final');
for (const l of grandes.slice(0, 12)) {
  const tm = [...l.tamanos].find(([, n]) => n === l.maximo)[0];
  const de = (t) => { const v = []; for (let g = ini[t]; g < ini[t + 1]; g++) if (origen[g] === l.k) v.push(g); return v; };
  const v = de(tm), v0 = de(l.t0);
  let dist = 0;
  for (let k = 0; k < 2000; k++) { const a = v[alguno(v.length)], b = v[alguno(v.length)]; for (let j = 0; j < L; j++) if (crom[a * L + j] !== crom[b * L + j]) dist++; }
  const am = (w) => w.reduce((s, g) => s + A(g), 0) / w.length;
  const x = { nace: anio[l.t0], dura: anio[l.t1] - anio[l.t0], maximo: l.maximo, distintos: new Set(v.map(letras)).size, distancia: dist / 2000, ataque: [am(v0), am(v)], vivo: l.t1 === T - 1 };
  datos.linajes.grandes.push(x);
  lineas.push(`   ${f(x.nace, 3)} | ${f(x.dura, 3)} | ${x.maximo} | ${x.distintos} | ${f(x.distancia, 3)} de ${L} | ${f(x.ataque[0], 2)} → ${f(x.ataque[1], 2)} | ${x.vivo ? 'sí' : 'no'}`);
}

// 5b. Probabilidad de que una cría recupere la luz por mutación de UNA letra (exacta, a
// primer orden), según el tiempo que lleva cazando su linaje.
const memoria = new Map();
const copia = new Uint8Array(L);
function vuelta(g) {
  const s = letras(g);
  const clave = porFila ? `${filaDe(g)}:${s}` : s;
  let r = memoria.get(clave);
  if (r !== undefined) return r;
  for (let j = 0; j < L; j++) copia[j] = crom[g * L + j];
  r = 0;
  for (let j = 0; j < L; j++) {
    const era = copia[j];
    for (let x = 0; x < LETRAS; x++) {
      if (x === era) continue;
      copia[j] = x;
      if (nivelDe(copia, 0, L, tabla.fotosintesis) > viableDe(g)) r += p.mutacionLetra * FRECUENCIAS[x];
    }
    copia[j] = era;
  }
  memoria.set(clave, r);
  return r;
}
const CORTES = [0, 0.25, 0.5, 1, 2, 4, 99];
const vueltas = CORTES.slice(1).map(() => ({ n: 0, p: 0, lejos: 0, sinCodigo: 0 }));
for (let t = 1; t < T; t++) for (let g = ini[t]; g < ini[t + 1]; g++) {
  if (clase[g] !== CAZADOR) continue;
  const a = (lleva[g] * J.muestra) / p.diasPorAnio;
  const v = vueltas[CORTES.findIndex((c) => a < c) - 1];
  const r = vuelta(g);
  v.n++; v.p += r; if (r === 0) v.lejos++; if (F(g) === 0) v.sinCodigo++;
}
datos.vueltas = vueltas.map((v, k) => ({ de: CORTES[k], a: CORTES[k + 1], n: v.n, prob: v.p / v.n, lejos: v.lejos / v.n, sinCodigo: v.sinCodigo / v.n }));
lineas.push('5b. Cazadores según los años que lleva cazando su linaje: probabilidad de que una cría recupere la luz por mutación de una letra | parte de los cazadores a los que no les basta una letra | sin el código de la fotosíntesis');
for (const v of datos.vueltas) if (v.n) lineas.push(`   ${v.de} a ${v.a === 99 ? '…' : v.a} años (${v.n}): ${pct(v.prob)} | ${pct(v.lejos)} | ${pct(v.sinCodigo)}`);

// --- 5c. Disposición de los genes: dónde está cada uno, por grupo, y qué techo pone.
const CAPS = [['F', 'fotosintesis'], ['A', 'ataque'], ['D', 'defensa'], ['R', 'reproduccion']];
/** Nivel máximo de F para cada nivel de D posible, con los dos genes en esos sitios (exacto). */
function techo(posF, posD) {
  const sF = tabla.fotosintesis, sD = tabla.defensa;
  const conflicto = [];
  const v = new Uint8Array(L).fill(LETRAS); // letra que no es ninguna: nada coincide por casualidad
  for (let k = 0; k < 17; k++) v[(posF + k) % L] = sF[k];
  for (let k = 0; k < 17; k++) {
    const q = (posD + k) % L;
    if (v[q] !== LETRAS && v[q] !== sD[k]) conflicto.push([q, v[q], sD[k]]);
    else v[q] = sD[k];
  }
  const mejor = new Map();
  for (let m = 0; m < 2 ** conflicto.length; m++) {
    conflicto.forEach(([q, a, b], k) => { v[q] = (m >> k) & 1 ? b : a; });
    const a = nivelDe(v, 0, L, sF), b = nivelDe(v, 0, L, sD);
    if (!(mejor.get(b) >= a)) mejor.set(b, a);
  }
  const frontera = [];
  for (const [d, a] of [...mejor].sort((x, y) => y[0] - x[0])) if (!frontera.length || a > frontera[frontera.length - 1][1]) frontera.push([d, a]);
  return { pisan: conflicto.length, frontera };
}
const fin = T - 1;
datos.disposicion = {};
lineas.push('5c. Dónde empieza cada gen (los sitios más frecuentes al final) y cromosoma más común:');
for (const k of [CAZADOR, EXPUESTA, PROTEGIDA, SIN_DECIDIR]) {
  const v = []; for (let g = ini[fin]; g < ini[fin + 1]; g++) if (clase[g] === k) v.push(g);
  if (v.length < 20) continue;
  const sitios = {};
  for (const [l, cap] of CAPS) {
    const m = new Map();
    for (const g of v) { const q = posicionDe(crom, g * L, L, tabla[cap]); m.set(q, (m.get(q) ?? 0) + 1); }
    sitios[l] = [...m].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([q, n]) => [q, n / v.length]);
  }
  const m = new Map(); for (const g of v) { const s = letras(g); m.set(s, (m.get(s) ?? 0) + 1); }
  const comun = [...m].sort((a, b) => b[1] - a[1])[0];
  const media = [0, 1, 2, 3, 4, 5].map((c) => v.reduce((s, g) => s + niv[6 * g + c] / escala, 0) / v.length);
  datos.disposicion[k] = { n: v.length, sitios, comun, media };
  lineas.push(`   ${NOMBRES[k]} (${v.length}): ${Object.entries(sitios).map(([l, x]) => `${l} ${x.map(([q, r]) => `${q < 0 ? 'no tiene' : q} ${pct(r, 2)}`).join(', ')}`).join(' · ')}`);
  lineas.push(`      ${comun[0]} × ${comun[1]} · niveles medios: fotosíntesis ${f(media[0])}, ataque ${f(media[1])}, defensa ${f(media[2])}, movilidad ${f(media[3])}, reproducción ${f(media[4])}`);
}
const parejasFD = new Map();
for (let g = ini[fin]; g < ini[fin + 1]; g++) {
  const a = posicionDe(crom, g * L, L, tabla.fotosintesis), b = posicionDe(crom, g * L, L, tabla.defensa);
  if (a >= 0 && b >= 0) parejasFD.set(`${a}-${b}`, (parejasFD.get(`${a}-${b}`) ?? 0) + 1);
}
datos.techos = [...parejasFD].sort((a, b) => b[1] - a[1]).slice(0, 5).filter(([, n]) => n / N[fin] >= 0.02).map(([s, n]) => {
  const [a, b] = s.split('-').map(Number);
  return { F: a, D: b, parte: n / N[fin], ...techo(a, b) };
});
lineas.push('   Techo exacto (defensa → fotosíntesis máxima) de las disposiciones más frecuentes al final:');
for (const x of datos.techos) lineas.push(`   fotosíntesis en ${x.F}, defensa en ${x.D} (${pct(x.parte)}; ${x.pisan} letras en conflicto): ${x.frontera.map(([d, a]) => `${f(d)} → ${f(a)}`).join(' · ')}`);

// --- 5d. ¿Salen de su sitio? Plantas expuestas atrapadas (la disposición de sus genes no
// permite cubrir gastos con la luz y tener la defensa que protege) y no atrapadas.
const techos = new Map();
function atrapada(posF, posD, u, necesita) {
  if (posF < 0) return false;
  if (posD < 0) return false; // sin gen de defensa: puede salirle en cualquier sitio
  const clave = posF * L + posD;
  let x = techos.get(clave);
  if (!x) { x = techo(posF, posD).frontera; techos.set(clave, x); }
  return !x.some(([d, a]) => d >= u && a > necesita);
}
const posF = new Int16Array(ini[T]), posD = new Int16Array(ini[T]);
const sitioDe = new Map();
for (let g = 0; g < ini[T]; g++) {
  const s = letras(g);
  let x = sitioDe.get(s);
  if (!x) { x = [posicionDe(crom, g * L, L, tabla.fotosintesis), posicionDe(crom, g * L, L, tabla.defensa)]; sitioDe.set(s, x); }
  posF[g] = x[0]; posD[g] = x[1];
}
datos.salida = {};
lineas.push('5d. Descendientes de las plantas expuestas, según si estaban atrapadas, y sitio del gen de la fotosíntesis:');
for (const plazo of [1, 2, 4]) {
  const pasos = Math.round((plazo * p.diasPorAnio) / J.muestra);
  const M = [[0, 0, 0, 0], [0, 0, 0, 0]]; // no atrapada, atrapada → clase
  let mismo = 0, conF = 0;
  for (const t0 of dentro) {
    const t1 = t0 + pasos;
    if (t1 >= T || Number.isNaN(umbral[t0]) || Number.isNaN(umbral[t1])) continue;
    if (plazo > 1 && (t0 - dentro[0]) % 3 !== 0) continue;
    const v = antepasados(t1, t0);
    for (let i = 0; i < v.length; i++) {
      if (v[i] < 0) continue;
      const a = ini[t0] + v[i], g = ini[t1] + i;
      if (posF[a] >= 0 && posF[g] >= 0) { conF++; if (posF[a] === posF[g]) mismo++; }
      if (clase[a] === EXPUESTA) M[atrapada(posF[a], posD[a], umbral[t0], viableDe(a)) ? 1 : 0][clase[g]]++;
    }
  }
  datos.salida[plazo] = { M, mismoSitio: mismo / conF };
  const s = M.map((x) => x.reduce((a, b) => a + b, 0));
  lineas.push(`   a ${plazo} año${plazo > 1 ? 's' : ''}: de atrapadas (${s[1]}) protegidas ${pct(M[1][2] / s[1])}, cazadoras ${pct(M[1][0] / s[1])} · de no atrapadas (${s[0]}) protegidas ${pct(M[0][2] / s[0])}, cazadoras ${pct(M[0][0] / s[0])} · gen de la fotosíntesis en el mismo sitio: ${pct(datos.salida[plazo].mismoSitio)}`);
}
datos.atrapadas = dentro.map((t) => {
  let n = 0, at = 0;
  if (Number.isNaN(umbral[t])) return null;
  for (let g = ini[t]; g < ini[t + 1]; g++) if (clase[g] === EXPUESTA) { n++; if (atrapada(posF[g], posD[g], umbral[t], viableDe(g))) at++; }
  return n ? at / n : null;
});
{ const v = datos.atrapadas.filter((x) => x !== null); lineas.push(`   Plantas expuestas que están atrapadas: ${pct(v.reduce((a, b) => a + b, 0) / v.length)} de media.`); }

// --- 5e. El gen de la fotosíntesis en un sitio nuevo: ¿de dónde sale? Se sigue hacia atrás a
// cada organismo que lo tiene (en la muestra en que son más) hasta el primer antepasado que no.
const parteEn = (t, q) => { let n = 0; for (let g = ini[t]; g < ini[t + 1]; g++) if (posF[g] === q) n++; return n / N[t]; };
const sitioComun = (t, v, filtro = () => true) => { const m = new Map(); for (let g = ini[t]; g < ini[t + 1]; g++) if (v[g] >= 0 && filtro(g)) m.set(v[g], (m.get(v[g]) ?? 0) + 1); return [...m].sort((a, b) => b[1] - a[1])[0]?.[0] ?? -1; };
const maxDefensa = (a, b, necesita) => (a < 0 || b < 0 ? null : Math.max(0, ...techo(a, b).frontera.filter((x) => x[1] > necesita).map((x) => x[0])));
const t0 = N.findIndex((n) => n >= 2000);
const original = sitioComun(t0, posF);
datos.mudanzas = [];
lineas.push(`5e. Sitio original del gen de la fotosíntesis (año ${f(anio[t0], 3)}): ${original}.`);
{
  const vistos = new Set([original]);
  for (let t = t0; t < T; t++) {
    const m = new Map();
    for (let g = ini[t]; g < ini[t + 1]; g++) if (posF[g] >= 0) m.set(posF[g], (m.get(posF[g]) ?? 0) + 1);
    for (const [q, n] of m) {
      if (vistos.has(q) || n / N[t] < 0.05) continue;
      vistos.add(q);
      let tm = t, mejor = 0;
      for (let s = t; s < T; s++) { const r = parteEn(s, q); if (r > mejor) { mejor = r; tm = s; } }
      let actual = new Map();
      for (let g = ini[tm]; g < ini[tm + 1]; g++) if (posF[g] === q) actual.set(g - ini[tm], 1);
      const total = actual.size;
      const vias = { cazador: 0, sinGen: 0, planta: 0, sembrado: 0 };
      let sinGenAnios = 0, apariciones = 0;
      for (let s = tm; s > 0 && actual.size; s--) {
        const antes = new Map();
        for (const [i, w] of actual) {
          const a = padre[ini[s] + i];
          if (a < 0) { vias.sembrado += w; continue; }
          const g = ini[s - 1] + a;
          if (posF[g] === q) { antes.set(a, (antes.get(a) ?? 0) + w); continue; }
          antes.set(~a, (antes.get(~a) ?? 0) + w); // sale aquí: se mira de qué antepasado
        }
        actual = new Map();
        for (const [a, w] of antes) {
          if (a >= 0) { actual.set(a, w); continue; }
          apariciones++;
          let r = s - 1, i = ~a, k = 0;
          const g = ini[r] + i;
          if (posF[g] >= 0) vias[clase[g] === CAZADOR ? 'cazador' : 'planta'] += w; // con el gen todavía en su sitio
          else {
            vias[clase[g] === CAZADOR ? 'cazador' : 'sinGen'] += w;
            while (r >= 0 && i >= 0 && posF[ini[r] + i] < 0) { k++; i = padre[ini[r] + i]; r--; }
            sinGenAnios += w * k * (J.muestra / p.diasPorAnio);
          }
        }
      }
      const dD = sitioComun(tm, posD, (g) => posF[g] === q);
      // Con umbral por fila, el de en medio de las filas donde viven los que llevan el gen en el sitio nuevo.
      const filas = []; for (let g = ini[tm]; g < ini[tm + 1]; g++) if (posF[g] === q) filas.push(viableDe(g));
      const necesita = porFila ? filas.sort((a, b) => a - b)[Math.floor((filas.length - 1) / 2)] : viable;
      const x = { sitio: q, anio: anio[t], maximo: mejor, enElAnio: anio[tm], total, apariciones, vias, sinGen: sinGenAnios / Math.max(1, vias.cazador + vias.sinGen), D: dD, defensaAntes: maxDefensa(original, dD, necesita), defensaAhora: maxDefensa(q, dD, necesita) };
      datos.mudanzas.push(x);
      const parte = (k) => pct(vias[k] / total);
      lineas.push(`   sitio nuevo ${q}: 5 % de la población en el año ${f(x.anio, 3)}, máximo ${pct(mejor)} en el ${f(x.enElAnio, 3)}. De ellos, vienen de un cazador ${parte('cazador')}, de otro organismo sin el gen ${parte('sinGen')}, de una planta ${parte('planta')}, sembrados ${parte('sembrado')} (${apariciones} apariciones; ${f(x.sinGen, 2)} años sin el gen de media).`);
      lineas.push(`      defensa máxima viviendo de la luz, con el gen de la defensa en ${dD}: ${f(x.defensaAntes)} desde el sitio original, ${f(x.defensaAhora)} desde el nuevo.`);
    }
  }
}

// --- Árbol genealógico de unos cuantos vivos del final.
if (o.arbol > 0 && N[fin] > 0) {
  const vivos = new Set();
  while (vivos.size < Math.min(o.arbol, N[fin])) vivos.add(alguno(N[fin]));
  let actual = [...vivos];
  const niveles = [];
  for (let t = fin; t >= 0 && actual.length; t--) {
    niveles.push({ a: +anio[t].toFixed(3), nodos: actual.map((i) => [i, clase[ini[t] + i], padre[ini[t] + i], posF[ini[t] + i]]) });
    actual = [...new Set(actual.map((i) => padre[ini[t] + i]).filter((i) => i >= 0))];
  }
  datos.arbol = niveles;
}
// Para las gráficas: plantas con el gen en el sitio original y en otro, por muestra, y el
// cromosoma más común de cada una de esas formas en la muestra con más cazadores y al final.
datos.original = original;
for (let t = 0; t < T; t++) {
  let a = 0, b = 0;
  for (let g = ini[t]; g < ini[t + 1]; g++) if (F(g) > viableDe(g)) { if (posF[g] === original) a++; else b++; }
  datos.serie[t].p = [a, b];
}
const pico = cuenta.reduce((m, c, t) => (N[t] >= 2000 && c[0] / N[t] > cuenta[m][0] / Math.max(1, N[m]) ? t : m), t0);
datos.formas = [pico, fin].map((t) => {
  const grupos = { cazador: [], original: [], nuevo: [] };
  for (let g = ini[t]; g < ini[t + 1]; g++) if (clase[g] === CAZADOR) grupos.cazador.push(g); else if (F(g) > viableDe(g)) grupos[posF[g] === original ? 'original' : 'nuevo'].push(g);
  return { a: anio[t], ...Object.fromEntries(Object.entries(grupos).map(([k, v]) => {
    const m = new Map(); for (const g of v) { const s = letras(g); m.set(s, (m.get(s) ?? 0) + 1); }
    return [k, { n: v.length, comun: [...m].sort((a, b) => b[1] - a[1])[0] ?? null, media: [0, 1, 2, 3, 4, 5].map((c) => v.reduce((s, g) => s + niv[6 * g + c] / escala, 0) / Math.max(1, v.length)) }];
  })) };
});
console.log(lineas.join('\n'));
if (o.json) writeFileSync(o.json, JSON.stringify(datos));
}

if (esPrograma(import.meta.url)) await programa(process.argv.slice(2));
