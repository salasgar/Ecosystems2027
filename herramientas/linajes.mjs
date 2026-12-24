// Sigue la línea de antepasados de cada organismo: ¿por qué latitudes pasó?
//
//   node herramientas/linajes.mjs [--semilla 1] [--calentamiento 10] [--anios 10]
//        [--muestras 16] [--barreras archivo.txt] [clave=valor ...]
//
// Con --barreras, el mapa de barreras del fichero (sin él, o con «ninguna», no hay barreras).
//
// Tras unos años de calentamiento, se anota la fila de todos los organismos
// `muestras` veces por año. Las crías heredan las anotaciones de su progenitor,
// así que al final cada organismo vivo lleva la trayectoria de su línea.
//
// Zonas: «trópicos» = entre los dos trópicos (|latitud| ≤ inclinación del eje).
// El seguimiento empieza y acaba en el equinoccio de marzo.

import { crearMundo, sembrar, activarRastro, anotarRastro } from '../js/motor/mundo.js';
import { avanzar } from '../js/motor/ciclo.js';
import { definicion } from '../js/motor/parametros.js';
import { latitudDeFila } from '../js/motor/astronomia.js';
import { cargarBarrerasTexto } from '../js/motor/barreras.js';
import { cargarBarreras, anunciarBarreras } from './argumentos.mjs';

const argumentos = process.argv.slice(2);
let semilla = 1;
let calentamiento = 10;
let anios = 10;
let muestras = 16;
let archivoBarreras = null;
const cambios = {};
for (let i = 0; i < argumentos.length; i++) {
  const a = argumentos[i];
  if (a === '--semilla') semilla = Number(argumentos[++i]);
  else if (a === '--calentamiento') calentamiento = Number(argumentos[++i]);
  else if (a === '--anios') anios = Number(argumentos[++i]);
  else if (a === '--muestras') muestras = Number(argumentos[++i]);
  else if (a === '--barreras') archivoBarreras = argumentos[++i];
  else if (a.includes('=')) {
    const [clave, valor] = a.split('=');
    if (!definicion(clave)) { console.error(`Parámetro desconocido: ${clave}`); process.exit(1); }
    cambios[clave] = definicion(clave).opciones ? valor : Number(valor);
  }
}

const barreras = archivoBarreras && archivoBarreras !== 'ninguna' ? cargarBarreras(archivoBarreras, cambios) : null;
anunciarBarreras(barreras);
const mundo = crearMundo({ ...cambios, diaInicial: 0 }, semilla);
if (barreras) cargarBarrerasTexto(mundo, barreras.texto);
sembrar(mundo);
const p = mundo.p;
const ciclosPorAnio = p.diasPorAnio * p.ciclosPorDia;
const tramo = Math.round(ciclosPorAnio / muestras);
const S = anios * muestras + 1;

avanzar(mundo, calentamiento * ciclosPorAnio);
if (mundo.N === 0) { console.log('La población se extinguió durante el calentamiento.'); process.exit(0); }
activarRastro(mundo, S);
for (let s = 0; s < S; s++) {
  anotarRastro(mundo, s);
  if (s < S - 1) avanzar(mundo, tramo);
}
const N = mundo.N;
if (N === 0) { console.log('La población se extinguió durante el seguimiento.'); process.exit(0); }

// --- Trayectoria (en latitud) de la línea de cada organismo vivo.
const T = p.inclinacion; // límite de los trópicos
const lat = (i, s) => latitudDeFila(mundo.rastro[i * S + s], mundo.m);
const zona = (l) => (l > T ? 'N' : l < -T ? 'S' : 'E');
const pct = (v) => `${(100 * v).toFixed(1).replace('.', ',')} %`;
const f = (v, n = 3) => (Number.isFinite(v) ? String(Number(v.toPrecision(n))).replace('.', ',') : '—');
const diasPorMuestra = p.diasPorAnio / muestras;

console.log(`# Linajes · semilla ${semilla} · ${JSON.stringify(cambios)}`);
console.log(`Calentamiento ${calentamiento} años, seguimiento ${anios} años, ${muestras} anotaciones por año (una cada ${f(diasPorMuestra)} días).`);
console.log(`Organismos vivos al final: ${N}. Trópicos: ±${f(T, 4)}°.\n`);

