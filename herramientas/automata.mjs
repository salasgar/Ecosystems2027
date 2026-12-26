// Experimento 20: el Juego de la Vida con depredadores (autómata determinista).
//
//   node herramientas/automata.mjs ORDEN --carpeta DIR [--hilos 6] [opciones]
//
//   barrido       las 11 760 reglas de la familia, 4 sopas cada una: cómo acaban, cómo
//                 oscilan y qué figuras sueltas quedan        (barrido.csv, barrido-figuras.csv)
//   semillas      en toda la familia, las figuras de 2 × 3 casillas: ¿alguna se desplaza o
//                 se copia?                                   (semillas.csv)
//   seleccion     elige las reglas que se miran a fondo       (seleccion.csv)
//   conway        las 27 variantes de B3/S23 con depredadores (conway.csv)
//   duracion      ¿siguen conviviendo a los 100 000 pasos?    (duracion.csv)
//   tamanos       oscilaciones según el lado del tablero      (tamanos.csv)
//   sensibilidad  cambiar una sola casilla                    (sensibilidad.csv)
//   ondas         núcleos: cuánto duran y si giran            (ondas.csv)
//   censo         figuras que aparecen solas, a fondo         (censo.csv, censo-sopas.csv)
//   construir     todas las figuras de 4 × 3: lo que las reglas permiten (construir.csv)
//
// Las tareas se reparten entre hilos y cada resultado se añade al archivo en cuanto está:
// si se corta, la misma orden sigue por donde iba. El orden de las filas depende de los
// hilos; el contenido, no.
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { Worker, isMainThread, parentPort } from 'node:worker_threads';
import { fileURLToPath } from 'node:url';

import { crearAzar, enteroMenorQue } from '../js/motor/azar.js';
import { DEPREDADOR, PRESA, VACIA, leerRegla } from '../js/automatas/regla.js';
import { contar, crearTablero, dar, huella, sembrarSopa } from '../js/automatas/tablero.js';
import { PLAZO, buscarCiclo, clasificarFigura, faseLocal, media, oscilacion, postura, renovacion, seguirNucleos, suavizar, trozos } from '../js/automatas/medidas.js';
import { familia, familiaSinDepredadores } from '../js/automatas/familia.js';

const num = (v, n = 5) => (Number.isFinite(v) ? String(Number(v.toPrecision(n))).replace('.', ',') : v === Infinity ? 'siempre' : '');
const leerNum = (s) => (s === '' ? NaN : Number(s.replace(',', '.')));

/** Sopa habitual: 30 % de presas y 5 % de depredadores. Sin depredadores en la regla, no se siembran. */
const DP = 0.3, DD = 0.05;
const sopa = (regla, lado, semilla, dp = DP, dd = DD) => {
  const r = leerRegla(regla);
  return sembrarSopa(crearTablero(r, lado, lado), semilla, dp, r.a ? dd : 0);
};

/** Posturas de los trozos sueltos de hasta `maxCasillas` casillas, con las veces que sale cada una. */
function posturas(t, maxCasillas) {
  const veces = new Map();
  let grandes = 0;
  for (const trozo of trozos(t)) {
    if (trozo.length > maxCasillas) { grandes++; continue; }
    const p = postura(trozo);
    veces.set(p, (veces.get(p) ?? 0) + 1);
  }
  return { veces, grandes };
}

/** El mismo tablero con las casillas cambiadas de sitio al azar: tantas presas y depredadores, pero sin ningún orden. */
function barajar(t, semilla) {
  const b = crearTablero(t.regla, t.ancho, t.alto);
  b.casillas.set(t.casillas);
  const azar = crearAzar(semilla), c = b.casillas;
  for (let i = c.length - 1; i > 0; i--) { const j = enteroMenorQue(azar, i + 1); const x = c[i]; c[i] = c[j]; c[j] = x; }
  return contar(b);
}

/**
 * Censo de figuras de varios tableros de la misma regla. Primero se cuentan las posturas de
 * todos y después se clasifican, empezando por las que más salen, hasta `maxDistintas`: lo
 * que se queda sin mirar es lo más raro, y se dice cuánto es. Cada tablero se mira también
 * barajado, para saber qué figuras salen por casualidad.
 */
