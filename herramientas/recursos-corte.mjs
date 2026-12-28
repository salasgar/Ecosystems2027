// Experimento 29: ¿depende lo que se concluye del corte de 0,1 con el que se separan los grupos?
// Cuentas POSTERIORES A LOS DATOS (las propuso la revisión de las conclusiones, 2026-12-28). No
// cambian ningún veredicto: el criterio de la ficha sigue siendo el de 0,1.
//
// Desde la raíz del repositorio:
//   node herramientas/recursos-corte.mjs --extraer /tmp/eco-cola/exp29-crudos
//       saca de los mundos del final (.eco, que no están en git) lo que hace falta y lo deja en
//       resultados/organismos-final.bin.gz: casilla, aptitudes y testigo de cada organismo.
//   node herramientas/recursos-corte.mjs --seguir /tmp/eco-cola/exp29-crudos SERIE
//       sigue 2 años los ocho mundos de esa serie y deja los grupos cada medio año en
//       resultados/seguimiento-SERIE.csv. Es lo único que necesita los .eco.
//   node herramientas/recursos-corte.mjs
//       escribe resultados/corte-de-grupos.md con lo anterior y con medidas.tar.gz.
//
// organismos-final.bin.gz: una línea de JSON con la lista de mundos (serie, semilla, N, columnas y filas) y
// después, mundo a mundo, cinco cifras de 16 bits por organismo: casilla, aptitud 1, aptitud 2,
// testigo 1 y testigo 2 (de 0 a 65535; la tercera es lo que falta hasta 1).

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { gunzipSync, gzipSync } from 'node:zlib';
import { buscarGrupos } from './recursos-grupos.mjs';

const CARPETA = fileURLToPath(new URL('../experimentos/29-recursos-que-se-agotan/', import.meta.url));
const R = `${CARPETA}resultados/`;
const HUECOS = [0.06, 0.075, 0.1, 0.125];
const plan = JSON.parse(readFileSync(`${CARPETA}series.json`, 'utf8')).series;
const num = (v, d = 2) => v.toFixed(d).replace('.', ',').replace('-', '−');
const media = (v) => v.reduce((a, x) => a + x, 0) / v.length;
const grandes = (g, N) => g.lista.filter((x) => x.n >= 0.1 * N);
const [modo, crudos, laSerie] = process.argv.slice(2);

async function abrir(serie, semilla) {
  const { cargarSimulacion } = await import('../js/motor/serializar.js');
  const b = readFileSync(`${crudos}/${serie}-${semilla}.eco`);
  return cargarSimulacion(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)).mundo;
}

