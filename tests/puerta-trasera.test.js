// Réplica de la «puerta trasera» (experimento 8): la medida automática y los criterios.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearSeguidor, techoDeDefensa, porCamino, umbralPorFila, TOPE, FRANJAS } from '../herramientas/puerta-trasera-medida.mjs';
import { veredicto, colaBinomial, caminoDelMundo, faltaPara, diferenciaPareada, descendenciaRelativa } from '../herramientas/puerta-trasera-analisis.mjs';
import { nivelDe, tablaDeCodigo, nivelViable, CIFRA_POR_NIVEL } from '../js/motor/cromosoma.js';
import { validar } from '../js/motor/parametros.js';
import { crearMundo, sembrar } from '../js/motor/mundo.js';
import { avanzar } from '../js/motor/ciclo.js';
import { estadoDeMundo, mundoDeEstado, empaquetar, desempaquetar } from '../js/motor/serializar.js';
import { readFileSync } from 'node:fs';

const p = JSON.parse(readFileSync(new URL('../experimentos/08-cromosoma-circular/replica-puerta-trasera/parametros.json', import.meta.url), 'utf8')).parametros;
const L = p.longitudCromosoma, tabla = tablaDeCodigo(p.semillaCodigo), viable = nivelViable(p, p.capacidadInicialMax);

test('puerta trasera: los parámetros de la réplica están completos y son válidos', () => {
  assert.deepEqual(validar(p), p);
});

test('puerta trasera: los techos son los del artículo', () => {
  // 02:57, semilla 1: fotosíntesis en 17 y defensa en 11, 4,38; con la fotosíntesis en 6, 14.
  assert.equal(techoDeDefensa(17, 11, L, tabla, viable), 4.375);
  assert.equal(techoDeDefensa(6, 11, L, tabla, viable), 14);
  assert.equal(techoDeDefensa(3, 29, L, tabla, viable), 3.125);
});

/** Cromosoma con el gen de la fotosíntesis en `f` (o sin él, −1) y el de la defensa en `d` con `nd` letras de nivel; el resto, letras que no dan nada. */
function cromosoma(f, d, primero) {
  const v = new Uint8Array(L).fill(3);
  const pon = (pos, sec) => { if (pos >= 0) for (let k = 0; k < 17; k++) v[(pos + k) % L] = sec[k]; };
  if (primero === 'F') { pon(d, tabla.defensa); pon(f, tabla.fotosintesis); } else { pon(f, tabla.fotosintesis); pon(d, tabla.defensa); }
  return v;
}
function foto(lista) {
  const N = lista.length, crom = new Uint8Array(N * L), F = [], A = [], D = [];
  lista.forEach((x, i) => {
    crom.set(x.v, i * L);
    F.push(CIFRA_POR_NIVEL * nivelDe(x.v, 0, L, tabla.fotosintesis)); D.push(CIFRA_POR_NIVEL * nivelDe(x.v, 0, L, tabla.defensa)); A.push(CIFRA_POR_NIVEL * (x.a ?? 0));
  });
  return { N, F, A, D, porNivel: CIFRA_POR_NIVEL, crom, L };
}
// Topada: fotosíntesis en 17 y defensa en 11, con las letras en conflicto para la fotosíntesis salvo el código de la defensa.
function topada() {
  const v = cromosoma(17, 11, 'F');
  return { v };
}
const libre = () => ({ v: cromosoma(6, 11, 'D') });
const cazadora = () => ({ v: cromosoma(-1, 11, 'D'), a: 5 });

test('puerta trasera: los cromosomas de prueba son lo que dicen', () => {
  const t = foto([topada(), libre(), cazadora()]);
  const nivel = (x) => x / CIFRA_POR_NIVEL;
  assert.ok(nivel(t.F[0]) > viable && nivel(t.D[0]) > 0 && nivel(t.D[0]) <= 4.375);
  assert.ok(nivel(t.F[1]) > viable && nivel(t.D[1]) >= 5.375);
  assert.ok(t.F[2] === 0 && t.A[2] > 0);
});

function seguir(pasos) {
  const s = crearSeguidor(p);
  let c;
  pasos.forEach((x, t) => { c = s.muestra(t, foto([x()]), [t === 0 ? -1 : 0]); });
  return { s, c };
}

test('puerta trasera: tres muestras sin el gen, y vuelta con más techo, es escapar por la caza', () => {
  const { s, c } = seguir([topada, cazadora, cazadora, cazadora, libre]);
  assert.equal(s.aperturas.length, 1);
  assert.equal(s.aperturas[0].camino, 'caza');
  assert.equal(s.aperturas[0].mueve, 'F');
  assert.equal(c.reales.caza, 1);
  assert.deepEqual(c.nuevas, [0]);
});

