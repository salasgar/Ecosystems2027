// Medidas del autómata de presa y depredador: cómo acaba, cómo oscila, cuánto se separan
// dos tableros casi iguales y qué figuras quedan.
import { DEPREDADOR, PRESA, VACIA } from './regla.js';
import { contar, crearTablero, dar, huella, letraDe, ponerFigura } from './tablero.js';

// ---------------------------------------------------------------- cómo acaba

/**
 * Avanza hasta que el tablero se repite o se llega al paso `tope`. Devuelve el periodo
 * (0 si no se ha repetido) y el paso en que empieza el ciclo. La huella solo avisa: que el
 * tablero es el mismo se comprueba casilla a casilla.
 */
export function buscarCiclo(t, tope, cadaPaso = null) {
  const vistas = new Map([[huella(t), t.paso]]);
  while (t.paso < tope) {
    dar(t);
    if (cadaPaso) cadaPaso(t);
    const h = huella(t);
    const antes = vistas.get(h);
    if (antes !== undefined) {
      const periodo = t.paso - antes;
      const copia = t.casillas.slice();
      const paso = t.paso;
      let presas = 0, depredadores = 0, minPresas = Infinity, minDepredadores = Infinity;
      for (let i = 0; i < periodo; i++) {
        dar(t);
        presas += t.presas; depredadores += t.depredadores;
        minPresas = Math.min(minPresas, t.presas); minDepredadores = Math.min(minDepredadores, t.depredadores);
      }
      t.paso = paso;
      if (iguales(copia, t.casillas)) {
        return { periodo, desde: antes, presas: presas / periodo, depredadores: depredadores / periodo, minPresas, minDepredadores };
      }
      // Dos tableros distintos con la misma huella: se sigue como si nada.
      t.casillas.set(copia);
      contar(t);
    }
    vistas.set(h, t.paso);
  }
  return { periodo: 0, desde: -1, presas: t.presas, depredadores: t.depredadores, minPresas: t.presas, minDepredadores: t.depredadores };
}

export function iguales(a, b) {
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
  return true;
}

// ---------------------------------------------------------------- series

export const media = (s) => { let x = 0; for (const v of s) x += v; return x / s.length; };
export function desviacion(s) {
  const m = media(s);
  let x = 0;
  for (const v of s) x += (v - m) * (v - m);
  return Math.sqrt(x / s.length);
}

/**
 * Pasos entre los dos tableros que se comparan para saber si uno sigue activo: 840 es
 * múltiplo de todos los periodos de 1 a 8, así que lo quieto y lo que solo late vuelve a
 * estar igual, y lo que cambia despacio, como una pradera, no.
 */
export const PLAZO = 840;

/** Renovación: parte de las casillas en las que difieren dos tableros. */
export function renovacion(antes, ahora) {
  let n = 0;
  for (let i = 0; i < ahora.length; i++) if (antes[i] !== ahora[i]) n++;
  return n / ahora.length;
}

/** Correlación entre a(t) y b(t + k). */
export function correlacion(a, b, k = 0) {
  const n = a.length - Math.abs(k);
  const i0 = Math.max(0, -k);
  let ma = 0, mb = 0;
  for (let i = i0; i < i0 + n; i++) { ma += a[i]; mb += b[i + k]; }
  ma /= n; mb /= n;
  let ab = 0, aa = 0, bb = 0;
  for (let i = i0; i < i0 + n; i++) {
    const x = a[i] - ma, y = b[i + k] - mb;
    ab += x * y; aa += x * x; bb += y * y;
  }
  return aa > 0 && bb > 0 ? ab / Math.sqrt(aa * bb) : 0;
}

/** Transformada rápida de Fourier, en el sitio. La longitud tiene que ser potencia de 2. */
export function fft(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; }
  }
  for (let largo = 2; largo <= n; largo <<= 1) {
    const ang = -2 * Math.PI / largo;
    for (let i = 0; i < n; i += largo) {
      for (let k = 0; k < largo / 2; k++) {
        const c = Math.cos(ang * k), s = Math.sin(ang * k);
        const p = i + k, q = p + largo / 2;
        const xr = re[q] * c - im[q] * s, xi = re[q] * s + im[q] * c;
        re[q] = re[p] - xr; im[q] = im[p] - xi;
        re[p] += xr; im[p] += xi;
      }
    }
  }
}

