// Cromosoma circular con varias capacidades (experimento 8, segunda parte): si las
// capacidades compiten por el sitio del cromosoma, ¿salen formas de vida distintas
// que conviven? Ejecuta varias semillas en paralelo y saca un informe: qué
// capacidades tiene la población, cuántos tipos de organismo conviven, cuánto se
// vive de cazar y cómo cambia todo eso con los años.
//
//   node herramientas/cromosoma-capacidades.mjs [--parametros archivo.json] [--semillas 1,2,3,4,5,6]
//        [--anios 60] [--resumen -1] [--muestra 20] [--hilos N] [--salida archivo.csv] [clave=valor ...]
//
//   --anios    años simulados
//   --resumen  año desde el que se calcula el resumen (−1: la segunda mitad)
//   --muestra  cada cuántos días simulados se toma una muestra
//
// Ejemplo: node herramientas/cromosoma-capacidades.mjs --parametros experimentos/08-cromosoma-circular/parametros.json \
//            ataqueCromosoma=si movilidadCromosoma=si reproduccionCromosoma=si mortalidad=3.5e-5 longitudCromosoma=51
//
// Definiciones (están también en la ficha):
//   tipo       qué capacidades tiene un organismo (nivel mayor que 0), sin contar la
//              que no hace nada: una letra por capacidad, F A D M R, o una raya.
//   cazador    organismo con ataque cuya fotosíntesis no le cubre el gasto de seguir vivo.
//   n.º efectivo de tipos   1 / Σ fracción²: lo que valdría si todos los tipos
//              presentes fueran igual de abundantes.
//   brote      muestra en la que al menos la cuarta parte de las muertes desde la
//              muestra anterior han sido por depredación.
//
// Por la salida de errores va el seguimiento (una línea por semilla y año); por la
// estándar, el informe final. Misma semilla y mismos parámetros dan el mismo
// informe: todo se ordena por semilla y nada depende del reloj.

import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { availableParallelism } from 'node:os';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { crearMundo, sembrar } from '../js/motor/mundo.js';
import { avanzar } from '../js/motor/ciclo.js';
import { crearAzar, entero32 } from '../js/motor/azar.js';
import {
  activas, nivelesDe, nivelViable, tablaDeCodigo, textoDeLetras, probabilidadDelCodigo, distanciaGenetica, distanciaAlAzar,
  LARGO_CODIGO, NIVEL_MAXIMO,
} from '../js/motor/cromosoma.js';
import { leerArgumentos, cifras as f, numeroCsv as num } from './argumentos.mjs';

// ---------------------------------------------------------------------------
// Constantes que se pueden cambiar
// ---------------------------------------------------------------------------

const PAREJAS_DISTANCIA = 300; // parejas de organismos con que se estima la distancia genética media
const TIPO_PRESENTE = 0.05;    // un tipo «está» si es al menos esta fracción de la población
const TIPO_CONVIVE = 0.10;     // dos tipos «conviven» si cada uno es al menos esta fracción
const BROTE = 0.25;            // hay «brote» si al menos esta parte de las muertes entre dos muestras es por depredación
const FILAS_EVOLUCION = 12;    // filas de la tabla «Evolución»
const TIPOS_FINALES = 4;       // tipos que se listan por semilla al final

const DOS32 = 4294967296;
const NOMBRES = {
  fotosintesis: 'fotosíntesis', neutra: 'sin efecto', ataque: 'ataque', defensa: 'defensa',
  movilidad: 'movilidad', reproduccion: 'reproducción',
};
const LETRA = { fotosintesis: 'F', ataque: 'A', defensa: 'D', movilidad: 'M', reproduccion: 'R' };
const media = (v) => {
  const w = v.filter(Number.isFinite);
  return w.length ? w.reduce((a, b) => a + b, 0) / w.length : NaN;
};
/** Error típico de la media (desviación entre semillas / raíz del número de semillas). */
const errorTipico = (v) => {
  const w = v.filter(Number.isFinite);
  if (w.length < 2) return NaN;
  const m = media(w);
  return Math.sqrt(w.reduce((a, b) => a + (b - m) * (b - m), 0) / (w.length - 1) / w.length);
};

// ---------------------------------------------------------------------------
// Medidas de una muestra (hilo de trabajo)
// ---------------------------------------------------------------------------

