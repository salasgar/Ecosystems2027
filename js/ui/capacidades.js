// Interfaz del experimento 6 (ataque, fotosíntesis y defensa): escalas del mapa,
// leyenda en triángulo, pestaña «Capacidades», inspector y aviso del arranque.

import { color } from './paletas.js';
import { gananciaEnDia } from '../motor/mundo.js';
import { sustanciasEn, tiposDeAtaque } from '../motor/cromosoma.js';
import { medioEn } from '../motor/rutas.js';
import { conMedio } from './visibles.js';
import { CANALES_RGB, COLORES_RGB, SIN_CAPACIDAD, capacidadesRgb } from '../trabajador/capacidades.js';
import { prepararCanvas, leerTema, dibujarVacio, FUENTE } from './graficas/ejes.js';
import { dibujarApiladas } from './graficas/apiladas.js';

const $ = (id) => document.getElementById(id);
const decimal = (v, d = 1) => new Intl.NumberFormat('es-ES', { minimumFractionDigits: d, maximumFractionDigits: d }).format(v);

/** Colores de las tres capacidades en las gráficas: los que tienen en el mapa RGB si no se eligen otros. */
export const COLOR_ATAQUE = '#e03a3a';
export const COLOR_FOTOSINTESIS = '#2da44e';
export const COLOR_DEFENSA = '#2f6fdb';

// Colores de los tipos de ataque 1 a 4 (y de sus defensas) en el mapa; delante, el de no tener ninguno.
const COLORES_TIPO = ['#3f4650', '#e03a3a', '#e8a13a', '#8e5bd0', '#1fa8b8'];
const categoriasDeTipo = (ninguno, nombre) => COLORES_TIPO.map((c, k) => ({ nombre: k === 0 ? ninguno : `${nombre} ${k}`, color: c }));

/** Cuántos tipos de ataque leídos del cromosoma hay en el mundo en marcha (0 sin cromosoma). */
export const tiposEnCromosoma = (p) => (p && p.cromosoma === 'si' ? tiposDeAtaque(p) : 0);

/** Escalas de mapa que se suman a las de `mapa.js`. */
export const ESCALAS_CAPACIDADES = {
  // `rgb`: el Worker manda rojo·65536 + verde·256 + azul en cada casilla (ver trabajador/capacidades.js).
  // Qué capacidad es cada color se elige junto al triángulo de la leyenda.
  rgb: { nombre: 'Tres capacidades (RGB)', rgb: true, min: 0, max: 1, paleta: 'secuencial' },
  ataque: { nombre: 'Ataque', min: 0, max: 100, log: false, paleta: 'secuencial' },
  fotosintesis: { nombre: 'Fotosíntesis', min: 0, max: 100, log: false, paleta: 'secuencial' },
  defensa: { nombre: 'Defensa', min: 0, max: 100, log: false, paleta: 'secuencial' },
  ataque2: { nombre: 'Ataque 2', min: 0, max: 100, log: false, paleta: 'secuencial' },
  defensa2: { nombre: 'Defensa 2', min: 0, max: 100, log: false, paleta: 'secuencial' },
  neutra: { nombre: 'Característica sin efecto', min: 0, max: 100, log: false, paleta: 'secuencial' },
  preferenciaAtaque1: { nombre: 'Preferencia por el ataque 1', min: 0, max: 1, log: false, paleta: 'secuencial' },
  umbralParentesco: { nombre: 'Umbral de parentesco', min: 0, max: 33, log: false, paleta: 'secuencial' },
  // Categórica (experimento 8, tercera parte): qué resistencias a los tóxicos tiene cada organismo.
  // El valor lo calcula trabajador/capacidades.js: 1 por la resistencia 1 más 2 por la resistencia 2.
  resistencias: {
    nombre: 'Resistencia a los tóxicos',
    categorias: [
      { nombre: 'Ninguna', color: '#3f4650' },
      { nombre: 'Solo al 1', color: '#6a4ce2' },
      { nombre: 'Solo al 2', color: '#f47230' },
      { nombre: 'A los dos', color: '#00b894' },
    ],
  },
  // Categóricas (experimento 8 con varios tipos de ataque): en qué tipo tiene más nivel cada
  // organismo. El valor, de 0 (ninguno) a 4, lo calcula trabajador/capacidades.js.
  tipoAtaque: { nombre: 'Ataque de más nivel', categorias: categoriasDeTipo('Sin ataque', 'Ataque') },
  tipoDefensa: { nombre: 'Defensa de más nivel', categorias: categoriasDeTipo('Sin defensa', 'Defensa') },
};

