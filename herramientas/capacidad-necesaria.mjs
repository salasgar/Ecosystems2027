// ¿Qué capacidad hace falta para pasar el año entero en cada latitud?
//
//   node herramientas/capacidad-necesaria.mjs [--inclinaciones 23.44,15,10,5] [clave=valor ...]
//
// Cuenta sin simulación. Un organismo que no se mueve ni se reproduce gana
// `ganancia` en cada ciclo con luz y gasta mantenimiento + costeCapacidad·C en
// todos. La capacidad que necesita es el mayor déficit que acumula a lo largo
// del año: el de la noche más larga o, cerca de los polos, el de todo el invierno.
// Como el gasto depende de la propia capacidad, se itera hasta que cuadra.
// «imposible» = no hay capacidad que valga: mantenerla cuesta tanto que el gasto
// alcanza a la ganancia media del año (la mitad de `ganancia`, porque sumando el
// año entero hay luz la mitad del tiempo).
//
// Vale para quien pasa el año entero en su latitud. En la simulación, más allá
// del borde de la zona habitada todo el año nadie inverna: se recoloniza cada
// verano, y las capacidades que se ven allí son mucho menores que las de aquí.

import { definicion, validar } from '../js/motor/parametros.js';
import { latitudDeFila, declinacion, fraccionDeLuz } from '../js/motor/astronomia.js';

const argumentos = process.argv.slice(2);
let inclinaciones = null;
const cambios = {};
for (let i = 0; i < argumentos.length; i++) {
  const a = argumentos[i];
  if (a === '--inclinaciones') inclinaciones = argumentos[++i].split(',').map(Number);
  else if (a.includes('=')) {
    const [clave, valor] = a.split('=');
    if (!definicion(clave)) { console.error(`Parámetro desconocido: ${clave}`); process.exit(1); }
    cambios[clave] = definicion(clave).opciones ? valor : Number(valor);
  } else { console.error(`Argumento desconocido: ${a}`); process.exit(1); }
}
const p = validar(cambios);
inclinaciones ??= [p.inclinacion];
const { ciclosPorDia: D, diasPorAnio: A, ganancia: g, mantenimiento, costeCapacidad: b, filas } = p;

/** Mayor déficit acumulado en tres años con un gasto por ciclo dado. */
function deficitMaximo(latitud, gasto, inclinacion) {
  let maximo = 0;
  let deficit = 0;
  for (let dia = 0; dia < 3 * A; dia++) {
    const luz = Math.round(fraccionDeLuz(latitud, declinacion(dia, A, inclinacion)) * D);
    deficit += (D - luz) * gasto; // la noche, seguida
    if (deficit > maximo) maximo = deficit;
    deficit -= luz * (g - gasto); // y después el día
    if (deficit < 0) deficit = 0;
  }
  return maximo;
}

/** Capacidad que cubre su propio coste, o null si no existe. */
function capacidadNecesaria(latitud, inclinacion) {
  let C = deficitMaximo(latitud, mantenimiento, inclinacion);
  for (let it = 0; it < 300; it++) {
    const gasto = mantenimiento + b * C;
    if (gasto >= g / 2) return null;
    const siguiente = deficitMaximo(latitud, gasto, inclinacion);
    if (Math.abs(siguiente - C) < 0.01) return siguiente;
    C = siguiente;
  }
  return C;
}

const f = (x, d = 0) => x.toFixed(d).replace('.', ',');
console.log(`# Capacidad necesaria por latitud · ganancia ${f(g, 2)} · mantenimiento ${f(mantenimiento, 2)} · costeCapacidad ${b} · ${D} ciclos por día · ${A} días por año · ${filas} filas`);
for (const inclinacion of inclinaciones) {
  console.log(`\nInclinación del eje: ${f(inclinacion, 2)}°`);
  console.log('fila  latitud  luz mínima  días sin luz  capacidad sin su coste  capacidad necesaria');
  for (let fila = filas / 2 - 1; fila >= 0; fila -= 2) {
    const latitud = latitudDeFila(fila, filas);
    let luzMinima = 1;
    let diasSinLuz = 0;
    for (let dia = 0; dia < A; dia++) {
      const luz = fraccionDeLuz(latitud, declinacion(dia, A, inclinacion));
      if (luz < luzMinima) luzMinima = luz;
      if (luz === 0) diasSinLuz++;
    }
    const C = capacidadNecesaria(latitud, inclinacion);
    console.log(`${String(fila).padStart(4)}  ${(f(latitud, 1) + '°').padStart(7)}  ${(f(100 * luzMinima) + ' %').padStart(10)}  ${String(diasSinLuz).padStart(12)}  ` +
      `${f(deficitMaximo(latitud, mantenimiento, inclinacion)).padStart(22)}  ${(C == null ? 'imposible' : f(C)).padStart(19)}`);
  }
}
