// Aplica los criterios de PLAN.md a las simulaciones de resultados/. No simula nada: solo lee los CSV.
//
//   node experimentos/comprobaciones-8/analiza.mjs                  informe con los veredictos
//   node experimentos/comprobaciones-8/analiza.mjs --referencia     las mismas medidas en las series del
//                                                                   experimento 8 (tabla de la nota, semillas 1 a 6)
//   node experimentos/comprobaciones-8/analiza.mjs --csv archivo    además, una fila por simulación
//
// Un veredicto solo se da con las 8 semillas de todas las condiciones que usa. Mientras falten, dice «faltan
// semillas»; las cifras que enseña entonces son de las semillas completas en todas las condiciones de esa parte
// (nunca de las que hayan acabado antes).

import { readFileSync, existsSync, writeFileSync } from 'node:fs';

const AQUI = new URL('./resultados/', import.meta.url);
const EXP8 = new URL('../08-cromosoma-circular/resultados/', import.meta.url);
const SEMILLAS = [201, 202, 203, 204, 205, 206, 207, 208];
const TABLAS = [1, 2];
const CASILLAS_ZONA = 32 * 16;

// --- Cifras de los criterios (PLAN.md). No se tocan después de simular.
const CONVIVE = 0.10;          // un nicho cuenta si es al menos esta parte de la población
const MITAD = 0.5;             // «más de la mitad de las muestras» y «zona poblada» (ocupación media)
const MUCHAS = 6;              // de 8
const CASI_TODAS = 7;          // de 8
const CASI_NINGUNA = 1;        // de 8

// --- Estadística
const media = (v) => { const w = v.filter(Number.isFinite); return w.length ? w.reduce((a, b) => a + b, 0) / w.length : NaN; };
const varianza = (v) => { const m = media(v); return v.reduce((a, b) => a + (b - m) ** 2, 0) / (v.length - 1); };
function lnGamma(x) {
  const c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5];
  let y = x, s = 1.000000000190015;
  const t = x + 5.5 - (x + 0.5) * Math.log(x + 5.5);
  for (const k of c) s += k / ++y;
  return -t + Math.log(2.5066282746310005 * s / x);
}
/** Beta incompleta regularizada I_x(a, b), por fracción continua. */
function beta(x, a, b) {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  if (x > (a + 1) / (a + b + 2)) return 1 - beta(1 - x, b, a);
  let c = 1, d = 1 - (a + b) * x / (a + 1);
  d = 1 / (Math.abs(d) < 1e-300 ? 1e-300 : d);
  let h = d;
  for (let m = 1; m <= 500; m++) {
    for (const an of [m * (b - m) * x / ((a + 2 * m - 1) * (a + 2 * m)), -(a + m) * (a + b + m) * x / ((a + 2 * m) * (a + 2 * m + 1))]) {
      d = 1 + an * d; d = 1 / (Math.abs(d) < 1e-300 ? 1e-300 : d);
      c = 1 + an / c; if (Math.abs(c) < 1e-300) c = 1e-300;
      h *= d * c;
    }
    if (Math.abs(d * c - 1) < 1e-12) break;
  }
  return Math.exp(lnGamma(a + b) - lnGamma(a) - lnGamma(b) + a * Math.log(x) + b * Math.log(1 - x)) * h / a;
}
const bisecar = (f, a, b) => { for (let k = 0; k < 100; k++) { const m = (a + b) / 2; if (f(m) > 0) b = m; else a = m; } return (a + b) / 2; };
/** Valor de la t de Student que deja el 2,5 % a cada lado. */
const t975 = (g) => bisecar((t) => 1 - beta(g / (g + t * t), g / 2, 0.5) / 2 - 0.975, 0, 1000);
/** Media e intervalo del 95 % entre semillas. */
function intervalo(v) {
  const w = v.filter(Number.isFinite);
  if (w.length < 2) return { m: media(w), a: NaN, b: NaN, n: w.length };
  const m = media(w), e = t975(w.length - 1) * Math.sqrt(varianza(w) / w.length);
  return { m, a: m - e, b: m + e, n: w.length };
}
/** Diferencia de medias (u − v) e intervalo del 95 %, de Welch. */
function diferencia(u, v) {
  const x = u.filter(Number.isFinite), y = v.filter(Number.isFinite);
  const m = media(x) - media(y);
  if (x.length < 2 || y.length < 2) return { m, a: NaN, b: NaN, n: Math.min(x.length, y.length) };
  const p = varianza(x) / x.length, q = varianza(y) / y.length;
  if (p + q === 0) return { m, a: m, b: m, n: Math.min(x.length, y.length) };
  const e = t975((p + q) ** 2 / (p * p / (x.length - 1) + q * q / (y.length - 1))) * Math.sqrt(p + q);
  return { m, a: m - e, b: m + e, n: Math.min(x.length, y.length) };
}
/** Intervalo del 95 % de Clopper y Pearson para k de n. */
function clopper(k, n) {
  return [k === 0 ? 0 : bisecar((p) => beta(p, k, n - k + 1) - 0.025, 0, 1), k === n ? 1 : bisecar((p) => beta(p, k + 1, n - k) - 0.975, 0, 1)];
}

