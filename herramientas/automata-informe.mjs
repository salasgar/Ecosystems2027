// Informe del experimento 20 a partir de los CSV de herramientas/automata.mjs: aplica los
// criterios de la ficha, escribe resultados/informe.txt y resultados/reglas.csv, y dibuja las gráficas.
//
//   node herramientas/automata-informe.mjs --carpeta experimentos/20-automatas-presa-depredador
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { leerRegla } from '../js/automatas/regla.js';

const i0 = process.argv.indexOf('--carpeta');
const CARPETA = process.argv[i0 + 1];
if (i0 < 0 || !CARPETA) { console.error('Falta --carpeta'); process.exit(1); }
const R = `${CARPETA}/resultados`, IMG = `${CARPETA}/imagenes`;
mkdirSync(IMG, { recursive: true });

const TEXTO = new Set(['regla', 'grupo', 'nota', 'quedan', 'clase', 'tipo', 'figura', 'ejemploCopia', 'que']);
function leer(nombre) {
  const ruta = `${R}/${nombre}.csv`;
  const crudo = existsSync(ruta) ? readFileSync(ruta, 'utf8') : gunzipSync(readFileSync(`${ruta}.gz`)).toString();
  const [cab, ...filas] = crudo.trim().split('\n').map((l) => l.split(';'));
  return filas.map((f) => Object.fromEntries(cab.map((c, i) => [c, TEXTO.has(c) ? f[i] : f[i] === 'siempre' ? Infinity : f[i] === '' || f[i] === undefined ? NaN : Number(f[i].replace(',', '.'))])));
}
const agrupar = (filas, clave) => { const m = new Map(); for (const f of filas) { const k = clave(f); if (!m.has(k)) m.set(k, []); m.get(k).push(f); } return m; };
const media = (l) => (l.length ? l.reduce((a, b) => a + b, 0) / l.length : NaN);
const mediana = (l) => { const o = l.filter(Number.isFinite).sort((a, b) => a - b); return o.length ? o[o.length >> 1] : NaN; };
const es = (v, n = 3) => (v === Infinity ? 'siempre' : Number.isFinite(v) ? String(Number(v.toPrecision(n))).replace('.', ',') : '—');
const pc = (a, b) => `${(100 * a / b).toFixed(1).replace('.', ',')} %`;
const lineas = [];
const di = (s = '') => lineas.push(s);

// ---------------------------------------------------------------- 1. El mapa de la familia

