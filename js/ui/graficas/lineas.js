// Gráfica de líneas con series temporales largas. NaN = sin dato (hueco).
import { coloresCategoricos } from '../paletas.js';
import {
  FUENTE, crearMarco, dibujarEjeY, dibujarEjeXLineal, dibujarVacio, recortarAlArea, leerTema,
  marcasLineales, marcasLog, marcasConPaso, pasoRedondo, objetivoMarcas, formatearMarca,
  formatearNumero, nombreCorto, indiceCercano, rangoFinito,
} from './ejes.js';

/** Calcula escala (dominio y marcas) de un eje Y a partir del rango de los datos. */
function escalaEje(rango, minY, maxY, log, objetivo) {
  if (!rango) return null;
  let min = minY ?? rango.min, max = maxY ?? rango.max;
  if (log) {
    if (!(min > 0)) min = rango.min > 0 ? rango.min : 1;
    if (minY == null) min = 10 ** Math.floor(Math.log10(min));
    if (maxY == null) max = 10 ** Math.ceil(Math.log10(Math.max(max, min)));
    if (max <= min) max = min * 10;
    const { marcas, paso } = marcasLog(min, max, objetivo);
    return { min, max, marcas, paso, log };
  }
  if (minY == null && rango.min >= 0) min = 0;
  if (max <= min) max = min + (min === 0 ? 1 : Math.abs(min) * 0.1);
  const paso = pasoRedondo(min, max, objetivo);
  // Sin límites explícitos, el dominio se amplía hasta la marca redonda siguiente.
  if (maxY == null) max = Math.ceil(max / paso - 1e-9) * paso;
  if (minY == null && min !== 0) min = Math.floor(min / paso + 1e-9) * paso;
  return { min, max, marcas: marcasConPaso(min, max, paso), paso, log };
}

/**
 * Traza una serie como un único path. Con más puntos que píxeles, reduce por mínimo-máximo
 * por columna de píxel. Los NaN (o ≤ 0 en log) cortan la línea; un punto aislado se dibuja como punto.
 */
function trazarSerie(ctx, xs, ys, aX, aY, anchoPx) {
  const n = Math.min(xs.length, ys.length);
  const decimar = n > anchoPx * 2;
  ctx.beginPath();
  let abajo = false, corrida = 0, ux = 0, uy = 0;
  const punto = (px, py) => {
    if (abajo) ctx.lineTo(px, py); else { ctx.moveTo(px, py); abajo = true; }
    corrida++; ux = px; uy = py;
  };
  const cortar = () => {
    if (abajo && corrida === 1) ctx.lineTo(ux, uy);   // punto aislado: cabo redondo = punto
    abajo = false; corrida = 0;
  };

  if (!decimar) {
    for (let i = 0; i < n; i++) {
      const py = aY(ys[i]);
      if (py !== py) { cortar(); continue; }
      punto(aX(xs[i]), py);
    }
    cortar();
    return;
  }

  // Reducción mínimo-máximo por columna de píxel.
  let col = NaN, yPrimero = 0, yUltimo = 0, yMin = 0, yMax = 0, iMin = 0, iMax = 0, cuenta = 0;
  const vaciar = () => {
    if (!cuenta) return;
    const px = col + 0.5;
    punto(px, yPrimero);
    if (iMin < iMax) { punto(px, yMin); punto(px, yMax); } else { punto(px, yMax); punto(px, yMin); }
    punto(px, yUltimo);
    cuenta = 0;
  };
  for (let i = 0; i < n; i++) {
    const py = aY(ys[i]);
    if (py !== py) { vaciar(); cortar(); col = NaN; continue; }
    const c = Math.floor(aX(xs[i]));
    if (c !== col) { vaciar(); col = c; }
    if (cuenta === 0) { yPrimero = yMin = yMax = py; iMin = iMax = i; }
    else {
      if (py < yMin) { yMin = py; iMin = i; }   // y de pantalla: menor = más arriba
      if (py > yMax) { yMax = py; iMax = i; }
    }
    yUltimo = py;
    cuenta++;
  }
  vaciar();
  cortar();
}

/**
 * Gráfica de líneas. Ver el contrato en la cabecera del proyecto.
 * Nota: `ejeDerecho` permite un segundo eje Y porque el contrato lo pide, pero dos escalas en
 * un mismo gráfico se prestan a malas lecturas: úsalo solo si no queda otro remedio.
 */