// --- Leer
const num = (s) => (s === '' || s === undefined ? NaN : Number(s.replace(',', '.')));
function leer(url) {
  const [cab, ...filas] = readFileSync(url, 'utf8').trim().split('\n').map((l) => l.split(';'));
  return filas.map((f) => Object.fromEntries(cab.map((c, k) => [c, /^(tipo|clase|nicho)_\d$/.test(c) ? f[k] : num(f[k])])));
}

/** Parte del total entre la primera y la última muestra: `parte` y `todo` son columnas acumuladas. Sin ellas, NaN. */
function deTotales(v, parte, todo) {
  const d = (c) => v[v.length - 1][c] - v[0][c];
  if (v.length < 2 || !(parte in v[0])) return NaN;
  const total = todo.reduce((a, c) => a + d(c), 0);
  return total > 0 ? d(parte) / total : NaN;
}
const depredacion = (v) => deTotales(v, 'total_depredacion', ['total_depredacion', 'total_inanicion', 'total_azar']);
const presas = (v) => deTotales(v, 'total_ingreso_presas', ['total_ingreso', 'total_ingreso_presas']);

/** Medidas de una simulación con tóxicos entre los años `desde` y `hasta`. */
function medirSustancias(filas, desde, hasta) {
  const v = filas.filter((f) => f.anio > desde && f.anio <= hasta && f.organismos > 0);
  const nicho = (f, cual) => [1, 2, 3].reduce((s, k) => s + (f[`nicho_${k}`] === cual ? f[`fraccion_nicho_${k}`] : 0), 0);
  // «Los dos especialistas a la vez»: NO+NE (aguanta el tóxico 1 y no el 2) y NO+SO (al revés), con el 10 % cada uno
  // en la misma muestra. La fracción exacta está en el CSV (--detalle si). En las series del experimento 8 no: solo los tres
  // nichos más frecuentes, y si no salen y lo que falta suma un 10 % o más, la muestra es dudosa.
  let ambos = 0, dudosas = 0;
  for (const f of v) {
    const exacta = 'nicho_solo_toxico1' in f;
    if ((exacta ? f.nicho_solo_toxico1 : nicho(f, 'NO+NE')) >= CONVIVE && (exacta ? f.nicho_solo_toxico2 : nicho(f, 'NO+SO')) >= CONVIVE) ambos++;
    else if (!exacta && 1 - [1, 2, 3].reduce((s, k) => s + (f[`fraccion_nicho_${k}`] || 0), 0) >= CONVIVE) dudosas++;
  }
  // Número efectivo de nichos sin contar a los que no podrían vivir en ninguna zona.
  const nichosVivos = (f) => {
    const q = f.nicho_ninguna ?? nicho(f, 'ninguna');
    return q < 1 ? (1 - q) ** 2 / (1 / f.nichos_efectivos - q * q) : NaN;
  };
  // Nivel medio de una capacidad en una zona, contando igual a cada organismo (y no a cada muestra).
  const enZona = (c, z) => {
    const w = v.filter((f) => f[`organismos_${z}`] > 0);
    return w.reduce((a, f) => a + f[`organismos_${z}`] * f[`nivel_${c}_${z}`], 0) / w.reduce((a, f) => a + f[`organismos_${z}`], 0);
  };
  const r1 = enZona('toxico1', 'noreste') - enZona('toxico1', 'suroeste');
  const r2 = enZona('toxico2', 'suroeste') - enZona('toxico2', 'noreste');
  // Nivel de una resistencia en quienes llevan su código.
  const deQuienLaLleva = (c) => v.reduce((a, f) => a + f.organismos * f[`nivel_${c}`], 0) / v.reduce((a, f) => a + f.organismos * f[`con_${c}`], 0);
  const oc = (z) => media(v.map((f) => f[`organismos_${z}`] / CASILLAS_ZONA));
  const pobladas = {};
  for (const z of ['noreste', 'suroeste']) {
    const k = filas.findIndex((f) => f.anio <= hasta && f[`organismos_${z}`] / CASILLAS_ZONA > MITAD);
    pobladas[z] = k < 0 ? null : filas[k].anio;
    pobladas[`${z}Vacia`] = k >= 0 && filas.slice(k).some((f) => f.anio <= hasta && f[`organismos_${z}`] / CASILLAS_ZONA < 0.10);
  }
  return {
    ambos: ambos / v.length, dudosas: dudosas / v.length, r1, r2, especializacion: (r1 + r2) / 2,
    neutra: enZona('neutra', 'noreste') - enZona('neutra', 'suroeste'),
    llevan1: deQuienLaLleva('toxico1'), llevan2: deQuienLaLleva('toxico2'),
    nichosEfectivos: media(v.map(nichosVivos)), clasesEfectivas: media(v.map((f) => f.clases_efectivas)),
    clasesConviven: media(v.map((f) => f.clases_conviven)), generalistas: media(v.map((f) => f.generalistas)),
    razon: media(v.map((f) => f.distancia_entre / f.distancia_dentro)),
    NO: oc('noroeste'), NE: oc('noreste'), SO: oc('suroeste'), SE: oc('sureste'),
    // El código ha aparecido y ha llegado a algo: lo lleva el 5 % de la población en alguna muestra, a cualquier edad.
    codigo: filas.some((f) => f.anio <= hasta && !f.arranque && (f.con_toxico1 >= 0.05 || f.con_toxico2 >= 0.05)),
    anioNE: pobladas.noreste, anioSO: pobladas.suroeste, vacias: Number(pobladas.noresteVacia) + Number(pobladas.suroesteVacia),
    depredacion: depredacion(v), organismos: media(v.map((f) => f.organismos)),
  };
}
/** Medidas de una simulación de la segunda parte (sin tóxicos), entre los años `desde` y `hasta`. */
function medirCapacidades(filas, desde, hasta) {
  const v = filas.filter((f) => f.anio > desde && f.anio <= hasta && f.organismos > 0);
  const m = (c) => media(v.map((f) => f[c]));
  return {
    suma: m('suma_niveles'), fotosintesis: m('nivel_fotosintesis'), ataque: m('nivel_ataque'), defensa: m('nivel_defensa'),
    movilidad: m('nivel_movilidad'), reproduccion: m('nivel_reproduccion'), tipos: m('tipos_efectivos'), cazadores: m('cazadores'),
    cazan: v.filter((f) => f.cazadores >= CONVIVE).length / v.length, depredacion: depredacion(v), presas: presas(v), cubren: media(v.map((f) => f.plantas + f.mixtos)), organismos: m('organismos'),
  };
}

