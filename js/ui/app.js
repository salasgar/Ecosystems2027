// Aplicación: une el Worker de la simulación, el mapa, el panel de parámetros
// y las gráficas.

import { DEFINICIONES, definicion, porDefecto, validar, avisos, desconocidas } from '../motor/parametros.js';
import { GENES, ESCALARES, INTERVALOS, LADO_2D } from '../motor/estadisticas.js';
import { CIFRAS, medianaDeCifra } from '../motor/cifras.js';
import { Mapa, ESCALAS, COLORES_ESPECIES } from './mapa.js';
import { ESPECIES } from '../motor/mundo.js';
import { leerBarreras, barrerasATexto } from '../motor/barreras.js';
import { Pincel } from './pincel.js';
import { construirFormulario, rellenarFormulario, marcarPendientes, mostrarParametros, abrirGrupo } from './controles.js';
import { clavesVisibles, colorConSentido, conLoVivido, conCarrona, conLuzPorZonas, conParasitos, conRecursos, conSuelo, conTrueque, conUniones } from './visibles.js';
import { GraficasEnUso, nombreGastoBase } from './visibles-graficas.js';
import { dibujarLineas } from './graficas/lineas.js';
import { dibujarApiladas } from './graficas/apiladas.js';
import { dibujarMapaCalor } from './graficas/mapaCalor.js';
import { activarLectura } from './graficas/ejes.js';
import { COLORES_RGB, coloresEnMundo, ponerColor } from '../trabajador/capacidades.js';
import { leyendaRgb, dibujarCapacidades, detalleCapacidades, pintarArranque, fondoSustancias, leyendaSustancias, tiposEnCromosoma } from './capacidades.js';
import { exportacion, avisoDeCambios } from './exportacion.js';
import { codificarEnlace, leerEnlace } from './enlaces.js';
import { crearDireccion } from './direccion.js';
import { conDistanciaHeredable } from '../motor/mundo.js';
import { puedeCambiarLongitud } from '../motor/cromosoma.js';
import { detalleRutas, esColorDeRutas, leyendaDeRutas } from './rutas.js';
import { detalleParasitos } from './parasitos.js';
import { detalleUniones, ESCALAS_UNIONES } from './uniones.js';
import { detalleLuz, ESCALAS_LUZ } from './luz.js';
import { detalleSuelo, ESCALAS_SUELO } from './suelo.js';
import { detalleTrueque, ESCALAS_TRUEQUE } from './trueque.js';
import { detalleCarrona, ESCALAS_CARRONA } from './carrona.js';
import { detalleCuerpo, ESCALAS_CUERPO } from './cuerpo.js';
import { detalleRecursos, ESCALAS_RECURSOS } from './recursos.js';
import { conTamano } from '../motor/tamano.js';

const CLAVE = 'ecosystems2027.';
const $ = (id) => document.getElementById(id);
const numero = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 0 });
const cifras = (v, n = 3) => (Number.isFinite(v)
  ? new Intl.NumberFormat('es-ES', { maximumSignificantDigits: n }).format(v)
  : '—');

// ---------------------------------------------------------------- Estado

function leer(clave, reserva) {
  try {
    const texto = localStorage.getItem(CLAVE + clave);
    return texto === null ? reserva : JSON.parse(texto);
  } catch {
    return reserva;
  }
}

function guardar(clave, valor) {
  try {
    localStorage.setItem(CLAVE + clave, JSON.stringify(valor));
  } catch {
    // Sin almacenamiento (modo privado): se sigue sin recordar nada.
  }
}

let parametros = validar(leer('parametros', porDefecto())); // lo que muestra el panel
let enMundo = null;        // parámetros del mundo en marcha
let vivido = null;         // los mismos, con la mayor mutación que ha tenido (ver conLoVivido)
let enMarcha = false;
let extinguida = false;
let modoColor = leer('color', 'vel');
if (modoColor === 'testigo') modoColor = 'testigoVel'; // el testigo de la velocidad se llamaba así
let coloresRgb = leer('coloresRgb', COLORES_RGB); // qué capacidad se ha elegido para cada color del mapa RGB
let pestana = 'poblacion';
const enUso = new GraficasEnUso(); // qué gráficas y qué líneas enseñan algo en el mundo en marcha
let ultimoFotograma = null;
let bufer = null;          // búfer del mapa, que va y vuelve del Worker
let esperandoFotograma = false;
let mapaSucio = true;
let esperandoSeries = false;
let seriesSucias = true;
let ultimasSeries = null;
let celdaElegida = null;
let csvPendiente = false;
// Ficha de experimento con la que se compara lo que hay en el panel y en marcha:
// { carpeta, semilla, parametros }, o null si los parámetros son libres.
let experimento = leer('experimento', null);
let tocadoEnMarcha = false; // el mundo en marcha ha recibido cambios desde que se creó
let avisoImportacion = '';  // el último archivo importado, o el enlace abierto, traía cosas que esta versión no conoce
let avisoExportacion = '';  // lo último exportado no coincide con el panel, o se cambió sobre la marcha
let fragmentoCopiado = null; // lo que había en el panel al copiar el enlace que está a la vista
let mundoPedido = false;    // ya se le ha pedido al Worker algún mundo
let semillaEnMundo = null;
let extinciones = [];       // extinciones de especie que anota el registro: { especie, dia }
let firmaExtinciones = '[]';
let mapaBarreras = null;    // copia del mapa de barreras del mundo en marcha (Uint8Array, 1 = barrera)
let nBarreras = 0;
let muertesBarrera = 0;
let avisoBarreras = '';
let textoInfoBarreras = '';

const mapa = new Mapa($('mapa'));
const trabajador = new Worker(new URL('../trabajador/simulador.js', import.meta.url), { type: 'module' });
const pincel = new Pincel(mapa, $('mapa-previa'), (celdas, valor) => {
  trabajador.postMessage({ tipo: 'barreras', celdas, valor }, [celdas.buffer]);
});

// ---------------------------------------------------------------- Worker

/**
 * Crea el mundo nuevo. `barreras`: mapa de barreras (Uint8Array) o null para ninguna; sin
 * argumento, las que hay pintadas, si el tablero no cambia de tamaño.
 */
function crearMundo(barreras) {
  let mapaNuevo = barreras;
  avisoBarreras = '';
  if (mapaNuevo === undefined) {
    mapaNuevo = mapaBarreras;
    if (mapaNuevo && (mapa.n !== parametros.columnas || mapa.m !== parametros.filas)) {
      if (nBarreras > 0) avisoBarreras = 'Se han quitado las barreras porque el tablero cambia de tamaño.';
      mapaNuevo = null;
    }
  }
  const semilla = Math.max(0, Math.round(Number($('i-semilla').value) || 0));
  guardar('semilla', semilla);
  ultimasSeries = null;
  avisoExportacion = '';
  $('enlace-copiado').hidden = true;
  mundoPedido = true;
  celdaElegida = null;
  $('ficha').textContent = 'Pulsa en una casilla para ver el organismo que la ocupa.';
  trabajador.postMessage({ tipo: 'crear', parametros, semilla, barreras: mapaNuevo });
  trabajador.postMessage({ tipo: 'ritmo', valor: Number($('s-ritmo').value) });
}

trabajador.onmessage = ({ data }) => {
  if (data.extinciones) ponerExtinciones(data.extinciones);
  if (data.nBarreras !== undefined) {
    nBarreras = data.nBarreras;
    muertesBarrera = data.muertesBarrera;
  }
  switch (data.tipo) {
    case 'creado':
      enMundo = data.parametros;
      vivido = conLoVivido(enMundo);
      semillaEnMundo = data.semilla;
      tocadoEnMarcha = false;
      enUso.reiniciar(enMundo, data.cambios);
      mostrarGraficas();
      if (data.restaurada) {
        parametros = validar(data.parametros);
        rellenarFormulario($('formulario'), parametros);
        guardar('parametros', parametros);
        $('i-semilla').value = data.semilla;
      }
      mapa.configurar(data.columnas, data.filas);
      pincel.configurar(data.columnas, data.filas);
      mapaBarreras = data.barreras;
      mapa.fondo = fondoSustancias(enMundo, data.columnas, data.filas);
      leyendaSustancias(enMundo);
      actualizarNotaNoche();
      revisarColor();
      bufer = null;
      esperandoFotograma = false;
      actualizarEstado(data);
      actualizarPanel();
      break;
    case 'estado':
      actualizarEstado(data);
      break;
    case 'barreras':
      mapaBarreras = data.mapa;
      avisoBarreras = data.muertos > 0
        ? `Han muerto ${numero.format(data.muertos)} organismos al pintar barreras encima.`
        : '';
      actualizarEstado(data);
      actualizarExperimento();
      break;
    case 'parametros':
      enMundo = data.parametros;
      vivido = conLoVivido(enMundo, vivido);
      enUso.anotar(enMundo);
      actualizarNotaNoche();
      mostrarGraficas();
      actualizarPanel();
      mapaSucio = true;
      break;
    case 'fotograma':
      esperandoFotograma = false;
      bufer = data.bufer;
      ultimoFotograma = data;
      enMarcha = data.enMarcha;
      pintarMapa();
      if (modoColor === 'rutas' && data.modo === 'rutas') leyendaDeRutas($('leyenda-categorias'), data.combinaciones);
      actualizarMarcador(data);
      pintarInfoBarreras();
      break;
    case 'series':
      esperandoSeries = false;
      ultimasSeries = data;
      if (csvPendiente && data.escalares) {
        csvPendiente = false;
        exportarCsv(data);
      }
      dibujarPestana();
      break;
    case 'organismo':
      mostrarFicha(data);
      break;
    case 'parametrosEnMarcha':
      exportarParametros({ semilla: data.semilla, parametros: data.parametros, historial: data.historial });
      break;
    case 'guardado':
      descargar(new Blob([data.buffer], { type: 'application/octet-stream' }), `simulacion-${sello()}.eco`);
      break;
    case 'error':
      mostrarError(data.texto);
      break;
    default:
  }
};

