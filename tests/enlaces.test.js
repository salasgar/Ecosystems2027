// Enlaces que abren la app con una configuración: escribirlos, leerlos y no romperse con lo que traigan.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import {
  RESERVADAS, RITMOS, idDeExperimento, buscarExperimento, huellaDeFicha, codificarEnlace, leerEnlace, pideAlgo,
  configuracionDeEnlace, avisoDeIgnorados, avisoDeExperimento,
} from '../js/ui/enlaces.js';
import { DEFINICIONES, porDefecto, validar } from '../js/motor/parametros.js';

const raiz = new URL('../experimentos/', import.meta.url);
const leerFicha = (carpeta) => JSON.parse(readFileSync(new URL(`${carpeta}/parametros.json`, raiz), 'utf8'));
// Todos los que hay, también los de las partes de un experimento (08-…/capacidades).
const carpetas = readdirSync(raiz, { recursive: true })
  .map((ruta) => ruta.replaceAll('\\', '/'))
  .filter((ruta) => /^\d\d-.*\/parametros\.json$/.test(ruta))
  .map((ruta) => ruta.replace(/\/parametros\.json$/, ''))
  .sort();
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const opcionesDe = (id) => [...html.split(`<select id="${id}">`)[1].split('</select>')[0].matchAll(/<option value="([^"]*)"/g)].map((m) => m[1]);

/** Lo que hace la app al abrir un enlace. */
function abrir(fragmento) {
  const enlace = leerEnlace(fragmento);
  const carpeta = enlace.experimento === null ? null : buscarExperimento(enlace.experimento, carpetas);
  return { carpeta, enlace, ...configuracionDeEnlace(enlace, carpeta && leerFicha(carpeta)) };
}

/** Otro valor válido para un parámetro, siempre el mismo para el mismo número. */
function otroValor(d, k) {
  if (d.opciones) return d.opciones[k % d.opciones.length][0];
  const v = d.min + (Math.min(d.max, 1000) - d.min) * ((k * 0.6180339887498949) % 1);
  return d.entero ? Math.round(v) : v;
}

test('enlaces: ningún parámetro se llama como una palabra reservada', () => {
  for (const { clave } of DEFINICIONES) assert.ok(!RESERVADAS.includes(clave), clave);
});

test('enlaces: los experimentos del selector tienen identificadores cortos distintos y se encuentran', () => {
  const opciones = opcionesDe('s-experimento').filter(Boolean);
  assert.ok(opciones.length >= 10);
  assert.equal(new Set(opciones.map(idDeExperimento)).size, opciones.length);
  for (const carpeta of opciones) {
    assert.ok(carpetas.includes(carpeta), carpeta);
    assert.equal(buscarExperimento(carpeta, opciones), carpeta);
    assert.equal(buscarExperimento(idDeExperimento(carpeta), opciones), carpeta);
  }
});

test('enlaces: el experimento se puede escribir de varias maneras', () => {
  const buscar = (texto) => buscarExperimento(texto, carpetas);
  for (const texto of ['06', '6', '06-ataque-fotosintesis-defensa', '06-un-nombre-antiguo']) {
    assert.equal(buscar(texto), '06-ataque-fotosintesis-defensa', texto);
  }
  assert.equal(buscar('08'), '08-cromosoma-circular');
  assert.equal(buscar('8/capacidades'), '08-cromosoma-circular/capacidades');
  for (const texto of ['99', '', '8/no-existe', '../../etc', 'constructor', '6 ']) assert.equal(buscar(texto), null, texto);
});

test('enlaces: los ritmos son los del selector', () => {
  assert.deepEqual(Object.values(RITMOS).sort(), opcionesDe('s-ritmo').sort());
});