// --- Escribir
const c2 = (x, d = 2) => (Number.isFinite(x) ? x.toFixed(d).replace('.', ',').replace('-', '−') : '—');
const ic = (i, d = 2) => `${c2(i.m, d)} [${c2(i.a, d)} a ${c2(i.b, d)}]${i.n < SEMILLAS.length ? ` (n = ${i.n})` : ''}`;
const pct = (x) => (Number.isFinite(x) ? `${Math.round(100 * x)} %` : '—');
const deN = (k, n) => { const [a, b] = clopper(k, n); return `${k} de ${n} (IC ${pct(a)}-${pct(b)})`; };
const salida = [];
const di = (...l) => salida.push(...l);
const poblada = (m) => m.NE > MITAD || m.SO > MITAD;

function tablaSustancias(titulo, sims) {
  di('', titulo);
  di('semilla | los dos especialistas (dudosas) | especialización (r1, r2; neutra) | n.º ef. nichos | n.º ef. clases | generalistas | ocupación NO / NE / SO / SE | año en que se puebla NE, SO | zonas que se vacían | código al 5 % | nivel de quien lleva la resistencia 1, 2 | organismos | muertes dep.');
  for (const [s, m] of sims) {
    di([s, `${pct(m.ambos)} (${pct(m.dudosas)})`, `${c2(m.especializacion)} (${c2(m.r1)}, ${c2(m.r2)}; ${c2(m.neutra)})`, c2(m.nichosEfectivos), c2(m.clasesEfectivas), pct(m.generalistas),
      [m.NO, m.NE, m.SO, m.SE].map(pct).join(' / '), `${c2(m.anioNE ?? NaN, 0)}, ${c2(m.anioSO ?? NaN, 0)}`, m.vacias, m.codigo ? 'sí' : 'no', `${c2(m.llevan1, 1)}, ${c2(m.llevan2, 1)}`, c2(m.organismos, 0), pct(m.depredacion)].join(' | '));
  }
  const ms = sims.map(([, m]) => m);
  if (ms.length > 1) {
    di(`medias [IC 95 %]: especialización ${ic(intervalo(ms.map((m) => m.especializacion)))} · nichos ${ic(intervalo(ms.map((m) => m.nichosEfectivos)))}`
      + ` · clases ${ic(intervalo(ms.map((m) => m.clasesEfectivas)))} · distancia entre/dentro ${ic(intervalo(ms.map((m) => m.razon)))}`);
    di(`los dos especialistas más de la mitad del tiempo: ${deN(ms.filter((m) => m.ambos > MITAD).length, ms.length)} · alguna zona con un tóxico poblada: ${deN(ms.filter(poblada).length, ms.length)}`
      + ` · el cuarto con los dos: ${deN(ms.filter((m) => m.SE > MITAD).length, ms.length)}`);
  }
}
function tablaCapacidades(titulo, sims) {
  di('', titulo);
  di('semilla | suma de niveles | fotosíntesis | ataque | defensa | movilidad | reproducción | n.º ef. tipos | cazadores | tiempo con 10 % de cazadores | cubren gastos con la luz | energía de presas | organismos | muertes dep.');
  for (const [s, m] of sims) {
    di([s, c2(m.suma, 1), c2(m.fotosintesis, 1), c2(m.ataque, 1), c2(m.defensa, 1), c2(m.movilidad), c2(m.reproduccion, 1), c2(m.tipos), `${c2(100 * m.cazadores, 1)} %`, pct(m.cazan), pct(m.cubren), pct(m.presas), c2(m.organismos, 0), pct(m.depredacion)].join(' | '));
  }
  const ms = sims.map(([, m]) => m);
  if (ms.length > 1) di('medias [IC 95 %]: ' + [['suma', 'suma'], ['fotosíntesis', 'fotosintesis'], ['ataque', 'ataque'], ['defensa', 'defensa'], ['movilidad', 'movilidad'], ['reproducción', 'reproduccion'], ['tipos', 'tipos']].map(([n, c]) => `${n} ${ic(intervalo(ms.map((m) => m[c])))}`).join(' · '));
}

