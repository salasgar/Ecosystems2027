// El panel solo enseña los parámetros que hacen algo con lo que hay puesto. Aquí se
// comprueba lo importante: que cambiar uno escondido no cambia la simulación.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DEFINICIONES, validar } from '../js/motor/parametros.js';
import { crearMundo, sembrar } from '../js/motor/mundo.js';
import { avanzar } from '../js/motor/ciclo.js';
import { interviene, clavesVisibles, colorConSentido, conLoVivido } from '../js/ui/visibles.js';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const EXPERIMENTOS = [...html.matchAll(/<option value="(\d\d-[^"]+)"/g)].map((m) => m[1]);
const COLORES = [...html.match(/<select id="s-color">([\s\S]*?)<\/select>/)[1].matchAll(/value="(\w+)"/g)].map((m) => m[1]);
const ficha = (carpeta) => validar(JSON.parse(readFileSync(new URL(`../experimentos/${carpeta}/parametros.json`, import.meta.url), 'utf8')).parametros);

// Si nadie se mueve, la especie y el rumbo no hacen nada, pero sortearlos gasta números al
// azar: la simulación es otra partida de lo mismo. Igual que el gen de parentesco si nadie
// ataca a nadie. Estos no se pueden comparar número a número.
const SOLO_GASTAN_AZAR = new Set(['parentesco', 'fraccionConRumbo', 'fraccionHerederos', 'sigmaFidelidad', 'fidelidadInicialMin', 'fidelidadInicialMax']);
// Interruptores que se esconden porque su mecanismo no se combina con el que está encendido.
const INCOMPATIBLES = new Set(['cromosoma', 'cadenaTrofica', 'capacidades', 'poblacionArranque', 'armas']);

/** Un valor distinto del que tiene, lejos de él. */
function otroValor(d, valor) {
  if (d.opciones) return d.opciones.find(([v]) => v !== valor)[0];
  const candidatos = [d.min + 1, d.min + (d.max - d.min) / 3, d.max, d.min].map((v) => (d.entero ? Math.round(v) : v));
  return candidatos.find((v) => v !== valor && v <= d.max);
}

/** Lo que les pasa a los organismos: dónde están, qué energía y qué genes tienen. */
function huella(parametros, ciclos) {
  const mundo = crearMundo(parametros, 7);
  sembrar(mundo);
  avanzar(mundo, ciclos);
  const h = { N: mundo.N, azar: Array.from(mundo.azar), nacimientos: mundo.cont.nacimientos, comidos: mundo.cont.muertesDepredacion };
  for (const campo of ['x', 'y', 'energia', 'vel', 'cap', 'umbral', 'reserva', 'especie', 'ataque', 'fotosintesis', 'defensa',
    'ataque2', 'defensa2', 'neutra', 'fuerza']) h[campo] = Array.from(mundo[campo].subarray(0, mundo.N));
  return h;
}

function comprobarEscondidos(p, ciclos, nombre) {
  const base = huella(p, ciclos);
  assert.ok(base.N > 0, `${nombre}: queda alguien vivo`);
  for (const d of DEFINICIONES) {
    if (interviene(d.clave, p) || SOLO_GASTAN_AZAR.has(d.clave) || INCOMPATIBLES.has(d.clave)) continue;
    const cambiado = validar({ ...p, [d.clave]: otroValor(d, p[d.clave]) });
    assert.deepEqual(huella(cambiado, ciclos), base, `${nombre}: ${d.clave} está escondido, pero cambia la simulación`);
  }
}

const PEQUENO = { columnas: 24, filas: 16, ciclosPorDia: 40 };

for (const carpeta of EXPERIMENTOS) {
  test(`visibles: en ${carpeta}, lo escondido no hace nada`, () => {
    const p = ficha(carpeta);
    comprobarEscondidos(validar({ ...p, ...PEQUENO, poblacionArranque: Math.min(p.poblacionArranque, 80) }), 240, carpeta);
  });
}

