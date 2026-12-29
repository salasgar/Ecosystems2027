// Análisis del experimento 5 (barreras geográficas): una tanda de resultados de herramientas/regiones.mjs.
//
//   node experimentos/05-barreras-geograficas/analisis/analiza.mjs [--tanda 1]
//
// Lee resultados/tanda-N/control.csv(.gz) y las disposiciones rLL-hHH.csv, y escribe en la salida
// estándar, en Markdown, las tablas de «Resultados» de EXPERIMENTO.md. Las medidas y las
// comparaciones son las fijadas antes de correr («Qué se mide»):
//  - Cada disposición contra el control con la misma semilla y medido con las mismas regiones (el
//    control se midió con regiones de 32, 16 y 8): diferencia por semilla, media, intervalo del 95 %
//    (t de Student, 5 grados de libertad) y cuántas de las seis semillas van en el mismo sentido.
//    Solo se llama efecto a lo que va en el mismo sentido en las seis (prueba de los signos, p = 0,03).
//  - Estrategias (número efectivo) en el tablero y por región: media de las muestras de los últimos
//    10 años (año > 30), como regiones.mjs.
//  - Separación entre regiones: la de cada muestra de fin de año (1, 10, 20, 30 y el último). Lo del año 1 es
//    efecto de los fundadores; lo que crece del año 1 al 40, deriva.
//  - Año en que cada tipo baja del 0,1 % y no vuelve a superarlo (como anioDeBaja de regiones.mjs).
//  - Muertes por depredación por organismo y año.
// Lo marcado «exploratorio» no estaba en «Qué se mide».

import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const tanda = args.includes('--tanda') ? args[args.indexOf('--tanda') + 1] : '1';
const RES = join(DIR, '..', 'resultados', `tanda-${tanda}`);

const T_95_5 = 2.5706;          // t de Student, 95 % bilateral, 5 grados de libertad
const UMBRAL_TIPO = 0.001;
const ANIOS_FINALES = 10;
const PAZ = 0.1;                // muertes por depredación por organismo y año por debajo de las cuales hay «paz armada»
const TIPOS = ['planta', 'cazador', 'acorazado', 'mixto'];
const TESTIGOS = ['testVel', 'testCap', 'testUmbral', 'testReserva'];
const PAREJAS = [['vel', 'testVel'], ['cap', 'testCap'], ['umbral', 'testUmbral'], ['reserva', 'testReserva']];

// ---------------------------------------------------------------------------
// Utilidades
// ---------------------------------------------------------------------------

const numero = (s) => (s === '' || s === undefined ? NaN : Number(String(s).replace(',', '.')));
const cifra = (v, n = 2) => {
  if (!Number.isFinite(v)) return '—';
  const r = Math.abs(v) >= 1 ? v.toFixed(n) : Number(v.toPrecision(Math.max(1, n))).toString();
  return r.replace('.', ',').replace(/^-/, '−');
};
const conSigno = (v, n = 2) => (Number.isFinite(v) && v > 0 ? '+' : '') + cifra(v, n);
const media = (v) => { const b = v.filter(Number.isFinite); return b.length ? b.reduce((a, x) => a + x, 0) / b.length : NaN; };
const desviacion = (v) => {
  const b = v.filter(Number.isFinite);
  if (b.length < 2) return NaN;
  const m = media(b);
  return Math.sqrt(b.reduce((a, x) => a + (x - m) ** 2, 0) / (b.length - 1));
};
const esAnio = (fila, a) => Math.abs(fila.anio - a) < 1e-6;

/** Resumen de diferencias por semilla: media, semiancho del intervalo, signos y si es efecto (6 de 6). */
function resumenDiferencias(dif) {
  const b = dif.filter(Number.isFinite);
  const m = media(b);
  const semi = (T_95_5 * desviacion(b)) / Math.sqrt(b.length);
  const mas = b.filter((x) => x > 0).length;
  const menos = b.filter((x) => x < 0).length;
  return { m, semi, mas, menos, n: b.length, efecto: b.length === 6 && (mas === 6 || menos === 6) };
}