// ---------------------------------------------------------------------------
if (process.argv.includes('--referencia')) {
  const porSemilla = (nombre, medir, a, b) => {
    const filas = leer(new URL(`${nombre}.csv`, EXP8));
    return [...new Set(filas.map((f) => f.semilla))].map((s) => [s, medir(filas.filter((f) => f.semilla === s), a, b)]);
  };
  di('Las medidas de PLAN.md en las series del experimento 8 (tabla de la nota, semillas 1 a 6). Datos ya vistos: sirven de referencia, no de prueba.');
  for (const n of ['L34', 'L51', 'L75', 'L102', 'L150', 'L300', 'uniforme-L75', 'uniforme-L150']) tablaSustancias(`sustancias-${n}, años 50 a 100`, porSemilla(`sustancias-${n}`, medirSustancias, 50, 100));
  for (const n of ['L150', 'uniforme-L150']) tablaSustancias(`sustancias-${n}, años 30 a 60`, porSemilla(`sustancias-${n}`, medirSustancias, 30, 60));
  for (const n of ['L34', 'L51', 'L150']) tablaCapacidades(`capacidades-${n}, años 20 a 40`, porSemilla(`capacidades-${n}`, medirCapacidades, 20, 40));
  console.log(salida.join('\n'));
  process.exit(0);
}

