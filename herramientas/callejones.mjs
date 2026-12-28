// Callejones evolutivos en el cromosoma circular (experimento 18): si un gen se ha
// desarrollado pegado a otro, ¿se queda corto para siempre? ¿Le abre la salida que
// las copias de un gen se sumen?
//
//   node herramientas/callejones.mjs --parametros experimentos/18-callejones/parametros.json
//        [--historias pegado,libre] [--reglas mejor,suma] [--distancia 10] [--clones 125]
//        [--semillas 1,2,3,4,5,6] [--anios 60] [--resumen -1] [--muestra 20] [--hilos N]
//        [--salida archivo.csv] [clave=valor ...]
//
//   --historias  con qué cromosoma se empieza:
//                  pegado  el gen de la reproducción, entero, empieza `distancia` letras
//                          después del de la fotosíntesis y le tapa el final
//                  libre   el control: los mismos niveles de las dos capacidades y las
//                          mismas letras de relleno, pero la reproducción está en la otra
//                          punta del cromosoma y detrás de la fotosíntesis hay sitio
//                  azar    la siembra del experimento 8: cromosomas al azar
//   --reglas     valores de `copiasGen` que se comparan
//   --resumen    año desde el que se calcula el resumen (−1: la última cuarta parte)
//
// Todas las combinaciones se hacen con las mismas semillas y se comparan por parejas.
// Por la salida de errores va el seguimiento; por la estándar, el informe, que solo
// depende de las semillas y los parámetros.

