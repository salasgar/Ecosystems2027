// Suelo que hacen los muertos (experimento 30: sucesión ecológica en tierra nueva).
//
// Cada casilla tiene una cantidad de suelo: nutrientes que dejaron los que murieron en
// ella. Debajo está la roca, que en cada ciclo suelta `rocaPorCiclo` unidades; lo que no
// coge en ese mismo ciclo quien ocupa la casilla se lo lleva la lluvia, así que una
// casilla vacía no acumula nada por sí sola: el suelo lo hacen los organismos.
//
// Cada organismo lleva un gen continuo, `pide`: cuántas unidades intenta coger de su
// casilla en cada ciclo. Coge primero de la roca y después del suelo, y nunca más de lo
// que hay. El suelo no da energía: deja aprovechar la luz. Sin suelo solo se aprovecha la
// parte `luzSinSuelo` de la que llega; cada unidad cogida permite aprovechar
// `rendimientoSuelo` unidades más, hasta toda la que llega. Pedir cuesta `costePedir` por
// unidad y ciclo, se encuentre algo o no (son raíces que hay que mantener), y esa energía
// se pierde como calor.
//
// Lo cogido se queda en el cuerpo. Al morir, por la causa que sea, una parte
// (`restosSuelo`; en la tierra nueva, `restosTierraNueva`) pasa al suelo de la casilla y lo
// demás se pierde. Quien pide menos que `restosDesde` no deja nada (0: todos dejan). Las
// crías nacen sin nada. Cuenta que tiene que cuadrar (`fallosDeSuelo`):
//   suelo + cuerpos = suelo del principio + cogido de la roca − perdido al morir
//
// En el código no hay tipos de organismo. Cada uno lleva además un gen testigo, que se
// sortea y muta igual que `pide`, no cuesta y no hace nada, y dos marcas que heredan las
// crías sin cambios: el organismo sembrado del que desciende (`linaje`) y lo que pedía
// aquel (`origen`).
//
// La tierra nueva son las últimas columnas del tablero (`tierraNueva`, como parte del
// total): ahí no se siembra a nadie y el suelo empieza en `sueloTierraNueva`. Como la
// longitud da la vuelta, linda con la tierra vieja por los dos lados, y la frontera va de
// polo a polo.
//
// Con el parámetro `suelo` en «no» (por defecto) nada de esto interviene, no se gasta ni
// un número al azar y el motor hace lo mismo que antes, número a número.

import { uniforme, entero32 } from './azar.js';

const DOS32 = 4294967296;
const DOS_PI = 6.283185307179586;

/** Posiciones de `sumas`. Las dos primeras cuentan energía; las demás, unidades de suelo. */
const GASTO = 0;      // pagado por pedir desde la última vez que se volcó a la contabilidad
const DE_ROCA = 1;    // cogido de la roca, desde el principio
const DE_SUELO = 2;   // cogido del suelo, desde el principio
const RESTOS = 3;     // dejado en el suelo por los muertos, desde el principio
const PERDIDO = 4;    // perdido al morir, desde el principio
const INICIAL = 5;    // suelo que había al empezar

/** Primera columna de la tierra nueva (el número de columnas, si no la hay). */
export function primeraColumnaNueva(p) {
  return p.columnas - Math.round(p.tierraNueva * p.columnas);
}

/** Prepara el suelo del tablero. Se llama al crear el mundo, solo con `suelo` = «si». */
export function prepararSuelo(mundo) {
  const { p, n, m, capacidad } = mundo;
  const frontera = primeraColumnaNueva(p);
  const cantidad = new Float64Array(n * m);
  const sumas = new Float64Array(6);
  for (let c = 0; c < n * m; c++) {
    cantidad[c] = c % n >= frontera ? p.sueloTierraNueva : p.sueloInicial;
    sumas[INICIAL] += cantidad[c];
  }
  mundo.suelo = {
    cantidad,                            // suelo de cada casilla
    frontera,                            // primera columna de la tierra nueva
    pide: new Float64Array(capacidad),   // gen: lo que intenta coger por ciclo
    testigo: new Float64Array(capacidad), // gen testigo
    cuerpo: new Float64Array(capacidad), // lo que lleva cogido y sigue en su cuerpo
    coste: new Float64Array(capacidad),  // derivado: costePedir · pide
    origen: new Float64Array(capacidad), // lo que pedía el organismo sembrado del que desciende
    linaje: new Int32Array(capacidad),   // y su número
    nLinajes: 0,
    sumas,
  };
}