const PARTE1 = TABLAS.flatMap((t) => [`sustancias-tabla${t}-L34`, `sustancias-tabla${t}-L75`, `sustancias-tabla${t}-L150`, `sustancias-uniforme-tabla${t}-L150`]);
const PARTE2 = TABLAS.flatMap((t) => [34, 150].map((l) => `capacidades-tabla${t}-L${l}`));
const PARTE2B = TABLAS.map((t) => `capacidades-tabla${t}-L51`); // va al final de la lista: solo cuenta (en 2C) si está entera
const archivo = (n, s) => new URL(`${n}-s${s}.csv`, AQUI);
const completas = (parte) => SEMILLAS.filter((s) => parte.every((n) => existsSync(archivo(n, s))));
const filasCsv = [];
const cargar = (nombre, semillas, medir, a, b) => semillas.map((s) => {
  const m = medir(leer(archivo(nombre, s)), a, b);
  filasCsv.push({ serie: nombre, semilla: s, desde: a, hasta: b, ...m });
  return [s, m];
});
const veredicto = (titulo, n, detalles, texto) => {
  di('', `>> ${titulo}`, ...detalles.map((d) => `   ${d}`), n === SEMILLAS.length ? `   VEREDICTO: ${texto}` : `   Sin veredicto: faltan semillas (${n} de ${SEMILLAS.length} completas).`);
};
/**
 * Junta las respuestas de las dos tablas. `que(t)` da una clave de `textos` o null (no se puede decidir con esa tabla).
 * Las dos igual: ese texto. Distintas y decididas las dos: depende de la tabla. Si no, no concluyente.
 */
const juntar = (que, textos) => {
  const q = TABLAS.map(que);
  if (q.every((x) => x !== null && x === q[0])) return textos[q[0]];
  const cada = q.map((x, k) => `tabla ${TABLAS[k]}: ${x === null ? 'no se puede decidir' : textos[x]}`).join(' / ');
  return q.includes(null) ? `NO CONCLUYENTE (${cada})` : `DEPENDE DE LA TABLA (${cada}). La tabla 1 es la que cambia casi solo lo raro del código: apoyarse en ella`;
};

