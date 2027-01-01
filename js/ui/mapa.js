// Mapa del tablero: un píxel por casilla, con la noche sombreada.
// El cilindro se dibuja desplegado: norte arriba, la longitud da la vuelta.

import { tablaDeColor } from './paletas.js';
import { ESPECIES } from '../motor/mundo.js';
import { ESCALAS_CAPACIDADES } from './capacidades.js';
import { ESCALAS_RUTAS } from './rutas.js';
import { ESCALAS_PARASITOS } from './parasitos.js';
import { ESCALAS_UNIONES } from './uniones.js';
import { ESCALAS_LUZ } from './luz.js';
import { ESCALAS_SUELO } from './suelo.js';
import { ESCALAS_TRUEQUE } from './trueque.js';
import { ESCALAS_CARRONA } from './carrona.js';
import { ESCALAS_CUERPO } from './cuerpo.js';
import { ESCALAS_RECURSOS } from './recursos.js';

const NIVELES = 256;
const VACIO_DIA = [226, 223, 214];
const VACIO_NOCHE = [35, 38, 47];
// Barrera: marrón tierra con una trama de ajedrez muy suave, para no confundirla con vacío ni con colores de magnitud.
export const COLOR_BARRERA_DIA = [110, 74, 42];
export const COLOR_BARRERA_NOCHE = [66, 45, 28];
const TRAMA_BARRERA = 14;
const ATENUACION_NOCHE = 0.5; // los organismos de noche se oscurecen

/**
 * Escalas con las que se colorea cada magnitud. `log`: escala logarítmica.
 * La edad se mide en años; su máximo se fija al dibujar.
 */
/** Colores fijos de las especies (Okabe-Ito: distinguibles con daltonismo, sobre día y noche). */
export const COLORES_ESPECIES = ['#56B4E9', '#D55E00', '#009E73', '#E69F00', '#CC79A7'];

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
  fidelidad: { nombre: 'Fidelidad al rumbo (herederos)', min: 0, max: 1, log: false, paleta: 'secuencial' },
  distCria: { nombre: 'Distancia de nacimiento', min: 1, max: 100, log: true, paleta: 'secuencial' },
  testigoDistCria: { nombre: 'Testigo de la distancia de nacimiento', min: 1, max: 100, log: true, paleta: 'secuencial' },
  testigoFidelidad: { nombre: 'Testigo de la fidelidad (herederos)', min: 0, max: 1, log: false, paleta: 'secuencial' },
  edad: { nombre: 'Edad (días)', min: 0, max: 712, log: false, paleta: 'secuencial' },
  // Categórica: cada valor (0, 1, 2) es una especie con su color fijo.
  especie: { nombre: 'Especie', categorias: ESPECIES.map((nombre, i) => ({ nombre, color: COLORES_ESPECIES[i] })) },
  letras: { nombre: 'Letras del cromosoma', min: 4, max: 500, log: true, paleta: 'secuencial' },
  ...ESCALAS_CAPACIDADES,
  ...ESCALAS_RUTAS,
  ...ESCALAS_PARASITOS,
  ...ESCALAS_UNIONES,
  ...ESCALAS_LUZ,
  ...ESCALAS_SUELO,
  ...ESCALAS_TRUEQUE,
  ...ESCALAS_CARRONA,
  ...ESCALAS_CUERPO,
  ...ESCALAS_RECURSOS,
  // Cadena trófica: plantas en verde pálido, de fondo; herbívoros en fríos y carnívoros en
  // cálidos; los errantes de cada nivel, en el color más llamativo (amarillo y naranja).
  cadena: {
    nombre: 'Cadena trófica',
    categorias: [
      { nombre: 'Plantas', color: '#B9D4A6' },
      { nombre: 'Herbívoros errantes', color: '#F0E442' },
      { nombre: 'Herbívoros herederos', color: '#56B4E9' },
      { nombre: 'Herbívoros por tramos', color: '#0072B2' },
      { nombre: 'Herbívoros con giro', color: '#6A3D9A' },
      { nombre: 'Carnívoros errantes', color: '#E69F00' },
      { nombre: 'Carnívoros herederos', color: '#D55E00' },
      { nombre: 'Carnívoros por tramos', color: '#8B0000' },
      { nombre: 'Carnívoros con giro', color: '#CC79A7' },
    ],
  },
};