/**
 * Medidas del estado actual. `azar` es un generador propio de la herramienta (no
 * el del mundo: medir no cambia la simulación), para elegir las parejas con que
 * se estima la distancia genética. `caps` son las capacidades encendidas.
 */
function medir(mundo, azar, caps) {
  const N = mundo.N;
  const suma = Object.fromEntries(caps.map((c) => [c, 0]));
  const con = Object.fromEntries(caps.map((c) => [c, 0]));
  const maximo = Object.fromEntries(caps.map((c) => [c, 0]));
  const tipos = new Map();
  const fundadores = new Set();
  let cazadores = 0;
  let plantas = 0;
  let mixtos = 0;
  let sumaNiveles = 0;
  let sumaUmbral = 0;
  for (let i = 0; i < N; i++) {
    sumaUmbral += mundo.umbralParentesco[i];
    const niveles = nivelesDe(mundo, i);
    let tipo = '';
    for (const c of caps) {
      const nivel = niveles[c];
      suma[c] += nivel;
      if (nivel > 0) con[c]++;
      if (nivel > maximo[c]) maximo[c] = nivel;
      if (c !== 'neutra') {
        tipo += nivel > 0 ? LETRA[c] : '-';
        sumaNiveles += nivel;
      }
    }
    tipos.set(tipo, (tipos.get(tipo) ?? 0) + 1);
    fundadores.add(mundo.fundador[i]);
    // Papel: según si la luz le cubre el gasto de seguir vivo y si tiene ataque.
    const cubre = niveles.fotosintesis > nivelViable(mundo.p, mundo.cap[i]);
    const ataca = (niveles.ataque ?? 0) > 0;
    if (cubre && ataca) mixtos++;
    else if (cubre) plantas++;
    else if (ataca) cazadores++;
  }
  let simpson = 0;
  let presentes = 0;
  let conviven = 0;
  for (const cuenta of tipos.values()) {
    const fr = cuenta / N;
    simpson += fr * fr;
    if (fr >= TIPO_PRESENTE) presentes++;
    if (fr >= TIPO_CONVIVE) conviven++;
  }
  let distancia = NaN;
  if (N >= 2) {
    let total = 0;
    for (let k = 0; k < PAREJAS_DISTANCIA; k++) {
      const a = Math.floor((entero32(azar) / DOS32) * N);
      let b = Math.floor((entero32(azar) / DOS32) * (N - 1));
      if (b >= a) b++;
      total += distanciaGenetica(mundo, a, b);
    }
    distancia = total / PAREJAS_DISTANCIA;
  }
  const porN = (x) => (N > 0 ? x / N : NaN);
  const c = mundo.cont;
  return {
    N,
    nivel: Object.fromEntries(caps.map((k) => [k, porN(suma[k])])),
    con: Object.fromEntries(caps.map((k) => [k, porN(con[k])])),
    maximo,
    sumaNiveles: porN(sumaNiveles),
    tiposPresentes: N > 0 ? presentes : NaN,
    tiposEfectivos: N > 0 ? 1 / simpson : NaN,
    conviven: N > 0 ? (conviven >= 2 ? 1 : 0) : NaN,
    cazadores: porN(cazadores), plantas: porN(plantas), mixtos: porN(mixtos),
    fundadores: fundadores.size,
    distancia,
    tipos: [...tipos].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).slice(0, TIPOS_FINALES).map(([t, k]) => [t, k / N]),
    // Acumulados del motor: el hilo principal los resta entre muestras.
    nacimientos: c.nacimientos, depredacion: c.muertesDepredacion, inanicion: c.muertesInanicion, azar: c.muertesAzar,
    ingreso: c.ingreso, ingresoPresas: c.ingresoPresas, movimiento: c.movimiento,
    repuestos: c.repuestos, clonados: c.clonados,
    umbralParentesco: mundo.p.parentesco === 'si' ? porN(sumaUmbral) : NaN, encuentros: c.encuentros, perdonados: c.perdonados,
    arranque: mundo.arranque.activo,
  };
}

