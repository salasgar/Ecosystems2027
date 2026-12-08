// Utilidades compartidas por las gráficas: canvas con DPR, tema, marcas redondas,
// formato de números en español, ejes, rejilla, título, leyenda y rótulo de lectura.

export const FUENTE = 'system-ui, -apple-system, "Segoe UI", sans-serif';
const ESPACIO_FINO = ' ';
const MARGEN = 12;

// ───────────────────────── Canvas y tema ─────────────────────────

/**
 * Ajusta el tamaño del búfer del canvas a su tamaño CSS × devicePixelRatio (solo si cambió),
 * deja el contexto en coordenadas CSS y lo limpia. Devuelve { ctx, w, h, dpr }.
 */
export function prepararCanvas(canvas) {
  const dpr = window.devicePixelRatio || 1;
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  const pw = Math.max(1, Math.round(w * dpr));
  const ph = Math.max(1, Math.round(h * dpr));
  if (canvas.width !== pw) canvas.width = pw;
  if (canvas.height !== ph) canvas.height = ph;
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  return { ctx, w, h, dpr };
}

let ctxColor = null;
const cacheColores = new Map();

/** Cualquier color CSS → [r, g, b]. */
export function analizarColor(texto) {
  let c = cacheColores.get(texto);
  if (c) return c;
  ctxColor ??= document.createElement('canvas').getContext('2d');
  ctxColor.fillStyle = '#000000';
  ctxColor.fillStyle = texto;
  const v = ctxColor.fillStyle;
  if (v[0] === '#') c = [1, 3, 5].map(i => parseInt(v.slice(i, i + 2), 16));
  else { const m = v.match(/[\d.]+/g); c = [+m[0], +m[1], +m[2]]; }
  cacheColores.set(texto, c);
  return c;
}

/** Lee las variables CSS del tema desde el canvas (con valores de reserva). */
export function leerTema(canvas) {
  const cs = getComputedStyle(canvas);
  const v = (nombre, reserva) => cs.getPropertyValue(nombre).trim() || reserva;
  const fondo = v('--fondo-panel', '#ffffff');
  const [r, g, b] = analizarColor(fondo);
  return {
    tinta: v('--tinta', '#191919'),
    suave: v('--tinta-suave', '#666666'),
    rejilla: v('--rejilla', '#e7e7e7'),
    fondo,
    oscuro: (0.299 * r + 0.587 * g + 0.114 * b) < 110,
  };
}

/** Mezcla dos colores CSS: f = 0 → a, f = 1 → b. Devuelve 'rgb(...)'. */
export function mezclar(a, b, f) {
  const ca = analizarColor(a), cb = analizarColor(b);
  return `rgb(${ca.map((v, i) => Math.round(v + (cb[i] - v) * f)).join(',')})`;
}

// ───────────────────────── Números en español ─────────────────────────

const SUPERINDICES = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };

function agrupar(textoEntero) {
  return textoEntero.replace(/\B(?=(\d{3})+(?!\d))/g, ESPACIO_FINO);
}

/** Número con coma decimal y miles separados con espacio fino. decimales fijos o automáticos. */
function numeroBase(v, decimales) {
  const auto = decimales === undefined;
  if (auto) {
    const a = Math.abs(v);
    decimales = a >= 100 ? 0 : a >= 10 ? 1 : a >= 1 ? 2 : a >= 0.1 ? 3 : a >= 0.01 ? 4 : 5;
  }
  let t = Math.abs(v).toFixed(decimales);
  if (auto && t.includes('.')) t = t.replace(/\.?0+$/, '');
  const [ent, dec] = t.split('.');
  const signo = v < 0 && Number(t) !== 0 ? '−' : '';
  return signo + agrupar(ent) + (dec ? ',' + dec : '');
}

function cientifica(v) {
  const a = Math.abs(v);
  let exp = Math.floor(Math.log10(a));
  let m = a / 10 ** exp;
  if (Number(m.toFixed(1)) >= 10) { m /= 10; exp++; }
  const mant = m.toFixed(1).replace(/\.0$/, '').replace('.', ',');
  const sup = String(exp).split('').map(c => SUPERINDICES[c]).join('');
  return `${v < 0 ? '−' : ''}${mant}·10${sup}`;
}