for (const carpeta of carpetas) {
  test(`enlaces: ida y vuelta de ${carpeta}`, () => {
    const ficha = leerFicha(carpeta);
    // Tal cual: el enlace es solo el experimento y la semilla.
    const corto = codificarEnlace({ carpeta, base: ficha.parametros, parametros: ficha.parametros, semilla: ficha.semilla });
    assert.equal(corto, `exp=${idDeExperimento(carpeta)}&ficha=${huellaDeFicha(ficha.parametros)}&semilla=${ficha.semilla}`);
    const abierto = abrir(`#${corto}`);
    assert.deepEqual([abierto.carpeta, abierto.parametros, abierto.semilla, abierto.aviso], [carpeta, ficha.parametros, ficha.semilla, '']);

    // Los mismos parámetros como enlace sin experimento.
    const libre = abrir(codificarEnlace({ parametros: ficha.parametros, semilla: 12 }));
    assert.deepEqual([libre.carpeta, libre.parametros, libre.semilla, libre.aviso], [null, ficha.parametros, 12, '']);

    // Con cada parámetro cambiado, de uno en uno, y con todos a la vez.
    const variantes = DEFINICIONES.map((d, i) => ({ [d.clave]: otroValor(d, i + 1) }));
    for (let k = 1; k <= 5; k++) variantes.push(Object.fromEntries(DEFINICIONES.map((d, i) => [d.clave, otroValor(d, i * 7 + k)])));
    for (const cambios of variantes) {
      const parametros = validar({ ...ficha.parametros, ...cambios });
      const texto = codificarEnlace({ carpeta, base: ficha.parametros, parametros, semilla: 4294967295 });
      const vuelta = abrir(`#${texto}`);
      assert.deepEqual(vuelta.parametros, parametros, texto);
      assert.equal(vuelta.semilla, 4294967295);
      assert.equal(vuelta.aviso, '', texto);
      // El completo da lo mismo, con la ficha o sin ella.
      const completo = leerEnlace(codificarEnlace({ carpeta, base: ficha.parametros, parametros, semilla: 3, completo: true }));
      for (const otraFicha of [ficha, { semilla: 9, parametros: porDefecto() }, null]) {
        assert.deepEqual(configuracionDeEnlace(completo, otraFicha), { parametros, semilla: 3, aviso: '' });
      }
    }
  });
}

test('enlaces: solo se escribe lo que cambia, en un orden fijo', () => {
  const base = leerFicha('08-cromosoma-circular').parametros;
  const parametros = { ...base, mutacionLetra: 0.0000035, columnas: 64, clonesArranque: 'no' };
  assert.equal(
    codificarEnlace({ carpeta: '08-cromosoma-circular', base, parametros, semilla: 7 }),
    `exp=08&ficha=${huellaDeFicha(base)}&semilla=7&columnas=64&mutacionLetra=0.0000035&clonesArranque=no`,
  );
});

test('enlaces: lo que el enlace no dice sale de la ficha', () => {
  const ficha = leerFicha('08-cromosoma-circular/sustancias');
  const { parametros, semilla, aviso } = abrir('#exp=8/sustancias&columnas=64');
  assert.deepEqual(parametros, { ...ficha.parametros, columnas: 64 });
  assert.equal(semilla, ficha.semilla);
  assert.equal(aviso, '');
});

test('enlaces: la huella de una ficha solo depende de lo que no está en su valor por defecto', () => {
  const { parametros } = leerFicha('08-cromosoma-circular');
  const huella = huellaDeFicha(parametros);
  assert.match(huella, /^[0-9a-f]{8}$/);
  // Una ficha anterior, sin los parámetros que luego se añadieron con su valor por defecto.
  const antigua = Object.fromEntries(DEFINICIONES.filter((d) => parametros[d.clave] !== d.defecto).map((d) => [d.clave, parametros[d.clave]]));
  assert.equal(huellaDeFicha(validar(antigua)), huella);
  assert.equal(huellaDeFicha(Object.fromEntries(Object.entries(parametros).reverse())), huella);
  assert.notEqual(huellaDeFicha({ ...parametros, mutacionLetra: 0.004 }), huella);
  assert.equal(new Set(carpetas.map((c) => huellaDeFicha(leerFicha(c).parametros))).size, carpetas.length);
});

test('enlaces: si la ficha ha cambiado desde que se hizo el enlace, se avisa', () => {
  const ficha = leerFicha('08-cromosoma-circular');
  const deAhora = { ...ficha, parametros: { ...ficha.parametros, mutacionLetra: 0.004 } };
  const datos = { carpeta: '08-cromosoma-circular', base: ficha.parametros, parametros: { ...ficha.parametros, columnas: 64 }, semilla: 7 };
  const corto = leerEnlace(codificarEnlace(datos));
  assert.equal(configuracionDeEnlace(corto, ficha).aviso, '');
  assert.match(configuracionDeEnlace(corto, deAhora).aviso, /^La ficha de este experimento ha cambiado/);
  assert.equal(configuracionDeEnlace(corto, deAhora).parametros.columnas, 64);
  // Escrito a mano, sin huella, no se puede saber.
  assert.equal(configuracionDeEnlace(leerEnlace('#exp=08&columnas=64'), deAhora).aviso, '');
  // El completo no depende de la ficha.
  const completo = configuracionDeEnlace(leerEnlace(codificarEnlace({ ...datos, completo: true })), deAhora);
  assert.deepEqual([completo.parametros, completo.aviso], [datos.parametros, '']);
});