// ---------------------------------------------------------------- Triángulo

const ALTO_TRIANGULO = Math.sqrt(3) / 2;

/** Geometría de un triángulo equilátero con Ataque abajo a la izquierda, Defensa abajo a la derecha y Fotosíntesis arriba. */
function geometria(w, h, margen) {
  const lado = Math.min(w - 2 * margen.x, (h - margen.arriba - margen.abajo) / ALTO_TRIANGULO);
  const x0 = (w - lado) / 2;
  const yBase = margen.arriba + lado * ALTO_TRIANGULO;
  // Punto (px, py) de una composición (a, d) en unidades de 0 a 100; f = 100 - a - d.
  const punto = (a, d) => [x0 + lado * (d / 100 + (100 - a - d) / 200), yBase - lado * ALTO_TRIANGULO * ((100 - a - d) / 100)];
  return { lado, x0, yBase, punto };
}

/** Composición (a, f, d) bajo un punto del triángulo, o null si cae fuera. */
function composicionEn(g, px, py) {
  const f = ((g.yBase - py) / (g.lado * ALTO_TRIANGULO)) * 100;
  const d = ((px - g.x0) / g.lado - f / 200) * 100;
  const a = 100 - f - d;
  return f >= 0 && d >= 0 && a >= 0 ? { a, f, d } : null;
}

function trazarTriangulo(ctx, g) {
  const [ax, ay] = g.punto(100, 0);
  const [dx, dy] = g.punto(0, 100);
  const [fx, fy] = g.punto(0, 0);
  ctx.beginPath();
  ctx.moveTo(ax, ay);
  ctx.lineTo(dx, dy);
  ctx.lineTo(fx, fy);
  ctx.closePath();
}

/**
 * Pinta un triángulo de color: cada vértice es una capacidad (`rotulos`: { rojo, verde, azul })
 * y cada punto lleva la mezcla de las tres que le toca. Un color sin usar (rótulo null) se
 * queda en negro. Sirve de leyenda del mapa RGB.
 */
function pintarTrianguloDeColor(lienzo, rotulos) {
  const dpr = window.devicePixelRatio || 1;
  const w = 180;
  const h = 150;
  lienzo.width = Math.round(w * dpr);
  lienzo.height = Math.round(h * dpr);
  lienzo.style.width = `${w}px`;
  lienzo.style.height = `${h}px`;
  const ctx = lienzo.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  const g = geometria(w, h, { x: 37, arriba: 16, abajo: 16 });
  const paso = 2;
  // En la geometría, `a` es el vértice de abajo a la izquierda (rojo), `f` el de arriba (verde) y `d` el de abajo a la derecha (azul).
  const intensidad = (canal, unidades) => (rotulos[canal] === null ? 0 : Math.round(unidades * 2.55));
  ctx.save();
  trazarTriangulo(ctx, g);
  ctx.clip();
  for (let y = 0; y < h; y += paso) {
    for (let x = 0; x < w; x += paso) {
      const c = composicionEn(g, x + paso / 2, y + paso / 2);
      if (!c) continue;
      ctx.fillStyle = `rgb(${intensidad('rojo', c.a)},${intensidad('verde', c.f)},${intensidad('azul', c.d)})`;
      ctx.fillRect(x, y, paso, paso);
    }
  }
  ctx.restore();
  ctx.strokeStyle = 'rgba(0,0,0,.35)';
  ctx.lineWidth = 1;
  trazarTriangulo(ctx, g);
  ctx.stroke();
  const tinta = getComputedStyle(lienzo).color;
  ctx.fillStyle = tinta;
  ctx.font = `11px ${FUENTE}`;
  const [ax, ay] = g.punto(100, 0);
  const [dx, dy] = g.punto(0, 100);
  const [fx, fy] = g.punto(0, 0);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillText(rotulos.rojo ?? '—', ax, ay + 3);
  ctx.fillText(rotulos.azul ?? '—', dx, dy + 3);
  ctx.textBaseline = 'bottom';
  ctx.fillText(rotulos.verde ?? '—', fx, fy - 3);
}