/** Si en esa columna no se siembra (la tierra nueva). */
export function sinSembrar(mundo, columna) {
  return columna >= mundo.suelo.frontera;
}

/**
 * Genes del suelo de un organismo recién colocado. Los de `genes` ({ pide, testigoPide,
 * origen, linaje }) o, el que falte, sorteado uniforme en el rango inicial con el
 * generador del mundo; sin `linaje`, empieza uno nuevo.
 */
export function ponerSuelo(mundo, i, genes) {
  const { p, suelo: s } = mundo;
  const sortear = () => p.pedirInicialMin + (p.pedirInicialMax - p.pedirInicialMin) * uniforme(mundo.azar);
  s.pide[i] = genes.pide ?? sortear();
  s.testigo[i] = genes.testigoPide ?? sortear();
  s.cuerpo[i] = 0;
  s.origen[i] = genes.origen ?? s.pide[i];
  s.linaje[i] = genes.linaje ?? s.nLinajes++;
  derivarSuelo(mundo, i);
}

/** Lo que cuesta por ciclo lo que pide. Quien llama lo suma a su gasto fijo. */
export function derivarSuelo(mundo, i) {
  return (mundo.suelo.coste[i] = mundo.p.costePedir * mundo.suelo.pide[i]);
}

/** Datos del suelo de un organismo, con los nombres que entiende `ponerSuelo`. */
export function datosSuelo(mundo, i) {
  const s = mundo.suelo;
  return { pide: s.pide[i], testigoPide: s.testigo[i], origen: s.origen[i], linaje: s.linaje[i] };
}

/**
 * Turno del organismo `i` en la casilla `c`, a la que llegan `luz` unidades: coge de la
 * roca y del suelo, y devuelve la luz que puede aprovechar. No coge lo que no le serviría
 * (si ya aprovecha toda la luz, o de noche).
 */
export function cogerSuelo(mundo, i, c, luz) {
  const p = mundo.p;
  const s = mundo.suelo;
  s.sumas[GASTO] += s.coste[i];
  if (luz <= 0) return luz;
  const beta = p.rendimientoSuelo;
  const sinSuelo = p.luzSinSuelo * luz;
  const falta = luz - sinSuelo;
  let coge = s.pide[i];
  if (coge * beta > falta) coge = falta / beta;
  let deRoca = p.rocaPorCiclo;
  if (coge <= deRoca) {
    deRoca = coge;
  } else {
    let delSuelo = coge - deRoca;
    if (delSuelo > s.cantidad[c]) { delSuelo = s.cantidad[c]; coge = deRoca + delSuelo; }
    s.cantidad[c] -= delSuelo;
    s.sumas[DE_SUELO] += delSuelo;
  }
  s.sumas[DE_ROCA] += deRoca;
  s.cuerpo[i] += coge;
  const gana = sinSuelo + beta * coge;
  return gana > luz ? luz : gana; // el redondeo no puede dar más luz que la que llega
}

/** Los `cuantos` primeros de `mundo.muertos` dejan sus restos en la casilla en la que estaban. */
export function dejarRestos(mundo, cuantos) {
  const s = mundo.suelo;
  const { muertos, fila, col, n } = mundo;
  const { restosSuelo, restosTierraNueva, restosDesde } = mundo.p;
  for (let h = 0; h < cuantos; h++) {
    const i = muertos[h];
    const resto = s.pide[i] < restosDesde ? 0 : (col[i] >= s.frontera ? restosTierraNueva : restosSuelo) * s.cuerpo[i];
    s.cantidad[fila[i] * n + col[i]] += resto;
    s.sumas[RESTOS] += resto;
    s.sumas[PERDIDO] += s.cuerpo[i] - resto;
    s.cuerpo[i] = 0;
  }
}

/**
 * Genes de la cría `j` del organismo `i`, con el generador `est` (el del mundo, ya
 * volcado). Lo que pide y el testigo mutan con normales independientes de desviación
 * `sigmaPedir`; por debajo de 0 rebotan. Con `sigmaPedir` = 0 no se gasta azar.
 */
export function nacerConSuelo(mundo, i, j, est) {
  const s = mundo.suelo;
  const sigma = mundo.p.sigmaPedir;
  s.pide[j] = s.pide[i];
  s.testigo[j] = s.testigo[i];
  if (sigma > 0) {
    const radio = sigma * Math.sqrt(-2 * Math.log((entero32(est) + 1) / (DOS32 + 1)));
    const angulo = (DOS_PI * entero32(est)) / DOS32;
    s.pide[j] = Math.abs(s.pide[j] + radio * Math.cos(angulo));
    s.testigo[j] = Math.abs(s.testigo[j] + radio * Math.sin(angulo));
  }
  s.cuerpo[j] = 0;
  s.origen[j] = s.origen[i];
  s.linaje[j] = s.linaje[i];
  derivarSuelo(mundo, j);
}