export class Mapa {
  constructor(lienzo) {
    this.lienzo = lienzo;
    this.ctx = lienzo.getContext('2d');
    this.n = 0;
    this.m = 0;
    this.imagen = null;
    this.tablas = new Map();
    // Color de cada casilla cuando está vacía y es de día (tres números por casilla), o null
    // para el de siempre. Lo pone la app cuando el tablero no es igual en todas partes.
    this.fondo = null;
  }

  /** Ajusta el lienzo a un tablero de n columnas por m filas. */
  configurar(n, m) {
    this.n = n;
    this.m = m;
    this.lienzo.width = n;
    this.lienzo.height = m;
    this.lienzo.style.aspectRatio = `${n} / ${m}`;
    // La hoja de estilos limita la altura del mapa a partir de su proporción.
    if (this.lienzo.parentElement) this.lienzo.parentElement.style.setProperty('--proporcion', String(n / m));
    this.imagen = this.ctx.createImageData(n, m);
  }

  /** Tabla RGBA con un color por categoría. */
  tablaCategorias(categorias) {
    const clave = categorias.map((c) => c.color).join('|');
    if (!this.tablas.has(clave)) {
      const tabla = new Uint8ClampedArray(categorias.length * 4);
      categorias.forEach((c, i) => {
        for (let k = 0; k < 3; k++) tabla[i * 4 + k] = parseInt(c.color.slice(1 + 2 * k, 3 + 2 * k), 16);
        tabla[i * 4 + 3] = 255;
      });
      this.tablas.set(clave, tabla);
    }
    return this.tablas.get(clave);
  }

  tabla(paleta) {
    if (!this.tablas.has(paleta)) this.tablas.set(paleta, tablaDeColor(paleta, NIVELES));
    return this.tablas.get(paleta);
  }

  /**
   * Pinta un fotograma. `valores`: un valor por casilla (NaN = vacía).
   * `semiancho`: por fila, media anchura en columnas de la franja con luz.
   * `colMediodia`: columna donde es mediodía.
   * `barreras`: mapa de barreras (1 = barrera), o null.
   */
  dibujar(valores, semiancho, colMediodia, escala, barreras = null) {
    const { n, m } = this;
    if (!this.imagen || valores.length !== n * m) return;
    const px = this.imagen.data;
    const categorias = escala.categorias;
    const tabla = categorias ? this.tablaCategorias(categorias) : this.tabla(escala.paleta);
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
        if (barreras && barreras[k] === 1) {
          [r, g, b] = dia ? COLOR_BARRERA_DIA : COLOR_BARRERA_NOCHE;
          const d = ((c + f) & 1) === 0 ? TRAMA_BARRERA : 0;
          r += d; g += d; b += d;
        } else if (v !== v) {
          [r, g, b] = dia ? VACIO_DIA : VACIO_NOCHE;
          if (dia && this.fondo !== null) { r = this.fondo[3 * k]; g = this.fondo[3 * k + 1]; b = this.fondo[3 * k + 2]; }
        } else {
          let nivel = categorias
            ? Math.round(v)
            : escala.log
            ? (v > 0 ? (Math.log(v) - lnMin) * factor : 0)
            : (v - escala.min) * factor;
          const tope = categorias ? categorias.length - 1 : NIVELES - 1;
          nivel = nivel < 0 ? 0 : nivel > tope ? tope : nivel | 0;
          const t = nivel * 4;
          r = tabla[t];
          g = tabla[t + 1];
          b = tabla[t + 2];
          if (escala.rgb || escala.colorDirecto) { r = (v >> 16) & 255; g = (v >> 8) & 255; b = v & 255; } // ver ESCALAS_CAPACIDADES y ESCALAS_RUTAS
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

  /**
   * Punto bajo un suceso de ratón en coordenadas de casilla con decimales (la casilla
   * de la columna c y la fila f está centrada en (c, f)), recortado al tablero.
   */
  puntoEn(suceso) {
    const r = this.lienzo.getBoundingClientRect();
    const x = ((suceso.clientX - r.left) / r.width) * this.n - 0.5;
    const y = ((suceso.clientY - r.top) / r.height) * this.m - 0.5;
    const acotar = (v, tope) => Math.min(tope - 0.5 - 1e-6, Math.max(-0.5, v));
    return [acotar(x, this.n), acotar(y, this.m)];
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
