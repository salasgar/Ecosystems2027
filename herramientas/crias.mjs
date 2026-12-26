// Experimento 22: ¿muchas crías baratas o pocas caras, según la latitud? ¿Y dónde
// hay más variedad genética?
//
//   node herramientas/crias.mjs --salida archivo.json [--parametros archivo.json]
//        [--semilla 1] [--anios 150] [--ventana 30] [clave=valor ...]
//
// No toca el motor. Simula una semilla y mira a la población en los dos solsticios
// y los dos equinoccios, por cuatro franjas de |latitud| (norte y sur juntos, cada
// uno en su estación). El parentesco se sigue con el rastro de linaje del motor:
// cada organismo lleva cuatro anotaciones que su cría copia al nacer, y la
// herramienta, que avanza de ciclo en ciclo, mira quién acaba de nacer.
//
//   anotación 0 y 1: identificador (la cría trae el del progenitor y recibe otro)
//   anotación 2:     fundador (el organismo sembrado del que desciende)
//   anotación 3:     marca (se vuelve a repartir, una distinta a cada vivo, cada 10 años)
//
// El archivo se reescribe cada 10 años y al acabar (`terminada: true`).

import { writeFileSync, readFileSync, renameSync, existsSync, realpathSync } from 'node:fs';
import { crearMundo, sembrar, activarRastro } from '../js/motor/mundo.js';
import { avanzar } from '../js/motor/ciclo.js';
import { leerArgumentos } from './argumentos.mjs';
import { pathToFileURL } from 'node:url';

export const BANDAS = 4;
const NOMBRES_GENES = ['reserva', 'cap', 'umbral', 'vel'];
const TESTIGOS = ['testigoReserva', 'testigoCap', 'testigoUmbral', 'testigoVel'];
/** Los genes de la velocidad se miden en lineal; los demás, en logaritmo natural. */
const enLog = (g) => !g.toLowerCase().endsWith('vel');

/** Franja de |latitud| de la fila f: 0 = ecuador (0-22,5°) … 3 = polo (67,5-90°). */
export function franja(f, m) {
  const desde = f < m / 2 ? m / 2 - 1 - f : f - m / 2;
  return Math.floor((desde * BANDAS) / (m / 2));
}

/**
 * ¿Tiene dos jorobas la distribución de `v` (valores ya en logaritmo)? Histograma
 * de anchura 0,1 suavizado tres veces con (1, 2, 1). Hay dos jorobas si existe un
 * hueco entre dos máximos cuyo fondo no pasa del 70 % del menor de los dos y a cada
 * lado del fondo queda al menos el 10 % de los organismos.
 */
export function dosJorobas(v) {
  if (v.length < 100) return null;
  let min = Infinity, max = -Infinity;
  for (const x of v) { if (x < min) min = x; if (x > max) max = x; }
  const ancho = 0.1;
  const n = Math.floor((max - min) / ancho) + 7;
  const crudo = new Float64Array(n);
  for (const x of v) crudo[Math.floor((x - min) / ancho) + 3]++;
  let h = crudo;
  for (let k = 0; k < 3; k++) {
    const s = new Float64Array(n);
    for (let i = 0; i < n; i++) s[i] = (2 * h[i] + (h[i - 1] ?? 0) + (h[i + 1] ?? 0)) / 4;
    h = s;
  }
  // Máximo a la izquierda y a la derecha de cada posición.
  const izq = new Float64Array(n), der = new Float64Array(n);
  for (let i = 0, m = 0; i < n; i++) izq[i] = m = Math.max(m, h[i]);
  for (let i = n - 1, m = 0; i >= 0; i--) der[i] = m = Math.max(m, h[i]);
  let antes = 0;
  for (let i = 0; i < n; i++) {
    const menor = Math.min(izq[i], der[i]);
    if (h[i] <= 0.7 * menor && antes >= 0.1 * v.length && v.length - antes >= 0.1 * v.length) return 1;
    antes += crudo[i];
  }
  return 0;
}

/**
 * Cuántos linajes distintos se esperan en una muestra de `k` organismos sacada sin
 * reposición (rarefacción), a partir de cuántos hay de cada uno.
 */