// ---------------------------------------------------------------------------
// Lectura
// ---------------------------------------------------------------------------

function leerCsv(ruta) {
  const crudo = ruta.endsWith('.gz') ? gunzipSync(readFileSync(ruta)) : readFileSync(ruta);
  const [cab, ...lineas] = crudo.toString('utf8').trim().split('\n');
  const col = cab.split(';');
  return lineas.map((l) => {
    const c = l.split(';');
    return Object.fromEntries(col.map((k, i) => [k, k === 'barreras' ? c[i] : numero(c[i])]));
  });
}

/** filas → Map(semilla → Map(lado → filas en orden)) */
function porSemillaYLado(filas) {
  const m = new Map();
  for (const f of filas) {
    if (!m.has(f.semilla)) m.set(f.semilla, new Map());
    const s = m.get(f.semilla);
    if (!s.has(f.lado)) s.set(f.lado, []);
    s.get(f.lado).push(f);
  }
  return m;
}

const rutaControl = ['control.csv', 'control.csv.gz'].map((a) => join(RES, a)).find(existsSync);
if (!rutaControl) { console.error(`No hay control en ${RES}`); process.exit(1); }
const control = porSemillaYLado(leerCsv(rutaControl));
const DISPOSICIONES = readdirSync(RES).filter((a) => /^r\d+-h\d+\.csv(\.gz)?$/.test(a)).sort().map((a) => a.replace(/\.csv(\.gz)?$/, ''));
const datos = new Map(DISPOSICIONES.map((d) => [d, porSemillaYLado(leerCsv(join(RES, `${d}.csv${existsSync(join(RES, `${d}.csv`)) ? '' : '.gz'}`)))]));
const SEMILLAS = [...control.keys()].sort((a, b) => a - b);
const ladoDe = (d) => Number(d.slice(1, 3));
const huecoDe = (d) => Number(d.slice(5, 7));
const primeraFila = [...control.values()][0].values().next().value[0];
const GENES = Object.keys(primeraFila).filter((k) => k.startsWith('sep_') && !k.startsWith('sep_test')).map((k) => k.slice(4));
const GENES_REPARTO = GENES.filter((g) => /^(ataque|defensa)/.test(g));
const ANIOS = Math.round(Math.max(...[...control.values()].flatMap((s) => [...s.values()].map((f) => f.at(-1).anio))));
const TRAMOS_ESTR = [[0, 1], [1, 5], [5, 10], [10, 20], [20, 30], [30, ANIOS]];
const ANIOS_DERIVA = [...[1, 10, 20, 30].filter((a) => a < ANIOS), ANIOS];

// ---------------------------------------------------------------------------
// Medidas de una simulación (las filas de una semilla con un lado)
// ---------------------------------------------------------------------------

function anioDeBaja(filas, tipo) {
  let ultimoAlto = -1;
  filas.forEach((f, k) => { if (f[`tipo_${tipo}`] >= UMBRAL_TIPO) ultimoAlto = k; });
  if (ultimoAlto === filas.length - 1) return Infinity; // no baja
  return filas[ultimoAlto + 1].anio;
}

/** Muertes por depredación por organismo y año entre los años a y b. */
function depredacion(filas, a, b) {
  let muertes = 0, orgAnios = 0;
  for (const f of filas) {
    if (f.anio <= a + 1e-9 || f.anio > b + 1e-9) continue;
    const diasPorAnio = f.dia / f.anio;
    muertes += f.muertesDepredacion;
    orgAnios += (f.organismos * f.diasIntervalo) / diasPorAnio;
  }
  return orgAnios > 0 ? muertes / orgAnios : NaN;
}

/** Primer año a partir del cual la depredación de cada año queda por debajo de PAZ muertes por organismo y año. */
function anioDePaz(filas) {
  let ultimoAlto = 0;
  for (let a = 1; a <= ANIOS; a++) if (depredacion(filas, a - 1, a) >= PAZ) ultimoAlto = a;
  return ultimoAlto;
}

