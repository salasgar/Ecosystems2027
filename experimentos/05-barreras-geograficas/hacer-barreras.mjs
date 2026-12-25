// Genera las cuadrículas de barreras del experimento 5: paredes de una casilla de grosor
// que parten el tablero en regiones casi iguales, con huecos de una casilla.
//
//   node experimentos/05-barreras-geograficas/hacer-barreras.mjs                  las del experimento
//   node experimentos/05-barreras-geograficas/hacer-barreras.mjs --columnas 228 --filas 164 \
//        --lados 32,16,8 --huecos 4,8,16 --semillas 1,2,3 --carpeta <carpeta>     otras
//
// Reglas (Juan Luis, 2026-12-25):
//   - los huecos son un tanto por ciento de todas las casillas de pared, repartidos al azar;
//   - desde cualquier región se puede llegar a cualquier otra, aunque sea dando un rodeo.
//
// Cómo se cumple la segunda: primero se abre un hueco en los lados justos para unir todas las
// regiones (un árbol elegido al azar) y los demás huecos se reparten al azar entre las casillas
// de pared que quedan. Si el porcentaje no da ni para el árbol, esa cuadrícula no se puede
// hacer: se avisa y se salta. Los cruces de paredes no se abren nunca.
//
// Escribe <carpeta>/r<lado>-h<hueco>-s<semilla>.txt en el formato de barreras.txt. La semilla es
// la de la simulación con que se usa: cada semilla tiene su propio reparto de huecos.

import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { crearAzar, uniforme } from '../../js/motor/azar.js';
import { barrerasATexto } from '../../js/motor/barreras.js';

/** Posiciones de las paredes: `n` casillas en round(n / lado) partes casi iguales. */
function cortes(n, lado) {
  const partes = Math.max(1, Math.round(n / lado));
  return Array.from({ length: partes }, (_, k) => Math.floor((k * n) / partes));
}

/**
 * Región de cada casilla según la cuadrícula: 0..R−1, o −1 si es sitio de pared (tenga hueco o
 * no). Sirve también para medir por regiones un tablero sin barreras.
 * Hay pared en la columna 0 (el tablero da la vuelta) pero no en la fila 0 (es un polo).
 */
export function regionesDeCuadricula(n, m, lado) {
  const cs = cortes(n, lado);
  const fs = cortes(m, lado);
  const de = (lista, v) => { let k = 0; while (k + 1 < lista.length && lista[k + 1] <= v) k++; return k; };
  const region = new Int32Array(n * m);
  for (let f = 0; f < m; f++) {
    for (let c = 0; c < n; c++) {
      // Con una sola columna de regiones no hay paredes verticales.
      const enV = cs.length > 1 && cs.includes(c);
      const enH = f > 0 && fs.includes(f);
      region[f * n + c] = enV || enH ? -1 : de(fs, f) * cs.length + de(cs, c);
    }
  }
  return { region, total: cs.length * fs.length };
}

/**
 * Cuadrícula de `lado` con el `hueco` % de las casillas de pared abiertas. Devuelve
 * { barrera, paredes, huecos, regiones } o null si no hay huecos suficientes para unirlas.
 */
