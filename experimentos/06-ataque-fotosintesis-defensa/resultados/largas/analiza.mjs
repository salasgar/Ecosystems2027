// Análisis de las simulaciones largas de la paz armada (diseño: reparto-experimentos/disenos/largas.md, apartado «Paz armada»).
// Lee paz-g4.csv y paz-g10.csv (o .csv.gz) de esta carpeta y escribe resumen.txt. No interpreta: da las medidas y la lectura mecánica de los criterios.
// Uso: node analiza.mjs [carpeta]
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const carpeta = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : path.dirname(fileURLToPath(import.meta.url));
const ANIOS_PUNTO = 1000;
const PUNTOS = [40, 200, 400, 700, 1000];
const SEMILLAS_ESPERADAS = 6;
const PUNTOS_DE_CORRIDA = [{ nombre: 'paz-g4', pregunta3: false }, { nombre: 'paz-g10', pregunta3: true }];

function leer(base) {
  const csv = path.join(carpeta, `${base}.csv`);
  const gz = `${csv}.gz`;
  if (fs.existsSync(csv)) return fs.readFileSync(csv, 'utf8');
  if (fs.existsSync(gz)) return zlib.gunzipSync(fs.readFileSync(gz)).toString('utf8');
  return null;
}
const num = (s) => (s === '' || s === undefined ? NaN : Number(s.replace(',', '.')));
const media = (v) => { const w = v.filter(Number.isFinite); return w.length ? w.reduce((a, b) => a + b, 0) / w.length : NaN; };
const sd = (v) => { const w = v.filter(Number.isFinite); if (w.length < 2) return NaN; const m = media(w); return Math.sqrt(w.reduce((a, b) => a + (b - m) ** 2, 0) / (w.length - 1)); };
const f = (x, d = 4) => (Number.isFinite(x) ? x.toFixed(d).replace('.', ',') : '—');
const pad = (s, n) => String(s).padStart(n);
function pendiente(xs, ys) {
  const n = xs.length;
  if (n < 2) return NaN;
  const mx = media(xs), my = media(ys);
  let sxy = 0, sxx = 0;
  for (let i = 0; i < n; i++) { sxy += (xs[i] - mx) * (ys[i] - my); sxx += (xs[i] - mx) ** 2; }
  return sxy / sxx;
}

const CAMPOS = ['ataque_media', 'fotosintesis_media', 'defensa_media', 'neutra_media', 'organismos', 'dif_muertesInanicion', 'dif_muertesAzar', 'dif_muertesDepredacion'];