/**
 * Formatea un número en español. Opciones:
 *  - decimales: número fijo de decimales (si falta, se eligen según la magnitud y se quitan ceros finales)
 *  - compacto: true → «12,5 mil», «3,2 M», «1,5 mil M» para valores grandes
 * Los valores menores de 0,001 o enormes (≥ 1e15) salen en notación científica (1,5·10⁻⁴).
 */
export function formatearNumero(v, { decimales, compacto = false } = {}) {
  if (v === null || v === undefined || Number.isNaN(v)) return '—';
  if (!Number.isFinite(v)) return v > 0 ? '∞' : '−∞';
  const a = Math.abs(v);
  if (a === 0) return '0';
  if (a < 1e-3 || a >= 1e15) return cientifica(v);
  if (compacto && a >= 1e4) {
    const [d, sufijo] = a >= 1e9 ? [1e9, ' mil M'] : a >= 1e6 ? [1e6, ' M'] : [1e3, ' mil'];
    return numeroBase(v / d, 2).replace(/,?0+$/, '') + sufijo;
  }
  return numeroBase(v, decimales);
}

/** Decimales que necesita un paso de marcas (0,5 → 1; 2 → 0; 0,25 → 2). */
export function decimalesDePaso(paso) {
  if (!(paso > 0)) return 0;
  return Math.max(0, Math.min(8, -Math.floor(Math.log10(paso) + 1e-9)));
}

/** Etiqueta de una marca de eje: decimales homogéneos según el paso, o compacta. */
export function formatearMarca(v, paso, compacto) {
  if (v === 0) return '0';
  if (paso < 0 && !compacto) return formatearNumero(v);
  return compacto ? formatearNumero(v, { compacto: true })
    : formatearNumero(v, { decimales: decimalesDePaso(paso) });
}

/** Porcentaje: 12,5 → «12,5 %» (con espacio fino indivisible). */
export function formatearPorcentaje(v, decimales) {
  return formatearNumero(v, decimales === undefined ? undefined : { decimales }) + ESPACIO_FINO + '%';
}

/** «Tiempo (años)» → «tiempo»; para frases de lectura como «tiempo 12,4». */
export function nombreCorto(etiqueta) {
  if (!etiqueta) return '';
  return etiqueta.split('(')[0].trim().toLowerCase();
}

// ───────────────────────── Marcas redondas ─────────────────────────

/** Paso «redondo» (1, 2, 5 × 10ⁿ) para tener unas `objetivo` marcas en [min, max]. */
export function pasoRedondo(min, max, objetivo = 5) {
  const crudo = (max - min) / Math.max(1, objetivo);
  if (!(crudo > 0)) return 1;
  const mag = 10 ** Math.floor(Math.log10(crudo));
  const norm = crudo / mag;
  return (norm < 1.5 ? 1 : norm < 3 ? 2 : norm < 7 ? 5 : 10) * mag;
}

/** Múltiplos de `paso` dentro de [min, max], sin ruido de coma flotante. */
export function marcasConPaso(min, max, paso) {
  const dec = decimalesDePaso(paso) + 1;
  const marcas = [];
  const k0 = Math.ceil(min / paso - 1e-9), k1 = Math.floor(max / paso + 1e-9);
  for (let k = k0; k <= k1 && marcas.length < 200; k++) marcas.push(Number((k * paso).toFixed(dec)));
  return marcas;
}

/** Marcas redondas para escala lineal. Devuelve { marcas, paso }. */
export function marcasLineales(min, max, objetivo = 5) {
  const paso = pasoRedondo(min, max, objetivo);
  return { marcas: marcasConPaso(min, max, paso), paso };
}

/** Marcas para escala logarítmica: potencias de 10 (y 2, 5 si hay pocas décadas). min, max > 0. */
export function marcasLog(min, max, objetivo = 6) {
  const e0 = Math.floor(Math.log10(min) + 1e-9), e1 = Math.ceil(Math.log10(max) - 1e-9);
  const decadas = Math.max(1, e1 - e0);
  const marcas = [];
  const multiplos = decadas * 3 <= objetivo ? [1, 2, 5] : [1];
  const salto = Math.max(1, Math.ceil(decadas / Math.max(1, objetivo)));
  for (let e = e0; e <= e1; e += salto) {
    for (const m of multiplos) {
      const v = Number((m * 10 ** e).toPrecision(12));
      if (v >= min * (1 - 1e-9) && v <= max * (1 + 1e-9)) marcas.push(v);
    }
  }
  return { marcas, paso: -1 };   // paso negativo = escala log: las etiquetas se formatean sin decimales fijos
}