function censar(regla, tableros, semilla, { maxCasillas, maxDistintas, tope, lado }) {
  const suma = (lista) => {
    const veces = new Map();
    let grandes = 0;
    for (const x of lista) { grandes += x.grandes; for (const [p, n] of x.veces) veces.set(p, (veces.get(p) ?? 0) + n); }
    return { veces, grandes };
  };
  const real = suma(tableros.map((t) => posturas(t, maxCasillas)));
  const azar = suma(tableros.map((t, i) => posturas(barajar(t, 1000 * semilla + i), maxCasillas)));
  const sabidas = new Map(), figuras = new Map();
  const mirar = (veces, campo) => {
    const orden = [...veces].sort((x, y) => y[1] - x[1] || (x[0] < y[0] ? -1 : 1));
    let sinMirar = 0, clasificadas = 0;
    for (const [p, n] of orden) {
      let f = sabidas.get(p);
      if (!f) {
        if (clasificadas >= maxDistintas) { sinMirar += n; continue; }
        f = clasificarFigura(regla, p, { tope, lado });
        clasificadas++;
        // Lo que tarda en repetirse no estaba ahí todavía: solo cuenta la figura que ya está en su ciclo.
        if (f.periodo && f.paso > 0) f = { clase: 'de paso' };
        sabidas.set(p, f);
      }
      if (!f.periodo) continue;
      if (!figuras.has(f.nombre)) figuras.set(f.nombre, { ...f, veces: 0, barajadas: 0 });
      figuras.get(f.nombre)[campo] += n;
    }
    return sinMirar;
  };
  const total = (m) => [...m.values()].reduce((x, y) => x + y, 0);
  return {
    sinMirar: mirar(real.veces, 'veces'), sinMirarBarajadas: mirar(azar.veces, 'barajadas'),
    sueltos: total(real.veces), grandes: real.grandes, sueltosBarajados: total(azar.veces),
    figuras: [...figuras.values()],
  };
}
const filaFigura = (f) => [f.clase, f.mixta ? 'mixta' : f.presas ? 'presas' : 'depredadores', f.periodo, f.dx, f.dy, num(f.presas), num(f.depredadores), num(f.vida), f.veces, f.barajadas ?? '', f.nombre];
const CAB_FIGURA = 'clase;tipo;periodo;dx;dy;presas;depredadores;vidaMaxima;veces;barajadas;figura';

// ---------------------------------------------------------------- trabajos (en los hilos)
// Cada uno devuelve { archivo: [filas] }.