const barrido = leer('barrido');
const claseDe = (f) => (f.quedan === 'nadie' ? 'nadie' : `${f.quedan}, ${f.periodo === 0 ? 'sin repetirse' : f.periodo === 1 ? 'quieto' : f.periodo <= 60 ? 'ciclo corto' : 'ciclo largo'}`);
const porRegla = agrupar(barrido, (f) => f.regla);
const claseRegla = new Map();
for (const [regla, fs] of porRegla) {
  const c = [...agrupar(fs, claseDe)].sort((x, y) => y[1].length - x[1].length)[0];
  claseRegla.set(regla, c[1].length >= 3 ? c[0] : 'depende de la sopa');
}
const esRica = (r) => porRegla.get(r).length === 4 && porRegla.get(r).every((f) => f.quedan === 'ambos' && f.periodo === 0);
const con = [...porRegla.keys()].filter((r) => leerRegla(r).a > 0), sin = [...porRegla.keys()].filter((r) => leerRegla(r).a === 0);
const ricas = con.filter(esRica);
di(`1. EL MAPA DE LA FAMILIA: ${con.length} reglas con depredadores y ${sin.length} sin ellos, 4 sopas cada una`);
const CLASES = ['nadie', 'presas, quieto', 'presas, ciclo corto', 'presas, ciclo largo', 'presas, sin repetirse', 'ambos, quieto', 'ambos, ciclo corto', 'ambos, ciclo largo', 'ambos, sin repetirse', 'depende de la sopa'];
di(`${'clase'.padEnd(26)}${'con depredadores'.padEnd(22)}sin depredadores`);
for (const c of CLASES) {
  const a = con.filter((r) => claseRegla.get(r) === c).length, b = sin.filter((r) => claseRegla.get(r) === c).length;
  di(`${c.padEnd(26)}${`${a} (${pc(a, con.length)})`.padEnd(22)}${b} (${pc(b, sin.length)})`);
}
di(`Reglas ricas (las cuatro sopas con las dos especies y sin repetirse): ${ricas.length} (${pc(ricas.length, con.length)})`);
for (const [nombre, clave] of [['primer número de B', (r) => leerRegla(r).nace[0]], ['a', (r) => leerRegla(r).a], ['b', (r) => leerRegla(r).b], ['h', (r) => leerRegla(r).h]]) {
  di(`  según ${nombre}: ${[...agrupar(con, clave)].sort((x, y) => x[0] - y[0]).map(([k, l]) => `${k}: ${pc(l.filter(esRica).length, l.length)}`).join(' · ')}`);
}
const oscilaSopa = (f, min, max) => f.periodo >= min && f.periodo <= max && f.nitidez >= 0.3 && f.coherencia >= 0.5 && f.desfase > 0 && f.desfase < 0.5;
{
  const v = ricas.flatMap((r) => porRegla.get(r));
  di(`En las sopas de las reglas ricas (tablero de 128): el depredador va detrás (desfase entre 0 y 0,5 y coherencia ≥ 0,5) en ${pc(v.filter((f) => f.desfase > 0 && f.desfase < 0.5 && f.coherencia >= 0.5).length, v.length)}; amplitud relativa de la presa, mediana ${es(mediana(v.map((f) => f.cvPresas)))}; ≥ 5 % en ${pc(v.filter((f) => f.cvPresas >= 0.05).length, v.length)}`);
  di(`  reglas ricas que cumplen todo el criterio de oscilación en las cuatro sopas: ${ricas.filter((r) => porRegla.get(r).every((f) => f.cvPresas >= 0.05 && oscilaSopa({ ...f, periodo: f.periodoPico }, 6, 512))).length}`);
}

// ---------------------------------------------------------------- 2. Conway con depredadores

di(); di('2. B3/S23 CON DEPREDADORES (10 sopas de 128 y 10 de 256, hasta 20 000 pasos)');
di(`${'regla'.padEnd(20)}lado  sopas con depredadores al final  de ellas sin repetirse  último paso con depredadores (mediana, máximo)  presas al final`);
for (const [k, fs] of [...agrupar(leer('conway'), (f) => `${f.regla.padEnd(20)}${f.lado}`)].sort()) {
  const vivos = fs.filter((f) => f.depredadores > 0);
  const idos = fs.filter((f) => !(f.depredadores > 0)).map((f) => f.ultimoPasoConDepredadores);
  di(`${k.padEnd(26)}${String(vivos.length).padEnd(33)}${String(vivos.filter((f) => f.periodo === 0).length).padEnd(24)}${`${es(mediana(idos), 4)}, ${idos.length ? Math.max(...idos) : '—'}`.padEnd(48)}${es(media(fs.map((f) => f.presas / f.lado ** 2)))}`);
}

// ---------------------------------------------------------------- 3 a 5. Las reglas a fondo