function simular({ parametros, semilla, anios, muestra }) {
  const mundo = crearMundo(parametros, semilla);
  sembrar(mundo);
  const caps = activas(mundo.p);
  const D = mundo.p.ciclosPorDia;
  const A = mundo.p.diasPorAnio;
  const totalDias = Math.round(anios * A);
  const azar = crearAzar((semilla ^ 0x5eed0018) >>> 0);
  let extincion = null;
  let ultima = { tipo: 'muestra', semilla, dia: 0, ...medir(mundo, azar, caps) };
  parentPort.postMessage(ultima);
  for (let dia = 0; dia < totalDias; dia++) {
    avanzar(mundo, D);
    if (mundo.N === 0 && !mundo.arranque.activo) extincion = dia;
    const ultimo = dia + 1 === totalDias || extincion !== null;
    if ((dia + 1) % muestra === 0 || ultimo) {
      ultima = { tipo: 'muestra', semilla, dia: dia + 1, ...medir(mundo, azar, caps) };
      parentPort.postMessage(ultima);
    }
    if ((dia + 1) % A === 0 || ultimo) {
      parentPort.postMessage({ tipo: 'anio', semilla, anio: (dia + 1) / A, N: mundo.N, nivel: ultima.nivel,
        tipos: ultima.tipos, arranque: mundo.arranque.activo });
    }
    if (ultimo) break;
  }
  parentPort.postMessage({
    tipo: 'fin', semilla, extincion,
    diaFinArranque: mundo.arranque.diaFin, arranqueActivo: mundo.arranque.activo,
  });
}

// ---------------------------------------------------------------------------
// Hilo principal
// ---------------------------------------------------------------------------

