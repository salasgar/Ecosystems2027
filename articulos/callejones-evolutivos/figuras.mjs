// Figuras del artículo, en SVG, a partir de los JSON de datos/ (los escribe
// herramientas/analizar-genealogia.mjs). Las usa generar.mjs.
import { readFileSync } from 'node:fs';
import { nivelDe, posicionDe, tablaDeCodigo, letrasDeTexto } from '../../js/motor/cromosoma.js';

const aqui = new URL('./datos/', import.meta.url);
export const leer = (n) => JSON.parse(readFileSync(new URL(`${n}.json`, aqui), 'utf8'));
export const es = (v, d = 1) => v.toFixed(d).replace('.', ',');
const ANCHO = 1200;

/** Árbol genealógico: el tiempo hacia la derecha; cada rama, del color de su forma de vida. */
export function arbol(d, { alto = 560, desde = 0 } = {}) {
  const niveles = d.arbol.filter((l) => l.a >= desde); // del final hacia atrás
  const fin = niveles[0].a;
  const x = (a) => 20 + ((a - desde) / (fin - desde)) * (ANCHO - 60);
  // Orden de las hojas: recorrido del árbol desde la raíz, para que las ramas no se crucen.
  const hijos = niveles.map(() => new Map());
  for (let k = 0; k < niveles.length - 1; k++) for (const [i, , q] of niveles[k].nodos) if (q >= 0) hijos[k + 1].set(q, [...(hijos[k + 1].get(q) ?? []), i]);
  const y = niveles.map(() => new Map());
  let hoja = 0;
  const colocar = (k, i) => {
    if (k === 0) { y[0].set(i, hoja++); return y[0].get(i); }
    const v = (hijos[k].get(i) ?? []).map((h) => colocar(k - 1, h));
    const m = v.length ? (Math.min(...v) + Math.max(...v)) / 2 : hoja;
    y[k].set(i, m);
    return m;
  };
  const ult = niveles.length - 1;
  for (const [i] of niveles[ult].nodos) colocar(ult, i);
  const Y = (v) => 24 + (v / Math.max(1, hoja - 1)) * (alto - 70);
  const color = ([, c, , q]) => (c === 0 ? 'caz' : q === d.original ? 'ori' : q >= 0 ? 'nue' : 'nada');
  const trazos = { ori: '', nue: '', caz: '', nada: '' };
  for (let k = 0; k < ult; k++) {
    for (const n of niveles[k].nodos) {
      if (n[2] < 0 || !y[k + 1].has(n[2])) continue;
      const x1 = x(niveles[k].a), x0 = x(niveles[k + 1].a), a = Y(y[k].get(n[0])), b = Y(y[k + 1].get(n[2]));
      trazos[color(n)] += Math.abs(a - b) < 0.05 ? `M${x0.toFixed(1)} ${b.toFixed(1)}H${x1.toFixed(1)}` : `M${x0.toFixed(1)} ${b.toFixed(1)}V${a.toFixed(1)}H${x1.toFixed(1)}`;
    }
  }
  let ejes = '';
  for (let a = Math.ceil(desde / 2) * 2; a <= fin + 0.01; a += 2) ejes += `<text x="${(a >= fin - 0.5 ? ANCHO - 2 : a <= desde ? 2 : x(a)).toFixed(0)}" y="${alto - 8}" text-anchor="${a <= desde ? 'start' : a >= fin - 0.5 ? 'end' : 'middle'}"${a % 4 ? ' class="menor"' : ''}>año ${a}</text>`;
  return { x, y: Y, svg: (extra = '', texto = '') => `<svg viewBox="0 0 ${ANCHO} ${alto}" role="img" aria-label="${texto}"><g class="ejes">${ejes}</g>${Object.entries(trazos).map(([k, t]) => `<path class="r-${k}" d="${t}"/>`).join('')}${extra}</svg>` };
}

