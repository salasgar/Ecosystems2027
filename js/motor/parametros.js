// Tabla única de parámetros del experimento. De aquí salen los valores por
// defecto, la validación, los avisos y el panel de la interfaz.
//
// `cambio` dice qué hay que hacer si el parámetro se toca con la simulación en marcha:
//   'nada'       se lee en cada ciclo; basta con cambiarlo
//   'luz'        hay que recalcular la luz del día
//   'derivados'  hay que recalcular los valores derivados de cada organismo
//   'mortalidad' hay que volver a sortear el próximo ciclo candidato de cada organismo
//   'reiniciar'  solo se aplica al crear un mundo nuevo

export const GRUPOS = [
  { clave: 'tablero', nombre: 'Tablero y calendario' },
  { clave: 'energia', nombre: 'Energía' },
  { clave: 'movimiento', nombre: 'Desplazamiento' },
  { clave: 'reproduccion', nombre: 'Reproducción y mutación' },
  { clave: 'mortalidad', nombre: 'Mortalidad' },
  { clave: 'siembra', nombre: 'Población inicial' },
  { clave: 'cadena', nombre: 'Cadena trófica (experimento 4)' },
];

export const DEFINICIONES = [
  // --- Tablero y calendario
  { clave: 'columnas', grupo: 'tablero', nombre: 'Columnas (longitud)', defecto: 128, min: 8, max: 1024, entero: true, cambio: 'reiniciar',
    ayuda: 'La longitud da la vuelta: la última columna es vecina de la primera.' },
  { clave: 'filas', grupo: 'tablero', nombre: 'Filas (latitud)', defecto: 64, min: 8, max: 512, entero: true, cambio: 'reiniciar',
    ayuda: 'De polo a polo. La fila de arriba es la más al norte.' },
  { clave: 'ciclosPorDia', grupo: 'tablero', nombre: 'Ciclos de reloj por día', defecto: 100, min: 4, max: 10000, entero: true, cambio: 'luz',
    ayuda: 'Duración de un ciclo día-noche.' },
  { clave: 'diasPorAnio', grupo: 'tablero', nombre: 'Días por año', defecto: 356, min: 4, max: 10000, entero: true, cambio: 'luz',
    ayuda: 'Duración del año.' },
  { clave: 'inclinacion', grupo: 'tablero', nombre: 'Inclinación del eje (°)', defecto: 23.44, min: 0, max: 89, cambio: 'luz',
    ayuda: 'Con 0 no hay estaciones. Los círculos polares quedan a 90° menos este valor.' },

  // --- Energía
  { clave: 'modoLuz', grupo: 'energia', nombre: 'Luz', defecto: 'binaria', cambio: 'luz',
    opciones: [['binaria', 'Todo o nada'], ['elevacion', 'Según la altura del sol'], ['uniforme', 'Uniforme: sin día ni noche']],
    ayuda: 'Todo o nada: cada ciclo con luz da la misma energía. Según la altura del sol: más energía a mediodía y cerca del trópico. Uniforme: g/2 en cada ciclo y en cada casilla, lo mismo al día que en el ecuador con todo o nada; sin noche ni estaciones.' },
  { clave: 'ganancia', grupo: 'energia', nombre: 'Energía por ciclo de luz (g)', defecto: 2.4, min: 0, max: 1000, cambio: 'nada',
    ayuda: 'Con luz todo o nada, cada latitud tiene luz la mitad del año: un sedentario necesita g/2 mayor que su gasto por ciclo.' },
  { clave: 'mantenimiento', grupo: 'energia', nombre: 'Gasto por seguir vivo', defecto: 1, min: 0, max: 1000, cambio: 'derivados',
    ayuda: 'Unidades de energía por ciclo de reloj.' },
  { clave: 'costeCapacidad', grupo: 'energia', nombre: 'Gasto por unidad de capacidad (b)', defecto: 2e-5, min: 0, max: 10, cambio: 'derivados',
    ayuda: 'Gasto extra por ciclo, proporcional a la capacidad de almacenamiento.' },

  // --- Desplazamiento
  { clave: 'costeMovimiento', grupo: 'movimiento', nombre: 'Coste del salto (k)', defecto: 5e-4, min: 0, max: 1000, cambio: 'derivados',
    ayuda: 'Cada salto cuesta k · peso^β · velocidad^α (α = 3 y β = 2 si no se cambian).' },
  { clave: 'expVelocidad', grupo: 'movimiento', nombre: 'Exponente de la velocidad en el coste (α)', defecto: 3, min: 0.5, max: 6, cambio: 'derivados',
    ayuda: 'Con α > 1 hay una velocidad óptima intermedia; con α = 1 el coste por casilla recorrida no depende de la velocidad.' },
  { clave: 'expPeso', grupo: 'movimiento', nombre: 'Exponente del peso en el coste (β)', defecto: 2, min: 0, max: 4, cambio: 'nada',
    ayuda: 'Cuánto castiga el peso al moverse.' },
  { clave: 'rebotePolos', grupo: 'movimiento', nombre: 'Rebote en los polos', defecto: 'no', cambio: 'nada',
    opciones: [['no', 'No: se quedan pegados'], ['si', 'Sí: el rumbo se refleja']],
    ayuda: 'Para los que tienen rumbo. Si el paso se sale por un polo, se invierte la componente norte-sur del rumbo y lo da con el rumbo nuevo.' },
  { clave: 'pesoCapacidad', grupo: 'movimiento', nombre: 'Peso por unidad de capacidad (a)', defecto: 0.1, min: 0, max: 1000, cambio: 'derivados',
    ayuda: 'peso = energía + a · capacidad + c.' },
  { clave: 'pesoBase', grupo: 'movimiento', nombre: 'Peso base (c)', defecto: 10, min: 0, max: 1e6, cambio: 'derivados',
    ayuda: 'peso = energía + a · capacidad + c.' },

  // --- Reproducción y mutación
  { clave: 'costeCriaFijo', grupo: 'reproduccion', nombre: 'Coste fijo de reproducirse', defecto: 30, min: 0, max: 1e6, cambio: 'nada',
    ayuda: 'Se paga además de la reserva que recibe la cría.' },
  { clave: 'costeCriaProporcional', grupo: 'reproduccion', nombre: 'Coste proporcional a la reserva dada', defecto: 0.1, min: 0, max: 100, cambio: 'nada',
    ayuda: 'Coste total = reserva dada + fijo + proporcional · reserva dada.' },
  { clave: 'radioCria', grupo: 'reproduccion', nombre: 'Radio de nacimiento (casillas)', defecto: 1, min: 1, max: 50, entero: true, cambio: 'nada',
    ayuda: 'La cría nace en una casilla libre a esta distancia como mucho. Con 1 son las 8 vecinas.' },
  { clave: 'sigmaVelocidad', grupo: 'reproduccion', nombre: 'Mutación de la velocidad (σ)', defecto: 0.03, min: 0, max: 10, cambio: 'nada',
    ayuda: 'Se suma una normal de esta desviación; si sale negativa, queda en 0. El gen testigo muta igual.' },
  { clave: 'sigmaFidelidad', grupo: 'reproduccion', nombre: 'Mutación de la fidelidad al rumbo (σ)', defecto: 0.03, min: 0, max: 1, cambio: 'nada',
    ayuda: 'Solo en los herederos. Se suma una normal de esta desviación; lo que se salga de 0 o de 1 rebota hacia dentro.' },
  { clave: 'sigmaLog', grupo: 'reproduccion', nombre: 'Mutación de los otros genes (σ logarítmica)', defecto: 0.1, min: 0, max: 5, cambio: 'nada',
    ayuda: 'Capacidad, umbral y reserva al nacer se multiplican por e elevado a una normal de esta desviación.' },

  // --- Mortalidad
  { clave: 'mortalidad', grupo: 'mortalidad', nombre: 'Muerte al azar por vecino (μ)', defecto: 3.5e-6, min: 0, max: 0.1, cambio: 'mortalidad',
    ayuda: 'Probabilidad de morir en cada ciclo = μ · número de casillas ocupadas de las 8 de alrededor. Aislado, no muere por azar.' },

  // --- Población inicial
  { clave: 'densidadInicial', grupo: 'siembra', nombre: 'Casillas ocupadas al empezar', defecto: 0.3, min: 0, max: 1, cambio: 'reiniciar',
    ayuda: 'Fracción del tablero.' },
  { clave: 'fraccionConRumbo', grupo: 'siembra', nombre: 'Organismos con rumbo al empezar', defecto: 0.33, min: 0, max: 1, cambio: 'reiniciar',
    ayuda: 'Fracción de la población inicial que es de la especie con rumbo. Los que no son de esta ni de los herederos son errantes.' },
  { clave: 'fraccionHerederos', grupo: 'siembra', nombre: 'Herederos del rumbo al empezar', defecto: 0.33, min: 0, max: 1, cambio: 'reiniciar',
    ayuda: 'Fracción de la población inicial que es de la especie que puede heredar el rumbo. Con las dos fracciones a 0 solo hay errantes: es el experimento 1.' },
  { clave: 'diaInicial', grupo: 'siembra', nombre: 'Día del año al empezar', defecto: 0, min: 0, max: 10000, entero: true, cambio: 'reiniciar',
    ayuda: 'El día 0 es el equinoccio de marzo.' },
  { clave: 'velocidadInicialMin', grupo: 'siembra', nombre: 'Velocidad: mínimo', defecto: 0, min: 0, max: 100, cambio: 'reiniciar' },
  { clave: 'velocidadInicialMax', grupo: 'siembra', nombre: 'Velocidad: máximo', defecto: 0.5, min: 0, max: 100, cambio: 'reiniciar' },
  { clave: 'capacidadInicialMin', grupo: 'siembra', nombre: 'Capacidad: mínimo', defecto: 80, min: 1e-3, max: 1e9, cambio: 'reiniciar' },
  { clave: 'capacidadInicialMax', grupo: 'siembra', nombre: 'Capacidad: máximo', defecto: 3000, min: 1e-3, max: 1e9, cambio: 'reiniciar' },
  { clave: 'umbralInicialMin', grupo: 'siembra', nombre: 'Umbral de reproducción: mínimo', defecto: 80, min: 1e-3, max: 1e9, cambio: 'reiniciar' },
  { clave: 'umbralInicialMax', grupo: 'siembra', nombre: 'Umbral de reproducción: máximo', defecto: 400, min: 1e-3, max: 1e9, cambio: 'reiniciar' },
  { clave: 'reservaInicialMin', grupo: 'siembra', nombre: 'Reserva al nacer: mínimo', defecto: 30, min: 1e-3, max: 1e9, cambio: 'reiniciar' },
  { clave: 'reservaInicialMax', grupo: 'siembra', nombre: 'Reserva al nacer: máximo', defecto: 150, min: 1e-3, max: 1e9, cambio: 'reiniciar' },
  { clave: 'fidelidadInicialMin', grupo: 'siembra', nombre: 'Fidelidad al rumbo: mínimo', defecto: 0, min: 0, max: 1, cambio: 'reiniciar' },
  { clave: 'fidelidadInicialMax', grupo: 'siembra', nombre: 'Fidelidad al rumbo: máximo', defecto: 1, min: 0, max: 1, cambio: 'reiniciar' },
  // --- Cadena trófica (experimento 4). Con «No», nada de esto se usa.
  { clave: 'cadenaTrofica', grupo: 'cadena', nombre: 'Plantas, herbívoros y carnívoros', defecto: 'no', cambio: 'reiniciar',
    opciones: [['no', 'No: todos son autótrofos'], ['si', 'Sí']],
    ayuda: 'Con «Sí», los organismos sembrados con la densidad inicial son plantas (no se mueven y lanzan semillas) y se añaden herbívoros y carnívoros en una segunda capa. El mantenimiento y el peso base de arriba son los de las plantas.' },
  { clave: 'costeSemilla', grupo: 'cadena', nombre: 'Plantas: coste de lanzar la semilla (c)', defecto: 1, min: 0, max: 1e6, cambio: 'nada',
    ayuda: 'Cada semilla cuesta, además de lo de una cría, c · d^k, con d la distancia. Se paga aunque la semilla se pierda.' },
  { clave: 'expSemilla', grupo: 'cadena', nombre: 'Plantas: exponente de la distancia (k)', defecto: 2, min: 0, max: 6, cambio: 'nada',
    ayuda: 'Con k < 1 lanzar lejos sale relativamente barato; con k > 1, cada vez más caro.' },
  { clave: 'mantenimientoHerbivoro', grupo: 'cadena', nombre: 'Herbívoros: gasto por seguir vivo', defecto: 1, min: 0, max: 1000, cambio: 'derivados' },
  { clave: 'pesoBaseHerbivoro', grupo: 'cadena', nombre: 'Herbívoros: peso base', defecto: 10, min: 0, max: 1e6, cambio: 'derivados' },
  { clave: 'eficienciaHerbivoro', grupo: 'cadena', nombre: 'Herbívoros: fracción aprovechada de la planta', defecto: 0.5, min: 0, max: 1, cambio: 'nada',
    ayuda: 'Al comerse una planta gana esta fracción de la energía de la planta, sin pasar de su capacidad.' },
  { clave: 'mantenimientoCarnivoro', grupo: 'cadena', nombre: 'Carnívoros: gasto por seguir vivo', defecto: 1, min: 0, max: 1000, cambio: 'derivados' },
  { clave: 'pesoBaseCarnivoro', grupo: 'cadena', nombre: 'Carnívoros: peso base', defecto: 10, min: 0, max: 1e6, cambio: 'derivados' },
  { clave: 'eficienciaCarnivoro', grupo: 'cadena', nombre: 'Carnívoros: fracción aprovechada de la presa', defecto: 0.8, min: 0, max: 1, cambio: 'nada' },
  { clave: 'pesoMusculo', grupo: 'cadena', nombre: 'Carnívoros: peso por unidad de fuerza', defecto: 20, min: 0, max: 1e6, cambio: 'derivados',
    ayuda: 'peso = energía + a · capacidad + peso base + este valor · fuerza.' },
  { clave: 'costeAtaque', grupo: 'cadena', nombre: 'Carnívoros: coste de cada intento de caza', defecto: 1, min: 0, max: 1e6, cambio: 'nada',
    ayuda: 'Se paga en cada intento, con éxito o sin él. La probabilidad de éxito es F/(1+F), con F la fuerza.' },
  { clave: 'sigmaFuerza', grupo: 'cadena', nombre: 'Carnívoros: mutación de la fuerza (σ)', defecto: 0.1, min: 0, max: 10, cambio: 'nada',
    ayuda: 'Se suma una normal de esta desviación; si sale negativa, queda en 0.' },
  { clave: 'densidadHerbivoros', grupo: 'cadena', nombre: 'Herbívoros al empezar', defecto: 0.02, min: 0, max: 1, cambio: 'reiniciar',
    ayuda: 'Fracción de las casillas. Pocos: si se sueltan muchos sobre un campo lleno de plantas, la población explota y se hunde.' },
  { clave: 'densidadCarnivoros', grupo: 'cadena', nombre: 'Carnívoros al empezar', defecto: 0, min: 0, max: 1, cambio: 'reiniciar',
    ayuda: 'Fracción de las casillas que quedan libres en la capa animal. También se pueden añadir con la simulación en marcha.' },
  { clave: 'fraccionHerederosAnimales', grupo: 'cadena', nombre: 'Herederos entre los animales al empezar', defecto: 0.5, min: 0, max: 1, cambio: 'reiniciar',
    ayuda: 'Herederos: rumbo fijo, que heredan con probabilidad igual a su fidelidad. Vale para herbívoros y carnívoros.' },
  { clave: 'fraccionTramosAnimales', grupo: 'cadena', nombre: 'Animales «por tramos» al empezar', defecto: 0, min: 0, max: 1, cambio: 'reiniciar',
    ayuda: 'Siguen un rumbo al azar durante n ciclos (n es el gen «tramo») y luego sortean otro.' },
  { clave: 'fraccionGiroAnimales', grupo: 'cadena', nombre: 'Animales «con giro» al empezar', defecto: 0, min: 0, max: 1, cambio: 'reiniciar',
    ayuda: 'Su rumbo gira en cada ciclo un ángulo normal de desviación igual a su gen «giro». El resto de los animales son errantes.' },
  { clave: 'sigmaGiro', grupo: 'cadena', nombre: 'Animales: mutación del giro (σ)', defecto: 0.02, min: 0, max: 10, cambio: 'nada',
    ayuda: 'Se suma una normal de esta desviación; si sale negativo, queda en 0. El tramo muta como la capacidad (σ logarítmica).' },
  { clave: 'distanciaInicialMin', grupo: 'cadena', nombre: 'Plantas: distancia de la semilla, mínimo', defecto: 1, min: 0, max: 1000, cambio: 'reiniciar' },
  { clave: 'distanciaInicialMax', grupo: 'cadena', nombre: 'Plantas: distancia de la semilla, máximo', defecto: 8, min: 0, max: 1000, cambio: 'reiniciar' },
  { clave: 'velocidadAnimalInicialMin', grupo: 'cadena', nombre: 'Animales: velocidad, mínimo', defecto: 0, min: 0, max: 100, cambio: 'reiniciar' },
  { clave: 'velocidadAnimalInicialMax', grupo: 'cadena', nombre: 'Animales: velocidad, máximo', defecto: 1, min: 0, max: 100, cambio: 'reiniciar' },
  { clave: 'tramoInicialMin', grupo: 'cadena', nombre: 'Animales: tramo (ciclos), mínimo', defecto: 10, min: 1, max: 1e7, cambio: 'reiniciar' },
  { clave: 'tramoInicialMax', grupo: 'cadena', nombre: 'Animales: tramo (ciclos), máximo', defecto: 1000, min: 1, max: 1e7, cambio: 'reiniciar' },
  { clave: 'giroInicialMin', grupo: 'cadena', nombre: 'Animales: giro (radianes por ciclo), mínimo', defecto: 0, min: 0, max: 10, cambio: 'reiniciar' },
  { clave: 'giroInicialMax', grupo: 'cadena', nombre: 'Animales: giro (radianes por ciclo), máximo', defecto: 0.5, min: 0, max: 10, cambio: 'reiniciar' },
  { clave: 'capacidadAnimalInicialMin', grupo: 'cadena', nombre: 'Animales: capacidad, mínimo', defecto: 80, min: 1e-3, max: 1e9, cambio: 'reiniciar' },
  { clave: 'capacidadAnimalInicialMax', grupo: 'cadena', nombre: 'Animales: capacidad, máximo', defecto: 3000, min: 1e-3, max: 1e9, cambio: 'reiniciar' },
  { clave: 'umbralAnimalInicialMin', grupo: 'cadena', nombre: 'Animales: umbral de reproducción, mínimo', defecto: 80, min: 1e-3, max: 1e9, cambio: 'reiniciar' },
  { clave: 'umbralAnimalInicialMax', grupo: 'cadena', nombre: 'Animales: umbral de reproducción, máximo', defecto: 400, min: 1e-3, max: 1e9, cambio: 'reiniciar' },
  { clave: 'reservaAnimalInicialMin', grupo: 'cadena', nombre: 'Animales: reserva al nacer, mínimo', defecto: 30, min: 1e-3, max: 1e9, cambio: 'reiniciar' },
  { clave: 'reservaAnimalInicialMax', grupo: 'cadena', nombre: 'Animales: reserva al nacer, máximo', defecto: 150, min: 1e-3, max: 1e9, cambio: 'reiniciar' },
  { clave: 'fuerzaInicialMin', grupo: 'cadena', nombre: 'Carnívoros: fuerza, mínimo', defecto: 0, min: 0, max: 1000, cambio: 'reiniciar' },
  { clave: 'fuerzaInicialMax', grupo: 'cadena', nombre: 'Carnívoros: fuerza, máximo', defecto: 3, min: 0, max: 1000, cambio: 'reiniciar' },
  { clave: 'diasArranque', grupo: 'cadena', nombre: 'Arranque: días con reposición', defecto: 0, min: 0, max: 100000, entero: true, cambio: 'reiniciar',
    ayuda: 'Durante estos días, al empezar cada día, cada especie de animal (nivel y modalidad de movimiento) que tenga menos individuos que el mínimo de abajo se repone hasta ese mínimo, con genes nuevos de los rangos iniciales. Cuenta desde la siembra (desde que se introducen, para los añadidos en marcha). Con 0, no se repone nunca.' },
  { clave: 'minimoArranque', grupo: 'cadena', nombre: 'Arranque: mínimo de cada especie de animal', defecto: 10, min: 0, max: 100000, entero: true, cambio: 'nada',
    ayuda: 'Hasta cuántos individuos se repone, durante el arranque, una especie de animal que se haya quedado por debajo.' },
];