/** Un organismo que muere sin dejar restos (al pintar una barrera encima): su cuerpo se pierde. */
export function perderCuerpo(mundo, i) {
  const s = mundo.suelo;
  s.sumas[PERDIDO] += s.cuerpo[i];
  s.cuerpo[i] = 0;
}

/** Copia los datos del organismo `u` en el hueco `h` (compactación, en ciclo.js). */
export function moverSuelo(mundo, h, u) {
  const s = mundo.suelo;
  s.pide[h] = s.pide[u];
  s.testigo[h] = s.testigo[u];
  s.cuerpo[h] = s.cuerpo[u];
  s.coste[h] = s.coste[u];
  s.origen[h] = s.origen[u];
  s.linaje[h] = s.linaje[u];
}

/** Lo pagado por pedir desde la última llamada (ciclo.js lo pasa a su partida). */
export function gastoPorPedir(mundo) {
  const gasto = mundo.suelo.sumas[GASTO];
  mundo.suelo.sumas[GASTO] = 0;
  return gasto;
}

/** Cuenta del suelo: lo que hay ahora y lo que ha entrado y salido desde el principio. */
export function cuentaDelSuelo(mundo) {
  const s = mundo.suelo;
  let enSuelo = 0, enCuerpos = 0;
  for (let c = 0; c < s.cantidad.length; c++) enSuelo += s.cantidad[c];
  for (let i = 0; i < mundo.N; i++) enCuerpos += s.cuerpo[i];
  return {
    enSuelo, enCuerpos, inicial: s.sumas[INICIAL], deRoca: s.sumas[DE_ROCA], delSuelo: s.sumas[DE_SUELO],
    restos: s.sumas[RESTOS], perdido: s.sumas[PERDIDO],
  };
}

/** Lista de fallos del suelo (para comprobarInvariantes). */
export function fallosDeSuelo(mundo) {
  const fallos = [];
  const s = mundo.suelo;
  for (let c = 0; c < s.cantidad.length && fallos.length < 5; c++) {
    if (!(s.cantidad[c] >= 0)) fallos.push(`casilla ${c}: suelo ${s.cantidad[c]}`);
  }
  for (let i = 0; i < mundo.N && fallos.length < 10; i++) {
    if (!(s.pide[i] >= 0) || !(s.testigo[i] >= 0) || !(s.cuerpo[i] >= 0)) fallos.push(`organismo ${i}: pide ${s.pide[i]}, testigo ${s.testigo[i]}, cuerpo ${s.cuerpo[i]}`);
    if (s.coste[i] !== mundo.p.costePedir * s.pide[i]) fallos.push(`organismo ${i}: el coste de pedir no es el suyo`);
    if (s.linaje[i] < 0 || s.linaje[i] >= s.nLinajes) fallos.push(`organismo ${i}: linaje ${s.linaje[i]}`);
  }
  const k = cuentaDelSuelo(mundo);
  const debe = k.inicial + k.deRoca - k.perdido;
  const hay = k.enSuelo + k.enCuerpos;
  if (Math.abs(hay - debe) > 1e-7 * Math.max(1, k.inicial + k.deRoca)) fallos.push(`el suelo no cuadra: hay ${hay} y debería haber ${debe}`);
  return fallos;
}

/** Lo que hay que guardar para seguir igual. */
export function estadoDeSuelo(mundo) {
  const s = mundo.suelo;
  const N = mundo.N;
  return {
    cantidad: s.cantidad.slice(), pide: s.pide.slice(0, N), testigo: s.testigo.slice(0, N), cuerpo: s.cuerpo.slice(0, N),
    origen: s.origen.slice(0, N), linaje: s.linaje.slice(0, N), nLinajes: s.nLinajes, sumas: s.sumas.slice(),
  };
}

export function restaurarSuelo(mundo, e) {
  const s = mundo.suelo;
  for (const c of ['cantidad', 'pide', 'testigo', 'cuerpo', 'origen', 'linaje', 'sumas']) s[c].set(e[c]);
  s.nLinajes = e.nLinajes;
  for (let i = 0; i < mundo.N; i++) derivarSuelo(mundo, i);
}