/** Áreas apiladas: de qué vive la población a lo largo del tiempo. */
export function areas(d, titulo, { alto = 250, ancho = 560, hasta = 20 } = {}) {
  const s = d.serie.filter((m) => m.N >= 1000);
  const x = (a) => 44 + (a / hasta) * (ancho - 56), y = (v) => alto - 28 - v * (alto - 50);
  const capas = [['ori', (m) => m.p[0] / m.N], ['nue', (m) => m.p[1] / m.N], ['caz', (m) => m.c[0] / m.N]];
  let base = s.map(() => 0), g = '';
  for (const [k, f] of capas) {
    const arriba = s.map((m, i) => base[i] + f(m));
    g += `<path class="a-${k}" d="M${s.map((m, i) => `${x(m.a).toFixed(1)} ${y(arriba[i]).toFixed(1)}`).join('L')}L${s.map((m, i) => `${x(m.a).toFixed(1)} ${y(base[i]).toFixed(1)}`).reverse().join('L')}Z"/>`;
    base = arriba;
  }
  const guias = [0, 0.5, 1].map((v) => `<path class="guia" d="M44 ${y(v)}H${ancho - 12}"/><text x="38" y="${y(v) + 4}" text-anchor="end">${100 * v} %</text>`).join('');
  const anios = [0, 5, 10, 15, 20].filter((a) => a <= hasta).map((a) => `<text x="${x(a)}" y="${alto - 8}" text-anchor="middle">${a}</text>`).join('');
  return `<figure><figcaption>${titulo}</figcaption><svg viewBox="0 0 ${ancho} ${alto}" role="img" aria-label="${titulo.replace(/<[^>]+>/g, '')}">${g}${guias}${anios}</svg></figure>`;
}

/** Un cromosoma como tira de letras, con debajo la huella de cada gen. */
export function cromosoma(texto, semillaCodigo = 0) {
  const v = letrasDeTexto(texto), L = v.length, tabla = tablaDeCodigo(semillaCodigo);
  const genes = [['foto', 'fotosintesis', 'fotosíntesis'], ['ata', 'ataque', 'ataque'], ['def', 'defensa', 'defensa'], ['rep', 'reproduccion', 'reproducción']];
  const quien = Array.from({ length: L }, () => []);
  const filas = genes.map(([c, cap, nombre]) => {
    const q = posicionDe(v, 0, L, tabla[cap]);
    if (q < 0) return `<div class="gen"><b>${nombre}</b><span class="tira">${'<i></i>'.repeat(L)}</span><em>no lo tiene</em></div>`;
    const m = Array(L).fill('');
    for (let k = 0; k < 17; k++) { const p = (q + k) % L; m[p] = v[p] === tabla[cap][k] ? c : 'falla'; if (v[p] === tabla[cap][k]) quien[p].push(c); }
    return `<div class="gen"><b>${nombre}</b><span class="tira">${m.map((x) => `<i class="${x}"></i>`).join('')}</span><em>nivel ${es(nivelDe(v, 0, L, tabla[cap]))}</em></div>`;
  });
  return `<div class="crom" style="--L:${L}"><div class="gen letras"><b></b><span class="tira">${[...texto].map((x) => `<i>${x}</i>`).join('')}</span><em></em></div>${filas.join('')}</div>`;
}

