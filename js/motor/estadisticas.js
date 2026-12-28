// Estadísticas de la simulación: una muestra por día simulado, guardada en
// series de memoria acotada. Sin DOM.

import { avanzar } from './ciclo.js';
import { gananciaEnDia, conDistanciaHeredable } from './mundo.js';
import { SerieDiezmada, SerieReciente } from './serie.js';
import { genomaMedio } from './genoma.js';
import { cifrasEn, escalaDeCifras, intervaloDeCifra } from './cifras.js';

/** Número de intervalos de los histogramas de genes. */
export const INTERVALOS = 44;

/**
 * Genes y la escala (logarítmica) de su histograma. Lo que cae fuera se cuenta
 * en el intervalo extremo: en la velocidad, el de abajo recoge a los inmóviles.
 * Cada testigo usa la escala de su gen (`testigoDe`), para compararlos a ojo. Los
 * de la capacidad, el umbral y la reserva solo existen con `testigos = cinco`;
 * con «uno», sus histogramas quedan vacíos. Los nuevos van al final.
 */
export const GENES = [
  { clave: 'vel', nombre: 'Velocidad', min: 1e-3, max: 3 },
  { clave: 'cap', nombre: 'Capacidad de almacenamiento', min: 10, max: 1e5 },
  { clave: 'umbral', nombre: 'Umbral de reproducción', min: 10, max: 1e5 },
  { clave: 'reserva', nombre: 'Reserva al nacer', min: 1, max: 1e4 },
  { clave: 'testigoVel', nombre: 'Testigo de la velocidad', min: 1e-3, max: 3, testigoDe: 'vel' },
  { clave: 'testigoCap', nombre: 'Testigo de la capacidad', min: 10, max: 1e5, testigoDe: 'cap' },
  { clave: 'testigoUmbral', nombre: 'Testigo del umbral', min: 10, max: 1e5, testigoDe: 'umbral' },
  { clave: 'testigoReserva', nombre: 'Testigo de la reserva al nacer', min: 1, max: 1e4, testigoDe: 'reserva' },
  // Solo con distanciaHeredable = si.
  { clave: 'distCria', nombre: 'Distancia de nacimiento', min: 1, max: 1000, distancia: true },
  { clave: 'testigoDistCria', nombre: 'Testigo de la distancia de nacimiento', min: 1, max: 1000, testigoDe: 'distCria', distancia: true },
];
/** Cuántos genes de GENES tienen histograma con `testigos = uno` (los primeros). */
const GENES_CON_UNO = 5;