const TRABAJOS = {
  /** Una sopa en un tablero entero hasta que se repite o se acaban los pasos. */
  barrido({ regla, dp, dd, semilla, lado, pasos }) {
    const t = sopa(regla, lado, semilla, dp, dd);
    const p = new Float64Array(pasos + 1), d = new Float64Array(pasos + 1);
    let antes = null;
    const c = buscarCiclo(t, pasos, (q) => { p[q.paso] = q.presas; d[q.paso] = q.depredadores; if (q.paso === pasos - PLAZO) antes = q.casillas.slice(); });
    const o = c.periodo ? null : oscilacion(p.subarray(pasos - 4095), d.subarray(pasos - 4095), 1024);
    const n = lado * lado;
    const presas = o ? o.presas : c.presas, depredadores = o ? o.depredadores : c.depredadores;
    const quedan = c.presas > 0 ? (c.depredadores > 0 ? 'ambos' : 'presas') : c.depredadores > 0 ? 'depredadores' : 'nadie';
    const censo = semilla === 1 ? censar(t.regla, [t], semilla, { maxCasillas: 30, maxDistintas: 40, tope: 60, lado: 48 }) : null;
    const clave = [regla, num(dp), num(dd), semilla];
    return {
      barrido: [[...clave, quedan, c.periodo, c.desde, num(presas / n), num(depredadores / n),
        ...(o ? [num(o.cvPresas), num(o.cvDepredadores), num(o.periodo), num(o.nitidez), num(o.desfase), num(o.coherencia), num(o.bandaPresas), num(o.bandaDepredadores)] : ['', '', '', '', '', '', '', '']),
        c.periodo ? '' : num(renovacion(antes, t.casillas)), ...(censo ? [censo.sueltos, censo.sinMirar, censo.grandes, censo.sinMirarBarajadas] : ['', '', '', ''])]],
      'barrido-figuras': (censo?.figuras ?? []).map((f) => [...clave, ...filaFigura(f)]),
    };
  },

  /** Todas las figuras de `ancho` × `alto` casillas, una de cada postura: qué hace cada una sola. */
  enumerar({ regla, ancho, alto, tope, lado, archivo }) {
    const cuentas = new Map();
    const resumen = { probadas: 0, muere: 0, crece: 0, 'sin repetirse': 0 };
    const copias = [];
    const vistas = new Set();
    const total = 3 ** (ancho * alto);
    const r = leerRegla(regla);
    for (let k = 1; k < total; k++) {
      const lista = [];
      for (let i = 0, q = k; q > 0; i++, q = Math.floor(q / 3)) if (q % 3) lista.push([i % ancho, Math.floor(i / ancho), q % 3 === 1 ? PRESA : DEPREDADOR]);
      const p = postura(lista);
      if (vistas.has(p)) continue;
      vistas.add(p);
      const f = clasificarFigura(r, p, { tope, lado });
      resumen.probadas++;
      if (f.copia) copias.push({ paso: f.copia, figura: p, mixta: p.includes('P') && p.includes('D') });
      if (!f.periodo) { resumen[f.clase]++; continue; }
      const c = cuentas.get(f.nombre);
      if (c) c.veces++; else cuentas.set(f.nombre, { ...f, veces: 1 });
    }
    copias.sort((x, y) => y.mixta - x.mixta || x.figura.length - y.figura.length);
    const de = (clase, mixta) => [...cuentas.values()].filter((f) => f.clase === clase && f.mixta === mixta).length;
    return {
      [archivo]: [[regla, resumen.probadas, resumen.muere, resumen.crece, resumen['sin repetirse'],
        de('fija', false), de('fija', true), de('oscilador', false), de('oscilador', true), de('nave', false), de('nave', true),
        copias.length, copias.filter((c) => c.mixta).length, copias[0]?.figura ?? '', copias[0]?.paso ?? '']],
      [`${archivo}-figuras`]: [...cuentas.values()].filter((f) => f.clase === 'nave' || f.mixta).map((f) => [regla, ...filaFigura(f)]),
    };
  },

  /** Cuánto duran los depredadores en las variantes de Conway, y qué queda. */
  conway({ regla, lado, semilla, pasos }) {
    const t = sopa(regla, lado, semilla);
    let ultimo = 0, maximo = 0;
    const c = buscarCiclo(t, pasos, (q) => { if (q.depredadores) ultimo = q.paso; maximo = Math.max(maximo, q.depredadores); });
    return { conway: [[regla, lado, semilla, c.periodo, c.desde, num(c.presas), num(c.depredadores), ultimo, maximo]] };
  },

  duracion({ regla, lado, semilla, pasos }) {
    const t = sopa(regla, lado, semilla);
    let antes = null, minP = Infinity, minD = Infinity, sinPresas = 0, sinDepredadores = 0;
    const c = buscarCiclo(t, pasos, (q) => {
      if (q.paso > 1000) { minP = Math.min(minP, q.presas); minD = Math.min(minD, q.depredadores); }
      if (q.paso === pasos - PLAZO) antes = q.casillas.slice();
      if (!q.presas && !sinPresas) sinPresas = q.paso;
      if (!q.depredadores && !sinDepredadores) sinDepredadores = q.paso;
    });
    return { duracion: [[regla, lado, semilla, t.paso, c.periodo, c.desde, num(c.presas), num(c.depredadores), num(minP), num(minD), sinPresas, sinDepredadores, c.periodo || !antes ? '' : num(renovacion(antes, t.casillas))]] };
  },

  /** Oscilaciones de todo el tablero y de 16 ventanas de 16 × 16 casillas. */
  tamanos({ regla, lado, semilla, antes, pasos }) {
    const t = sopa(regla, lado, semilla);
    for (let i = 0; i < antes; i++) dar(t);
    const p = new Float64Array(pasos), d = new Float64Array(pasos);
    const nv = Math.min(4, lado / 16);
    const vp = Array.from({ length: nv * nv }, () => new Float64Array(pasos)), vd = vp.map(() => new Float64Array(pasos));
    const vistas = new Map();
    let ciclo = 0; // periodo, si el tablero se repite mientras se mide
    for (let i = 0; i < pasos; i++) {
      dar(t);
      p[i] = t.presas; d[i] = t.depredadores;
      if (!ciclo) { const h = huella(t); if (vistas.has(h)) ciclo = i - vistas.get(h); else vistas.set(h, i); }
      for (let v = 0; v < vp.length; v++) {
        const x0 = (v % nv) * (lado / nv), y0 = Math.floor(v / nv) * (lado / nv);
        let a = 0, b = 0;
        for (let y = y0; y < y0 + 16; y++) for (let k = y * lado + x0, fin = k + 16; k < fin; k++) {
          const c = t.casillas[k];
          if (c === PRESA) a++; else if (c !== VACIA) b++;
        }
        vp[v][i] = a; vd[v][i] = b;
      }
    }
    const vivos = p[pasos - 1] > 0 && d[pasos - 1] > 0;
    const n = lado * lado;
    const fila = (o, casillas) => [num(o.presas / casillas), num(o.depredadores / casillas), num(o.cvPresas), num(o.cvDepredadores), num(o.periodo), num(o.nitidez), num(o.desfase), num(o.coherencia), num(o.bandaPresas), num(o.bandaDepredadores)];
    const g = oscilacion(p, d, 2048);
    // Ventanas: se promedian las medidas de cada una; el periodo, la mediana; el desfase, con media circular.
    const l = vp.map((s, i) => oscilacion(s, vd[i], 2048)).filter((o) => o.cvPresas > 0);
    const m = (k) => media(l.map((o) => o[k]));
    const local = l.length ? { presas: m('presas'), depredadores: m('depredadores'), cvPresas: m('cvPresas'), cvDepredadores: m('cvDepredadores'),
      periodo: l.map((o) => o.periodo).sort((x, y) => x - y)[l.length >> 1], nitidez: m('nitidez'), coherencia: m('coherencia'), bandaPresas: m('bandaPresas'), bandaDepredadores: m('bandaDepredadores'),
      desfase: Math.atan2(media(l.map((o) => Math.sin(2 * Math.PI * o.desfase))), media(l.map((o) => Math.cos(2 * Math.PI * o.desfase)))) / (2 * Math.PI) } : null;
    return {
      tamanos: [[regla, lado, semilla, vivos ? 1 : 0, ciclo, ...fila(g, n), ...(local ? fila(local, 256) : new Array(10).fill(''))]],
      ...(semilla === 1 && (lado === 64 || lado === 256) ? { series: Array.from({ length: 1000 }, (_, i) => [regla, lado, i, p[i], d[i], vp[0][i], vd[0][i]]) } : {}),
    };
  },

  /** Dos tableros que solo difieren en una casilla: cuántas casillas difieren después. */
  sensibilidad({ regla, lado, semilla, antes, pasos, cambios }) {
    const base = sopa(regla, lado, semilla);
    for (let i = 0; i < antes; i++) dar(base);
    const otra = sopa(regla, lado, semilla + 1000);
    for (let i = 0; i < antes; i++) dar(otra);
    const azar = crearAzar(semilla * 7919 + 13);
    const dist = (x, y) => { let n = 0; for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) n++; return n; };
    const FECHAS = [1, 2, 4, 8, 16, 32, 64, 128, 256, 512, 1000].filter((f) => f <= pasos);
    // Dos tableros que no tienen nada que ver: la distancia a la que se llega si no queda parecido.
    const ajenos = dist(base.casillas, otra.casillas) / (lado * lado);
    const filas = [];
    for (let k = 0; k < cambios; k++) {
      // La mitad de los cambios, en casillas ocupadas; la otra mitad, al azar.
      let i = enteroMenorQue(azar, lado * lado);
      if (k % 2 === 0) for (let n = 0; n < 1e6 && base.casillas[i] === VACIA; n++) i = enteroMenorQue(azar, lado * lado);
      const a = crearTablero(base.regla, lado, lado), b = crearTablero(base.regla, lado, lado);
      a.casillas.set(base.casillas); b.casillas.set(base.casillas);
      const antesEra = b.casillas[i];
      b.casillas[i] = antesEra === VACIA ? PRESA : VACIA;
      contar(a); contar(b);
      const cx = i % lado, cy = Math.floor(i / lado);
      const d = [];
      let radio40 = 0;
      for (let s = 1; s <= pasos; s++) {
        dar(a); dar(b);
        if (!radio40 && s % 4 === 0) {
          // Cuándo llega el cambio a 40 casillas de distancia: da la velocidad a la que se extiende.
          for (let j = 0; j < a.casillas.length; j++) {
            if (a.casillas[j] === b.casillas[j]) continue;
            const dx = Math.abs((j % lado) - cx), dy = Math.abs(Math.floor(j / lado) - cy);
            if (Math.max(Math.min(dx, lado - dx), Math.min(dy, lado - dy)) >= 40) { radio40 = s; break; }
          }
        }
        if (FECHAS.includes(s)) d.push(dist(a.casillas, b.casillas));
      }
      filas.push([regla, semilla, k, antesEra === VACIA ? 'poner presa' : 'quitar', num(ajenos), radio40, ...d]);
    }
    return { sensibilidad: filas };
  },

  /** Núcleos: cuántos hay, cuántos pasos dura cada uno y cuántas vueltas da la fase a su alrededor. */
  ondas({ regla, lado, semilla, antes, pasos, radio }) {
    const t = sopa(regla, lado, semilla);
    for (let i = 0; i < antes; i++) dar(t);
    const seguimiento = seguirNucleos(lado, lado);
    const inicio = t.casillas.slice();
    let ocupPresas = null;
    for (let i = 0; i < pasos; i++) {
      dar(t);
      const p = suavizar(t.casillas.map((c) => (c === PRESA ? 1 : 0)), lado, lado, radio);
      const d = suavizar(t.casillas.map((c) => (c >= DEPREDADOR ? 1 : 0)), lado, lado, radio);
      seguimiento.paso(faseLocal(p, d));
      ocupPresas ??= p;
    }
    // Distancia a la que la densidad de presas deja de parecerse a sí misma (correlación < 1/e).
    let longitud = 0;
    const m = media(ocupPresas);
    const cor = (k) => { let s = 0, v = 0; for (let y = 0; y < lado; y++) for (let x = 0; x < lado; x++) { const a = ocupPresas[y * lado + x] - m; s += a * (ocupPresas[y * lado + ((x + k) % lado)] - m); v += a * a; } return s / v; };
    while (longitud < lado / 2 && cor(longitud) > 1 / Math.E) longitud++;
    const { nucleos: lista, media: cuantos } = seguimiento.acabar();
    const dur = lista.map((n) => n.pasos).sort((x, y) => x - y);
    const q = (f) => dur[Math.min(dur.length - 1, Math.floor(f * dur.length))] ?? 0;
    // En un momento dado se ven más los que duran: parte del tiempo total de núcleo que está en los que cumplen algo.
    const total = dur.reduce((x, y) => x + y, 0);
    const parte = (vale) => lista.filter(vale).reduce((x, n) => x + n.pasos, 0) / (total || 1);
    return { ondas: [[regla, lado, semilla, radio, longitud, num(cuantos / (lado * lado) * 1e4), dur.length, q(0.5), q(0.95), q(1), num(renovacion(inicio, t.casillas)),
      num(parte((n) => n.pasos >= 100)), ...[1, 2, 3].map((v) => num(parte((n) => Math.abs(n.giro) >= v))),
      lista.filter((n) => Math.abs(n.giro) >= 2).length, num(lista.reduce((x, n) => Math.max(x, Math.abs(n.giro)), 0))]] };
  },

  censo({ regla, lado, semilla, fechas }) {
    const t = sopa(regla, lado, semilla);
    const tableros = [];
    for (const f of fechas) {
      while (t.paso < f) dar(t);
      const foto = crearTablero(t.regla, lado, lado);
      foto.casillas.set(t.casillas);
      tableros.push(contar(foto));
    }
    const c = censar(t.regla, tableros, semilla, { maxCasillas: 60, maxDistintas: 1500, tope: 256, lado: 64 });
    return {
      'censo-sopas': [[regla, semilla, fechas.length, num(media(tableros.map((q) => q.presas))), num(media(tableros.map((q) => q.depredadores))), c.sueltos, c.sinMirar, c.grandes, c.sueltosBarajados, c.sinMirarBarajadas]],
      censo: c.figuras.map((f) => [regla, semilla, ...filaFigura(f)]),
    };
  },
};