trabajador.onerror = (suceso) => mostrarError(`Fallo en la simulación: ${suceso.message}`);

function actualizarEstado(data) {
  enMarcha = data.enMarcha;
  extinguida = data.extinguida;
  mapaSucio = true;
  seriesSucias = true;
  const boton = $('b-reproducir');
  boton.textContent = enMarcha ? 'Pausa' : 'Reproducir';
  boton.disabled = extinguida;
  $('b-ciclo').disabled = extinguida;
  $('b-dia').disabled = extinguida;
  if (extinguida) mostrarError('La población se ha extinguido. Cambia los parámetros y reinicia.');
  else mostrarError('');
  pintarParada(data.motivo ?? null);
  actualizarMarcador(data);
  pintarInfoBarreras();
}

/** La línea bajo los controles de barreras: cuántas casillas y cuántas muertes. */
function pintarInfoBarreras() {
  const partes = [];
  partes.push(nBarreras === 0 ? 'Sin barreras' : `${numero.format(nBarreras)} ${nBarreras === 1 ? 'casilla' : 'casillas'} de barrera`);
  if (muertesBarrera > 0) {
    partes.push(`${numero.format(muertesBarrera)} ${muertesBarrera === 1 ? 'organismo muerto' : 'organismos muertos'} por barrera`);
  }
  const texto = `${partes.join(' · ')}.${avisoBarreras ? ` ${avisoBarreras}` : ''}`;
  if (texto === textoInfoBarreras) return;
  textoInfoBarreras = texto;
  $('barreras-info').textContent = texto;
}

// ---------------------------------------------------------------- Paradas y extinciones

// Cómo se nombra a cada especie dentro de una frase.
const ESPECIES_EN_FRASE = ['los errantes', 'los que tienen rumbo', 'los herederos'];
const enFrase = (especie) => ESPECIES_EN_FRASE[especie] ?? `los de la especie «${ESPECIES[especie] ?? especie}»`;
const listar = (partes) => (partes.length < 2
  ? partes.join('')
  : `${partes.slice(0, -1).join(', ')} y ${partes[partes.length - 1]}`);

/** «año 3, día 120» de un día contado desde el 0 de la simulación. */
function fechaDeDia(dia) {
  const A = enMundo.diasPorAnio;
  return `año ${Math.floor(dia / A) + 1}, día ${(dia % A) + 1}`;
}

/** Dice al Worker cuándo tiene que pararse solo, según los dos mandos. */
function enviarParadas() {
  const anios = Math.max(0, Number($('i-parada-anios').value) || 0);
  const extincion = $('c-parada-extincion').checked;
  guardar('paradas', { anios, extincion });
  trabajador.postMessage({ tipo: 'paradas', anios, extincion });
}

/** Explica por qué se ha parado sola la simulación (o borra la explicación). */
function pintarParada(motivo) {
  let texto = '';
  if (motivo?.tipo === 'anios') {
    texto = motivo.anios === 1
      ? 'Parada automática: se ha cumplido 1 año.'
      : `Parada automática: se han cumplido ${cifras(motivo.anios, 6)} años.`;
  } else if (motivo?.tipo === 'extincion') {
    texto = `Parada automática: se han extinguido ${listar(motivo.especies.map(enFrase))}.`;
  }
  $('mensaje-parada').textContent = texto;
  $('mensaje-parada').hidden = !texto;
}

function ponerExtinciones(lista) {
  const firma = JSON.stringify(lista);
  if (firma === firmaExtinciones) return;
  firmaExtinciones = firma;
  extinciones = lista;
  seriesSucias = true;
  pintarSucesos();
}

/** Lista, bajo el mapa, de las especies que se han extinguido y cuándo. */
function pintarSucesos() {
  const lista = $('sucesos');
  lista.textContent = '';
  lista.hidden = extinciones.length === 0 || !enMundo;
  if (lista.hidden) return;
  for (const { especie, dia } of extinciones) {
    const fecha = fechaDeDia(dia);
    const li = document.createElement('li');
    const muestra = document.createElement('i');
    muestra.style.background = COLORES_ESPECIES[especie] ?? 'transparent';
    li.append(muestra, `${fecha[0].toUpperCase()}${fecha.slice(1)}: desaparecen ${enFrase(especie)}.`);
    lista.append(li);
  }
}

// ---------------------------------------------------------------- Marcador y mapa

const ESTACIONES = ['primavera', 'verano', 'otoño', 'invierno'];

function actualizarMarcador(data) {
  if (!enMundo) return;
  const D = enMundo.ciclosPorDia;
  const A = enMundo.diasPorAnio;
  const dia = Math.floor(data.t / D);
  const delAnio = dia % A;
  $('m-fecha').textContent = fechaDeDia(dia);
  $('m-estacion').textContent = ESTACIONES[Math.min(3, Math.floor((4 * delAnio) / A))];
  $('m-poblacion').textContent = numero.format(data.N);
  pintarArranque(data, enMundo);
  const cps = data.ciclosPorSegundo;
  $('m-ritmo').textContent = !enMarcha || !cps
    ? 'en pausa'
    : cps >= D
      ? `${cifras(cps / D, 2)} días/s`
      : `${cifras(cps, 2)} ciclos/s`;
}

function escalaActual() {
  const escala = { ...ESCALAS[modoColor] };
  if (modoColor === 'edad' && enMundo) escala.max = 2 * enMundo.diasPorAnio;
  return escala;
}

function pintarMapa() {
  const f = ultimoFotograma;
  if (!f || !enMundo) return;
  const D = enMundo.ciclosPorDia;
  let colMediodia = mapa.n * (0.5 - (f.t % D) / D);
  if (colMediodia < 0) colMediodia += mapa.n;
  // Sin día ni noche: con luz uniforme no hay noche, y además puede quitarlo quien se marea con el paso de la franja.
  const semiancho = enMundo.modoLuz === 'uniforme' || $('c-sin-noche').checked ? f.semiancho.map(() => Infinity) : f.semiancho;
  mapa.dibujar(f.bufer, semiancho, colMediodia, escalaActual(), nBarreras > 0 ? mapaBarreras : null);
}

/** «Lo sombreado es de noche» solo se lee si en el mapa puede haber algo sombreado. */
function actualizarNotaNoche() {
  $('leyenda-noche').hidden = $('c-sin-noche').checked || enMundo?.modoLuz === 'uniforme';
}

/** Si el color elegido no enseña nada en el mundo que se acaba de crear, pone otro que sí. */
function revisarColor() {
  if (colorConSentido(modoColor, vivido)) return;
  modoColor = ['vel', 'rutas'].find((modo) => colorConSentido(modo, vivido)) ?? 'llenado';
  $('s-color').value = modoColor;
  guardar('color', modoColor);
  mapaSucio = true;
}

function actualizarLeyenda() {
  const escala = escalaActual();
  $('leyenda-nombre').textContent = escala.nombre;
  if (leyendaRgb(escala, enMundo, coloresEnMundo(coloresRgb, enMundo))) return;
  const categorias = escala.categorias ?? escala.muestras; // `muestras`: colores mezclados, con unos cuantos de ejemplo
  const categorica = Boolean(categorias) || modoColor === 'rutas';
  for (const id of ['leyenda-min', 'leyenda-barra', 'leyenda-max']) $(id).hidden = categorica;
  $('leyenda-categorias').hidden = !categorica;
  if (categorica) {
    const caja = $('leyenda-categorias');
    delete caja.dataset.rutas;
    caja.textContent = '';
    if (modoColor === 'rutas') {
      if (ultimoFotograma?.modo === 'rutas') leyendaDeRutas(caja, ultimoFotograma.combinaciones);
      return;
    }
    for (const { nombre, color } of categorias) {
      const elemento = document.createElement('span');
      const muestra = document.createElement('i');
      muestra.style.background = color;
      elemento.append(muestra, nombre);
      caja.append(elemento);
    }
    return;
  }
  $('leyenda-min').textContent = cifras(escala.min);
  $('leyenda-max').textContent = cifras(escala.max) + (modoColor === 'numeroRutas' ? ' o más' : '');
  mapa.dibujarLeyenda($('leyenda-barra'), escala);
}