const seleccion = leer('seleccion');
const grupos = new Map(seleccion.map((f) => [f.regla, f.grupo]));
grupos.set('B3/S23/a0/b1/h0', 'control'); grupos.set('B12345678/S012345678/a0/b1/h0', 'control');
const G = (n) => agrupar(leer(n), (f) => f.regla);
const duracion = G('duracion'), tamanos = G('tamanos'), sens = G('sensibilidad'), ondas = G('ondas'), censo = G('censo'), construir = G('construir');
const censadas = leer('censo').filter((f) => f.clase !== 'total');
const fondo = [];
const curvas = [];
for (const [regla, grupo] of grupos) {
  const x = { regla, grupo };
  const du = duracion.get(regla) ?? [];
  const sigue = (f) => f.periodo === 0 && f.presas > 0 && f.depredadores > 0;
  for (const lado of [64, 128, 256]) { const l = du.filter((f) => f.lado === lado); x[`dura${lado}`] = `${l.filter(sigue).length}/${l.length}`; }
  x.convivenciaDura = [128, 256].every((lado) => du.some((f) => f.lado === lado) && du.filter((f) => f.lado === lado).every(sigue)) ? 'sí' : 'no';
  const ta = tamanos.get(regla) ?? [];
  const l128 = ta.filter((f) => f.lado === 128 && f.conviven);
  x.sopas128 = l128.length;
  Object.assign(x, { cvPresas: media(l128.map((f) => f.cvPresas)), cvDepredadores: media(l128.map((f) => f.cvDepredadores)), periodo: mediana(l128.map((f) => f.periodo)), nitidez: media(l128.map((f) => f.nitidez)), desfase: mediana(l128.map((f) => f.desfase)), coherencia: media(l128.map((f) => f.coherencia)) });
  x.oscila = l128.filter((f) => oscilaSopa(f, 6, 512) && f.cvPresas >= 0.05).length >= 5 ? 'sí' : 'no';
  x.cuarto = x.oscila === 'sí' && x.desfase >= 0.15 && x.desfase <= 0.35 ? 'sí' : 'no';
  x.cvVentana = media(l128.map((f) => f.cvPresasVentana)); x.periodoVentana = mediana(l128.map((f) => f.periodoVentana)); x.desfaseVentana = mediana(l128.map((f) => f.desfaseVentana));
  // Pendiente de log(amplitud) frente a log(lado), con las sopas en las que siguen conviviendo y algo se mueve.
  const puntos = ta.filter((f) => f.lado >= 64 && f.conviven && f.cvPresas > 0).map((f) => [Math.log(f.lado), Math.log(f.cvPresas)]);
  if (new Set(puntos.map((p) => p[0])).size >= 3) {
    const mx = media(puntos.map((p) => p[0])), my = media(puntos.map((p) => p[1]));
    x.alfa = -puntos.reduce((s, [a, b]) => s + (a - mx) * (b - my), 0) / puntos.reduce((s, [a]) => s + (a - mx) ** 2, 0);
  }
  curvas.push({ regla, grupo, puntos: [32, 64, 128, 256, 512].map((lado) => [lado, media(ta.filter((f) => f.lado === lado && f.conviven && f.cvPresas > 0).map((f) => f.cvPresas))]).filter((p) => Number.isFinite(p[1])) });
  const se = sens.get(regla) ?? [];
  x.cambios = se.length;
  x.explotan = se.filter((f) => f.d1000 >= 0.5 * f.distanciaAjenos * 65536).length;
  x.seBorran = se.filter((f) => f.d1000 === 0).length;
  x.caos = se.length && x.explotan >= se.length / 2 ? 'sí' : 'no';
  x.velocidad = mediana(se.filter((f) => f.paso40 > 0).map((f) => 40 / f.paso40));
  const on = (ondas.get(regla) ?? []);
  const espera = [10, 20, 30, 50, 75, 100, 150, 200, 300, 400, 600].find((n) => n >= 3 * x.periodoVentana);
  x.actividad = media(on.map((f) => f.actividad)); x.longitud = media(on.map((f) => f.longitud));
  x.nucleo95 = media(on.map((f) => f.duracion95)); x.parteLarga = espera ? media(on.map((f) => f[`parte${espera}`])) : NaN;
  x.espirales = !on.length ? '—' : !espera ? 'no se puede decir' : x.parteLarga >= 0.25 && x.actividad >= 0.01 ? 'sí' : 'no';
  const figs = agrupar(censadas.filter((f) => f.regla === regla), (f) => f.figura);
  const solas = [...figs.values()].filter((fs) => new Set(fs.map((f) => f.semilla)).size >= 2).map((fs) => ({ ...fs[0], sopas: fs.length, veces: fs.reduce((s, f) => s + f.veces, 0) }));
  x.solas = solas;
  for (const [nombre, clase] of [['fijas', 'fija'], ['osciladores', 'oscilador'], ['naves', 'nave']]) {
    x[`${nombre}Puras`] = solas.filter((f) => f.clase === clase && f.tipo !== 'mixta').length;
    x[`${nombre}Mixtas`] = solas.filter((f) => f.clase === clase && f.tipo === 'mixta').length;
  }
  const co = construir.get(regla)?.[0];
  x.construirNavesMixtas = co?.navesMixtas; x.construirOsciladoresMixtos = co?.osciladoresMixtos; x.seCopian = co?.seCopian; x.seCopianMixtas = co?.seCopianMixtas;
  fondo.push(x);
}
const COLUMNAS = Object.keys(fondo[0]).concat('alfa').filter((k, i, l) => k !== 'solas' && l.indexOf(k) === i);
writeFileSync(`${R}/reglas.csv`, `${COLUMNAS.join(';')}\n${fondo.map((x) => COLUMNAS.map((k) => (typeof x[k] === 'number' ? (Number.isFinite(x[k]) ? es(x[k], 4) : '') : x[k] ?? '')).join(';')).join('\n')}\n`);