const GENES_LEIDOS = {
  almacenCromosoma: 'si', umbralCromosoma: 'si', reservaCromosoma: 'si', distanciaCromosoma: 'si', longevidadCromosoma: 'si',
};
const COMBINACIONES = {
  'dos ataques con gen': { capacidades: 'absolutas', tiposAtaque: 'dos', eleccionAtaque: 'hereditaria', poblacionArranque: 80 },
  'dos ataques sin gen, con parentesco': { capacidades: 'proporcionales', tiposAtaque: 'dos', parentesco: 'si' },
  'cadena con reparto y dos ataques': { cadenaTrofica: 'si', capacidades: 'absolutas', tiposAtaque: 'dos', eleccionAtaque: 'hereditaria', parentesco: 'si' },
  'cadena con población de arranque': { cadenaTrofica: 'si', poblacionArranque: 100 },
  'cadena con tramos y giro': { cadenaTrofica: 'si', fraccionTramosAnimales: 0.2, fraccionGiroAnimales: 0.2, diasArranque: 5 },
  'testigos que pagan, con la velocidad en el cromosoma': { cromosoma: 'si', movilidadCromosoma: 'si', testigos: 'cinco', poblacionArranque: 80 },
  'cromosoma sin herencia': { cromosoma: 'si', herenciaCromosoma: 'no', mutacionLongitud: 0.01, poblacionArranque: 80 },
  'cromosoma sin herencia, con letras que cambian en vida': { cromosoma: 'si', herenciaCromosoma: 'no', mutacionLongitudCiclo: 0.01, poblacionArranque: 80 },
  'cromosoma con nutrientes y tres ataques': { cromosoma: 'si', ataqueCromosoma: 'si', tiposAtaqueCromosoma: 3, nutrientes: 2, poblacionArranque: 80 },
  'cromosoma con los cinco genes leídos': { cromosoma: 'si', ...GENES_LEIDOS, poblacionArranque: 80 },
  'cromosoma con los cinco genes leídos y testigos que pagan': { cromosoma: 'si', ...GENES_LEIDOS, testigos: 'cinco', poblacionArranque: 80 },
  'rutas sin herencia': { rutas: 'si', herenciaRutas: 'no', poblacionArranque: 80 },
  'rutas con cromosoma': { rutas: 'si', cromosoma: 'si', poblacionArranque: 80 },
  'distancia heredable': { distanciaHeredable: 'si' },
  'armas con parentesco y defensa de pago': { armas: 3, parentesco: 'si', defensaDePago: 'si', testigosArmas: 'si', frecuenciaAtaque: 0.2, poblacionArranque: 80 },
  'armas sin defensa de pago': { armas: 2, frecuenciaAtaque: 0.2, poblacionArranque: 80 },
  'luz que cambia': { aniosCambioLuz: 1, gananciaFinal: 6 },
};
for (const [nombre, cambios] of Object.entries(COMBINACIONES)) {
  test(`visibles: con ${nombre}, lo escondido no hace nada`, () => {
    comprobarEscondidos(validar({ ...PEQUENO, ...cambios }), 240, nombre);
  });
}

const delGrupo = (p, grupo) => DEFINICIONES.filter((d) => d.grupo === grupo && interviene(d.clave, p)).map((d) => d.clave);

test('visibles: en el 8, sin ataque en el cromosoma, no queda nada de «Ataque, fotosíntesis y defensa»', () => {
  const p = ficha('08-cromosoma-circular');
  assert.deepEqual(delGrupo(p, 'capacidades'), []);
  assert.deepEqual(delGrupo(p, 'movimiento'), []); // nadie se mueve
  assert.deepEqual(delGrupo(p, 'cadena'), []);
  assert.deepEqual(delGrupo(p, 'rutas'), ['rutas']);
});

test('visibles: en la segunda parte del 8 queda del grupo solo lo que decide los ataques', () => {
  assert.deepEqual(delGrupo(ficha('08-cromosoma-circular/capacidades'), 'capacidades'),
    ['frecuenciaAtaque', 'aprovechamientoPresa', 'parentesco', 'combate']);
});

test('visibles: con armas se ven los parámetros de cazar que usan, y no los mecanismos que apagan', () => {
  const p = ficha('16-especialistas-y-generalistas');
  assert.deepEqual(delGrupo(p, 'capacidades'), ['frecuenciaAtaque', 'aprovechamientoPresa', 'sigmaCapacidades', 'parentesco']);
  assert.ok(delGrupo(p, 'armas').includes('exponenteArmas') && !delGrupo(p, 'armas').includes('costeDefensaMitad'));
  assert.ok(delGrupo({ ...p, defensaDePago: 'si' }, 'armas').includes('costeDefensaMitad'));
  for (const clave of ['cromosoma', 'cadenaTrofica', 'rutas', 'uniones']) assert.ok(!interviene(clave, p), clave);
  assert.deepEqual(delGrupo(ficha('01-coste-de-moverse'), 'armas'), ['armas']);
  for (const carpeta of ['06-ataque-fotosintesis-defensa', '08-cromosoma-circular', '17-rutas-metabolicas', '04-depredadores']) {
    assert.deepEqual(delGrupo(ficha(carpeta), 'armas'), [], carpeta);
  }
});