if (modo === '--extraer') {
  const mundos = [];
  const trozos = [];
  for (const { serie, semillas } of plan) for (const semilla of semillas) {
    const m = await abrir(serie, semilla);
    const { K, aptitud, testigo } = m.recursos;
    if (K !== 3 || m.celda.length > 65536) throw new Error('No cabe en este formato');
    const v = new Uint16Array(5 * m.N);
    for (let i = 0; i < m.N; i++) v.set([m.celda[i], ...[aptitud[3 * i], aptitud[3 * i + 1], testigo[3 * i], testigo[3 * i + 1]].map((x) => Math.round(65535 * x))], 5 * i);
    mundos.push({ serie, semilla, N: m.N, n: m.n, m: m.m });
    trozos.push(Buffer.from(v.buffer));
  }
  const z = gzipSync(Buffer.concat([Buffer.from(`${JSON.stringify(mundos)}\n`), ...trozos]), { level: 9 });
  writeFileSync(`${R}organismos-final.bin.gz`, z);
  console.log(`${mundos.length} mundos, ${z.length} bytes`);
} else if (modo === '--seguir') {
  const { avanzar } = await import('../js/motor/ciclo.js');
  const filas = ['semilla;anios;hueco;grupos;gruposTestigo'];
  const inicio = Date.now();
  for (const semilla of plan.find((s) => s.serie === laSerie).semillas) {
    const m = await abrir(laSerie, semilla);
    const medio = Math.round((m.p.diasPorAnio * m.p.ciclosPorDia) / 2);
    for (let s = 1; s <= 4; s++) {
      avanzar(m, medio);
      for (const h of [0.075, 0.1]) filas.push([semilla, s / 2, h, ...[m.recursos.aptitud, m.recursos.testigo].map((v) => grandes(buscarGrupos(v, m.N, 3, h), m.N).length)].join(';').replaceAll('.', ','));
    }
    console.error(semilla, Math.round((Date.now() - inicio) / 1000), 's');
    writeFileSync(`${R}seguimiento-${laSerie}.csv`, `${filas.join('\n')}\n`);
  }
} else {
  const b = gunzipSync(readFileSync(`${R}organismos-final.bin.gz`));
  const fin = b.indexOf(10);
  const mundos = JSON.parse(b.toString('utf8', 0, fin));
  let p = fin + 1;
  for (const w of mundos) {
    const v = new Uint16Array(b.buffer.slice(b.byteOffset + p, b.byteOffset + p + 10 * w.N));
    p += 10 * w.N;
    w.celda = new Uint16Array(w.N); w.apt = new Float64Array(3 * w.N); w.tes = new Float64Array(3 * w.N);
    for (let i = 0; i < w.N; i++) {
      const [c, a, d, e, f] = v.subarray(5 * i, 5 * i + 5);
      w.celda[i] = c;
      w.apt.set([a / 65535, d / 65535, Math.max(0, 1 - (a + d) / 65535)], 3 * i);
      w.tes.set([e / 65535, f / 65535, Math.max(0, 1 - (e + f) / 65535)], 3 * i);
    }
  }
  const de = (serie) => mundos.filter((w) => w.serie === serie);
  const T = ['# Experimento 29: ¿depende del corte con el que se separan los grupos?', '',
    'Lo escribe `herramientas/recursos-corte.mjs`. Son cuentas **posteriores a los datos**, propuestas por la revisión de las conclusiones: no cambian ningún veredicto. El criterio fijado antes de la tanda separa los grupos con un hueco de 0,1.', '',
    '## Grupos del 10 % o más al acabar, con cuatro huecos', '', 'Una cifra por semilla. Entre paréntesis, los del reparto testigo, que muta igual y no hace nada.', '',
    `| Serie | ${HUECOS.map((h) => `${num(h, h * 100 % 1 ? 3 : 2)}${h === 0.1 ? ' (el fijado)' : ''}`).join(' | ')} |`, '|---|---|---|---|---|'];
  for (const { serie } of plan) {
    T.push(`| \`${serie}\` | ${HUECOS.map((h) => { const [a, t] = ['apt', 'tes'].map((c) => de(serie).map((w) => { const g = buscarGrupos(w[c], w.N, 3, h); if (c === 'apt' && h === 0.075) w.fino = g; if (c === 'apt' && h === 0.1) w.fijado = g; return grandes(g, w.N).length; }).join('')); return `${a} (${t})`; }).join(' | ')} |`);
  }

  T.push('', '## De qué viven los grupos que salen con el hueco de 0,075', '',
    'Un grupo «de dos recursos» tiene de media al menos 0,25 en dos aptitudes y menos de 0,15 en la tercera. En la última columna, la parte de los organismos de esos grupos que, uno a uno, cumple lo mismo: si fueran una mezcla de especialistas, sería pequeña.', '',
    '| Serie | Semillas con tres grupos | Grupos | De dos recursos | Organismos de esos grupos que viven de dos | Parte de la población que queda suelta | Centros, semilla a semilla |', '|---|---|---|---|---|---|---|');
  const dos = (c) => { const o = [...c].sort((a, d) => d - a); return o[1] >= 0.25 && o[2] < 0.15; };
  for (const serie of ['radio1-s2', 'radio1-s2.25', 's1.2', 'completo']) {
    let total = 0, deDos = 0, org = 0, orgDos = 0;
    const sueltos = [];
    const W = de(serie);
    const centros = W.map((w) => {
      const g = grandes(w.fino, w.N);
      sueltos.push(w.fino.de.filter((x) => x < 0).length / w.N);
      g.forEach((x, q) => {
        total++;
        if (!dos(x.centro)) return;
        deDos++;
        for (let i = 0; i < w.N; i++) if (w.fino.de[i] === q) { org++; if (dos(w.apt.subarray(3 * i, 3 * i + 3))) orgDos++; }
      });
      return g.map((x) => `(${x.centro.map((c) => num(c)).join('; ')}) ${Math.round((100 * x.n) / w.N)} %`).join(' ');
    });
    T.push(`| \`${serie}\` | ${W.filter((w) => grandes(w.fino, w.N).length === 3).length} de 8 | ${total} | ${deDos} | ${org ? `${Math.round((100 * orgDos) / org)} %` : '–'} | ${num(100 * media(sueltos), 1)} % | ${serie === 'completo' ? '–' : centros.join('<br>')} |`);
  }

  T.push('', '## ¿Siguen ahí?', '', 'Los ocho mundos del final de cada serie, seguidos 2 años más sin tocar nada y mirados cada medio año: 32 muestras por serie. No se ha probado si estos grupos vuelven al enrarecerlos.', '',
    '| Serie | Hueco | Muestras con dos grupos o más | Con tres | Testigo: con dos o más |', '|---|---|---|---|---|');
  for (const serie of ['radio1-s2', 'radio1-s2.25']) {
    if (!existsSync(`${R}seguimiento-${serie}.csv`)) continue;
    const f = readFileSync(`${R}seguimiento-${serie}.csv`, 'utf8').trim().split('\n').slice(1).map((l) => l.replaceAll(',', '.').split(';').map(Number));
    for (const h of [0.075, 0.1]) { const g = f.filter((r) => r[2] === h); T.push(`| \`${serie}\` | ${num(h, 3)} | ${g.filter((r) => r[3] >= 2).length} de ${g.length} | ${g.filter((r) => r[3] === 3).length} | ${g.filter((r) => r[4] >= 2).length} |`); }
  }

  T.push('', '## `completo`, organismo a organismo', '');
  const dieta = [], vecinos = new Map([[1, [0, 0]], [2, [0, 0]], [3, [0, 0]]]);
  const gruposDe = (w) => { const v = new Int8Array(w.n * w.m).fill(-1); for (let i = 0; i < w.N; i++) { const a = w.apt.subarray(3 * i, 3 * i + 3); v[w.celda[i]] = a.indexOf(Math.max(...a)); } return v; };
  for (const w of de('completo')) {
    const c = [];
    for (let i = 0; i < w.N; i++) { const a = Array.from(w.apt.subarray(3 * i, 3 * i + 3), (x) => x ** 1.5); c.push(Math.max(...a) / (a[0] + a[1] + a[2])); }
    dieta.push(media(c));
    const v = gruposDe(w);
    for (let y = 0; y < w.m; y++) for (let x = 0; x < w.n; x++) {
      const yo = v[y * w.n + x];
      if (yo < 0) continue;
      for (const [d, cuenta] of vecinos) for (let dy = -d; dy <= d; dy++) for (let dx = -d; dx <= d; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== d || y + dy < 0 || y + dy >= w.m) continue;
        const otro = v[(y + dy) * w.n + ((x + dx + w.n) % w.n)];
        if (otro >= 0) { cuenta[1]++; if (otro === yo) cuenta[0]++; }
      }
    }
  }
  T.push(`- Parte de la comida que sale del recurso principal, calculada con las aptitudes de cada organismo y las mismas existencias de los tres recursos: ${num(media(dieta), 3)} de media (de ${num(Math.min(...dieta), 3)} a ${num(Math.max(...dieta), 3)} entre semillas).`,
    `- Vecinos con el mismo recurso principal: ${[...vecinos].map(([d, [a, n]]) => `${num((100 * a) / n, 0)} % a ${d} casilla${d > 1 ? 's' : ''}`).join(', ')}. Por azar sería un 33 %.`);
  writeFileSync(`${R}corte-de-grupos.md`, `${T.join('\n')}\n`);
  console.log(T.join('\n'));
}
