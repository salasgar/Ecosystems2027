// Las fichas de los experimentos tienen que poder repetirse tal cual: cada
// parametros.json lleva todos los parámetros, con valores válidos.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { DEFINICIONES, validar } from '../js/motor/parametros.js';
import { leerRegla } from '../js/automatas/regla.js';

const raiz = new URL('../experimentos/', import.meta.url);
// Solo las carpetas numeradas son experimentos; las demás (notas de ideas, pruebas sueltas) no llevan ficha.
const carpetas = readdirSync(raiz, { withFileTypes: true }).filter((d) => d.isDirectory() && /^\d\d-/.test(d.name)).map((d) => d.name).sort();
// Un experimento que no usa el motor lo dice con un archivo modelo-propio.json, que lleva en vez de parametros.json.
const conModeloPropio = carpetas.filter((c) => existsSync(new URL(`${c}/modelo-propio.json`, raiz)));
const delMotor = carpetas.filter((c) => !conModeloPropio.includes(c));

test('experimentos: hay una carpeta por experimento, con su ficha y sus parámetros', () => {
  assert.ok(carpetas.length >= 3);
  for (const carpeta of carpetas) {
    if (delMotor.includes(carpeta)) assert.ok(existsSync(new URL(`${carpeta}/parametros.json`, raiz)), `${carpeta}/parametros.json`);
    assert.ok(existsSync(new URL(`${carpeta}/EXPERIMENTO.md`, raiz)), `${carpeta}/EXPERIMENTO.md`);
  }
});

for (const carpeta of conModeloPropio) {
  test(`experimentos: ${carpeta}/modelo-propio.json dice qué modelo usa y sus ejemplos valen`, () => {
    assert.ok(!existsSync(new URL(`${carpeta}/parametros.json`, raiz)), 'o modelo propio o parámetros del motor, no los dos');
    const datos = JSON.parse(readFileSync(new URL(`${carpeta}/modelo-propio.json`, raiz), 'utf8'));
    for (const archivo of [datos.modulo, datos.pagina]) assert.ok(existsSync(new URL(`../${archivo}`, raiz)), archivo);
    assert.ok(datos.ejemplos.length > 0);
    for (const e of datos.ejemplos) { leerRegla(e.regla); assert.ok(Number.isInteger(e.semilla), e.regla); }
  });
}

for (const carpeta of delMotor) {
  test(`experimentos: ${carpeta}/parametros.json está completo y es válido`, () => {
    const datos = JSON.parse(readFileSync(new URL(`${carpeta}/parametros.json`, raiz), 'utf8'));
    assert.ok(Number.isInteger(datos.semilla) && datos.semilla >= 0, 'semilla');
    // Todos los parámetros, ni uno más ni uno menos: así no depende de los valores por defecto.
    assert.deepEqual(Object.keys(datos.parametros).sort(), DEFINICIONES.map((d) => d.clave).sort());
    // Ninguno se sale de su rango: validar no cambia nada.
    assert.deepEqual(validar(datos.parametros), datos.parametros);
  });
}

test('experimentos: el 1 solo tiene errantes y el 2 no tiene herederos', () => {
  const leer = (carpeta) => JSON.parse(readFileSync(new URL(`${carpeta}/parametros.json`, raiz), 'utf8')).parametros;
  const uno = leer('01-coste-de-moverse');
  assert.equal(uno.fraccionConRumbo, 0);
  assert.equal(uno.fraccionHerederos, 0);
  const dos = leer('02-dos-especies');
  assert.ok(dos.fraccionConRumbo > 0 && dos.fraccionConRumbo < 1);
  assert.equal(dos.fraccionHerederos, 0);
  const tres = leer('03-herencia-del-rumbo');
  assert.ok(tres.fraccionConRumbo > 0 && tres.fraccionHerederos > 0 && tres.fraccionConRumbo + tres.fraccionHerederos < 1);
});

// La descripción que enseña la app (descripcion.html) es opcional; si existe, las
// imágenes y archivos que cita con rutas relativas tienen que estar en la carpeta.
for (const carpeta of carpetas) {
  const ruta = new URL(`${carpeta}/descripcion.html`, raiz);
  if (!existsSync(ruta)) continue;
  test(`experimentos: ${carpeta}/descripcion.html no cita archivos que falten`, () => {
    const html = readFileSync(ruta, 'utf8');
    assert.match(html, /<h3>/, 'empieza con un título');
    assert.match(html, /class="resumen"/, 'lleva el resumen');
    const citados = [...html.matchAll(/\b(?:src|href)="([^"#][^"]*)"/g)]
      .map((m) => m[1])
      .filter((r) => !/^[a-z]+:/i.test(r));
    for (const r of citados) assert.ok(existsSync(new URL(`${carpeta}/${r}`, raiz)), `${carpeta}/${r}`);
  });
}