function medidas(filas) {
  const finales = filas.filter((f) => f.anio > ANIOS - ANIOS_FINALES + 1e-9);
  const enAnio = (a) => filas.find((f) => esAnio(f, a));
  const m = {
    organismos: media(finales.map((f) => f.organismos)),
    minimo: Math.min(...filas.map((f) => f.organismos)),
    estrTablero: media(finales.map((f) => f.estrategiasTablero)),
    estrRegion: media(finales.map((f) => f.estrategiasRegion)),
    depTotal: depredacion(filas, 0, ANIOS),
    dep0a5: depredacion(filas, 0, 5),
    dep5a10: depredacion(filas, 5, 10),
    dep10a20: depredacion(filas, 10, 20),
    dep20a40: depredacion(filas, 20, ANIOS),
    A: media(finales.map((f) => f.A)),
    F: media(finales.map((f) => f.F)),
    D: media(finales.map((f) => f.D)),
    paz: anioDePaz(filas),
  };
  m.vecesTablero = m.estrTablero / m.estrRegion;
  for (const [a, b] of TRAMOS_ESTR) m[`estr${a}a${b}`] = media(filas.filter((f) => f.anio > a + 1e-9 && f.anio <= b + 1e-9).map((f) => f.estrategiasTablero));
  for (const a of ANIOS_DERIVA) {
    const f = enAnio(a);
    m[`testigos${a}`] = f ? f.sep_testMedia : NaN;
    for (const t of [...TESTIGOS, ...GENES]) m[`${t}${a}`] = f ? f[`sep_${t}`] : NaN;
  }
  m.crecimiento = m[`testigos${ANIOS}`] - m.testigos1;
  for (const t of TIPOS) m[`baja_${t}`] = anioDeBaja(filas, t);
  for (const [g, t] of PAREJAS) m[`genMenosTestigo_${g}`] = m[`${g}${ANIOS}`] - m[`${t}${ANIOS}`];
  for (const g of GENES_REPARTO) m[`repartoMenosTestigos_${g}`] = m[`${g}${ANIOS}`] - m[`testigos${ANIOS}`];
  return m;
}

const medControl = new Map(); // `${semilla} ${lado}` → medidas
for (const [s, lados] of control) for (const [lado, filas] of lados) medControl.set(`${s} ${lado}`, medidas(filas));
const medDisp = new Map(); // `${disp} ${semilla}` → medidas
for (const d of DISPOSICIONES) for (const [s, lados] of datos.get(d)) medDisp.set(`${d} ${s}`, medidas(lados.get(ladoDe(d))));

const dif = (d, clave) => SEMILLAS.map((s) => medDisp.get(`${d} ${s}`)[clave] - medControl.get(`${s} ${ladoDe(d)}`)[clave]);
const difEntre = (d1, d2, clave) => SEMILLAS.map((s) => medDisp.get(`${d1} ${s}`)[clave] - medDisp.get(`${d2} ${s}`)[clave]);
const valores = (d, clave) => SEMILLAS.map((s) => medDisp.get(`${d} ${s}`)[clave]);
const valoresControl = (lado, clave) => SEMILLAS.map((s) => medControl.get(`${s} ${lado}`)[clave]);

// ---------------------------------------------------------------------------
// Tablas
// ---------------------------------------------------------------------------

const salida = [];
const p = (t = '') => salida.push(t);
const LADOS = [...new Set(DISPOSICIONES.map(ladoDe))].sort((a, b) => b - a);
const nombreDisp = (d) => `Regiones de ${ladoDe(d)}, hueco ${huecoDe(d)} %`;

function celdaResumen(r, n = 2) {
  return `${conSigno(r.m, n)} ± ${cifra(r.semi, n)} | ${r.mas}+ ${r.menos}− | ${r.efecto ? '**sí**' : 'no'}`;
}

