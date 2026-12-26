// Compara las series con 1, 2, 3 y 4 tipos de ataque (experimento 8) y aplica los criterios
// fijados en la ficha, «Corridas de los tipos de ataque», antes de lanzarlas.
//
//   node herramientas/comparar-tipos-ataque.mjs [carpeta]
//
// Lee los .json que deja herramientas/series-tipos-ataque.sh (por defecto, en
// experimentos/08-cromosoma-circular/resultados/tipos/). Las series que falten salen con una
// raya: se puede usar con el lote a medias.

import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { cifras as f } from './argumentos.mjs';

const LONGITUDES = [150, 300];
const TIPOS = [1, 2, 3, 4];
const SEMILLAS_MINIMAS = 4;    // de 6, con convivencia en más de la mitad de las muestras
const VECES_ERROR = 2;         // una diferencia «se ve» si pasa de este número de errores típicos

const validos = (v) => v.filter(Number.isFinite);
const media = (v) => { const w = validos(v); return w.length ? w.reduce((a, b) => a + b, 0) / w.length : NaN; };
const errorTipico = (v) => {
  const w = validos(v);
  if (w.length < 2) return NaN;
  const m = media(w);
  return Math.sqrt(w.reduce((a, b) => a + (b - m) ** 2, 0) / (w.length - 1) / w.length);
};

/** Diferencia de medias entre dos listas (una cifra por semilla), su error típico y cuántas veces lo contiene. */
export function diferencia(a, b) {
  const d = media(a) - media(b);
  const e = Math.hypot(errorTipico(a), errorTipico(b));
  return { d, e, veces: e > 0 ? d / e : NaN };
}

/** Pendiente de `y` por cada tipo más, por mínimos cuadrados, con su error típico. `puntos` = [[x, y], …]. */
export function pendiente(puntos) {
  const p = puntos.filter(([, y]) => Number.isFinite(y));
  const n = p.length;
  const mx = media(p.map(([x]) => x));
  const my = media(p.map(([, y]) => y));
  const sxx = p.reduce((s, [x]) => s + (x - mx) ** 2, 0);
  if (n < 3 || !(sxx > 0)) return { b: NaN, e: NaN, veces: NaN };
  const b = p.reduce((s, [x, y]) => s + (x - mx) * (y - my), 0) / sxx;
  const resto = p.reduce((s, [x, y]) => s + (y - my - b * (x - mx)) ** 2, 0);
  const e = Math.sqrt(resto / (n - 2) / sxx);
  return { b, e, veces: e > 0 ? b / e : NaN };
}

const veredicto = (veces) => {
  if (!Number.isFinite(veces)) return 'sin dato';
  const sube = veces > 0;
  if (Math.abs(veces) >= VECES_ERROR) return sube ? 'SUBE' : 'BAJA';
  if (Math.abs(veces) >= 1) return sube ? 'apunta a subir' : 'apunta a bajar';
  return 'no se ve diferencia';
};

const ATAQUES = ['ataque', 'ataque2', 'ataque3', 'ataque4'];
const DEFENSAS = ['defensa', 'defensa2', 'defensa3', 'defensa4'];

// Un valor por semilla; un null del JSON (una medida sin dato) queda como NaN.
const de = (serie, campo) => (serie ? serie.porSemilla.map((r) => r[campo] ?? NaN) : []);
// Estas dos se cuentan año a año desde el principio: una simulación que se extingue tiene menos años y se deja fuera.
const deVivas = (serie, campo) => (serie ? serie.porSemilla.map((r) => (r.extincion === null ? r[campo] ?? NaN : NaN)) : []);
const mediaDe = (serie, campos) => (serie ? serie.porSemilla.map((r) => campos.reduce((s, c) => s + (r[c] ?? NaN), 0) / campos.length) : []);

// Cada medida: nombre, si es un porcentaje y sus valores en la serie `s` contando `t` tipos.
const MEDIDAS = [
  ['armamentos (n.º efectivo)', false, (s, t) => de(s, `armamentosCon${t}`)],
  ['conviven armas', true, (s, t) => de(s, `armasConvivenCon${t}`)],
  ['con algún arma', true, (s, t) => de(s, `armadosCon${t}`)],
  ['distancia genética', true, (s) => de(s, 'distancia')],
  ['tipos (n.º efectivo, códigos)', false, (s) => de(s, 'tiposEfectivos')],
  ['parejas comibles', true, (s) => de(s, 'comibles')],
  ['muertes por depredación', true, (s) => de(s, 'fraccionDepredacion')],
  ['energía de presas', true, (s) => de(s, 'fraccionPresas')],
  ['cazadores', true, (s) => de(s, 'cazadores')],
  ['organismos', false, (s) => de(s, 'N')],
  ['nivel de fotosíntesis', false, (s) => de(s, 'nivel.fotosintesis')],
  ['nivel de reproducción', false, (s) => de(s, 'nivel.reproduccion')],
  ['nivel medio de sus defensas', false, (s, t) => mediaDe(s, DEFENSAS.slice(0, t).map((c) => `nivel.${c}`))],
  ['nivel medio de sus ataques', false, (s, t) => mediaDe(s, ATAQUES.slice(0, t).map((c) => `nivel.${c}`))],
  ['años de caza', false, (s) => deVivas(s, 'aniosDeCaza')],
  ['relevos del ataque que más mata', false, (s) => deVivas(s, 'relevos')],
];