const POR_CLAVE = new Map(DEFINICIONES.map((d) => [d.clave, d]));

/** Definición de un parámetro por su clave. */
export function definicion(clave) {
  return POR_CLAVE.get(clave);
}

/** Objeto con todos los parámetros en su valor por defecto. */
export function porDefecto() {
  const p = {};
  for (const d of DEFINICIONES) p[d.clave] = d.defecto;
  return p;
}

/** Valor válido más cercano para un parámetro (o su valor por defecto). */
export function valorValido(clave, valor) {
  const d = POR_CLAVE.get(clave);
  if (!d) return undefined;
  if (d.opciones) {
    return d.opciones.some(([v]) => v === valor) ? valor : d.defecto;
  }
  let v = Number(valor);
  if (!Number.isFinite(v)) return d.defecto;
  if (d.entero) v = Math.round(v);
  if (v < d.min) v = d.min;
  if (v > d.max) v = d.max;
  return v;
}

/**
 * Devuelve una copia completa y válida: lo que falta se rellena con el valor por
 * defecto, lo que sobra se descarta y lo que se sale del rango se recorta.
 */
export function validar(entrada = {}) {
  const p = {};
  for (const d of DEFINICIONES) {
    p[d.clave] = d.clave in entrada ? valorValido(d.clave, entrada[d.clave]) : d.defecto;
  }
  for (const gen of ['velocidad', 'capacidad', 'umbral', 'reserva', 'fidelidad', 'distancia', 'velocidadAnimal', 'fuerza', 'tramo', 'giro',
    'capacidadAnimal', 'umbralAnimal', 'reservaAnimal']) {
    const a = `${gen}InicialMin`;
    const b = `${gen}InicialMax`;
    if (p[a] > p[b]) [p[a], p[b]] = [p[b], p[a]];
  }
  // Las dos fracciones no pueden sumar más de 1: cede la de los herederos.
  if (p.fraccionConRumbo + p.fraccionHerederos > 1) p.fraccionHerederos = 1 - p.fraccionConRumbo;
  // Lo mismo entre los animales: ceden las últimas.
  if (p.fraccionHerederosAnimales + p.fraccionTramosAnimales > 1) p.fraccionTramosAnimales = 1 - p.fraccionHerederosAnimales;
  if (p.fraccionHerederosAnimales + p.fraccionTramosAnimales + p.fraccionGiroAnimales > 1) {
    p.fraccionGiroAnimales = 1 - p.fraccionHerederosAnimales - p.fraccionTramosAnimales;
  }
  p.diaInicial = p.diaInicial % p.diasPorAnio;
  return p;
}