function tablaContraControl(titulo, clave, n = 2) {
  p(`### ${titulo}`);
  p();
  p('| Disposición | ' + SEMILLAS.map((s) => `s${s}`).join(' | ') + ' | Media ± IC 95 % | Signos | ¿Efecto? |');
  p('|---|' + SEMILLAS.map(() => '---:').join('|') + '|---:|:---:|:---:|');
  for (const d of DISPOSICIONES) {
    const v = dif(d, clave);
    p(`| ${nombreDisp(d)} | ${v.map((x) => conSigno(x, n)).join(' | ')} | ${celdaResumen(resumenDiferencias(v), n)} |`);
  }
  p();
}

p(`# Experimento 5, tanda ${tanda}: análisis`);
p();
p(`Generado por \`analisis/analiza.mjs --tanda ${tanda}\` a partir de \`resultados/tanda-${tanda}/\`. ${SEMILLAS.length} semillas, ${ANIOS} años, ${DISPOSICIONES.length} disposiciones más el control.`);
p('Diferencias: disposición menos control, con la misma semilla y medidas con las mismas regiones. «Signos»: semillas en que la diferencia es positiva y negativa. «¿Efecto?»: sí, si las seis van en el mismo sentido (prueba de los signos, p = 0,03).');
p();

// --- Extinciones
const extinciones = [...medDisp.entries(), ...medControl.entries()].filter(([, m]) => m.minimo === 0).map(([k]) => k);
p('## Extinciones');
p();
p(extinciones.length ? `Con extinción de la población: ${extinciones.join(', ')}.` : `Ninguna: en las ${(DISPOSICIONES.length + 1) * SEMILLAS.length} simulaciones la población llega viva al año ${ANIOS}.`);
p();

// --- Valores medios
p('## Valores medios (media de las seis semillas)');
p();
p(`| Tablero | Organismos (últimos ${ANIOS_FINALES} años) | Estrategias en el tablero | Estrategias por región | Separación de los testigos, año 1 | Año ${ANIOS} | Depredación por organismo y año |`);
p('|---|---:|---:|---:|---:|---:|---:|');
for (const lado of LADOS) {
  const c = (k) => media(valoresControl(lado, k));
  p(`| Sin barreras, regiones de ${lado} | ${cifra(c('organismos'), 0)} | ${cifra(c('estrTablero'))} | ${cifra(c('estrRegion'))} | ${cifra(c('testigos1'))} | ${cifra(c(`testigos${ANIOS}`))} | ${cifra(c('depTotal'), 3)} |`);
  for (const d of DISPOSICIONES.filter((x) => ladoDe(x) === lado)) {
    const v = (k) => media(valores(d, k));
    p(`| ${nombreDisp(d)} | ${cifra(v('organismos'), 0)} | ${cifra(v('estrTablero'))} | ${cifra(v('estrRegion'))} | ${cifra(v('testigos1'))} | ${cifra(v(`testigos${ANIOS}`))} | ${cifra(v('depTotal'), 3)} |`);
  }
}
p();
p('En el control, las estrategias en el tablero cambian un poco con el lado porque no cuentan los organismos que están en sitio de pared.');
p();

// --- Pregunta 1
p('## Pregunta 1: estabilidad');
p();
tablaContraControl(`Estrategias en el tablero, media de los últimos ${ANIOS_FINALES} años (medida principal)`, 'estrTablero');
tablaContraControl(`Estrategias por región, media de los últimos ${ANIOS_FINALES} años`, 'estrRegion');

tablaContraControl(`Cuántas veces más estrategias hay en el tablero que en una región, últimos ${ANIOS_FINALES} años (exploratorio)`, 'vecesTablero');

p('### Estrategias en el tablero, por tramos de años (exploratorio; media de las seis semillas)');
p();
p('| Tablero | ' + TRAMOS_ESTR.map(([a, b]) => `${a}-${b}`).join(' | ') + ' |');
p('|---|' + TRAMOS_ESTR.map(() => '---:').join('|') + '|');
p(`| Sin barreras | ${TRAMOS_ESTR.map(([a, b]) => cifra(media(valoresControl(LADOS[0], `estr${a}a${b}`)))).join(' | ')} |`);
for (const d of DISPOSICIONES) p(`| ${nombreDisp(d)} | ${TRAMOS_ESTR.map(([a, b]) => cifra(media(valores(d, `estr${a}a${b}`)))).join(' | ')} |`);
p();