function fotogramas() {
  requestAnimationFrame(fotogramas);
  if (esperandoFotograma || !enMundo) return;
  if (!enMarcha && !mapaSucio) return;
  esperandoFotograma = true;
  mapaSucio = false;
  const transferir = bufer ? [bufer.buffer] : [];
  trabajador.postMessage({ tipo: 'fotograma', modo: modoColor, bufer, colores: coloresEnMundo(coloresRgb, enMundo) }, transferir);
  bufer = null;
}

function mostrarFicha({ celda, datos }) {
  if (celda !== celdaElegida || !enMundo) return;
  const n = enMundo.columnas;
  const fila = Math.floor(celda / n);
  const latitud = 90 - ((fila + 0.5) * 180) / enMundo.filas;
  const lugar = `Fila ${fila}, columna ${celda % n} (latitud ${cifras(latitud, 2)}°)`;
  if (mapaBarreras && mapaBarreras[celda] === 1) {
    $('ficha').textContent = `${lugar}: barrera.`;
    return;
  }
  const PUNTOS = ['E', 'SE', 'S', 'SO', 'O', 'NO', 'N', 'NE']; // desde 0 rad = este, hacia el sur
  let especie = '';
  if (datos && datos.especie > 0) {
    const grados = ((datos.rumbo * 180) / Math.PI % 360 + 360) % 360;
    especie = `especie ${ESPECIES[datos.especie]} · rumbo ${cifras(grados, 3)}° (${PUNTOS[Math.round(grados / 45) % 8]})`;
    if (datos.especie === 2) especie += ` · fidelidad ${new Intl.NumberFormat('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 3 }).format(datos.fidelidad)}`;
    if (datos.especie === 3) especie += ` · tramo ${cifras(datos.tramo)} ciclos`;
    if (datos.especie === 4) especie += ` · giro ${cifras(datos.giro)} rad/ciclo`;
  } else if (datos) {
    especie = `especie ${ESPECIES[0]}`;
  }
  if (datos && enMundo.cadenaTrofica === 'si') {
    // Planta, herbívoro o carnívoro, con sus genes propios. Si hay un animal, se ve el animal.
    if (datos.nivel === 0) especie = `planta · distancia de la semilla ${cifras(datos.distSemilla)}`;
    else especie = `${datos.nivel === 1 ? 'herbívoro' : 'carnívoro'} · ${especie}${datos.nivel === 2 ? ` · fuerza ${cifras(datos.fuerza)}` : ''}`;
  }
  // Testigos: con uno por gen, los cinco (el de la fidelidad, solo en los herederos).
  let testigos = datos ? ` · testigo de la velocidad ${cifras(datos.testigoVel)}` : '';
  if (datos && enMundo.testigos === 'cinco') {
    testigos = ` · testigos: velocidad ${cifras(datos.testigoVel)}, capacidad ${cifras(datos.testigoCap)}, umbral ${cifras(datos.testigoUmbral)}, reserva ${cifras(datos.testigoReserva)}`
      + (datos.especie === 2 ? `, fidelidad ${cifras(datos.testigoFidelidad, 3)}` : '');
  }
  $('ficha').textContent = datos
    ? `${lugar}: ${especie ? `${especie} · ` : ''}velocidad ${cifras(datos.vel)}${conDistanciaHeredable(enMundo) ? ` · distancia de nacimiento ${cifras(datos.distCria)} (testigo ${cifras(datos.testigoDistCria)})` : ''} · capacidad ${cifras(datos.cap)} · umbral ${cifras(datos.umbral)} · reserva al nacer ${cifras(datos.reserva)}${testigos} · energía ${cifras(datos.energia)} · edad ${cifras(datos.edadDias)} días${detalleCapacidades(datos, enMundo)}${detalleRutas(datos, enMundo)}${detalleParasitos(datos, enMundo)}${detalleUniones(datos)}${detalleLuz(datos)}${detalleTrueque(datos)}${detalleSuelo(datos)}${detalleCarrona(datos)}${detalleCuerpo(datos)}${detalleRecursos(datos)}`
    : `${lugar}: casilla vacía.`;
}

// ---------------------------------------------------------------- Gráficas

const PARTES = {
  poblacion: ['escalares'],
  genes: ['escalares', 'genes'],
  latitud: ['escalares', 'latitud', 'reciente'],
  migracion: ['escalares'],
  energia: ['escalares'],
  estrategias: ['hist2d'],
  especies: ['escalares'],
  capacidades: ['escalares', 'triangulo'],
};

const IDX = Object.fromEntries(ESCALARES.map((nombre, i) => [nombre, i]));

/** Extrae un canal de una serie por columnas. */
function canal(serie, k) {
  const salida = new Float32Array(serie.longitud);
  for (let j = 0; j < serie.longitud; j++) salida[j] = serie.datos[j * serie.canales + k];
  return salida;
}

/** Tiempo (en años) del centro de cada punto de una serie. */
function tiempos(serie, s) {
  const x = new Float32Array(serie.longitud);
  for (let j = 0; j < serie.longitud; j++) x[j] = (s.diaPrimera + (j + 0.5) * serie.paso) / s.diasPorAnio;
  return x;
}

/** Lleva un canal de los escalares a la resolución de otra serie más gruesa. */
function remuestrear(valores, pasoOrigen, columnas, pasoDestino) {
  const razon = Math.max(1, Math.round(pasoDestino / pasoOrigen));
  const salida = new Float32Array(columnas).fill(NaN);
  for (let j = 0; j < columnas; j++) {
    let suma = 0;
    let cuenta = 0;
    for (let i = j * razon; i < (j + 1) * razon && i < valores.length; i++) {
      if (valores[i] === valores[i]) { suma += valores[i]; cuenta++; }
    }
    if (cuenta > 0) salida[j] = suma / cuenta;
  }
  return salida;
}

/** Esconde las gráficas que no enseñan nada en el mundo en marcha, y las pestañas que se quedan sin ninguna. */
function mostrarGraficas() {
  for (const lienzo of document.querySelectorAll('canvas.grafica')) lienzo.hidden = !enUso.ve(lienzo.id);
  // Las notas que explican unas gráficas concretas, solo con alguna de ellas.
  for (const nota of document.querySelectorAll('[data-explica]')) {
    nota.hidden = !nota.dataset.explica.split(' ').some((id) => enUso.ve(id));
  }
  for (const boton of $('pestanas').querySelectorAll('[data-pestana]')) {
    boton.hidden = !document.querySelector(`[data-hoja="${boton.dataset.pestana}"] canvas.grafica:not([hidden])`);
    if (boton.hidden && boton.dataset.pestana === pestana) elegirPestana('poblacion');
  }
}

/** Dibuja una gráfica de líneas, si está a la vista, con las líneas que enseñan algo (`canal`: su nombre en ESCALARES). */
function lineasDe(id, { series, ...resto }) {
  if ($(id).hidden) return;
  dibujarLineas($(id), { ...resto, series: series.filter((serie) => !serie.canal || enUso.ve(serie.canal)) });
}

/** Reparto de la población en cada capacidad (de 0 a 100) a lo largo del tiempo. */
function dibujarRepartos(s, etiquetaX) {
  const escala = s.escalaCifras;
  const n = escala.intervalos;
  for (const { clave, nombre } of CIFRAS) {
    const lienzo = $(`g-gen-${clave}`);
    const serie = s.repartos[clave];
    if (lienzo.hidden || !serie) continue;
    // Como en los genes: el valor mayor arriba, y los intervalos sin nadie, vacíos.
    const datos = new Float32Array(serie.longitud * n);
    const mediana = new Float32Array(serie.longitud);
    for (let j = 0; j < serie.longitud; j++) {
      for (let k = 0; k < n; k++) {
        const v = serie.datos[j * n + k];
        datos[j * n + (n - 1 - k)] = v > 0 ? v : NaN;
      }
      mediana[j] = medianaDeCifra(serie.datos, j * n, escala);
    }
    dibujarMapaCalor(lienzo, {
      datos, columnas: serie.longitud, filas: n,
      x0: s.diaPrimera / s.diasPorAnio,
      x1: (s.diaPrimera + serie.longitud * serie.paso) / s.diasPorAnio,
      y0: escala.min + n * escala.ancho, y1: escala.min,
      etiquetaX, etiquetaY: 'De 0 a 100', etiquetaValor: 'Fracción de la población',
      titulo: nombre, valorLog: true,
      lineas: [{ nombre: 'Mediana', y: mediana, color: '#ff5a5f' }],
    });
  }
}

