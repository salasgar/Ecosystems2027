// Herramienta de dibujo de barreras sobre el mapa: a mano alzada, línea recta o borrar.
// Pinta con eventos de puntero (ratón, trackpad y pantalla táctil). Las casillas las calcula
// el motor (casillasDeTrazo); aquí solo se recogen los puntos y se avisa de lo que hay que aplicar.

import { casillasDeTrazo } from '../motor/barreras.js';

export const HERRAMIENTAS = ['ninguna', 'mano', 'recta', 'borrar'];

export class Pincel {
  /**
   * `mapa`: el Mapa de la interfaz. `previa`: lienzo transparente encima del mapa.
   * `alAplicar(celdas, valor)`: recibe las casillas que hay que poner (1) o quitar (0).
   */
  constructor(mapa, previa, alAplicar) {
    this.mapa = mapa;
    this.previa = previa;
    this.ctx = previa.getContext('2d');
    this.alAplicar = alAplicar;
    this.herramienta = 'ninguna';
    this.grosor = 3;
    this.activo = false;
    this.ultimo = null;      // último punto ya enviado (a mano alzada)
    this.pendientes = [];    // puntos recogidos y aún no enviados
    this.inicio = null;      // origen de la línea recta
    this.fin = null;
    this.programado = false;
    const l = mapa.lienzo;
    l.addEventListener('pointerdown', (s) => this.bajar(s));
    l.addEventListener('pointermove', (s) => this.mover(s));
    l.addEventListener('pointerup', (s) => this.soltar(s));
    l.addEventListener('pointercancel', () => this.cancelar());
    window.addEventListener('keydown', (s) => { if (s.key === 'Escape') this.cancelar(); });
    l.style.touchAction = 'auto';
  }

  get dibuja() { return this.herramienta !== 'ninguna'; }
  get valor() { return this.herramienta === 'borrar' ? 0 : 1; }

  poner(herramienta) {
    this.cancelar();
    this.herramienta = HERRAMIENTAS.includes(herramienta) ? herramienta : 'ninguna';
    this.mapa.lienzo.style.touchAction = this.dibuja ? 'none' : 'auto';
  }

  /** Ajusta el lienzo de la vista previa al tablero. */
  configurar(n, m) {
    this.previa.width = n;
    this.previa.height = m;
    this.previa.style.aspectRatio = `${n} / ${m}`;
    this.cancelar();
  }

  bajar(s) {
    if (!this.dibuja || this.activo || s.button !== 0 || !this.mapa.n) return;
    s.preventDefault();
    this.mapa.lienzo.setPointerCapture(s.pointerId);
    this.activo = true;
    const p = this.mapa.puntoEn(s);
    if (this.herramienta === 'recta') {
      this.inicio = p;
      this.fin = p;
      this.programar();
    } else {
      this.ultimo = null;
      this.pendientes = [p];
      this.programar();
    }
  }

  mover(s) {
    if (!this.activo) return;
    const sucesos = s.getCoalescedEvents ? s.getCoalescedEvents() : [];
    const lista = sucesos.length > 0 ? sucesos : [s];
    if (this.herramienta === 'recta') {
      this.fin = this.mapa.puntoEn(lista[lista.length - 1]);
    } else {
      for (const e of lista) this.pendientes.push(this.mapa.puntoEn(e));
    }
    this.programar();
  }

  soltar(s) {
    if (!this.activo) return;
    if (this.herramienta === 'recta') {
      this.fin = this.mapa.puntoEn(s);
      this.enviar(casillasDeTrazo(this.mapa.n, this.mapa.m, [this.inicio, this.fin], this.grosor));
    } else {
      this.vaciar();
    }
    this.terminar();
  }

  cancelar() {
    if (!this.activo) return;
    this.terminar();
  }

  terminar() {
    this.activo = false;
    this.inicio = null;
    this.fin = null;
    this.ultimo = null;
    this.pendientes = [];
    this.limpiarPrevia();
  }

  enviar(celdas) {
    if (celdas.length > 0) this.alAplicar(celdas, this.valor);
  }

  /** Manda las casillas de los puntos recogidos desde el último envío. */
  vaciar() {
    if (this.pendientes.length === 0) return;
    const puntos = this.ultimo ? [this.ultimo, ...this.pendientes] : this.pendientes;
    this.ultimo = this.pendientes[this.pendientes.length - 1];
    this.pendientes = [];
    this.enviar(casillasDeTrazo(this.mapa.n, this.mapa.m, puntos, this.grosor));
  }

  programar() {
    if (this.programado) return;
    this.programado = true;
    requestAnimationFrame(() => {
      this.programado = false;
      if (!this.activo) return;
      if (this.herramienta === 'recta') this.pintarPrevia();
      else this.vaciar();
    });
  }

  limpiarPrevia() {
    this.ctx.clearRect(0, 0, this.previa.width, this.previa.height);
  }

  pintarPrevia() {
    const { n, m } = this.mapa;
    this.limpiarPrevia();
    const celdas = casillasDeTrazo(n, m, [this.inicio, this.fin], this.grosor);
    const imagen = this.ctx.createImageData(n, m);
    for (const c of celdas) {
      const o = 4 * c;
      imagen.data[o] = 255; imagen.data[o + 1] = 255; imagen.data[o + 2] = 255; imagen.data[o + 3] = 170;
    }
    this.ctx.putImageData(imagen, 0, 0);
  }
}