function analizar(punto, out) {
  const texto = leer(punto.nombre);
  if (texto === null) return false;
  const lineas = texto.split('\n').filter((l) => l.length);
  const cab = lineas[0].split(';');
  const col = Object.fromEntries(cab.map((c, i) => [c, i]));
  for (const c of ['semilla', 'anio', 'grupo', ...CAMPOS]) if (!(c in col)) { console.error(`${punto.nombre}: falta la columna ${c}`); process.exit(1); }

  // filas[semilla] = Map año -> {campo: [valores de las muestras del año]}   (año y = muestras con anio en (y−1, y]), grupo «todos»
  const filas = new Map();
  for (let k = 1; k < lineas.length; k++) {
    const c = lineas[k].split(';');
    if (c[col.grupo] !== 'todos') continue;
    const s = Number(c[col.semilla]);
    const y = Math.ceil(num(c[col.anio]) - 1e-9);
    if (!filas.has(s)) filas.set(s, new Map());
    const porAnio = filas.get(s);
    if (!porAnio.has(y)) porAnio.set(y, Object.fromEntries(CAMPOS.map((n) => [n, []])));
    for (const n of CAMPOS) porAnio.get(y)[n].push(num(c[col[n]]));
  }
  const semillas = [...filas.keys()].sort((a, b) => a - b);
  const ultimo = new Map(semillas.map((s) => [s, Math.max(...filas.get(s).keys())]));
  const A = Math.max(...ultimo.values());
  const extintas = semillas.filter((s) => ultimo.get(s) < A);
  const puntos = PUNTOS.map((p) => (p === ANIOS_PUNTO ? A : p)).filter((p) => p <= A);
  const ventanaPend = [Math.max(1, A - 299), A];
  const ventanaFinal = [Math.max(1, A - 19), A];

  const serie = (s, campo) => { const r = new Map(); for (const [y, o] of filas.get(s)) r.set(y, media(o[campo])); return r; };
  const ventana = (sr, d, h) => { const v = []; for (let y = d; y <= h; y++) { if (!sr.has(y)) return NaN; v.push(sr.get(y)); } return media(v); };
  const S = {};
  for (const campo of ['ataque_media', 'fotosintesis_media', 'defensa_media', 'neutra_media']) S[campo] = new Map(semillas.map((s) => [s, serie(s, campo)]));

  out.push('', `################################################################ ${punto.nombre}`);
  out.push(`# Semillas con datos: ${semillas.join(', ')} (esperadas: ${SEMILLAS_ESPERADAS}). Año final A = ${A}${A < ANIOS_PUNTO ? ` (parada anticipada o corrida incompleta; el diseño es de ${ANIOS_PUNTO})` : ''}.`);
  out.push(`# Grupo «todos». Media de 20 años en el año Y = media de las medias anuales de Y−19 a Y; la media de un año es la de sus muestras. Desviación = típica entre semillas (n−1).`);
  out.push(`# Pendiente: recta de mínimos cuadrados sobre las medias anuales de los años ${ventanaPend[0]} a ${ventanaPend[1]}; «por siglo» = 100 × pendiente por año.`);
  if (extintas.length) {
    out.push('', '## Extinciones o semillas más cortas que A');
    for (const s of extintas) {
      const o = filas.get(s).get(ultimo.get(s));
      out.push(`semilla ${s}: última muestra en el año ${ultimo.get(s)}, población ${o.organismos[o.organismos.length - 1]}`);
    }
  }

  const medidas = {};
  for (const [titulo, campo] of [['Ataque', 'ataque_media'], ['Fotosíntesis', 'fotosintesis_media'], ['Defensa', 'defensa_media'], ['Característica sin efecto (neutra)', 'neutra_media']]) {
    out.push('', `## ${titulo}: media de 20 años`);
    out.push(`semilla${puntos.map((p) => pad(`año ${p}`, 12)).join('')}`);
    const m = semillas.map((s) => puntos.map((p) => ventana(S[campo].get(s), p - 19, p)));
    medidas[campo] = m;
    semillas.forEach((s, i) => out.push(`${pad(s, 7)}${m[i].map((x) => pad(f(x, 3), 12)).join('')}`));
    out.push(`${pad('media', 7)}${puntos.map((_, j) => pad(f(media(m.map((r) => r[j])), 3), 12)).join('')}`);
    out.push(`${pad('sd', 7)}${puntos.map((_, j) => pad(f(sd(m.map((r) => r[j])), 3), 12)).join('')}`);
  }

  out.push('', '## Ataque − neutra: media de 20 años (diferencia por semilla)');
  out.push(`semilla${puntos.map((p) => pad(`año ${p}`, 12)).join('')}`);
  const dif = semillas.map((s, i) => puntos.map((_, j) => medidas.ataque_media[i][j] - medidas.neutra_media[i][j]));
  semillas.forEach((s, i) => out.push(`${pad(s, 7)}${dif[i].map((x) => pad(f(x, 3), 12)).join('')}`));
  out.push(`${pad('media', 7)}${puntos.map((_, j) => pad(f(media(dif.map((r) => r[j])), 3), 12)).join('')}`);
  out.push(`${pad('sd', 7)}${puntos.map((_, j) => pad(f(sd(dif.map((r) => r[j])), 3), 12)).join('')}`);

  // Comprobación con los informes del experimento 6 (años 31 a 40, que son «los últimos 10 años» de 40)
  if (A >= 40) {
    out.push('', '## Años 31 a 40 (para cotejar con neutra-g4.txt / neutra-g10.txt del experimento 6: «últimos 10 años» de 40)');
    out.push('semilla      ataque  fotosíntesis    defensa      neutra');
    for (const s of semillas) {
      out.push(`${pad(s, 7)}${['ataque_media', 'fotosintesis_media', 'defensa_media', 'neutra_media'].map((c) => pad(f(ventana(S[c].get(s), 31, 40), 3), 12)).join('')}`);
    }
  }

  // Muertes por depredación por 1 000 organismos y año, y fracción de las muertes
  const tramos = [[21, 40], [181, 200], [ventanaFinal[0], ventanaFinal[1]]].filter(([, h]) => h <= A);
  const etiqueta = ([d, h]) => `años ${d}-${h}`;
  const dep = new Map();
  const fracc = new Map();
  for (const s of semillas) {
    for (const t of tramos) {
      let muertes = 0, dd = 0, pob = [], ini = 0, az = 0, completo = true;
      for (let y = t[0]; y <= t[1]; y++) {
        const o = filas.get(s).get(y);
        if (!o) { completo = false; break; }
        dd += o.dif_muertesDepredacion.reduce((a, b) => a + (Number.isFinite(b) ? b : 0), 0);
        ini += o.dif_muertesInanicion.reduce((a, b) => a + (Number.isFinite(b) ? b : 0), 0);
        az += o.dif_muertesAzar.reduce((a, b) => a + (Number.isFinite(b) ? b : 0), 0);
        pob.push(...o.organismos);
      }
      muertes = dd + ini + az;
      dep.set(`${s}|${t}`, completo ? (1000 * dd) / (t[1] - t[0] + 1) / media(pob) : NaN);
      fracc.set(`${s}|${t}`, completo && muertes > 0 ? dd / muertes : NaN);
    }
  }
  out.push('', '## Muertes por depredación por cada 1 000 organismos y año (suma de las muestras de los años / años / población media de las muestras)');
  out.push(`semilla${tramos.map((t) => pad(etiqueta(t), 16)).join('')}`);
  semillas.forEach((s) => out.push(`${pad(s, 7)}${tramos.map((t) => pad(f(dep.get(`${s}|${t}`), 1), 16)).join('')}`));
  out.push(`${pad('media', 7)}${tramos.map((t) => pad(f(media(semillas.map((s) => dep.get(`${s}|${t}`))), 1), 16)).join('')}`);
  out.push(`${pad('sd', 7)}${tramos.map((t) => pad(f(sd(semillas.map((s) => dep.get(`${s}|${t}`))), 1), 16)).join('')}`);
  out.push('', '## Fracción de las muertes que son por depredación (depredación / (inanición + azar + depredación))');
  out.push(`semilla${tramos.map((t) => pad(etiqueta(t), 16)).join('')}`);
  semillas.forEach((s) => out.push(`${pad(s, 7)}${tramos.map((t) => pad(f(fracc.get(`${s}|${t}`), 4), 16)).join('')}`));
  out.push(`${pad('media', 7)}${tramos.map((t) => pad(f(media(semillas.map((s) => fracc.get(`${s}|${t}`))), 4), 16)).join('')}`);

  // Pendientes
  out.push('', `## Pendiente, años ${ventanaPend[0]} a ${ventanaPend[1]} (unidades por siglo)`);
  out.push('semilla      ataque  fotosíntesis    defensa');
  const pen = (s, c) => {
    const xs = [], ys = [];
    for (let y = ventanaPend[0]; y <= ventanaPend[1]; y++) if (S[c].get(s).has(y)) { xs.push(y); ys.push(S[c].get(s).get(y)); }
    return xs.length === ventanaPend[1] - ventanaPend[0] + 1 ? pendiente(xs, ys) * 100 : NaN;
  };
  const P = semillas.map((s) => ['ataque_media', 'fotosintesis_media', 'defensa_media'].map((c) => pen(s, c)));
  semillas.forEach((s, i) => out.push(`${pad(s, 7)}${P[i].map((x) => pad(f(x, 4), 12)).join('')}`));
  out.push(`${pad('media', 7)}${[0, 1, 2].map((j) => pad(f(media(P.map((r) => r[j])), 4), 12)).join('')}`);
  out.push(`${pad('sd', 7)}${[0, 1, 2].map((j) => pad(f(sd(P.map((r) => r[j])), 4), 12)).join('')}`);

  // Pregunta 2
  const tIni = [21, 40];
  const tFin = tramos[tramos.length - 1];
  out.push('', '## Pregunta 2 · ¿es definitiva la paz armada?  (criterio del diseño)');
  if (A < 40 + 19 || tFin[0] <= tIni[1]) {
    out.push('Sin datos suficientes: los años finales se solapan con los años 21-40.');
  } else {
    const razon = semillas.map((s) => dep.get(`${s}|${tFin}`) / dep.get(`${s}|${tIni}`));
    const sigue = razon.filter((r) => r <= 2).length;
    const rompe = razon.filter((r) => r >= 10).length;
    out.push(`razón depredación ${etiqueta(tFin)} / años 21-40, por semilla: ${semillas.map((s, i) => `${s}: ${f(razon[i], 3)}`).join(' · ')}`);
    out.push(`semillas con razón ≤ 2: ${sigue} de ${SEMILLAS_ESPERADAS}   («la paz sigue» si ≥ 5)`);
    out.push(`semillas con razón ≥ 10: ${rompe}   («se rompe» si ≥ 2)`);
    out.push(`lectura: ${sigue >= 5 ? 'la paz sigue' : rompe >= 2 ? 'se rompe' : 'ninguna de las dos'}`);
    if (extintas.length) out.push(`Semillas extinguidas antes de A: ${extintas.map((s) => `${s} (año ${ultimo.get(s)})`).join(', ')}.`);
  }

  // Pregunta 3
  if (punto.pregunta3) {
    out.push('', '## Pregunta 3 · ¿selección de ahora o resto de los primeros años?  (solo paz-g10; criterio del diseño)');
    const j40 = puntos.indexOf(40), jA = puntos.length - 1;
    if (j40 < 0 || puntos[jA] < 200) {
      out.push('Sin datos suficientes.');
    } else {
      const d40 = dif.map((r) => r[j40]), dA = dif.map((r) => r[jA]);
      const resto = semillas.filter((s, i) => dA[i] < 0.25 * d40[i]).length;
      const ahora = semillas.filter((s, i) => dA[i] > 0.75 * d40[i]).length;
      out.push(`d40 (año 40) y d${puntos[jA]} (año ${puntos[jA]}) = ataque − neutra, por semilla: ${semillas.map((s, i) => `${s}: ${f(d40[i], 3)} → ${f(dA[i], 3)}`).join(' · ')}`);
      out.push(`semillas con d${puntos[jA]} < 0,25 · d40: ${resto} de ${SEMILLAS_ESPERADAS}   («resto de los primeros años» si ≥ 5)`);
      out.push(`semillas con d${puntos[jA]} > 0,75 · d40: ${ahora} de ${SEMILLAS_ESPERADAS}   («selección de ahora» si ≥ 5)`);
      out.push(`lectura: ${resto >= 5 ? 'resto de los primeros años' : ahora >= 5 ? 'selección de ahora' : 'no concluyente'}`);
    }
  }
  if (A < ANIOS_PUNTO) out.push('', `Las conclusiones valen hasta el año ${A}.`);
  return true;
}

const out = ['# Simulaciones largas de la paz armada · resumen (analiza.mjs), sin interpretar'];
let alguno = false;
for (const p of PUNTOS_DE_CORRIDA) if (analizar(p, out)) alguno = true;
if (!alguno) { console.error(`No hay paz-g4.csv ni paz-g10.csv (ni .gz) en ${carpeta}`); process.exit(1); }
fs.writeFileSync(path.join(carpeta, 'resumen.txt'), `${out.join('\n')}\n`);
console.log(`Escrito ${path.join(carpeta, 'resumen.txt')}`);