/** Canales de la serie de escalares, en orden. */
export const ESCALARES = [
  'poblacion',        // número de organismos
  'ocupacion',        // fracción de casillas ocupadas
  'nacimientos',      // por día
  'muertesInanicion', // por día
  'muertesAzar',      // por día
  'exitoSaltos',      // fracción de los saltos a otra casilla que la encontraron libre
  'declinacion',      // latitud subsolar (grados)
  'latitudMedia',     // latitud media de la población (grados)
  'desplTotal',       // desplazamiento medio de los linajes desde el solsticio (grados hacia el norte)
  'desplSaltos',      // la parte de ese desplazamiento debida a saltos
  'velMedia', 'velMediana', 'capMediana', 'umbralMediana', 'reservaMediana',
  'testigoVelMedia', 'testigoVelMediana', // el testigo de la velocidad
  'inmoviles',        // fracción con velocidad exactamente 0
  'casiInmoviles',    // fracción con velocidad menor que 0,01
  'llenado',          // media de energía / capacidad
  // Presupuesto de energía, por organismo y ciclo:
  'ingreso', 'desperdicio', 'gastoBase', 'gastoCapacidad', 'movimiento',
  'reproduccion', 'recorteCria', 'energiaMuertos',
  // Las especies (van al final para no mover los índices anteriores):
  'poblacionErrantes', 'poblacionRumbo', 'poblacionHerederos', // organismos de cada una
  'velMediaErrantes', 'velMediaRumbo', 'velMediaHerederos',    // velocidad media de cada una
  'fidelidadMedia',    // media del gen de fidelidad al rumbo entre los herederos
  // Ataque, fotosíntesis y defensa (experimento 6):
  'ataqueMedia', 'fotosintesisMedia', 'defensaMedia', // medias de las tres capacidades (suman 100)
  'umbralParentescoMedia', // media del umbral de parentesco
  'muertesDepredacion',    // organismos comidos, por día
  'perdonados',            // fracción de los encuentros en que no se atacó por parentesco
  'ingresoPresas',         // energía ganada comiendo, por organismo y ciclo
  'repuestos',             // organismos añadidos ese día por la reposición del arranque
  // Opciones del experimento 6 (dos tipos de ataque, característica sin efecto, luz que cambia):
  'ataque2Media', 'defensa2Media', // medias del segundo tipo de ataque y de su defensa
  'neutraMedia',           // media de la característica sin efecto
  'preferenciaAtaque1Media', // media del gen de preferencia por el ataque 1
  'muertesTipo2',          // de los comidos ese día, los que cayeron por un ataque 2
  'gananciaDia',           // energía por ciclo de luz ese día (cambia si hay cambio de luz)
  // Un testigo por gen (testigos = cinco); con «uno», sin dato:
  'testigoCapMediana', 'testigoUmbralMediana', 'testigoReservaMediana',
  'testigoFidelidadMedia', // media del testigo de la fidelidad entre los herederos
  'gastoTestigos',         // lo que cuestan los genes testigo, por organismo y ciclo
  'distCriaMedia', 'testigoDistCriaMedia', // medias (distanciaHeredable = si; sin ella, sin dato)
  // Tipos de ataque 3 y 4 leídos del cromosoma (experimento 8); sin ellos, sin dato:
  'ataque3Media', 'defensa3Media', 'ataque4Media', 'defensa4Media',
  'muertesTipo3', 'muertesTipo4', // comidos ese día por un ataque de ese tipo
  // Longitud del cromosoma (experimento 19); sin cromosoma, sin dato:
  'letrasMedia', 'letrasMinima', 'letrasMaxima',
  'gastoCromosoma',        // lo que cuestan las letras, por organismo y ciclo
  // Qué parte del cromosoma no codifica nada (ADN basura) y cuál codifica una, dos y tres
  // capacidades o más: fracciones que suman 1. Si la longitud no cambia, sin dato:
  'genomaBasura', 'genomaUna', 'genomaDos', 'genomaTres',
  // Rutas metabólicas con sustancias en el medio (experimento 32):
  'gastoToxico',           // energía perdida por el tóxico acumulado, por organismo y ciclo
];
const IDX = Object.fromEntries(ESCALARES.map((nombre, i) => [nombre, i]));

/** Lado del histograma 2D velocidad–capacidad. */
export const LADO_2D = 32;

function intervalo(valor, lnMin, factor, total) {
  if (!(valor > 0)) return 0;
  const k = Math.floor((Math.log(valor) - lnMin) * factor);
  return k < 0 ? 0 : k >= total ? total - 1 : k;
}

/** Media de los `N` primeros valores de un array. */
function mediaDe(valores, N) {
  let suma = 0;
  for (let i = 0; i < N; i++) suma += valores[i];
  return suma / N;
}

/** Cuantil q de un histograma de frecuencias, interpolado en escala log. */
function cuantil(hist, q, gen) {
  const total = hist.length;
  let acum = 0;
  for (let k = 0; k < total; k++) {
    if (acum + hist[k] >= q && hist[k] > 0) {
      const dentro = (q - acum) / hist[k];
      const lnMin = Math.log(gen.min);
      const ancho = (Math.log(gen.max) - lnMin) / total;
      return Math.exp(lnMin + (k + dentro) * ancho);
    }
    acum += hist[k];
  }
  return NaN;
}

