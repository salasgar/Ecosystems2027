// Astronomía del cilindro: latitud de cada fila, declinación solar y horas de luz.
// Funciones puras, compartidas por el motor, el sombreado del mapa y los tests.
//
// Convenios:
//  - La fila 0 es la más septentrional. Las latitudes son las de los centros de
//    casilla, así que nunca valen exactamente ±90° (la tangente se haría infinita).
//  - El día 0 del año es el equinoccio de marzo; la declinación crece hacia el
//    solsticio de junio (verano en el norte) en el día año/4.
//  - La hora local depende de la columna: el mediodía recorre el cilindro una vez
//    por día, hacia columnas decrecientes.

const RAD = Math.PI / 180;

/** Latitud (en grados) del centro de la fila f en un tablero de `filas` filas. */
export function latitudDeFila(f, filas) {
  return 90 - ((f + 0.5) * 180) / filas;
}

/** Declinación solar (grados) en el día `dia` de un año de `diasPorAnio` días. */
export function declinacion(dia, diasPorAnio, inclinacion) {
  return inclinacion * Math.sin((2 * Math.PI * dia) / diasPorAnio);
}

/** Fracción del día con luz (0 a 1) a una latitud y con una declinación dadas. */
export function fraccionDeLuz(latitud, decl) {
  const xx = -Math.tan(latitud * RAD) * Math.tan(decl * RAD);
  if (xx >= 1) return 0; // noche polar
  if (xx <= -1) return 1; // sol de medianoche
  return Math.acos(xx) / Math.PI;
}

/** Columna (real, en [0, columnas)) donde es mediodía en el ciclo t. */
export function columnaDelMediodia(t, ciclosPorDia, columnas) {
  const fase = (t % ciclosPorDia) / ciclosPorDia;
  let cm = columnas * (0.5 - fase);
  if (cm < 0) cm += columnas;
  return cm;
}

/** Días del año en que caen los dos solsticios (junio y diciembre). */
export function diasDeSolsticio(diasPorAnio) {
  return [Math.round(diasPorAnio / 4), Math.round((3 * diasPorAnio) / 4)];
}

/**
 * Rellena, para un día, los datos de luz de cada fila:
 *  - semiancho[f]: media anchura (en columnas) de la franja iluminada alrededor
 *    de la columna del mediodía. -1 si no hay luz en todo el día; `columnas` si la
 *    hay todo el día.
 *  - senSen[f] y cosCos[f]: sen φ·sen δ y cos φ·cos δ, para la elevación solar:
 *    sen(elevación) = senSen + cosCos·cos(ángulo horario).
 */
export function luzDelDia(dia, p, semiancho, senSen, cosCos) {
  const filas = p.filas;
  const columnas = p.columnas;
  const decl = declinacion(dia, p.diasPorAnio, p.inclinacion);
  const sd = Math.sin(decl * RAD);
  const cd = Math.cos(decl * RAD);
  for (let f = 0; f < filas; f++) {
    const lat = latitudDeFila(f, filas);
    const fr = fraccionDeLuz(lat, decl);
    semiancho[f] = fr <= 0 ? -1 : fr >= 1 ? columnas : (fr * columnas) / 2;
    senSen[f] = Math.sin(lat * RAD) * sd;
    cosCos[f] = Math.cos(lat * RAD) * cd;
  }
  return decl;
}