function dibujarPestana() {
  const s = ultimasSeries;
  if (!s) return;
  const esc = s.escalares;
  const x = esc ? tiempos(esc, s) : null;
  const e = (nombre) => canal(esc, IDX[nombre]);
  const X = 'Año';

  if (pestana === 'poblacion' && esc) {
    lineasDe('g-poblacion', {
      x, series: [{ nombre: 'Organismos', y: e('poblacion') }],
      etiquetaX: X, etiquetaY: 'Organismos', titulo: 'Población',
    });
    lineasDe('g-sucesos', {
      x,
      series: [
        { nombre: 'Nacimientos', y: e('nacimientos') },
        { nombre: 'Muertes por inanición', y: e('muertesInanicion') },
        { nombre: 'Muertes al azar', y: e('muertesAzar'), canal: 'muertesAzar' },
        { nombre: 'Muertes por depredación', y: e('muertesDepredacion'), canal: 'muertesDepredacion' },
      ],
      etiquetaX: X, etiquetaY: 'Por día', titulo: 'Nacimientos y muertes por día',
    });
  }

  if (pestana === 'genes' && esc && s.genes) {
    for (const gen of GENES) {
      const lienzo = $(`g-gen-${gen.clave}`);
      if (lienzo.hidden) continue;
      const serie = s.genes[gen.clave];
      // El histograma viene de menor a mayor; el mapa quiere el mayor arriba.
      // Los intervalos sin nadie se dejan vacíos.
      const datos = new Float32Array(serie.longitud * INTERVALOS);
      for (let j = 0; j < serie.longitud; j++) {
        for (let k = 0; k < INTERVALOS; k++) {
          const v = serie.datos[j * INTERVALOS + k];
          datos[j * INTERVALOS + (INTERVALOS - 1 - k)] = v > 0 ? v : NaN;
        }
      }
      dibujarMapaCalor(lienzo, {
        datos, columnas: serie.longitud, filas: INTERVALOS,
        x0: s.diaPrimera / s.diasPorAnio,
        x1: (s.diaPrimera + serie.longitud * serie.paso) / s.diasPorAnio,
        y0: gen.max, y1: gen.min, escalaYLog: true,
        etiquetaX: X, etiquetaY: gen.nombre, etiquetaValor: 'Fracción de la población',
        titulo: gen.nombre, valorLog: true,
        lineas: [{ nombre: 'Mediana', y: remuestrear(e(`${gen.clave}Mediana`), esc.paso, serie.longitud, serie.paso), color: '#ff5a5f' }],
      });
    }
    dibujarRepartos(s, X);
  }

  if (pestana === 'latitud' && s.latitud && s.reciente) {
    const periodo = $('s-periodo').value;
    const grupo = s[periodo];
    const serie = grupo.densidad;
    const diaFinal = s.diaPrimera + s.muestras;
    const x0 = periodo === 'reciente' ? (diaFinal - serie.longitud) / s.diasPorAnio : s.diaPrimera / s.diasPorAnio;
    const x1 = periodo === 'reciente' ? diaFinal / s.diasPorAnio : (s.diaPrimera + serie.longitud * serie.paso) / s.diasPorAnio;
    // Latitud subsolar: solo tiene sentido si cada columna resume pocos días.
    let lineas;
    if (enMundo && enUso.ve('declinacion') && serie.paso * 8 <= s.diasPorAnio) {
      const y = new Float32Array(serie.longitud);
      for (let j = 0; j < serie.longitud; j++) {
        const anio = x0 + ((j + 0.5) * (x1 - x0)) / serie.longitud;
        y[j] = enMundo.inclinacion * Math.sin(2 * Math.PI * anio);
      }
      lineas = [{ nombre: 'Latitud subsolar', y, color: '#ff5a5f' }];
    }
    const comun = {
      columnas: serie.longitud, filas: s.bandas, x0, x1, y0: 90, y1: -90,
      etiquetaX: X, etiquetaY: 'Latitud (°)', lineas,
    };
    if (!$('g-lat-densidad').hidden) dibujarMapaCalor($('g-lat-densidad'), {
      ...comun, datos: grupo.densidad.datos, etiquetaValor: 'Casillas ocupadas',
      titulo: 'Ocupación por latitud', minValor: 0, maxValor: 1,
    });
    if (!$('g-lat-vel').hidden) dibujarMapaCalor($('g-lat-vel'), {
      ...comun, datos: grupo.vel.datos, etiquetaValor: 'Velocidad media',
      titulo: 'Velocidad media por latitud', paleta: 'secuencialCalida',
    });
    if (!$('g-lat-cap').hidden) dibujarMapaCalor($('g-lat-cap'), {
      ...comun, datos: grupo.cap.datos, etiquetaValor: 'Capacidad',
      titulo: 'Capacidad de almacenamiento por latitud (media geométrica)', paleta: 'secuencialFria', valorLog: true,
    });
    for (const { clave, nombre } of CIFRAS) {
      if ($(`g-lat-${clave}`).hidden || !grupo[clave]) continue;
      dibujarMapaCalor($(`g-lat-${clave}`), {
        ...comun, datos: grupo[clave].datos, etiquetaValor: 'Media (de 0 a 100)',
        titulo: `${nombre} por latitud (media)`, minValor: 0,
      });
    }
  }

  if (pestana === 'migracion' && esc) {
    lineasDe('g-mig-latitud', {
      x,
      series: [
        { nombre: 'Latitud media de la población', y: e('latitudMedia') },
        { nombre: 'Latitud subsolar', y: e('declinacion'), discontinua: true },
      ],
      etiquetaX: X, etiquetaY: 'Latitud (°)', titulo: 'La población y el sol',
    });
    lineasDe('g-mig-linaje', {
      x,
      series: [
        { nombre: 'Desplazamiento total', y: e('desplTotal') },
        { nombre: 'Debido a saltos', y: e('desplSaltos'), canal: 'desplSaltos' },
      ],
      etiquetaX: X, etiquetaY: 'Grados hacia el norte',
      titulo: 'Desplazamiento de los linajes desde el último solsticio',
    });
    lineasDe('g-mig-velocidad', {
      x,
      series: [
        { nombre: 'Velocidad (media)', y: e('velMedia') },
        { nombre: 'Su gen testigo (media)', y: e('testigoVelMedia'), discontinua: true, canal: 'testigoVelMedia' },
      ],
      etiquetaX: X, etiquetaY: 'Casillas por ciclo', titulo: 'Velocidad frente a su gen testigo',
    });
    lineasDe('g-mig-fracciones', {
      x,
      series: [
        { nombre: 'Velocidad exactamente 0', y: e('inmoviles') },
        { nombre: 'Velocidad menor que 0,01', y: e('casiInmoviles') },
        { nombre: 'Saltos a otra casilla que la encuentran libre', y: e('exitoSaltos') },
      ],
      etiquetaX: X, etiquetaY: 'Fracción', minY: 0, maxY: 1, titulo: 'Inmóviles y éxito de los saltos',
    });
  }

  if (pestana === 'energia' && esc) {
    dibujarApiladas($('g-energia'), {
      x,
      series: [
        { nombre: nombreGastoBase(enMundo), y: e('gastoBase') },
        { nombre: 'Mantener la capacidad', y: e('gastoCapacidad'), canal: 'gastoCapacidad' },
        { nombre: 'Letras del cromosoma', y: e('gastoCromosoma'), canal: 'gastoCromosoma' },
        { nombre: 'Daño del tóxico', y: e('gastoToxico'), canal: 'gastoToxico' },
        { nombre: 'Moverse', y: e('movimiento'), canal: 'movimiento' },
        { nombre: 'Reproducirse', y: e('reproduccion') },
        { nombre: 'Genes testigo', y: e('gastoTestigos'), canal: 'gastoTestigos' },
        { nombre: 'Reserva que no cupo en la cría', y: e('recorteCria'), canal: 'recorteCria' },
        { nombre: 'Luz que no cupo (reserva llena)', y: e('desperdicio') },
      ].filter((serie) => !serie.canal || enUso.ve(serie.canal)),
      etiquetaX: X, etiquetaY: 'Energía por organismo y ciclo',
      titulo: 'En qué se va la energía', normalizar: $('c-normalizar').checked,
    });
    lineasDe('g-llenado', {
      x,
      series: [
        { nombre: 'Reserva media (energía / capacidad)', y: e('llenado') },
        { nombre: 'Casillas ocupadas', y: e('ocupacion') },
      ],
      etiquetaX: X, etiquetaY: 'Fracción', minY: 0, maxY: 1, titulo: 'Reservas y ocupación',
    });
  }

  if (pestana === 'especies' && esc) {
    const [cE, cR, cH] = COLORES_ESPECIES;
    const nombres = ESPECIES;
    // Una especie que nunca ha existido no aporta línea (ni entrada en la leyenda).
    const poblaciones = ['poblacionErrantes', 'poblacionRumbo', 'poblacionHerederos'].map(e);
    const presentes = poblaciones.map((p) => p.some((v) => v > 0));
    const velocidades = ['velMediaErrantes', 'velMediaRumbo', 'velMediaHerederos'].map(e);
    const colores = [cE, cR, cH];
    const elegir = (ys) => ys.map((y, i) => ({ nombre: nombres[i], y, color: colores[i] })).filter((_, i) => presentes[i]);
    const fidelidad = e('fidelidadMedia');
    // Una extinción se anota en su día; en la gráfica va al final de ese día.
    const marcasX = extinciones.map(({ especie, dia }) => ({
      x: (dia + 1) / s.diasPorAnio, color: colores[especie], nombre: `Extinción · ${nombres[especie] ?? especie}`,
    }));
    lineasDe('g-esp-poblacion', {
      x, series: elegir(poblaciones), marcasX,
      etiquetaX: X, etiquetaY: 'Organismos', titulo: 'Organismos de cada especie',
    });
    lineasDe('g-esp-velocidad', {
      x, series: elegir(velocidades),
      etiquetaX: X, etiquetaY: 'Casillas por ciclo', titulo: 'Velocidad media de cada especie',
    });
    lineasDe('g-esp-fidelidad', {
      x,
      series: presentes[2]
        ? [
          { nombre: 'Fidelidad media de los herederos', y: fidelidad, color: cH },
          ...(enMundo && enMundo.testigos === 'cinco'
            ? [{ nombre: 'Su gen testigo (media)', y: e('testigoFidelidadMedia'), color: cH, discontinua: true }] : []),
          { nombre: 'Referencia (0,5)', y: new Float32Array(x.length).fill(0.5), color: '#8a8f98', discontinua: true },
        ]
        : [],
      etiquetaX: X, etiquetaY: 'Fidelidad', minY: 0, maxY: 1, titulo: 'Fidelidad media de los herederos',
    });
  }

  if (pestana === 'capacidades' && esc) dibujarCapacidades({ s, x, e, enMundo, X, lineasDe });

  if (pestana === 'estrategias' && s.hist2d) {
    const datos = Float32Array.from(s.hist2d, (v) => (v > 0 ? v : NaN));
    dibujarMapaCalor($('g-estrategias'), {
      datos, columnas: LADO_2D, filas: LADO_2D,
      x0: Math.log10(GENES[1].min), x1: Math.log10(GENES[1].max),
      y0: GENES[0].max, y1: GENES[0].min, escalaYLog: true,
      etiquetaX: 'Capacidad de almacenamiento (potencia de 10)', etiquetaY: 'Velocidad',
      etiquetaValor: 'Fracción de la población', titulo: 'Velocidad y capacidad', valorLog: true,
    });
  }
}