/** Registro de estadísticas de un mundo. */
export class Registro {
  constructor(mundo, opciones = {}) {
    const m = mundo.m;
    this.bandas = Math.min(m, 64);
    this.filasPorBanda = m / this.bandas;
    this.diaPrimera = Math.floor(mundo.t / mundo.p.ciclosPorDia);
    this.muestras = 0;
    this.cicloMuestra = -1; // ciclo de la última muestra, para no repetirla
    this.contAnterior = { ...mundo.cont };

    // `capacidad`: puntos de las series de genes y latitud; `capacidadEscalares`:
    // puntos de la serie de escalares (por defecto, el doble).
    const cap = opciones.capacidad ?? 1024;
    this.escalares = new SerieDiezmada(ESCALARES.length, opciones.capacidadEscalares ?? 2 * cap);
    this.genes = {};
    for (const g of GENES) this.genes[g.clave] = new SerieDiezmada(INTERVALOS, cap);
    const reciente = Math.min(2 * mundo.p.diasPorAnio, 1024);
    this.latitud = {};
    this.reciente = {};
    // Las capacidades que hay en este mundo: el reparto de cada una y su media por latitud.
    this.capacidades = cifrasEn(mundo.p);
    this.escalaCifras = escalaDeCifras(mundo.p);
    this.repartos = {};
    for (const c of this.capacidades) this.repartos[c.clave] = new SerieDiezmada(this.escalaCifras.intervalos, cap);
    this.clavesLatitud = ['densidad', 'vel', 'cap', ...this.capacidades.map((c) => c.clave)];
    for (const clave of this.clavesLatitud) {
      this.latitud[clave] = new SerieDiezmada(this.bandas, cap);
      this.reciente[clave] = new SerieReciente(this.bandas, reciente);
    }
    this.hist2d = new Float32Array(LADO_2D * LADO_2D);

    // Extinciones de especie, en orden: { especie, dia }, con el día (contado desde
    // el 0 de la simulación) en que dejó de haber organismos de esa especie.
    this.extinciones = [];
    this.presentes = null; // qué especies había en la revisión anterior

    // Memoria de trabajo.
    this._esc = new Float32Array(ESCALARES.length);
    this._hist = GENES.map(() => new Float32Array(INTERVALOS));
    this._cuenta = new Float64Array(this.bandas);
    this._sumaVel = new Float64Array(this.bandas);
    this._sumaLnCap = new Float64Array(this.bandas);
    this._banda = [new Float32Array(this.bandas), new Float32Array(this.bandas), new Float32Array(this.bandas)];
    this._reparto = new Float32Array(this.escalaCifras.intervalos);
    this._sumaCifra = new Float64Array(this.bandas);
    this._mediaCifra = new Float32Array(this.bandas);
  }

  /**
   * Anota las especies que había en la revisión anterior y ya no están.
   * `cuentas`: organismos de cada especie ahora. La primera revisión solo toma nota.
   */
  anotarExtinciones(mundo, cuentas) {
    if (this.presentes) {
      // El día al que pertenece el último ciclo ejecutado: una revisión hecha al
      // empezar un día anota la extinción en el día anterior, que es cuando ocurrió.
      const dia = Math.max(0, Math.floor((mundo.t - 1) / mundo.p.ciclosPorDia));
      for (let e = 0; e < cuentas.length; e++) {
        if (this.presentes[e] && !(cuentas[e] > 0)) this.extinciones.push({ especie: e, dia });
      }
    }
    this.presentes = Array.from(cuentas, (c) => c > 0);
  }

