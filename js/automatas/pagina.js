// La página del autómata de presa y depredador (automatas.html).
//
// Se puede enlazar un tablero concreto:
//   automatas.html?regla=B2/S5/a1/b3/h1&semilla=3&presas=30&depredadores=5&lado=128
//   automatas.html?regla=B2/S5/a1/b3/h1&figura=EDP/EDP    una figura en vez de la sopa
//   …&paso=2000   empieza ya en ese paso        …&marcha=1   empieza en marcha
import { DEPREDADOR, PRESA, VACIA, escribirRegla, leerRegla } from './regla.js';
import { contar, crearTablero, dar, huella, ponerFigura, sembrarSopa } from './tablero.js';
import { COLORES, colorDe } from './colores.js';
import { EJEMPLOS } from './ejemplos.js';

const $ = (id) => document.getElementById(id);
const lienzo = $('tablero'), ctx = lienzo.getContext('2d');
const HISTORIA = 600, PASO_MAXIMO = 20000;
const css = (c) => `rgb(${c.join(',')})`;

let t = null;          // el tablero
let config = null;     // { regla, semilla, presas, depredadores, lado, figura }
let serie = [];        // [presas, depredadores] de cada paso, los últimos HISTORIA
let vistas = new Map(); // huella -> paso, para avisar cuando el tablero se repite
let repetido = '';
let marcha = false;
let retocado = false;  // se ha dibujado encima: el enlace ya no lo describe
let imagen = null;

const paleta = new Uint32Array(256);
for (let c = 0; c < 256; c++) if (c === VACIA || c === PRESA || (c & 31) === DEPREDADOR) { const [r, g, b] = colorDe(c); paleta[c] = (255 << 24) | (b << 16) | (g << 8) | r; }

// ---------------------------------------------------------------- tablero

function reiniciar({ paso = 0 } = {}) {
  t = crearTablero(leerRegla(config.regla), config.lado, config.lado);
  if (config.figura) ponerFigura(t, config.figura);
  else sembrarSopa(t, config.semilla, config.presas / 100, t.regla.a ? config.depredadores / 100 : 0);
  retocado = false;
  empezarSerie();
  while (t.paso < Math.min(paso, PASO_MAXIMO)) unPaso();
  if (lienzo.width !== t.ancho) { lienzo.width = lienzo.height = t.ancho; }
  imagen = ctx.createImageData(t.ancho, t.alto);
  pintar();
}

function empezarSerie() {
  serie = [[t.presas, t.depredadores]];
  vistas = new Map([[huella(t), t.paso]]);
  repetido = '';
}

function unPaso() {
  dar(t);
  serie.push([t.presas, t.depredadores]);
  if (serie.length > HISTORIA) serie.shift();
  if (repetido) return;
  const h = huella(t), antes = vistas.get(h);
  if (antes !== undefined) {
    const p = t.paso - antes;
    repetido = t.presas + t.depredadores === 0 ? `No queda nadie desde el paso ${antes}.`
      : p === 1 ? `El tablero está quieto desde el paso ${antes}.` : `Desde el paso ${antes}, el tablero se repite cada ${p} pasos.`;
    vistas.clear();
  } else if (vistas.size < 200000) vistas.set(h, t.paso);
}

let aviso = '', relojAviso = 0; // mensaje pasajero, que manda sobre el del tablero

function escribirEstado() {
  const texto = aviso || repetido;
  if ($('estado').textContent !== texto) $('estado').textContent = texto; // sin reescribirlo, se puede seleccionar en marcha
}

/** Enseña `texto` bajo el tablero durante unos segundos, aunque el autómata esté en marcha. */
function avisar(texto, segundos) {
  clearTimeout(relojAviso);
  aviso = texto;
  escribirEstado();
  relojAviso = setTimeout(() => { aviso = ''; escribirEstado(); }, segundos * 1000);
}

