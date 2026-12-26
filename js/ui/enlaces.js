// Enlaces que abren la app con una configuración ya puesta. Aparte de app.js para poder
// probarlo sin navegador: aquí no se toca ni la página ni la dirección.
//
//   #exp=08/capacidades&ficha=1580cd86&semilla=7&mutacionLetra=0.005
//
//   exp      número del experimento (y su parte, si la tiene); sin él, parámetros libres
//   ficha    huella de la ficha con la que se hizo el enlace: si ya no es la misma, se avisa
//   semilla  entero; sin ella, la de la ficha
//   auto     1: se pone en marcha sola
//   ritmo    20, 100, 1000 o max (los del selector «Ritmo»)
//   el resto parámetros de js/motor/parametros.js, por su clave: solo los que cambian
//            respecto a la ficha (o a los valores por defecto, sin experimento)
//
// Lo que el enlace no dice sale de la ficha: por eso un enlace antiguo sigue valiendo cuando
// se añaden parámetros. A cambio, si cambia la ficha cambia lo que abre: para publicar está el
// enlace completo, con todos los parámetros. Lo que no se entiende se ignora y se avisa; nunca
// impide abrirlo.

import { DEFINICIONES, definicion, porDefecto, validar } from '../motor/parametros.js';

/** Lo que puede ir en un enlace y no es un parámetro del motor. */
export const RESERVADAS = ['exp', 'ficha', 'semilla', 'auto', 'ritmo'];

/** Ritmo en el enlace → valor del selector «Ritmo». */
export const RITMOS = { 20: '20', 100: '100', 1000: '1000', max: '0' };

const SEMILLA_MAXIMA = 4294967295; // el motor usa la semilla como entero de 32 bits sin signo
const MAXIMO = 8;                  // cosas que se nombran en un aviso
const LARGO_MAXIMO = 20000;        // caracteres de un enlace; el completo tiene unos 2600
// Sin «», «0x10», «Infinity»… Cada cifra solo puede casar de una manera: con `\d+\.?\d*`, un
// número larguísimo mal acabado tendría a la página pensando muchos segundos.
const NUMERO = /^[+-]?(\d+(\.\d*)?|\.\d+)(e[+-]?\d+)?$/i;

// ---------------------------------------------------------------- Experimentos

/** «08-cromosoma-circular/capacidades» → «08/capacidades»: el número es lo que no cambia. */
export function idDeExperimento(carpeta) {
  const partes = /^(\d+)(?:-[^/]*)?(\/.*)?$/.exec(carpeta);
  return partes ? `${String(Number(partes[1])).padStart(2, '0')}${partes[2] ?? ''}` : carpeta;
}

/** Carpeta de un experimento escrito como «06», «6», «08/capacidades» o con su nombre entero; o null. */
export function buscarExperimento(texto, carpetas) {
  if (carpetas.includes(texto)) return texto;
  const id = idDeExperimento(texto);
  return carpetas.find((carpeta) => idDeExperimento(carpeta) === id) ?? null;
}

/**
 * Huella corta de los parámetros de una ficha. Solo cuentan los distintos de su valor por defecto:
 * así no cambia cuando el motor añade un parámetro y la ficha lo recoge apagado. (Sí cambia, sin
 * que cambie la ficha, si algún día se cambia un valor por defecto.)
 */
export function huellaDeFicha(parametros) {
  const texto = DEFINICIONES.filter((d) => parametros[d.clave] !== d.defecto)
    .map((d) => `${d.clave}=${parametros[d.clave]}`).sort().join('&');
  let h = 0x811c9dc5; // FNV-1a de 32 bits: detecta cambios, no protege de nadie
  for (let i = 0; i < texto.length; i++) h = Math.imul(h ^ texto.charCodeAt(i), 0x01000193);
  return (h >>> 0).toString(16).padStart(8, '0');
}

// ---------------------------------------------------------------- Escribir