test('puerta trasera: con menos tiempo sin luz el camino es débil, y sin dejar de ser planta, directo', () => {
  assert.equal(seguir([topada, cazadora, cazadora, libre]).s.aperturas[0].camino, 'debil');
  const { s, c } = seguir([topada, topada, libre]);
  assert.equal(s.aperturas[0].camino, 'directo');
  assert.equal(c.reales.directo, 1);
  assert.deepEqual(c.nuevas, []);
});

test('puerta trasera: volver a estar topada deshace la apertura; quien nunca estuvo topado no escapa', () => {
  const { c } = seguir([topada, libre, topada]);
  assert.equal(c.topadas, 1);
  assert.equal(c.reales.directo + c.abiertas.directo, 0);
  const otro = seguir([libre, cazadora, cazadora, cazadora, libre]);
  assert.equal(otro.s.aperturas.length, 0);
  assert.equal(otro.c.libres, 1);
});

test('puerta trasera: lo abierto antes de bifurcar no cuenta después', () => {
  const s = crearSeguidor(p);
  s.muestra(0, foto([topada()]), [-1]);
  s.muestra(1, foto([libre()]), [0]);
  s.bifurcar();
  const c = s.muestra(2, foto([libre()]), [0]);
  assert.equal(c.previas, 1);
  assert.equal(c.reales.directo, 0);
});

test('puerta trasera: medir no cambia la simulación, y el reparto de la población cuadra', () => {
  const q = { ...p, columnas: 40, filas: 36 };
  const a = crearMundo(q, 5), b = crearMundo(q, 5);
  sembrar(a); sembrar(b);
  a.rastroLargo = 1; a.rastro = new Int32Array(a.capacidad).fill(-1);
  const s = crearSeguidor(a.p);
  for (let t = 0; t < 12; t++) {
    avanzar(a, 10 * q.ciclosPorDia); avanzar(b, 10 * q.ciclosPorDia);
    const c = s.muestra(t, { N: a.N, F: a.fotosintesis, A: a.ataque, D: a.defensa, porNivel: CIFRA_POR_NIVEL, crom: a.cromosoma, L }, a.rastro);
    for (let i = 0; i < a.N; i++) a.rastro[i] = i;
    assert.equal(c.plantas + c.cazadoras + c.nada, a.N);
  }
  assert.equal(a.N, b.N);
  assert.deepEqual(a.energia.slice(0, a.N), b.energia.slice(0, b.N));
});

test('puerta trasera: el brazo que no toca nada es el mismo mundo, y sigue los mismos linajes', () => {
  const q = { ...p, columnas: 40, filas: 36 };
  const seguirDesde = (m, s, desde, n) => {
    let c;
    for (let t = desde; t < desde + n; t++) {
      avanzar(m, 10 * q.ciclosPorDia);
      c = s.muestra(t, { N: m.N, F: m.fotosintesis, A: m.ataque, D: m.defensa, porNivel: CIFRA_POR_NIVEL, crom: m.cromosoma, L }, m.rastro);
      for (let i = 0; i < m.N; i++) m.rastro[i] = i;
    }
    return c;
  };
  const rastro = (m) => { m.rastroLargo = 1; m.rastro = new Int32Array(m.capacidad).fill(-1); for (let i = 0; i < m.N; i++) m.rastro[i] = i; };
  const a = crearMundo(q, 5);
  sembrar(a); rastro(a);
  const sa = crearSeguidor(a.p);
  seguirDesde(a, sa, 0, 30);
  const e = desempaquetar(empaquetar({ mundo: estadoDeMundo(a), seg: sa.guardar() }));
  const b = mundoDeEstado(e.mundo);
  rastro(b);
  const ca = seguirDesde(a, sa, 30, 30), cb = seguirDesde(b, crearSeguidor(b.p, e.seg), 30, 30);
  assert.ok(a.N > 0);
  assert.deepEqual(ca, cb);
  assert.deepEqual(a.energia.slice(0, a.N), b.energia.slice(0, b.N));
});

test('puerta trasera: con la frecuencia de ataque a 0 nadie se come a nadie', () => {
  const m = crearMundo({ ...p, columnas: 40, filas: 36, frecuenciaAtaque: 0 }, 5);
  sembrar(m);
  avanzar(m, 200 * p.ciclosPorDia);
  assert.equal(m.cont.muertesDepredacion, 0);
  assert.equal(m.cont.encuentros, 0);
});