function informe(carpeta) {
  const leer = (nombre) => {
    const ruta = `${carpeta}/${nombre}.json`;
    return existsSync(ruta) ? JSON.parse(readFileSync(ruta, 'utf8')) : null;
  };
  const conMargen = (v, comoPct) => {
    if (validos(v).length === 0) return '—';
    const k = comoPct ? 100 : 1;
    return `${f(k * media(v), 3)} ± ${f(k * errorTipico(v), 2)}${comoPct ? ' %' : ''}`;
  };
  const lineas = ['Comparación de 1, 2, 3 y 4 tipos de ataque (experimento 8). Medias de las semillas ± error típico, segunda mitad de cada simulación.',
    `Una diferencia o una pendiente «sube» o «baja» si pasa de ${VECES_ERROR} veces su error típico; entre 1 y ${VECES_ERROR}, «apunta a».`, ''];
  for (const L of LONGITUDES) {
    const series = TIPOS.map((t) => leer(`L${L}-t${t}`));
    const control = leer(`L${L}-control`);
    const mejor = leer(`L${L}-t4-mejor`);
    lineas.push(`== Cromosoma de ${L} letras`);
    lineas.push('medida | 1 tipo | 2 tipos | 3 tipos | 4 tipos | por cada tipo más | 4 tipos, «mejor» | «mejor» frente a «azar» | control sin ataques (4 códigos)');
    for (const [nombre, comoPct, valores] of MEDIDAS) {
      const k = comoPct ? 100 : 1;
      const porTipo = TIPOS.map((t, i) => valores(series[i], t));
      const p = pendiente(porTipo.flatMap((v, i) => v.map((y) => [TIPOS[i], y])));
      const m = diferencia(valores(mejor, 4), porTipo[3]);
      lineas.push([nombre, ...porTipo.map((v) => conMargen(v, comoPct)),
        Number.isFinite(p.veces) ? `${f(k * p.b, 2)} ± ${f(k * p.e, 2)} (${veredicto(p.veces)})` : '—',
        conMargen(valores(mejor, 4), comoPct),
        Number.isFinite(m.veces) ? `${f(m.veces, 2)} veces el error (${veredicto(m.veces)})` : '—',
        conMargen(valores(control, 4), comoPct)].join(' | '));
    }
    lineas.push('');
    lineas.push('Biodiversidad de armas (criterio de la ficha): conviven dos armamentos en más de la mitad de las muestras, en');
    lineas.push(`${SEMILLAS_MINIMAS} semillas o más, y el número efectivo de armamentos es mayor que en el control contando los mismos tipos.`);
    TIPOS.forEach((t, i) => {
      const rotulo = `  ${t} tipo${t > 1 ? 's' : ''}`;
      if (!series[i]) { lineas.push(`${rotulo}: falta la serie`); return; }
      const cuantas = de(series[i], `armasConvivenCon${t}`).filter((v) => v > 0.5).length;
      const c = diferencia(de(series[i], `armamentosCon${t}`), de(control, `armamentosCon${t}`));
      const cumple = cuantas >= SEMILLAS_MINIMAS && c.veces >= VECES_ERROR;
      lineas.push(`${rotulo}: ${cuantas} semillas de ${series[i].porSemilla.length}`
        + (control ? ` · frente al control: ${f(c.d, 3)} ± ${f(c.e, 2)} (${veredicto(c.veces)}) · ${cumple ? 'SÍ' : 'no'}` : ' · falta el control')
        + (t === 1 ? ' (con un tipo no puede haber dos armamentos)' : ''));
    });
    const extinguidas = series.flatMap((s, i) => (s ? s.porSemilla.filter((r) => r.extincion !== null)
      .map((r) => `${TIPOS[i]} tipos, semilla ${r.semilla} (día ${r.extincion})`) : []));
    lineas.push(`  Extinciones: ${extinguidas.join(', ') || 'ninguna'}`);
    lineas.push('');
  }
  return lineas.join('\n');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  console.log(informe(process.argv[2] ?? fileURLToPath(new URL('../experimentos/08-cromosoma-circular/resultados/tipos', import.meta.url))));
}