const tabla = (titulo, columnas) => {
  di(); di(titulo);
  di(['regla'.padEnd(28), 'grupo'.padEnd(9), ...columnas.map(([n, , w = 11]) => n.padEnd(w))].join(''));
  for (const x of fondo) di([x.regla.padEnd(28), x.grupo.padEnd(9), ...columnas.map(([, f, w = 11]) => { const v = typeof f === 'function' ? f(x) : x[f]; return String(typeof v === 'number' ? es(v) : v ?? '—').padEnd(w); })].join(''));
};
tabla('3. CONVIVENCIA: sopas en que siguen las dos especies sin repetirse a los 100 000 pasos', [['lado 64', 'dura64'], ['lado 128', 'dura128'], ['lado 256', 'dura256'], ['dura', 'convivenciaDura']]);
tabla('4. OSCILACIONES en el tablero de 128 (amplitud = desviación / media) y en ventanas de 16 × 16', [['ampl.pres', 'cvPresas'], ['ampl.dep', 'cvDepredadores'], ['periodo', 'periodo'], ['nitidez', 'nitidez'], ['desfase', 'desfase'], ['coher.', 'coherencia'], ['OSCILA', 'oscila', 8], ['1/4', 'cuarto', 5], ['ampl.vent', 'cvVentana'], ['per.vent', 'periodoVentana'], ['desf.vent', 'desfaseVentana'], ['alfa', 'alfa']]);
tabla('5. CAMBIAR UNA CASILLA', [['cambios', 'cambios'], ['llegan lejos', 'explotan', 14], ['se borran', 'seBorran'], ['CAOS', 'caos', 7], ['casillas/paso', 'velocidad']]);
tabla('6. FIGURAS que aparecen solas (en 2 sopas o más de 12), puras / mixtas; a la derecha, lo que se puede construir en 4 × 3', [['fijas', (x) => `${x.fijasPuras}/${x.fijasMixtas}`], ['oscil.', (x) => `${x.osciladoresPuras}/${x.osciladoresMixtas}`], ['naves', (x) => `${x.navesPuras}/${x.navesMixtas}`], ['4x3 naves mixtas', 'construirNavesMixtas', 18], ['4x3 oscil. mixtos', 'construirOsciladoresMixtos', 18], ['se copian', 'seCopian'], ['(mixtas)', 'seCopianMixtas']]);
tabla('7. ONDAS: longitud de correlación, núcleos y espirales', [['actividad', 'actividad'], ['longitud', 'longitud'], ['núcleo p95', 'nucleo95'], ['per.vent', 'periodoVentana'], ['parte≥3per', 'parteLarga'], ['ESPIRALES', 'espirales']]);

const cuenta = (lista, f) => `${lista.filter(f).length} de ${lista.length}`;
di(); di('RESUMEN por grupos');
for (const g of ['azar', 'oscila', 'figuras', 'piloto']) {
  const l = fondo.filter((x) => x.grupo === g);
  di(`${g.padEnd(9)}la convivencia dura: ${cuenta(l, (x) => x.convivenciaDura === 'sí')} · oscilan: ${cuenta(l, (x) => x.oscila === 'sí')} · α (mediana): ${es(mediana(l.map((x) => x.alfa)))} · caos: ${cuenta(l, (x) => x.caos === 'sí')} · con naves mixtas: ${cuenta(l, (x) => x.navesMixtas > 0)} · espirales: ${cuenta(l, (x) => x.espirales === 'sí')}`);
}