/**
 * Espectro cruzado de dos series, promediado en trozos de `trozo` pasos solapados a la
 * mitad y con ventana de Hann (método de Welch). Devuelve potencia de cada una y el
 * producto cruzado para las frecuencias k / trozo.
 */
export function espectro(a, b, trozo = 512) {
  const mitad = trozo / 2;
  const pa = new Float64Array(mitad + 1), pb = new Float64Array(mitad + 1);
  const cr = new Float64Array(mitad + 1), ci = new Float64Array(mitad + 1);
  let trozos = 0;
  for (let ini = 0; ini + trozo <= a.length; ini += mitad) {
    const partes = [a, b].map((s) => {
      const re = new Float64Array(trozo), im = new Float64Array(trozo);
      let m = 0;
      for (let i = 0; i < trozo; i++) m += s[ini + i];
      m /= trozo;
      for (let i = 0; i < trozo; i++) re[i] = (s[ini + i] - m) * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / trozo));
      fft(re, im);
      return { re, im };
    });
    for (let k = 0; k <= mitad; k++) {
      const { re: ar, im: ai } = partes[0], { re: br, im: bi } = partes[1];
      pa[k] += ar[k] * ar[k] + ai[k] * ai[k];
      pb[k] += br[k] * br[k] + bi[k] * bi[k];
      cr[k] += ar[k] * br[k] + ai[k] * bi[k];
      ci[k] += ai[k] * br[k] - ar[k] * bi[k];
    }
    trozos++;
  }
  return { pa, pb, cr, ci, trozos, trozo };
}

/**
 * La oscilación de una pareja de series (presas, depredadores): amplitud relativa de cada
 * una (`cv`: con todas las frecuencias, también la deriva; `banda`: solo con las cercanas al
 * pico, o sea, la de la propia oscilación), periodo del pico más alto del espectro de la
 * presa, `nitidez` (parte de la varianza
 * que está a menos de un 20 % de esa frecuencia), y a esa frecuencia, el desfase del
 * depredador respecto a la presa en fracciones de periodo (positivo: el depredador va
 * detrás) y la coherencia entre las dos (de 0 a 1).
 */
export function oscilacion(presas, depredadores, trozo = 512) {
  const mp = media(presas), md = media(depredadores);
  const e = espectro(presas, depredadores, trozo);
  let pico = 1, total = 0;
  for (let k = 1; k <= trozo / 2; k++) { total += e.pa[k]; if (e.pa[k] > e.pa[pico]) pico = k; }
  let banda = 0, sa = 0, sb = 0, cr = 0, ci = 0;
  for (let k = 1; k <= trozo / 2; k++) {
    if (Math.abs(k - pico) > Math.max(1, 0.2 * pico)) continue;
    banda += e.pa[k]; sa += e.pa[k]; sb += e.pb[k]; cr += e.cr[k]; ci += e.ci[k];
  }
  // Desviación típica de la parte de la serie que está en la banda: con ventana de Hann, los
  // cuadrados de una frecuencia suman (por trozo) varianza · 0,375 · trozo² / 2.
  const enBanda = (suma) => Math.sqrt(2 * suma / (e.trozos * 0.375 * trozo * trozo));
  return {
    presas: mp, depredadores: md,
    bandaPresas: mp > 0 ? enBanda(sa) / mp : 0,
    bandaDepredadores: md > 0 ? enBanda(sb) / md : 0,
    cvPresas: mp > 0 ? desviacion(presas) / mp : 0,
    cvDepredadores: md > 0 ? desviacion(depredadores) / md : 0,
    periodo: trozo / pico,
    nitidez: total > 0 ? banda / total : 0,
    desfase: Math.atan2(ci, cr) / (2 * Math.PI),
    coherencia: sa > 0 && sb > 0 ? Math.hypot(cr, ci) / Math.sqrt(sa * sb) : 0,
  };
}

// ---------------------------------------------------------------- figuras