export function linajesEnMuestra(cuentas, total, k) {
  if (total < k) return null;
  const lf = [0];
  for (let i = 1; i <= total; i++) lf.push(lf[i - 1] + Math.log(i));
  let s = 0;
  for (const c of cuentas) {
    s += total - c >= k ? 1 - Math.exp(lf[total - c] - lf[total - c - k] - lf[total] + lf[total - k]) : 1;
  }
  return s;
}

const media = (v) => v.reduce((a, b) => a + b, 0) / v.length;
const desviacion = (v) => { const m = media(v); return Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / v.length); };
const mediana = (v) => { const o = Float64Array.from(v).sort(); return o[o.length >> 1]; };
const r4 = (x) => (x == null ? null : Math.round(x * 1e4) / 1e4);

function principal() {
  const { parametros, opciones: o } = leerArgumentos(process.argv.slice(2),
    { salida: null, semilla: 1, anios: 150, ventana: 30 });
  if (!o.salida) { console.error('Falta --salida archivo.json'); process.exit(1); }
  if (existsSync(o.salida) && JSON.parse(readFileSync(o.salida, 'utf8')).terminada) {
    console.error(`${o.salida} ya está terminado.`);
    return;
  }
  const mundo = crearMundo({ ...parametros, testigos: 'cinco', costeTestigos: 'no', diaInicial: 0 }, o.semilla);
  sembrar(mundo);
  const { p, m, n } = mundo;
  const D = p.ciclosPorDia, A = p.diasPorAnio;
  const L = 4;
  activarRastro(mundo, L);
  const rastro = mundo.rastro;
  let siguienteId = 0;
  const darId = (i) => { const id = siguienteId++; rastro[i * L] = id & 0x7fff; rastro[i * L + 1] = id >> 15; return id; };
  const idDe = (i) => rastro[i * L] | (rastro[i * L + 1] << 15);
  for (let i = 0; i < mundo.N; i++) { rastro[i * L + 2] = i; rastro[i * L + 3] = i; darId(i); }

  // Historia de vida: solo de los nacidos en la ventana final (los últimos `ventana` años).
  const inicioVentana = Math.max(0, o.anios - o.ventana);
  let base = null; // primer identificador de la ventana
  const MAX = 1 << 22;
  const vBanda = new Uint8Array(MAX), vReserva = new Float32Array(MAX), vHijos = new Uint16Array(MAX),
    vCrian = new Uint16Array(MAX), vPadre = new Int32Array(MAX), vAnio = new Uint16Array(MAX), vCuarto = new Uint8Array(MAX);

  const casillasPorBanda = (m / BANDAS) * n;
  const resultado = {
    semilla: o.semilla, parametros: mundo.p, anios: o.anios, ventana: o.ventana, muestras: [], vidas: null, terminada: false,
  };
  const guardar = () => { writeFileSync(o.salida + '.tmp', JSON.stringify(resultado)); renameSync(o.salida + '.tmp', o.salida); };

  /** `cuarto`: estación del norte (0 primavera, 1 verano, 2 otoño, 3 invierno), la que empieza ese día. */
  function muestrear(anio, cuarto) {
    // estación local: 0 equinoccio de primavera, 1 solsticio de verano, 2 equinoccio de otoño, 3 solsticio de invierno
    const grupos = Array.from({ length: 4 * BANDAS }, () => []);
    for (let i = 0; i < mundo.N; i++) {
      const f = mundo.fila[i];
      const local = f < m / 2 ? cuarto : (cuarto + 2) % 4;
      grupos[local * BANDAS + franja(f, m)].push(i);
    }
    for (let local = 0; local < 4; local++) {
      for (let b = 0; b < BANDAS; b++) {
        const g = grupos[local * BANDAS + b];
        if (!(local === cuarto || local === (cuarto + 2) % 4)) continue;
        // En cada fecha cada hemisferio está en una estación: la franja es media franja.
        const fila = { anio, cuarto, est: local, banda: b, n: g.length, ocupacion: r4(g.length / (casillasPorBanda / 2)) };
        if (g.length >= 20) {
          for (const gen of [...NOMBRES_GENES, ...TESTIGOS]) {
            const v = g.map((i) => (enLog(gen) ? Math.log(mundo[gen][i]) : mundo[gen][i]));
            fila[gen] = [r4(mediana(v)), r4(desviacion(v))];
            if (gen === 'reserva' || gen === 'testigoReserva') fila[gen + 'Jorobas'] = dosJorobas(v);
          }
          for (const [clave, pos] of [['fundadores', 2], ['marcas', 3]]) {
            const c = new Map();
            for (const i of g) c.set(rastro[i * L + pos], (c.get(rastro[i * L + pos]) ?? 0) + 1);
            fila[clave] = c.size;
            fila[clave + '100'] = r4(linajesEnMuestra(c.values(), g.length, 100));
          }
        }
        resultado.muestras.push(fila);
      }
    }
  }

  const t0 = performance.now();
  const ciclosPorAnio = A * D;
  for (let anio = 0; anio < o.anios && mundo.N > 0; anio++) {
    if (anio === inicioVentana) base = siguienteId;
    if (anio % 10 === 0) for (let i = 0; i < mundo.N; i++) rastro[i * L + 3] = i;
    for (let c = 0; c < 4; c++) {
      const hasta = anio * ciclosPorAnio + Math.round((c * A) / 4) * D;
      while (mundo.t < hasta && mundo.N > 0) paso(anio);
      muestrear(anio, c);
    }
    while (mundo.t < (anio + 1) * ciclosPorAnio && mundo.N > 0) paso(anio);
    if ((anio + 1) % 10 === 0) {
      guardar();
      console.error(`${o.salida} año ${anio + 1} N=${mundo.N} ${((performance.now() - t0) / 1000).toFixed(0)} s`);
    }
  }

  function paso(anio) {
    avanzar(mundo, 1);
    const antes = mundo.t - 1;
    const { nacimiento, N } = mundo;
    for (let i = 0; i < N; i++) {
      if (nacimiento[i] !== antes) continue;
      const padre = idDe(i);
      const id = darId(i);
      if (base === null) continue;
      const k = id - base;
      if (k >= MAX) throw new Error('Demasiados nacimientos en la ventana: súbase MAX.');
      const f = mundo.fila[i];
      vBanda[k] = franja(f, m);
      const cuarto = Math.floor((4 * ((antes / D) % A)) / A);
      vCuarto[k] = f < m / 2 ? cuarto : (cuarto + 2) % 4;
      vReserva[k] = mundo.reserva[i];
      vAnio[k] = anio;
      const kp = padre - base;
      vPadre[k] = kp >= 0 ? kp : -1;
      if (kp >= 0) {
        if (vHijos[kp]++ === 0 && vPadre[kp] >= 0) vCrian[vPadre[kp]]++;
      }
    }
  }

  // Historias de vida: nacidos en la ventana, menos los cinco últimos años (aún no han vivido, ni sus hijos).
  if (base !== null) {
    const total = siguienteId - base;
    const porBanda = Array.from({ length: BANDAS }, () => []);
    for (let k = 0; k < total; k++) if (vAnio[k] < o.anios - 5) porBanda[vBanda[k]].push(k);
    resultado.vidas = porBanda.map((ks, banda) => {
      ks.sort((a, b) => vReserva[a] - vReserva[b]);
      const resumen = (sel) => {
        let hijos = 0, conHijos = 0, crian = 0, reserva = 0;
        for (const k of sel) { hijos += vHijos[k]; if (vHijos[k] > 0) conHijos++; crian += vCrian[k]; reserva += Math.log(vReserva[k]); }
        const t = sel.length || 1;
        return { nacidos: sel.length, reserva: r4(Math.exp(reserva / t)), hijos: r4(hijos / t), crian: r4(conHijos / t), hijosQueCrian: r4(crian / t) };
      };
      const quintiles = [0, 1, 2, 3, 4].map((q) => resumen(ks.slice(Math.floor((q * ks.length) / 5), Math.floor(((q + 1) * ks.length) / 5))));
      return { banda, ...resumen(ks), quintiles, porEstacion: [0, 1, 2, 3].map((e) => resumen(ks.filter((k) => vCuarto[k] === e))) };
    });
  }
  resultado.terminada = true;
  resultado.extinguida = mundo.N === 0;
  resultado.segundos = Math.round((performance.now() - t0) / 1000);
  guardar();
  console.error(`${o.salida} terminada en ${resultado.segundos} s`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) principal();