// Dónde viven hoy.
const hoy = { N: 0, E: 0, S: 0 };
for (let i = 0; i < N; i++) hoy[zona(lat(i, S - 1))]++;
console.log(`Hoy (equinoccio de marzo): ${pct(hoy.N / N)} al norte de los trópicos, ${pct(hoy.E / N)} entre los trópicos, ${pct(hoy.S / N)} al sur.\n`);

// 1. Líneas que no han salido de los trópicos / de un hemisferio.
console.log('## 1. ¿Hay líneas que se quedan siempre entre los trópicos?');
console.log('De los organismos vivos hoy, fracción cuya línea de antepasados, durante los últimos Y años…');
console.log('   Y   siempre entre trópicos   siempre fuera (norte)   siempre fuera (sur)   siempre en el mismo hemisferio   pisó los dos hemisferios');
for (const Y of [1, 2, 3, 5, 10].filter((y) => y <= anios)) {
  const desde = S - 1 - Y * muestras;
  let dentro = 0, norte = 0, sur = 0, mismo = 0, ambos = 0;
  for (let i = 0; i < N; i++) {
    let todoE = true, todoN = true, todoS = true, positivo = false, negativo = false;
    for (let s = desde; s < S; s++) {
      const l = lat(i, s);
      const z = zona(l);
      if (z !== 'E') todoE = false;
      if (z !== 'N') todoN = false;
      if (z !== 'S') todoS = false;
      if (l > 0) positivo = true; else negativo = true;
    }
    if (todoE) dentro++;
    if (todoN) norte++;
    if (todoS) sur++;
    if (positivo && negativo) ambos++; else mismo++;
  }
  console.log(`${String(Y).padStart(4)} ${pct(dentro / N).padStart(18)} ${pct(norte / N).padStart(23)} ${pct(sur / N).padStart(21)} ${pct(mismo / N).padStart(26)} ${pct(ambos / N).padStart(27)}`);
}

// 2. Amplitud del vaivén anual de cada línea.
console.log('\n## 2. ¿Cuánto se mueve cada línea en latitud?');
console.log('Recorrido en latitud (máximo − mínimo) de cada línea en el último año, y en todo el seguimiento:');
const cuantiles = (valores) => {
  const o = Float64Array.from(valores).sort();
  return [0.1, 0.25, 0.5, 0.75, 0.9, 1].map((q) => o[Math.min(o.length - 1, Math.floor(q * o.length))]);
};
const recorrido = (i, desde) => {
  let mn = Infinity, mx = -Infinity;
  for (let s = desde; s < S; s++) { const l = lat(i, s); if (l < mn) mn = l; if (l > mx) mx = l; }
  return mx - mn;
};
const rAnio = [], rTodo = [];
for (let i = 0; i < N; i++) { rAnio.push(recorrido(i, S - 1 - muestras)); rTodo.push(recorrido(i, 0)); }
console.log('                    p10     p25  mediana     p75     p90  máximo');
console.log(`  último año:   ${cuantiles(rAnio).map((v) => `${f(v)}°`.padStart(7)).join(' ')}`);
console.log(`  ${String(anios).padStart(2)} años:      ${cuantiles(rTodo).map((v) => `${f(v)}°`.padStart(7)).join(' ')}`);

// 3. Alternancia de hemisferio con las estaciones.
// Fin del verano del norte ≈ 3/8 de año; fin del verano del sur ≈ 7/8 de año.
console.log('\n## 3. ¿Hay líneas que cambian de hemisferio con las estaciones?');
const sVeranoN = Math.round((3 / 8) * muestras);
const sVeranoS = Math.round((7 / 8) * muestras);
console.log('Una línea «sigue al verano» en un año si a finales del verano del norte está al norte del ecuador');
console.log('y a finales del verano del sur está al sur. «Va al revés» si hace lo contrario.');
console.log('   Y   sigue al verano todos los años   algún año   va al revés todos los años   nunca cruza el ecuador');
for (const Y of [1, 2, 3, 5, 10].filter((y) => y <= anios)) {
  let todos = 0, alguno = 0, alReves = 0, nuncaCruza = 0;
  for (let i = 0; i < N; i++) {
    let sigue = 0, reves = 0;
    for (let a = anios - Y; a < anios; a++) {
      const ln = lat(i, a * muestras + sVeranoN);
      const ls = lat(i, a * muestras + sVeranoS);
      if (ln > 0 && ls < 0) sigue++;
      if (ln < 0 && ls > 0) reves++;
    }
    if (sigue === Y) todos++;
    if (sigue > 0) alguno++;
    if (reves === Y) alReves++;
    let positivo = false, negativo = false;
    for (let s = S - 1 - Y * muestras; s < S; s++) { if (lat(i, s) > 0) positivo = true; else negativo = true; }
    if (!(positivo && negativo)) nuncaCruza++;
  }
  console.log(`${String(Y).padStart(4)} ${pct(todos / N).padStart(26)} ${pct(alguno / N).padStart(15)} ${pct(alReves / N).padStart(24)} ${pct(nuncaCruza / N).padStart(26)}`);
}