function pedirSeries(partes = PARTES[pestana]) {
  if (esperandoSeries || !enMundo) return;
  esperandoSeries = true;
  seriesSucias = false;
  trabajador.postMessage({ tipo: 'series', partes });
  if (celdaElegida !== null) trabajador.postMessage({ tipo: 'inspeccionar', celda: celdaElegida });
}

setInterval(() => {
  if (enMarcha || seriesSucias) pedirSeries();
}, 500);

// ---------------------------------------------------------------- Panel

function actualizarPanel() {
  // Solo lo que hace algo con lo que hay puesto: los parámetros y los colores del mapa.
  mostrarParametros($('formulario'), clavesVisibles(parametros, vivido));
  for (const op of $('s-color').options) {
    op.hidden = !colorConSentido(op.value, vivido ?? parametros);
    op.disabled = op.hidden; // Safari no esconde las opciones: al menos, que no se puedan elegir
  }
  const lista = $('avisos');
  const textos = avisos(parametros);
  if (avisoImportacion) textos.unshift(avisoImportacion);
  if (avisoExportacion) textos.unshift(avisoExportacion);
  lista.textContent = '';
  for (const texto of textos) {
    const li = document.createElement('li');
    li.textContent = texto;
    lista.append(li);
  }
  lista.hidden = textos.length === 0;
  const pendientes = marcarPendientes($('formulario'), parametros, enMundo);
  $('nota-reinicio').hidden = pendientes === 0;
  actualizarLeyenda();
  actualizarExperimento();
  pintarSucesos(); // las fechas dependen de los días por año
}

// ---------------------------------------------------------------- Experimento cargado

const NOMBRES_EXPERIMENTOS = Object.fromEntries(
  [...$('s-experimento').options].filter((o) => o.value).map((o) => [o.value, o.textContent]),
);
// La característica de FILOSOFIA.md que estudia cada experimento: el grupo del selector.
const CARACTERISTICAS_EXPERIMENTOS = Object.fromEntries(
  [...$('s-experimento').options]
    .filter((o) => o.value && o.parentElement.tagName === 'OPTGROUP')
    .map((o) => [o.value, o.parentElement.label]),
);
const FICHAS = 'https://github.com/salasgar/Ecosystems2027/blob/main/experimentos/';
// La ficha de cada entrada: la de su carpeta, salvo que la opción diga otra con `data-ficha`
// (la parte de un experimento que tiene entrada propia apunta a su apartado de la ficha).
const FICHAS_EXPERIMENTOS = Object.fromEntries(
  [...$('s-experimento').options].filter((o) => o.value).map((o) => [o.value, o.dataset.ficha ?? `${o.value}/EXPERIMENTO.md`]),
);

const semillaDelPanel = () => Math.max(0, Math.round(Number($('i-semilla').value) || 0));

// Las carpetas que traen barreras.txt: su opción lo dice con `data-barreras`.
const CON_BARRERAS = new Set([...$('s-experimento').options].filter((o) => o.value && 'barreras' in o.dataset).map((o) => o.value));

/**
 * Lee la ficha de un experimento: { carpeta, semilla, parametros, barreras }, con
 * `barreras` el texto de su barreras.txt o null si no lo tiene.
 */
async function leerFicha(carpeta) {
  const respuesta = await fetch(`experimentos/${carpeta}/parametros.json`);
  if (!respuesta.ok) throw new Error(respuesta.statusText);
  const datos = await respuesta.json();
  const ficha = { carpeta, semilla: datos.semilla, parametros: validar(datos.parametros), barreras: null };
  if (!CON_BARRERAS.has(carpeta)) return ficha;
  const rb = await fetch(`experimentos/${carpeta}/barreras.txt`);
  if (!rb.ok) throw new Error(`no se encuentra su barreras.txt (${rb.statusText})`);
  ficha.barreras = await rb.text();
  leerBarreras(ficha.barreras, ficha.parametros.columnas, ficha.parametros.filas); // lanza si no casa
  return ficha;
}

/** El mapa de barreras de la ficha del experimento cargado, o null si no tiene. */
function barrerasDeLaFicha() {
  if (!experimento?.barreras) return null;
  try {
    return leerBarreras(experimento.barreras, experimento.parametros.columnas, experimento.parametros.filas);
  } catch {
    return null;
  }
}

/** ¿Son iguales dos mapas de barreras (null = sin barreras)? */
function mismasBarreras(a, b) {
  const vacio = (v) => !v || !v.includes(1);
  if (vacio(a) || vacio(b)) return vacio(a) && vacio(b);
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
  return true;
}

// Descripción del experimento (experimentos/<carpeta>/descripcion.html): un fragmento de
// HTML que se pone debajo de las gráficas. Sus rutas son relativas a su carpeta.
let descripcionCargada = null;

async function mostrarDescripcion(carpeta) {
  if (carpeta === descripcionCargada) return;
  descripcionCargada = carpeta;
  const seccion = $('descripcion');
  const contenido = $('descripcion-contenido');
  if (!carpeta) {
    seccion.hidden = true;
    contenido.textContent = '';
    actualizarExperimento();
    return;
  }
  try {
    const respuesta = await fetch(`experimentos/${carpeta}/descripcion.html`);
    if (!respuesta.ok) throw new Error(respuesta.statusText);
    const html = await respuesta.text();
    if (descripcionCargada !== carpeta) return; // se ha elegido otro mientras tanto
    const plantilla = document.createElement('template');
    plantilla.innerHTML = html;
    const base = new URL(`experimentos/${carpeta}/`, document.baseURI);
    for (const el of plantilla.content.querySelectorAll('[src], a[href]')) {
      const atributo = el.hasAttribute('src') ? 'src' : 'href';
      const valor = el.getAttribute(atributo);
      if (valor.startsWith('#')) continue;
      el.setAttribute(atributo, new URL(valor, base).href);
      if (atributo === 'href') {
        el.target = '_blank';
        el.rel = 'noopener';
      }
    }
    contenido.replaceChildren(plantilla.content);
    seccion.hidden = false;
  } catch {
    if (descripcionCargada !== carpeta) return;
    seccion.hidden = true;
    contenido.textContent = '';
  }
  actualizarExperimento();
}

/** ¿Hay tóxicos repartidos por el tablero (experimento 8, tercera parte)? */
const conToxicos = (p) => Boolean(p) && p.cromosoma === 'si' && p.toxicos > 0;

/** ¿Puede cambiar la longitud del cromosoma (experimento 19)? */
const conLongitud = (p) => Boolean(p) && puedeCambiarLongitud(p);

/** Pone los parámetros y la semilla de una ficha y reinicia. */
async function cargarExperimento(carpeta) {
  if (await direccion.cargar(carpeta)) return;
  actualizarExperimento(); // el selector vuelve a lo que había
  mostrarError('No se ha podido cargar ese experimento.');
}

/**
 * Pone unos parámetros y una semilla, elige un color del mapa que les vaya y reinicia.
 * `ficha` es la del experimento con el que se comparan, o null si son libres.
 */