export function cuadricula(n, m, lado, hueco, semilla) {
  const { region, total } = regionesDeCuadricula(n, m, lado);
  const azar = crearAzar((semilla * 1000003 + lado * 1009 + Math.round(hueco * 10)) >>> 0);
  const barajar = (v) => {
    for (let i = v.length - 1; i > 0; i--) {
      const j = Math.floor(uniforme(azar) * (i + 1));
      [v[i], v[j]] = [v[j], v[i]];
    }
    return v;
  };
  const barrera = new Uint8Array(n * m);
  let paredes = 0;
  const lados = new Map(); // «a-b» → casillas de pared entre las regiones a y b
  for (let f = 0; f < m; f++) {
    for (let c = 0; c < n; c++) {
      const k = f * n + c;
      if (region[k] >= 0) continue;
      barrera[k] = 1;
      paredes++;
      const o = region[f * n + (c === 0 ? n - 1 : c - 1)];
      const e = region[f * n + (c === n - 1 ? 0 : c + 1)];
      const s = f > 0 ? region[k - n] : -1;
      const i = f < m - 1 ? region[k + n] : -1;
      const par = o >= 0 && e >= 0 ? [o, e] : s >= 0 && i >= 0 ? [s, i] : null; // null: es un cruce
      if (!par || par[0] === par[1]) continue;
      const clave = `${Math.min(...par)}-${Math.max(...par)}`;
      if (!lados.has(clave)) lados.set(clave, []);
      lados.get(clave).push(k);
    }
  }
  const huecos = Math.round((paredes * hueco) / 100);
  if (huecos < total - 1) return null;

  const padre = Int32Array.from({ length: total }, (_, r) => r);
  const raiz = (r) => { while (padre[r] !== r) r = padre[r]; return r; };
  let abiertos = 0;
  const abrir = (k) => { barrera[k] = 0; abiertos++; };
  for (const clave of barajar([...lados.keys()])) {
    const [a, b] = clave.split('-').map(Number);
    if (raiz(a) === raiz(b)) continue;
    padre[raiz(a)] = raiz(b);
    const casillas = lados.get(clave);
    abrir(casillas[Math.floor(uniforme(azar) * casillas.length)]);
  }
  const resto = barajar([...lados.values()].flat().filter((k) => barrera[k] === 1));
  while (abiertos < huecos) abrir(resto.pop());
  if (!unSoloEcosistema(n, m, barrera)) throw new Error('La cuadrícula ha quedado partida.');
  return { barrera, paredes, huecos, regiones: total };
}

/** ¿Se llega de cualquier casilla libre a cualquier otra pasando solo por los lados (como con las dos opciones en «no»)? */
export function unSoloEcosistema(n, m, barrera) {
  const visto = Uint8Array.from(barrera);
  const inicio = barrera.indexOf(0);
  if (inicio < 0) return false;
  const pila = [inicio];
  visto[inicio] = 1;
  while (pila.length > 0) {
    const k = pila.pop();
    const c = k % n;
    const f = (k - c) / n;
    const vecinas = [f * n + ((c + 1) % n), f * n + ((c + n - 1) % n)];
    if (f > 0) vecinas.push(k - n);
    if (f < m - 1) vecinas.push(k + n);
    for (const v of vecinas) if (visto[v] === 0) { visto[v] = 1; pila.push(v); }
  }
  return visto.every((v) => v === 1);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const o = { columnas: '128', filas: '64', lados: '32,16,8', huecos: '4,8,16', semillas: '1,2,3,4,5,6',
    carpeta: fileURLToPath(new URL('barreras/', import.meta.url)) };
  for (let i = 2; i < process.argv.length; i += 2) {
    const clave = process.argv[i].replace(/^--/, '');
    if (!(clave in o) || process.argv[i + 1] === undefined) { console.error(`Argumento no reconocido: ${process.argv[i]}`); process.exit(1); }
    o[clave] = process.argv[i + 1];
  }
  const lista = (t) => t.split(',').map(Number);
  const n = Number(o.columnas);
  const m = Number(o.filas);
  mkdirSync(o.carpeta, { recursive: true });
  console.log('lado\thueco %\tsemilla\tregiones\tparedes\thuecos\tbarreras');
  for (const lado of lista(o.lados)) {
    for (const hueco of lista(o.huecos)) {
      for (const semilla of lista(o.semillas)) {
        const q = cuadricula(n, m, lado, hueco, semilla);
        if (!q) {
          console.log(`${lado}\t${hueco}\t—\tno se puede: no hay huecos bastantes para unir todas las regiones`);
          break;
        }
        const nombre = `r${String(lado).padStart(2, '0')}-h${String(hueco).padStart(2, '0')}-s${semilla}.txt`;
        writeFileSync(`${o.carpeta.replace(/\/$/, '')}/${nombre}`, barrerasATexto({ n, m, barrera: q.barrera }));
        console.log([lado, hueco, semilla, q.regiones, q.paredes, q.huecos, q.paredes - q.huecos].join('\t'));
      }
    }
  }
}
