// Qué se guarda al exportar los parámetros. Aparte de app.js para poder probarlo sin navegador.

const MAXIMO = 8; // diferencias que se nombran en el aviso

/**
 * Contenido del archivo y, si hace falta, un aviso para el panel.
 * Se exporta lo que está en marcha: su semilla y sus parámetros, no lo que haya
 * escrito en el panel pendiente de reiniciar. Sin mundo todavía, se exporta el panel.
 *   panel   { semilla, parametros }
 *   mundo   { semilla, parametros, historial }, o null si aún no hay ninguno
 *
 * El archivo: `parametros`, los de ahora; `cambios`, los hechos en marcha, en orden
 * (ver cambiosFechados); y, si los hay, `parametrosIniciales`, los del principio.
 * `historialCompleto: false` dice que puede haber cambios anteriores sin anotar (de
 * una simulación guardada con una versión que no los anotaba).
 */
export function exportacion({ panel, mundo, definiciones }) {
  if (!mundo) return { datos: panel, aviso: '' };
  const { completo, cambios } = mundo.historial;
  const distintos = definiciones
    .filter((d) => panel.parametros[d.clave] !== mundo.parametros[d.clave])
    .map((d) => `${d.nombre} (en marcha ${mundo.parametros[d.clave]}, en el panel ${panel.parametros[d.clave]})`);
  if (panel.semilla !== mundo.semilla) distintos.unshift(`semilla (en marcha ${mundo.semilla}, en el panel ${panel.semilla})`);
  const frases = [];
  if (distintos.length > 0) {
    let lista = distintos.slice(0, MAXIMO).join('; ');
    if (distintos.length > MAXIMO) lista += `; y ${distintos.length - MAXIMO} más`;
    frases.push(`Se ha exportado lo que está en marcha, que no coincide con el panel: ${lista}.`);
  }
  if (cambios.length > 0) {
    frases.push(`El archivo exportado incluye ${cambios.length === 1 ? 'el cambio' : `los ${cambios.length} cambios`} de parámetros que ha habido en marcha.`);
  }
  if (!completo) {
    frases.push('Esta simulación se guardó con una versión que no anotaba los cambios de parámetros: si los hubo antes de guardarla, no están en el archivo exportado.');
  }
  const datos = { semilla: mundo.semilla, parametros: mundo.parametros };
  if (!completo) datos.historialCompleto = false;
  if (cambios.length > 0 && completo) datos.parametrosIniciales = iniciales(mundo.parametros, cambios);
  datos.cambios = cambiosFechados(mundo.parametros, cambios);
  return { datos, aviso: frases.join(' ') };
}

/** Los parámetros de antes del primer cambio: se deshacen todos, del último al primero. */
export function iniciales(parametros, cambios) {
  const p = { ...parametros };
  for (const c of [...cambios].reverse()) for (const [clave, { de }] of Object.entries(c.cambios)) p[clave] = de;
  return p;
}

/**
 * Cada cambio con su fecha: { ciclo, dia, anio, cambios: { clave: { de, a } } }.
 * `ciclo` es el momento exacto: el primer ciclo con los valores nuevos, contado desde el 0.
 * `dia` y `anio` son los del CSV de series: días transcurridos de verdad, aunque
 * hayan cambiado los ciclos por día (el reloj de la app, en ese caso, da un salto).
 */
export function cambiosFechados(parametros, cambios) {
  const p = iniciales(parametros, cambios);
  let ciclo = 0;
  let dia = 0;
  return cambios.map((c) => {
    dia += (c.ciclo - ciclo) / p.ciclosPorDia;
    ciclo = c.ciclo;
    const fecha = { ciclo, dia: redondear(dia), anio: redondear(dia / p.diasPorAnio) };
    for (const [clave, { a }] of Object.entries(c.cambios)) p[clave] = a;
    return { ...fecha, cambios: c.cambios };
  });
}

const redondear = (v) => Number(v.toFixed(4));

/** Aviso para un archivo importado que trae cambios hechos en marcha. */
export function avisoDeCambios(datos) {
  const n = Array.isArray(datos.cambios) ? datos.cambios.length : 0;
  if (n === 0) return '';
  return `El archivo importado es de una simulación en la que se ${n === 1 ? 'cambió algún parámetro' : `cambiaron parámetros ${n} veces`} en marcha. Se han puesto los últimos valores: desde el principio, la simulación puede no salir igual.`;
}