function ponerConfiguracion(ficha, { parametros: nuevos, semilla, aviso = '' }) {
  experimento = ficha;
  // El mapa en color RGB es lo que enseña el experimento 6; con tóxicos, las resistencias; si la
  // longitud del cromosoma cambia, las letras; con parásitos, quién los tiene; con uniones, las colonias.
  const colorCapacidades = conUniones(nuevos) ? 'colonia' : conParasitos(nuevos) ? 'parasitos' : conLongitud(nuevos) ? 'letras' : conToxicos(nuevos) ? 'resistencias' : 'rgb';
  if (nuevos.capacidades !== 'no' && $('s-color').value !== colorCapacidades) {
    $('s-color').value = colorCapacidades;
    $('s-color').dispatchEvent(new Event('change'));
  }
  // Con rutas metabólicas los organismos solo se distinguen en qué rutas tienen: el mapa enseña
  // eso de entrada, y su grupo de parámetros aparece desplegado.
  if (nuevos.rutas === 'si') {
    if (!esColorDeRutas($('s-color').value)) {
      $('s-color').value = 'rutas';
      $('s-color').dispatchEvent(new Event('change'));
    }
    abrirGrupo($('formulario'), 'rutas');
  }
  if (conParasitos(nuevos)) abrirGrupo($('formulario'), 'parasitos');
  if (conUniones(nuevos)) abrirGrupo($('formulario'), 'uniones');
  // Con la luz por zonas, lo que hay que ver de entrada es la altura.
  if (conLuzPorZonas(nuevos)) {
    if (!Object.hasOwn(ESCALAS_LUZ, $('s-color').value)) {
      $('s-color').value = 'altura';
      $('s-color').dispatchEvent(new Event('change'));
    }
    abrirGrupo($('formulario'), 'luz');
  }
  // Con trueque, la disposición a cambiar.
  if (conTrueque(nuevos)) {
    if (!Object.hasOwn(ESCALAS_TRUEQUE, $('s-color').value)) {
      $('s-color').value = 'disposicion';
      $('s-color').dispatchEvent(new Event('change'));
    }
    abrirGrupo($('formulario'), 'trueque');
  }
  // Con suelo, lo que pide cada uno.
  if (conSuelo(nuevos)) {
    if (!Object.hasOwn(ESCALAS_SUELO, $('s-color').value)) {
      $('s-color').value = 'pide';
      $('s-color').dispatchEvent(new Event('change'));
    }
    abrirGrupo($('formulario'), 'suelo');
  }
  // Con carroña, quién la come.
  if (conCarrona(nuevos)) {
    if (!Object.hasOwn(ESCALAS_CARRONA, $('s-color').value)) {
      $('s-color').value = 'carronero';
      $('s-color').dispatchEvent(new Event('change'));
    }
    abrirGrupo($('formulario'), 'carrona');
  }
  // Con el tamaño como gen, lo que hay que ver de entrada es el tamaño.
  if (conTamano(nuevos)) {
    if (!Object.hasOwn(ESCALAS_CUERPO, $('s-color').value)) {
      $('s-color').value = 'tamano';
      $('s-color').dispatchEvent(new Event('change'));
    }
    abrirGrupo($('formulario'), 'cuerpo');
  }
  // Con recursos que se agotan, a cuál se dedica cada uno.
  if (conRecursos(nuevos)) {
    if (!Object.hasOwn(ESCALAS_RECURSOS, $('s-color').value)) {
      $('s-color').value = 'aptitudes';
      $('s-color').dispatchEvent(new Event('change'));
    }
    abrirGrupo($('formulario'), 'recursos');
  }
  guardar('experimento', experimento);
  $('i-semilla').value = semilla;
  ponerParametros(nuevos, aviso);
  // Con la cadena trófica, el mapa enseña de entrada los niveles y las modalidades.
  if (nuevos.cadenaTrofica === 'si') {
    modoColor = 'cadena';
    $('s-color').value = modoColor;
    guardar('color', modoColor);
    actualizarLeyenda();
  }
  // Si el mapa se había quedado en un color de un mecanismo que este experimento
  // no usa (la cadena trófica o el reparto en capacidades), vuelve a la velocidad.
  const deCapacidades = ['rgb', 'ataque', 'fotosintesis', 'defensa', 'ataque2', 'defensa2', 'neutra', 'preferenciaAtaque1', 'umbralParentesco'];
  const deCincoTestigos = ['testigoCap', 'testigoUmbral', 'testigoReserva', 'testigoFidelidad'];
  if ((modoColor === 'cadena' && nuevos.cadenaTrofica !== 'si')
    || (deCapacidades.includes(modoColor) && nuevos.capacidades === 'no')
    || (esColorDeRutas(modoColor) && nuevos.rutas !== 'si')
    || (modoColor === 'parasitos' && !conParasitos(nuevos))
    || (Object.hasOwn(ESCALAS_UNIONES, modoColor) && !conUniones(nuevos))
    || (Object.hasOwn(ESCALAS_LUZ, modoColor) && !conLuzPorZonas(nuevos))
    || (Object.hasOwn(ESCALAS_TRUEQUE, modoColor) && !conTrueque(nuevos))
    || (Object.hasOwn(ESCALAS_SUELO, modoColor) && !conSuelo(nuevos))
    || (Object.hasOwn(ESCALAS_CARRONA, modoColor) && !conCarrona(nuevos))
    || (Object.hasOwn(ESCALAS_CUERPO, modoColor) && !conTamano(nuevos))
    || (Object.hasOwn(ESCALAS_RECURSOS, modoColor) && !conRecursos(nuevos))
    || (modoColor === 'letras' && !conLongitud(nuevos))
    || (modoColor === 'resistencias' && !conToxicos(nuevos))
    || (['tipoAtaque', 'tipoDefensa'].includes(modoColor) && !(tiposEnCromosoma(nuevos) > 1))
    || (deCincoTestigos.includes(modoColor) && nuevos.testigos !== 'cinco')
    || (['distCria', 'testigoDistCria'].includes(modoColor) && !conDistanciaHeredable(nuevos))) {
    $('s-color').value = 'vel';
    $('s-color').dispatchEvent(new Event('change'));
  }
  // Con ficha, sus barreras (o ninguna), si el tablero es el suyo; sin ficha, las que haya pintadas.
  const deLaFicha = barrerasDeLaFicha();
  crearMundo(!ficha ? undefined : deLaFicha && deLaFicha.length === parametros.columnas * parametros.filas ? deLaFicha : null);
  mostrarError('');
}

/**
 * Dice en la cabecera qué experimento está cargado y si lo que hay en el panel
 * o en marcha ya no es lo de su ficha.
 */
function actualizarExperimento() {
  const sub = $('subtitulo');
  sub.textContent = '';
  $('s-experimento').value = experimento ? experimento.carpeta : '';
  direccion.revisar();
  if (fragmentoCopiado !== enlaceDelPanel()) $('enlace-copiado').hidden = true;
  if (!experimento) {
    sub.textContent = 'Parámetros libres';
    document.title = 'Ecosystems 2027';
    $('b-restaurar').hidden = true;
    mostrarDescripcion(null);
    return;
  }
  mostrarDescripcion(experimento.carpeta);
  const nombre = NOMBRES_EXPERIMENTOS[experimento.carpeta];
  document.title = `Ecosystems 2027 · ${nombre}`;
  const ficha = experimento.parametros;
  const distintos = DEFINICIONES.filter((d) => parametros[d.clave] !== ficha[d.clave]);
  const semilla = semillaDelPanel();
  let estado = '';
  let detalle = '';
  if (distintos.length > 0) {
    estado = distintos.length <= 2
      ? `modificado: ${distintos.map((d) => d.nombre).join(' y ')}`
      : `modificado: ${distintos.length} parámetros`;
    detalle = distintos.map((d) => `${d.nombre}: ${ficha[d.clave]} → ${parametros[d.clave]}`).join('\n');
  } else if (!mismasBarreras(barrerasDeLaFicha(), mapaBarreras)) {
    estado = 'las barreras no son las de la ficha: reinicia con «Restaurar el experimento» para repetirlo tal cual';
  } else if (tocadoEnMarcha || (enMundo && DEFINICIONES.some((d) => enMundo[d.clave] !== ficha[d.clave]))) {
    estado = 'lo que está en marcha tiene cambios: reinicia para repetirlo tal cual';
  } else if (semilla !== experimento.semilla) {
    estado = `semilla ${semilla}; la ficha usa la ${experimento.semilla}`;
  } else if (semillaEnMundo !== null && semillaEnMundo !== experimento.semilla) {
    estado = `en marcha con la semilla ${semillaEnMundo}: reinicia para repetirlo tal cual`;
  }
  const caracteristica = CARACTERISTICAS_EXPERIMENTOS[experimento.carpeta];
  sub.append(caracteristica ? `${caracteristica} · Experimento ${nombre}` : `Experimento ${nombre}`);
  if (estado) {
    const marca = document.createElement('span');
    marca.className = 'estado-experimento';
    marca.textContent = ` (${estado})`;
    if (detalle) marca.title = detalle;
    sub.append(marca);
  }
  if (!$('descripcion').hidden) {
    const aDescripcion = document.createElement('a');
    aDescripcion.href = '#descripcion';
    aDescripcion.textContent = 'descripción';
    // Sin tocar la dirección: puede llevar el enlace a esta configuración.
    aDescripcion.addEventListener('click', (suceso) => {
      suceso.preventDefault();
      $('descripcion').scrollIntoView();
      $('descripcion').focus({ preventScroll: true }); // para seguir desde ahí con el teclado
    });
    sub.append(' · ', aDescripcion);
  }
  const enlace = document.createElement('a');
  enlace.href = `${FICHAS}${FICHAS_EXPERIMENTOS[experimento.carpeta]}`;
  enlace.target = '_blank';
  enlace.rel = 'noopener';
  enlace.textContent = 'ficha';
  sub.append(' · ', enlace);
  // Volver a elegir en el selector el experimento que ya está puesto no hace nada:
  // para recuperar los valores de la ficha está este botón.
  $('b-restaurar').hidden = !estado;
}