  /** Toma una muestra del estado actual. Se llama una vez por día simulado. */
  muestrear(mundo) {
    const { N, n, m, p } = mundo;
    const esc = this._esc;
    const B = this.bandas;
    const gradosPorFila = 180 / m;

    // --- Histogramas de genes, bandas de latitud e histograma 2D.
    const escalas = GENES.map((g) => ({
      lnMin: Math.log(g.min),
      factor: INTERVALOS / (Math.log(g.max) - Math.log(g.min)),
    }));
    for (const h of this._hist) h.fill(0);
    this._cuenta.fill(0);
    this._sumaVel.fill(0);
    this._sumaLnCap.fill(0);
    this.hist2d.fill(0);
    const eVel = { lnMin: Math.log(GENES[0].min), factor: LADO_2D / (Math.log(GENES[0].max) - Math.log(GENES[0].min)) };
    const eCap = { lnMin: Math.log(GENES[1].min), factor: LADO_2D / (Math.log(GENES[1].max) - Math.log(GENES[1].min)) };

    let sumaVel = 0, sumaTestigo = 0, sumaLlenado = 0, sumaFila = 0;
    let sumaDespl = 0, sumaSaltos = 0, ceros = 0, casiCeros = 0;
    const cuentaEsp = [0, 0, 0, 0, 0];
    const velEsp = [0, 0, 0, 0, 0];
    let sumaFidelidad = 0;
    let sumaAtaque = 0, sumaFoto = 0, sumaDefensa = 0, sumaUmbralPar = 0;
    let sumaAtaque2 = 0, sumaDefensa2 = 0, sumaNeutra = 0, sumaPreferencia = 0;
    const arrays = GENES.map((g) => mundo[g.clave]);
    const cinco = p.testigos === 'cinco';
    const distancia = conDistanciaHeredable(p);
    const hay = GENES.map((g, k) => (g.distancia ? distancia : cinco || k < GENES_CON_UNO));
    let sumaDist = 0, sumaTestigoDist = 0;
    let sumaTestigoFid = 0;
    for (let i = 0; i < N; i++) {
      for (let k = 0; k < GENES.length; k++) {
        if (!hay[k]) continue;
        this._hist[k][intervalo(arrays[k][i], escalas[k].lnMin, escalas[k].factor, INTERVALOS)]++;
      }
      const v = mundo.vel[i];
      const C = mundo.cap[i];
      const b = Math.min(B - 1, Math.floor(mundo.fila[i] / this.filasPorBanda));
      this._cuenta[b]++;
      this._sumaVel[b] += v;
      this._sumaLnCap[b] += Math.log(C);
      // 2D: capacidad en horizontal; velocidad en vertical, la mayor arriba.
      const cx = intervalo(C, eCap.lnMin, eCap.factor, LADO_2D);
      const fy = LADO_2D - 1 - intervalo(v, eVel.lnMin, eVel.factor, LADO_2D);
      this.hist2d[cx * LADO_2D + fy]++;

      sumaVel += v;
      const esp = mundo.especie[i];
      cuentaEsp[esp]++;
      velEsp[esp] += v;
      if (esp === 2) {
        sumaFidelidad += mundo.fidelidad[i];
        sumaTestigoFid += mundo.testigoFidelidad[i];
      }
      sumaTestigo += mundo.testigoVel[i];
      sumaDist += mundo.distCria[i];
      sumaTestigoDist += mundo.testigoDistCria[i];
      sumaAtaque += mundo.ataque[i];
      sumaFoto += mundo.fotosintesis[i];
      sumaDefensa += mundo.defensa[i];
      sumaUmbralPar += mundo.umbralParentesco[i];
      sumaAtaque2 += mundo.ataque2[i];
      sumaDefensa2 += mundo.defensa2[i];
      sumaNeutra += mundo.neutra[i];
      sumaPreferencia += mundo.preferenciaAtaque1[i];
      sumaLlenado += mundo.energia[i] / C;
      sumaFila += mundo.fila[i];
      sumaDespl += mundo.y[i] - mundo.yRef[i];
      sumaSaltos += mundo.movAcum[i];
      if (v === 0) ceros++;
      if (v < 0.01) casiCeros++;
    }
    // Los histogramas de los genes que no existen quedan sin dato.
    for (let k = 0; k < GENES.length; k++) if (!hay[k]) this._hist[k].fill(NaN);
    if (N > 0) {
      for (const h of this._hist) for (let k = 0; k < INTERVALOS; k++) h[k] /= N;
      for (let k = 0; k < this.hist2d.length; k++) this.hist2d[k] /= N;
    }

    // --- Escalares.
    const c = mundo.cont;
    const a = this.contAnterior;
    const pasos = c.pasos - a.pasos;
    const porPaso = (clave) => (pasos > 0 ? (c[clave] - a[clave]) / pasos : NaN);
    const intentados = c.cambiosIntentados - a.cambiosIntentados;
    const sinPoblacion = N === 0 ? NaN : 1;

    esc[IDX.poblacion] = N;
    esc[IDX.ocupacion] = N / (n * m);
    esc[IDX.nacimientos] = c.nacimientos - a.nacimientos;
    esc[IDX.muertesInanicion] = c.muertesInanicion - a.muertesInanicion;
    esc[IDX.muertesAzar] = c.muertesAzar - a.muertesAzar;
    esc[IDX.exitoSaltos] = intentados > 0 ? (c.cambiosLogrados - a.cambiosLogrados) / intentados : NaN;
    esc[IDX.declinacion] = p.inclinacion * Math.sin((2 * Math.PI * (mundo.t / p.ciclosPorDia)) / p.diasPorAnio);
    esc[IDX.latitudMedia] = sinPoblacion * (90 - (sumaFila / N + 0.5) * gradosPorFila);
    // La fila crece hacia el sur: el desplazamiento hacia el norte es −Δy.
    esc[IDX.desplTotal] = sinPoblacion * (-sumaDespl / N) * gradosPorFila;
    esc[IDX.desplSaltos] = sinPoblacion * (-sumaSaltos / N) * gradosPorFila;
    esc[IDX.velMedia] = sinPoblacion * (sumaVel / N);
    esc[IDX.velMediana] = cuantil(this._hist[0], 0.5, GENES[0]);
    esc[IDX.capMediana] = cuantil(this._hist[1], 0.5, GENES[1]);
    esc[IDX.umbralMediana] = cuantil(this._hist[2], 0.5, GENES[2]);
    esc[IDX.reservaMediana] = cuantil(this._hist[3], 0.5, GENES[3]);
    esc[IDX.testigoVelMedia] = sinPoblacion * (sumaTestigo / N);
    esc[IDX.testigoVelMediana] = cuantil(this._hist[4], 0.5, GENES[4]);
    esc[IDX.inmoviles] = sinPoblacion * (ceros / N);
    esc[IDX.casiInmoviles] = sinPoblacion * (casiCeros / N);
    esc[IDX.llenado] = sinPoblacion * (sumaLlenado / N);
    esc[IDX.ingreso] = porPaso('ingreso');
    esc[IDX.desperdicio] = porPaso('desperdicio');
    esc[IDX.gastoCapacidad] = porPaso('gastoCapacidad');
    esc[IDX.gastoBase] = pasos > 0 ? ((c.gastoFijo - a.gastoFijo) - (c.gastoCapacidad - a.gastoCapacidad) - (c.gastoCromosoma - a.gastoCromosoma)) / pasos : NaN;
    esc[IDX.movimiento] = porPaso('movimiento');
    esc[IDX.reproduccion] = porPaso('reproduccion');
    esc[IDX.recorteCria] = porPaso('recorteCria');
    esc[IDX.energiaMuertos] = porPaso('energiaMuertos');
    esc[IDX.poblacionErrantes] = cuentaEsp[0];
    esc[IDX.poblacionRumbo] = cuentaEsp[1];
    esc[IDX.poblacionHerederos] = cuentaEsp[2];
    esc[IDX.velMediaErrantes] = cuentaEsp[0] > 0 ? velEsp[0] / cuentaEsp[0] : NaN;
    esc[IDX.velMediaRumbo] = cuentaEsp[1] > 0 ? velEsp[1] / cuentaEsp[1] : NaN;
    esc[IDX.velMediaHerederos] = cuentaEsp[2] > 0 ? velEsp[2] / cuentaEsp[2] : NaN;
    esc[IDX.fidelidadMedia] = cuentaEsp[2] > 0 ? sumaFidelidad / cuentaEsp[2] : NaN;
    const encuentros = c.encuentros - a.encuentros;
    esc[IDX.ataqueMedia] = sinPoblacion * (sumaAtaque / N);
    esc[IDX.fotosintesisMedia] = sinPoblacion * (sumaFoto / N);
    esc[IDX.defensaMedia] = sinPoblacion * (sumaDefensa / N);
    esc[IDX.umbralParentescoMedia] = sinPoblacion * (sumaUmbralPar / N);
    esc[IDX.muertesDepredacion] = c.muertesDepredacion - a.muertesDepredacion;
    esc[IDX.perdonados] = encuentros > 0 ? (c.perdonados - a.perdonados) / encuentros : NaN;
    esc[IDX.ingresoPresas] = porPaso('ingresoPresas');
    esc[IDX.repuestos] = c.repuestos - a.repuestos;
    esc[IDX.ataque2Media] = sinPoblacion * (sumaAtaque2 / N);
    esc[IDX.defensa2Media] = sinPoblacion * (sumaDefensa2 / N);
    esc[IDX.neutraMedia] = sinPoblacion * (sumaNeutra / N);
    esc[IDX.preferenciaAtaque1Media] = sinPoblacion * (sumaPreferencia / N);
    esc[IDX.muertesTipo2] = c.muertesTipo2 - a.muertesTipo2;
    esc[IDX.gananciaDia] = gananciaEnDia(mundo.p, Math.floor(mundo.t / mundo.p.ciclosPorDia));
    esc[IDX.testigoCapMediana] = cinco ? cuantil(this._hist[5], 0.5, GENES[5]) : NaN;
    esc[IDX.testigoUmbralMediana] = cinco ? cuantil(this._hist[6], 0.5, GENES[6]) : NaN;
    esc[IDX.testigoReservaMediana] = cinco ? cuantil(this._hist[7], 0.5, GENES[7]) : NaN;
    esc[IDX.testigoFidelidadMedia] = cinco && cuentaEsp[2] > 0 ? sumaTestigoFid / cuentaEsp[2] : NaN;
    esc[IDX.gastoTestigos] = porPaso('testigos');
    esc[IDX.distCriaMedia] = distancia ? sinPoblacion * (sumaDist / N) : NaN;
    esc[IDX.testigoDistCriaMedia] = distancia ? sinPoblacion * (sumaTestigoDist / N) : NaN;
    for (const tipo of [3, 4]) {
      const existe = mundo.ataques !== null && mundo.ataques.length >= tipo;
      esc[IDX[`ataque${tipo}Media`]] = existe ? sinPoblacion * mediaDe(mundo.ataques[tipo - 1], N) : NaN;
      esc[IDX[`defensa${tipo}Media`]] = existe ? sinPoblacion * mediaDe(mundo.defensas[tipo - 1], N) : NaN;
      esc[IDX[`muertesTipo${tipo}`]] = existe ? c[`muertesTipo${tipo}`] - a[`muertesTipo${tipo}`] : NaN;
    }
    let sumaLetras = 0, pocas = Infinity, muchas = -Infinity;
    if (mundo.letras !== null) {
      for (let i = 0; i < N; i++) {
        const L = mundo.letras[i];
        sumaLetras += L;
        if (L < pocas) pocas = L;
        if (L > muchas) muchas = L;
      }
    }
    const hayLetras = mundo.letras !== null && N > 0;
    esc[IDX.letrasMedia] = hayLetras ? sumaLetras / N : NaN;
    esc[IDX.letrasMinima] = hayLetras ? pocas : NaN;
    esc[IDX.letrasMaxima] = hayLetras ? muchas : NaN;
    esc[IDX.gastoCromosoma] = porPaso('gastoCromosoma');
    esc[IDX.gastoToxico] = porPaso('danoToxico');
    const genoma = mundo.cambiaLongitud ? genomaMedio(mundo) : null;
    ['genomaBasura', 'genomaUna', 'genomaDos', 'genomaTres'].forEach((nombre, k) => { esc[IDX[nombre]] = genoma ? genoma[k] : NaN; });
    this.contAnterior = { ...c };
    this.anotarExtinciones(mundo, cuentaEsp);

    // --- A las series.
    this.escalares.agregar(esc);
    GENES.forEach((g, k) => this.genes[g.clave].agregar(this._hist[k]));
    const casillasPorBanda = this.filasPorBanda * n;
    const [dens, vel, cap] = this._banda;
    for (let b = 0; b < B; b++) {
      const cuenta = this._cuenta[b];
      dens[b] = cuenta / casillasPorBanda;
      vel[b] = cuenta > 0 ? this._sumaVel[b] / cuenta : NaN;
      cap[b] = cuenta > 0 ? Math.exp(this._sumaLnCap[b] / cuenta) : NaN;
    }
    this.latitud.densidad.agregar(dens);
    this.latitud.vel.agregar(vel);
    this.latitud.cap.agregar(cap);
    this.reciente.densidad.agregar(dens);
    this.reciente.vel.agregar(vel);
    this.reciente.cap.agregar(cap);
    this.muestrearCapacidades(mundo);
    this.muestras++;
  }