// --- Primera comprobación
{
  const S = completas(PARTE1);
  di('PRIMERA COMPROBACIÓN: tercera parte (tóxicos por zonas) con las tablas de código 1 y 2', `Semillas completas: ${S.join(', ') || 'ninguna'}`);
  if (S.length > 0) {
    const d = {};
    for (const t of TABLAS) {
      for (const l of [34, 75, 150]) {
        d[`${t}-${l}`] = cargar(`sustancias-tabla${t}-L${l}`, S, medirSustancias, 50, 100);
        tablaSustancias(`Tabla ${t}, ${l} letras, tóxicos por zonas, años 50 a 100`, d[`${t}-${l}`]);
      }
      d[`${t}-z60`] = cargar(`sustancias-tabla${t}-L150`, S, medirSustancias, 30, 60);
      tablaSustancias(`Tabla ${t}, 150 letras, tóxicos por zonas, años 30 a 60 (para compararla con el control)`, d[`${t}-z60`]);
      d[`${t}-u60`] = cargar(`sustancias-uniforme-tabla${t}-L150`, S, medirSustancias, 30, 60);
      tablaSustancias(`Tabla ${t}, 150 letras, CONTROL con los tóxicos por igual, años 30 a 60`, d[`${t}-u60`]);
    }
    const M = (t, k) => d[`${t}-${k}`].map(([, m]) => m);
    const cuenta = (t, k, f) => M(t, k).filter(f).length;
    const n = S.length;

    // 1A
    const p34 = (t) => cuenta(t, 34, poblada), p150 = (t) => cuenta(t, 150, poblada), cod = (t) => cuenta(t, 34, (m) => m.codigo);
    veredicto('1A (8.21). Con 34 letras y códigos corrientes, ¿se puebla alguna zona con tóxico?', n,
      TABLAS.map((t) => `tabla ${t}: 34 letras ${deN(p34(t), n)}; 150 letras ${deN(p150(t), n)}; con 34 letras el código llega al 5 % en ${cod(t)} de ${n}, y quien lleva una resistencia la tiene de nivel ${c2(media(M(t, 34).map((m) => m.llevan1)), 1)} (la 1) y ${c2(media(M(t, 34).map((m) => m.llevan2)), 1)} (la 2)`),
      juntar((t) => (p34(t) >= MUCHAS ? 'bastan' : p34(t) <= CASI_NINGUNA && p150(t) >= MUCHAS && cod(t) >= MUCHAS ? 'falta' : null), {
        falta: 'SE CONFIRMA que falta sitio: con códigos corrientes, en 34 letras sigue sin caber una resistencia suficiente junto a lo demás',
        bastan: 'HAY QUE CAMBIAR la frase: con códigos corrientes, 34 letras sí bastan',
      }));
    // 1B
    const dn = (t, a, b) => diferencia(M(t, a).map((m) => m.nichosEfectivos), M(t, b).map((m) => m.nichosEfectivos));
    const g = Object.fromEntries(TABLAS.map((t) => [t, dn(t, 150, 34)]));
    veredicto('1B (8.21). Número efectivo de nichos: 150 letras menos 34', n,
      TABLAS.map((t) => `tabla ${t}: ${ic(g[t])}; aparte, 150 menos 75: ${ic(dn(t, 150, 75))}`),
      juntar((t) => (g[t].a > 0.5 ? 'mas' : g[t].b < 0 ? 'menos' : g[t].a > -0.5 && g[t].b < 0.5 ? 'igual' : null), {
        mas: 'SE CONFIRMA que con más letras hay más nichos',
        menos: 'HAY QUE CAMBIAR la frase: con códigos corrientes la falta de sitio sí la favorece',
        igual: 'HAY QUE CAMBIAR la frase: con códigos corrientes la longitud no cambia el número de nichos',
      }));
    // 1C. Es una estimación: el veredicto solo dice de qué lado de la mitad queda el intervalo.
    for (const l of [75, 150]) {
      const k = (t) => cuenta(t, l, (m) => m.ambos > MITAD);
      const total = k(1) + k(2), [bajo, alto] = clopper(total, 2 * n);
      veredicto(`1C (8.19). ${l} letras: los dos especialistas a la vez, más de la mitad del tiempo (estimación)`, n,
        [...TABLAS.map((t) => `tabla ${t}: ${deN(k(t), n)}`), `las dos juntas: ${deN(total, 2 * n)}; con la tabla de la nota, ${l === 75 ? 3 : 4} de 6`],
        Math.min(k(1), k(2)) <= CASI_NINGUNA && Math.max(k(1), k(2)) >= CASI_TODAS ? 'DEPENDE DE LA TABLA: dar las dos cifras, sin juntarlas'
          : bajo > 0.5 ? 'es lo normal también con otras tablas' : alto < 0.5 ? 'con otras tablas es minoritario'
            : 'ni «lo normal» ni «minoritario»: escribir en cuántas simulaciones pasa, con su intervalo');
    }
    // 1D. Criterio principal: las zonas en los años 50-100 frente al control en 30-60, cuya diferencia esperada es 0 en cualquier momento.
    const esp = (t, k) => M(t, k).map((m) => m.especializacion);
    const e = Object.fromEntries(TABLAS.map((t) => [t, {
      dif: diferencia(esp(t, 150), esp(t, 'u60')), mismos: diferencia(esp(t, 'z60'), esp(t, 'u60')), control: intervalo(esp(t, 'u60')),
      neutra: diferencia(esp(t, 150), M(t, 150).map((m) => Math.abs(m.neutra))),
      clases: diferencia(M(t, 'z60').map((m) => m.clasesEfectivas), M(t, 'u60').map((m) => m.clasesEfectivas)),
      varias: cuenta(t, 'u60', (m) => m.clasesConviven > MITAD),
    }]));
    veredicto('1D (8.20). Especialización por zonas con 150 letras: tóxicos por zonas (años 50 a 100) menos por igual (30 a 60)', n,
      TABLAS.flatMap((t) => [`tabla ${t}: diferencia ${ic(e[t].dif)}; el control solo, ${ic(e[t].control)}; sobre la capacidad sin efecto, ${ic(e[t].neutra)}`,
        `         secundario, años 30 a 60 en los dos: especialización ${ic(e[t].mismos)}; clases efectivas ${ic(e[t].clases)}; en el control conviven dos clases o más en ${e[t].varias} de ${n}`]),
      juntar((t) => (e[t].dif.n < 6 ? null : e[t].dif.a > 1 && e[t].neutra.a > 0 && e[t].control.a > -1 && e[t].control.b < 1 ? 'si' : e[t].dif.b < 1 ? 'no' : null), {
        si: 'SE CONFIRMA: la especialización por zonas sale con el tablero desigual y es mucho mayor que el ruido del control',
        no: 'HAY QUE CAMBIAR la frase: con otras tablas el tablero desigual apenas especializa',
      }));
    // 1E. Con 34 letras es casi imposible por aritmética: no se cuentan.
    const se = (t, l) => cuenta(t, l, (m) => m.SE > MITAD);
    const s150 = se(1, 150) + se(2, 150), s75 = se(1, 75) + se(2, 75);
    veredicto('1E (8.23). El cuarto con los dos tóxicos, con 75 y 150 letras', n,
      [...TABLAS.map((t) => `tabla ${t}: poblado en ${se(t, 75)} de ${n} con 75 letras y en ${se(t, 150)} de ${n} con 150`), `las dos juntas: 75 letras, ${deN(s75, 2 * n)}; 150 letras, ${deN(s150, 2 * n)}`,
        `la mayor ocupación media: ${pct(Math.max(...TABLAS.flatMap((t) => [75, 150].flatMap((l) => M(t, l).map((m) => m.SE)))))}`],
      s75 + s150 >= 2 ? 'HAY QUE CAMBIAR la frase: «solo con 300 letras» vale solo para la tabla de la nota'
        : s75 + s150 === 0 ? 'SE CONFIRMA, con el límite que da el intervalo: no se ha visto con 150 letras o menos en 100 años' : 'NO CONCLUYENTE: una sola simulación');
  }
}