/** Rellena los tres selectores de color con las capacidades del mundo y marca la de cada uno. */
function rellenarSelectores(caja, capacidades, colores) {
  const opciones = [...capacidades, { clave: SIN_CAPACIDAD, nombre: 'Nada' }];
  const firma = JSON.stringify(opciones);
  for (const canal of CANALES_RGB) {
    const selector = caja.querySelector(`[data-canal="${canal}"]`);
    // Solo si han cambiado: rehacer la lista cerraría el desplegable que esté abierto.
    if (selector._firma !== firma) {
      selector._firma = firma;
      selector.replaceChildren(...opciones.map((o) => new Option(o.nombre, o.clave)));
    }
    selector.value = colores[canal];
  }
}

/**
 * Gancho de `actualizarLeyenda`: con el mapa RGB sustituye la escala por el triángulo
 * de color, con los selectores de lo que es cada color (`colores`, los de `coloresEnMundo`),
 * y devuelve true. Con cualquier otro, los oculta y devuelve false.
 */
export function leyendaRgb(escala, enMundo, colores) {
  const lienzo = $('leyenda-triangulo');
  const selectores = $('leyenda-colores');
  lienzo.hidden = !escala.rgb;
  selectores.hidden = !escala.rgb;
  if (!escala.rgb) return false;
  const capacidades = capacidadesRgb(enMundo);
  const rotulos = {};
  for (const canal of CANALES_RGB) rotulos[canal] = capacidades.find((c) => c.clave === colores[canal])?.corto ?? null;
  rellenarSelectores(selectores, capacidades, colores);
  let nombre = escala.nombre;
  const lasDeSiempre = CANALES_RGB.every((canal) => Object.values(COLORES_RGB).includes(colores[canal]));
  if (lasDeSiempre && enMundo && enMundo.cromosoma !== 'si' && enMundo.caracteristicaNeutra === 'si') nombre += ': más oscuro cuanta más característica sin efecto (las tres no suman 100)';
  $('leyenda-nombre').textContent = nombre;
  for (const id of ['leyenda-min', 'leyenda-barra', 'leyenda-max', 'leyenda-categorias']) $(id).hidden = true;
  lienzo.setAttribute('aria-label', `Triángulo de color: ${CANALES_RGB.map((canal) => `${canal}, ${rotulos[canal] ?? 'nada'}`).join('; ')}`);
  pintarTrianguloDeColor(lienzo, rotulos);
  return true;
}

// ---------------------------------------------------------------- Pestaña «Capacidades»

