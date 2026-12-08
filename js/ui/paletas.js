// Paletas de color para gráficas y para el mapa del tablero.
// Las secuenciales son aproximaciones por tramos (interpolación lineal en sRGB)
// de viridis, cividis y magma, que son perceptualmente uniformes.
// La divergente va de azul a rojo con un centro gris neutro.

// Cada paleta: lista de paradas [r, g, b] equiespaciadas en t ∈ [0, 1].
const PARADAS = {
  // viridis: válida sobre fondo claro y oscuro (ni el extremo oscuro ni el claro desaparecen del todo)
  secuencial: [
    [68, 1, 84], [72, 35, 116], [64, 67, 135], [52, 94, 141], [41, 120, 142],
    [32, 144, 140], [34, 167, 132], [68, 190, 112], [121, 209, 81], [189, 222, 38], [253, 231, 37],
  ],
  // cividis: azul oscuro → amarillo; segunda magnitud, legible con daltonismo
  secuencialFria: [
    [0, 32, 77], [0, 50, 111], [43, 70, 108], [78, 91, 108], [107, 108, 113],
    [133, 128, 119], [160, 150, 119], [190, 173, 111], [221, 198, 93], [255, 233, 69],
  ],
  // magma: negro → púrpura → naranja → crema
  secuencialCalida: [
    [0, 0, 4], [28, 16, 68], [59, 15, 112], [100, 26, 128], [140, 41, 129],
    [183, 55, 121], [222, 73, 104], [247, 112, 92], [254, 159, 109], [254, 205, 144], [252, 253, 191],
  ],
  // divergente: azul ← gris neutro → rojo (centro en t = 0,5)
  divergente: [
    [23, 87, 172], [132, 185, 243], [239, 239, 239], [238, 138, 130], [179, 38, 44],
  ],
};

/** Nombres de paletas disponibles. Cada valor es el tipo de la paleta. */
export const PALETAS = {
  secuencial: 'secuencial',
  secuencialFria: 'secuencial',
  secuencialCalida: 'secuencial',
  divergente: 'divergente',
};

/** Colores categóricos (series), en orden fijo; pasos para fondo claro y para fondo oscuro. */
const CATEGORICOS_CLARO = ['#257de0', '#f47230', '#00b894', '#f2a600', '#ee7fac', '#008a17', '#6a4ce2', '#ec4647'];
const CATEGORICOS_OSCURO = ['#338ced', '#e76624', '#00a888', '#d28e05', '#e24d8b', '#0aac23', '#9887ef', '#eb6263'];

function paradasDe(nombre) {
  const p = PARADAS[nombre];
  if (!p) throw new Error(`Paleta desconocida: «${nombre}». Disponibles: ${Object.keys(PARADAS).join(', ')}`);
  return p;
}

/** t en [0,1] → [r, g, b] (0-255, enteros). NaN se trata como 0. */
export function color(nombre, t) {
  const p = paradasDe(nombre);
  t = t > 0 ? (t < 1 ? t : 1) : 0;
  const pos = t * (p.length - 1);
  const i = Math.min(Math.floor(pos), p.length - 2);
  const f = pos - i;
  const a = p[i], b = p[i + 1];
  return [
    Math.round(a[0] + (b[0] - a[0]) * f),
    Math.round(a[1] + (b[1] - a[1]) * f),
    Math.round(a[2] + (b[2] - a[2]) * f),
  ];
}

const cacheTablas = new Map();

/** Tabla RGBA opaca de n colores (n*4 bytes). Se guarda en caché: no la modifiques. */
export function tablaDeColor(nombre, n = 256) {
  const clave = `${nombre}|${n}`;
  let tabla = cacheTablas.get(clave);
  if (tabla) return tabla;
  tabla = new Uint8ClampedArray(n * 4);
  for (let i = 0; i < n; i++) {
    const [r, g, b] = color(nombre, n === 1 ? 0 : i / (n - 1));
    tabla[i * 4] = r; tabla[i * 4 + 1] = g; tabla[i * 4 + 2] = b; tabla[i * 4 + 3] = 255;
  }
  cacheTablas.set(clave, tabla);
  return tabla;
}

function mezclarHex(hex, con, f) {
  const c = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
  const m = c.map(v => Math.round(v + (con - v) * f));
  return `#${m.map(v => v.toString(16).padStart(2, '0')).join('')}`;
}

/**
 * k colores CSS distinguibles para series. Los 8 primeros son fijos y validados (orden de
 * asignación fijo, no cíclico). Más allá del octavo no hay tonos nuevos que se distingan bien:
 * se repiten los 8 aclarados y después oscurecidos; en ese caso conviene agrupar series o
 * apoyarse en la leyenda y la lectura al pasar el ratón.
 * `oscuro` (opcional) elige los pasos pensados para fondo oscuro.
 */
export function coloresCategoricos(k, oscuro = false) {
  const base = oscuro ? CATEGORICOS_OSCURO : CATEGORICOS_CLARO;
  const salida = [];
  for (let i = 0; i < k; i++) {
    const ronda = Math.floor(i / base.length);
    const c = base[i % base.length];
    if (ronda === 0) salida.push(c);
    else if (ronda === 1) salida.push(mezclarHex(c, 255, 0.4));
    else salida.push(mezclarHex(c, 0, 0.35));
  }
  return salida;
}