// ---------------------------------------------------------------- Enlaces a una configuración

const APP_PUBLICADA = 'https://salasgar.github.io/Ecosystems2027/';

/** Fragmento que abre lo que hay ahora en el panel. */
const enlaceDelPanel = (completo = false) => codificarEnlace({
  carpeta: experimento?.carpeta, base: experimento?.parametros, parametros, semilla: semillaDelPanel(), completo,
});

const direccion = crearDireccion({
  ventana: window,
  carpetas: Object.keys(NOMBRES_EXPERIMENTOS),
  leerFicha,
  fragmentoDelPanel: enlaceDelPanel,
  poner(ficha, configuracion) {
    if (configuracion.ritmo) $('s-ritmo').value = configuracion.ritmo; // no se recuerda: es del enlace
    ponerConfiguracion(ficha, configuracion);
    if (configuracion.auto) trabajador.postMessage({ tipo: 'reproducir' });
  },
  avisar(texto) {
    avisoImportacion = texto;
    actualizarPanel();
  },
  // Al arrancar con un enlace no se crea ningún mundo hasta saber cuál.
  alAcabar() {
    if (!mundoPedido) crearMundo();
  },
});

/** Copia el enlace a lo que hay en el panel, y lo deja a la vista por si no se puede copiar. */
async function copiarEnlace(completo) {
  const url = `${location.origin}${location.pathname}#${enlaceDelPanel(completo)}`;
  const casilla = $('t-enlace');
  casilla.value = url;
  fragmentoCopiado = enlaceDelPanel();
  $('enlace-copiado').hidden = false;
  let texto;
  try {
    await navigator.clipboard.writeText(url);
    texto = completo ? 'Enlace completo copiado.' : 'Enlace copiado.';
  } catch {
    casilla.select();
    texto = 'El navegador no ha dejado copiarlo: cópialo de aquí.';
  }
  if (!enMundo || DEFINICIONES.some((d) => enMundo[d.clave] !== parametros[d.clave]) || semillaEnMundo !== semillaDelPanel()) {
    texto += ' Lleva lo que dice el panel, que no es lo que está en marcha: reinicia para verlo.';
  } else if (tocadoEnMarcha) {
    texto += ' Ha habido cambios con la simulación en marcha: el enlace pone los valores de ahora desde el principio, así que puede no salir igual.';
  }
  if (['localhost', '127.0.0.1'].includes(location.hostname)) {
    texto += ` Es de esta copia local: para publicarlo, cambia el principio por ${APP_PUBLICADA}`;
  }
  $('mensaje-enlace').textContent = texto;
}

// ---------------------------------------------------------------- Cambios en el panel

function alCambiarParametro(clave, valor) {
  avisoExportacion = '';
  parametros = validar({ ...parametros, [clave]: valor });
  rellenarFormulario($('formulario'), parametros);
  guardar('parametros', parametros);
  if (definicion(clave).cambio !== 'reiniciar' && enMundo) {
    if (parametros[clave] !== enMundo[clave]) tocadoEnMarcha = true;
    trabajador.postMessage({ tipo: 'parametros', cambios: { [clave]: parametros[clave] } });
  }
  actualizarPanel();
}

/** Cambia de golpe todos los parámetros del panel. El aviso solo lo traen la importación y los enlaces. */
function ponerParametros(nuevos, aviso = '') {
  avisoImportacion = aviso;
  avisoExportacion = '';
  parametros = validar(nuevos);
  rellenarFormulario($('formulario'), parametros);
  guardar('parametros', parametros);
  if (enMundo) {
    const cambios = {};
    for (const d of DEFINICIONES) {
      if (d.cambio === 'reiniciar') continue;
      cambios[d.clave] = parametros[d.clave];
      if (parametros[d.clave] !== enMundo[d.clave]) tocadoEnMarcha = true;
    }
    trabajador.postMessage({ tipo: 'parametros', cambios });
  }
  actualizarPanel();
}

function mostrarError(texto) {
  const p = $('mensaje-error');
  p.textContent = texto;
  p.hidden = !texto;
}

// ---------------------------------------------------------------- Archivos

function sello() {
  const d = new Date();
  const dos = (v) => String(v).padStart(2, '0');
  return `${d.getFullYear()}${dos(d.getMonth() + 1)}${dos(d.getDate())}-${dos(d.getHours())}${dos(d.getMinutes())}`;
}

function descargar(blob, nombre) {
  const enlace = document.createElement('a');
  enlace.href = URL.createObjectURL(blob);
  enlace.download = nombre;
  document.body.append(enlace);
  enlace.click();
  enlace.remove();
  setTimeout(() => URL.revokeObjectURL(enlace.href), 1000);
}

/** Archivo de parámetros de lo que está en marcha (`mundo`), o del panel si aún no hay nada. */
function exportarParametros(mundo) {
  const { datos, aviso } = exportacion({
    panel: { semilla: semillaDelPanel(), parametros }, mundo, definiciones: DEFINICIONES,
  });
  descargar(new Blob([JSON.stringify(datos, null, 2)], { type: 'application/json' }), `parametros-${sello()}.json`);
  avisoExportacion = aviso;
  actualizarPanel();
}

/** CSV para hoja de cálculo en español: separador «;» y coma decimal. */
function exportarCsv(s) {
  const esc = s.escalares;
  const filas = [['dia', 'anio', ...ESCALARES].join(';')];
  for (let j = 0; j < esc.longitud; j++) {
    const dia = s.diaPrimera + (j + 0.5) * esc.paso;
    const celdas = [dia, dia / s.diasPorAnio];
    for (let k = 0; k < esc.canales; k++) celdas.push(esc.datos[j * esc.canales + k]);
    filas.push(celdas.map((v) => (Number.isFinite(v) ? String(v).replace('.', ',') : '')).join(';'));
  }
  descargar(new Blob([filas.join('\n') + '\n'], { type: 'text/csv;charset=utf-8' }), `series-${sello()}.csv`);
}

// ---------------------------------------------------------------- Sucesos

$('b-reproducir').addEventListener('click', () => {
  trabajador.postMessage({ tipo: enMarcha ? 'pausa' : 'reproducir' });
});
$('b-ciclo').addEventListener('click', () => trabajador.postMessage({ tipo: 'paso', ciclos: 1 }));
$('b-dia').addEventListener('click', () => {
  if (enMundo) trabajador.postMessage({ tipo: 'paso', ciclos: enMundo.ciclosPorDia });
});
$('s-ritmo').addEventListener('change', () => {
  guardar('ritmo', $('s-ritmo').value);
  trabajador.postMessage({ tipo: 'ritmo', valor: Number($('s-ritmo').value) });
});
$('s-color').addEventListener('change', () => {
  modoColor = $('s-color').value;
  guardar('color', modoColor);
  mapaSucio = true;
  actualizarLeyenda();
});
$('leyenda-colores').addEventListener('change', (suceso) => {
  const { canal } = suceso.target.dataset;
  if (!canal) return;
  coloresRgb = ponerColor(coloresEnMundo(coloresRgb, enMundo), canal, suceso.target.value);
  guardar('coloresRgb', coloresRgb);
  mapaSucio = true;
  actualizarLeyenda();
});
$('b-reiniciar').addEventListener('click', () => crearMundo());
$('b-defecto').addEventListener('click', () => {
  ponerParametros(porDefecto());
  direccion.cancelar();
});

// Cargar un experimento: pone los parámetros y la semilla de su ficha
// (experimentos/<carpeta>/parametros.json) y reinicia. Con «Ninguno» se deja de
// comparar con una ficha, sin tocar los parámetros.
$('s-experimento').addEventListener('change', () => {
  const carpeta = $('s-experimento').value;
  if (carpeta) {
    cargarExperimento(carpeta);
    return;
  }
  experimento = null;
  guardar('experimento', null);
  actualizarExperimento();
  direccion.cancelar();
});
$('b-restaurar').addEventListener('click', () => {
  if (experimento) cargarExperimento(experimento.carpeta);
});
$('i-semilla').addEventListener('input', actualizarExperimento);
$('i-parada-anios').addEventListener('change', enviarParadas);
$('c-parada-extincion').addEventListener('change', enviarParadas);
$('c-mapa-grande').addEventListener('change', () => {
  guardar('mapaGrande', $('c-mapa-grande').checked);
  $('mapa').closest('.panel-mapa').classList.toggle('grande', $('c-mapa-grande').checked);
});
$('c-sin-noche').addEventListener('change', () => {
  guardar('sinNoche', $('c-sin-noche').checked);
  actualizarNotaNoche();
  pintarMapa();
});
$('s-periodo').addEventListener('change', dibujarPestana);