di(); di('8. LAS FIGURAS MIXTAS QUE SE MUEVEN O LATEN, más frecuentes en el censo (en 2 sopas o más)');
const mixtas = fondo.flatMap((x) => x.solas.filter((f) => f.tipo === 'mixta' && f.clase !== 'fija').map((f) => ({ ...f, regla: x.regla })));
for (const f of mixtas.sort((a, b) => b.veces - a.veces).slice(0, 40)) di(`${f.regla.padEnd(26)}${f.clase.padEnd(10)} periodo ${String(f.periodo).padEnd(4)} se mueve ${f.dx},${f.dy}  organismo más viejo ${es(f.vidaMaxima).padEnd(8)} veces ${String(f.veces).padEnd(6)} sopas ${String(f.sopas).padEnd(3)} ${f.figura}`);
const mov = mixtas.filter((f) => f.clase === 'nave');
di(`Naves mixtas distintas: ${mov.length}; en ${mov.filter((f) => Number.isFinite(f.vidaMaxima)).length} todos sus organismos mueren y se renuevan. Organismo que más dura, mediana: ${es(mediana(mov.map((f) => f.vidaMaxima)))} pasos.`);

di(); di('9. TODA LA FAMILIA');
const bf = leer('barrido-figuras');
const conNave = new Set(bf.filter((f) => f.clase === 'nave' && f.tipo === 'mixta').map((f) => f.regla));
const conOsc = new Set(bf.filter((f) => f.clase === 'oscilador' && f.tipo === 'mixta').map((f) => f.regla));
di(`Reglas con naves mixtas en el barrido (2 sopas): ${conNave.size} (${pc(conNave.size, con.length)}); de las ricas, ${ricas.filter((r) => conNave.has(r)).length} (${pc(ricas.filter((r) => conNave.has(r)).length, ricas.length)}). Con osciladores mixtos: ${conOsc.size} (${pc(conOsc.size, con.length)})`);
const formas = agrupar(bf.filter((f) => f.clase === 'nave' && f.tipo === 'mixta'), (f) => f.figura);
di(`Formas distintas de nave mixta: ${formas.size}. Las que salen en más reglas:`);
for (const [figura, fs] of [...formas].map(([k, l]) => [k, new Set(l.map((f) => f.regla)), l[0]]).sort((a, b) => b[1].size - a[1].size).slice(0, 12).map(([k, s, f]) => [k, [s, f]])) di(`  ${String(fs[0].size).padEnd(6)} reglas  periodo ${fs[1].periodo}, se mueve ${fs[1].dx},${fs[1].dy}  ${figura}`);
const sem = leer('semillas');
const semCon = sem.filter((f) => leerRegla(f.regla).a > 0), semSin = sem.filter((f) => leerRegla(f.regla).a === 0);
di(`Figuras de 3 × 2: con nave mixta, ${semCon.filter((f) => f.navesMixtas > 0).length} reglas (${pc(semCon.filter((f) => f.navesMixtas > 0).length, semCon.length)}); con alguna que se copia, ${semCon.filter((f) => f.seCopian > 0).length} con depredadores y ${semSin.filter((f) => f.seCopian > 0).length} sin ellos; con alguna MIXTA que se copia, ${semCon.filter((f) => f.seCopianMixtas > 0).length}`);
for (const f of semCon.filter((g) => g.seCopianMixtas > 0).slice(0, 25)) di(`  ${f.regla.padEnd(26)} ${f.ejemploCopia} (paso ${f.pasoCopia}); ${f.seCopianMixtas} figuras`);

writeFileSync(`${R}/informe.txt`, `${lineas.join('\n')}\n`);
console.log(lineas.join('\n'));

// ---------------------------------------------------------------- gráficas

