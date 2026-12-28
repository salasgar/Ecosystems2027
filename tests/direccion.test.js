// La dirección de la página: abrir enlaces, cambiar de uno a otro y quitarlos cuando dejan de valer.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearDireccion } from '../js/ui/direccion.js';
import { codificarEnlace } from '../js/ui/enlaces.js';
import { porDefecto } from '../js/motor/parametros.js';

const CARPETAS = ['06-ataque', '08-cromosoma'];

/** Una página de mentira: la dirección, el panel y unas fichas que llegan cuando se dice. */
function pagina(hash = '') {
  const ventana = Object.assign(new EventTarget(), {
    location: { hash, pathname: '/app/', search: '?a=1' },
    history: { replaceState: (_estado, _titulo, url) => { ventana.location.hash = ''; ventana.quitada = url; } },
  });
  const p = { ventana, puestas: [], avisos: [], mundos: 0, panel: { carpeta: null, parametros: porDefecto(), semilla: 1 }, fichas: [] };
  p.direccion = crearDireccion({
    ventana,
    carpetas: CARPETAS,
    leerFicha: (carpeta) => new Promise((resolver, rechazar) => {
      p.fichas.push({
        carpeta,
        llega: () => resolver({ carpeta, semilla: 5, parametros: porDefecto() }),
        falla: () => rechazar(new Error('sin red')),
      });
    }),
    fragmentoDelPanel: () => codificarEnlace(p.panel),
    poner(ficha, configuracion) {
      p.panel = { carpeta: ficha?.carpeta, parametros: configuracion.parametros, semilla: configuracion.semilla };
      p.direccion.revisar(); // como hace la app cada vez que cambia el panel
      p.puestas.push({ carpeta: ficha?.carpeta ?? null, ...configuracion });
      p.mundos++;
    },
    avisar(texto) { p.avisos.push(texto); p.direccion.revisar(); },
    alAcabar() { if (p.mundos === 0) p.mundos++; }, // como la app: si aún no hay mundo, se crea
  });
  p.ir = (nuevo) => { ventana.location.hash = nuevo; ventana.dispatchEvent(new Event('hashchange')); };
  return p;
}
const espera = () => new Promise((r) => { setImmediate(r); });

test('dirección: al abrir un enlace se pone lo que dice, y la dirección se queda', async () => {
  const p = pagina('#exp=08&semilla=7&columnas=64&auto=1&ritmo=max');
  const fin = p.direccion.abrir();
  assert.equal(p.mundos, 0); // no se crea ninguno hasta saber cuál
  p.fichas[0].llega();
  await fin;
  assert.equal(p.mundos, 1);
  const [{ carpeta, semilla, parametros, auto, ritmo, aviso }] = p.puestas;
  assert.deepEqual([carpeta, semilla, parametros.columnas, auto, ritmo, aviso], ['08-cromosoma', 7, 64, true, '0', '']);
  p.direccion.revisar();
  assert.equal(p.ventana.location.hash, '#exp=08&semilla=7&columnas=64&auto=1&ritmo=max');
});

test('dirección: al cambiar algo en el panel, el enlace se quita', async () => {
  const p = pagina('#semilla=3');
  await p.direccion.abrir();
  p.panel.semilla = 4;
  p.direccion.revisar();
  assert.equal(p.ventana.location.hash, '');
  assert.equal(p.ventana.quitada, '/app/?a=1');
});

test('dirección: de dos enlaces seguidos vale el último, aunque su ficha llegue antes', async () => {
  const p = pagina('#exp=08&auto=1');
  const primero = p.direccion.abrir();
  p.ir('#exp=06');
  p.fichas[1].llega();
  await espera();
  p.fichas[0].llega();
  await primero;
  assert.deepEqual(p.puestas.map((x) => [x.carpeta, x.auto]), [['06-ataque', false]]);
  assert.equal(p.mundos, 1);
  assert.equal(p.ventana.location.hash, '#exp=06');
});

test('dirección: y también si las fichas llegan en orden', async () => {
  const p = pagina('#exp=08&auto=1');
  p.direccion.abrir();
  p.ir('#exp=06');
  p.fichas[0].llega();
  await espera();
  assert.equal(p.mundos, 0);
  p.fichas[1].llega();
  await espera();
  assert.deepEqual(p.puestas.map((x) => x.carpeta), ['06-ataque']);
});

test('dirección: si se elige en el selector mientras carga un enlace, vale lo elegido', async () => {
  const p = pagina('#exp=08&auto=1');
  const enlace = p.direccion.abrir();
  const eleccion = p.direccion.cargar('06-ataque');
  assert.equal(p.ventana.location.hash, '');
  p.fichas[1].llega();
  assert.equal(await eleccion, true);
  p.fichas[0].llega();
  await enlace;
  assert.deepEqual(p.puestas.map((x) => [x.carpeta, x.semilla]), [['06-ataque', 5]]);
  assert.equal(p.mundos, 1);
});

test('dirección: y al revés, un enlace pegado mientras carga lo del selector', async () => {
  const p = pagina();
  const eleccion = p.direccion.cargar('06-ataque');
  p.ir('#exp=08');
  p.fichas[1].llega();
  await espera();
  p.fichas[0].falla(); // ni siquiera se dice que ha fallado
  assert.equal(await eleccion, true);
  assert.deepEqual(p.puestas.map((x) => x.carpeta), ['08-cromosoma']);
  assert.deepEqual(p.avisos, []);
});

test('dirección: un enlace que no se puede abrir avisa, no cambia nada y no deja la página sin mundo', async () => {
  for (const hash of ['#exp=99', '#auto=1', '#inventado=1']) {
    const p = pagina(hash);
    await p.direccion.abrir();
    assert.deepEqual([p.puestas.length, p.avisos.length, p.mundos, p.ventana.location.hash], [0, 1, 1, hash], hash);
    p.panel.semilla = 2;
    p.direccion.revisar();
    assert.equal(p.ventana.location.hash, '', hash);
  }
  const p = pagina('#exp=08');
  const fin = p.direccion.abrir();
  p.fichas[0].falla();
  await fin;
  assert.deepEqual([p.puestas.length, p.mundos], [0, 1]);
  assert.match(p.avisos[0], /No se ha podido cargar/);
});

test('dirección: un enlace malo detrás de uno a medio cargar tampoco la deja sin mundo', async () => {
  const p = pagina('#exp=08');
  const primero = p.direccion.abrir();
  p.ir('#exp=99');
  p.fichas[0].llega();
  await primero;
  assert.deepEqual([p.puestas.length, p.avisos.length, p.mundos], [0, 1, 1]);
});

test('dirección: poner otra cosa en el panel cancela lo que se estuviera cargando', async () => {
  const p = pagina('#exp=08');
  const fin = p.direccion.abrir();
  p.direccion.cancelar();
  p.fichas[0].llega();
  await fin;
  assert.deepEqual([p.puestas.length, p.mundos, p.ventana.location.hash], [0, 1, '']);
});

test('dirección: un ancla de la página ni abre nada ni cancela lo que se está cargando', async () => {
  const p = pagina('#exp=08');
  const fin = p.direccion.abrir();
  p.ir('#descripcion');
  p.fichas[0].llega();
  await fin;
  assert.deepEqual(p.puestas.map((x) => x.carpeta), ['08-cromosoma']);
});

test('dirección: si falla lo elegido en el selector, se dice', async () => {
  const p = pagina();
  const fin = p.direccion.cargar('06-ataque');
  p.fichas[0].falla();
  assert.equal(await fin, false);
  assert.equal(p.puestas.length, 0);
});