if (!isMainThread) {
  simular(workerData);
} else {
  const { parametros, opciones } = leerArgumentos(process.argv.slice(2), {
    semillas: [1, 2, 3, 4, 5, 6],
    anios: 60,
    resumen: -1,
    muestra: 20,
    hilos: Math.max(1, Math.min(availableParallelism() - 2, 6)),
    salida: null,
  });
  const { anios, muestra, hilos, salida } = opciones;
  const semillas = [...opciones.semillas].sort((a, b) => a - b); // el informe va siempre ordenado por semilla
  const p = crearMundo(parametros, 1).p;
  if (p.cromosoma !== 'si') {
    console.error('Este experimento necesita cromosoma = si.');
    process.exit(1);
  }
  const caps = activas(p);
  const funcionales = caps.filter((c) => c !== 'neutra');
  const A = p.diasPorAnio;
  const desde = opciones.resumen >= 0 ? opciones.resumen : anios / 2;
  const tabla = tablaDeCodigo(p.semillaCodigo);

  const muestras = new Map(semillas.map((s) => [s, []]));
  const finales = new Map();
  const cola = [...semillas];
  await new Promise((resolver, rechazar) => {
    let enMarcha = 0;
    const lanzar = () => {
      while (enMarcha < hilos && cola.length > 0) {
        const semilla = cola.shift();
        enMarcha++;
        const w = new Worker(fileURLToPath(import.meta.url), { workerData: { parametros: p, semilla, anios, muestra } });
        w.on('message', (msg) => {
          if (msg.tipo === 'muestra') muestras.get(msg.semilla).push(msg);
          else if (msg.tipo === 'anio') {
            process.stderr.write(`semilla ${msg.semilla} · año ${f(msg.anio, 4)} · ${msg.N} organismos${msg.arranque ? ' (arranque)' : ''} · `
              + caps.map((c) => `${NOMBRES[c].slice(0, 3)} ${f(msg.nivel[c], 3)}`).join(' ')
              + ` · ${msg.tipos.map(([t, fr]) => `${t} ${Math.round(100 * fr)}%`).join(' ')}\n`);
          } else if (msg.tipo === 'fin') finales.set(msg.semilla, msg);
        });
        w.on('error', rechazar);
        w.on('exit', () => { enMarcha--; if (cola.length === 0 && enMarcha === 0) resolver(); else lanzar(); });
      }
    };
    lanzar();
  });

  // --- Tasas entre muestras consecutivas (lo que el motor da acumulado).
  for (const lista of muestras.values()) {
    for (let k = 0; k < lista.length; k++) {
      const m = lista[k];
      const a = k > 0 ? lista[k - 1] : null;
      const d = (campo) => (a ? m[campo] - a[campo] : NaN);
      const muertes = d('depredacion') + d('inanicion') + d('azar');
      m.fraccionDepredacion = muertes > 0 ? d('depredacion') / muertes : NaN;
      m.brote = Number.isFinite(m.fraccionDepredacion) ? (m.fraccionDepredacion >= BROTE ? 1 : 0) : NaN;
      const ingresos = d('ingreso') + d('ingresoPresas');
      m.fraccionPresas = ingresos > 0 ? d('ingresoPresas') / ingresos : NaN;
      m.fraccionPerdonados = d('encuentros') > 0 ? d('perdonados') / d('encuentros') : NaN;
      m.nacimientosPorDia = a ? d('nacimientos') / (m.dia - a.dia) : NaN;
    }
  }

  // --- Resumen de cada semilla: medias de sus muestras desde el año `desde`.
  const MEDIDAS = [
    ['N', (m) => m.N],
    ['tiposPresentes', (m) => m.tiposPresentes],
    ['tiposEfectivos', (m) => m.tiposEfectivos],
    ['conviven', (m) => m.conviven],
    ['plantas', (m) => m.plantas],
    ['mixtos', (m) => m.mixtos],
    ['cazadores', (m) => m.cazadores],
    ['fraccionDepredacion', (m) => m.fraccionDepredacion],
    ['brote', (m) => m.brote],
    ['fraccionPresas', (m) => m.fraccionPresas],
    ['sumaNiveles', (m) => m.sumaNiveles],
    ['umbralParentesco', (m) => m.umbralParentesco],
    ['fraccionPerdonados', (m) => m.fraccionPerdonados],
    ['distancia', (m) => m.distancia],
    ['fundadores', (m) => m.fundadores],
    ...caps.map((c) => [`nivel.${c}`, (m) => m.nivel[c]]),
    ...caps.map((c) => [`con.${c}`, (m) => m.con[c]]),
  ];
  const resumenDe = (lista, a, b) => {
    const dentro = lista.filter((m) => m.dia > a * A && m.dia <= b * A && m.N > 0);
    return Object.fromEntries(MEDIDAS.map(([nombre, de]) => [nombre, media(dentro.map(de))]));
  };
  const resumenes = new Map(semillas.map((s) => [s, resumenDe(muestras.get(s), desde, anios)]));

  // --- Informe.
  const lineas = [];
  const L = p.longitudCromosoma;
  lineas.push('Cromosoma circular con varias capacidades (experimento 8, segunda parte)');
  lineas.push(`Tablero ${p.columnas} × ${p.filas} · cromosoma de ${L} letras (caben ${f(L / 17, 3)} capacidades enteras) · luz ${p.ganancia}`
    + ` · mortalidad ${p.mortalidad} · mutación ${p.mutacionLetra} por letra · combate ${p.combate} · arranque ${p.poblacionArranque}`);
  lineas.push(`Capacidades: ${caps.map((c) => NOMBRES[c]).join(', ')}`
    + (p.movilidadCromosoma === 'si' ? ` · velocidad con nivel 14: ${p.velocidadCromosoma}` : '')
    + (p.reproduccionCromosoma === 'si' ? ` · probabilidad de criar sin el código: ${p.probCriaSinCodigo}` : ''));
  lineas.push(`Semillas ${semillas.join(', ')} · ${anios} años · una muestra cada ${muestra} días · resumen: de los años ${f(desde, 4)} a ${anios}`);
  lineas.push('');
  lineas.push(`Tabla del código (semillaCodigo = ${p.semillaCodigo}):`);
  for (const c of caps) {
    const texto = textoDeLetras(tabla[c]);
    lineas.push(`  ${NOMBRES[c].padEnd(13)} ${texto.slice(0, LARGO_CODIGO)} ${texto.slice(LARGO_CODIGO)}`
      + `   código en el ${f(100 * (1 - Math.pow(1 - probabilidadDelCodigo(tabla[c]), L)), 2)} % de los cromosomas al azar`);
  }
  lineas.push(`Nivel de fotosíntesis que hace falta para cubrir gastos: más de ${f(nivelViable(p, p.capacidadInicialMin), 3)} de ${NIVEL_MAXIMO}.`
    + ` Distancia genética entre dos cromosomas al azar: ${f(100 * distanciaAlAzar(), 3)} %.`);
  lineas.push('');
  lineas.push('Tipo: qué capacidades tiene un organismo (nivel mayor que 0), sin contar la que no hace nada. Letras: '
    + funcionales.map((c) => `${LETRA[c]} ${NOMBRES[c]}`).join(', ') + '.');
  lineas.push(`«tipos»: los que son al menos el ${100 * TIPO_PRESENTE} % de la población. «n.º ef.»: 1 / Σ fracción². «conviven»: parte de las muestras`
    + ` con dos tipos o más de al menos el ${100 * TIPO_CONVIVE} % cada uno.`);
  lineas.push('«cazadores»: organismos con ataque a los que la luz no les cubre gastos. «mixtos»: con ataque y con luz bastante. «plantas»: con luz bastante y sin ataque.');
  lineas.push(`«muertes dep.»: parte de las muertes que son por depredación. «brotes»: parte de las muestras en que pasan del ${100 * BROTE} %. «energía presas»: parte de la energía ingresada que viene de comerse a otro.`);
  lineas.push('');

  const pct = (v) => (Number.isFinite(v) ? `${f(100 * v, 3)} %` : '—');
  lineas.push(`Por semilla (medias de los años ${f(desde, 4)} a ${anios}):`);
  lineas.push('semilla | fin del arranque (día) | extinción (día) | organismos | tipos | n.º ef. | conviven | plantas | mixtos | cazadores | muertes dep. | brotes | energía presas | '
    + caps.map((c) => `nivel ${NOMBRES[c]}`).join(' | ') + ' | suma de niveles | distancia genética | fundadores');
  for (const s of semillas) {
    const r = resumenes.get(s);
    const fin = finales.get(s);
    lineas.push([
      s, fin.diaFinArranque >= 0 ? fin.diaFinArranque : 'no acaba', fin.extincion ?? '—', f(r.N, 4),
      f(r.tiposPresentes, 3), f(r.tiposEfectivos, 3), pct(r.conviven), pct(r.plantas), pct(r.mixtos), pct(r.cazadores),
      pct(r.fraccionDepredacion), pct(r.brote), pct(r.fraccionPresas),
      ...caps.map((c) => f(r[`nivel.${c}`], 3)), f(r.sumaNiveles, 3), pct(r.distancia), f(r.fundadores, 3),
    ].join(' | '));
  }
  lineas.push('');

  lineas.push('Media de las semillas ± error típico (las mismas columnas):');
  const conMargen = (nombre, comoPct = false) => {
    const v = semillas.map((s) => resumenes.get(s)[nombre]);
    const k = comoPct ? 100 : 1;
    return `${f(k * media(v), 3)} ± ${f(k * errorTipico(v), 2)}${comoPct ? ' %' : ''}`;
  };
  const encendidas = semillas.filter((s) => finales.get(s).diaFinArranque >= 0).length;
  const extinguidas = semillas.filter((s) => finales.get(s).extincion !== null).length;
  lineas.push(`  acaban el arranque: ${encendidas} de ${semillas.length} · se extinguen después: ${extinguidas}`);
  lineas.push(`  organismos ${conMargen('N')} · tipos ${conMargen('tiposPresentes')} · n.º efectivo de tipos ${conMargen('tiposEfectivos')} · conviven ${conMargen('conviven', true)}`);
  lineas.push(`  plantas ${conMargen('plantas', true)} · mixtos ${conMargen('mixtos', true)} · cazadores ${conMargen('cazadores', true)}`
    + ` · muertes por depredación ${conMargen('fraccionDepredacion', true)} · brotes ${conMargen('brote', true)} · energía de presas ${conMargen('fraccionPresas', true)}`);
  lineas.push('  nivel medio: ' + caps.map((c) => `${NOMBRES[c]} ${conMargen(`nivel.${c}`)}`).join(' · '));
  lineas.push('  tienen el código: ' + caps.map((c) => `${NOMBRES[c]} ${conMargen(`con.${c}`, true)}`).join(' · '));
  lineas.push(`  suma de niveles (sin la que no hace nada) ${conMargen('sumaNiveles')} de ${NIVEL_MAXIMO * funcionales.length}`
    + ` · distancia genética ${conMargen('distancia', true)} · fundadores ${conMargen('fundadores')}`);
  lineas.push('');

  // Con el gen de parentesco, a qué umbral se ha llegado y cuántos encuentros se perdonan.
  if (p.parentesco === 'si') {
    lineas.push(`Gen de parentesco: umbral medio ${conMargen('umbralParentesco')} (al sembrar, de ${p.umbralParentescoInicialMin} a ${p.umbralParentescoInicialMax};`
      + ` mutación ${p.sigmaUmbralParentesco}) · encuentros en que no se ataca por parentesco ${conMargen('fraccionPerdonados', true)}`);
    lineas.push('');
  }

  // Diferencia de cada capacidad con la que no hace nada, emparejada por semilla.
  lineas.push('Nivel de cada capacidad menos el de la que no hace nada (media de las semillas ± error típico):');
  lineas.push('  ' + funcionales.map((c) => {
    const v = semillas.map((s) => resumenes.get(s)[`nivel.${c}`] - resumenes.get(s)['nivel.neutra']);
    return `${NOMBRES[c]} ${f(media(v), 3)} ± ${f(errorTipico(v), 2)}`;
  }).join(' · '));
  lineas.push('');

  lineas.push('Evolución (media de las semillas en cada tramo de años):');
  lineas.push('años | semillas con vida | organismos | tipos | n.º ef. | conviven | cazadores | muertes dep. | brotes | energía presas | '
    + caps.map((c) => `nivel ${NOMBRES[c]}`).join(' | ') + ' | distancia genética');
  const tramo = anios / FILAS_EVOLUCION;
  for (let k = 0; k < FILAS_EVOLUCION; k++) {
    const a = k * tramo;
    const b = (k + 1) * tramo;
    const rs = semillas.map((s) => resumenDe(muestras.get(s), a, b));
    const col = (nombre, comoPct = false) => {
      const v = media(rs.map((r) => r[nombre]));
      return comoPct ? pct(v) : f(v, 3);
    };
    lineas.push([
      `${f(a, 3)}-${f(b, 3)}`, rs.filter((r) => Number.isFinite(r.N)).length, col('N'), col('tiposPresentes'), col('tiposEfectivos'),
      col('conviven', true), col('cazadores', true), col('fraccionDepredacion', true), col('brote', true), col('fraccionPresas', true),
      ...caps.map((c) => col(`nivel.${c}`)), col('distancia', true),
    ].join(' | '));
  }
  lineas.push('');

  lineas.push('Al final, por semilla: organismos, tipos más frecuentes y mayor nivel de cada capacidad');
  for (const s of semillas) {
    const lista = muestras.get(s);
    const m = lista[lista.length - 1];
    lineas.push(`  semilla ${s}: ${m.N} organismos · ${m.tipos.map(([t, fr]) => `${t} ${f(100 * fr, 3)} %`).join(', ') || '—'}`
      + ` · mayor nivel: ${caps.map((c) => `${NOMBRES[c]} ${f(m.maximo[c], 3)}`).join(', ')}`);
  }
  console.log(lineas.join('\n'));

  if (salida) {
    const cab = ['semilla', 'dia', 'anio', 'organismos', 'arranque', 'tipos', 'tipos_efectivos', 'conviven', 'plantas', 'mixtos', 'cazadores',
      'muertes_depredacion', 'energia_presas', 'nacimientos_por_dia', 'suma_niveles', 'distancia_genetica', 'fundadores',
      ...caps.map((c) => `nivel_${c}`), ...caps.map((c) => `con_${c}`), 'tipo_1', 'fraccion_tipo_1', 'tipo_2', 'fraccion_tipo_2'];
    const filas = [cab.join(';')];
    for (const s of semillas) {
      for (const m of muestras.get(s)) {
        filas.push([
          s, m.dia, num(m.dia / A), m.N, m.arranque ? 1 : 0, num(m.tiposPresentes), num(m.tiposEfectivos), num(m.conviven),
          num(m.plantas), num(m.mixtos), num(m.cazadores), num(m.fraccionDepredacion), num(m.fraccionPresas), num(m.nacimientosPorDia),
          num(m.sumaNiveles), num(m.distancia), m.fundadores,
          ...caps.map((c) => num(m.nivel[c])), ...caps.map((c) => num(m.con[c])),
          m.tipos[0]?.[0] ?? '', num(m.tipos[0]?.[1] ?? NaN), m.tipos[1]?.[0] ?? '', num(m.tipos[1]?.[1] ?? NaN),
        ].join(';'));
      }
    }
    writeFileSync(salida, `${filas.join('\n')}\n`);
    process.stderr.write(`Serie escrita en ${salida}\n`);
  }
}