  /** El reparto y la media por latitud de cada capacidad. Usa la cuenta por bandas de `muestrear`. */
  muestrearCapacidades(mundo) {
    const { N, fila } = mundo;
    const B = this.bandas;
    const reparto = this._reparto;
    const suma = this._sumaCifra;
    const media = this._mediaCifra;
    for (const { clave, leer } of this.capacidades) {
      const { valores, cero, factor } = leer(mundo);
      reparto.fill(0);
      suma.fill(0);
      for (let i = 0; i < N; i++) {
        const cifra = cero + factor * valores[i];
        reparto[intervaloDeCifra(cifra, this.escalaCifras)]++;
        suma[Math.min(B - 1, Math.floor(fila[i] / this.filasPorBanda))] += cifra;
      }
      if (N > 0) for (let k = 0; k < reparto.length; k++) reparto[k] /= N;
      for (let b = 0; b < B; b++) media[b] = this._cuenta[b] > 0 ? suma[b] / this._cuenta[b] : NaN;
      this.repartos[clave].agregar(reparto);
      this.latitud[clave].agregar(media);
      this.reciente[clave].agregar(media);
    }
  }

  /**
   * Copia de lo pedido para enviarla al hilo principal. `partes` puede incluir
   * 'escalares', 'genes' (con el reparto de las capacidades), 'latitud', 'reciente' y 'hist2d'.
   */
  exportar(partes = ['escalares', 'genes', 'latitud', 'reciente', 'hist2d']) {
    const salida = {
      diaPrimera: this.diaPrimera,
      muestras: this.muestras,
      bandas: this.bandas,
      intervalos: INTERVALOS,
      lado2d: LADO_2D,
    };
    if (partes.includes('escalares')) salida.escalares = this.escalares.copia();
    if (partes.includes('genes')) {
      salida.genes = {};
      for (const g of GENES) salida.genes[g.clave] = this.genes[g.clave].copia();
      salida.escalaCifras = this.escalaCifras;
      salida.repartos = {};
      for (const { clave } of this.capacidades) salida.repartos[clave] = this.repartos[clave].copia();
    }
    for (const parte of ['latitud', 'reciente']) {
      if (!partes.includes(parte)) continue;
      salida[parte] = {};
      for (const clave of this.clavesLatitud) salida[parte][clave] = this[parte][clave].copia();
    }
    if (partes.includes('hist2d')) salida.hist2d = this.hist2d.slice();
    return salida;
  }

