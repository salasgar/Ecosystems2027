// Mapa de calor: matriz columnas × filas coloreada con una paleta, con barra de color.
import { tablaDeColor } from '../paletas.js';
import {
  crearMarco, dibujarEjeY, dibujarEjeXLineal, dibujarVacio, recortarAlArea, leerTema, mezclar,
  analizarColor, marcasLineales, marcasLog, marcasConPaso, pasoRedondo, objetivoMarcas, formatearMarca,
  formatearNumero, nombreCorto, rotado, FUENTE,
} from './ejes.js';
import { coloresCategoricos } from '../paletas.js';

const ANCHO_BARRA = 12;
const SEPARACION_BARRA = 14;

/** Percentil p (0-1) aproximado con una muestra de hasta ~20 000 valores finitos. */
function percentiles(datos, log, ps) {
  const salto = Math.max(1, Math.floor(datos.length / 20000));
  const muestra = new Float32Array(Math.ceil(datos.length / salto));
  let k = 0;
  for (let i = 0; i < datos.length; i += salto) {
    const v = datos[i];
    if (v === v && v !== Infinity && v !== -Infinity && (!log || v > 0)) muestra[k++] = v;
  }
  if (!k) return null;
  const orden = muestra.subarray(0, k).sort();
  return ps.map(p => orden[Math.min(k - 1, Math.floor(p * (k - 1)))]);
}