const GROSOR_MAX = 15;
const GROSOR_MAX_NUBE = 40;

function ponerGrosor(valor) {
  pincel.grosor = Math.min(Number($('r-grosor').max), Math.max(1, Math.round(valor)));
  $('r-grosor').value = pincel.grosor;
  $('o-grosor').textContent = pincel.grosor;
}

$('s-herramienta').addEventListener('change', () => {
  const herramienta = $('s-herramienta').value;
  pincel.poner(herramienta);
  $('mapa').classList.toggle('dibujando', pincel.dibuja);
  $('r-grosor').max = herramienta === 'nube' ? GROSOR_MAX_NUBE : GROSOR_MAX;
  ponerGrosor(pincel.grosor);
  for (const e of document.querySelectorAll('.solo-discontinua')) e.hidden = herramienta !== 'discontinua';
  for (const e of document.querySelectorAll('.solo-nube')) e.hidden = herramienta !== 'nube';
});
$('r-grosor').addEventListener('input', () => {
  ponerGrosor(Number($('r-grosor').value));
  guardar('grosor', pincel.grosor);
});

/** Lee un campo numérico entero acotado; si no vale, vuelve al valor anterior. */
function mandoEntero(id, clave, propiedad, minimo, maximo, porDefecto) {
  const campo = $(id);
  const guardado = Math.round(Number(leer(clave, porDefecto)));
  pincel[propiedad] = guardado >= minimo && guardado <= maximo ? guardado : porDefecto;
  campo.value = pincel[propiedad];
  campo.addEventListener('input', () => {
    const v = Math.round(Number(campo.value));
    if (!(v >= minimo && v <= maximo)) return;
    pincel[propiedad] = v;
    guardar(clave, v);
  });
  campo.addEventListener('change', () => { campo.value = pincel[propiedad]; });
}
mandoEntero('i-raya', 'raya', 'raya', 1, 100, 7);
mandoEntero('i-hueco', 'hueco', 'hueco', 1, 100, 1);
mandoEntero('i-densidad', 'densidad', 'densidad', 1, 100, 10);
$('b-quitar-barreras').addEventListener('click', () => trabajador.postMessage({ tipo: 'quitarBarreras' }));
$('b-exportar-barreras').addEventListener('click', () => {
  if (!mapaBarreras) return;
  const texto = barrerasATexto({ n: mapa.n, m: mapa.m, barrera: mapaBarreras });
  descargar(new Blob([texto], { type: 'text/plain;charset=utf-8' }), 'barreras.txt');
});
$('b-importar-barreras').addEventListener('click', () => $('f-barreras').click());
$('f-barreras').addEventListener('change', async () => {
  const archivo = $('f-barreras').files[0];
  $('f-barreras').value = '';
  if (!archivo || !mapa.n) return;
  try {
    const nuevo = leerBarreras(await archivo.text(), mapa.n, mapa.m);
    trabajador.postMessage({ tipo: 'mapaBarreras', mapa: nuevo }, [nuevo.buffer]);
    mostrarError('');
  } catch (error) {
    mostrarError(`No se han podido importar las barreras. ${error.message}`);
  }
});
$('c-normalizar').addEventListener('change', dibujarPestana);

$('mapa').addEventListener('click', (suceso) => {
  if (pincel.dibuja) return;
  const casilla = mapa.casillaEn(suceso);
  if (!casilla) return;
  celdaElegida = casilla.celda;
  trabajador.postMessage({ tipo: 'inspeccionar', celda: celdaElegida });
});

function elegirPestana(nombre) {
  pestana = nombre;
  for (const b of $('pestanas').querySelectorAll('[data-pestana]')) {
    b.setAttribute('aria-selected', String(b.dataset.pestana === nombre));
  }
  for (const hoja of document.querySelectorAll('[data-hoja]')) {
    hoja.hidden = hoja.dataset.hoja !== pestana;
  }
  seriesSucias = true;
  pedirSeries();
}

$('pestanas').addEventListener('click', (suceso) => {
  const boton = suceso.target.closest('[data-pestana]');
  if (boton) elegirPestana(boton.dataset.pestana);
});

$('b-exportar-parametros').addEventListener('click', () => {
  if (enMundo) trabajador.postMessage({ tipo: 'exportarParametros' });
  else exportarParametros(null);
});
$('b-importar-parametros').addEventListener('click', () => $('f-parametros').click());
$('b-copiar-enlace').addEventListener('click', () => copiarEnlace(false));
$('b-copiar-enlace-completo').addEventListener('click', () => copiarEnlace(true));
$('t-enlace').addEventListener('focus', () => $('t-enlace').select());

/** Aviso para un archivo con parámetros que esta versión no conoce (validar los descarta). */
function avisoDeDesconocidos(claves) {
  if (claves.length === 0) return '';
  const MAXIMO = 8;
  let lista = claves.slice(0, MAXIMO).join(', ');
  if (claves.length > MAXIMO) lista += ` y ${claves.length - MAXIMO} más`;
  const que = claves.length === 1
    ? 'un parámetro que esta versión de la página no conoce y que se ha ignorado'
    : `${claves.length} parámetros que esta versión de la página no conoce y que se han ignorado`;
  return `El archivo importado trae ${que}: ${lista}. Seguramente es de otra versión, así que la simulación puede no salir igual.`;
}
$('f-parametros').addEventListener('change', async () => {
  const archivo = $('f-parametros').files[0];
  $('f-parametros').value = '';
  if (!archivo) return;
  try {
    const datos = JSON.parse(await archivo.text());
    if (datos.semilla !== undefined) $('i-semilla').value = datos.semilla;
    const nuevos = datos.parametros ?? datos;
    ponerParametros(nuevos, [avisoDeDesconocidos(desconocidas(nuevos)), avisoDeCambios(datos)].filter(Boolean).join(' '));
    direccion.cancelar();
    mostrarError('');
  } catch {
    mostrarError('Ese archivo no contiene parámetros válidos.');
  }
});
$('b-exportar-csv').addEventListener('click', () => {
  if (!enMundo) return;
  csvPendiente = true;
  esperandoSeries = true;
  trabajador.postMessage({ tipo: 'series', partes: ['escalares'] });
});
$('b-guardar').addEventListener('click', () => trabajador.postMessage({ tipo: 'guardar' }));
$('b-cargar').addEventListener('click', () => $('f-simulacion').click());
$('f-simulacion').addEventListener('change', async () => {
  const archivo = $('f-simulacion').files[0];
  $('f-simulacion').value = '';
  if (!archivo) return;
  const buffer = await archivo.arrayBuffer();
  trabajador.postMessage({ tipo: 'cargar', buffer }, [buffer]);
});

window.addEventListener('resize', () => {
  dibujarPestana();
});

// ---------------------------------------------------------------- Arranque

$('i-semilla').value = leer('semilla', 1);
$('s-ritmo').value = leer('ritmo', '0');
$('s-color').value = modoColor in ESCALAS ? modoColor : 'vel';
modoColor = $('s-color').value;
construirFormulario($('formulario'), parametros, alCambiarParametro);
if (parametros.rutas === 'si') abrirGrupo($('formulario'), 'rutas');

// La ficha recordada puede haber cambiado en el repositorio: se vuelve a leer.
if (experimento && !(experimento.carpeta in NOMBRES_EXPERIMENTOS && experimento.parametros)) experimento = null;
if (experimento) {
  experimento.parametros = validar(experimento.parametros);
  leerFicha(experimento.carpeta).then((ficha) => {
    if (!experimento || experimento.carpeta !== ficha.carpeta) return;
    experimento = ficha;
    guardar('experimento', experimento);
    actualizarExperimento();
  }).catch(() => {});
}

const paradas = leer('paradas', null) ?? {};
$('i-parada-anios').value = paradas.anios > 0 ? paradas.anios : '';
$('c-parada-extincion').checked = Boolean(paradas.extincion);
enviarParadas();
const grosorGuardado = Number(leer('grosor', 3));
pincel.grosor = grosorGuardado >= 1 && grosorGuardado <= GROSOR_MAX_NUBE ? Math.round(grosorGuardado) : 3;
ponerGrosor(pincel.grosor);
$('c-mapa-grande').checked = leer('mapaGrande', false) === true;
$('mapa').closest('.panel-mapa').classList.toggle('grande', $('c-mapa-grande').checked);
$('c-sin-noche').checked = leer('sinNoche', false) === true;
actualizarNotaNoche();
for (const lienzo of document.querySelectorAll('canvas.grafica')) activarLectura(lienzo);
// Si la dirección trae una configuración, manda sobre lo recordado (y crea el mundo al abrirla).
if (leerEnlace(location.hash)) direccion.abrir();
else crearMundo();
requestAnimationFrame(fotogramas);