function dibujarTriangulo(canvas, tri) {
  const { ctx, w, h } = prepararCanvas(canvas);
  const tema = leerTema(canvas);
  canvas._lectura = () => null;
  ctx.fillStyle = tema.fondo;
  ctx.fillRect(0, 0, w, h);
  ctx.font = `600 13px ${FUENTE}`;
  ctx.fillStyle = tema.tinta;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('Dónde está la población: ataque, fotosíntesis y defensa', 12, 12);
  if (!tri || w < 120 || h < 120) return;
  const L = tri.lado;
  const g = geometria(w, h, { x: 70, arriba: 56, abajo: 34 });
  const maximo = tri.datos.reduce((m, v) => Math.max(m, v), 0);

  // Fondo del triángulo y casillas ocupadas (más claro = más organismos; raíz cuadrada para ver las poco pobladas).
  ctx.save();
  trazarTriangulo(ctx, g);
  ctx.fillStyle = tema.rejilla;
  ctx.fill();
  ctx.clip();
  if (maximo > 0) {
    for (let ia = 0; ia < L; ia++) {
      for (let id = 0; id < L; id++) {
        const v = tri.datos[ia * L + id];
        if (!(v > 0)) continue;
        const [r, gr, b] = color('secuencial', Math.sqrt(v / maximo));
        const a0 = (ia * 100) / L, a1 = ((ia + 1) * 100) / L, d0 = (id * 100) / L, d1 = ((id + 1) * 100) / L;
        const p = [g.punto(a0, d0), g.punto(a1, d0), g.punto(a1, d1), g.punto(a0, d1)];
        ctx.beginPath();
        ctx.moveTo(p[0][0], p[0][1]);
        for (let k = 1; k < 4; k++) ctx.lineTo(p[k][0], p[k][1]);
        ctx.closePath();
        ctx.fillStyle = `rgb(${r},${gr},${b})`;
        ctx.fill();
        ctx.strokeStyle = `rgb(${r},${gr},${b})`; // cubre las rendijas entre casillas
        ctx.lineWidth = 0.6;
        ctx.stroke();
      }
    }
  }
  // Rejilla de referencia cada 25 unidades.
  ctx.strokeStyle = 'rgba(128,128,128,.35)';
  ctx.lineWidth = 1;
  for (const u of [25, 50, 75]) {
    for (const [p, q] of [
      [g.punto(u, 0), g.punto(u, 100 - u)],         // ataque constante
      [g.punto(0, u), g.punto(100 - u, u)],         // defensa constante
      [g.punto(100 - u, 0), g.punto(0, 100 - u)],   // fotosíntesis constante
    ]) {
      ctx.beginPath();
      ctx.moveTo(p[0], p[1]);
      ctx.lineTo(q[0], q[1]);
      ctx.stroke();
    }
  }
  ctx.restore();
  ctx.strokeStyle = tema.suave;
  ctx.lineWidth = 1.2;
  trazarTriangulo(ctx, g);
  ctx.stroke();

  // Vértices.
  const [ax, ay] = g.punto(100, 0), [dx, dy] = g.punto(0, 100), [fx, fy] = g.punto(0, 0);
  ctx.font = `600 12px ${FUENTE}`;
  ctx.textBaseline = 'top';
  ctx.fillStyle = COLOR_ATAQUE;
  ctx.textAlign = 'right';
  ctx.fillText('Ataque', ax + 12, ay + 6);
  ctx.fillStyle = COLOR_DEFENSA;
  ctx.textAlign = 'left';
  ctx.fillText('Defensa', dx - 12, dy + 6);
  ctx.fillStyle = COLOR_FOTOSINTESIS;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'bottom';
  ctx.fillText('Fotosíntesis', fx, fy - 6);

  // Barra de densidad, horizontal, arriba a la derecha (al lado del título).
  const bw = 110, bx = w - bw - 14, by = 14;
  if (bx > 420) {
    for (let k = 0; k < bw; k++) {
      const [r, gr, b] = color('secuencial', k / (bw - 1));
      ctx.fillStyle = `rgb(${r},${gr},${b})`;
      ctx.fillRect(bx + k, by, 1.5, 10);
    }
    ctx.fillStyle = tema.suave;
    ctx.font = `11px ${FUENTE}`;
    ctx.textBaseline = 'top';
    ctx.textAlign = 'left';
    ctx.fillText('0', bx, by + 14);
    ctx.textAlign = 'right';
    ctx.fillText(`${decimal(maximo * 100)} % por casilla`, bx + bw, by + 14);
  }

  canvas._lectura = (px, py) => {
    const c = composicionEn(g, px, py);
    if (!c) return null;
    const ia = Math.min(L - 1, Math.floor((c.a * L) / 100));
    const id = Math.min(L - 1, Math.floor((c.d * L) / 100));
    const v = tri.datos[ia * L + id];
    return `Ataque ${decimal(c.a, 0)} · Fotosíntesis ${decimal(c.f, 0)} · Defensa ${decimal(c.d, 0)} · ${decimal(v * 100, 2)} % de la población en esta casilla`;
  };
}

/**
 * Dibuja la pestaña. `ctx`: { s (series recibidas), x (tiempos), e (canal de los
 * escalares por nombre), enMundo (parámetros del mundo en marcha), X (etiqueta del eje X),
 * lineasDe (dibuja una gráfica de líneas si está a la vista, con las que enseñan algo) }.
 * Qué se ve y qué no lo deciden las reglas de visibles-graficas.js.
 */