const ESTILO = `<style>
  text { font: 12px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; fill: #1f2328; }
  .suave { fill: #5d646d; } .titulo { font-size: 13px; font-weight: 600; }
  .rejilla { stroke: #dcd8ce; stroke-width: 1; } .fondo { fill: #fbfaf7; }
  .linea { fill: none; stroke-width: 2; stroke-linejoin: round; } .gris { stroke: #b9b7ae; stroke-width: 1.5; }
  .presa { stroke: #257de0; } .depredador { stroke: #f47230; } .ref { fill: none; stroke: #5d646d; stroke-width: 1.2; stroke-dasharray: 4 3; }
  .p0 { fill: #ebe8e0; } .p1 { fill: #cde2fb; } .p2 { fill: #86b6ef; } .p3 { fill: #3987e5; } .p4 { fill: #1c5cab; } .p5 { fill: #0d366b; }
  @media (prefers-color-scheme: dark) {
    text { fill: #e6e3dc; } .suave { fill: #a0a6ae; } .rejilla { stroke: #333941; } .fondo { fill: #1d2126; } .gris { stroke: #59606a; }
    .presa { stroke: #338ced; } .depredador { stroke: #e76624; } .ref { stroke: #a0a6ae; }
    .p0 { fill: #2a2f36; } .p1 { fill: #104281; } .p2 { fill: #1c5cab; } .p3 { fill: #3987e5; } .p4 { fill: #86b6ef; } .p5 { fill: #cde2fb; }
  }
</style>`;
const svg = (nombre, w, h, cuerpo) => writeFileSync(`${IMG}/${nombre}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">\n${ESTILO}\n<rect class="fondo" width="${w}" height="${h}"/>\n${cuerpo.join('\n')}\n</svg>\n`);
const T = (x, y, s, clase = '', ancla = 'start') => `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" class="${clase}" text-anchor="${ancla}">${s}</text>`;

{ // Mapa de la familia: qué parte de las 27 reglas de cada pareja B, S es rica.
  const filas = [...new Set(con.map((r) => leerRegla(r).nace.join('')))], cols = [...new Set(con.map((r) => leerRegla(r).vive.join('')))].sort((a, b) => a[0] - b[0] || a.length - b.length);
  const m = agrupar(con, (r) => `${leerRegla(r).nace.join('')}/${leerRegla(r).vive.join('')}`);
  const L = 22, x0 = 66, y0 = 104, c = [];
  c.push(T(12, 22, 'Parte de las 27 reglas (a, b, h) de cada pareja B, S en las que presas y depredadores conviven', 'titulo'), T(12, 40, 'Cuatro sopas en un tablero de 128 × 128, 6 000 pasos, sin repetirse', 'suave'));
  const NIVELES = ['ninguna', 'hasta 1/5', 'hasta 2/5', 'hasta 3/5', 'hasta 4/5', 'más'];
  NIVELES.forEach((n, i) => c.push(`<rect class="p${i}" x="${x0 + i * 92}" y="${50}" width="12" height="12" rx="2"/>`, T(x0 + i * 92 + 17, 60, n, 'suave')));
  filas.forEach((f, j) => {
    c.push(T(x0 - 6, y0 + j * L + 15, `B${f}`, '', 'end'));
    cols.forEach((s, i) => {
      const l = m.get(`${f}/${s}`) ?? [];
      const q = l.length ? l.filter(esRica).length / l.length : 0;
      c.push(`<rect class="p${q === 0 ? 0 : Math.min(5, Math.ceil(q * 5 - 1e-9))}" x="${x0 + i * L + 1}" y="${y0 + j * L + 1}" width="${L - 2}" height="${L - 2}" rx="2"><title>B${f}/S${s}: ${l.filter(esRica).length} de ${l.length}</title></rect>`);
    });
  });
  cols.forEach((s, i) => c.push(`<text class="suave" transform="translate(${x0 + i * L + 15},${y0 - 5}) rotate(-45)" style="font-size:9.5px">S${s}</text>`));
  svg('familia', x0 + cols.length * L + 40, y0 + filas.length * L + 14, c);
}