const CAB_ENUMERAR = 'regla;probadas;mueren;crecen;sinRepetirse;fijasPuras;fijasMixtas;osciladoresPuros;osciladoresMixtos;navesPuras;navesMixtas;seCopian;seCopianMixtas;ejemploCopia;pasoCopia';
const CAB_OSC = (s) => ['presas', 'depredadores', 'cvPresas', 'cvDepredadores', 'periodo', 'nitidez', 'desfase', 'coherencia', 'bandaPresas', 'bandaDepredadores'].map((c) => c + s).join(';');
const CABECERAS = {
  barrido: 'regla;densPresas;densDepredadores;semilla;quedan;periodo;desde;presas;depredadores;cvPresas;cvDepredadores;periodoPico;nitidez;desfase;coherencia;bandaPresas;bandaDepredadores;renovacion;trozosSueltos;sinMirar;trozosGrandes;sinMirarBarajadas',
  'barrido-figuras': `regla;densPresas;densDepredadores;semilla;${CAB_FIGURA}`,
  semillas: CAB_ENUMERAR, 'semillas-figuras': `regla;${CAB_FIGURA}`,
  construir: CAB_ENUMERAR, 'construir-figuras': `regla;${CAB_FIGURA}`,
  conway: 'regla;lado;semilla;periodo;desde;presas;depredadores;ultimoPasoConDepredadores;maxDepredadores',
  duracion: 'regla;lado;semilla;pasos;periodo;desde;presas;depredadores;minPresas;minDepredadores;sinPresas;sinDepredadores;renovacion',
  tamanos: `regla;lado;semilla;conviven;ciclo;${CAB_OSC('')};${CAB_OSC('Ventana')}`,
  series: 'regla;lado;paso;presas;depredadores;presasVentana;depredadoresVentana',
  sensibilidad: 'regla;semilla;cambio;que;distanciaAjenos;paso40;d1;d2;d4;d8;d16;d32;d64;d128;d256;d512;d1000',
  ondas: 'regla;lado;semilla;radio;longitud;nucleosPor10000;seguidos;duracionMediana;duracion95;duracionMaxima;renovacion;parte100;giran1;giran2;giran3;nucleosQueGiran2;giroMaximo',
  censo: `regla;semilla;${CAB_FIGURA}`,
  'censo-sopas': 'regla;semilla;fechas;mediaPresas;mediaDepredadores;trozosSueltos;sinMirar;trozosGrandes;trozosBarajados;sinMirarBarajadas',
};