export function dibujarCapacidades({ s, x, e, enMundo, X, lineasDe }) {
  const medias = [
    { nombre: 'Ataque', y: e('ataqueMedia'), color: COLOR_ATAQUE, canal: 'ataqueMedia' },
    { nombre: 'Fotosíntesis', y: e('fotosintesisMedia'), color: COLOR_FOTOSINTESIS },
    { nombre: 'Defensa', y: e('defensaMedia'), color: COLOR_DEFENSA, canal: 'defensaMedia' },
  ];
  if (tiposEnCromosoma(enMundo) === 0) {
    medias.push(
      { nombre: 'Ataque 2', y: e('ataque2Media'), color: '#e8913a', canal: 'ataque2Media' },
      { nombre: 'Defensa 2', y: e('defensa2Media'), color: '#27a4b8', canal: 'defensa2Media' },
      { nombre: 'Preferencia por el ataque 1 (×100)', y: e('preferenciaAtaque1Media').map((v) => v * 100), color: '#8e5bd0', canal: 'preferenciaAtaque1Media' },
    );
  }
  const COLORES_MAS_TIPOS = [['#e8913a', '#27a4b8'], ['#b0487e', '#6f86c9'], ['#8c5a2b', '#5a4fb0']];
  for (let k = 2; k <= tiposEnCromosoma(enMundo); k++) {
    const [deAtaque, deDefensa] = COLORES_MAS_TIPOS[k - 2];
    medias.push({ nombre: `Ataque ${k}`, y: e(`ataque${k}Media`), color: deAtaque }, { nombre: `Defensa ${k}`, y: e(`defensa${k}Media`), color: deDefensa });
  }
  medias.push({ nombre: 'Característica sin efecto', y: e('neutraMedia'), color: '#8a8f98', canal: 'neutraMedia' });
  lineasDe('g-cap-medias', {
    x,
    series: medias,
    etiquetaX: X, etiquetaY: 'Unidades (de 100)', minY: 0, maxY: 100, titulo: 'Capacidades medias de la población',
  });
  // Longitud del cromosoma, si puede cambiar (experimento 19).
  lineasDe('g-cap-letras', {
    x,
    series: [
      { nombre: 'La más larga', y: e('letrasMaxima'), color: '#d28e05' },
      { nombre: 'Media', y: e('letrasMedia'), color: '#257de0' },
      { nombre: 'La más corta', y: e('letrasMinima'), color: '#8a8f98' },
    ],
    etiquetaX: X, etiquetaY: 'Letras', minY: 0, titulo: 'Longitud del cromosoma',
  });
  if (!$('g-cap-genoma').hidden) {
    dibujarApiladas($('g-cap-genoma'), {
      x,
      series: [
        { nombre: 'ADN basura', y: e('genomaBasura'), color: '#8a8f98' },
        { nombre: 'Una capacidad', y: e('genomaUna'), color: '#257de0' },
        { nombre: 'Dos a la vez', y: e('genomaDos'), color: '#d28e05' },
        { nombre: 'Tres o más', y: e('genomaTres'), color: '#b0487e' },
      ],
      etiquetaX: X, etiquetaY: 'Porcentaje del genoma', titulo: 'Cuántas capacidades codifica cada parte del genoma', normalizar: true,
    });
  }
  lineasDe('g-cap-muertes', {
    x,
    series: [
      { nombre: 'Inanición', y: e('muertesInanicion'), color: '#d28e05' },
      { nombre: 'Azar', y: e('muertesAzar'), color: '#8a8f98', canal: 'muertesAzar' },
      { nombre: 'Depredación', y: e('muertesDepredacion'), color: COLOR_ATAQUE },
    ],
    etiquetaX: X, etiquetaY: 'Por día', titulo: 'Muertes por día según la causa',
  });
  if (!$('g-cap-triangulo').hidden) dibujarTriangulo($('g-cap-triangulo'), s.triangulo);
  lineasDe('g-cap-parentesco', {
    x, series: [{ nombre: 'Umbral medio', y: e('umbralParentescoMedia') }],
    etiquetaX: X, etiquetaY: 'Grado de parentesco (bits)', minY: 0, maxY: 33,
    titulo: 'Umbral de parentesco medio (por debajo de él no se ataca)',
  });
  lineasDe('g-cap-perdonados', {
    x, series: [{ nombre: 'Encuentros perdonados', y: e('perdonados') }],
    etiquetaX: X, etiquetaY: 'Fracción', minY: 0, maxY: 1,
    titulo: 'Encuentros en que no se ataca por parentesco',
  });
}

// ---------------------------------------------------------------- Sustancias en el mapa

const VACIO = [226, 223, 214]; // el color de una casilla vacía de día (el de mapa.js)
// Lo que cambia ese color cada sustancia: los tóxicos lo tiñen de malva y de naranja (los dos
// juntos, de rojizo); los nutrientes, de verde y de azul.
const TINTE = {
  toxico1: [-10, -38, -6],
  toxico2: [0, -22, -48],
  nutriente1: [-40, -4, -16],
  nutriente2: [-30, -22, 12],
};