/** Número de marcas apropiado para una longitud en píxeles. */
export function objetivoMarcas(pixeles, separacion) {
  return Math.max(2, Math.floor(pixeles / separacion));
}

// ───────────────────────── Marco: título, leyenda, ejes ─────────────────────────

function disponerLeyenda(ctx, items, anchoMax) {
  ctx.font = `12px ${FUENTE}`;
  const filas = [[]];
  let x = 0;
  for (const it of items) {
    const ancho = 22 + ctx.measureText(it.nombre).width;
    if (x > 0 && x + ancho > anchoMax) { filas.push([]); x = 0; }
    filas[filas.length - 1].push({ it, x, ancho });
    x += ancho + 14;
  }
  return { filas, alto: filas.length * 18 };
}

function dibujarLeyendaEn(ctx, tema, disposicion, x0, y0) {
  ctx.font = `12px ${FUENTE}`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  disposicion.filas.forEach((fila, r) => {
    const cy = y0 + r * 18 + 9;
    for (const { it, x } of fila) {
      const cx = x0 + x;
      ctx.save();
      if (it.forma === 'cuadro') {
        ctx.fillStyle = it.color;
        ctx.beginPath();
        ctx.roundRect(cx, cy - 5, 12, 10, 2);
        ctx.fill();
      } else {
        ctx.strokeStyle = it.color;
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        if (it.discontinua) ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.moveTo(cx + 1, cy);
        ctx.lineTo(cx + 15, cy);
        ctx.stroke();
      }
      ctx.restore();
      ctx.fillStyle = tema.tinta;   // el texto usa tinta, nunca el color de la serie
      ctx.fillText(it.nombre, cx + 22, cy);
    }
  });
}

/**
 * Prepara el canvas y dibuja fondo, título, leyenda y títulos de ejes; calcula el área de trazado.
 * opciones:
 *  titulo, etiquetaX, etiquetaY, etiquetaYDerecha
 *  leyenda: [{ nombre, color, discontinua?, forma?: 'linea'|'cuadro' }]  (se dibuja con ≥ 2 elementos,
 *           o con 1 si forzarLeyenda)
 *  textosY / textosYDerecha: ejemplos de etiquetas de marca para reservar el ancho del margen
 *  margenDerechoExtra: píxeles reservados a la derecha (p. ej. barra de color)
 * Devuelve { ctx, tema, w, h, area: {x, y, w, h} } o null si el canvas es demasiado pequeño.
 */