// 4. Travesías de los trópicos: de fuera por el norte a fuera por el sur, o al revés.
console.log('\n## 4. ¿Hay líneas que atraviesan la zona tropical de un lado a otro? ¿Cuánto tardan?');
const duraciones = [];   // días dentro de los trópicos en cada travesía completa
let conTravesia = 0, travesias = 0, entradasYSalidas = 0;
const porLinea = new Int32Array(N);
for (let i = 0; i < N; i++) {
  let fuera = null;      // última zona exterior visitada
  let dentro = 0;        // anotaciones seguidas dentro de los trópicos
  for (let s = 0; s < S; s++) {
    const z = zona(lat(i, s));
    if (z === 'E') { dentro++; continue; }
    if (fuera !== null && z !== fuera) { duraciones.push(dentro * diasPorMuestra); porLinea[i]++; travesias++; }
    else if (fuera !== null && dentro > 0) entradasYSalidas++;
    fuera = z;
    dentro = 0;
  }
  if (porLinea[i] > 0) conTravesia++;
}
console.log(`Organismos cuya línea ha atravesado los trópicos al menos una vez en ${anios} años: ${pct(conTravesia / N)}.`);
if (travesias > 0) {
  const q = cuantiles(duraciones);
  const directas = duraciones.filter((d) => d === 0).length;
  console.log(`Travesías por línea (entre las que tienen alguna): media ${f(travesias / conTravesia)}; máximo ${Math.max(...porLinea)}.`);
  console.log(`Tiempo dentro de los trópicos en cada travesía (días): p10 ${f(q[0])}, p25 ${f(q[1])}, mediana ${f(q[2])}, p75 ${f(q[3])}, p90 ${f(q[4])}.`);
  console.log(`Travesías «de un salto» (de un lado al otro entre dos anotaciones, ${f(diasPorMuestra)} días): ${pct(directas / travesias)}.`);
}
console.log(`Entradas a los trópicos que acabaron saliendo por el mismo lado: ${entradasYSalidas} (por ${travesias} travesías completas).`);

// 5. ¿Se parecen los genes de unas y otras?
console.log('\n## 5. Genes de los vivos según lo que hizo su línea en el último año');
const grupos = { 'siempre entre trópicos': [], 'siempre fuera': [], 'entra y sale de los trópicos': [], 'cambió de hemisferio': [] };
for (let i = 0; i < N; i++) {
  let todoE = true, nadaE = true, positivo = false, negativo = false;
  for (let s = S - 1 - muestras; s < S; s++) {
    const l = lat(i, s);
    if (zona(l) === 'E') nadaE = false; else todoE = false;
    if (l > 0) positivo = true; else negativo = true;
  }
  if (positivo && negativo) grupos['cambió de hemisferio'].push(i);
  if (todoE) grupos['siempre entre trópicos'].push(i);
  else if (nadaE) grupos['siempre fuera'].push(i);
  else grupos['entra y sale de los trópicos'].push(i);
}
const mediana = (indices, campo) => {
  if (indices.length === 0) return NaN;
  const o = Float64Array.from(indices, (i) => mundo[campo][i]).sort();
  return o[o.length >> 1];
};
console.log('grupo                              organismos   velocidad   capacidad   umbral   reserva al nacer   (medianas)');
for (const [nombre, indices] of Object.entries(grupos)) {
  console.log(`${nombre.padEnd(34)} ${pct(indices.length / N).padStart(10)} ${f(mediana(indices, 'vel')).padStart(11)} ${f(mediana(indices, 'cap')).padStart(11)} ${f(mediana(indices, 'umbral')).padStart(8)} ${f(mediana(indices, 'reserva')).padStart(18)}`);
}
console.log('(«cambió de hemisferio» se solapa con los otros grupos.)');