/** Las sustancias de una casilla, con los nombres de TINTE: las del experimento 8 o las del medio de las rutas (32). */
function hayEnCasilla(p, f, c, n, m) {
  if (!conMedio(p)) return sustanciasEn(p, f, c, n, m);
  const hay = medioEn(p, f, c, n, m);
  const da = p.aporteNutriente > 0 ? 1 : 0;
  return { toxico1: 0, toxico2: p.aporteToxico > 0 ? hay.C : 0, nutriente1: da * hay.A, nutriente2: da * hay.B };
}

/**
 * Color de las casillas vacías de un tablero con tóxicos o nutrientes (experimento 8, tercera
 * parte, y experimento 32): tres números por casilla, para `mapa.fondo`. Sin sustancias, null.
 */
export function fondoSustancias(enMundo, n, m) {
  if (!enMundo) return null;
  if (!conMedio(enMundo) && (enMundo.cromosoma !== 'si' || !(enMundo.toxicos > 0 || enMundo.nutrientes > 0))) return null;
  const fondo = new Uint8ClampedArray(n * m * 3);
  for (let f = 0; f < m; f++) {
    for (let c = 0; c < n; c++) {
      const hay = hayEnCasilla(enMundo, f, c, n, m);
      for (let k = 0; k < 3; k++) {
        let v = VACIO[k];
        for (const s in TINTE) v += hay[s] * TINTE[s][k];
        fondo[3 * (f * n + c) + k] = v;
      }
    }
  }
  return fondo;
}

const NOMBRE_SUSTANCIA = { toxico1: 'tóxico 1', toxico2: 'tóxico 2', nutriente1: 'nutriente 1', nutriente2: 'nutriente 2' };
const NOMBRE_EN_MEDIO = { toxico2: 'C (tóxico)', nutriente1: 'A', nutriente2: 'B' };

/** Leyenda de esos colores: una entrada por cada mezcla de sustancias que hay en el tablero. */
export function leyendaSustancias(enMundo) {
  const caja = $('leyenda-sustancias');
  if (!caja) return;
  const fondo = enMundo ? fondoSustancias(enMundo, 2, 2) : null; // una casilla por cuarto
  caja.hidden = fondo === null;
  caja.replaceChildren();
  if (fondo === null) return;
  const nombres = conMedio(enMundo) ? NOMBRE_EN_MEDIO : NOMBRE_SUSTANCIA;
  const vistas = new Set();
  for (let k = 0; k < 4; k++) {
    const hay = hayEnCasilla(enMundo, k >> 1, k & 1, 2, 2);
    const presentes = Object.keys(TINTE).filter((s) => hay[s] > 0);
    const texto = presentes.length > 0 ? presentes.map((s) => nombres[s]).sort().join(' y ') : 'sin sustancias';
    if (vistas.has(texto)) continue;
    vistas.add(texto);
    const entrada = document.createElement('span');
    const muestra = document.createElement('i');
    muestra.style.background = `rgb(${fondo.slice(3 * k, 3 * k + 3).join(', ')})`;
    entrada.append(muestra, `Vacía, ${texto}`);
    caja.append(entrada);
  }
}

// ---------------------------------------------------------------- Inspector y arranque

// Las capacidades que dan valor a un gen (cromosoma.js, GENES_LEIDOS); la longevidad, la última.
const NOMBRE_GEN = {
  almacen: 'de almacenamiento', umbral: 'del umbral de reproducción', reserva: 'de energía para la cría',
  distancia: 'de distancia de nacimiento', longevidad: 'de longevidad',
};