p('### Año en que cada tipo baja del 0,1 % y no vuelve a superarlo');
p();
p('Media de las seis semillas; «—» si no baja en ninguna. Entre paréntesis, en cuántas no baja. Diferencias: en cuántas semillas baja más tarde (+) o antes (−) que en el control; no bajar cuenta como más tarde que cualquier año.');
p();
p('| Tablero | ' + TIPOS.join(' | ') + ' |');
p('|---|' + TIPOS.map(() => '---:').join('|') + '|');
const celdaBaja = (v) => {
  const fin = v.filter(Number.isFinite);
  const nunca = v.length - fin.length;
  return fin.length ? `${cifra(media(fin))}${nunca ? ` (${nunca})` : ''}` : '—';
};
p(`| Sin barreras | ${TIPOS.map((t) => celdaBaja(valoresControl(LADOS[0], `baja_${t}`))).join(' | ')} |`);
for (const d of DISPOSICIONES) {
  p(`| ${nombreDisp(d)} | ${TIPOS.map((t) => {
    const v = valores(d, `baja_${t}`);
    const c = valoresControl(ladoDe(d), `baja_${t}`);
    let mas = 0, menos = 0;
    v.forEach((x, i) => { if (x > c[i]) mas++; else if (x < c[i]) menos++; });
    return `${celdaBaja(v)} · ${mas}+ ${menos}−`;
  }).join(' | ')} |`);
}
p();

tablaContraControl('Muertes por depredación por organismo y año, años 0-40', 'depTotal', 3);
p('### Muertes por depredación por organismo y año, por tramos (exploratorio)');
p();
p('| Tablero | 0-5 | 5-10 | 10-20 | 20-40 |');
p('|---|---:|---:|---:|---:|');
const TRAMOS = ['dep0a5', 'dep5a10', 'dep10a20', 'dep20a40'];
p(`| Sin barreras | ${TRAMOS.map((k) => cifra(media(valoresControl(LADOS[0], k)), 3)).join(' | ')} |`);
for (const d of DISPOSICIONES) p(`| ${nombreDisp(d)} | ${TRAMOS.map((k) => cifra(media(valores(d, k)), 3)).join(' | ')} |`);
p();
tablaContraControl('Muertes por depredación por organismo y año, años 0-5 (exploratorio)', 'dep0a5', 3);
tablaContraControl(`Muertes por depredación por organismo y año, años 20-${ANIOS} (exploratorio)`, 'dep20a40', 3);
tablaContraControl(`Año de la paz armada: desde él, todos los años con menos de ${cifra(PAZ)} muertes por depredación por organismo (exploratorio)`, 'paz', 0);
p(`### Reparto medio A / F / D, últimos ${ANIOS_FINALES} años (exploratorio)`);
p();
p('| Tablero | A | F | D |');
p('|---|---:|---:|---:|');
p(`| Sin barreras | ${['A', 'F', 'D'].map((k) => cifra(media(valoresControl(LADOS[0], k)))).join(' | ')} |`);
for (const d of DISPOSICIONES) p(`| ${nombreDisp(d)} | ${['A', 'F', 'D'].map((k) => cifra(media(valores(d, k)))).join(' | ')} |`);
p();
tablaContraControl('Organismos, media de los últimos 10 años (exploratorio: cuánto sitio quitan las paredes)', 'organismos', 0);