test('puerta trasera: los criterios dan el veredicto escrito en la ficha', () => {
  assert.equal(colaBinomial(5, 5), 1 / 32);
  assert.ok(Math.abs(colaBinomial(7, 8) - 9 / 256) < 1e-12);
  assert.equal(colaBinomial(0, 0), 1);
  const b = (camino) => ({ escapa: camino !== null, logroPorCamino: { caza: camino === 'caza' ? 3 : null }, mejor: { reales: [camino === 'caza' ? 0.4 : 0, 0, 0, camino === 'directo' ? 0.4 : 0] } });
  const mundo = (c, t, s) => ({ caza: b(c), tapiada: b(t), sinataque: b(s) });
  const rep = (n, ...x) => Array.from({ length: n }, () => mundo(...x));
  assert.equal(caminoDelMundo(b('directo')), 'directo');
  assert.match(veredicto(rep(5, 'caza', null, null)).veredicto, /pocos mundos/);
  assert.match(veredicto([...rep(8, 'caza', null, null), ...rep(6, null, null, null)]).veredicto, /^SE CONFIRMA.*; es el camino habitual, y hace falta$/);
  assert.match(veredicto([...rep(8, 'caza', null, null), ...rep(5, 'directo', 'directo', null)]).veredicto, /^SE CONFIRMA.*no se ha demostrado que sea el camino habitual$/);
  assert.match(veredicto([...rep(1, 'caza', null, null), ...rep(24, 'directo', 'directo', null)]).veredicto, /anécdota/);
  // Con pocos mundos no se puede decir que es una anécdota.
  assert.match(veredicto([...rep(1, 'caza', null, null), ...rep(14, 'directo', 'directo', null)]).veredicto, /^NO CONCLUYENTE$/);
  assert.match(veredicto([...rep(8, 'caza', 'directo', null), ...rep(17, null, null, null)]).veredicto, /apenas cambia/);
  const [a, z] = diferenciaPareada(4, 1, 25);
  assert.ok(a < 0 && z > 0.28 && z < 0.29);
  assert.match(veredicto([...rep(3, 'caza', null, null), ...rep(11, null, null, null)]).veredicto, /^NO CONCLUYENTE$/);
  assert.equal(TOPE, 7);
  assert.deepEqual(porCamino([{ camino: 'caza', max: 0.2 }, { camino: 'caza', max: 0.0001 }], 'max').caza, [2, 1, 1, 1]);
});

test('puerta trasera: no se analiza hasta que toda semilla empezada esté acabada y se llegue al objetivo', () => {
  const buena = { empezada: {}, raiz: { bifurca: 100, abiertasAntes: 0 }, caza: {}, tapiada: {} }, mala = { empezada: {}, raiz: { bifurca: null } };
  const R = {};
  for (let k = 0; k < 24; k++) R[1001 + k] = buena;
  assert.match(faltaPara(R), /24 mundos/);
  R[1025] = mala; R[1026] = buena;
  assert.equal(faltaPara(R), null);
  assert.match(faltaPara({ ...R, 1027: { empezada: {} } }), /sin acabar: 1/);
  assert.match(faltaPara({ ...R, 1027: { ...buena, tapiada: undefined } }), /sin acabar: 1/);
  const todas = {};
  for (let k = 1001; k <= 1080; k++) todas[k] = mala;
  assert.equal(faltaPara(todas), null);
});

test('puerta trasera: se apunta el ataque y lo que ha comido el linaje', () => {
  const s = crearSeguidor(p);
  s.muestra(0, foto([topada()]), [-1]);
  s.muestra(1, { ...foto([topada()]), comido: [151] }, [0]);
  const c = s.muestra(2, { ...foto([{ ...libre(), a: 4 }]), comido: [0] }, [0]);
  const x = s.aperturas[0];
  assert.equal(x.ataqueTopada, 0);
  assert.equal(x.ataqueAbrir, 4);
  assert.ok(x.dietaTopada > 0.045 && x.dietaTopada < 0.055 && x.dietaAbrir < x.dietaTopada);
  assert.equal(c.perfil.directo[1], 4);
  assert.equal(c.reales5.directo, 1);
});

test('puerta trasera: el umbral de «planta» es el de cada fila', () => {
  const u = umbralPorFila(p), n = p.filas;
  const en = (lat) => u[Math.round(((90 - lat) * n) / 180 - 0.5)];
  assert.ok(Math.abs(en(0) - 1.14) < 0.01 && Math.abs(en(60) - 2.2) < 0.06 && en(80) > 5);
  assert.ok(Math.abs(u[3] - u[n - 4]) < 1e-9); // los dos hemisferios, iguales
  // Con luz uniforme es el del motor en todas partes; con luz binaria todas las latitudes tienen medio día de media.
  assert.ok(umbralPorFila({ ...p, modoLuz: 'uniforme' }).every((x) => x === viable));
  assert.ok(umbralPorFila({ ...p, modoLuz: 'binaria' }).every((x) => Math.abs(x / viable - 1) < 0.02));
});