test('visibles: de los mecanismos apagados solo se ve el interruptor', () => {
  const p = ficha('01-coste-de-moverse');
  for (const [grupo, interruptor] of [['capacidades', 'capacidades'], ['cromosoma', 'cromosoma'], ['rutas', 'rutas'], ['cadena', 'cadenaTrofica']]) {
    assert.deepEqual(delGrupo(p, grupo), [interruptor]);
  }
  // Los que solo se ofrecen con el cromosoma (los demás mecanismos no los admiten).
  assert.deepEqual(delGrupo(p, 'parasitos'), []);
  assert.deepEqual(delGrupo(ficha('08-cromosoma-circular'), 'parasitos'), ['parasitos']);
  assert.ok(delGrupo(ficha('24-parasitos'), 'parasitos').includes('umbralInfeccion'));
  assert.deepEqual(delGrupo(p, 'uniones'), ['uniones']);
  assert.deepEqual(delGrupo(ficha('04-depredadores'), 'uniones'), []); // tampoco las uniones con la cadena trófica
  assert.ok(delGrupo(ficha('25-colonias'), 'uniones').includes('probDefensaUnida'));
  assert.deepEqual(delGrupo(p, 'luz'), ['zonasLuz']);
  assert.deepEqual(delGrupo(ficha('17-rutas-metabolicas'), 'luz'), []);
  assert.ok(delGrupo(ficha('27-competencia-por-la-luz'), 'luz').includes('suerteAltura'));
  assert.ok(!delGrupo({ ...ficha('27-competencia-por-la-luz'), ordenLuz: 'sorteo' }, 'luz').includes('suerteAltura'));
});

test('visibles: un mecanismo encendido se puede apagar siempre', () => {
  for (const carpeta of EXPERIMENTOS) {
    const p = ficha(carpeta);
    if (p.cromosoma === 'si') assert.ok(interviene('cromosoma', p), carpeta);
    else if (p.capacidades !== 'no') assert.ok(interviene('capacidades', p), carpeta);
    if (p.cadenaTrofica === 'si') assert.ok(interviene('cadenaTrofica', p), carpeta);
    if (p.rutas === 'si') assert.ok(interviene('rutas', p), carpeta);
  }
});

test('visibles: lo que aún actúa sobre el mundo en marcha sigue a la vista hasta reiniciar', () => {
  const enMundo = validar({ capacidades: 'absolutas' });
  const panel = validar({});
  assert.ok(!clavesVisibles(panel).has('frecuenciaAtaque'));
  const claves = clavesVisibles(panel, enMundo);
  assert.ok(claves.has('frecuenciaAtaque'));   // se aplica en marcha
  assert.ok(!claves.has('ataqueInicialMax'));  // solo cuenta al reiniciar, y ya no contará
});

test('visibles: los colores del mapa son los de los mecanismos encendidos', () => {
  const de = (carpeta) => COLORES.filter((c) => colorConSentido(c, ficha(carpeta)));
  const comunes = ['llenado', 'edad'];
  const genes = ['cap', 'umbral', 'reserva']; // en el 8 y el 17 son iguales en todos y no mutan
  assert.deepEqual(de('08-cromosoma-circular').sort(), [...comunes, 'rgb', 'fotosintesis', 'neutra'].sort());
  assert.deepEqual(de('17-rutas-metabolicas').sort(), [...comunes, 'rutas', 'numeroRutas'].sort());
  assert.deepEqual(de('32-nutrientes-y-toxicos').sort(), [...comunes, 'rutas', 'numeroRutas'].sort());
  assert.deepEqual(de('01-coste-de-moverse').sort(), [...comunes, ...genes, 'vel', 'testigoVel'].sort());
  assert.ok(de('04-depredadores').includes('cadena') && !de('04-depredadores').includes('rgb'));
});

test('visibles: las cifras de un gen leído del cromosoma y su color salen al encender su opción', () => {
  const p = ficha('08-cromosoma-circular');
  const casos = [['almacen', ['almacenSinCodigo', 'almacenNivelMaximo'], 'cap'], ['umbral', ['umbralSinCodigo', 'umbralNivelMaximo'], 'umbral'],
    ['reserva', ['reservaSinCodigo', 'reservaNivelMaximo'], 'reserva'], ['distancia', ['distanciaSinCodigo', 'distanciaNivelMaximo'], 'distCria'],
    ['longevidad', ['riesgoNivelMaximo'], null]];
  for (const [gen, cifras, color] of casos) {
    const con = { ...p, [`${gen}Cromosoma`]: 'si' };
    assert.ok(interviene(`${gen}Cromosoma`, p), gen);
    for (const c of cifras) assert.deepEqual([interviene(c, p), interviene(c, con)], [false, true], c);
    if (color) assert.deepEqual([colorConSentido(color, p), colorConSentido(color, con)], [false, true], color);
  }
});