// --- Pregunta 4
p('## Pregunta 4: deriva');
p();
tablaContraControl(`Separación de los testigos (media de los cuatro) en el año ${ANIOS} (medida principal)`, `testigos${ANIOS}`);
p('### Separación de los testigos por año (media de las seis semillas)');
p();
p('| Tablero | ' + ANIOS_DERIVA.map((a) => `Año ${a}`).join(' | ') + ' |');
p('|---|' + ANIOS_DERIVA.map(() => '---:').join('|') + '|');
for (const lado of LADOS) {
  p(`| Sin barreras, regiones de ${lado} | ${ANIOS_DERIVA.map((a) => cifra(media(valoresControl(lado, `testigos${a}`)))).join(' | ')} |`);
  for (const d of DISPOSICIONES.filter((x) => ladoDe(x) === lado)) p(`| ${nombreDisp(d)} | ${ANIOS_DERIVA.map((a) => cifra(media(valores(d, `testigos${a}`)))).join(' | ')} |`);
}
p();
tablaContraControl('Fundadores: separación de los testigos en el año 1', 'testigos1');
tablaContraControl(`Deriva: lo que crece la separación de los testigos del año 1 al ${ANIOS}`, 'crecimiento');
p(`### Crecimiento del año 1 al ${ANIOS}, sin restar el control (media ± IC 95 %, signos)`);
p();
p('| Tablero | Crecimiento | Signos |');
p('|---|---:|:---:|');
for (const lado of LADOS) {
  const r = resumenDiferencias(valoresControl(lado, 'crecimiento'));
  p(`| Sin barreras, regiones de ${lado} | ${conSigno(r.m)} ± ${cifra(r.semi)} | ${r.mas}+ ${r.menos}− |`);
  for (const d of DISPOSICIONES.filter((x) => ladoDe(x) === lado)) {
    const q = resumenDiferencias(valores(d, 'crecimiento'));
    p(`| ${nombreDisp(d)} | ${conSigno(q.m)} ± ${cifra(q.semi)} | ${q.mas}+ ${q.menos}− |`);
  }
}
p();

p(`### Genes de verdad frente a su testigo, año ${ANIOS}`);
p();
p('Separación del gen menos la de su testigo, en el mismo tablero (media ± IC 95 %, signos). Negativo: el gen se separa menos que su testigo, la selección lo sujeta.');
p();
p('| Tablero | ' + PAREJAS.map(([g]) => g).join(' | ') + ' |');
p('|---|' + PAREJAS.map(() => '---:').join('|') + '|');
const celdaGT = (v) => { const r = resumenDiferencias(v); return `${conSigno(r.m)} ± ${cifra(r.semi)} (${r.mas}+ ${r.menos}−)`; };
for (const lado of LADOS) {
  p(`| Sin barreras, regiones de ${lado} | ${PAREJAS.map(([g]) => celdaGT(valoresControl(lado, `genMenosTestigo_${g}`))).join(' | ')} |`);
  for (const d of DISPOSICIONES.filter((x) => ladoDe(x) === lado)) p(`| ${nombreDisp(d)} | ${PAREJAS.map(([g]) => celdaGT(valores(d, `genMenosTestigo_${g}`))).join(' | ')} |`);
}
p();
p(`### Genes del reparto frente a la media de los testigos, año ${ANIOS} (exploratorio)`);
p();
p('El ataque y la defensa no tienen testigo propio: se restan de la media de los cuatro que hay. Positivo: las regiones se diferencian más en ese gen que en los que no hacen nada (media ± IC 95 %, signos).');
p();
p('| Tablero | ' + GENES_REPARTO.join(' | ') + ' |');
p('|---|' + GENES_REPARTO.map(() => '---:').join('|') + '|');
for (const lado of LADOS) {
  p(`| Sin barreras, regiones de ${lado} | ${GENES_REPARTO.map((g) => celdaGT(valoresControl(lado, `repartoMenosTestigos_${g}`))).join(' | ')} |`);
  for (const d of DISPOSICIONES.filter((x) => ladoDe(x) === lado)) p(`| ${nombreDisp(d)} | ${GENES_REPARTO.map((g) => celdaGT(valores(d, `repartoMenosTestigos_${g}`))).join(' | ')} |`);
}
p();
p(`### Separación de los genes de verdad en el año ${ANIOS}, menos el control (media ± IC 95 %, signos)`);
p();
p('| Disposición | ' + GENES.join(' | ') + ' |');
p('|---|' + GENES.map(() => '---:').join('|') + '|');
for (const d of DISPOSICIONES) p(`| ${nombreDisp(d)} | ${GENES.map((g) => celdaGT(dif(d, `${g}${ANIOS}`))).join(' | ')} |`);
p();

