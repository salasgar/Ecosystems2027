// Las pestañas solo enseñan las gráficas y las líneas de lo que hay en marcha. Aquí se
// comprueba que lo escondido no tenía nada que enseñar.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DEFINICIONES, validar } from '../js/motor/parametros.js';
import { crearMundo, sembrar, cambiarParametros } from '../js/motor/mundo.js';
import { Registro, ESCALARES, GENES, avanzarConRegistro } from '../js/motor/estadisticas.js';
import { CON_REGLA, graficaConSentido, etapas, GraficasEnUso, nombreGastoBase } from '../js/ui/visibles-graficas.js';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const EXPERIMENTOS = [...html.matchAll(/<option value="(\d\d-[^"]+)"/g)].map((m) => m[1]);
const LIENZOS = [...html.matchAll(/<canvas class="grafica[^"]*" id="([\w-]+)"/g)].map((m) => m[1]);
const ficha = (carpeta) => validar(JSON.parse(readFileSync(new URL(`../experimentos/${carpeta}/parametros.json`, import.meta.url), 'utf8')).parametros);
const PEQUENO = { columnas: 24, filas: 16, ciclosPorDia: 40 };

/** Lienzos de cada pestaña de index.html. */
const HOJAS = Object.fromEntries(html.split('data-hoja="').slice(1)
  .map((trozo) => [trozo.slice(0, trozo.indexOf('"')), [...trozo.matchAll(/<canvas class="grafica[^"]*" id="([\w-]+)"/g)].map((m) => m[1])]));
const pestanas = (p) => Object.keys(HOJAS).filter((hoja) => HOJAS[hoja].some((id) => graficaConSentido(id, p)));

// Líneas que se esconden con un valor que no es cero ni un hueco: la latitud del sol (que con
// luz uniforme no hace nada) y el testigo de una velocidad que nadie tiene o que sale del cromosoma.
const CON_VALOR = new Set(['declinacion', 'testigoVelMedia']);
// Genes que todos llevan con el valor por defecto aunque no se usen: tienen que ser constantes.
const DE_RELLENO = new Set(['preferenciaAtaque1Media']);

function comprobar(p, nombre, dias = 8) {
  const mundo = crearMundo(p, 7);
  sembrar(mundo);
  const registro = new Registro(mundo);
  avanzarConRegistro(mundo, registro, dias * p.ciclosPorDia);
  const s = registro.exportar();
  assert.ok(mundo.N > 0, `${nombre}: queda alguien vivo`);
  const { datos, longitud, canales } = s.escalares;
  assert.ok(longitud > 0);
  const valores = (k) => Array.from({ length: longitud }, (_, j) => datos[j * canales + k]);
  ESCALARES.forEach((escalar, k) => {
    if (graficaConSentido(escalar, p) || CON_VALOR.has(escalar)) return;
    if (DE_RELLENO.has(escalar)) {
      const [primero] = valores(k);
      for (const v of valores(k)) assert.ok(Math.abs(v - primero) < 1e-6, `${nombre}: ${escalar} está escondida y cambia`);
      return;
    }
    for (const v of valores(k)) assert.ok(!(Math.abs(v) > 1e-9), `${nombre}: ${escalar} está escondida y vale ${v}`);
  });
  for (const { clave } of GENES) {
    if (graficaConSentido(`g-gen-${clave}`, p)) continue;
    if (clave === 'testigoVel') continue; // sin saltos, o con la velocidad del cromosoma, no es testigo de nada
    const distintos = new Set(Array.from(mundo[clave].subarray(0, mundo.N)));
    const vacio = GENES.find((g) => g.clave === clave).testigoDe && p.testigos !== 'cinco';
    assert.ok(vacio || distintos.size === 1 || clave === 'distCria' || clave === 'testigoDistCria',
      `${nombre}: ${clave} está escondido y tiene ${distintos.size} valores`);
  }
  if (!graficaConSentido('g-esp-poblacion', p)) {
    assert.ok(mundo.especie.subarray(0, mundo.N).every((v) => v === 0) || mundo.vel.subarray(0, mundo.N).every((v) => v === 0), `${nombre}: hay especies`);
  }
}

test('visibles-graficas: cada regla es de un lienzo de index.html o de un escalar', () => {
  for (const clave of CON_REGLA) assert.ok(LIENZOS.includes(clave) || ESCALARES.includes(clave), clave);
});

test('visibles-graficas: las notas con data-explica citan lienzos que existen', () => {
  for (const [, ids] of html.matchAll(/data-explica="([^"]+)"/g)) for (const id of ids.split(' ')) assert.ok(LIENZOS.includes(id), id);
});

for (const carpeta of EXPERIMENTOS) {
  test(`visibles-graficas: en ${carpeta}, lo escondido no tiene nada`, () => {
    const p = ficha(carpeta);
    comprobar(validar({ ...p, ...PEQUENO, poblacionArranque: Math.min(p.poblacionArranque, 80) }), carpeta);
  });
}

const QUIETOS = { sigmaVelocidad: 0, velocidadInicialMin: 0, velocidadInicialMax: 0 };
const IGUALES = {
  sigmaLog: 0, capacidadInicialMin: 500, capacidadInicialMax: 500, umbralInicialMin: 180, umbralInicialMax: 180,
  reservaInicialMin: 70, reservaInicialMax: 70,
};
const COMBINACIONES = {
  'nadie se mueve': QUIETOS,
  'todos iguales y sin mutaciones': IGUALES,
  'la reserva no cabe en la cría': { ...IGUALES, capacidadInicialMin: 200, capacidadInicialMax: 200, umbralInicialMin: 190, umbralInicialMax: 190, reservaInicialMin: 150, reservaInicialMax: 150 },
  'un testigo por gen': { testigos: 'cinco' },
  'un testigo por gen, gratis': { testigos: 'cinco', costeTestigos: 'no' },
  'sin muertes al azar': { mortalidad: 0 },
  'capacidad gratis': { costeCapacidad: 0 },
  'moverse gratis': { costeMovimiento: 0 },
  'dos tipos de ataque': { capacidades: 'absolutas', tiposAtaque: 'dos', eleccionAtaque: 'hereditaria', modoLuz: 'uniforme', ganancia: 8 },
  'distancia heredable': { distanciaHeredable: 'si' },
};
for (const [nombre, cambios] of Object.entries(COMBINACIONES)) {
  test(`visibles-graficas: con ${nombre}, lo escondido no tiene nada`, () => {
    comprobar(validar({ densidadInicial: 0.3, ...PEQUENO, ...cambios }), nombre);
  });
}

test('visibles-graficas: pestañas de cada experimento', () => {
  const de = (carpeta) => pestanas(ficha(carpeta)).join(' ');
  assert.equal(de('17-rutas-metabolicas'), 'poblacion energia');
  assert.equal(de('32-nutrientes-y-toxicos'), 'poblacion latitud energia'); // con el tóxico al sur, las filas ya no son iguales
  assert.equal(de('01-coste-de-moverse'), 'poblacion genes latitud migracion energia estrategias');
  assert.equal(de('03-herencia-del-rumbo'), 'poblacion genes latitud migracion energia estrategias especies');
  assert.equal(de('08-cromosoma-circular'), 'poblacion genes energia capacidades'); // en Genes, el reparto de la fotosíntesis
  assert.equal(de('06-ataque-fotosintesis-defensa'), 'poblacion genes migracion energia estrategias capacidades');
});

test('visibles-graficas: lo que se usó antes de un cambio en marcha se sigue viendo hasta reiniciar', () => {
  const p = validar({ ...PEQUENO, densidadInicial: 0.3, ...IGUALES });
  const mundo = crearMundo(p, 1);
  sembrar(mundo);
  const enUso = new GraficasEnUso();
  enUso.reiniciar(mundo.p, mundo.historial.cambios);
  assert.equal(enUso.ve('g-gen-cap'), false);
  for (const sigmaLog of [0.1, 0]) {
    cambiarParametros(mundo, { sigmaLog }, DEFINICIONES);
    enUso.anotar(mundo.p);
    assert.equal(enUso.ve('g-gen-cap'), true);
  }
  // Al abrir una simulación guardada, los cambios vienen en su historial.
  assert.deepEqual(etapas(mundo.p, mundo.historial.cambios).map((q) => q.sigmaLog), [0, 0.1, 0]);
  const otro = new GraficasEnUso();
  otro.reiniciar(mundo.p, mundo.historial.cambios);
  assert.equal(otro.ve('g-gen-cap'), true);
  otro.reiniciar(p, []);
  assert.equal(otro.ve('g-gen-cap'), false);
  assert.equal(otro.ve('g-poblacion'), true);
});

test('visibles-graficas: el gasto de seguir vivo dice qué más lleva dentro', () => {
  assert.equal(nombreGastoBase(ficha('01-coste-de-moverse')), 'Seguir vivo');
  assert.equal(nombreGastoBase(ficha('17-rutas-metabolicas')), 'Seguir vivo y mantener las rutas');
  assert.equal(nombreGastoBase(ficha('08-cromosoma-circular/sustancias')), 'Seguir vivo y aguantar los tóxicos');
});

test('visibles-graficas: con genes leídos del cromosoma salen sus gráficas, aunque nada más mute', () => {
  const base = { ...ficha('08-cromosoma-circular'), ...PEQUENO, poblacionArranque: 80 };
  const graficas = { almacen: 'g-gen-cap', umbral: 'g-gen-umbral', reserva: 'g-gen-reserva', distancia: 'g-gen-distCria' };
  for (const [gen, id] of Object.entries(graficas)) {
    assert.ok(!graficaConSentido(id, validar(base)), id);
    assert.ok(graficaConSentido(id, validar({ ...base, [`${gen}Cromosoma`]: 'si' })), id);
  }
  const todos = { almacenCromosoma: 'si', umbralCromosoma: 'si', reservaCromosoma: 'si', distanciaCromosoma: 'si', longevidadCromosoma: 'si' };
  comprobar(validar({ ...base, ...todos }), 'genes leídos del cromosoma');
});