export function crearMarco(canvas, opciones = {}) {
  const { titulo, etiquetaX, etiquetaY, etiquetaYDerecha, leyenda = [], forzarLeyenda = false,
    textosY = ['0'], textosYDerecha = [], margenDerechoExtra = 0 } = opciones;
  const base = prepararCanvas(canvas);
  const { ctx, w, h } = base;
  if (w < 60 || h < 60) return null;
  const tema = leerTema(canvas);
  if (!canvas.hasAttribute('role')) canvas.setAttribute('role', 'img');
  if (titulo) canvas.setAttribute('aria-label', titulo);

  ctx.fillStyle = tema.fondo;
  ctx.fillRect(0, 0, w, h);

  ctx.font = `11px ${FUENTE}`;
  const anchoTexto = lista => lista.reduce((m, t) => Math.max(m, ctx.measureText(t).width), 0);
  const izq = MARGEN + (etiquetaY ? 16 : 0) + Math.ceil(anchoTexto(textosY)) + 8;
  const der = MARGEN + margenDerechoExtra + (textosYDerecha.length
    ? Math.ceil(anchoTexto(textosYDerecha)) + 8 + (etiquetaYDerecha ? 16 : 0) : 6);

  let y = MARGEN;
  if (titulo) {
    ctx.font = `600 13px ${FUENTE}`;
    ctx.fillStyle = tema.tinta;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(titulo, MARGEN, y);
    y += 22;
  }
  if (leyenda.length >= 2 || (forzarLeyenda && leyenda.length >= 1)) {
    const disp = disponerLeyenda(ctx, leyenda, w - 2 * MARGEN);
    dibujarLeyendaEn(ctx, tema, disp, MARGEN, y);
    y += disp.alto + 4;
  }
  const arriba = y + 6;
  const abajo = MARGEN + (etiquetaX ? 16 : 0) + 18;
  const area = { x: izq, y: arriba, w: Math.max(20, w - izq - Math.max(der, 18)), h: Math.max(20, h - arriba - abajo) };

  ctx.fillStyle = tema.suave;
  ctx.font = `12px ${FUENTE}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  if (etiquetaX) ctx.fillText(etiquetaX, area.x + area.w / 2, h - MARGEN + 2);
  if (etiquetaY) rotado(ctx, etiquetaY, MARGEN + 6, area.y + area.h / 2, -Math.PI / 2);
  if (etiquetaYDerecha) rotado(ctx, etiquetaYDerecha, w - MARGEN - 2, area.y + area.h / 2, Math.PI / 2);
  return { ctx, tema, w, h, area };
}

/** Texto rotado centrado en (x, y). */
export function rotado(ctx, texto, x, y, angulo) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angulo);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(texto, 0, 0);
  ctx.restore();
}

/** Línea de 1 px nítida (posición redondeada a medio píxel). */
function linea(ctx, x0, y0, x1, y1) {
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.stroke();
}

/**
 * Eje Y con marcas. marcas: valores; aPx(valor) → píxel y.
 * lado: 'izq' | 'der'. rejilla: dibuja líneas horizontales a todo lo ancho (solo con lado 'izq').
 * etiquetas: textos de cada marca (mismo orden).
 */
export function dibujarEjeY(m, marcas, etiquetas, aPx, { lado = 'izq', rejilla = true } = {}) {
  const { ctx, tema, area } = m;
  ctx.font = `11px ${FUENTE}`;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = tema.suave;
  ctx.lineWidth = 1;
  const xl = lado === 'izq' ? area.x : area.x + area.w;
  ctx.textAlign = lado === 'izq' ? 'right' : 'left';
  marcas.forEach((v, i) => {
    const py = Math.round(aPx(v)) + 0.5;
    if (py < area.y - 1 || py > area.y + area.h + 1) return;
    if (rejilla && lado === 'izq') {
      ctx.strokeStyle = tema.rejilla;
      linea(ctx, area.x, py, area.x + area.w, py);
    }
    ctx.fillText(etiquetas[i], lado === 'izq' ? xl - 8 : xl + 8, py);
  });
}

/** Eje X con marcas, línea de base y rejilla vertical muy tenue. */
export function dibujarEjeX(m, marcas, etiquetas, aPx, { rejillaVertical = false } = {}) {
  const { ctx, tema, area } = m;
  ctx.font = `11px ${FUENTE}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.lineWidth = 1;
  const base = Math.round(area.y + area.h) + 0.5;
  ctx.strokeStyle = mezclar(tema.rejilla, tema.suave, 0.5);
  linea(ctx, area.x, base, area.x + area.w, base);
  marcas.forEach((v, i) => {
    const px = Math.round(aPx(v)) + 0.5;
    if (px < area.x - 1 || px > area.x + area.w + 1) return;
    if (rejillaVertical) { ctx.strokeStyle = tema.rejilla; linea(ctx, px, area.y, px, area.y + area.h); }
    ctx.strokeStyle = mezclar(tema.rejilla, tema.suave, 0.5);
    linea(ctx, px, base, px, base + 4);
    ctx.fillStyle = tema.suave;
    ctx.fillText(etiquetas[i], px, base + 7);
  });
}

/** Eje X lineal completo: calcula marcas según el ancho y las dibuja. Devuelve { marcas, paso }. */
export function dibujarEjeXLineal(m, min, max, aPx, opciones) {
  const objetivo = objetivoMarcas(m.area.w, 80);
  const { marcas, paso } = marcasLineales(min, max, objetivo);
  const compacto = Math.max(Math.abs(min), Math.abs(max)) >= 1e4 && paso >= 1000;
  dibujarEjeX(m, marcas, marcas.map(v => formatearMarca(v, paso, compacto)), aPx, opciones);
  return { marcas, paso };
}

