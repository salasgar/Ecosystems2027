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
//   --cadaCsv  en el CSV se escribe una de cada tantas muestras (1: todas). No cambia el
//              informe, que se calcula siempre con todas
//   --detalle  «si» añade al final del CSV los acumulados de muertes y de energía (para dividir totales en
//              vez de promediar cocientes) y, con sustancias, la fracción exacta de tres nichos: NO+NE, NO+SO
//              y ninguna, estén o no entre los tres más frecuentes. No cambia nada más
//   --armas    1: mide además qué ataques sirven de arma y cuántos armamentos distintos
//              conviven (ver armas.mjs). Vale también con un solo tipo de ataque
//   --resumenes archivo.json   guarda el resumen de cada semilla, para comparar series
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
// Con varios tipos de ataque (`tiposAtaqueCromosoma` mayor que 1), las letras de los demás
// tipos son A₂ D₂, A₃ D₃ y A₄ D₄, y hay un apartado más: cuántos ataques y defensas lleva
// cada organismo, y qué parte de las peleas y de los comidos es de cada tipo.
//
// Con sustancias repartidas por el tablero (tercera parte: `toxicos` o `nutrientes`
// mayores que 0) mide además, por zonas:
//   zona       cada uno de los cuatro cuartos del tablero (noroeste, noreste,
//              suroeste y sureste), con las sustancias que tiene.
//   clase      qué capacidades de sustancias tiene un organismo (nivel mayor que 0):
//              «1» y «2» por las resistencias a los tóxicos, «a» y «b» por las
//              absorciones de los nutrientes, o una raya.
//   ajustado   organismo cuya clase es justo la de las sustancias de su casilla;
//              «le falta» si no tiene alguna de las de su casilla; «le sobra» si
//              tiene las de su casilla y alguna más.
//   nicho      las zonas en las que un organismo ganaría energía sin cazar (luz más
//              nutrientes, menos el gasto de seguir vivo y menos los tóxicos). Los
//              grupos no se fijan de antemano: salen de esa cuenta. «En su nicho»:
//              la zona en la que está es una de ellas.
//   distancia entre zonas / dentro   distancia genética media entre dos organismos
//              de zonas distintas, dividida por la de dos de la misma zona.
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
  sustanciasEn, balanceEn, tiposDeAtaque, ATAQUES, DEFENSAS, LARGO_CODIGO, NIVEL_MAXIMO,
} from '../js/motor/cromosoma.js';
import { leerArgumentos, cifras as f, numeroCsv as num } from './argumentos.mjs';
import { armamentos, diversidadDeArmas, puedeComer, relevosDeArma, PRESAS_ARMA, ARMAMENTO_CONVIVE, ANIO_DE_CAZA } from './armas.mjs';
import { esPrograma } from './programa.mjs';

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
  toxico1: 'resistencia 1', toxico2: 'resistencia 2', nutriente1: 'absorción 1', nutriente2: 'absorción 2',
  ataque2: 'ataque 2', defensa2: 'defensa 2', ataque3: 'ataque 3', defensa3: 'defensa 3', ataque4: 'ataque 4', defensa4: 'defensa 4',
  almacen: 'almacén', umbral: 'umbral', reserva: 'dote', distancia: 'distancia', longevidad: 'longevidad',
};
const LETRA = {
  fotosintesis: 'F', ataque: 'A', defensa: 'D', movilidad: 'M', reproduccion: 'R',
  toxico1: '1', toxico2: '2', nutriente1: 'a', nutriente2: 'b',
  ataque2: 'A₂', defensa2: 'D₂', ataque3: 'A₃', defensa3: 'D₃', ataque4: 'A₄', defensa4: 'D₄',
  almacen: 'C', umbral: 'U', reserva: 'E', distancia: 'L', longevidad: 'V',
};
// Las capacidades de las sustancias, con el nombre corto de cada sustancia.
const SUSTANCIAS = { toxico1: 'T1', toxico2: 'T2', nutriente1: 'N1', nutriente2: 'N2' };
const ZONAS = ['noroeste', 'noreste', 'suroeste', 'sureste'];
const SIGLAS = ['NO', 'NE', 'SO', 'SE'];
const CLASES_FINALES = 4;      // clases que se listan
export const media = (v) => {
  const w = v.filter(Number.isFinite);
  return w.length ? w.reduce((a, b) => a + b, 0) / w.length : NaN;
};
/** Error típico de la media (desviación entre semillas / raíz del número de semillas). */
export const errorTipico = (v) => {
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
export function medir(mundo, azar, caps) {
  const N = mundo.N;
  // Sustancias: capacidades que tienen que ver con ellas y zona de cada organismo.
  const deSustancias = caps.filter((c) => c in SUSTANCIAS);
  const porZona = deSustancias.length > 0 ? ZONAS.map(() => ({ n: 0, suma: Object.fromEntries(caps.map((c) => [c, 0])), lista: [] })) : null;
  const clases = new Map();
  const nichos = new Map();
  // Las sustancias de cada zona (las de una casilla suya cualquiera: una esquina).
  const hayEnZona = porZona !== null
    ? ZONAS.map((_, z) => sustanciasEn(mundo.p, z >= 2 ? mundo.m - 1 : 0, z % 2 === 1 ? mundo.n - 1 : 0, mundo.n, mundo.m)) : null;
  let enSuNicho = 0;
  let anchoNicho = 0;
  let ajustados = 0;
  let faltos = 0;
  let sobrados = 0;
  let generalistas = 0;
  const suma = Object.fromEntries(caps.map((c) => [c, 0]));
  const con = Object.fromEntries(caps.map((c) => [c, 0]));
  const maximo = Object.fromEntries(caps.map((c) => [c, 0]));
  const tipos = new Map();
  const fundadores = new Set();
  let cazadores = 0;
  let plantas = 0;
  let mixtos = 0;
  let nada = 0; // ni la luz le cubre gastos ni tiene ataque
  let sumaNiveles = 0;
  let sumaUmbral = 0;
  // Varios tipos de ataque: cuántos ataques y cuántas defensas lleva cada organismo.
  const tiposAtaque = tiposDeAtaque(mundo.p);
  let ataquesQueLleva = 0;
  let defensasQueLleva = 0;
  let todasLasDefensas = 0;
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
    const cubre = niveles.fotosintesis > nivelViable(mundo.p, mundo.cap[i], mundo.letras[i]);
    let ataques = 0;
    let defensas = 0;
    for (let k = 0; k < tiposAtaque; k++) {
      if (niveles[ATAQUES[k]] > 0) ataques++;
      if (niveles[DEFENSAS[k]] > 0) defensas++;
    }
    ataquesQueLleva += ataques;
    defensasQueLleva += defensas;
    if (tiposAtaque > 0 && defensas === tiposAtaque) todasLasDefensas++;
    const ataca = ataques > 0;
    if (cubre && ataca) mixtos++;
    else if (cubre) plantas++;
    else if (ataca) cazadores++;
    else nada++;
    if (porZona !== null) {
      const fila = mundo.fila[i];
      const col = mundo.col[i];
      const z = (col >= mundo.n / 2 ? 1 : 0) + (fila >= mundo.m / 2 ? 2 : 0);
      const zona = porZona[z];
      let nicho = '';
      for (let k = 0; k < 4; k++) {
        if (balanceEn(mundo.p, niveles, mundo.cap[i], hayEnZona[k], mundo.letras[i]) > 0) {
          nicho += (nicho ? '+' : '') + SIGLAS[k];
          anchoNicho++;
          if (k === z) enSuNicho++;
        }
      }
      if (nicho === '') nicho = 'ninguna';
      nichos.set(nicho, (nichos.get(nicho) ?? 0) + 1);
      zona.n++;
      zona.lista.push(i);
      for (const c of caps) zona.suma[c] += niveles[c];
      const hay = sustanciasEn(mundo.p, fila, col, mundo.n, mundo.m);
      let clase = '';
      let falta = false;
      let sobra = false;
      let todas = true;
      for (const c of deSustancias) {
        const tiene = niveles[c] > 0;
        clase += tiene ? LETRA[c] : '-';
        if (hay[c] && !tiene) falta = true;
        if (!hay[c] && tiene) sobra = true;
        if (!tiene) todas = false;
      }
      clases.set(clase, (clases.get(clase) ?? 0) + 1);
      if (falta) faltos++;
      else if (sobra) sobrados++;
      else ajustados++;
      if (todas) generalistas++;
    }
  }
  // Clases de sustancias: número efectivo y si conviven dos o más.
  let simpsonClases = 0;
  let clasesConviven = 0;
  for (const cuenta of clases.values()) {
    const fr = cuenta / N;
    simpsonClases += fr * fr;
    if (fr >= TIPO_CONVIVE) clasesConviven++;
  }
  let simpsonNichos = 0;
  let nichosConviven = 0;
  // «ninguna» (no ganaría energía sin cazar en ningún sitio) no es un nicho: se da aparte.
  const sinNicho = nichos.get('ninguna') ?? 0;
  for (const [nicho, cuenta] of nichos) {
    if (nicho === 'ninguna') continue;
    const fr = cuenta / (N - sinNicho);
    simpsonNichos += fr * fr;
    if (fr >= TIPO_CONVIVE) nichosConviven++;
  }
  // Distancia genética entre dos organismos de la misma zona y de zonas distintas.
  let distanciaDentro = NaN;
  let distanciaEntre = NaN;
  if (porZona !== null && N >= 2) {
    const pobladas = porZona.filter((z) => z.lista.length > 0);
    const alAzar = (k) => Math.floor((entero32(azar) / DOS32) * k);
    let dentro = 0, nDentro = 0, entre = 0, nEntre = 0;
    for (let k = 0; k < PAREJAS_DISTANCIA; k++) {
      // Dentro: un organismo cualquiera y otro de su zona.
      const a = alAzar(N);
      const zona = porZona[(mundo.col[a] >= mundo.n / 2 ? 1 : 0) + (mundo.fila[a] >= mundo.m / 2 ? 2 : 0)];
      if (zona.lista.length >= 2) {
        let b = zona.lista[alAzar(zona.lista.length)];
        if (b === a) b = zona.lista[(zona.lista.indexOf(a) + 1) % zona.lista.length];
        dentro += distanciaGenetica(mundo, a, b);
        nDentro++;
      }
      // Entre: dos zonas pobladas distintas al azar, y un organismo de cada una.
      if (pobladas.length >= 2) {
        const za = alAzar(pobladas.length);
        let zb = alAzar(pobladas.length - 1);
        if (zb >= za) zb++;
        const u = pobladas[za].lista[alAzar(pobladas[za].lista.length)];
        const v = pobladas[zb].lista[alAzar(pobladas[zb].lista.length)];
        entre += distanciaGenetica(mundo, u, v);
        nEntre++;
      }
    }
    if (nDentro > 0) distanciaDentro = dentro / nDentro;
    if (nEntre > 0) distanciaEntre = entre / nEntre;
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
    cazadores: porN(cazadores), plantas: porN(plantas), mixtos: porN(mixtos), nada: porN(nada),
    fundadores: fundadores.size,
    distancia,
    tipos: [...tipos].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).slice(0, TIPOS_FINALES).map(([t, k]) => [t, k / N]),
    // Acumulados del motor: el hilo principal los resta entre muestras.
    nacimientos: c.nacimientos, depredacion: c.muertesDepredacion, inanicion: c.muertesInanicion, azar: c.muertesAzar,
    ingreso: c.ingreso, ingresoPresas: c.ingresoPresas, movimiento: c.movimiento,
    repuestos: c.repuestos, clonados: c.clonados,
    umbralParentesco: mundo.p.parentesco === 'si' ? porN(sumaUmbral) : NaN, encuentros: c.encuentros, perdonados: c.perdonados,
    ataquesQueLleva: porN(ataquesQueLleva), defensasQueLleva: porN(defensasQueLleva), todasLasDefensas: porN(todasLasDefensas),
    peleas: c.encuentros - c.perdonados,
    ...Object.fromEntries([2, 3, 4].flatMap((k) => [[`peleas${k}`, c[`peleasTipo${k}`]], [`muertes${k}`, c[`muertesTipo${k}`]]])),
    arranque: mundo.arranque.activo,
    ...(porZona !== null ? {
      zonas: porZona.map((z) => ({ n: z.n, nivel: Object.fromEntries(caps.map((k) => [k, z.n > 0 ? z.suma[k] / z.n : NaN])) })),
      clasesEfectivas: N > 0 ? 1 / simpsonClases : NaN,
      clasesConviven: N > 0 ? (clasesConviven >= 2 ? 1 : 0) : NaN,
      clases: [...clases].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).slice(0, CLASES_FINALES).map(([t, k]) => [t, k / N]),
      ajustados: porN(ajustados), faltos: porN(faltos), sobrados: porN(sobrados), generalistas: porN(generalistas),
      nichosEfectivos: N > sinNicho ? 1 / simpsonNichos : NaN,
      nichosConviven: N > sinNicho ? (nichosConviven >= 2 ? 1 : 0) : NaN,
      sinNicho: porN(sinNicho),
      nichos: [...nichos].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).slice(0, CLASES_FINALES).map(([t, k]) => [t, k / N]),
      soloToxico1: porN(nichos.get('NO+NE') ?? 0), soloToxico2: porN(nichos.get('NO+SO') ?? 0), sinNicho: porN(nichos.get('ninguna') ?? 0),
      enSuNicho: porN(enSuNicho), anchoNicho: porN(anchoNicho),
      distanciaDentro, distanciaEntre,
      gastoToxicos: c.gastoToxicos, ingresoNutrientes: c.ingresoNutrientes, pasos: c.pasos,
    } : {}),
  };
}