/** Trozos sueltos del tablero: casillas ocupadas a distancia 2 o menos se influyen y van juntas. */
export function trozos(t) {
  const { ancho, alto, casillas } = t;
  const visto = new Uint8Array(casillas.length);
  const salida = [];
  for (let i = 0; i < casillas.length; i++) {
    if (casillas[i] === VACIA || visto[i]) continue;
    const lista = [[i % ancho, (i / ancho) | 0]];
    visto[i] = 1;
    for (let j = 0; j < lista.length; j++) {
      const [x, y] = lista[j];
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
        const xx = x + dx, yy = y + dy;
        const q = ((yy % alto + alto) % alto) * ancho + ((xx % ancho + ancho) % ancho);
        if (visto[q] || casillas[q] === VACIA) continue;
        visto[q] = 1;
        lista.push([xx, yy]); // sin dar la vuelta: así la figura no se parte en el borde
      }
    }
    salida.push(lista.map(([x, y]) => [x, y, casillas[((y % alto + alto) % alto) * ancho + ((x % ancho + ancho) % ancho)]]));
  }
  return salida;
}

/** Texto de una lista de casillas [x, y, código], recortada a su caja. */
export function textoDe(lista) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const [x, y] of lista) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const filas = Array.from({ length: y1 - y0 + 1 }, () => new Array(x1 - x0 + 1).fill('.'));
  for (const [x, y, c] of lista) filas[y - y0][x - x0] = letraDe(c);
  return { texto: filas.map((f) => f.join('')).join('/'), x0, y0 };
}

/** La menor, por orden alfabético, de las 8 posturas (giros y reflejos) de una lista de casillas. */
export function postura(lista) {
  let mejor = null;
  for (let s = 0; s < 8; s++) {
    const { texto } = textoDe(lista.map(([x, y, c]) => {
      if (s & 1) x = -x;
      if (s & 2) y = -y;
      return s & 4 ? [y, x, c] : [x, y, c];
    }));
    if (mejor === null || texto.length < mejor.length || (texto.length === mejor.length && texto < mejor)) mejor = texto;
  }
  return mejor;
}

const ocupadas = (t) => {
  const lista = [];
  for (let i = 0; i < t.casillas.length; i++) if (t.casillas[i] !== VACIA) lista.push([i % t.ancho, (i / t.ancho) | 0, t.casillas[i]]);
  return lista;
};

/**
 * Qué hace una figura sola en un tablero vacío: `muere`, `fija`, `oscilador`, `nave`
 * (se repite desplazada), `crece` (se sale de su sitio) o `sin repetirse` en `tope` pasos.
 * De las que se repiten: periodo, desplazamiento por periodo, si es mixta (tiene presas y
 * depredadores en alguna fase), casillas que ocupa de media y cuántos pasos seguidos dura
 * como mucho un organismo de la figura (una casilla ocupada sin interrupción por lo mismo).
 * `copia`: primer paso en que solo hay dos o más copias exactas y sueltas de la figura de
 * partida (0 si no pasa).
 */