function pintar() {
  const px = new Uint32Array(imagen.data.buffer);
  for (let i = 0; i < px.length; i++) px[i] = paleta[t.casillas[i]];
  ctx.putImageData(imagen, 0, 0);
  $('m-paso').textContent = t.paso.toLocaleString('es');
  $('m-presas').textContent = t.presas.toLocaleString('es');
  $('m-depredadores').textContent = t.depredadores.toLocaleString('es');
  escribirEstado();
  pintarGrafica();
}

// ---------------------------------------------------------------- gráfica

let cursor = null; // posición del ratón sobre la gráfica, de 0 a 1

function pintarGrafica() {
  const g = $('grafica'), dpr = window.devicePixelRatio || 1;
  const w = g.clientWidth, h = g.clientHeight;
  if (g.width !== Math.round(w * dpr) || g.height !== Math.round(h * dpr)) { g.width = Math.round(w * dpr); g.height = Math.round(h * dpr); }
  const c = g.getContext('2d');
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.clearRect(0, 0, w, h);
  const n = t.ancho * t.alto, izq = 40, der = 12, arriba = 10, abajo = 22;
  const mayor = Math.max(0.01, ...serie.map(([p, d]) => Math.max(p, d) / n));
  const salto = [0.005, 0.01, 0.02, 0.05, 0.1, 0.2, 0.5].find((s) => mayor / s <= 4) ?? 0.5;
  const tope = Math.ceil(mayor / salto) * salto;
  const X = (i) => izq + (w - izq - der) * i / (HISTORIA - 1), Y = (v) => h - abajo - (h - arriba - abajo) * v / tope;
  c.font = '11px system-ui, sans-serif'; c.fillStyle = '#a0a6ae'; c.lineWidth = 1; c.strokeStyle = '#2b3138';
  c.textAlign = 'right'; c.textBaseline = 'middle';
  for (let v = 0; v <= tope + 1e-9; v += salto) {
    c.beginPath(); c.moveTo(izq, Math.round(Y(v)) + 0.5); c.lineTo(w - der, Math.round(Y(v)) + 0.5); c.stroke();
    c.fillText(`${(v * 100).toLocaleString('es', { maximumFractionDigits: 1 })} %`, izq - 6, Y(v));
  }
  const primero = t.paso - serie.length + 1;
  c.textBaseline = 'alphabetic'; c.textAlign = 'left'; c.fillText(`paso ${primero.toLocaleString('es')}`, izq, h - 6);
  c.textAlign = 'right'; c.fillText(`${(primero + HISTORIA - 1).toLocaleString('es')}`, w - der, h - 6);
  c.lineWidth = 2; c.lineJoin = 'round';
  for (const [k, color] of [[0, COLORES.presa], [1, COLORES.depredador]]) {
    c.strokeStyle = css(color); c.beginPath();
    serie.forEach((s, i) => (i ? c.lineTo(X(i), Y(s[k] / n)) : c.moveTo(X(i), Y(s[k] / n))));
    c.stroke();
  }
  let texto = '';
  if (cursor !== null) {
    const i = Math.max(0, Math.min(serie.length - 1, Math.round((cursor * w - izq) / (w - izq - der) * (HISTORIA - 1))));
    c.lineWidth = 1; c.strokeStyle = '#a0a6ae'; c.beginPath(); c.moveTo(X(i), arriba); c.lineTo(X(i), h - abajo); c.stroke();
    const pc = (v) => `${(100 * v / n).toLocaleString('es', { maximumFractionDigits: 1 })} %`;
    texto = `Paso ${(primero + i).toLocaleString('es')}: ${pc(serie[i][0])} presas, ${pc(serie[i][1])} depredadores`;
  }
  $('lectura').textContent = texto;
}
$('grafica').addEventListener('pointermove', (e) => { cursor = e.offsetX / $('grafica').clientWidth; pintarGrafica(); });
$('grafica').addEventListener('pointerleave', () => { cursor = null; pintarGrafica(); });

// ---------------------------------------------------------------- marcha