const codificar = (texto) => encodeURIComponent(texto).replaceAll('%2F', '/');

/**
 * Fragmento (sin «#») que abre esta configuración.
 *   carpeta     la del experimento cargado, o null con parámetros libres
 *   base        los parámetros de su ficha (sin experimento no hace falta)
 *   parametros  los que se quieren; solo se escriben los distintos de `base`
 *   completo    los escribe todos: el enlace no depende de la ficha ni de los valores por defecto
 */
export function codificarEnlace({ carpeta = null, base = porDefecto(), parametros, semilla, completo = false }) {
  const partes = carpeta ? [`exp=${codificar(idDeExperimento(carpeta))}`] : [];
  if (carpeta && !completo) partes.push(`ficha=${huellaDeFicha(base)}`);
  partes.push(`semilla=${semilla >>> 0}`);
  for (const { clave } of DEFINICIONES) {
    if (completo || parametros[clave] !== base[clave]) partes.push(`${clave}=${codificar(String(parametros[clave]))}`);
  }
  return partes.join('&');
}

// ---------------------------------------------------------------- Leer

function descodificar(texto) {
  try {
    return decodeURIComponent(texto);
  } catch {
    return texto; // un «%» suelto: se deja como está
  }
}

const citar = (texto) => `«${texto.length > 40 ? `${texto.slice(0, 40)}…` : texto}»`;

const enLista = (textos) => textos.slice(0, MAXIMO).join('; ')
  + (textos.length > MAXIMO ? `; y ${textos.length - MAXIMO} más` : '');

/** Valor de un parámetro escrito en un enlace: { valor }, o { problema } si no vale. */
function leerValor(d, texto) {
  if (d.opciones) {
    if (d.opciones.some(([v]) => v === texto)) return { valor: texto };
    return { problema: `solo admite ${d.opciones.map(([v]) => v).join(', ')}` };
  }
  const valor = NUMERO.test(texto) ? Number(texto) : NaN;
  if (!Number.isFinite(valor)) return { problema: 'tiene que ser un número, con punto decimal' };
  if (d.entero && !Number.isInteger(valor)) return { problema: 'tiene que ser un número entero' };
  if (valor < d.min || valor > d.max) return { problema: `tiene que estar entre ${d.min} y ${d.max}` };
  return { valor };
}

/**
 * Lee el fragmento de una dirección (con «#» o sin él). Devuelve null si no es un enlace a una
 * configuración (vacío, o un ancla como «#descripcion»). Si lo es:
 *   { experimento, huella, semilla, cambios, auto, ritmo, ignorados }
 * `experimento` es el texto del enlace, sin comprobar (ver buscarExperimento); `huella`,
 * `semilla` y `ritmo` son null si faltan o no valen; `ignorados`, frases sobre lo que no se ha entendido.
 * Si algo se repite, vale lo último.
 */