export function dibujarMapaCalor(canvas, {
  datos, columnas, filas, x0, x1, y0, y1, escalaYLog = false,
  etiquetaX, etiquetaY, etiquetaValor, titulo, paleta = 'secuencial',
  minValor, maxValor, valorLog = false, lineas,
} = {}) {
  const hayMatriz = datos && columnas > 0 && filas > 0 && datos.length >= columnas * filas;
  const rango = hayMatriz && (minValor == null || maxValor == null)
    ? percentiles(datos, valorLog, [0.01, 0.99]) : null;
  const sinValores = hayMatriz && !rango && (minValor == null || maxValor == null);
  if (!hayMatriz || sinValores) { dibujarVacio(canvas, { titulo, etiquetaX, etiquetaY }); return; }

  let vMin = minValor ?? rango[0], vMax = maxValor ?? rango[1];
  if (valorLog && !(vMin > 0)) vMin = rango?.[0] > 0 ? rango[0] : 1e-6;
  if (!(vMax > vMin)) vMax = valorLog ? vMin * 10 : vMin + 1;

  // Marcas de la barra de color y del eje Y.
  const objetivoY = objetivoMarcas(canvas.clientHeight - 90, 38);
  const marcasBarra = valorLog ? marcasLog(vMin, vMax, objetivoY) : marcasLineales(vMin, vMax, objetivoY);
  const compactoBarra = Math.max(Math.abs(vMin), Math.abs(vMax)) >= 1e4;
  const textosBarra = marcasBarra.marcas.map(v => formatearMarca(v, marcasBarra.paso, compactoBarra));

  const yLo = Math.min(y0, y1), yHi = Math.max(y0, y1);
  const marcasY = escalaYLog && yLo > 0 ? marcasLog(yLo, yHi, objetivoY) : marcasLineales(yLo, yHi, objetivoY);
  const compactoY = Math.max(Math.abs(yLo), Math.abs(yHi)) >= 1e4;
  const textosY = marcasY.marcas.map(v => formatearMarca(v, marcasY.paso, compactoY));

  ctxMedida ??= document.createElement('canvas').getContext('2d');
  ctxMedida.font = `11px ${FUENTE}`;
  const anchoBarraTxt = Math.ceil(textosBarra.reduce((m, t) => Math.max(m, ctxMedida.measureText(t).width), 0));
  const extraDerecha = SEPARACION_BARRA + ANCHO_BARRA + 6 + anchoBarraTxt + (etiquetaValor ? 18 : 0);

  const tema0 = leerTema(canvas);
  const nombresLineas = lineas?.length ? lineas : [];
  const m = crearMarco(canvas, {
    titulo, etiquetaX, etiquetaY, textosY, margenDerechoExtra: extraDerecha,
    leyenda: nombresLineas.map(l => ({ nombre: l.nombre, color: l.color })), forzarLeyenda: true,
  });
  if (!m) { canvas._lectura = () => null; return; }
  const { ctx, tema, area } = m;

  // ── Matriz → canvas auxiliar columnas × filas.
  const cache = canvas._mapaCalor ??= {};
  if (!cache.aux || cache.columnas !== columnas || cache.filas !== filas) {
    cache.aux = document.createElement('canvas');
    cache.aux.width = columnas;
    cache.aux.height = filas;
    cache.ctx = cache.aux.getContext('2d');
    cache.img = cache.ctx.createImageData(columnas, filas);
    cache.columnas = columnas;
    cache.filas = filas;
  }
  const tabla = tablaDeColor(paleta, 256);
  const px = cache.img.data;
  const [nr, ng, nb] = analizarColor(mezclar(tema0.fondo, tema0.suave, 0.18));   // celda vacía
  const l0 = valorLog ? Math.log10(vMin) : vMin;
  const escala = 255 / ((valorLog ? Math.log10(vMax) : vMax) - l0);
  for (let f = 0; f < filas; f++) {
    for (let c = 0; c < columnas; c++) {
      let v = datos[c * filas + f];
      const o = (f * columnas + c) * 4;
      if (v !== v) { px[o] = nr; px[o + 1] = ng; px[o + 2] = nb; px[o + 3] = 255; continue; }
      let t;
      if (valorLog) t = v > 0 ? (Math.log10(v) - l0) * escala : 0;
      else t = (v - l0) * escala;
      const idx = (t <= 0 ? 0 : t >= 255 ? 255 : Math.round(t)) * 4;
      px[o] = tabla[idx]; px[o + 1] = tabla[idx + 1]; px[o + 2] = tabla[idx + 2]; px[o + 3] = 255;
    }
  }
  cache.ctx.putImageData(cache.img, 0, 0);

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(cache.aux, area.x, area.y, area.w, area.h);
  ctx.restore();

  // ── Ejes.
  const aX = v => area.x + ((v - x0) / (x1 - x0)) * area.w;
  const lYa = Math.log10(y0 > 0 ? y0 : 1), lYb = Math.log10(y1 > 0 ? y1 : 10);
  const aYv = escalaYLog
    ? v => area.y + ((Math.log10(v) - lYa) / (lYb - lYa)) * area.h
    : v => area.y + ((v - y0) / (y1 - y0)) * area.h;
  dibujarEjeY(m, marcasY.marcas, textosY, aYv, { lado: 'izq', rejilla: false });
  dibujarEjeXLineal(m, Math.min(x0, x1), Math.max(x0, x1), aX);
  ctx.strokeStyle = tema.rejilla;
  ctx.lineWidth = 1;
  ctx.strokeRect(area.x - 0.5, area.y - 0.5, area.w + 1, area.h + 1);

  // ── Curvas superpuestas (con un borde del color del fondo para que destaquen sobre cualquier celda).
  if (nombresLineas.length) {
    const reserva = coloresCategoricos(nombresLineas.length, tema.oscuro);
    ctx.save();
    recortarAlArea(ctx, area);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    nombresLineas.forEach((l, i) => {
      const trazar = () => {
        ctx.beginPath();
        let abajo = false;
        for (let c = 0; c < columnas; c++) {
          const v = l.y[c];
          if (!(v === v) || (escalaYLog && !(v > 0))) { abajo = false; continue; }
          const xx = area.x + ((c + 0.5) / columnas) * area.w, yy = aYv(v);
          if (abajo) ctx.lineTo(xx, yy); else { ctx.moveTo(xx, yy); abajo = true; }
        }
      };
      trazar();
      ctx.strokeStyle = tema.fondo;
      ctx.lineWidth = 4.5;
      ctx.stroke();
      trazar();
      ctx.strokeStyle = l.color || reserva[i];
      ctx.lineWidth = 2;
      ctx.stroke();
    });
    ctx.restore();
  }

  // ── Barra de color a la derecha.
  const bx = area.x + area.w + SEPARACION_BARRA;
  for (let j = 0; j < area.h; j++) {
    const t = 1 - (j + 0.5) / area.h;
    const idx = Math.round(t * 255) * 4;
    ctx.fillStyle = `rgb(${tabla[idx]},${tabla[idx + 1]},${tabla[idx + 2]})`;
    ctx.fillRect(bx, area.y + j, ANCHO_BARRA, 1.5);
  }
  ctx.strokeStyle = tema.rejilla;
  ctx.strokeRect(bx - 0.5, area.y - 0.5, ANCHO_BARRA + 1, area.h + 1);
  const lMin = valorLog ? Math.log10(vMin) : vMin, lMax = valorLog ? Math.log10(vMax) : vMax;
  const aYBarra = v => area.y + area.h - (((valorLog ? Math.log10(v) : v) - lMin) / (lMax - lMin)) * area.h;
  ctx.font = `11px ${FUENTE}`;
  ctx.fillStyle = tema.suave;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 1;
  marcasBarra.marcas.forEach((v, i) => {
    const py = Math.round(aYBarra(v)) + 0.5;
    if (py < area.y - 1 || py > area.y + area.h + 1) return;
    ctx.strokeStyle = tema.suave;
    ctx.beginPath();
    ctx.moveTo(bx + ANCHO_BARRA, py);
    ctx.lineTo(bx + ANCHO_BARRA + 3, py);
    ctx.stroke();
    ctx.fillText(textosBarra[i], bx + ANCHO_BARRA + 6, py);
  });
  if (etiquetaValor) {
    ctx.fillStyle = tema.suave;
    ctx.font = `12px ${FUENTE}`;
    rotado(ctx, etiquetaValor, m.w - 18, area.y + area.h / 2, Math.PI / 2);
  }

  // ── Lectura.
  const nombreX = nombreCorto(etiquetaX) || 'x';
  const nombreY = nombreCorto(etiquetaY) || 'y';
  const nombreV = nombreCorto(etiquetaValor) || 'valor';
  canvas._lectura = (cx, cy) => {
    if (cx < area.x || cx >= area.x + area.w || cy < area.y || cy >= area.y + area.h) return null;
    const c = Math.min(columnas - 1, Math.floor(((cx - area.x) / area.w) * columnas));
    const f = Math.min(filas - 1, Math.floor(((cy - area.y) / area.h) * filas));
    const xv = x0 + ((c + 0.5) / columnas) * (x1 - x0);
    const fy = (f + 0.5) / filas;
    const yv = escalaYLog && y0 > 0 && y1 > 0 ? y0 * (y1 / y0) ** fy : y0 + fy * (y1 - y0);
    const v = datos[c * filas + f];
    return `${nombreX} ${formatearNumero(xv)} · ${nombreY} ${formatearNumero(yv)} · ${nombreV} ${v === v ? formatearNumero(v) : 'sin dato'}`;
  };
}

let ctxMedida = null;