/**
 * Medidas de las armas (ver armas.mjs), con un generador propio para las parejas. La
 * diversidad se da contando 1, 2… tipos: en el control sin ataques, donde los tipos
 * no hacen nada, una sola serie con todos sirve para comparar con cada número de tipos.
 */
function medirArmas(mundo, azar) {
  const N = mundo.N;
  const ataques = mundo.ataques ?? [mundo.ataque];
  const defensas = mundo.defensas ?? [mundo.defensa];
  const lista = armamentos(ataques, defensas, N);
  const porTipos = ataques.map((_, k) => diversidadDeArmas(lista, k + 1));
  let comibles = NaN;
  if (N >= 2) {
    comibles = 0;
    for (let k = 0; k < PAREJAS_DISTANCIA; k++) {
      const i = Math.floor((entero32(azar) / DOS32) * N);
      let j = Math.floor((entero32(azar) / DOS32) * (N - 1));
      if (j >= i) j++;
      if (puedeComer(ataques, defensas, i, j)) comibles += 1 / PAREJAS_DISTANCIA;
    }
  }
  return { porTipos, comibles };
}

function simular({ parametros, semilla, anios, muestra, conArmas }) {
  const mundo = crearMundo(parametros, semilla);
  sembrar(mundo);
  const caps = activas(mundo.p);
  const D = mundo.p.ciclosPorDia;
  const A = mundo.p.diasPorAnio;
  const totalDias = Math.round(anios * A);
  const azar = crearAzar((semilla ^ 0x5eed0018) >>> 0);
  const azarArmas = crearAzar((semilla ^ 0x5eed0a24) >>> 0);
  const medidas = () => ({ ...medir(mundo, azar, caps), ...(conArmas ? { armas: medirArmas(mundo, azarArmas) } : {}) });
  let extincion = null;
  let ultima = { tipo: 'muestra', semilla, dia: 0, ...medidas() };
  parentPort.postMessage(ultima);
  for (let dia = 0; dia < totalDias; dia++) {
    avanzar(mundo, D);
    if (mundo.N === 0 && !mundo.arranque.activo) extincion = dia;
    const ultimo = dia + 1 === totalDias || extincion !== null;
    if ((dia + 1) % muestra === 0 || ultimo) {
      ultima = { tipo: 'muestra', semilla, dia: dia + 1, ...medidas() };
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
// Cuentas sobre las muestras (exportadas para sus tests)
// ---------------------------------------------------------------------------

/** «, de n semillas» cuando a alguna le falta la cifra (porque se extinguió, por ejemplo). */
const deCuantas = (v) => {
  const n = v.filter(Number.isFinite).length;
  return n > 0 && n < v.length ? ` (n = ${n} de ${v.length})` : '';
};

/** «media ± error típico» de los valores de las semillas. */
export function margen(v, comoPct = false) {
  const k = comoPct ? 100 : 1;
  return `${f(k * media(v), 3)} ± ${f(k * errorTipico(v), 2)}${comoPct ? ' %' : ''}${deCuantas(v)}`;
}

/** Tasas entre muestras consecutivas (lo que el motor da acumulado): se añaden a cada muestra. */
export function calcularTasas(lista, haySustancias) {
  for (let k = 0; k < lista.length; k++) {
    const m = lista[k];
    const a = k > 0 ? lista[k - 1] : null;
    const d = (campo) => (a ? m[campo] - a[campo] : NaN);
    const muertes = d('depredacion') + d('inanicion') + d('azar');
    const tramo = { muertes, depredacion: d('depredacion'), ingresoPresas: d('ingresoPresas'), encuentros: d('encuentros'), perdonados: d('perdonados'), peleas: d('peleas') };
    m.tramo = tramo;
    m.fraccionDepredacion = muertes > 0 ? d('depredacion') / muertes : NaN;
    m.brote = Number.isFinite(m.fraccionDepredacion) ? (m.fraccionDepredacion >= BROTE ? 1 : 0) : NaN;
    const ingresos = d('ingreso') + d('ingresoPresas');
    tramo.ingresos = ingresos;
    m.fraccionPresas = ingresos > 0 ? d('ingresoPresas') / ingresos : NaN;
    m.fraccionPerdonados = d('encuentros') > 0 ? d('perdonados') / d('encuentros') : NaN;
    // Parte de las peleas y de los comidos que corresponde a cada tipo de ataque (la del primero es el resto).
    for (const [nombre, total] of [['peleas', d('peleas')], ['muertes', d('depredacion')]]) {
      const otros = [2, 3, 4].map((k) => d(`${nombre}${k}`));
      [total - otros[0] - otros[1] - otros[2], ...otros].forEach((v, k) => {
        m[`${nombre}DeTipo${k + 1}`] = total > 0 ? v / total : NaN;
        tramo[`${nombre}DeTipo${k + 1}`] = v;
      });
    }
    m.nacimientosPorDia = a ? d('nacimientos') / (m.dia - a.dia) : NaN;
    if (haySustancias) {
      Object.assign(tramo, { ingresoNutrientes: d('ingresoNutrientes'), gastoToxicos: d('gastoToxicos'), pasos: d('pasos') });
      m.fraccionNutrientes = ingresos > 0 ? d('ingresoNutrientes') / ingresos : NaN;
      m.toxicoPorCiclo = d('pasos') > 0 ? d('gastoToxicos') / d('pasos') : NaN;
      m.razonDistancias = m.distanciaDentro > 0 ? m.distanciaEntre / m.distanciaDentro : NaN;
    }
  }
}

/** Lo que se resume de cada semilla: parejas [nombre, cómo se saca de una muestra]. */
export function medidasDelResumen({ caps, tiposAtaque, haySustancias, conArmas, zonas }) {
  const numerosDeTipo = Array.from({ length: tiposAtaque }, (_, k) => k + 1);
  const del = (campo) => (m) => m.tramo?.[campo];
  return [
    ['N', (m) => m.N],
    ['tiposPresentes', (m) => m.tiposPresentes],
    ['tiposEfectivos', (m) => m.tiposEfectivos],
    ['conviven', (m) => m.conviven],
    ['plantas', (m) => m.plantas],
    ['mixtos', (m) => m.mixtos],
    ['cazadores', (m) => m.cazadores],
    ['nada', (m) => m.nada],
    ['fraccionDepredacion', del('depredacion'), del('muertes')],
    ['brote', (m) => m.brote],
    ['fraccionPresas', del('ingresoPresas'), del('ingresos')],
    ['sumaNiveles', (m) => m.sumaNiveles],
    ['umbralParentesco', (m) => m.umbralParentesco],
    ['fraccionPerdonados', del('perdonados'), del('encuentros')],
    ...(tiposAtaque > 1 ? [
      ['ataquesQueLleva', (m) => m.ataquesQueLleva],
      ['defensasQueLleva', (m) => m.defensasQueLleva],
      ['todasLasDefensas', (m) => m.todasLasDefensas],
      ...numerosDeTipo.flatMap((k) => [
        [`peleasDeTipo${k}`, del(`peleasDeTipo${k}`), del('peleas')],
        [`muertesDeTipo${k}`, del(`muertesDeTipo${k}`), del('depredacion')],
      ]),
    ] : []),
    ...(conArmas ? [
      ['comibles', (m) => m.armas.comibles],
      ...numerosDeTipo.flatMap((k) => [['efectivos', 'armamentos'], ['conviven', 'armasConviven'], ['armados', 'armados']]
        .map(([de, nombre]) => [`${nombre}Con${k}`, (m) => m.armas.porTipos[k - 1][de]])),
    ] : []),
    ['distancia', (m) => m.distancia],
    ['fundadores', (m) => m.fundadores],
    ...caps.map((c) => [`nivel.${c}`, (m) => m.nivel[c]]),
    ...caps.map((c) => [`con.${c}`, (m) => m.con[c]]),
    ...(haySustancias ? [
      ['clasesEfectivas', (m) => m.clasesEfectivas],
      ['clasesConviven', (m) => m.clasesConviven],
      ['ajustados', (m) => m.ajustados],
      ['faltos', (m) => m.faltos],
      ['sobrados', (m) => m.sobrados],
      ['generalistas', (m) => m.generalistas],
      ['nichosEfectivos', (m) => m.nichosEfectivos],
      ['nichosConviven', (m) => m.nichosConviven],
      ['sinNicho', (m) => m.sinNicho],
      ['enSuNicho', (m) => m.enSuNicho],
      ['anchoNicho', (m) => m.anchoNicho],
      ['distanciaDentro', (m) => m.distanciaDentro],
      ['distanciaEntre', (m) => m.distanciaEntre],
      ['razonDistancias', (m) => m.razonDistancias],
      ['fraccionNutrientes', del('ingresoNutrientes'), del('ingresos')],
      ['toxicoPorCiclo', del('gastoToxicos'), del('pasos')],
      ...zonas.flatMap((zona, z) => [
        [`zona${z}.ocupacion`, (m) => m.zonas[z].n / zona.casillas],
        // Nivel medio por organismo de la zona, no por muestra: suma de niveles entre organismos.
        ...caps.map((c) => [`zona${z}.nivel.${c}`, (m) => m.zonas[z].n * m.zonas[z].nivel[c], (m) => m.zonas[z].n]),
      ]),
    ] : []),
  ];
}

/** Suma de los numeradores entre suma de los denominadores, en los tramos que tienen los dos. */
export function cocienteDeTotales(muestras, numerador, denominador) {
  let num = 0, den = 0;
  for (const m of muestras) {
    const [a, b] = [numerador(m), denominador(m)];
    if (Number.isFinite(a) && Number.isFinite(b)) { num += a; den += b; }
  }
  return den > 0 ? num / den : NaN;
}

/**
 * Resumen de las muestras entre los años `a` (sin incluir) y `b`. Las medidas [nombre, valor]
 * son medias de las muestras con organismos. Las [nombre, numerador, denominador] son un
 * cociente de totales del periodo, para que un tramo con pocas muertes no pese como uno con
 * muchas; cuentan todos los tramos, también el de la extinción.
 */
export function resumirMuestras(lista, a, b, A, medidas) {
  const periodo = lista.filter((m) => m.dia > a * A && m.dia <= b * A);
  const dentro = periodo.filter((m) => m.N > 0);
  return Object.fromEntries(medidas.map(([nombre, de, entre]) => [nombre,
    entre ? cocienteDeTotales(periodo, de, entre) : media(dentro.map(de))]));
}

// ---------------------------------------------------------------------------
// Hilo principal
// ---------------------------------------------------------------------------

export async function programa(argumentos) {
  const { parametros, opciones } = leerArgumentos(argumentos, {
    semillas: [1, 2, 3, 4, 5, 6],
    anios: 60,
    resumen: -1,
    muestra: 20,
    hilos: Math.max(1, Math.min(availableParallelism() - 2, 6)),
    salida: null,
    cadaCsv: 1,
    detalle: 'no',
    armas: 0,
    resumenes: null,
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
  const deSustancias = caps.filter((c) => c in SUSTANCIAS);
  const haySustancias = deSustancias.length > 0;
  const tiposAtaque = tiposDeAtaque(p);
  const conArmas = opciones.armas > 0 && tiposAtaque > 0;
  const numerosDeTipo = Array.from({ length: tiposAtaque }, (_, k) => k + 1);
  // Las cuatro zonas: qué sustancias tiene cada una y cuántas casillas.
  const zonas = ZONAS.map((nombre, z) => {
    const hay = sustanciasEn(p, z >= 2 ? p.filas - 1 : 0, z % 2 === 1 ? p.columnas - 1 : 0, p.columnas, p.filas);
    const contenido = deSustancias.filter((c) => hay[c]).map((c) => (hay[c] === 1 ? '' : `${f(hay[c], 2)}·`) + SUSTANCIAS[c]).join('+') || 'nada';
    const columnas = z % 2 === 1 ? p.columnas - Math.ceil(p.columnas / 2) : Math.ceil(p.columnas / 2);
    const filas = z >= 2 ? p.filas - Math.ceil(p.filas / 2) : Math.ceil(p.filas / 2);
    return { nombre, contenido, casillas: columnas * filas };
  });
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
        const w = new Worker(fileURLToPath(import.meta.url), { workerData: { parametros: p, semilla, anios, muestra, conArmas } });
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

  for (const lista of muestras.values()) calcularTasas(lista, haySustancias);

  // --- Resumen de cada semilla: medias de sus muestras desde el año `desde`.
  const MEDIDAS = medidasDelResumen({ caps, tiposAtaque, haySustancias, conArmas, zonas });
  const resumenDe = (lista, a, b) => resumirMuestras(lista, a, b, A, MEDIDAS);
  const resumenes = new Map(semillas.map((s) => [s, resumenDe(muestras.get(s), desde, anios)]));
  if (conArmas) {
    // Relevos del ataque que más mata, año a año, desde el año `desde`.
    for (const s of semillas) {
      const porAnio = new Map();
      const lista = muestras.get(s);
      for (let k = 1; k < lista.length; k++) {
        const [m, a] = [lista[k], lista[k - 1]];
        if (m.dia <= desde * A) continue;
        const anio = Math.ceil(m.dia / A);
        if (!porAnio.has(anio)) porAnio.set(anio, { muertes: 0, comidos: numerosDeTipo.map(() => 0) });
        const suma = porAnio.get(anio);
        const d = (campo) => m[campo] - a[campo];
        suma.muertes += d('depredacion') + d('inanicion') + d('azar');
        const otros = numerosDeTipo.slice(1).map((n) => d(`muertes${n}`));
        [d('depredacion') - otros.reduce((x, y) => x + y, 0), ...otros].forEach((v, n) => { suma.comidos[n] += v; });
      }
      Object.assign(resumenes.get(s), relevosDeArma([...porAnio.values()]));
    }
  }

  // --- Informe.
  const lineas = [];
  const L = p.longitudCromosoma;
  lineas.push(haySustancias
    ? 'Cromosoma circular con varias capacidades y sustancias repartidas por el tablero (experimento 8, tercera parte)'
    : 'Cromosoma circular con varias capacidades (experimento 8, segunda parte)');
  lineas.push(`Tablero ${p.columnas} × ${p.filas} · cromosoma de ${L} letras (caben ${f(L / 17, 3)} capacidades enteras) · luz ${p.ganancia}`
    + ` · mortalidad ${p.mortalidad} · mutación ${p.mutacionLetra} por letra · combate ${p.combate} · arranque ${p.poblacionArranque}`);
  lineas.push(`Capacidades: ${caps.map((c) => NOMBRES[c]).join(', ')}`
    + (p.movilidadCromosoma === 'si' ? ` · velocidad con nivel 14: ${p.velocidadCromosoma}` : '')
    + (p.reproduccionCromosoma === 'si' ? ` · probabilidad de criar sin el código: ${p.probCriaSinCodigo}` : ''));
  if (haySustancias) {
    lineas.push(`Reparto de las sustancias: ${p.repartoSustancias === 'uniforme' ? 'por igual en todas las casillas, a la mitad (control)' : 'por mitades del tablero'}`);
    lineas.push(`Sustancias: ${p.toxicos} tóxicos (coste por ciclo sin resistencia: ${p.costeToxico}) y ${p.nutrientes} nutrientes (energía por ciclo con el nivel 14: ${p.gananciaNutriente})`
      + ` · zonas: ${zonas.map((z) => `${z.nombre} ${z.contenido}`).join(', ')}`);
  }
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
  lineas.push('«cazadores»: organismos con ataque a los que la luz no les cubre gastos. «mixtos»: con ataque y con luz bastante. «plantas»: con luz bastante y sin ataque. «ni luz bastante ni ataque»: el resto.');
  lineas.push('Las partes de muertes, de energía, de peleas y el tóxico por ciclo de un periodo son totales del periodo entre totales, no medias de las muestras.');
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
    return margen(semillas.map((s) => resumenes.get(s)[nombre]), comoPct);
  };
  const encendidas = semillas.filter((s) => finales.get(s).diaFinArranque >= 0).length;
  const extinguidas = semillas.filter((s) => finales.get(s).extincion !== null).length;
  lineas.push(`  acaban el arranque: ${encendidas} de ${semillas.length} · se extinguen después: ${extinguidas}`);
  lineas.push(`  organismos ${conMargen('N')} · tipos ${conMargen('tiposPresentes')} · n.º efectivo de tipos ${conMargen('tiposEfectivos')} · conviven ${conMargen('conviven', true)}`);
  lineas.push(`  plantas ${conMargen('plantas', true)} · mixtos ${conMargen('mixtos', true)} · cazadores ${conMargen('cazadores', true)} · ni luz bastante ni ataque ${conMargen('nada', true)}`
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

  // Con varios tipos de ataque, cuántos lleva cada organismo y cuánto se usa cada uno.
  if (tiposAtaque > 1) {
    lineas.push(`Tipos de ataque: ${tiposAtaque}, cada uno con su defensa · quien tiene varios ataca ${p.usoAtaques === 'mejor' ? 'con el que más ventaja le da contra esa presa' : 'con uno de los suyos al azar'}`);
    lineas.push(`  ataques por organismo ${conMargen('ataquesQueLleva')} · defensas por organismo ${conMargen('defensasQueLleva')} · tienen todas las defensas ${conMargen('todasLasDefensas', true)}`);
    lineas.push('  de las peleas (encuentros en que se ataca), las de cada tipo: ' + numerosDeTipo.map((k) => `${k}: ${conMargen(`peleasDeTipo${k}`, true)}`).join(' · '));
    lineas.push('  de los comidos, los de cada tipo: ' + numerosDeTipo.map((k) => `${k}: ${conMargen(`muertesDeTipo${k}`, true)}`).join(' · '));
    lineas.push('');
  }

  if (conArmas) {
    lineas.push(`Armas: un ataque es un arma si supera la defensa de su tipo de al menos el ${100 * PRESAS_ARMA} % de la población. Armamento: qué armas lleva un organismo (o ninguna).`);
    lineas.push(`«armamentos»: número efectivo, 1 / Σ fracción². «conviven armas»: parte de las muestras con dos armamentos distintos, los dos con algún arma, de al menos el ${100 * ARMAMENTO_CONVIVE} % cada uno.`);
    lineas.push(`«parejas comibles»: parte de las parejas al azar en que el primero podría comerse al segundo. «relevos»: veces que cambia el tipo de ataque que más mata, entre los años con al menos el ${100 * ANIO_DE_CAZA} % de muertes por depredación.`);
    const K = tiposAtaque;
    lineas.push('semilla | armamentos | conviven armas | con algún arma | parejas comibles | años de caza | relevos');
    for (const s of semillas) {
      const r = resumenes.get(s);
      lineas.push([s, f(r[`armamentosCon${K}`], 3), pct(r[`armasConvivenCon${K}`]), pct(r[`armadosCon${K}`]), pct(r.comibles), r.aniosDeCaza, r.relevos].join(' | '));
    }
    lineas.push(`  media: armamentos ${conMargen(`armamentosCon${K}`)} · conviven armas ${conMargen(`armasConvivenCon${K}`, true)} · con algún arma ${conMargen(`armadosCon${K}`, true)}`
      + ` · parejas comibles ${conMargen('comibles', true)} · años de caza ${conMargen('aniosDeCaza')} · relevos ${conMargen('relevos')}`);
    if (K > 1) {
      lineas.push('  contando solo los primeros tipos (sirve para el control): ' + numerosDeTipo.map((k) =>
        `${k}: armamentos ${conMargen(`armamentosCon${k}`)}, conviven ${conMargen(`armasConvivenCon${k}`, true)}`).join(' · '));
    }
    lineas.push('');
  }

  // Diferencia de cada capacidad con la que no hace nada, emparejada por semilla.
  lineas.push('Nivel de cada capacidad menos el de la que no hace nada (media de las semillas ± error típico):');
  lineas.push('  ' + funcionales.map((c) => {
    const v = semillas.map((s) => resumenes.get(s)[`nivel.${c}`] - resumenes.get(s)['nivel.neutra']);
    return `${NOMBRES[c]} ${margen(v)}`;
  }).join(' · '));
  lineas.push('');

  if (haySustancias) {
    lineas.push('Sustancias y zonas');
    lineas.push('Clase: qué capacidades de sustancias tiene un organismo (nivel mayor que 0). Letras: '
      + deSustancias.map((c) => `${LETRA[c]} ${NOMBRES[c]}`).join(', ') + '.');
    lineas.push(`«n.º ef. clases»: 1 / Σ fracción². «clases conviven»: parte de las muestras con dos clases o más de al menos el ${100 * TIPO_CONVIVE} % cada una.`);
    lineas.push('«ajustados»: su clase es justo la de las sustancias de su casilla. «les falta»: no tienen alguna de las de su casilla. «les sobra»: tienen las de su casilla y alguna más. «generalistas»: tienen todas.');
    lineas.push('Nicho: las zonas en las que un organismo ganaría energía sin cazar (luz + nutrientes − gasto de seguir vivo − tóxicos). Siglas: '
      + ZONAS.map((z, k) => `${SIGLAS[k]} ${z}`).join(', ') + '.');
    lineas.push(`«n.º ef. nichos» y «nichos conviven»: lo mismo que con las clases, contando nichos y solo a quienes tienen alguno («sin nicho»: la parte que no tiene ninguno). «en su nicho»: organismos cuya zona es una de las de su nicho. «zonas por nicho»: en cuántas zonas, de media, podría vivir un organismo.`);
    lineas.push('«entre / dentro»: distancia genética media entre dos organismos de zonas distintas, dividida por la de dos de la misma zona.');
    lineas.push('');
    lineas.push(`Por semilla (medias de los años ${f(desde, 4)} a ${anios}):`);
    lineas.push('semilla | n.º ef. nichos | nichos conviven | en su nicho | zonas por nicho | n.º ef. clases | clases conviven | ajustados | les falta | les sobra | generalistas | distancia dentro | distancia entre | entre / dentro | energía de nutrientes | tóxico por ciclo | '
      + zonas.map((z) => `ocupación ${z.nombre} (${z.contenido})`).join(' | '));
    for (const s of semillas) {
      const r = resumenes.get(s);
      lineas.push([
        s, f(r.nichosEfectivos, 3), pct(r.nichosConviven), pct(r.enSuNicho), f(r.anchoNicho, 3), f(r.clasesEfectivas, 3), pct(r.clasesConviven), pct(r.ajustados), pct(r.faltos), pct(r.sobrados), pct(r.generalistas),
        pct(r.distanciaDentro), pct(r.distanciaEntre), f(r.razonDistancias, 3), pct(r.fraccionNutrientes), f(r.toxicoPorCiclo, 3),
        ...zonas.map((_, z) => pct(r[`zona${z}.ocupacion`])),
      ].join(' | '));
    }
    lineas.push('');
    lineas.push('Media de las semillas ± error típico:');
    lineas.push(`  n.º efectivo de nichos ${conMargen('nichosEfectivos')} · nichos conviven ${conMargen('nichosConviven', true)} · sin nicho ${conMargen('sinNicho', true)}`
      + ` · en su nicho ${conMargen('enSuNicho', true)} · zonas por nicho ${conMargen('anchoNicho')}`);
    lineas.push(`  n.º efectivo de clases ${conMargen('clasesEfectivas')} · clases conviven ${conMargen('clasesConviven', true)}`
      + ` · ajustados ${conMargen('ajustados', true)} · les falta ${conMargen('faltos', true)} · les sobra ${conMargen('sobrados', true)} · generalistas ${conMargen('generalistas', true)}`);
    lineas.push(`  distancia dentro ${conMargen('distanciaDentro', true)} · distancia entre ${conMargen('distanciaEntre', true)} · entre / dentro ${conMargen('razonDistancias')}`
      + ` · energía de nutrientes ${conMargen('fraccionNutrientes', true)} · tóxico por ciclo ${conMargen('toxicoPorCiclo')}`);
    lineas.push('');
    lineas.push('Por zona (media de las semillas ± error típico): ocupación y nivel medio de cada capacidad');
    lineas.push('zona | sustancias | ocupación | ' + caps.map((c) => NOMBRES[c]).join(' | '));
    zonas.forEach((zona, z) => {
      lineas.push([zona.nombre, zona.contenido, conMargen(`zona${z}.ocupacion`, true), ...caps.map((c) => conMargen(`zona${z}.nivel.${c}`))].join(' | '));
    });
    lineas.push('');
    lineas.push('Al final, por semilla: nichos y clases más frecuentes');
    for (const s of semillas) {
      const lista = muestras.get(s);
      const m = lista[lista.length - 1];
      const lista2 = (v) => (v ?? []).map(([t, fr]) => `${t} ${f(100 * fr, 3)} %`).join(', ') || '—';
      lineas.push(`  semilla ${s}: nichos ${lista2(m.nichos)} · clases ${lista2(m.clases)}`);
    }
    lineas.push('');
  }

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

  if (opciones.resumenes) {
    // NaN no existe en JSON: se guarda como null.
    const porSemilla = semillas.map((s) => ({ semilla: s, extincion: finales.get(s).extincion, finArranque: finales.get(s).diaFinArranque, ...resumenes.get(s) }));
    writeFileSync(opciones.resumenes, `${JSON.stringify({ parametros: p, anios, desde, muestra, porSemilla }, null, 1)}\n`);
  }

  if (salida) {
    const cab = ['semilla', 'dia', 'anio', 'organismos', 'arranque', 'tipos', 'tipos_efectivos', 'conviven', 'plantas', 'mixtos', 'cazadores',
      'muertes_depredacion', 'energia_presas', 'nacimientos_por_dia', 'suma_niveles', 'distancia_genetica', 'fundadores',
      ...(conArmas ? ['armamentos', 'conviven_armas', 'con_arma', 'parejas_comibles', ...numerosDeTipo.map((k) => `comidos_tipo_${k}`)] : []),
      ...caps.map((c) => `nivel_${c}`), ...caps.map((c) => `con_${c}`), 'tipo_1', 'fraccion_tipo_1', 'tipo_2', 'fraccion_tipo_2',
      ...(haySustancias ? ['clases_efectivas', 'clases_conviven', 'ajustados', 'les_falta', 'les_sobra', 'generalistas',
        'distancia_dentro', 'distancia_entre', 'energia_nutrientes', 'toxico_por_ciclo', 'clase_1', 'fraccion_clase_1', 'clase_2', 'fraccion_clase_2',
        'nichos_efectivos', 'nichos_conviven', 'en_su_nicho', 'zonas_por_nicho', 'nicho_1', 'fraccion_nicho_1', 'nicho_2', 'fraccion_nicho_2', 'nicho_3', 'fraccion_nicho_3',
        ...zonas.flatMap((zona) => [`organismos_${zona.nombre}`, ...caps.map((c) => `nivel_${c}_${zona.nombre}`)])] : []),
      ...(opciones.detalle === 'si' ? ['total_nacimientos', 'total_depredacion', 'total_inanicion', 'total_azar', 'total_ingreso', 'total_ingreso_presas',
        ...(haySustancias ? ['nicho_solo_toxico1', 'nicho_solo_toxico2', 'nicho_ninguna'] : [])] : [])];
    const filas = [cab.join(';')];
    for (const s of semillas) {
      for (const [k, m] of muestras.get(s).entries()) {
        if (k % opciones.cadaCsv !== 0) continue;
        filas.push([
          s, m.dia, num(m.dia / A), m.N, m.arranque ? 1 : 0, num(m.tiposPresentes), num(m.tiposEfectivos), num(m.conviven),
          num(m.plantas), num(m.mixtos), num(m.cazadores), num(m.fraccionDepredacion), num(m.fraccionPresas), num(m.nacimientosPorDia),
          num(m.sumaNiveles), num(m.distancia), m.fundadores,
          ...(conArmas ? [...['efectivos', 'conviven', 'armados'].map((c) => num(m.armas.porTipos[tiposAtaque - 1][c])), num(m.armas.comibles),
            ...numerosDeTipo.map((t) => num(m[`muertesDeTipo${t}`]))] : []),
          ...caps.map((c) => num(m.nivel[c])), ...caps.map((c) => num(m.con[c])),
          m.tipos[0]?.[0] ?? '', num(m.tipos[0]?.[1] ?? NaN), m.tipos[1]?.[0] ?? '', num(m.tipos[1]?.[1] ?? NaN),
          ...(haySustancias ? [
            num(m.clasesEfectivas), num(m.clasesConviven), num(m.ajustados), num(m.faltos), num(m.sobrados), num(m.generalistas),
            num(m.distanciaDentro), num(m.distanciaEntre), num(m.fraccionNutrientes), num(m.toxicoPorCiclo),
            m.clases[0]?.[0] ?? '', num(m.clases[0]?.[1] ?? NaN), m.clases[1]?.[0] ?? '', num(m.clases[1]?.[1] ?? NaN),
            num(m.nichosEfectivos), num(m.nichosConviven), num(m.enSuNicho), num(m.anchoNicho),
            m.nichos[0]?.[0] ?? '', num(m.nichos[0]?.[1] ?? NaN), m.nichos[1]?.[0] ?? '', num(m.nichos[1]?.[1] ?? NaN), m.nichos[2]?.[0] ?? '', num(m.nichos[2]?.[1] ?? NaN),
            ...m.zonas.flatMap((z) => [z.n, ...caps.map((c) => num(z.nivel[c]))]),
          ] : []),
          ...(opciones.detalle === 'si' ? [m.nacimientos, m.depredacion, m.inanicion, m.azar, num(m.ingreso), num(m.ingresoPresas),
            ...(haySustancias ? [num(m.soloToxico1), num(m.soloToxico2), num(m.sinNicho)] : [])] : []),
        ].join(';'));
      }
    }
    writeFileSync(salida, `${filas.join('\n')}\n`);
    process.stderr.write(`Serie escrita en ${salida}\n`);
  }
}

if (!isMainThread) simular(workerData);
else if (esPrograma(import.meta.url)) await programa(process.argv.slice(2));