test('visibles: poner una mutación a 0 en marcha no esconde lo que ya ha cambiado', () => {
  const quietos = ficha('08-cromosoma-circular');
  const alCrear = conLoVivido(quietos);
  assert.ok(!colorConSentido('cap', alCrear) && !clavesVisibles(quietos, alCrear).has('costeMovimiento'));
  const mutando = conLoVivido({ ...quietos, sigmaLog: 0.1, sigmaVelocidad: 0.03 }, alCrear);
  const otraVezA0 = conLoVivido(quietos, mutando);
  assert.ok(colorConSentido('cap', otraVezA0) && colorConSentido('vel', otraVezA0));
  assert.ok(clavesVisibles(quietos, otraVezA0).has('costeMovimiento'));
});

test('visibles: con luz uniforme, el día en que se empieza solo se ve si algo depende de la fecha', () => {
  const uniforme = { ...PEQUENO, modoLuz: 'uniforme', diasPorAnio: 20, poblacionArranque: 80 };
  const cromosoma = { ...uniforme, cromosoma: 'si' };
  const ve = (cambios) => interviene('diaInicial', validar(cambios));
  assert.ok(ve({ ...uniforme, modoLuz: 'binaria' }));
  assert.ok(ve({ ...uniforme, modoLuz: 'elevacion' }));
  assert.ok(!ve(uniforme));
  assert.ok(!ve(cromosoma));
  assert.ok(!ve({ ...cromosoma, toxicos: 1 })); // están desde el principio
  // Medio año de diferencia, y se corre más de un año: escondido no cambia nada; a la vista, sí.
  const correr = (cambios, diaInicial) => huella(validar({ ...cambios, diaInicial }), 30 * PEQUENO.ciclosPorDia);
  for (const cambios of [uniforme, cromosoma, { ...cromosoma, toxicos: 1 }]) assert.deepEqual(correr(cambios, 10), correr(cambios, 0));
  for (const cambios of [
    { ...uniforme, aniosCambioLuz: 1, gananciaFinal: 6 },
    { ...cromosoma, toxicos: 1, inicioToxicos: 1 },
    { ...cromosoma, toxicos: 1, aniosSubidaToxicos: 1 },
  ]) {
    assert.ok(ve(cambios), JSON.stringify(cambios));
    assert.notDeepEqual(correr(cambios, 10), correr(cambios, 0), JSON.stringify(cambios));
  }
  // En un mundo tan pequeño puede que nadie lo note: se mira si ha pasado ya, a los 2 días.
  const trasDosDias = (cambios, diaInicial) => {
    const mundo = crearMundo(validar({ ...cambios, diaInicial }), 7);
    sembrar(mundo);
    avanzar(mundo, 2 * PEQUENO.ciclosPorDia);
    return mundo;
  };
  const ambiente = { ...cromosoma, aniosAmbiente: 1 };
  assert.ok(ve(ambiente));
  assert.deepEqual([0, 19].map((dia) => trasDosDias(ambiente, dia).cambiosAmbiente), [0, 1]);
  const parasitos = { ...cromosoma, poblacionArranque: 0, parasitos: 'si', anioParasitos: 1 };
  assert.ok(ve(parasitos));
  assert.deepEqual([0, 19].map((dia) => Boolean(trasDosDias(parasitos, dia).parasitos.sembrados)), [false, true]);
});

test('visibles: en el 19 se ven las dos reglas de longitud, el máximo de letras y su color', () => {
  const p = ficha('19-longitud-del-cromosoma');
  assert.ok(p.mutacionLongitudCiclo > 0 && p.mutacionLongitud === 0);
  for (const clave of ['mutacionLongitudCiclo', 'mutacionLongitud', 'longitudMaxima']) assert.ok(interviene(clave, p), clave);
  assert.ok(colorConSentido('letras', p));
  assert.ok(!interviene('longitudMaxima', { ...p, mutacionLongitudCiclo: 0 }));
  assert.ok(!colorConSentido('letras', { ...p, mutacionLongitudCiclo: 0 }));
});
