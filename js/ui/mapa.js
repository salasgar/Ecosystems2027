// Mapa del tablero: un píxel por casilla, con la noche sombreada.
// El cilindro se dibuja desplegado: norte arriba, la longitud da la vuelta.

import { tablaDeColor } from './paletas.js';

const NIVELES = 256;
const VACIO_DIA = [226, 223, 214];
const VACIO_NOCHE = [35, 38, 47];
const ATENUACION_NOCHE = 0.5; // los organismos de noche se oscurecen

/**
 * Escalas con las que se colorea cada magnitud. `log`: escala logarítmica.
 * La edad se mide en años; su máximo se fija al dibujar.
 */
export const ESCALAS = {
  vel: { nombre: 'Velocidad', min: 0.003, max: 1, log: true, paleta: 'secuencial' },
  cap: { nombre: 'Capacidad', min: 30, max: 30000, log: true, paleta: 'secuencial' },
  llenado: { nombre: 'Reserva (energía / capacidad)', min: 0, max: 1, log: false, paleta: 'secuencial' },
  umbral: { nombre: 'Umbral de reproducción', min: 30, max: 3000, log: true, paleta: 'secuencial' },
  reserva: { nombre: 'Reserva al nacer', min: 10, max: 1000, log: true, paleta: 'secuencial' },
  testigoVel: { nombre: 'Testigo de la velocidad', min: 0.003, max: 1, log: true, paleta: 'secuencial' },
  testigoCap: { nombre: 'Testigo de la capacidad', min: 30, max: 30000, log: true, paleta: 'secuencial' },
  testigoUmbral: { nombre: 'Testigo del umbral', min: 30, max: 3000, log: true, paleta: 'secuencial' },
  testigoReserva: { nombre: 'Testigo de la reserva al nacer', min: 10, max: 1000, log: true, paleta: 'secuencial' },
  edad: { nombre: 'Edad (días)', min: 0, max: 712, log: false, paleta: 'secuencial' },
};

export class Mapa {
  constructor(lienzo) {
    this.lienzo = lienzo;
    this.ctx = lienzo.getContext('2d');
    this.n = 0;
    this.m = 0;
    this.imagen = null;
    this.tablas = new Map();
  }

  /** Ajusta el lienzo a un tablero de n columnas por m filas. */
  configurar(n, m) {
    this.n = n;
    this.m = m;
    this.lienzo.width = n;
    this.lienzo.height = m;
    this.lienzo.style.aspectRatio = `${n} / ${m}`;
    this.imagen = this.ctx.createImageData(n, m);
  }

  tabla(paleta) {
    if (!this.tablas.has(paleta)) this.tablas.set(paleta, tablaDeColor(paleta, NIVELES));
    return this.tablas.get(paleta);
  }

  /**
   * Pinta un fotograma. `valores`: un valor por casilla (NaN = vacía).
   * `semiancho`: por fila, media anchura en columnas de la franja con luz.
   * `colMediodia`: columna donde es mediodía.
   */
  dibujar(valores, semiancho, colMediodia, escala) {
    const { n, m } = this;
    if (!this.imagen || valores.length !== n * m) return;
    const px = this.imagen.data;
    const tabla = this.tabla(escala.paleta);
    const lnMin = escala.log ? Math.log(escala.min) : 0;
    const factor = escala.log
      ? (NIVELES - 1) / (Math.log(escala.max) - lnMin)
      : (NIVELES - 1) / (escala.max - escala.min);
    const mitad = n / 2;

    // Distancia de cada columna a la del mediodía.
    const dist = new Float32Array(n);
    for (let c = 0; c < n; c++) {
      let d = Math.abs(c - colMediodia);
      if (d > mitad) d = n - d;
      dist[c] = d;
    }

    let k = 0;
    let o = 0;
    for (let f = 0; f < m; f++) {
      const sa = semiancho[f];
      for (let c = 0; c < n; c++, k++, o += 4) {
        const dia = dist[c] < sa;
        const v = valores[k];
        let r, g, b;
        if (v !== v) {
          [r, g, b] = dia ? VACIO_DIA : VACIO_NOCHE;
        } else {
          let nivel = escala.log
            ? (v > 0 ? (Math.log(v) - lnMin) * factor : 0)
            : (v - escala.min) * factor;
          nivel = nivel < 0 ? 0 : nivel > NIVELES - 1 ? NIVELES - 1 : nivel | 0;
          const t = nivel * 4;
          r = tabla[t];
          g = tabla[t + 1];
          b = tabla[t + 2];
          if (!dia) {
            r = r * ATENUACION_NOCHE + VACIO_NOCHE[0] * (1 - ATENUACION_NOCHE);
            g = g * ATENUACION_NOCHE + VACIO_NOCHE[1] * (1 - ATENUACION_NOCHE);
            b = b * ATENUACION_NOCHE + VACIO_NOCHE[2] * (1 - ATENUACION_NOCHE);
          }
        }
        px[o] = r;
        px[o + 1] = g;
        px[o + 2] = b;
        px[o + 3] = 255;
      }
    }
    this.ctx.putImageData(this.imagen, 0, 0);
  }

  /** Casilla bajo un suceso de ratón: { fila, col, celda } o null. */
  casillaEn(suceso) {
    const r = this.lienzo.getBoundingClientRect();
    const col = Math.floor(((suceso.clientX - r.left) / r.width) * this.n);
    const fila = Math.floor(((suceso.clientY - r.top) / r.height) * this.m);
    if (col < 0 || col >= this.n || fila < 0 || fila >= this.m) return null;
    return { fila, col, celda: fila * this.n + col };
  }

  /** Dibuja la barra de la leyenda con la paleta de una escala. */
  dibujarLeyenda(lienzo, escala) {
    const ctx = lienzo.getContext('2d');
    const tabla = this.tabla(escala.paleta);
    const ancho = lienzo.width;
    const imagen = ctx.createImageData(ancho, lienzo.height);
    for (let y = 0; y < lienzo.height; y++) {
      for (let x = 0; x < ancho; x++) {
        const t = Math.floor((x / (ancho - 1)) * (NIVELES - 1)) * 4;
        const o = (y * ancho + x) * 4;
        imagen.data[o] = tabla[t];
        imagen.data[o + 1] = tabla[t + 1];
        imagen.data[o + 2] = tabla[t + 2];
        imagen.data[o + 3] = 255;
      }
    }
    ctx.putImageData(imagen, 0, 0);
  }
}
