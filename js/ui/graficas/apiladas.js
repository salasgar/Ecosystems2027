// Áreas apiladas (composición a lo largo del tiempo). Los NaN cuentan como 0 al apilar.
import { coloresCategoricos } from '../paletas.js';
import {
  crearMarco, dibujarEjeY, dibujarEjeXLineal, dibujarVacio, recortarAlArea, leerTema,
  marcasConPaso, pasoRedondo, objetivoMarcas, formatearMarca, formatearNumero, formatearPorcentaje,
  nombreCorto, indiceCercano, rangoFinito,
} from './ejes.js';

export function dibujarApiladas(canvas, {
  x, series = [], etiquetaX, etiquetaY, titulo, normalizar = false,
} = {}) {
  const n = x ? x.length : 0;
  if (!n || !series.length || !series.some(s => s.y && s.y.length)) {
    dibujarVacio(canvas, { titulo, etiquetaX, etiquetaY });
    return;
  }
  const k = series.length;
  const oscuro = leerTema(canvas).oscuro;
  const reserva = coloresCategoricos(k, oscuro);
  const colores = series.map((s, i) => s.color || reserva[i]);
  const valor = (s, i) => { const v = s.y ? s.y[i] : 0; return v > 0 ? v : 0; };

  // Total por instante (sirve para escalar y para normalizar).
  const total = new Float64Array(n);
  for (let i = 0; i < n; i++) for (const s of series) total[i] += valor(s, i);
  let maxTotal = 0;
  for (let i = 0; i < n; i++) if (total[i] > maxTotal) maxTotal = total[i];

  const yMax0 = normalizar ? 100 : (maxTotal > 0 ? maxTotal : 1);
  const objetivoY = objetivoMarcas(canvas.clientHeight - 90, 38);
  const paso = normalizar ? pasoRedondo(0, 100, objetivoY) : pasoRedondo(0, yMax0, objetivoY);
  const yMax = normalizar ? 100 : Math.ceil(yMax0 / paso - 1e-9) * paso;
  const marcas = marcasConPaso(0, yMax, paso);
  const compacto = !normalizar && yMax >= 1e4;
  const textos = marcas.map(v => (normalizar ? formatearPorcentaje(v, 0) : formatearMarca(v, paso, compacto)));

  const m = crearMarco(canvas, {
    titulo, etiquetaX, etiquetaY,
    leyenda: series.map((s, i) => ({ nombre: s.nombre, color: colores[i], forma: 'cuadro' })),
    forzarLeyenda: true, textosY: textos,
  });
  if (!m) { canvas._lectura = () => null; return; }
  const { ctx, tema, area } = m;

  const xr = rangoFinito(x);
  let xMin = xr.min, xMax = xr.max;
  if (xMax === xMin) { xMin -= 0.5; xMax += 0.5; }
  const aX = v => area.x + ((v - xMin) / (xMax - xMin)) * area.w;
  const aY = v => area.y + area.h - (v / yMax) * area.h;

  // Si hay más puntos que píxeles, se promedian por columna de píxel (columnas = área.w).
  const cols = Math.max(1, Math.floor(area.w));
  const reducir = n > cols * 2;
  let px, acum;   // px[j] posición x; acum[s][j] = tope acumulado de la serie s en el punto j
  if (!reducir) {
    px = new Float64Array(n);
    for (let i = 0; i < n; i++) px[i] = aX(x[i]);
    acum = series.map(() => new Float64Array(n));
    for (let i = 0; i < n; i++) {
      let c = 0;
      const t = normalizar ? (total[i] > 0 ? 100 / total[i] : 0) : 1;
      series.forEach((s, j) => { c += valor(s, i) * t; acum[j][i] = c; });
    }
  } else {
    const suma = series.map(() => new Float64Array(cols));
    const sumaPx = new Float64Array(cols), cuenta = new Uint32Array(cols);
    for (let i = 0; i < n; i++) {
      const c = Math.min(cols - 1, Math.max(0, Math.floor(((aX(x[i]) - area.x) / area.w) * cols)));
      const t = normalizar ? (total[i] > 0 ? 100 / total[i] : 0) : 1;
      series.forEach((s, j) => { suma[j][c] += valor(s, i) * t; });
      sumaPx[c] += aX(x[i]);
      cuenta[c]++;
    }
    const idx = [];
    for (let c = 0; c < cols; c++) if (cuenta[c]) idx.push(c);
    px = Float64Array.from(idx, c => sumaPx[c] / cuenta[c]);
    acum = series.map(() => new Float64Array(idx.length));
    idx.forEach((c, j) => {
      let a = 0;
      series.forEach((s, q) => { a += suma[q][c] / cuenta[c]; acum[q][j] = a; });
    });
  }
  const np = px.length;

  dibujarEjeY(m, marcas, textos, aY, { lado: 'izq', rejilla: true });
  dibujarEjeXLineal(m, xMin, xMax, aX);

  ctx.save();
  recortarAlArea(ctx, area);
  for (let s = 0; s < k; s++) {
    ctx.beginPath();
    ctx.moveTo(px[0], aY(acum[s][0]));
    for (let j = 1; j < np; j++) ctx.lineTo(px[j], aY(acum[s][j]));
    for (let j = np - 1; j >= 0; j--) ctx.lineTo(px[j], aY(s ? acum[s - 1][j] : 0));
    ctx.closePath();
    ctx.fillStyle = colores[s];
    ctx.fill();
  }
  // Hueco de 2 px del color del fondo entre capas: se traza el borde superior de cada una.
  ctx.strokeStyle = tema.fondo;
  ctx.lineWidth = 2;
  ctx.lineJoin = 'round';
  for (let s = 0; s < k; s++) {
    ctx.beginPath();
    ctx.moveTo(px[0], aY(acum[s][0]));
    for (let j = 1; j < np; j++) ctx.lineTo(px[j], aY(acum[s][j]));
    ctx.stroke();
  }
  ctx.restore();

  const nombreX = nombreCorto(etiquetaX) || 'x';
  canvas._lectura = (cx, cy) => {
    if (cx < area.x || cx > area.x + area.w || cy < area.y || cy > area.y + area.h) return null;
    const i = indiceCercano(x, xMin + ((cx - area.x) / area.w) * (xMax - xMin));
    if (i < 0) return null;
    const partes = [`${nombreX} ${formatearNumero(x[i])}`];
    for (const s of series) {
      const v = valor(s, i);
      partes.push(normalizar
        ? `${s.nombre} ${formatearPorcentaje(total[i] > 0 ? (100 * v) / total[i] : 0)}`
        : `${s.nombre} ${formatearNumero(v)}`);
    }
    return partes.join(' · ');
  };
}