if (!isMainThread) {
  parentPort.on('message', ({ trabajo, tareas }) => {
    const salida = {};
    for (const t of tareas) for (const [archivo, filas] of Object.entries(TRABAJOS[trabajo](t))) (salida[archivo] ??= []).push(...filas.map((f) => f.join(';')));
    parentPort.postMessage({ salida, claves: tareas.map((t) => t.clave) });
  });
}

/**
 * Reparte las tareas entre hilos y añade cada resultado a sus CSV. La lista de las hechas
 * va en un archivo aparte, que se escribe después de las filas.
 */
async function repartir(trabajo, tareas, { hilos, carpeta }, nombre = trabajo, trozo = 0) {
  mkdirSync(carpeta, { recursive: true });
  const lista = `${carpeta}/.hechas-${nombre}.txt`;
  const hechas = new Set(existsSync(lista) ? readFileSync(lista, 'utf8').trim().split('\n') : []);
  const faltan = tareas.filter((t) => !hechas.has(t.clave));
  trozo ||= Math.max(1, Math.min(32, Math.floor(faltan.length / hilos / 20)));
  let siguiente = 0, listas = 0;
  const inicio = Date.now();
  let aviso = inicio;
  await Promise.all(Array.from({ length: Math.min(hilos, faltan.length) }, () => new Promise((listo, fallo) => {
    const w = new Worker(fileURLToPath(import.meta.url));
    const dar = () => {
      if (siguiente >= faltan.length) { w.terminate(); listo(); return; }
      w.postMessage({ trabajo, tareas: faltan.slice(siguiente, siguiente += trozo) });
    };
    w.on('error', fallo);
    w.on('message', ({ salida, claves }) => {
      for (const [archivo, filas] of Object.entries(salida)) {
        const ruta = `${carpeta}/${archivo}.csv`;
        if (!existsSync(ruta)) writeFileSync(ruta, `${CABECERAS[archivo]}\n`);
        if (filas.length) appendFileSync(ruta, filas.join('\n') + '\n');
      }
      appendFileSync(lista, claves.join('\n') + '\n');
      listas += claves.length;
      if (Date.now() - aviso > 30000) { aviso = Date.now(); console.error(`${nombre}: ${listas}/${faltan.length} · ${Math.round((aviso - inicio) / 1000)} s`); }
      dar();
    });
    dar();
  })));
  console.log(`${nombre}: ${faltan.length} tareas en ${Math.round((Date.now() - inicio) / 1000)} s (${hechas.size} ya estaban)`);
}