// --- Segunda comprobación
{
  const S = completas(PARTE2);
  di('', '', 'SEGUNDA COMPROBACIÓN: segunda parte (sin tóxicos) con las tablas de código 1 y 2', `Semillas completas: ${S.join(', ') || 'ninguna'}`);
  if (S.length > 0) {
    const LARGOS = completas(PARTE2B).length === SEMILLAS.length ? [34, 51, 150] : [34, 150];
    const d = {};
    for (const t of TABLAS) for (const l of LARGOS) {
      d[`${t}-${l}`] = cargar(`capacidades-tabla${t}-L${l}`, S, medirCapacidades, 20, 40);
      tablaCapacidades(`Tabla ${t}, ${l} letras, años 20 a 40`, d[`${t}-${l}`]);
    }
    const col = (t, l, c) => d[`${t}-${l}`].map(([, m]) => m[c]);
    const n = S.length;
    // 2A. Sin veredicto (PLAN.md): con 34 letras la suma casi no puede pasar de la de dos genes.
    di('', '>> 2A (8.10). Suma de los niveles (estimación, sin veredicto). Con la tabla de la nota, 15,1 con 34 letras y 32,2 con 150');
    const CINCO = [['fotosíntesis', 'fotosintesis'], ['ataque', 'ataque'], ['defensa', 'defensa'], ['movilidad', 'movilidad'], ['reproducción', 'reproduccion']];
    for (const t of TABLAS) {
      di(`   tabla ${t}: 34 letras ${ic(intervalo(col(t, 34, 'suma')), 1)}${LARGOS.includes(51) ? `; 51 letras ${ic(intervalo(col(t, 51, 'suma')), 1)}` : ''}; 150 menos 34: ${ic(diferencia(col(t, 150, 'suma'), col(t, 34, 'suma')), 1)}`,
        `            150 menos 34, capacidad a capacidad: ${CINCO.map(([nombre, c]) => `${nombre} ${ic(diferencia(col(t, 150, c), col(t, 34, c)), 1)}`).join(' · ')}`);
    }
    // 2B
    const def = Object.fromEntries(TABLAS.map((t) => [t, diferencia(col(t, 150, 'defensa').map((x) => x / 2), col(t, 34, 'defensa'))]));
    const alta = (t) => col(t, 34, 'reproduccion').filter((x) => x > 5).length, baja = (t) => col(t, 34, 'reproduccion').filter((x) => x < 2).length;
    const datos2B = TABLAS.map((t) => `tabla ${t}: fotosíntesis ${ic(intervalo(col(t, 34, 'fotosintesis')), 1)}, la menor ${c2(Math.min(...col(t, 34, 'fotosintesis')), 1)} (sin 7,07 no se vive: no se juzga); mitad de la defensa con 150 letras menos la defensa con 34: ${ic(def[t])}; reproducción de más de 5 en ${alta(t)} y de menos de 2 en ${baja(t)}`);
    veredicto('2B (8.11). Con 34 letras, la defensa', n, datos2B,
      juntar((t) => (def[t].a > 0 ? 'pierde' : def[t].b < 0 ? 'conserva' : null), {
        pierde: 'SE CONFIRMA: se queda en menos de la mitad de la que hay con 150 letras', conserva: 'HAY QUE CAMBIAR la frase: conserva más de la mitad' }));
    veredicto('2B (8.11). Con 34 letras, la reproducción', n, [],
      juntar((t) => (alta(t) >= CASI_TODAS ? 'todas' : baja(t) >= CASI_TODAS ? 'ninguna' : alta(t) >= 2 && baja(t) >= 2 ? 'semilla' : null), {
        todas: 'la conservan casi todas las poblaciones', ninguna: 'la pierden casi todas las poblaciones', semilla: 'depende de la semilla: unas la conservan y otras no la tienen' }));
    // 2C
    const caz = TABLAS.flatMap((t) => LARGOS.map((l) => ({ t, l, k: col(t, l, 'cazan').filter((x) => x > MITAD).length })));
    const total = caz.reduce((a, x) => a + x.k, 0);
    veredicto('2C (8.12). Cazadores (10 % o más de la población) durante más de la mitad del tiempo', n,
      [`${deN(total, caz.length * n)} simulaciones: ${caz.map((x) => `tabla ${x.t}, ${x.l} letras: ${x.k}`).join(' · ')}`],
      total === 0 ? 'SE CONFIRMA: no se mantiene una forma de vida que cace' : caz.some((x) => x.k >= 2) ? 'HAY QUE CAMBIAR la frase: con otra tabla hay cazadores que duran' : 'NO CONCLUYENTE');
    // 2D
    const tp = Object.fromEntries(TABLAS.map((t) => [t, diferencia(col(t, 150, 'tipos'), col(t, 34, 'tipos'))]));
    veredicto('2D (8.13). Número efectivo de tipos: 150 letras menos 34', n, TABLAS.map((t) => `tabla ${t}: ${ic(tp[t])}`),
      juntar((t) => (tp[t].a > 0 ? 'mas' : tp[t].b < 0 ? 'menos' : tp[t].a > -0.3 && tp[t].b < 0.3 ? 'igual' : null), {
        mas: 'SE CONFIRMA: hay más tipos con el cromosoma largo (la medida cuenta códigos)',
        menos: 'HAY QUE CAMBIAR la frase: con otras tablas es al revés',
        igual: 'HAY QUE CAMBIAR la frase: con otras tablas no hay diferencia' }));
  }
}
console.log(salida.join('\n'));

const k = process.argv.indexOf('--csv');
if (k > 0) {
  const claves = [...new Set(filasCsv.flatMap((f) => Object.keys(f)))];
  const celda = (x) => (typeof x === 'number' ? (Number.isFinite(x) ? String(Number(x.toPrecision(6))).replace('.', ',') : '') : typeof x === 'boolean' ? (x ? 'si' : 'no') : x ?? '');
  writeFileSync(process.argv[k + 1], `${[claves.join(';'), ...filasCsv.map((f) => claves.map((c) => celda(f[c])).join(';'))].join('\n')}\n`);
}