  /** Estado completo, para guardar la simulación. */
  estado() {
    const e = {
      bandas: this.bandas, diaPrimera: this.diaPrimera, muestras: this.muestras,
      cicloMuestra: this.cicloMuestra,
      contAnterior: { ...this.contAnterior },
      escalares: this.escalares.estado(), genes: {}, repartos: {}, latitud: {}, reciente: {},
      hist2d: this.hist2d.slice(),
      extinciones: this.extinciones.map((x) => ({ ...x })),
      presentes: this.presentes ? this.presentes.slice() : null,
    };
    for (const g of GENES) e.genes[g.clave] = this.genes[g.clave].estado();
    for (const { clave } of this.capacidades) e.repartos[clave] = this.repartos[clave].estado();
    for (const clave of this.clavesLatitud) {
      e.latitud[clave] = this.latitud[clave].estado();
      e.reciente[clave] = this.reciente[clave].estado();
    }
    return e;
  }

  static deEstado(mundo, e) {
    const r = new Registro(mundo);
    r.diaPrimera = e.diaPrimera;
    r.muestras = e.muestras;
    r.cicloMuestra = e.cicloMuestra;
    // Una partida de la contabilidad que el archivo no traía empieza desde lo que
    // hay ahora, para que su primera muestra no salga absurda.
    r.contAnterior = { ...mundo.cont, ...e.contAnterior };
    // Un archivo anterior puede traer menos canales (los nuevos van al final) o
    // menos genes: lo que no traía queda sin dato. El testigo de la velocidad se
    // llamaba `testigo`.
    r.escalares = SerieDiezmada.deEstado(e.escalares, ESCALARES.length);
    for (const g of GENES) {
      const guardado = e.genes[g.clave] ?? (g.clave === 'testigoVel' ? e.genes.testigo : undefined);
      r.genes[g.clave] = guardado ? SerieDiezmada.deEstado(guardado) : SerieDiezmada.sinDatosComo(e.genes.vel, INTERVALOS);
    }
    // Las capacidades, igual: un archivo anterior no traía ni su reparto ni su latitud.
    for (const { clave } of r.capacidades) {
      const guardado = e.repartos?.[clave];
      r.repartos[clave] = guardado ? SerieDiezmada.deEstado(guardado) : SerieDiezmada.sinDatosComo(e.genes.vel, r.escalaCifras.intervalos);
    }
    for (const clave of r.clavesLatitud) {
      r.latitud[clave] = e.latitud[clave] ? SerieDiezmada.deEstado(e.latitud[clave]) : SerieDiezmada.sinDatosComo(e.latitud.vel, r.bandas);
      r.reciente[clave] = e.reciente[clave] ? SerieReciente.deEstado(e.reciente[clave]) : SerieReciente.sinDatosComo(e.reciente.vel);
    }
    r.hist2d.set(e.hist2d);
    // Un archivo anterior a las extinciones no las trae: se empieza a anotar desde aquí.
    r.extinciones = (e.extinciones ?? []).map((x) => ({ ...x }));
    r.presentes = e.presentes ? Array.from(e.presentes) : null;
    return r;
  }
}