// ---------------------------------------------------------------- órdenes

function opciones(argumentos, extra = {}) {
  const porDefecto = { carpeta: '', hilos: 1, reglas: '', ...extra };
  const o = { ...porDefecto };
  for (let i = 0; i < argumentos.length; i += 2) {
    const nombre = argumentos[i].replace(/^--/, '');
    if (!(nombre in o) || argumentos[i + 1] === undefined) { console.error(`Argumento no reconocido: ${argumentos[i]}`); process.exit(1); }
    o[nombre] = typeof porDefecto[nombre] === 'number' ? Number(argumentos[i + 1]) : argumentos[i + 1];
  }
  if (!o.carpeta) { console.error('Falta --carpeta'); process.exit(1); }
  return o;
}

export const leerCsv = (ruta) => {
  const [cab, ...filas] = readFileSync(ruta, 'utf8').trim().split('\n').map((l) => l.split(';'));
  return filas.map((f) => Object.fromEntries(cab.map((c, i) => [c, f[i]])));
};

const SOPAS = [[0.3, 0.05, 1], [0.3, 0.05, 2], [0.1, 0.05, 1], [0.1, 0.05, 2]];
const CONWAY = 'B3/S23/a0/b1/h0', TRIVIAL = 'B12345678/S012345678/a0/b1/h0';
const rango = (n) => Array.from({ length: n }, (_, i) => i + 1);

