// Series temporales de memoria acotada, con varios canales por instante.
// Los datos van por columnas: datos[j * canales + k] es el canal k del punto j.
// NaN significa «sin dato» y no cuenta en los promedios.

/**
 * Serie de capacidad fija para simulaciones de duración indefinida: cuando se
 * llena, promedia los puntos por parejas y a partir de ahí cada punto resume el
 * doble de muestras. Así siempre cubre toda la historia.
 */
export class SerieDiezmada {
  constructor(canales, capacidad = 1024) {
    this.canales = canales;
    this.capacidad = capacidad - (capacidad % 2);
    this.datos = new Float32Array(this.capacidad * canales);
    this.longitud = 0;   // puntos guardados
    this.paso = 1;       // muestras que resume cada punto
    this.suma = new Float64Array(canales);
    this.cuenta = new Int32Array(canales);
    this.pendientes = 0; // muestras acumuladas para el punto siguiente
  }

  /** Añade una muestra (un valor por canal). */
  agregar(muestra) {
    const k = this.canales;
    for (let c = 0; c < k; c++) {
      const v = muestra[c];
      if (v === v) { this.suma[c] += v; this.cuenta[c]++; }
    }
    this.pendientes++;
    // Si no cabe otro punto, se resume lo guardado; el paso se duplica y lo
    // pendiente tiene que esperar a completar un punto del paso nuevo.
    if (this.pendientes >= this.paso && this.longitud === this.capacidad) this.diezmar();
    if (this.pendientes < this.paso) return;
    const base = this.longitud * k;
    for (let c = 0; c < k; c++) {
      this.datos[base + c] = this.cuenta[c] > 0 ? this.suma[c] / this.cuenta[c] : NaN;
      this.suma[c] = 0;
      this.cuenta[c] = 0;
    }
    this.longitud++;
    this.pendientes = 0;
  }

  /** Promedia los puntos de dos en dos y duplica el paso. */
  diezmar() {
    const k = this.canales;
    const d = this.datos;
    const mitad = this.longitud >> 1;
    for (let j = 0; j < mitad; j++) {
      const a = 2 * j * k;
      const b = a + k;
      const destino = j * k;
      for (let c = 0; c < k; c++) {
        const va = d[a + c];
        const vb = d[b + c];
        d[destino + c] = va !== va ? vb : vb !== vb ? va : (va + vb) / 2;
      }
    }
    this.longitud = mitad;
    this.paso *= 2;
  }

  /** Copia de los puntos guardados, lista para enviar a otro hilo. */
  copia() {
    return {
      canales: this.canales,
      longitud: this.longitud,
      paso: this.paso,
      datos: this.datos.slice(0, this.longitud * this.canales),
    };
  }

  /** Estado completo, para guardar la simulación. */
  estado() {
    return {
      canales: this.canales, capacidad: this.capacidad, longitud: this.longitud,
      paso: this.paso, pendientes: this.pendientes,
      datos: this.datos.slice(0, this.longitud * this.canales),
      suma: this.suma.slice(), cuenta: this.cuenta.slice(),
    };
  }

  /**
   * Reconstruye la serie. Con `canales` mayor que el del estado (un archivo
   * guardado antes de que se añadieran canales al final), los canales nuevos
   * quedan sin dato en lo ya guardado.
   */
  static deEstado(e, canales = e.canales) {
    const s = new SerieDiezmada(canales, e.capacidad);
    if (canales === e.canales) {
      s.datos.set(e.datos);
      s.suma.set(e.suma);
      s.cuenta.set(e.cuenta);
    } else {
      if (canales < e.canales) throw new Error('La serie guardada tiene más canales de los que se esperan.');
      s.datos.fill(NaN);
      for (let j = 0; j < e.longitud; j++) {
        for (let c = 0; c < e.canales; c++) s.datos[j * canales + c] = e.datos[j * e.canales + c];
      }
      s.suma.set(e.suma);
      s.cuenta.set(e.cuenta);
    }
    s.longitud = e.longitud;
    s.paso = e.paso;
    s.pendientes = e.pendientes;
    return s;
  }

  /** Serie sin ningún dato pero con la misma longitud y el mismo paso que el estado `e`. */
  static sinDatosComo(e, canales) {
    const s = new SerieDiezmada(canales, e.capacidad);
    s.datos.fill(NaN);
    s.longitud = e.longitud;
    s.paso = e.paso;
    s.pendientes = e.pendientes;
    return s;
  }
}

/** Serie que conserva solo las últimas `capacidad` muestras, sin resumir. */
export class SerieReciente {
  constructor(canales, capacidad) {
    this.canales = canales;
    this.capacidad = capacidad;
    this.datos = new Float32Array(capacidad * canales);
    this.longitud = 0;
    this.inicio = 0; // posición de la muestra más antigua
  }

  agregar(muestra) {
    const k = this.canales;
    let pos;
    if (this.longitud < this.capacidad) {
      pos = (this.inicio + this.longitud) % this.capacidad;
      this.longitud++;
    } else {
      pos = this.inicio;
      this.inicio = (this.inicio + 1) % this.capacidad;
    }
    const base = pos * k;
    for (let c = 0; c < k; c++) this.datos[base + c] = muestra[c];
  }

  /** Copia ordenada de la más antigua a la más reciente. */
  copia() {
    const k = this.canales;
    const datos = new Float32Array(this.longitud * k);
    const hastaElFinal = Math.min(this.longitud, this.capacidad - this.inicio);
    datos.set(this.datos.subarray(this.inicio * k, (this.inicio + hastaElFinal) * k), 0);
    if (hastaElFinal < this.longitud) {
      datos.set(this.datos.subarray(0, (this.longitud - hastaElFinal) * k), hastaElFinal * k);
    }
    return { canales: k, longitud: this.longitud, paso: 1, datos };
  }

  estado() {
    return { canales: this.canales, capacidad: this.capacidad, datos: this.copia().datos };
  }

  static deEstado(e) {
    const s = new SerieReciente(e.canales, e.capacidad);
    s.datos.set(e.datos);
    s.longitud = e.datos.length / e.canales;
    return s;
  }

  /** Serie sin ningún dato pero con la misma longitud que el estado `e`. */
  static sinDatosComo(e) {
    const s = new SerieReciente(e.canales, e.capacidad);
    s.datos.fill(NaN);
    s.longitud = e.datos.length / e.canales;
    return s;
  }
}