/** Texto centrado en el área (p. ej. «Sin datos todavía»). */
export function textoCentrado(m, texto) {
  const { ctx, tema, area } = m;
  ctx.fillStyle = tema.suave;
  ctx.font = `13px ${FUENTE}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(texto, area.x + area.w / 2, area.y + area.h / 2);
}

/** Ejes vacíos con «Sin datos todavía». Deja una lectura que siempre devuelve null. */
export function dibujarVacio(canvas, opciones = {}) {
  const m = crearMarco(canvas, { ...opciones, leyenda: [], textosY: ['0'], textosYDerecha: [] });
  canvas._lectura = () => null;
  if (!m) return;
  const { ctx, tema, area } = m;
  ctx.strokeStyle = tema.rejilla;
  ctx.lineWidth = 1;
  for (let i = 0; i <= 4; i++) {
    const py = Math.round(area.y + (area.h * i) / 4) + 0.5;
    linea(ctx, area.x, py, area.x + area.w, py);
  }
  ctx.strokeStyle = mezclar(tema.rejilla, tema.suave, 0.5);
  const base = Math.round(area.y + area.h) + 0.5;
  linea(ctx, area.x, base, area.x + area.w, base);
  textoCentrado(m, 'Sin datos todavía');
}

/** Recorta al área de trazado (llamar entre ctx.save() y ctx.restore()). */
export function recortarAlArea(ctx, area) {
  ctx.beginPath();
  ctx.rect(area.x, area.y, area.w, area.h);
  ctx.clip();
}

/** Índice del elemento de `x` (creciente) más cercano a `valor`. Búsqueda binaria. */
export function indiceCercano(x, valor) {
  let lo = 0, hi = x.length - 1;
  if (hi < 0) return -1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (x[mid] < valor) lo = mid; else hi = mid;
  }
  return Math.abs(x[lo] - valor) <= Math.abs(x[hi] - valor) ? lo : hi;
}

/** Mínimo y máximo de los valores finitos (opcionalmente solo > 0). null si no hay ninguno. */
export function rangoFinito(arr, soloPositivos = false) {
  let min = Infinity, max = -Infinity;
  for (let i = 0; i < arr.length; i++) {
    const v = arr[i];
    if (v !== v || v === Infinity || v === -Infinity) continue;
    if (soloPositivos && v <= 0) continue;
    if (v < min) min = v;
    if (v > max) max = v;
  }
  return min <= max ? { min, max } : null;
}

// ───────────────────────── Lectura al pasar el ratón ─────────────────────────

/**
 * Activa el rótulo flotante para un canvas (llamar una sola vez por canvas).
 * Usa canvas._lectura(px, py) → texto | null, que cada función de dibujo actualiza.
 * Devuelve una función que desactiva la lectura.
 */
export function activarLectura(canvas) {
  if (canvas._lecturaActiva) return canvas._lecturaActiva;
  const rotulo = document.createElement('div');
  rotulo.setAttribute('role', 'tooltip');
  Object.assign(rotulo.style, {
    position: 'fixed', zIndex: 1000, pointerEvents: 'none', display: 'none',
    padding: '4px 8px', borderRadius: '4px', font: `12px ${FUENTE}`,
    maxWidth: '360px', border: '1px solid transparent', boxShadow: '0 1px 4px rgba(0,0,0,.25)',
    whiteSpace: 'normal',
  });
  document.body.appendChild(rotulo);

  const mover = e => {
    const r = canvas.getBoundingClientRect();
    const texto = typeof canvas._lectura === 'function' ? canvas._lectura(e.clientX - r.left, e.clientY - r.top) : null;
    if (!texto) { rotulo.style.display = 'none'; return; }
    const tema = leerTema(canvas);
    rotulo.style.background = tema.fondo;
    rotulo.style.color = tema.tinta;
    rotulo.style.borderColor = tema.rejilla;
    rotulo.textContent = texto;
    rotulo.style.display = 'block';
    const ancho = rotulo.offsetWidth, alto = rotulo.offsetHeight;
    let x = e.clientX + 14, y = e.clientY + 14;
    if (x + ancho > window.innerWidth - 4) x = e.clientX - ancho - 14;
    if (y + alto > window.innerHeight - 4) y = e.clientY - alto - 14;
    rotulo.style.left = Math.max(4, x) + 'px';
    rotulo.style.top = Math.max(4, y) + 'px';
  };
  const ocultar = () => { rotulo.style.display = 'none'; };
  canvas.addEventListener('pointermove', mover);
  canvas.addEventListener('pointerleave', ocultar);
  canvas.addEventListener('pointerdown', mover);

  canvas._lecturaActiva = () => {
    canvas.removeEventListener('pointermove', mover);
    canvas.removeEventListener('pointerleave', ocultar);
    canvas.removeEventListener('pointerdown', mover);
    rotulo.remove();
    canvas._lecturaActiva = null;
  };
  return canvas._lecturaActiva;
}