/** Las reglas que se miran a fondo: las de --reglas, o las de seleccion.csv. */
const aFondo = (o, controles = true) => (o.reglas ? o.reglas.split(',')
  : [...new Set(leerCsv(`${o.carpeta}/seleccion.csv`).map((f) => f.regla)), ...(controles ? [CONWAY, TRIVIAL] : [])]);

async function porReglas(trabajo, o, reglas, casos, trozo = 1) {
  const tareas = [];
  // Por casos y no por reglas: si se corta, queda algo de todas.
  for (const caso of casos) for (const regla of reglas) tareas.push({ regla, ...caso, clave: [regla, ...Object.values(caso)].join(';') });
  await repartir(trabajo, tareas, o, trabajo, trozo);
}

/** Las siete cifras de una regla de la familia: principio y fin de B y de S, a, b y h. */
const cifrasDe = (regla) => { const r = leerRegla(regla); return [r.nace[0], r.nace.at(-1), r.vive[0], r.vive.at(-1), r.a, r.b, r.h]; };

/**
 * Elige las reglas que se miran a fondo, con el criterio escrito en la ficha antes del barrido.
 * «Ricas»: en las cuatro sopas quedan presas y depredadores, el tablero no se ha repetido y
 * al menos el 1 % de las casillas no está como 840 pasos antes.
 */
function seleccionar(o) {
  const porRegla = new Map();
  for (const f of leerCsv(`${o.carpeta}/barrido.csv`)) porRegla.set(f.regla, [...(porRegla.get(f.regla) ?? []), f]);
  const orden = [...porRegla.keys()].sort();
  const ricas = orden.filter((r) => porRegla.get(r).length === 4 && porRegla.get(r).every((f) => f.quedan === 'ambos' && f.periodo === '0' && leerNum(f.renovacion) >= 0.01));
  const elegidas = [];
  const lejos = (r) => elegidas.every((e) => cifrasDe(e.regla).filter((v, i) => v !== cifrasDe(r)[i]).length >= 2);
  const tomar = (grupo, lista, n) => { for (const [regla, nota] of lista) { if (n <= 0) break; if (lejos(regla)) { elegidas.push({ regla, grupo, nota }); n--; } } };
  for (const regla of ['B3/S0123456/a3/b1/h0', 'B2/S5/a1/b3/h1']) elegidas.push({ regla, grupo: 'piloto', nota: '' });
  const azar = crearAzar(20);
  const barajadas = [...ricas];
  for (let i = barajadas.length - 1; i > 0; i--) { const j = enteroMenorQue(azar, i + 1); [barajadas[i], barajadas[j]] = [barajadas[j], barajadas[i]]; }
  tomar('azar', barajadas.map((r) => [r, '']), 12);
  const osc = ricas.map((r) => [r, porRegla.get(r).map((f) => Object.fromEntries(Object.entries(f).map(([k, v]) => [k, leerNum(v)])))])
    .filter(([, fs]) => fs.every((f) => f.periodoPico >= 6 && f.periodoPico <= 256 && f.nitidez >= 0.3 && f.desfase > 0 && f.desfase < 0.5 && f.coherencia >= 0.5 && f.bandaPresas >= 0.05))
    .map(([r, fs]) => [r, media(fs.map((f) => f.bandaPresas))]).sort((x, y) => y[1] - x[1]);
  tomar('oscila', osc.map(([r, v]) => [r, num(v)]), 8);
  const figuras = new Map();
  for (const f of leerCsv(`${o.carpeta}/barrido-figuras.csv`)) {
    // Solo cuenta la que sale bastante más que en el tablero barajado.
    if (f.tipo !== 'mixta' || f.clase === 'fija' || Number(f.veces) < 3 * Math.max(1, Number(f.barajadas))) continue;
    if (!figuras.has(f.regla)) figuras.set(f.regla, new Set());
    figuras.get(f.regla).add(f.figura);
  }
  tomar('figuras', ricas.filter((r) => figuras.has(r)).map((r) => [r, figuras.get(r).size]).sort((x, y) => y[1] - x[1] || (x[0] < y[0] ? -1 : 1)), 6);
  writeFileSync(`${o.carpeta}/seleccion.csv`, `regla;grupo;nota\n${elegidas.map((e) => `${e.regla};${e.grupo};${e.nota}`).join('\n')}\n`);
  console.log(`seleccion: ${ricas.length} reglas ricas, ${osc.length} de ellas oscilan; elegidas ${elegidas.length}`);
}