test('enlaces: uno larguísimo o con un número larguísimo no deja la página pensando', () => {
  const empieza = performance.now();
  for (const n of [19000, 1e6]) {
    for (const cola of ['', 'x', '.', 'e', '.x']) {
      const enlace = leerEnlace(`#ganancia=${'1'.repeat(n)}${cola}`);
      assert.equal(pideAlgo(enlace), false);
      assert.equal(enlace.ignorados.length, 1);
    }
  }
  assert.ok(performance.now() - empieza < 500);
  assert.match(avisoDeIgnorados(leerEnlace(`#a=${'1'.repeat(1e6)}`)), /el enlace entero/);
  // El completo, el más largo de los nuestros, cabe de sobra.
  const largo = codificarEnlace({ carpeta: carpetas[0], parametros: porDefecto(), semilla: 1, completo: true }).length;
  assert.ok(largo < 10000, String(largo));
});

test('enlaces: codificado entero por otro programa, se entiende igual', () => {
  assert.deepEqual(leerEnlace('#exp%3D06%26semilla%3d7%26columnas%3D64'), leerEnlace('#exp=06&semilla=7&columnas=64'));
  assert.equal(leerEnlace('#descripci%C3%B3n'), null);
});

test('enlaces: auto, ritmo o ficha solos no bastan, y se dice', () => {
  const aviso = avisoDeIgnorados(leerEnlace('#auto=1&ritmo=100&ficha=0123abcd'));
  for (const clave of ['auto', 'ritmo', 'ficha']) assert.match(aviso, new RegExp(`«${clave}» \\(no basta`));
  assert.equal(avisoDeIgnorados(leerEnlace('#semilla=2&auto=1')), '');
});

test('enlaces: vacío o un ancla de la página no es un enlace', () => {
  for (const fragmento of ['', '#', '#descripcion', undefined, null, '#exp', '#&&']) assert.equal(leerEnlace(fragmento), null, String(fragmento));
});

test('enlaces: un parámetro desconocido se ignora, se avisa y no estorba a los demás', () => {
  const { parametros, enlace, aviso } = abrir('#exp=06&semilla=3&delFuturo=9&columnas=64');
  assert.deepEqual(enlace.cambios, { columnas: 64 });
  assert.equal(parametros.columnas, 64);
  assert.ok(!('delFuturo' in parametros));
  assert.match(aviso, /«delFuturo=9» \(esta versión de la página no conoce ese parámetro\)/);
});

test('enlaces: si no se entiende nada, no se pide ninguna configuración', () => {
  for (const texto of ['#utm_source=x', '#semilla=abc', '#auto=1', '#columnas=0', '#=', '#exp=']) {
    assert.equal(pideAlgo(leerEnlace(texto)), false, texto);
  }
  assert.match(avisoDeIgnorados(leerEnlace('#utm_source=x')), /utm_source/);
  assert.equal(pideAlgo(leerEnlace('#exp=99')), true); // lo pide, aunque no exista: la app lo avisa
  assert.match(avisoDeExperimento('99'), /«99»/);
});

test('enlaces: los valores que no valen se ignoran, no se recortan', () => {
  const malos = [
    'columnas=', 'columnas=abc', 'columnas=64.5', 'columnas=7', 'columnas=1025', 'columnas=-64', 'columnas=0x40', 'columnas=64px',
    'columnas=1e999', 'columnas=NaN', 'columnas=Infinity', 'columnas', 'columnas=64;alert(1)', 'ganancia=2,5', 'ganancia=.', 'ganancia=1e',
    'modoLuz=apagada', 'modoLuz=', 'modoLuz=Uniforme', 'modoLuz=0',
    'semilla=-1', 'semilla=1.5', 'semilla=', 'semilla=1e3', 'semilla=4294967296', 'auto=si', 'ficha=', 'ficha=123', 'ficha=<b>12345', 'ritmo=7', 'ritmo=constructor',
    '__proto__=1', 'constructor=1', 'toString=x',
  ];
  const ficha = leerFicha('06-ataque-fotosintesis-defensa');
  for (const malo of malos) {
    const { parametros, semilla, enlace, aviso } = abrir(`#exp=06&${malo}`);
    assert.deepEqual(parametros, ficha.parametros, malo);
    assert.equal(semilla, ficha.semilla, malo);
    assert.equal(enlace.ignorados.length, 1, malo);
    assert.match(aviso, /se han ignorado: «/, malo);
  }
  assert.equal({}.columnas, undefined);
});