export function clasificarFigura(regla, texto, { tope = 256, lado = 64 } = {}) {
  const t = crearTablero(regla, lado, lado);
  ponerFigura(t, texto);
  const inicial = textoDe(ocupadas(t));
  const partida = postura(ocupadas(t));
  const nInicial = t.presas + t.depredadores;
  const vistas = new Map([[inicial.texto, { paso: 0, x: inicial.x0, y: inicial.y0 }]]);
  let copia = 0;
  const fases = [{ lista: ocupadas(t), presas: t.presas, depredadores: t.depredadores }];
  while (t.paso < tope) {
    dar(t);
    const n = t.presas + t.depredadores;
    if (n === 0) return { clase: 'muere', paso: t.paso, copia };
    const lista = ocupadas(t);
    const f = textoDe(lista);
    // A una casilla del borde ya podría chocar consigo misma al dar la vuelta.
    if (f.x0 < 2 || f.y0 < 2 || lista.some(([x, y]) => x > lado - 3 || y > lado - 3)) {
      return { clase: 'crece', paso: t.paso, copia, casillas: n };
    }
    if (!copia && n >= 2 * nInicial && n % nInicial === 0) {
      const partes = trozos(t);
      if (partes.length === n / nInicial && partes.every((p) => p.length === nInicial && postura(p) === partida)) copia = t.paso;
    }
    const v = vistas.get(f.texto);
    if (v) {
      const periodo = t.paso - v.paso;
      const dx = f.x0 - v.x, dy = f.y0 - v.y;
      const ciclo = fases.slice(v.paso, t.paso);
      const presas = media(ciclo.map((q) => q.presas)), depredadores = media(ciclo.map((q) => q.depredadores));
      // La postura menor entre todas las fases: el nombre de la figura, empiece por donde empiece.
      let nombre = null;
      for (const q of ciclo) {
        const p = postura(q.lista);
        if (nombre === null || p.length < nombre.length || (p.length === nombre.length && p < nombre)) nombre = p;
      }
      // Dos periodos más, para ver cuánto dura un organismo dentro de la figura ya en marcha.
      const vida = vidaMaxima(regla, f.texto, periodo, lado, dx !== 0 || dy !== 0);
      return {
        clase: dx || dy ? 'nave' : periodo === 1 ? 'fija' : 'oscilador',
        periodo, dx: Math.max(Math.abs(dx), Math.abs(dy)), dy: Math.min(Math.abs(dx), Math.abs(dy)),
        nombre, mixta: presas > 0 && depredadores > 0, presas, depredadores,
        casillas: presas + depredadores, vida, paso: v.paso, copia,
      };
    }
    vistas.set(f.texto, { paso: t.paso, x: f.x0, y: f.y0 });
    fases.push({ lista, presas: t.presas, depredadores: t.depredadores });
  }
  return { clase: 'sin repetirse', paso: t.paso, copia, casillas: t.presas + t.depredadores };
}

/**
 * Pasos seguidos que dura como mucho un organismo (una casilla ocupada sin interrupción por
 * una presa, o por un depredador) en una figura periódica. Infinity si alguno no muere nunca.
 */
function vidaMaxima(regla, texto, periodo, lado, seMueve) {
  const t = crearTablero(regla, lado, lado);
  ponerFigura(t, texto);
  const edad = new Uint16Array(lado * lado);
  for (let i = 0; i < edad.length; i++) edad[i] = t.casillas[i] === VACIA ? 0 : 1;
  let mayor = 1;
  for (let s = 0; s < 2 * periodo + 40; s++) {
    const antes = t.casillas.slice();
    dar(t);
    for (let i = 0; i < edad.length; i++) {
      const c = t.casillas[i];
      edad[i] = c === VACIA ? 0 : antes[i] !== VACIA && (c === PRESA) === (antes[i] === PRESA) ? edad[i] + 1 : 1;
      if (edad[i] > mayor) mayor = edad[i];
    }
  }
  // Si la figura no se mueve, quien pasa un periodo entero en su sitio se queda para siempre.
  return !seMueve && mayor > periodo + 1 ? Infinity : mayor;
}


// ---------------------------------------------------------------- ondas: núcleos de espiral

/** Media móvil en cuadrados de lado 2r + 1, dos veces, en el tablero toroidal. */
export function suavizar(campo, ancho, alto, r) {
  let a = Float32Array.from(campo), b = new Float32Array(campo.length);
  const n = 2 * r + 1;
  for (let vez = 0; vez < 2; vez++) {
    for (let y = 0; y < alto; y++) {
      let s = 0;
      for (let x = -r; x <= r; x++) s += a[y * ancho + ((x + ancho) % ancho)];
      for (let x = 0; x < ancho; x++) {
        b[y * ancho + x] = s / n;
        s += a[y * ancho + ((x + r + 1) % ancho)] - a[y * ancho + ((x - r + ancho) % ancho)];
      }
    }
    for (let x = 0; x < ancho; x++) {
      let s = 0;
      for (let y = -r; y <= r; y++) s += b[((y + alto) % alto) * ancho + x];
      for (let y = 0; y < alto; y++) {
        a[y * ancho + x] = s / n;
        s += b[((y + r + 1) % alto) * ancho + x] - b[((y - r + alto) % alto) * ancho + x];
      }
    }
  }
  return a;
}