/** Avisos sobre combinaciones de parámetros que suelen acabar mal. */
export function avisos(p) {
  const lista = [];
  const noche = p.ciclosPorDia / 2;
  const gastoMin = p.mantenimiento + p.costeCapacidad * p.capacidadInicialMin;
  if (p.modoLuz !== 'elevacion' && p.ganancia <= 2 * p.mantenimiento) {
    lista.push('Con g ≤ 2 × el gasto por seguir vivo, ningún organismo inmóvil cubre su año: solo aguantan los que siguen al verano.');
  }
  if (p.capacidadInicialMax < noche * gastoMin) {
    lista.push(`Ninguna capacidad inicial alcanza para pasar una noche en el ecuador (hacen falta unas ${Math.ceil(noche * gastoMin)} unidades).`);
  }
  const costeMin = p.reservaInicialMin * (1 + p.costeCriaProporcional) + p.costeCriaFijo;
  if (costeMin > p.capacidadInicialMax) {
    lista.push('Reproducirse cuesta más que la mayor capacidad inicial: la población inicial es estéril.');
  }
  if (p.umbralInicialMin > p.capacidadInicialMax) {
    lista.push('El umbral de reproducción mínimo supera la mayor capacidad inicial: la población inicial es estéril.');
  }
  if (p.costeCapacidad > 0 && p.modoLuz === 'binaria') {
    const cMax = (p.ganancia / 2 - p.mantenimiento) / p.costeCapacidad;
    if (cMax > 0 && cMax < noche) {
      lista.push('El gasto por capacidad es tan alto que no se puede mantener ni la reserva de una noche.');
    }
  }
  if (p.mortalidad === 0) {
    lista.push('Sin muerte al azar, donde nunca falta la luz el tablero se llena y deja de haber nacimientos.');
  }
  return lista;
}