let ultimo = 0, debe = 0;
function cuadro(ahora) {
  if (!marcha) return;
  debe += Math.min(0.1, (ahora - ultimo) / 1000) * Number($('s-ritmo').value);
  ultimo = ahora;
  const fin = performance.now() + 25; // si no da tiempo, va más despacio, pero la página responde
  let dados = 0;
  while (debe >= 1 && performance.now() < fin) { unPaso(); debe--; dados++; }
  if (debe >= 1) debe = 0;
  if (dados) pintar();
  requestAnimationFrame(cuadro);
}
function poner(enMarcha) {
  if (enMarcha === marcha) return;
  marcha = enMarcha;
  $('b-marcha').textContent = marcha ? 'Pausa' : 'Reproducir';
  if (marcha) { ultimo = performance.now(); debe = 0; requestAnimationFrame(cuadro); }
}

// ---------------------------------------------------------------- formulario y enlace

function rellenar() {
  const r = leerRegla(config.regla);
  $('i-nace').value = r.nace.join(''); $('i-vive').value = r.vive.join('');
  $('i-a').value = r.a; $('i-b').value = r.b; $('i-h').value = r.h;
  $('i-semilla').value = config.semilla; $('i-presas').value = config.presas; $('i-depredadores').value = config.depredadores;
  if (![...$('s-lado').options].some((o) => Number(o.value) === config.lado)) $('s-lado').add(new Option(config.lado, config.lado));
  $('s-lado').value = config.lado;
  const i = EJEMPLOS.findIndex((e) => e.regla === config.regla && (e.figura ?? '') === config.figura);
  $('s-ejemplo').value = i < 0 ? '' : i;
  $('ejemplo-texto').textContent = i < 0 ? '' : EJEMPLOS[i].texto;
}

function direccion() {
  const q = [`regla=${config.regla}`];
  if (config.figura) q.push(`figura=${config.figura}`);
  else q.push(`semilla=${config.semilla}`, `presas=${config.presas}`, `depredadores=${config.depredadores}`);
  q.push(`lado=${config.lado}`);
  return `${location.pathname}?${q.join('&')}`;
}

const entre = (v, a, b, defecto) => (Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : defecto);
const BASE = { regla: EJEMPLOS[0].regla, semilla: 1, presas: 30, depredadores: 5, lado: 128, figura: '' };

/** Aplica una configuración; si algo no vale, lo dice y deja lo que había. */
function aplicar(nueva, opciones) {
  const antes = config;
  try {
    const c = { ...(antes ?? BASE), ...nueva };
    c.regla = escribirRegla(leerRegla(c.regla));
    c.semilla = Math.floor(entre(c.semilla, 0, 4294967295, 1));
    c.presas = entre(c.presas, 0, 100, 30); c.depredadores = entre(c.depredadores, 0, 100 - c.presas, 5);
    c.lado = 4 * Math.round(entre(c.lado, 16, 512, 128) / 4);
    config = c;
    reiniciar(opciones);
    rellenar();
    history.replaceState(null, '', direccion());
    $('error').hidden = true;
    return true;
  } catch (e) {
    config = antes;
    $('error').textContent = e.message;
    $('error').hidden = false;
    return false;
  }
}

EJEMPLOS.forEach((e, i) => $('s-ejemplo').add(new Option(e.nombre, i)));
$('s-ejemplo').add(new Option('Otra regla', ''), 0);
$('s-ejemplo').addEventListener('change', () => {
  const e = EJEMPLOS[$('s-ejemplo').value];
  if (e) { aplicar({ ...BASE, figura: '', ...e }); poner(true); }
});
const deFormulario = () => aplicar({
  regla: `B${$('i-nace').value}/S${$('i-vive').value}/a${$('i-a').value}/b${$('i-b').value}/h${$('i-h').value}`,
  semilla: Number($('i-semilla').value), presas: Number($('i-presas').value), depredadores: Number($('i-depredadores').value), lado: Number($('s-lado').value),
});
for (const id of ['i-nace', 'i-vive', 'i-a', 'i-b', 'i-h', 's-lado']) $(id).addEventListener('change', deFormulario);
for (const id of ['i-semilla', 'i-presas', 'i-depredadores']) $(id).addEventListener('change', () => { config.figura = ''; deFormulario(); });
$('b-otra').addEventListener('click', () => aplicar({ semilla: 1 + Math.floor(Math.random() * 999999), figura: '' }));
$('b-marcha').addEventListener('click', () => poner(!marcha));
$('b-paso').addEventListener('click', () => { poner(false); unPaso(); pintar(); });
$('b-reiniciar').addEventListener('click', () => reiniciar());
$('b-vaciar').addEventListener('click', () => { poner(false); t.casillas.fill(VACIA); t.paso = 0; contar(t); retocado = true; empezarSerie(); pintar(); });
$('b-enlace').addEventListener('click', async () => {
  const url = new URL(direccion(), location.href).href;
  try {
    await navigator.clipboard.writeText(url);
    avisar(retocado ? 'Enlace copiado: lleva la regla y la sopa de partida, no lo dibujado a mano.' : 'Enlace copiado.', 5);
  } catch { avisar(url, 60); } // sin permiso para copiar: se deja a la vista para copiarlo a mano
});