const saltoDeFase = (a, b) => { let d = b - a; if (d > Math.PI) d -= 2 * Math.PI; else if (d < -Math.PI) d += 2 * Math.PI; return d; };

/** Fase del ciclo en cada casilla: muchas presas, muchos depredadores, pocos de los dos. Los campos, ya suavizados. */
export function faseLocal(presas, depredadores) {
  const mp = media(presas), md = media(depredadores);
  const sp = desviacion(presas) || 1, sd = desviacion(depredadores) || 1;
  return Float32Array.from(presas, (v, i) => Math.atan2((depredadores[i] - md) / sd, (v - mp) / sp));
}

/**
 * Núcleos: puntos alrededor de los cuales la fase da una vuelta entera. Es lo que hay en el
 * centro de una espiral, pero también en cualquier campo desordenado: por sí solos no
 * demuestran que nada gire (ver seguirNucleos). Devuelve [x, y, sentido] de cada uno.
 */
export function nucleos(fase, ancho, alto) {
  const lista = [];
  for (let y = 0; y < alto; y++) for (let x = 0; x < ancho; x++) {
    const x1 = (x + 1) % ancho, y1 = (y + 1) % alto;
    const a = fase[y * ancho + x], b = fase[y * ancho + x1], c = fase[y1 * ancho + x1], d = fase[y1 * ancho + x];
    const vueltas = Math.round((saltoDeFase(a, b) + saltoDeFase(b, c) + saltoDeFase(c, d) + saltoDeFase(d, a)) / (2 * Math.PI));
    if (vueltas) lista.push([x, y, vueltas]);
  }
  return lista;
}

/** Anillo de casillas a distancia 4 (o 5, por el lado en que el centro cae entre casillas). */
const ANILLO = Array.from({ length: 16 }, (_, k) => [Math.round(0.5 + 4.5 * Math.cos(Math.PI * k / 8)), Math.round(0.5 + 4.5 * Math.sin(Math.PI * k / 8))]);

/**
 * Sigue los núcleos de un paso al siguiente (el más cercano del mismo sentido, a `radio` o
 * menos) y suma cuánto avanza la fase en un anillo a su alrededor. Se le da cada paso con
 * `paso(fase)`; `acabar()` devuelve { pasos, giro } de cada núcleo, con el giro en vueltas
 * (positivo: presas, depredadores, vacío). Una espiral que gira de verdad suma vueltas; una
 * zona quieta tiene un núcleo que dura, pero no gira.
 */
export function seguirNucleos(ancho, alto, radio = 3) {
  let vivos = [], antes = null, cuantos = 0, fechas = 0;
  const acabados = [];
  const cerca = (a, b, n) => { const d = Math.abs(a - b); return Math.min(d, n - d); };
  const en = (fase, x, y) => fase[((y + alto) % alto) * ancho + ((x + ancho) % ancho)];
  return {
    paso(fase) {
      const lista = nucleos(fase, ancho, alto);
      cuantos += lista.length; fechas++;
      const libres = new Set(lista.map((_, i) => i));
      const siguen = [];
      for (const v of vivos) {
        let mejor = -1, dist = radio + 0.5;
        for (const i of libres) {
          const [x, y, s] = lista[i];
          if (s !== v.s) continue;
          const d = Math.max(cerca(x, v.x, ancho), cerca(y, v.y, alto));
          if (d < dist) { dist = d; mejor = i; }
        }
        if (mejor < 0) { acabados.push(v); continue; }
        libres.delete(mejor);
        const [x, y] = lista[mejor];
        let avance = 0;
        for (const [dx, dy] of ANILLO) avance += saltoDeFase(en(antes, v.x + dx, v.y + dy), en(fase, x + dx, y + dy));
        siguen.push({ x, y, s: v.s, pasos: v.pasos + 1, giro: v.giro + avance / ANILLO.length / (2 * Math.PI) });
      }
      for (const i of libres) siguen.push({ x: lista[i][0], y: lista[i][1], s: lista[i][2], pasos: 1, giro: 0 });
      vivos = siguen;
      antes = fase;
    },
    acabar: () => ({ nucleos: [...acabados, ...vivos].map(({ pasos, giro }) => ({ pasos, giro })), media: cuantos / fechas }),
  };
}