test('enlaces: los números se admiten en las formas normales', () => {
  for (const [texto, valor] of [['4', 4], ['4.5', 4.5], ['4.', 4], ['.5', 0.5], ['45e-1', 4.5], ['1e+2', 100], ['+3', 3], ['%34', 4], [' 4', 4]]) {
    assert.equal(leerEnlace(`#ganancia=${texto}`).cambios.ganancia, valor, texto);
  }
});

test('enlaces: caracteres raros y «%» sueltos no rompen nada', () => {
  for (const texto of ['#exp=06&%=%&a=%E0%A4%A', '#exp=06&<img src=x onerror=alert(1)>=1', '#exp=06&ñ=😀&&&=', '#exp=06&a=b=c', `#exp=06&${'x'.repeat(5000)}=1`]) {
    const { parametros, aviso } = abrir(texto);
    assert.deepEqual(parametros, leerFicha('06-ataque-fotosintesis-defensa').parametros);
    assert.ok(aviso.length > 0 && aviso.length < 600, texto.slice(0, 40));
  }
  assert.equal(leerEnlace('#exp=08%2Fcapacidades').experimento, '08/capacidades');
});

test('enlaces: con muchas cosas ignoradas, el aviso no las nombra todas', () => {
  const texto = `#exp=06&${Array.from({ length: 30 }, (_, i) => `p${i}=1`).join('&')}`;
  assert.match(abrir(texto).aviso, /; y 22 más\.$/);
});

test('enlaces: si un valor no casa con los demás, se ajusta y se avisa', () => {
  const { parametros, aviso } = abrir('#exp=01&velocidadInicialMin=5&velocidadInicialMax=1');
  assert.equal(parametros.velocidadInicialMin, 1);
  assert.equal(parametros.velocidadInicialMax, 5);
  assert.match(aviso, /Velocidad: mínimo \(el enlace pide 5, queda en 1\)/);
  assert.match(abrir('#exp=08&capacidades=no').aviso, /el enlace pide no, queda en absolutas/);
});

test('enlaces: si algo se repite, vale lo último', () => {
  const enlace = leerEnlace('#exp=06&columnas=64&columnas=32&semilla=1&semilla=2&exp=08');
  assert.deepEqual([enlace.experimento, enlace.semilla, enlace.cambios], ['08', 2, { columnas: 32 }]);
});

test('enlaces: arranque automático y ritmo', () => {
  assert.deepEqual([leerEnlace('#exp=06').auto, leerEnlace('#exp=06').ritmo], [false, null]);
  assert.equal(leerEnlace('#exp=06&auto=1').auto, true);
  assert.equal(leerEnlace('#exp=06&auto=0').auto, false);
  assert.equal(leerEnlace('#exp=06&ritmo=max').ritmo, '0');
  assert.equal(leerEnlace('#exp=06&ritmo=100').ritmo, '100');
});

test('enlaces: los parámetros por defecto son válidos y un enlace libre parte de ellos', () => {
  assert.deepEqual(validar(porDefecto()), porDefecto());
  assert.deepEqual(abrir('#columnas=64').parametros, { ...porDefecto(), columnas: 64 });
  assert.equal(abrir('#columnas=64').semilla, 1);
});

test('enlaces: los de ejemplo de la documentación se abren sin avisos', () => {
  let cuantos = 0;
  for (const archivo of ['../README.md', '../experimentos/README.md']) {
    const texto = readFileSync(new URL(archivo, import.meta.url), 'utf8');
    for (const [, fragmento] of texto.matchAll(/https:\/\/salasgar\.github\.io\/Ecosystems2027\/(#[^\s)>`]+)/g)) {
      const { carpeta, aviso } = abrir(fragmento);
      assert.ok(carpeta, fragmento);
      assert.equal(aviso, '', fragmento);
      cuantos++;
    }
  }
  assert.ok(cuantos >= 3);
});