const ORDENES = {
  async seleccion(args) { seleccionar(opciones(args)); },
  async barrido(args) {
    const o = opciones(args, { lado: 128, pasos: 6000, cada: 1 });
    const reglas = o.reglas ? o.reglas.split(',') : [...familia(), ...familiaSinDepredadores()].filter((_, i) => i % o.cada === 0);
    await porReglas('barrido', o, reglas, SOPAS.map(([dp, dd, semilla]) => ({ dp, dd, semilla, lado: o.lado, pasos: o.pasos })), 0);
  },
  async semillas(args) {
    const o = opciones(args, { cada: 1 });
    const reglas = o.reglas ? o.reglas.split(',') : [...familia(), ...familiaSinDepredadores()].filter((_, i) => i % o.cada === 0);
    await repartir('enumerar', reglas.map((regla) => ({ regla, ancho: 3, alto: 2, tope: 48, lado: 48, archivo: 'semillas', clave: regla })), o, 'semillas');
  },
  async construir(args) {
    const o = opciones(args);
    await repartir('enumerar', aFondo(o).map((regla) => ({ regla, ancho: 4, alto: 3, tope: 64, lado: 48, archivo: 'construir', clave: regla })), o, 'construir', 1);
  },
  async conway(args) {
    const o = opciones(args, { pasos: 10000 });
    const reglas = [];
    for (let a = 1; a <= 3; a++) for (let b = 1; b <= 3; b++) for (let h = 0; h <= 2; h++) reglas.push(`B3/S23/a${a}/b${b}/h${h}`);
    await porReglas('conway', o, [...reglas, CONWAY], [128, 256].flatMap((lado) => rango(10).map((semilla) => ({ lado, semilla, pasos: o.pasos }))));
  },
  async duracion(args) {
    const o = opciones(args, { pasos: 100000 });
    await porReglas('duracion', o, aFondo(o), [64, 128, 256].flatMap((lado) => rango(lado === 256 ? 2 : 4).map((semilla) => ({ lado, semilla, pasos: o.pasos }))));
  },
  async tamanos(args) {
    const o = opciones(args);
    await porReglas('tamanos', o, aFondo(o, false), [32, 64, 128, 256, 512].flatMap((lado) => rango(lado === 512 ? 3 : 6).map((semilla) => ({ lado, semilla, antes: 2000, pasos: 8192 }))));
  },
  async sensibilidad(args) {
    const o = opciones(args);
    await porReglas('sensibilidad', o, aFondo(o), rango(4).map((semilla) => ({ lado: 256, semilla, antes: 2000, pasos: 1000, cambios: 8 })));
  },
  async ondas(args) {
    const o = opciones(args);
    await porReglas('ondas', o, aFondo(o, false), rango(3).map((semilla) => ({ lado: 256, semilla, antes: 2000, pasos: PLAZO, radio: 2 })));
  },
  async censo(args) {
    const o = opciones(args);
    await porReglas('censo', o, aFondo(o), rango(12).map((semilla) => ({ lado: 256, semilla, fechas: [2000, 3000, 4000, 5000] })));
  },
};

if (isMainThread) {
  const [orden, ...resto] = process.argv.slice(2);
  if (!ORDENES[orden]) { console.error(`Órdenes: ${Object.keys(ORDENES).join(', ')}`); process.exit(1); }
  await ORDENES[orden](resto);
}