export function leerEnlace(fragmento) {
  let texto = String(fragmento ?? '').replace(/^#/, '');
  const enlace = { experimento: null, huella: null, semilla: null, cambios: {}, auto: false, ritmo: null, ignorados: [] };
  if (texto.length > LARGO_MAXIMO) {
    enlace.ignorados.push(`el enlace entero (tiene más de ${LARGO_MAXIMO} caracteres)`);
    return enlace;
  }
  // Algunos programas codifican el enlace entero al copiarlo: «#exp%3D06%26semilla%3D7».
  if (!texto.includes('=') && /%3d/i.test(texto)) texto = descodificar(texto);
  if (!texto.includes('=')) return null;
  const opciones = []; // lo que por sí solo no dice qué abrir
  for (const parte of texto.split('&')) {
    if (!parte) continue;
    const corte = parte.indexOf('=');
    const clave = descodificar(corte < 0 ? parte : parte.slice(0, corte));
    const valor = corte < 0 ? '' : descodificar(parte.slice(corte + 1)).trim();
    const ignorar = (motivo) => enlace.ignorados.push(`${citar(parte === clave ? clave : `${clave}=${valor}`)} (${motivo})`);
    if (clave === 'exp') {
      enlace.experimento = valor || null;
    } else if (clave === 'ficha') {
      opciones.push(clave);
      if (/^[0-9a-f]{8}$/.test(valor)) enlace.huella = valor;
      else ignorar('no es la huella de una ficha');
    } else if (clave === 'semilla') {
      if (/^\d+$/.test(valor) && Number(valor) <= SEMILLA_MAXIMA) enlace.semilla = Number(valor);
      else ignorar(`la semilla tiene que ser un número entero entre 0 y ${SEMILLA_MAXIMA}`);
    } else if (clave === 'auto') {
      opciones.push(clave);
      if (valor === '0' || valor === '1') enlace.auto = valor === '1';
      else ignorar('solo admite 0 y 1');
    } else if (clave === 'ritmo') {
      opciones.push(clave);
      if (Object.keys(RITMOS).includes(valor)) enlace.ritmo = RITMOS[valor];
      else ignorar(`solo admite ${Object.keys(RITMOS).join(', ')}`);
    } else if (!definicion(clave)) {
      ignorar('esta versión de la página no conoce ese parámetro');
    } else {
      const leido = leerValor(definicion(clave), valor);
      if (leido.problema) ignorar(leido.problema);
      else enlace.cambios[clave] = leido.valor;
    }
  }
  if (!pideAlgo(enlace)) {
    for (const clave of opciones) enlace.ignorados.push(`${citar(clave)} (no basta: hace falta un experimento, una semilla o algún parámetro)`);
  }
  return enlace;
}

/** ¿Pide el enlace alguna configuración, o no se ha entendido nada de lo que traía? */
export function pideAlgo(enlace) {
  return enlace.experimento !== null || enlace.semilla !== null || Object.keys(enlace.cambios).length > 0;
}

/**
 * Lo que hay que poner al abrir un enlace: { parametros, semilla, aviso }.
 * `ficha` es { semilla, parametros } del experimento, o null con parámetros libres.
 */
export function configuracionDeEnlace(enlace, ficha = null) {
  const parametros = validar({ ...(ficha?.parametros ?? porDefecto()), ...enlace.cambios });
  // Un valor puede estar en su rango y no casar con los demás (un mínimo mayor que su máximo…).
  const ajustados = Object.keys(enlace.cambios)
    .filter((clave) => parametros[clave] !== enlace.cambios[clave])
    .map((clave) => `${definicion(clave).nombre} (el enlace pide ${enlace.cambios[clave]}, queda en ${parametros[clave]})`);
  const frases = [avisoDeIgnorados(enlace)];
  if (ficha && enlace.huella !== null && enlace.huella !== huellaDeFicha(ficha.parametros)) {
    frases.push('La ficha de este experimento ha cambiado desde que se hizo el enlace: los parámetros que el enlace no dice pueden no ser los de entonces.');
  }
  if (ajustados.length > 0) frases.push(`Hay valores del enlace que no casan con los demás y se han ajustado: ${enLista(ajustados)}.`);
  return { parametros, semilla: enlace.semilla ?? ficha?.semilla ?? 1, aviso: frases.filter(Boolean).join(' ') };
}

/** Aviso sobre lo que no se ha entendido de un enlace ('' si se ha entendido todo). */
export function avisoDeIgnorados(enlace) {
  if (enlace.ignorados.length === 0) return '';
  return `Hay cosas del enlace que no se han entendido y se han ignorado: ${enLista(enlace.ignorados)}.`;
}

/** Aviso para un enlace a un experimento que no está en esta versión. */
export function avisoDeExperimento(texto) {
  return `El enlace pide el experimento ${citar(texto)}, que no está en esta versión de la página. No se ha cambiado nada.`;
}