/** Texto que se añade a la ficha de un organismo cuando el experimento está encendido. */
export function detalleCapacidades(datos, enMundo) {
  if (!datos || !enMundo || enMundo.capacidades === 'no') return '';
  if (enMundo.cromosoma === 'si') {
    // Con cromosoma (experimento 8), las cifras son niveles de 0 a 14 leídos de sus letras.
    const nivel = (cifra) => decimal((cifra * 14) / 100, 2);
    let texto = ` · nivel de fotosíntesis ${nivel(datos.fotosintesis)} de 14 · nivel de la capacidad sin efecto ${nivel(datos.neutra)}`;
    // Las capacidades que se encienden por separado (ataque y defensa, movilidad y reproducción).
    if (enMundo.ataqueCromosoma === 'si') texto += ` · nivel de ataque ${nivel(datos.ataque)} · nivel de defensa ${nivel(datos.defensa)}`;
    if (datos.ataques !== undefined) {
      for (let k = 1; k < datos.ataques.length; k++) texto += ` · ataque ${k + 1}: ${nivel(datos.ataques[k])} · defensa ${k + 1}: ${nivel(datos.defensas[k])}`;
    }
    if (enMundo.movilidadCromosoma === 'si' && enMundo.velocidadCromosoma > 0) {
      texto += ` · nivel de movilidad ${nivel((100 * datos.vel) / enMundo.velocidadCromosoma)}`;
    }
    if (enMundo.reproduccionCromosoma === 'si' && datos.cria !== undefined) texto += ` · nivel de reproducción ${nivel(datos.cria)}`;
    if (datos.sexo !== undefined) texto += ` · nivel de sexo ${nivel(datos.sexo)}`; // experimento 23
    // Sustancias repartidas por el tablero (tercera parte): resistencias y absorciones.
    if (datos.resistencia1 !== undefined) {
      texto += ` · resistencia al tóxico 1: ${datos.resistencia1}`;
      if (enMundo.toxicos >= 2) texto += ` · resistencia al tóxico 2: ${datos.resistencia2}`;
    }
    if (datos.absorcion1 !== undefined) {
      texto += ` · absorción del nutriente 1: ${datos.absorcion1}`;
      if (enMundo.nutrientes >= 2) texto += ` · absorción del nutriente 2: ${datos.absorcion2}`;
    }
    // Genes que se leen del cromosoma: su valor ya sale en la ficha; aquí, el nivel que lo da.
    if (datos.niveles !== undefined) {
      for (const [clave, nombre] of Object.entries(NOMBRE_GEN)) {
        if (datos.niveles[clave] !== undefined) texto += ` · nivel ${nombre} ${decimal(datos.niveles[clave], 2)}`;
      }
      if (datos.niveles.longevidad !== undefined) {
        const riesgo = 1 + ((enMundo.riesgoNivelMaximo - 1) * datos.niveles.longevidad) / 14;
        texto += ` (riesgo de morir al azar: ${decimal(100 * riesgo, 0)} % del normal)`;
      }
    }
    return `${texto} · desciende del organismo al azar n.º ${datos.fundador + 1} · cromosoma de ${datos.cromosoma.length} letras: ${datos.cromosoma}`;
  }
  let texto = ` · ataque ${decimal(datos.ataque)} · fotosíntesis ${decimal(datos.fotosintesis)} · defensa ${decimal(datos.defensa)}`;
  if (enMundo.tiposAtaque === 'dos') {
    texto += ` · ataque 2 ${decimal(datos.ataque2)} · defensa 2 ${decimal(datos.defensa2)}`;
    if (enMundo.eleccionAtaque === 'hereditaria') texto += ` · preferencia por el ataque 1 ${decimal(datos.preferenciaAtaque1, 2)}`;
  }
  if (enMundo.caracteristicaNeutra === 'si') texto += ` · característica sin efecto ${decimal(datos.neutra)}`;
  if (enMundo.parentesco === 'si') texto += ` · umbral de parentesco ${decimal(datos.umbralParentesco)}`;
  return texto;
}

/** Aviso discreto, junto a la población, de cómo va la fase de arranque. */
export function pintarArranque(data, enMundo) {
  const el = $('m-arranque');
  const a = data.arranque;
  let texto = '';
  if (a && enMundo && enMundo.poblacionArranque > 0) {
    if (a.activo) texto = `Arranque: reponiendo (${new Intl.NumberFormat('es-ES').format(a.repuestos)} repuestos)`;
    else if (a.diaFin >= 0) texto = `Arranque acabado el día ${new Intl.NumberFormat('es-ES').format(a.diaFin + 1)}`;
  }
  el.textContent = texto;
  el.hidden = !texto;
  // Luz del día: solo si cambia con los años (va en su propio aviso, junto al del arranque).
  let luz = $('m-luz');
  if (!luz) {
    luz = document.createElement('dd');
    luz.id = 'm-luz';
    luz.className = 'arranque';
    el.after(luz);
  }
  const cambia = Boolean(enMundo && enMundo.aniosCambioLuz > 0 && Number.isFinite(data.t));
  luz.textContent = cambia ? `Luz: ${decimal(gananciaEnDia(enMundo, Math.floor(data.t / enMundo.ciclosPorDia)), 2)}` : '';
  luz.hidden = !cambia;
}