import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { availableParallelism } from 'node:os';
import { realpathSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { crearMundo, sembrar, colocar } from '../js/motor/mundo.js';
import { avanzar } from '../js/motor/ciclo.js';
import { crearAzar, entero32 } from '../js/motor/azar.js';
import {
  tablaDeCodigo, nivelesDe, nivelViable, copiasDe, nivelDe, posicionDe, letraAlAzar, textoDeLetras,
  LARGO_CODIGO, LARGO_NIVEL,
} from '../js/motor/cromosoma.js';
import { leerArgumentos, cifras as f, numeroCsv as num } from './argumentos.mjs';

const LARGO = LARGO_CODIGO + LARGO_NIVEL; // letras de un gen entero
const MAYORIA = 0.5; // historia «azar»: los genes se miran cuando más de esta parte de la población los tiene a la misma distancia
const DOS32 = 4294967296;

const media = (v) => {
  const w = v.filter(Number.isFinite);
  return w.length ? w.reduce((a, b) => a + b, 0) / w.length : NaN;
};
/** Error típico de la media. */
const errorTipico = (v) => {
  const w = v.filter(Number.isFinite);
  if (w.length < 2) return NaN;
  const m = media(w);
  return Math.sqrt(w.reduce((a, b) => a + (b - m) * (b - m), 0) / (w.length - 1) / w.length);
};
const conMargen = (v) => `${f(media(v), 3)} ± ${f(errorTipico(v), 2)}`;

/**
 * Los dos cromosomas de partida de una semilla, { pegado, libre }. La fotosíntesis
 * empieza en la letra 0 y tiene bien las `distancia` primeras. Los dos dan el mismo
 * nivel de fotosíntesis y de reproducción, tienen una sola copia de cada gen y no
 * tienen la capacidad sin efecto. Usa un generador propio, no el del mundo.
 */
export function cromosomasDePartida(L, distancia, semillaCodigo, semilla) {
  if (!(distancia >= LARGO_CODIGO && distancia <= LARGO)) throw new Error(`La distancia va de ${LARGO_CODIGO} a ${LARGO}.`);
  if (L < 4 * LARGO) throw new Error(`Hacen falta al menos ${4 * LARGO} letras.`);
  const { fotosintesis, reproduccion, neutra } = tablaDeCodigo(semillaCodigo);
  const azar = crearAzar((semilla ^ 0x0ca11e70) >>> 0);
  const lejos = L >> 1;
  for (let intento = 0; intento < 1e6; intento++) {
    const libre = new Uint8Array(L);
    for (let k = 0; k < L; k++) libre[k] = letraAlAzar(azar);
    libre.set(fotosintesis.subarray(0, distancia), 0);
    const pegado = libre.slice();
    pegado.set(reproduccion, distancia);
    libre.set(reproduccion, lejos);
    const valen = [[pegado, distancia], [libre, lejos]].every(([v, r]) => {
      const F = copiasDe(v, 0, L, fotosintesis);
      const R = copiasDe(v, 0, L, reproduccion);
      return F.length === 1 && F[0].posicion === 0 && R.length === 1 && R[0].posicion === r && copiasDe(v, 0, L, neutra).length === 0;
    });
    if (valen && nivelDe(pegado, 0, L, fotosintesis) === nivelDe(libre, 0, L, fotosintesis)) return { pegado, libre };
  }
  throw new Error('No se han encontrado dos cromosomas de partida con esas condiciones.');
}

/** Letras desde el principio de la mejor fotosíntesis hasta el de la mejor reproducción, dando la vuelta (−1 si falta una). */
function separacion(mundo, i) {
  const L = mundo.largoCromosoma;
  const a = posicionDe(mundo.cromosoma, i * L, L, mundo.tablaCodigo.fotosintesis);
  const b = posicionDe(mundo.cromosoma, i * L, L, mundo.tablaCodigo.reproduccion);
  return a < 0 || b < 0 ? -1 : (b - a + L) % L;
}

function medir(mundo) {
  const { N, largoCromosoma: L, tablaCodigo: tabla, cromosoma } = mundo;
  let F = 0; let R = 0; let sin = 0; let mejorF = 0; let copiasF = 0; let copiasR = 0;
  const separaciones = new Map();
  for (let i = 0; i < N; i++) {
    const n = nivelesDe(mundo, i);
    F += n.fotosintesis; R += n.reproduccion; sin += n.neutra;
    const copias = copiasDe(cromosoma, i * L, L, tabla.fotosintesis);
    copiasF += copias.length;
    copiasR += copiasDe(cromosoma, i * L, L, tabla.reproduccion).length;
    mejorF += copias.reduce((a, c) => Math.max(a, c.nivel), 0);
    const d = separacion(mundo, i);
    separaciones.set(d, (separaciones.get(d) ?? 0) + 1);
  }
  const [moda, cuantos] = [...separaciones].sort((a, b) => b[1] - a[1] || a[0] - b[0])[0] ?? [NaN, NaN];
  return { N, F: F / N, R: R / N, sin: sin / N, mejorF: mejorF / N, copiasF: copiasF / N, copiasR: copiasR / N,
    separacion: moda, conEsaSeparacion: cuantos / N, nacimientos: mundo.cont.nacimientos };
}

function simular({ parametros, historia, regla, semilla, anios, muestra, distancia, clones }) {
  const alAzar = historia === 'azar';
  const mundo = crearMundo({ ...parametros, copiasGen: regla, ...(alAzar ? {} : { poblacionArranque: 0, densidadInicial: 0 }) }, semilla);
  if (alAzar) sembrar(mundo);
  else {
    const p = mundo.p;
    const cromosoma = cromosomasDePartida(p.longitudCromosoma, distancia, p.semillaCodigo, semilla)[historia];
    const genes = { vel: 0, cap: p.capacidadInicialMin, umbral: p.umbralInicialMin, reserva: p.reservaInicialMin, cromosoma };
    const sorteo = crearAzar((semilla ^ 0x517b0a) >>> 0); // las mismas casillas en todas las condiciones
    for (let puestos = 0; puestos < clones;) {
      const celda = Math.floor((entero32(sorteo) / DOS32) * p.columnas * p.filas);
      if (colocar(mundo, Math.floor(celda / p.columnas), celda % p.columnas, genes, genes.umbral) >= 0) puestos++;
    }
  }
  const totalDias = Math.round(anios * mundo.p.diasPorAnio);
  const id = { historia, regla, semilla };
  parentPort.postMessage({ ...id, dia: 0, ...medir(mundo) });
  for (let dia = 1; dia <= totalDias; dia++) {
    avanzar(mundo, mundo.p.ciclosPorDia);
    const extinto = mundo.N === 0 && !mundo.arranque.activo;
    if (dia % muestra === 0 || dia === totalDias || extinto) {
      parentPort.postMessage({ ...id, dia, ...medir(mundo), finArranque: mundo.arranque.diaFin, extinto });
    }
    if (extinto) break;
  }
}

/** Lee una lista de palabras y comprueba que son de las que valen. */
function lista(texto, validas, nombre) {
  const v = texto.split(',');
  for (const x of v) if (!validas.includes(x)) { console.error(`--${nombre}: «${x}» no vale (${validas.join(', ')})`); process.exit(1); }
  return v;
}

async function principal() {
  const { parametros, opciones: o } = leerArgumentos(process.argv.slice(2), {
    historias: 'pegado,libre', reglas: 'mejor,suma', distancia: 10, clones: 125,
    semillas: [1, 2, 3, 4, 5, 6], anios: 60, resumen: -1, muestra: 20,
    hilos: Math.max(1, Math.min(availableParallelism() - 2, 6)), salida: null,
  });
  const historias = lista(o.historias, ['pegado', 'libre', 'azar'], 'historias');
  const reglas = lista(o.reglas, ['mejor', 'suma'], 'reglas');
  const p = crearMundo(parametros, 1).p;
  if (p.cromosoma !== 'si' || p.reproduccionCromosoma !== 'si') {
    console.error('Este experimento necesita cromosoma = si y reproduccionCromosoma = si.');
    process.exit(1);
  }
  const A = p.diasPorAnio;
  const desde = o.resumen >= 0 ? o.resumen : 0.75 * o.anios;
  const clave = (h, r, s) => `${h}/${r}/${s}`;
  const series = new Map();
  const cola = [];
  for (const s of o.semillas) for (const h of historias) for (const r of reglas) { cola.push([h, r, s]); series.set(clave(h, r, s), []); }

  await new Promise((resolver, rechazar) => {
    let enMarcha = 0;
    const lanzar = () => {
      while (enMarcha < o.hilos && cola.length > 0) {
        const [historia, regla, semilla] = cola.shift();
        enMarcha++;
        const w = new Worker(fileURLToPath(import.meta.url), { workerData: { parametros: p, historia, regla, semilla, ...o } });
        w.on('message', (m) => series.get(clave(m.historia, m.regla, m.semilla)).push(m));
        w.on('error', rechazar);
        w.on('exit', () => {
          enMarcha--;
          const u = series.get(clave(historia, regla, semilla)).at(-1);
          process.stderr.write(`${historia} · ${regla} · semilla ${semilla} · año ${f(u.dia / A, 4)} · ${u.N} organismos · foto ${f(u.F)} · repr ${f(u.R)}\n`);
          if (cola.length === 0 && enMarcha === 0) resolver(); else lanzar();
        });
      }
    };
    lanzar();
  });

  /** Media de una medida entre los años a y b (sin contar el instante a). */
  const tramo = (h, r, s, campo, a, b) => media(series.get(clave(h, r, s)).filter((m) => m.dia > a * A && m.dia <= b * A && m.N > 0).map((m) => m[campo]));
  const deTodas = (h, r, campo, a = desde, b = o.anios) => o.semillas.map((s) => tramo(h, r, s, campo, a, b));
  const extintas = (h, r) => o.semillas.filter((s) => series.get(clave(h, r, s)).at(-1).extinto).length;

  const t = [];
  t.push('Callejones evolutivos en el cromosoma circular (experimento 18)');
  t.push(`Tablero ${p.columnas} × ${p.filas} · cromosoma de ${p.longitudCromosoma} letras · luz ${p.ganancia} · mortalidad ${p.mortalidad} · mutación ${p.mutacionLetra} por letra`);
  t.push(`Semillas ${o.semillas.join(', ')} · ${o.anios} años · una muestra cada ${o.muestra} días · resumen: de los años ${f(desde, 4)} a ${o.anios}`);
  t.push(`Nivel de fotosíntesis que hace falta para cubrir gastos: más de ${f(nivelViable(p, p.capacidadInicialMin))} de 14.`);
  if (historias.some((h) => h !== 'azar')) {
    t.push(`Partida: ${o.clones} clones; la reproducción empieza ${o.distancia} letras después de la fotosíntesis (pegado) o en la otra punta (libre).`);
    const ejemplo = cromosomasDePartida(p.longitudCromosoma, o.distancia, p.semillaCodigo, o.semillas[0]);
    t.push(`  semilla ${o.semillas[0]}, pegado: ${textoDeLetras(ejemplo.pegado)}`, `  semilla ${o.semillas[0]}, libre:  ${textoDeLetras(ejemplo.libre)}`);
    t.push(`  nivel de partida: fotosíntesis ${f(nivelDe(ejemplo.pegado, 0, p.longitudCromosoma, tablaDeCodigo(p.semillaCodigo).fotosintesis))}, reproducción 14`);
  }
  t.push('', 'Media de las semillas ± error típico:');
  t.push('historia | copias | extinguidas | organismos | nivel fotosíntesis | nivel reproducción | suma de los dos | sin efecto | mejor copia de la fotosíntesis | copias de la fotosíntesis | copias de la reproducción');
  for (const h of historias) for (const r of reglas) {
    const Fs = deTodas(h, r, 'F'); const Rs = deTodas(h, r, 'R');
    t.push([h, r, `${extintas(h, r)} de ${o.semillas.length}`, f(media(deTodas(h, r, 'N')), 4), conMargen(Fs), conMargen(Rs),
      conMargen(Fs.map((x, k) => x + Rs[k])), conMargen(deTodas(h, r, 'sin')), conMargen(deTodas(h, r, 'mejorF')),
      conMargen(deTodas(h, r, 'copiasF')), conMargen(deTodas(h, r, 'copiasR'))].join(' | '));
  }

  if (historias.includes('pegado') && historias.includes('libre')) {
    // El hueco: cuánto pierde el que empezó pegado. Es la medida principal.
    const hueco = (r, a, b) => { const x = deTodas('libre', r, 'F', a, b); const y = deTodas('pegado', r, 'F', a, b); return x.map((v, k) => v - y[k]); };
    t.push('', 'Hueco: nivel de fotosíntesis del libre menos el del pegado, por parejas de la misma semilla.');
    t.push(`años | ${reglas.map((r) => `copias: ${r}`).join(' | ')}${reglas.length === 2 ? ` | ${reglas[0]} menos ${reglas[1]}` : ''}`);
    for (let k = 0; k < 4; k++) {
      const a = (k * o.anios) / 4; const b = ((k + 1) * o.anios) / 4;
      const h = reglas.map((r) => hueco(r, a, b));
      t.push([`${f(a, 4)}-${f(b, 4)}`, ...h.map(conMargen), ...(h.length === 2 ? [conMargen(h[0].map((v, j) => v - h[1][j]))] : [])].join(' | '));
    }
  }

  if (historias.includes('azar')) {
    t.push('', `Historia «azar»: separación (letras de la mejor fotosíntesis a la mejor reproducción) la primera vez que más del ${100 * MAYORIA} % de la población tiene los dos genes a la misma distancia.`);
    t.push(`«Se pisan»: menos de ${LARGO} letras en un sentido o en el otro.`);
    t.push('copias | semilla | fin del arranque (día) | año | separación | se pisan | nivel fotosíntesis entonces | al final | nivel reproducción entonces | al final');
    const L = p.longitudCromosoma;
    for (const r of reglas) {
      const grupos = { si: [], no: [] };
      for (const s of o.semillas) {
        const serie = series.get(clave('azar', r, s));
        const fin = serie.at(-1).finArranque;
        const m = fin >= 0 ? serie.find((x) => x.dia >= fin && x.separacion >= 0 && x.conEsaSeparacion > MAYORIA) : undefined;
        const d = m ? m.separacion : NaN;
        const pisan = d >= 0 ? (Math.min(d, L - d) < LARGO ? 'si' : 'no') : '—';
        const Ff = tramo('azar', r, s, 'F', desde, o.anios); const Rf = tramo('azar', r, s, 'R', desde, o.anios);
        if (pisan !== '—') grupos[pisan].push([Ff, Rf]);
        t.push([r, s, fin >= 0 ? fin : 'no acaba', m ? f(m.dia / A) : '—', d >= 0 ? d : '—', pisan, f(m?.F), f(Ff), f(m?.R), f(Rf)].join(' | '));
      }
      for (const g of ['si', 'no']) {
        t.push(`  ${r}, ${g === 'si' ? 'se pisan' : 'no se pisan'} (${grupos[g].length}): fotosíntesis ${conMargen(grupos[g].map((x) => x[0]))} · reproducción ${conMargen(grupos[g].map((x) => x[1]))}`);
      }
    }
  }
  console.log(t.join('\n'));

  if (o.salida) {
    const campos = ['N', 'F', 'R', 'sin', 'mejorF', 'copiasF', 'copiasR', 'separacion', 'conEsaSeparacion', 'nacimientos'];
    const filas = [['historia', 'copias', 'semilla', 'año', ...campos].join(';')];
    for (const lista2 of series.values()) for (const m of lista2) filas.push([m.historia, m.regla, m.semilla, num(m.dia / A), ...campos.map((c) => num(m[c]))].join(';'));
    writeFileSync(o.salida, `${filas.join('\n')}\n`);
  }
}

if (!isMainThread && workerData?.historia) simular(workerData);
else if (isMainThread && process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) // realpath: se puede lanzar con un enlace
  await principal();