export function dibujarLineas(canvas, {
  x, series = [], etiquetaX, etiquetaY, etiquetaYDerecha, escalaY = 'lineal',
  minY, maxY, titulo, bandas, marcasX,
} = {}) {
  const n = x ? x.length : 0;
  const hayDatos = n > 0 && series.some(s => s.y && s.y.length && rangoFinito(s.y));
  if (!hayDatos) { dibujarVacio(canvas, { titulo, etiquetaX, etiquetaY }); return; }

  const log = escalaY === 'log';
  const oscuro = leerTema(canvas).oscuro;
  const reserva = coloresCategoricos(series.length, oscuro);
  const colores = series.map((s, i) => s.color || reserva[i]);

  // Rangos por eje (en log solo cuentan los valores > 0).
  const rangoDe = der => {
    let r = null;
    for (const s of series) {
      if (!!s.ejeDerecho !== der || !s.y) continue;
      const q = rangoFinito(s.y, log);
      if (q) r = r ? { min: Math.min(r.min, q.min), max: Math.max(r.max, q.max) } : q;
    }
    return r;
  };
  const objetivoY = objetivoMarcas(canvas.clientHeight - 90, 38);
  const escIzq = escalaEje(rangoDe(false), minY, maxY, log, objetivoY)
    ?? escalaEje(rangoDe(true), undefined, undefined, log, objetivoY);
  const escDer = series.some(s => s.ejeDerecho) && escIzq && rangoDe(true) && rangoDe(false)
    ? escalaEje(rangoDe(true), undefined, undefined, log, objetivoY) : null;

  const compactoIzq = Math.max(Math.abs(escIzq.min), Math.abs(escIzq.max)) >= 1e4;
  const textosIzq = escIzq.marcas.map(v => formatearMarca(v, escIzq.paso, compactoIzq));
  const compactoDer = escDer && Math.max(Math.abs(escDer.min), Math.abs(escDer.max)) >= 1e4;
  const textosDer = escDer ? escDer.marcas.map(v => formatearMarca(v, escDer.paso, compactoDer)) : [];

  const m = crearMarco(canvas, {
    titulo, etiquetaX, etiquetaY, etiquetaYDerecha: escDer ? etiquetaYDerecha : undefined,
    leyenda: series.map((s, i) => ({ nombre: s.nombre, color: colores[i], discontinua: s.discontinua })),
    textosY: textosIzq, textosYDerecha: textosDer,
  });
  if (!m) { canvas._lectura = () => null; return; }
  const { ctx, tema, area } = m;

  const xr = rangoFinito(x);
  let xMin = xr.min, xMax = xr.max;
  if (xMax === xMin) { xMin -= 0.5; xMax += 0.5; }
  const aX = v => area.x + ((v - xMin) / (xMax - xMin)) * area.w;
  const crearAY = esc => {
    if (esc.log) {
      const l0 = Math.log10(esc.min), l1 = Math.log10(esc.max);
      return v => (v > 0 ? area.y + area.h - ((Math.log10(v) - l0) / (l1 - l0)) * area.h : NaN);
    }
    return v => (v === v ? area.y + area.h - ((v - esc.min) / (esc.max - esc.min)) * area.h : NaN);
  };
  const aYIzq = crearAY(escIzq);
  const aYDer = escDer ? crearAY(escDer) : null;

  // Bandas verticales de fondo.
  if (bandas?.length) {
    ctx.save();
    recortarAlArea(ctx, area);
    for (const b of bandas) {
      const x0 = aX(b.desde), x1 = aX(b.hasta);
      ctx.fillStyle = b.color;
      ctx.fillRect(Math.min(x0, x1), area.y, Math.abs(x1 - x0), area.h);
    }
    ctx.restore();
  }

  dibujarEjeY(m, escIzq.marcas, textosIzq, aYIzq, { lado: 'izq', rejilla: true });
  if (escDer) dibujarEjeY(m, escDer.marcas, textosDer, aYDer, { lado: 'der', rejilla: false });
  dibujarEjeXLineal(m, xMin, xMax, aX);

  // Series.
  ctx.save();
  recortarAlArea(ctx, area);
  ctx.lineWidth = 2;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  series.forEach((s, i) => {
    if (!s.y || !s.y.length) return;
    const aY = s.ejeDerecho && aYDer ? aYDer : aYIzq;
    ctx.strokeStyle = colores[i];
    ctx.setLineDash(s.discontinua ? [6, 4] : []);
    trazarSerie(ctx, x, s.y, aX, aY, area.w);
    ctx.stroke();
  });
  ctx.restore();

  // Marcas verticales: sucesos con fecha ({ x, nombre, color }), con su rótulo arriba.
  if (marcasX?.length) {
    ctx.save();
    ctx.font = `11px ${FUENTE}`;
    ctx.textBaseline = 'top';
    ctx.lineWidth = 1.5;
    let fila = 0;
    for (const marca of marcasX) {
      // Un suceso posterior al último punto dibujado va en el borde derecho.
      if (!(marca.x >= xMin)) continue;
      const px = Math.round(aX(Math.min(marca.x, xMax))) + 0.5;
      ctx.strokeStyle = marca.color || tema.suave;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(px, area.y);
      ctx.lineTo(px, area.y + area.h);
      ctx.stroke();
      if (marca.nombre) {
        // El rótulo va a la derecha de la línea, o a la izquierda si no cabe.
        const ancho = ctx.measureText(marca.nombre).width;
        const cabe = px + 5 + ancho <= area.x + area.w;
        const tx = cabe ? px + 5 : px - 5 - ancho;
        const ty = area.y + 2 + 15 * fila;
        // Fondo del color del panel, para que se lea encima de las curvas.
        ctx.fillStyle = tema.fondo;
        ctx.fillRect(tx - 2, ty - 1, ancho + 4, 14);
        ctx.textAlign = 'left';
        ctx.fillStyle = tema.tinta;
        ctx.fillText(marca.nombre, tx, ty);
        fila++;
      }
    }
    ctx.restore();
  }

  // Lectura al pasar el ratón.
  const nombreX = nombreCorto(etiquetaX) || 'x';
  canvas._lectura = (px, py) => {
    if (px < area.x || px > area.x + area.w || py < area.y || py > area.y + area.h) return null;
    const i = indiceCercano(x, xMin + ((px - area.x) / area.w) * (xMax - xMin));
    if (i < 0) return null;
    const partes = [`${nombreX} ${formatearNumero(x[i])}`];
    series.forEach(s => {
      const v = s.y ? s.y[i] : NaN;
      partes.push(`${s.nombre} ${v === v ? formatearNumero(v) : 'sin dato'}`);
    });
    return partes.join(' · ');
  };
}