// ---------------------------------------------------------------- dibujar

let trazo = null;
function dibujar(e) {
  const r = lienzo.getBoundingClientRect();
  const x = Math.floor((e.clientX - r.left) / r.width * t.ancho), y = Math.floor((e.clientY - r.top) / r.height * t.alto);
  const c = { presa: PRESA, depredador: DEPREDADOR, borrar: VACIA }[$('s-pincel').value];
  const [x0, y0] = trazo ?? [x, y];
  const n = Math.max(1, Math.abs(x - x0), Math.abs(y - y0));
  for (let i = 0; i <= n; i++) {
    const px = Math.round(x0 + (x - x0) * i / n), py = Math.round(y0 + (y - y0) * i / n);
    if (px >= 0 && py >= 0 && px < t.ancho && py < t.alto) t.casillas[py * t.ancho + px] = c;
  }
  trazo = [x, y]; retocado = true;
  contar(t);
  vistas = new Map([[huella(t), t.paso]]); repetido = '';
  pintar();
}
lienzo.addEventListener('pointerdown', (e) => { lienzo.setPointerCapture(e.pointerId); trazo = null; dibujar(e); });
lienzo.addEventListener('pointermove', (e) => { if (e.buttons) dibujar(e); });
lienzo.addEventListener('pointerup', () => { trazo = null; });
window.addEventListener('resize', () => pintarGrafica());

// ---------------------------------------------------------------- arranque

const q = new URLSearchParams(location.search);
const numero = (k) => (q.has(k) ? { [k]: Number(q.get(k)) } : {});
const pedida = { ...BASE, ...numero('semilla'), ...numero('presas'), ...numero('depredadores'), ...numero('lado') };
if (q.has('regla')) pedida.regla = q.get('regla');
if (q.has('figura')) pedida.figura = q.get('figura');
const inicio = { paso: entre(Number(q.get('paso') ?? 0), 0, PASO_MAXIMO, 0) };
if (!aplicar(pedida, inicio)) {
  const mensaje = $('error').textContent;
  aplicar(BASE);
  $('error').textContent = `${mensaje} Se enseña otra.`; $('error').hidden = false;
}
if (q.get('marcha') === '1') poner(true);

// La descripción del experimento: un fragmento de HTML con rutas relativas a su carpeta (como en js/ui/app.js).
const CARPETA = new URL('experimentos/20-automatas-presa-depredador/', document.baseURI);
fetch(new URL('descripcion.html', CARPETA)).then((r) => (r.ok ? r.text() : Promise.reject(new Error(r.statusText)))).then((html) => {
  const plantilla = document.createElement('template');
  plantilla.innerHTML = html;
  for (const el of plantilla.content.querySelectorAll('[src], a[href]')) {
    const atributo = el.hasAttribute('src') ? 'src' : 'href';
    el.setAttribute(atributo, new URL(el.getAttribute(atributo), CARPETA).href);
  }
  $('descripcion-contenido').replaceChildren(plantilla.content);
  $('descripcion').hidden = false;
}).catch(() => {}); // sin la descripción, la página funciona igual