test('puerta trasera: el umbral por fila es el de la luz que da el motor', () => {
  // Lo que ingresa en un día un tablero recién sembrado, contando la luz que no le cabe, medido en gastos.
  const u = umbralPorFila(p), q = { ...p, frecuenciaAtaque: 0 };
  const m = crearMundo(q, 5);
  sembrar(m);
  const antes = m.cont.ingreso + m.cont.desperdicio, N = m.N;
  let esperada = 0;
  for (let i = 0; i < N; i++) esperada += (m.fotosintesis[i] / CIFRA_POR_NIVEL / u[m.fila[i]]);
  avanzar(m, q.ciclosPorDia);
  // Es un día suelto y no la media del año: con todo el tablero la diferencia es pequeña.
  const gasto = (p.mantenimiento + p.costeCapacidad * p.capacidadInicialMax) * q.ciclosPorDia;
  const real = (m.cont.ingreso + m.cont.desperdicio - antes) / gasto;
  assert.ok(esperada > 0 && Math.abs(real / esperada - 1) < 0.1, `${real} frente a ${esperada}`);
});

test('puerta trasera: en una fila con poca luz la misma planta no cubre gastos, y eso solo no es salir por la caza', () => {
  const polo = 3, ecuador = p.filas / 2, s = crearSeguidor(p);
  // La topada de siempre, con un nivel de fotosíntesis que solo da para vivir lejos de los polos.
  const tenue = () => { const { v } = topada(); for (const q of [21, 22, 23]) v[q] = (v[q] + 1) % 5; return { v }; };
  const F = foto([tenue()]).F[0] / CIFRA_POR_NIVEL;
  assert.ok(F > s.umbral[ecuador] && F < s.umbral[polo]);
  s.muestra(0, { ...foto([tenue()]), fila: [ecuador] }, [-1]);
  let c = s.muestra(1, { ...foto([{ ...tenue(), a: 3 }]), fila: [polo] }, [0]);
  assert.equal(c.topadas, 0);
  assert.equal(c.cazadoras, 1);
  assert.deepEqual(c.soloLatitud, [1, 1]);
  s.muestra(2, { ...foto([tenue()]), fila: [polo] }, [0]);
  s.muestra(3, { ...foto([tenue()]), fila: [polo] }, [0]);
  c = s.muestra(4, { ...foto([libre()]), fila: [ecuador] }, [0]);
  assert.equal(s.aperturas[0].camino, 'latitud');
  assert.deepEqual(c.nuevas, []); // a esas no se las tapia
  assert.equal(c.franjas.todos[0], 1);
  assert.equal(c.franjas.todos.length, FRANJAS + 1);
  // Mudarse de fila sin mover ningún gen no abre ni cierra nada.
  const z = crearSeguidor(p);
  for (const [t, f] of [ecuador, polo, 60, 0, ecuador].entries()) z.muestra(t, { ...foto([tenue()]), fila: [f] }, [t ? 0 : -1]);
  assert.equal(z.aperturas.length + z.mudanzas.length, 0);
});

test('puerta trasera: se cuentan los descendientes de cada grupo, y cuántos tocarían si fueran como las topadas', () => {
  const s = crearSeguidor(p), padres = [...Array.from({ length: 200 }, topada), ...Array.from({ length: 10 }, cazadora)];
  s.muestra(0, foto(Array.from({ length: 210 }, topada)), new Array(210).fill(-1));
  s.muestra(1, foto(padres), padres.map((_, i) => i));
  assert.equal(s.descendencia.topadas[0], 210);
  // De las 200 topadas quedan 100 vivas y 200 crías; de las 10 recién llegadas a no tener el gen, 5 vivas y una cría.
  const padre = [...Array.from({ length: 100 }, (_, i) => i), ...Array.from({ length: 200 }, (_, i) => i), 200, 201, 202, 203, 204, 200];
  const c = s.muestra(2, { ...foto(padre.map((i) => padres[i])), nacido: padre.map((_, i) => ((i >= 100 && i < 300) || i === 305 ? 1 : 0)) }, padre);
  assert.deepEqual(c.crias.topadas, [200, 300, 200]);
  assert.deepEqual(c.crias.recien, [10, 6, 1]);
  assert.deepEqual(s.descendencia.recien, [10, 6, 1, 15, 10]);
  const d = { topadas: [0, 0, 0, 0, 0], recien: [300, 100, 50, 200, 100], cazadoras: [100, 100, 20, 100, 80] };
  const r = descendenciaRelativa([{ descendencia: d }, { descendencia: { ...d, recien: [1, 1, 1, 1, 1] } }], ['recien', 'cazadoras']);
  assert.equal(r.v.length, 1); // el segundo mundo tiene muy pocas
  assert.equal(r.v[0], 200 / 300);
  assert.equal(r.menos, 1);
  s.bifurcar();
  assert.deepEqual(s.descendencia.recien, [0, 0, 0, 0, 0]);
});