// --- Preguntas 2 y 3
p('## Preguntas 2 y 3: huecos y tamaños');
p();
p('Diferencias entre dos disposiciones con la misma semilla (la primera menos la segunda): media ± IC 95 % y signos. Los huecos se comparan dentro de un mismo tamaño de región (limpio: la pared apenas cambia). Los tamaños, con el mismo hueco (mezcla aislar con quitar sitio).');
p();
const CLAVES = [['estrTablero', 'Estrategias en el tablero'], ['estrRegion', 'Estrategias por región'], [`testigos${ANIOS}`, `Testigos, año ${ANIOS}`], ['testigos1', 'Testigos, año 1'], ['crecimiento', 'Crecimiento 1→' + ANIOS], ['depTotal', 'Depredación'], ['organismos', 'Organismos']];
p('| Comparación | ' + CLAVES.map(([, t]) => t).join(' | ') + ' |');
p('|---|' + CLAVES.map(() => '---:').join('|') + '|');
const fila = (d1, d2) => {
  if (!datos.has(d1) || !datos.has(d2)) return;
  p(`| ${d1} − ${d2} | ${CLAVES.map(([k]) => {
    const r = resumenDiferencias(difEntre(d1, d2, k));
    const n = k === 'organismos' ? 0 : k === 'depTotal' ? 3 : 2;
    return `${conSigno(r.m, n)} ± ${cifra(r.semi, n)} (${r.mas}+ ${r.menos}−)`;
  }).join(' | ')} |`);
};
const antesDeComparar = salida.length;
const huecos = [...new Set(DISPOSICIONES.map(huecoDe))].sort((a, b) => a - b);
const id = (lado, h) => `r${String(lado).padStart(2, '0')}-h${String(h).padStart(2, '0')}`;
for (const lado of LADOS) {
  const hs = huecos.filter((h) => datos.has(id(lado, h)));
  for (let i = 0; i < hs.length; i++) for (let j = i + 1; j < hs.length; j++) fila(id(lado, hs[i]), id(lado, hs[j]));
}
for (const h of huecos) {
  const ls = LADOS.filter((l) => datos.has(id(l, h)));
  for (let i = 0; i < ls.length; i++) for (let j = i + 1; j < ls.length; j++) fila(id(ls[j], h), id(ls[i], h));
}
if (salida.length === antesDeComparar) p('Sin comparaciones: en esta tanda no hay dos disposiciones con el mismo tamaño de región ni con el mismo hueco.');
p();

// --- Regla de la segunda tanda
if (tanda === '1') {
  p('## Regla de la segunda tanda');
  p();
  p('Fijada de antemano: la disposición que más se aleja del control en estrategias en el tablero, la que más se aleja en separación de los testigos y, si es la misma, la segunda en separación. «Se aleja» = valor absoluto de la diferencia media.');
  p();
  const orden = (clave) => DISPOSICIONES.map((d) => [d, resumenDiferencias(dif(d, clave)).m]).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]));
  const porEstr = orden('estrTablero');
  const porSep = orden(`testigos${ANIOS}`);
  p(`- Estrategias en el tablero, de más a menos lejos: ${porEstr.map(([d, m]) => `${d} (${conSigno(m)})`).join(', ')}.`);
  p(`- Separación de los testigos, año ${ANIOS}: ${porSep.map(([d, m]) => `${d} (${conSigno(m)})`).join(', ')}.`);
  const primera = porEstr[0][0];
  const segunda = porSep[0][0] !== primera ? porSep[0][0] : porSep[1][0];
  p(`- **Salen: ${primera} y ${segunda}.**`);
  p();
}

console.log(salida.join('\n'));