/** Índice de un escalar por su nombre. */
export function indiceEscalar(nombre) {
  return IDX[nombre];
}

/**
 * Toma la muestra del día si el mundo está justo al empezar uno y aún no se ha
 * tomado. Devuelve si la ha tomado. Sirve para dejar el registro al día al
 * parar en un cambio de día, sin esperar a que la simulación siga.
 */
export function muestrearSiToca(mundo, registro) {
  if (mundo.t % mundo.p.ciclosPorDia !== 0 || registro.cicloMuestra === mundo.t) return false;
  registro.muestrear(mundo);
  registro.cicloMuestra = mundo.t;
  return true;
}

/**
 * Avanza `nCiclos` ciclos tomando una muestra cada vez que empieza un día.
 * Devuelve cuántos ciclos ha avanzado (menos de los pedidos si se extingue).
 */
export function avanzarConRegistro(mundo, registro, nCiclos) {
  const D = mundo.p.ciclosPorDia;
  let quedan = nCiclos;
  while (quedan > 0) {
    muestrearSiToca(mundo, registro);
    if (mundo.N === 0 && !mundo.arranque.activo) break; // en el arranque, mañana se repone
    const hastaElDia = D - (mundo.t % D);
    const tramo = quedan < hastaElDia ? quedan : hastaElDia;
    avanzar(mundo, tramo);
    quedan -= tramo;
  }
  // Si no queda nadie, las últimas especies se anotan sin esperar a la muestra siguiente.
  if (mundo.N === 0 && !mundo.arranque.activo && registro.presentes) {
    registro.anotarExtinciones(mundo, registro.presentes.map(() => 0));
  }
  return nCiclos - quedan;
}
