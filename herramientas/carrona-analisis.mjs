// Análisis del experimento 28 (carroña) a partir de los JSON de herramientas/carrona.mjs.
//
//   node herramientas/carrona-analisis.mjs CARPETA_CRUDOS [CARPETA_RESULTADOS]
//
// Escribe el informe por la salida estándar y, si se da la segunda carpeta, informe.txt,
// semillas.csv (una fila por semilla), anios.csv (cada semilla, año a año) y repartos.csv
// (cuántos organismos hay en cada tramo de 5 unidades de la cifra carroñera, año a año).
// Las definiciones y los criterios están en la ficha, escritos antes de la tanda.

import { readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { cifras, numeroCsv } from './argumentos.mjs';

const DIAS_MUESTRA = 36;    // los de carrona.mjs
const VENTANA = 5;          // años finales sobre los que se promedia
const VENTANA_RAMAS = 3;    // lo mismo para comparar las dos ramas de la bifurcación
const EXCESO = 1;           // unidades que la cifra carroñera tiene que sacar a la que no hace nada
const LADO = 0.03;          // parte de la población que tiene que haber a cada lado del hueco
const HUECO = 0.5;          // en el hueco hay, como mucho, esta parte de los que hay en el menor de los dos picos
const DURA = 0.8;           // parte de las muestras de la ventana en las que tiene que haber dos grupos
const IGUALADA = 0.2;       // en «sin ataques, la misma carroña», cuánto puede diferir la que queda, en tanto por uno
const CORTE = 5;            // «los demás»: tramos 0 a 4 (cifra carroñera menor que 25)
const CAMBIO_DEFENSA = 1;   // unidades
const CAMBIO_COMIDOS = 0.1; // en tanto por uno

const media = (v) => (v.length ? v.reduce((a, b) => a + b, 0) / v.length : NaN);
const varianza = (v) => { const m = media(v); return v.reduce((a, b) => a + (b - m) ** 2, 0) / (v.length - 1); };
const mediana = (v) => { const o = [...v].sort((a, b) => a - b); return o.length ? o[Math.floor((o.length - 1) / 2)] : NaN; };
const sum = (v) => v.reduce((a, b) => a + b, 0);

/** Valor t que deja `cola` por encima, con `gl` grados de libertad (integral y bisección). */
function tDe(gl, cola) {
  // Con x = √gl · tan u, la densidad de t es proporcional a cos(u)^(gl − 1).
  const area = (a, b) => { const n = 2000; const h = (b - a) / n; let s = 0; for (let i = 0; i <= n; i++) s += (i === 0 || i === n ? 1 : i % 2 ? 4 : 2) * Math.cos(a + i * h) ** (gl - 1); return (s * h) / 3; };
  const todo = 2 * area(0, Math.PI / 2);
  let a = 0;
  let b = Math.PI / 2;
  for (let k = 0; k < 40; k++) { const c = (a + b) / 2; if (area(c, Math.PI / 2) / todo > cola) a = c; else b = c; }
  return Math.sqrt(gl) * Math.tan(a);
}
/** Media e intervalo entre semillas (t de Student). */
function intervalo(v, confianza = 0.95) {
  if (v.length < 2) return { m: v.length ? v[0] : NaN, a: -Infinity, b: Infinity, n: v.length };
  const m = media(v);
  const e = tDe(v.length - 1, (1 - confianza) / 2) * Math.sqrt(varianza(v) / v.length);
  return { m, a: m - e, b: m + e, n: v.length };
}
/** Diferencia de medias de dos series independientes (Welch): la misma semilla en dos series no las empareja. */
function diferencia(u, v) {
  if (u.length < 2 || v.length < 2) return { m: NaN, a: -Infinity, b: Infinity, n: 0 };
  const p = varianza(u) / u.length;
  const q = varianza(v) / v.length;
  const gl = p + q > 0 ? (p + q) ** 2 / (p ** 2 / (u.length - 1) + q ** 2 / (v.length - 1)) : u.length + v.length - 2;
  const m = media(u) - media(v);
  const e = tDe(gl, 0.025) * Math.sqrt(p + q);
  return { m, a: m - e, b: m + e, n: Math.min(u.length, v.length) };
}
/** Intervalo exacto (Clopper–Pearson, 95 %) de una proporción de k en n. */
function proporcion(k, n) {
  const acum = (q, hasta) => { let s = 0; let c = (1 - q) ** n; for (let i = 0; i <= hasta; i++) { s += c; c *= ((n - i) / (i + 1)) * (q / (1 - q)); } return s; };
  const raiz = (f) => { let a = 1e-12; let b = 1 - 1e-12; for (let i = 0; i < 80; i++) { const c = (a + b) / 2; if (f(c)) a = c; else b = c; } return a; };
  return { a: k === 0 ? 0 : raiz((q) => 1 - acum(q, k - 1) < 0.025), b: k === n ? 1 : raiz((q) => acum(q, k) > 0.025) };
}
const ver = (i) => `${cifras(i.m)} [${cifras(i.a)}; ${cifras(i.b)}]`;

/**
 * ¿Dos grupos? `h` es el reparto de una cifra en tramos de 5 unidades. Los hay si existe un
 * tramo (el hueco) con a lo sumo HUECO veces lo que hay en el menor de los dos picos, el
 * más alto a su izquierda y el más alto a su derecha, y con una parte LADO o más de la
 * población a cada lado. Devuelve el hueco más marcado, o -1.
 */
export function hueco(h, HUECO_ = HUECO, LADO_ = LADO) {
  const N = sum(h);
  let mejor = -1;
  let nota = HUECO_;
  for (let v = 1; v < h.length - 1; v++) {
    const izq = h.slice(0, v);
    const der = h.slice(v + 1);
    if (sum(izq) < LADO_ * N || sum(der) < LADO_ * N) continue;
    const r = h[v] / Math.min(Math.max(...izq), Math.max(...der));
    if (r <= nota && (r < nota || mejor < 0)) { nota = r; mejor = v; }
  }
  return mejor;
}

/** Medias de una tira de muestras en los años (desde, hasta]. */
function resumirTramo(M, p, desde, hasta) {
  const A = p.diasPorAnio;
  const V = M.filter((x) => x.dia / A > desde && x.dia / A <= hasta + 0.01 && x.N > 0);
  const de = (f) => media(V.map(f).filter(Number.isFinite));
  const total = (f) => sum(V.map(f));
  const r = { n: V.length };
  for (const g of ['N', 'carronero', 'neutra', 'ataque', 'fotosintesis', 'defensa', 'vel', 'testigoVel']) r[g] = de((x) => x[g]);
  r.exceso = r.carronero - r.neutra;
  const pasos = total((x) => x.pasos);
  const porAnio = pasos / A / 100; // organismos · año (100 ciclos por día en todas las series)
  r.comidos = total((x) => x.muertesDepredacion) / porAnio;
  r.nacimientos = total((x) => x.nacimientos) / porAnio;
  r.luz = total((x) => x.ingreso) / pasos;
  r.caza = total((x) => x.ingresoPresas) / pasos;
  r.carrona = total((x) => x.ingresoCarrona) / pasos;
  r.generada = total((x) => x.carronaGenerada) / pasos;
  r.parteCarrona = r.carrona / (r.luz + r.caza + r.carrona);
  // Cuenta de Ruxton y Houston (2004) con este tablero: lo que ingresaría un solo organismo con toda su cifra en la carroña
  // (y con media), que no sale de sus 9 casillas, entre lo que gasta en vivir y en dejar una cría antes de morir.
  const porCasilla = total((x) => x.carronaGenerada) / (V.length * DIAS_MUESTRA * p.ciclosPorDia * p.columnas * p.filas);
  const gasto = p.mantenimiento + p.costeCapacidad * de((x) => x.cap) + (total((x) => x.nacimientos) / pasos) * (p.costeCriaFijo + (1 + p.costeCriaProporcional) * de((x) => x.reserva));
  const podria = (g) => (9 * porCasilla * g) / (g + 9 * p.descomposicion) / gasto;
  // Posterior a los datos: carroña que hay por casilla, y la que habría si nadie la comiera (la que cae entre la parte que se pierde).
  r.hayPorCasilla = de((x) => (x.carronaEnTablero === undefined ? NaN : x.carronaEnTablero / (p.columnas * p.filas)));
  r.habriaSinNadie = porCasilla / p.descomposicion;
  r.podriaPuro = podria(1);
  r.podriaMedio = podria(0.5 ** p.exponenteCarronero);
  r.comida = r.generada > 0 ? r.carrona / r.generada : NaN;
  const conDieta = V.filter((x) => x.dieta);
  if (conDieta.length) {
    const t = (k) => media(conDieta.map((x) => x.dieta[k][0] / sum(x.dieta.map((d) => d[0]))));
    r.vivenLuz = t(0); r.vivenCaza = t(1); r.vivenCarrona = t(2); r.vivenMezcla = t(3);
    r.vivenAjena = media(conDieta.map((x) => x.dieta[2][7] / sum(x.dieta.map((d) => d[0])))); // de carroña ajena segura
    // Cuánta carroña hay en la dieta de cada uno, no de media: casi nada (< 5 %), algo (5-50 %), sobre todo (50-90 %) o casi solo (≥ 90 %).
    const dietas = conDieta.map((x) => x.parteDeCarrona[0].map((v, k) => v + x.parteDeCarrona[1][k]));
    const entre = (a, b) => media(dietas.map((d) => sum(d.slice(a, b)) / sum(d)));
    r.dietaNada = entre(0, 2); r.dietaAlgo = entre(2, 11); r.dietaMucha = entre(11, 19); r.dietaSolo = entre(19, 21);
    // Posterior a los datos: lo mismo, solo entre los de cifra de 25 o más.
    const deAltos = (a, b) => sum(conDieta.flatMap((x) => x.parteDeCarrona[1].slice(a, b)));
    const altos = deAltos(0, 21);
    r.altosMitad = altos ? deAltos(11, 21) / altos : NaN; r.altosSolo = altos ? deAltos(19, 21) / altos : NaN;
    r.dosDietas = media(dietas.map((d) => (hueco([d[0] + d[1], ...d.slice(2)]) >= 0 ? 1 : 0)));
    r.vecinosIguales = sum(conDieta.map((x) => x.vecinos[2])) / sum(conDieta.map((x) => x.vecinos[1]));
  }
  // Dos grupos en la cifra carroñera (y, de control, en la que no hace nada).
  const cortes = V.map((x) => (x.h.carronero ? hueco(x.h.carronero) : -1));
  r.dos = media(cortes.map((c) => (c >= 0 ? 1 : 0)));
  r.dosNeutra = media(V.map((x) => (hueco(x.h.neutra) >= 0 ? 1 : 0)));
  r.corte = mediana(cortes.filter((c) => c >= 0)); // el tramo del hueco; NaN si nunca lo hay
  r.conviven = r.dos >= DURA;
  // Lo mismo con otros umbrales, para saber cuánto depende la respuesta de ellos.
  const con = (hu, la) => media(V.map((x) => (x.h.carronero && hueco(x.h.carronero, hu, la) >= 0 ? 1 : 0))) >= DURA;
  r.conHueco03 = con(0.3, LADO);
  r.conHueco07 = con(0.7, LADO);
  r.conLado05 = con(HUECO, 0.05);
  r.conLado01 = con(HUECO, 0.01);
  // Los de un lado y otro del corte de la semilla: cuántos son, sus cifras y de qué han vivido.
  const Vt = V.filter((x) => x.porTramo);
  const lado = (nombre, desde2, hasta2) => {
    const s = new Array(13).fill(0);
    let todos = 0;
    for (const x of Vt) x.porTramo.forEach((d, k) => { if (!d) return; todos += d[0]; if (k >= desde2 && k < hasta2) d.forEach((v, z) => { s[z] += v; }); });
    const ing = s[1] + s[2] + s[3];
    r[`${nombre}Parte`] = s[0] / todos;
    r[`${nombre}Carrona`] = s[3] / ing;
    r[`${nombre}Caza`] = s[2] / ing;
    r[`${nombre}Propia`] = s[9] / ing;               // carroña de presas suyas, seguro
    r[`${nombre}Dudosa`] = s[10] / ing;              // de presas que ya no se sabe quién mató
    r[`${nombre}Ajena`] = (s[3] - s[9] - s[10]) / ing; // lo que seguro que no era de presas suyas
    r[`${nombre}NoPropia`] = (s[3] - s[9]) / ing;      // lo que puede que no lo fuera
    r[`${nombre}DeComidos`] = s[11] / ing;           // de comidos por cualquiera
    r[`${nombre}SinAltos`] = (s[3] - s[12]) / ing;   // de muertos que no mató nadie de G alta
    r[`${nombre}Ataque`] = s[4] / s[0];
    r[`${nombre}Foto`] = s[5] / s[0];
    r[`${nombre}Defensa`] = s[6] / s[0];
  };
  if (Vt.length) {
    if (Number.isFinite(r.corte)) { lado('bajo', 0, r.corte); lado('alto', r.corte + 1, 20); }
    lado('demas', 0, CORTE);
    r.demasN = media(Vt.map((x) => sum(x.porTramo.slice(0, CORTE).map((d) => (d ? d[0] : 0)))));
    // Capturas: [los demás se comen a los demás, los de G alta a los demás, los demás a los de G alta, estos entre sí].
    const cap = [0, 1, 2, 3].map((k) => sum(Vt.map((x) => x.capturas[k])));
    r.capturasAltos = (cap[1] + cap[3]) / sum(cap);
    const porAnioDemas = A * 100 / sum(Vt.map((x) => (sum(x.porTramo.slice(0, CORTE).map((d) => (d ? d[0] : 0))) / x.N) * x.pasos));
    r.comidosDemas = (cap[0] + cap[1]) * porAnioDemas;
    r.comidosPorDemas = cap[0] * porAnioDemas; // de ellos, los que se comen entre sí
    // Parte de los de G ≥ 25 que hay en las dos franjas de los polos (un cuarto del tablero), y lo mismo para todos.
    const F = (f) => { const s = [0, 0]; for (const x of Vt) x.franjas.forEach((d, k) => { s[k === 0 || k === 7 ? 0 : 1] += f(d); }); return s[0] / (s[0] + s[1]); };
    r.polosAltos = F((d) => d[6]);
    r.polosTodos = F((d) => d[0]);
  }
  return r;
}

/** De los que hay un año después a cada lado del corte, qué parte desciende de alguien de su mismo lado. */
function resumirLinajes(L, corte, desde) {
  const s = [[0, 0], [0, 0]];
  for (const l of L) {
    if (l.anio <= desde) continue;
    for (const [k, v] of Object.entries(l.x)) { const [a, b] = k.split('-').map(Number); s[b > corte ? 1 : 0][a > corte ? 1 : 0] += v; }
  }
  return { fielBajo: s[0][0] / (s[0][0] + s[0][1]), fielAlto: s[1][1] / (s[1][0] + s[1][1]) };
}

function resumir(j) {
  const A = j.parametros.diasPorAnio;
  const u = j.muestras.at(-1);
  const r = { serie: j.serie, semilla: j.semilla, vale: u.N > 0 && u.dia / A > j.anios - 0.2, arranque: j.finArranque };
  Object.assign(r, resumirTramo(j.muestras, j.parametros, j.anios - VENTANA, j.anios));
  // ¿Los tuvo antes, aunque no los tenga al final? Dos grupos en el 80 % de las muestras de algún año anterior a la ventana.
  r.antesDos = Array.from({ length: Math.max(0, Math.floor(j.anios - VENTANA)) }, (_, y) => resumirTramo(j.muestras, j.parametros, y, y + 1).dos).some((d) => d >= DURA);
  r.excesoAntes = resumirTramo(j.muestras, j.parametros, j.anios - 2 * VENTANA + 1, j.anios - VENTANA).exceso;
  Object.assign(r, resumirLinajes(j.linajes, r.corte, j.anios - VENTANA));
  if (j.sin) {
    const con = resumirTramo(j.muestras, j.parametros, j.anios - VENTANA_RAMAS, j.anios);
    const sin = resumirTramo(j.sin.muestras, j.parametros, j.anios - VENTANA_RAMAS, j.anios);
    r.ramaDefensa = sin.demasDefensa - con.demasDefensa;
    r.ramaAtaque = sin.demasAtaque - con.demasAtaque;
    r.ramaFoto = sin.demasFoto - con.demasFoto;
    r.ramaComidos = sin.comidosDemas / con.comidosDemas - 1;
    r.ramaComidosTodos = sin.comidos / con.comidos - 1;
    r.ramaComidosPorDemas = sin.comidosPorDemas / con.comidosPorDemas - 1;
    r.ramaPoblacion = sin.demasN / con.demasN - 1;
    r.ramaTodos = sin.N / con.N - 1;
    r.ramaDos = sin.dos;
    r.ramaAltos = 1 - sin.demasParte;
    // Posterior a los datos: días desde la bifurcación hasta que los de cifra alta son menos del 0,1 %.
    const t = j.sin.muestras.find((x) => sum(x.h.carronero.slice(CORTE)) < 0.001 * x.N);
    r.ramaDias = t ? t.dia - j.bifurca * A : NaN;
    r.ramaAltosCon = 1 - con.demasParte;
  }
  return r;
}

const [crudos, resultados] = process.argv.slice(2);
const series = new Map();
const anuales = [];
const repartos = [];
const porEstacion = new Map();
const previstas = new Map();
for (const a of readdirSync(crudos).filter((x) => x.endsWith('.json')).sort()) {
  const j = JSON.parse(readFileSync(join(crudos, a), 'utf8'));
  if (!series.has(j.serie)) series.set(j.serie, []);
  series.get(j.serie).push(resumir(j));
  const A = j.parametros.diasPorAnio;
  for (const [rama, M] of [['', j.muestras], ['-sin', j.sin?.muestras ?? []]]) {
    for (let y = 1; y <= j.anios; y++) {
      const v = M.filter((x) => Math.ceil(x.dia / A) === y && x.N > 0);
      if (!v.length) continue;
      const t = resumirTramo(v, j.parametros, 0, 1e9);
      anuales.push({ serie: j.serie + rama, semilla: j.semilla, anio: y, N: t.N, carronero: t.carronero, neutra: t.neutra, ataque: t.ataque, fotosintesis: t.fotosintesis, defensa: t.defensa, comidos: t.comidos, parteCarrona: t.parteCarrona, vivenCarrona: t.vivenCarrona, dos: t.dos, altos: 1 - t.demasParte });
      repartos.push([j.serie + rama, j.semilla, y, ...v[0].h.carronero.map((_, k) => media(v.map((x) => x.h.carronero[k])))]);
    }
  }
  if (j.parametros.inclinacion > 0) {
    // Con estaciones: por franja (0 a 7, de norte a sur) y cuarto del año, en la ventana.
    if (!porEstacion.has(j.serie)) porEstacion.set(j.serie, []);
    const s = Array.from({ length: 4 }, () => Array.from({ length: 8 }, () => new Array(7).fill(0)));
    const n = [0, 0, 0, 0];
    for (const x of j.muestras) {
      if (x.dia / A <= j.anios - VENTANA || x.N === 0) continue;
      const c = Math.floor(((x.dia % A) * 4) / A);
      n[c]++;
      x.franjas.forEach((d, k) => d.forEach((w, z) => { s[c][k][z] += w; }));
    }
    porEstacion.get(j.serie).push({ s, n });
  }
}
try { // cuántas semillas tenía que haber, según lanza.sh (lo deja escrito en la carpeta)
  for (const l of readFileSync(join(crudos, 'previstas.txt'), 'utf8').split('\n')) { const [s, n] = l.split(' '); if (s) previstas.set(s, Number(n)); }
} catch { /* sin esa lista, se cuentan las que hay */ }
const validas = (s) => (series.get(s) ?? []).filter((r) => r.vale);
const de = (s, c) => validas(s).map((r) => r[c]).filter(Number.isFinite);
/** ¿Están todas las semillas previstas de la serie? Con parte de ellas no se contesta: las que acaban antes no son una muestra al azar. */
const completa = (s) => series.has(s) && series.get(s).length >= (previstas.get(s) ?? 1) && validas(s).length >= Math.max(5, (2 / 3) * series.get(s).length);

const lineas = [];
const di = (t = '') => lineas.push(t);
di('# Experimento 28: carroña');
di(`# Medias de los ${VENTANA} últimos años de cada semilla; entre corchetes, intervalo del 95 % entre semillas.`);
di('# exceso = cifra carroñera media − cifra sin efecto media, en el mismo mundo.');
di();
di('## Series');
for (const [s, v] of series) {
  const ok = validas(s);
  const f = (c) => ver(intervalo(ok.map((r) => r[c]).filter(Number.isFinite)));
  di(`### ${s}: ${v.length} semillas${previstas.has(s) ? ` de ${previstas.get(s)}` : ''}, ${ok.length} valen (las demás se extinguieron o no acabaron)`);
  if (!ok.length) continue;
  di(`carroñera ${f('carronero')} · sin efecto ${f('neutra')} · exceso ${f('exceso')} (en los años anteriores ${f('excesoAntes')}) · A ${f('ataque')} · F ${f('fotosintesis')} · D ${f('defensa')}`);
  di(`población ${f('N')} · comidos por organismo y año ${f('comidos')} · nacimientos ${f('nacimientos')}`);
  di(`energía por organismo y ciclo: luz ${f('luz')} · caza ${f('caza')} · carroña ${f('carrona')} (${f('parteCarrona')} de lo que entra) · carroña que queda ${f('generada')}, y se come la parte ${f('comida')}`);
  if (!Number.isFinite(ok[0].vivenLuz)) continue;
  di(`organismos de un día o más que han vivido sobre todo de la luz ${f('vivenLuz')} · de la caza ${f('vivenCaza')} · de la carroña ${f('vivenCarrona')} (de carroña que seguro que no era de presas suyas, ${f('vivenAjena')}) · de ninguna de las tres ${f('vivenMezcla')}`);
  di(`dos grupos en la cifra carroñera: en ${ok.filter((r) => r.conviven).length} de ${ok.length} semillas (parte de las muestras con hueco ${f('dos')}); en la cifra sin efecto, en ${ok.filter((r) => r.dosNeutra >= DURA).length} (${f('dosNeutra')})`);
  di(`  parte de carroña en la dieta de cada uno: menos del 5 %, ${f('dietaNada')}; del 5 al 50 %, ${f('dietaAlgo')}; del 50 al 90 %, ${f('dietaMucha')}; el 90 % o más, ${f('dietaSolo')} · con dos picos en la dieta, ${ok.filter((r) => r.dosDietas >= DURA).length} de ${ok.length} semillas`);
  di(`  lo que ingresaría quien solo comiera carroña, entre lo que gasta: con cifra 100, ${f('podriaPuro')}; con 50, ${f('podriaMedio')} (1 o más: podría vivir)`);
  const cuantas = (c) => ok.filter((r) => r[c]).length;
  di(`  con otros umbrales: hueco 0,3, ${cuantas('conHueco03')}; hueco 0,7, ${cuantas('conHueco07')}; un 1 % a cada lado, ${cuantas('conLado01')}; un 5 %, ${cuantas('conLado05')}. Los tuvieron algún año antes y no al final: ${ok.filter((r) => r.antesDos && !r.conviven).length}`);
  if (ok.some((r) => r.conviven)) {
    const g = (c) => ver(intervalo(ok.filter((r) => r.conviven).map((r) => r[c]).filter(Number.isFinite)));
    di(`  en esas semillas, el hueco está en ${g('corte')} (tramos de 5 unidades, desde 0)`);
    for (const l of ['bajo', 'alto']) di(`  grupo ${l}: parte de la población ${g(`${l}Parte`)} · de su energía, carroña ${g(`${l}Carrona`)} y caza ${g(`${l}Caza`)} · A ${g(`${l}Ataque`)} · F ${g(`${l}Foto`)} · D ${g(`${l}Defensa`)} · descienden de su mismo grupo un año antes ${g(l === 'bajo' ? 'fielBajo' : 'fielAlto')}`);
    di(`  de la energía del grupo alto: carroña de presas suyas ${g('altoPropia')}, dudosa ${g('altoDudosa')}, ajena seguro ${g('altoAjena')}; de comidos por cualquiera ${g('altoDeComidos')}; de muertos que no mató nadie de cifra ≥ 25 ${g('altoSinAltos')}`);
    di(`  parte de todas las capturas que hacen los de cifra carroñera ≥ 25: ${g('capturasAltos')}`);
    di(`  de los de cifra carroñera ≥ 25, en las franjas de los polos (un cuarto del tablero) está la parte ${g('polosAltos')}; de todos, ${g('polosTodos')}`);
    di(`  vecinos (con un día o más) de los que viven de la carroña que también viven de ella: ${g('vecinosIguales')}`);
  }
}

// --- Criterios de la ficha.
const SIN = 'SIN CONTESTAR por falta de datos';
const llega = (i, minimo) => (i.a > 0 && i.m >= minimo ? 'SÍ' : i.b < minimo ? 'NO' : 'NO CONCLUYENTE');
const mayoria = (k, n) => { const p = proporcion(k, n); return { r: p.a > 0.5 ? 'SÍ' : p.b < 0.5 ? 'NO' : 'NO CONCLUYENTE', p }; };
const linea = (t, r, i) => { di(`- ${t}: ${r}${i ? ` · ${ver(i)}` : ''}`); return r; };

di();
di('## Criterios (fijados antes de la tanda)');
di('0. ¿Valen las varas de medir?');
let valido = SIN;
if (completa('nada')) {
  const i = intervalo(de('nada', 'exceso'));
  const a = linea('sin carroña, la cifra carroñera queda como la que no hace nada (diferencia dentro de ±1)', i.a > -EXCESO && i.b < EXCESO ? 'SÍ' : 'NO', i);
  const k = validas('nada').filter((r) => r.conviven).length;
  const b = linea(`sin carroña no salen dos grupos (${k} de ${validas('nada').length} semillas; se admite 1)`, k <= 1 ? 'SÍ' : 'NO');
  valido = a === 'SÍ' && b === 'SÍ' ? 'SÍ' : 'NO';
}
di(`  => ${valido}`);
const siVale = (r) => (valido === 'SÍ' ? r : `SIN CONTESTAR: las varas de medir no valen (${valido})`);

const NOMBRES = { minima: 'la regla mínima: solo la reserva, s = 1, 1 % por ciclo', s1: 's = 1', s2: 's = 2', 's2.5': 's = 2,5', s3: 's = 3', 's3-d0.002': 's = 3, 0,2 % por ciclo', 's3-d0.003': 's = 3, 0,3 % por ciclo', 's3-d0.01': 's = 3, 1 % por ciclo', 's3-cuerpo0': 's = 3, sin cuerpo', 's3-mitad': 's = 3, queda la mitad', 's3-sin-ataque': 's = 3, nadie ataca', 's3-sin-ataque-igual': 's = 3, nadie ataca y queda la misma carroña', 's3-tarde': 's = 3, la carroña llega al año 2', 's2-tarde': 's = 2, la carroña llega al año 2', 's3-estaciones': 's = 3, con noche y estaciones' };
const respuesta = new Map(); // serie → { come, dos, oficio }
for (const [s, nombre] of Object.entries(NOMBRES)) {
  if (!series.has(s)) continue;
  const o = { come: SIN, dos: SIN, oficio: SIN };
  respuesta.set(s, o);
  if (!completa(s)) continue;
  const ok = validas(s);
  o.iCome = intervalo(de(s, 'exceso'));
  o.dCome = diferencia(de(s, 'exceso'), de('nada', 'exceso'));
  const c1 = llega(o.iCome, EXCESO);
  const c2 = s === 's3-estaciones' ? c1 : llega(o.dCome, EXCESO); // con estaciones, el control es el suyo y va aparte
  o.come = siVale(c1 === 'NO' || c2 === 'NO' ? 'NO' : c1 === 'SÍ' && c2 === 'SÍ' ? 'SÍ' : 'NO CONCLUYENTE');
  o.k = ok.filter((r) => r.conviven).length;
  o.n = ok.length;
  const neutras = ok.filter((r) => r.dosNeutra >= DURA).length;
  const m = mayoria(o.k, o.n);
  o.p = m.p;
  // Sin que la carroña se aproveche no hay oficio que buscar: la premisa manda.
  o.dos = neutras > 1 ? 'SIN CONTESTAR: también salen dos grupos en la cifra que no hace nada'
    : m.r === 'SÍ' && o.come !== 'SÍ' ? `NO CONCLUYENTE (hay dos grupos, pero la 1 da ${o.come})` : siVale(m.r);
  if (o.dos === 'SÍ') {
    const g = (c) => intervalo(ok.filter((r) => r.conviven).map((r) => r[c]));
    o.iOficio = g('altoAjena');
    o.iNoPropia = g('altoNoPropia');
    o.iGrupo = g('altoSinAltos');
    const mitad = (bajo, alto) => (bajo.a > 0.5 ? 'SÍ' : alto.b < 0.5 ? 'NO' : 'NO CONCLUYENTE');
    o.oficio = mitad(o.iOficio, o.iNoPropia);
    o.grupo = mitad(o.iGrupo, o.iGrupo);
  } else o.oficio = `NO PROCEDE: la 2 da ${o.dos}`;
  // 3c. Especialistas aparte o todos un poco: por la dieta de cada organismo, no por la media del grupo.
  o.iAlgo = intervalo(de(s, 'dietaAlgo'));
  o.kDietas = ok.filter((r) => r.dosDietas >= DURA).length;
  o.dieta = siVale(o.come !== 'SÍ' ? `NO PROCEDE: la 1 da ${o.come}`
    : mayoria(o.kDietas, o.n).r === 'SÍ' ? 'ESPECIALISTAS APARTE' : o.iAlgo.a > 0.5 ? 'TODOS COMEN UN POCO' : 'NO CONCLUYENTE');
  o.iViven = intervalo(de(s, 'vivenCarrona'));
}
di(`1. ¿Se aprovecha la carroña? La cifra de comerla supera a la que no hace nada en ${EXCESO} o más, y más que en «nada»`);
di(`2. ¿Conviven dos grupos? Hueco en el reparto de la cifra carroñera en el ${100 * DURA} % de las muestras; SÍ si pasa en más de la mitad de los mundos (intervalo exacto del 95 %)`);
di('3. ¿Es un oficio? El grupo alto saca más de la mitad de su energía de carroña que no es de presas suyas (SÍ, contando solo la que seguro que no; NO, si no llega ni contando la dudosa)');
di('3c. ¿Especialistas aparte o todos comen un poco? Especialistas: dos picos en la parte de carroña de la dieta de cada uno, en más de la mitad de los mundos. Un poco: más de la mitad de los organismos saca de ella del 5 al 50 %');
di('3b. ¿Se sostiene sin lo que mata su propio grupo? Más de la mitad de su energía, de muertos que no mató nadie de cifra ≥ 25');
for (const [s, o] of respuesta) {
  di(`- ${s} (${NOMBRES[s]})`);
  di(`    1: ${o.come}${o.iCome ? ` · exceso ${ver(o.iCome)}; más que en «nada», ${ver(o.dCome)}` : ''}`);
  di(`    2: ${o.dos}${o.p ? ` · ${o.k} de ${o.n} semillas [${cifras(o.p.a)}; ${cifras(o.p.b)}]` : ''}`);
  di(`    3: ${o.oficio}${o.iOficio ? ` · ajena segura ${ver(o.iOficio)}; con la dudosa ${ver(o.iNoPropia)}` : ''}${o.iViven ? ` · viven sobre todo de la carroña ${ver(o.iViven)} de los organismos de un día o más` : ''}`);
  if (o.dieta) di(`    3c: ${o.dieta} · dos picos en ${o.kDietas} de ${o.n} semillas; del 5 al 50 %, ${ver(o.iAlgo)} de los organismos`);
  if (o.grupo) di(`    3b: ${o.grupo} · ${ver(o.iGrupo)}`);
}
const umbral = (titulo, casos) => {
  di(titulo);
  const r = casos.map(([s, q]) => ({ q, r: respuesta.get(s)?.dos ?? SIN }));
  for (const c of r) di(`- ${c.q}: ${c.r}`);
  const si = r.filter((c) => c.r === 'SÍ');
  const no = r.filter((c) => c.r === 'NO');
  di(`  => ${si.length && no.length ? `hay dos grupos con ${si.map((c) => c.q).join(' y ')}, y no con ${no.map((c) => c.q).join(' y ')}` : `no se ha encontrado el umbral (${si.length ? 'ninguna da NO' : 'ninguna da SÍ'})`}`);
};
umbral('4a. ¿Cuánto tiene que compensar especializarse? (pregunta 2 según s, con 0,1 % por ciclo)', [['s1', 's = 1'], ['s2', 's = 2'], ['s2.5', 's = 2,5'], ['s3', 's = 3']]);
umbral('4b. ¿Cuánto tiene que durar la carroña? (pregunta 2 según la descomposición, con s = 3)', [['s3', '0,1 % por ciclo'], ['s3-d0.002', '0,2 %'], ['s3-d0.003', '0,3 %'], ['s3-d0.01', '1 %']]);
di('5. ¿Hace falta que haya quien ataque para que convivan dos grupos? (s3 frente a s3-sin-ataque-igual, en la que queda la misma carroña)');
{
  const a = respuesta.get('s3')?.dos ?? SIN;
  const b = respuesta.get('s3-sin-ataque-igual')?.dos ?? SIN;
  const [ca, cb] = ['s3', 's3-sin-ataque-igual'].map((s) => media(de(s, 'generada')));
  const igualada = Math.abs(cb / ca - 1) <= IGUALADA;
  if (Number.isFinite(cb / ca)) di(`- carroña que queda por organismo y ciclo, sin ataques entre con ataques: ${cifras(cb / ca)} (vale entre ${1 - IGUALADA} y ${1 + IGUALADA})`);
  di(`  => ${a !== 'SÍ' ? `NO PROCEDE: con ataques, la 2 da ${a}` : b !== 'NO' && b !== 'SÍ' ? b : !igualada ? 'NO CONCLUYENTE: no ha quedado la misma carroña' : b === 'NO' ? 'SÍ' : 'NO'}`);
  // Que haya dos grupos no quiere decir que uno viva de la carroña: lo mismo, con la 3.
  const oa = respuesta.get('s3')?.oficio ?? SIN;
  const ob = b === 'NO' ? 'NO' : respuesta.get('s3-sin-ataque-igual')?.oficio ?? SIN;
  di(`5b. ¿Y para que uno de ellos viva sobre todo de la carroña? (la 3)`);
  di(`  => ${oa !== 'SÍ' ? `NO PROCEDE: con ataques, la 3 da ${oa}` : ob !== 'NO' && ob !== 'SÍ' ? ob : !igualada ? 'NO CONCLUYENTE: no ha quedado la misma carroña' : ob === 'NO' ? 'SÍ' : 'NO'}`);
  di(`  sin igualar la carroña (s3-sin-ataque), la 2 da ${respuesta.get('s3-sin-ataque')?.dos ?? SIN}`);
}
di('6. ¿Cambia la vida de los demás (cifra carroñera < 25) si a mitad de simulación deja de haber carroña? Rama sin − rama con, desde el mismo estado; intervalos del 97,5 %, porque son dos medidas');
if (!completa('s3') || !de('s3', 'ramaDefensa').length) di(`  => ${SIN}`);
else {
  const juzga = (i, minimo) => ((i.a > 0 || i.b < 0) && Math.abs(i.m) >= minimo ? 'SÍ' : i.a > -minimo && i.b < minimo ? 'NO' : 'NO CONCLUYENTE');
  const d = intervalo(de('s3', 'ramaDefensa'), 0.975);
  const c = intervalo(de('s3', 'ramaComidos'), 0.975);
  const rd = linea(`su defensa cambia ${CAMBIO_DEFENSA} unidad o más`, juzga(d, CAMBIO_DEFENSA), d);
  const rc = linea(`se los comen un ${100 * CAMBIO_COMIDOS} % más o menos que antes`, juzga(c, CAMBIO_COMIDOS), c);
  const premisa = respuesta.get('s3').dos;
  di(`  => ${premisa !== 'SÍ' ? `NO PROCEDE como pregunta sobre «los demás»: la 2 da ${premisa}` : rd === 'SÍ' || rc === 'SÍ' ? 'SÍ' : rd === 'NO' && rc === 'NO' ? 'NO' : 'NO CONCLUYENTE'}`);
  di(`  sin veredicto: comidos por organismo, contando a todos, en tanto por uno, ${ver(intervalo(de('s3', 'ramaComidosTodos')))}`);
  di(`  sin veredicto: los que se comen entre sí los demás, en tanto por uno, ${ver(intervalo(de('s3', 'ramaComidosPorDemas')))} (si solo faltan las capturas de los de G alta, esto no cambia)`);
  di(`  sin veredicto: su ataque ${ver(intervalo(de('s3', 'ramaAtaque')))} · su fotosíntesis ${ver(intervalo(de('s3', 'ramaFoto')))} · cuántos son (en tanto por uno) ${ver(intervalo(de('s3', 'ramaPoblacion')))} · población total ${ver(intervalo(de('s3', 'ramaTodos')))} · en la rama sin carroña, parte con cifra ≥ 25 ${ver(intervalo(de('s3', 'ramaAltos')))}`);
}
di('7. ¿Aparece el grupo si no estaba al llegar la carroña? Es la 2 en s3-tarde y s2-tarde');
for (const s of ['s3-tarde', 's2-tarde']) di(`- ${s}: ${respuesta.get(s)?.dos ?? SIN}`);
di(`8. ¿Es la carroña lo que mantiene al grupo? En la rama sin ella, los de cifra ≥ 25 bajan del ${100 * LADO} %`);
if (!completa('s3') || !de('s3', 'ramaAltos').length) di(`  => ${SIN}`);
else {
  const i = intervalo(de('s3', 'ramaAltos'));
  const premisa = respuesta.get('s3').dos;
  di(`  => ${premisa !== 'SÍ' ? `NO PROCEDE: la 2 da ${premisa}` : i.b < LADO ? 'SÍ' : i.a > LADO ? 'NO' : 'NO CONCLUYENTE'} · sin carroña ${ver(i)}; con ella ${ver(intervalo(de('s3', 'ramaAltosCon')))}`);
}
if (porEstacion.size) {
  di('9. Exploratorio, sin veredicto: con noche y estaciones, por franja de latitud (de norte a sur) y cuarto del año (el primero empieza en el equinoccio de marzo)');
  for (const [s, v] of porEstacion) {
    di(`- ${s} (${v.length} semillas): organismos por casilla / parte con cifra ≥ 25 / parte de lo ingresado que es carroña`);
    for (let c = 0; c < 4; c++) {
      di(`  cuarto ${c + 1}: ${Array.from({ length: 8 }, (_, k) => {
        const z = (q) => sum(v.map((x) => x.s[c][k][q]));
        return `${cifras(z(0) / sum(v.map((x) => x.n[c])) / 256, 2)}/${cifras(z(6) / z(0), 2)}/${cifras(z(5) / (z(3) + z(4) + z(5)), 2)}`;
      }).join('  ')}`);
    }
  }
  if (series.has('nada-estaciones') && series.has('s3-estaciones')) di(`  exceso de la cifra carroñera, con carroña menos sin ella: ${ver(diferencia(de('s3-estaciones', 'exceso'), de('nada-estaciones', 'exceso')))}`);
}

di('10. Posterior a los datos: carroña por casilla, la que hay y la que habría si nadie la comiera; y mundos con dos grupos');
for (const s of ['s1', 's2', 's2.5', 's3', 's3-d0.002', 's3-mitad', 's3-cuerpo0', 's3-d0.003', 's3-d0.01', 'minima', 's3-tarde', 's3-estaciones', 's3-sin-ataque', 's3-sin-ataque-igual', 's2-tarde']) {
  if (series.has(s)) di(`- ${s}: hay ${ver(intervalo(de(s, 'hayPorCasilla')))}, habría ${ver(intervalo(de(s, 'habriaSinNadie')))} · ${validas(s).filter((r) => r.conviven).length} de ${validas(s).length}`);
}
if (de('s3', 'ramaDias').length) di(`- en la rama sin carroña de s3, los de cifra ≥ 25 ya son menos del 0,1 % a los ${Math.max(...de('s3', 'ramaDias'))} días como mucho (la primera muestra es a los 20)`);

for (const s of ['s3', 's3-tarde', 's3-estaciones']) {
  if (series.has(s)) di(`- ${s}: de los de cifra ≥ 25 con un día o más, sacan de la carroña más de la mitad de su energía ${ver(intervalo(de(s, 'altosMitad')))}, y el 90 % o más, ${ver(intervalo(de(s, 'altosSolo')))} · organismos del grupo alto ${ver(intervalo(validas(s).map((r) => r.altoParte * r.N)))}`);
}

const informe = lineas.join('\n') + '\n';
process.stdout.write(informe);
if (resultados) {
  mkdirSync(resultados, { recursive: true });
  writeFileSync(join(resultados, 'informe.txt'), informe);
  const todas = [...series.values()].flat();
  const valor = (v) => (typeof v === 'number' ? numeroCsv(v) : v === true ? 'si' : v === false ? 'no' : v ?? '');
  const campos = [...new Set(todas.flatMap((r) => Object.keys(r)))];
  writeFileSync(join(resultados, 'semillas.csv'), [campos.join(';'), ...todas.map((r) => campos.map((c) => valor(r[c])).join(';'))].join('\n') + '\n');
  const porAnio = Object.keys(anuales[0]);
  writeFileSync(join(resultados, 'anios.csv'), [porAnio.join(';'), ...anuales.map((r) => porAnio.map((c) => valor(r[c])).join(';'))].join('\n') + '\n');
  writeFileSync(join(resultados, 'repartos.csv'), [['serie', 'semilla', 'anio', ...Array.from({ length: 20 }, (_, k) => `de${5 * k}a${5 * k + 5}`)].join(';'), ...repartos.map((f) => f.map(valor).join(';'))].join('\n') + '\n');
}