/** Probabilidad de volver a la luz según lo que lleva cazando el linaje. */
export function puerta(series, { alto = 400, ancho = 760 } = {}) {
  const X = [0, 0.25, 0.5, 1, 2, 4], nombres = ['menos de 3 meses', '3 a 6 meses', '6 a 12 meses', '1 a 2 años', '2 a 4 años', 'más de 4 años'];
  const x = (k) => 128 + (k * (ancho - 230)) / 5, y = (p) => 20 + ((Math.log10(0.01) - Math.log10(p)) / 5) * (alto - 80);
  const guias = [1e-2, 1e-3, 1e-4, 1e-5, 1e-6].map((p) => `<path class="guia" d="M100 ${y(p).toFixed(1)}H${ancho - 90}"/><text x="94" y="${(y(p) + 4).toFixed(1)}" text-anchor="end">1 de ${String(Math.round(1 / p)).replace(/\B(?=(\d{3})+$)/g, '\u00a0')}</text>`).join('');
  const ejes = nombres.map((n, k) => `<text x="${x(k)}" y="${alto - 22}" text-anchor="middle">${n.split(' ').slice(0, -1).join(' ')}</text><text x="${x(k)}" y="${alto - 6}" text-anchor="middle">${n.split(' ').pop()}</text>`).join('');
  const lineas = series.map((s) => ({ ...s, pts: s.d.vueltas.map((v, k) => [k, v]).filter(([, v]) => v.n >= 100 && v.prob > 0) }));
  // Rótulos al final de cada línea, separados al menos 15 unidades si acaban en el mismo sitio.
  for (const s of lineas) { [s.kf] = s.pts[s.pts.length - 1]; s.yr = y(s.pts[s.pts.length - 1][1].prob) + 4; }
  const orden = [...lineas].sort((a, b) => a.kf - b.kf || a.yr - b.yr);
  for (let i = 1; i < orden.length; i++) if (orden[i].kf === orden[i - 1].kf) orden[i].yr = Math.max(orden[i].yr, orden[i - 1].yr + 15);
  const g = lineas.map(({ nombre, clase, pts, kf, yr }) => {
    return `<g class="${clase}"><path class="linea" d="M${pts.map(([k, v]) => `${x(k).toFixed(1)} ${y(v.prob).toFixed(1)}`).join('L')}"/>${pts.map(([k, v]) => `<circle cx="${x(k).toFixed(1)}" cy="${y(v.prob).toFixed(1)}" r="5"><title>${nombre}, ${nombres[X.indexOf(v.de)]}: ${es(100 * v.prob, 4)} % (${v.n} cazadores)</title></circle>`).join('')}<text class="halo" x="${(x(kf) + 10).toFixed(1)}" y="${(kf === 4 ? yr - 9 : yr).toFixed(1)}">${nombre}</text></g>`;
  }).join('');
  return `<svg viewBox="0 0 ${ancho} ${alto}" role="img" aria-label="Probabilidad de que una cría de cazador recupere la fotosíntesis con una mutación, según el tiempo que lleva cazando su linaje">${guias}${ejes}${g}</svg>`;
}

/** Máximo de cazadores en cada mundo: un punto por semilla, en escala logarítmica. */
export function maximos(grupos, { ancho = 760 } = {}) {
  const alto = 40 + grupos.length * 74;
  const x = (p) => 190 + ((Math.log10(p) + 3) / 2.8) * (ancho - 230); // 0,1 % a 63 %
  const guias = [0.001, 0.01, 0.1, 0.5].map((p) => `<path class="guia" d="M${x(p).toFixed(1)} 8V${alto - 26}"/><text x="${x(p).toFixed(1)}" y="${alto - 8}" text-anchor="middle">${es(100 * p, p < 0.01 ? 1 : 0)} %</text>`).join('');
  const g = grupos.map(({ nombre, detalle, puntos }, k) => {
    const y = 42 + k * 74;
    return `<text x="0" y="${y - 2}" class="fuerte">${nombre}</text><text x="0" y="${y + 16}">${detalle}</text>${[...puntos].sort((a, b) => a.d.maximoCazadores - b.d.maximoCazadores).map(({ s, d }, j) => `<circle class="${d.duradero ? 'caz' : 'vacio'}" cx="${x(Math.max(0.001, d.maximoCazadores)).toFixed(1)}" cy="${(y + ((j % 3) - 1) * 13).toFixed(1)}" r="7"><title>semilla ${s}: ${es(100 * d.maximoCazadores, 2)} %</title></circle>`).join('')}`;
  }).join('');
  return `<svg viewBox="0 0 ${ancho} ${alto}" role="img" aria-label="Máximo de cazadores alcanzado en cada mundo">${guias}${g}</svg>`;
}