{ // Amplitud frente a tamaño.
  const w = 640, h = 380, x0 = 62, x1 = 470, y0 = 58, y1 = 330, c = [];
  const vals = curvas.flatMap((k) => k.puntos.map((p) => p[1]));
  const lo = Math.floor(Math.log10(Math.min(...vals))), hi = Math.ceil(Math.log10(Math.max(...vals)));
  const X = (l) => x0 + (x1 - x0) * (Math.log2(l) - 5) / 4, Y = (v) => y1 - (y1 - y0) * (Math.log10(v) - lo) / (hi - lo);
  c.push(T(12, 22, 'Cuanto mayor es el tablero, menos oscila la población entera', 'titulo'), T(12, 40, 'Amplitud relativa de las presas (desviación / media). Una línea por regla; escalas logarítmicas', 'suave'));
  for (let k = lo; k <= hi; k++) c.push(`<line class="rejilla" x1="${x0}" x2="${x1}" y1="${Y(10 ** k)}" y2="${Y(10 ** k)}"/>`, T(x0 - 6, Y(10 ** k) + 4, `${String(100 * 10 ** k).replace('.', ',').slice(0, 6)} %`, 'suave', 'end'));
  for (const l of [32, 64, 128, 256, 512]) c.push(T(X(l), y1 + 18, String(l), 'suave', 'middle'));
  c.push(T((x0 + x1) / 2, y1 + 38, 'lado del tablero', 'suave', 'middle'));
  const DEST = [['B3/S0123456/a3/b1/h0', 'presa'], ['B2/S5/a1/b3/h1', 'depredador']];
  for (const k of [...curvas].sort((a, b) => DEST.some((d) => d[0] === a.regla) - DEST.some((d) => d[0] === b.regla))) {
    if (k.puntos.length < 2) continue;
    const d = DEST.find((e) => e[0] === k.regla);
    c.push(`<path class="linea ${d ? d[1] : 'gris'}" d="M${k.puntos.map(([l, v]) => `${X(l).toFixed(1)},${Y(v).toFixed(1)}`).join('L')}"><title>${k.regla}</title></path>`);
    if (d) c.push(T(x1 + 8, Y(k.puntos.at(-1)[1]) + 4, k.regla));
  }
  const top = Math.max(...vals); // recta de referencia: amplitud proporcional a 1 / lado
  c.push(`<path class="ref" d="M${X(64)},${Y(top)}L${X(512)},${Y(top / 8)}"/>`, T(x1 + 8, Y(top / 8) + 4, 'proporcional a 1/lado', 'suave'));
  svg('amplitud-tamano', w, h, c);
}

{ // Las dos poblaciones de una regla, en el tablero entero y en una ventana.
  const series = agrupar(leer('series'), (f) => `${f.regla}|${f.lado}`);
  for (const [regla, nombre] of [['B3/S0123456/a3/b1/h0', 'series-praderas'], ['B2/S5/a1/b3/h1', 'series-cacerias']]) {
    const s = series.get(`${regla}|256`);
    if (!s) continue;
    const w = 760, h = 400, x0 = 56, x1 = 640, c = [T(12, 22, `Las dos poblaciones de ${regla}, en una ventana y en el tablero entero`, 'titulo'), T(12, 40, 'Parte de las casillas ocupada, en un tablero de 256 × 256', 'suave')];
    [['Una ventana de 16 × 16 casillas', 'presasVentana', 'depredadoresVentana', 256], ['El tablero entero', 'presas', 'depredadores', 65536]].forEach(([titulo, a, b, n], k) => {
      const y0 = 78 + k * 165, y1 = y0 + 115, tope = Math.ceil(Math.max(...s.map((f) => Math.max(f[a], f[b]))) / n * 10) / 10;
      const X = (i) => x0 + (x1 - x0) * i / (s.length - 1), Y = (v) => y1 - (y1 - y0) * v / n / tope;
      c.push(T(x0, y0 - 10, titulo));
      for (const v of [0, tope / 2, tope]) c.push(`<line class="rejilla" x1="${x0}" x2="${x1}" y1="${Y(v * n)}" y2="${Y(v * n)}"/>`, T(x0 - 6, Y(v * n) + 4, `${Math.round(100 * v)} %`, 'suave', 'end'));
      for (const [campo, clase, texto] of [[a, 'presa', 'presas'], [b, 'depredador', 'depredadores']]) {
        c.push(`<path class="linea ${clase}" d="M${s.map((f, i) => `${X(i).toFixed(1)},${Y(f[campo]).toFixed(1)}`).join('L')}"/>`);
        c.push(`<line class="linea ${clase}" x1="${x1 + 8}" x2="${x1 + 22}" y1="${y0 + (clase === 'presa' ? 30 : 60)}" y2="${y0 + (clase === 'presa' ? 30 : 60)}"/>`, T(x1 + 26, y0 + (clase === 'presa' ? 34 : 64), texto));
      }
    });
    for (const p of [0, 250, 500, 750, 1000]) c.push(T(x0 + (x1 - x0) * p / 1000, 378, String(p), 'suave', 'middle'));
    c.push(T(x1 + 26, 378, 'pasos', 'suave'));
    svg(nombre, w, h, c);
  }
}
