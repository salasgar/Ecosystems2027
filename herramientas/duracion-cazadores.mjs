// Cuánto duran las poblaciones de cazadores, con umbral de parentesco y sin él
// (experimento 8). Se simula una vez con el gen de parentesco puesto pero sin
// efecto (umbral 0) hasta el primer día con `--cazadores` cazadores vivos. Desde
// ese mismo estado salen tres copias que solo difieren en el umbral:
//   sin    0 para todos
//   fijo   el valor de --fijo para todos, sin mutar
//   hered  uno al azar entre 2 y 8 para cada organismo; se hereda con σ 0,5
//
// Cazador: con ataque y con una fotosíntesis que no le cubre gastos. Un linaje
// empieza con un cazador cuyo progenitor no lo era, y lo forman él y sus
// descendientes mientras sigan siendo cazadores. Acaba al morir el último.
// Solo se cuentan los que nacen en los primeros `--nacen` días, y a cada uno se le
// sigue `--sigue` días desde que nace: todos tienen el mismo tiempo para durar.
//
// node herramientas/duracion-cazadores.mjs --parametros F.json --semilla 1
//      [--cazadores 100] [--nacen 100] [--sigue 60] [--fijo 5] [--salida F.json] [nombre=valor …]
import { writeFileSync } from 'node:fs';
import { performance } from 'node:perf_hooks';
import { leerArgumentos } from './argumentos.mjs';
import { crearMundo, sembrar } from '../js/motor/mundo.js';
import { avanzar } from '../js/motor/ciclo.js';
import { estadoDeMundo, mundoDeEstado } from '../js/motor/serializar.js';
import { nivelViable } from '../js/motor/cromosoma.js';
import { crearAzar, uniforme } from '../js/motor/azar.js';

const { parametros, opciones: o } = leerArgumentos(process.argv.slice(2), {
  semilla: 1, cazadores: 100, nacen: 100, sigue: 60, fijo: 5, tope: 1500, salida: null,
});
Object.assign(parametros, {
  parentesco: 'si', umbralParentescoInicialMin: 0, umbralParentescoInicialMax: 0, sigmaUmbralParentesco: 0,
});
const t0 = performance.now();
const base = crearMundo(parametros, o.semilla);
sembrar(base);
const cpd = base.p.ciclosPorDia;
const viable = (nivelViable(base.p, base.p.capacidadInicialMin) * 100) / 14;
const esCazador = (w, i) => w.ataque[i] > 0 && w.fotosintesis[i] <= viable;

const cuantos = (w) => { let c = 0; for (let i = 0; i < w.N; i++) if (esCazador(w, i)) c++; return c; };
while (cuantos(base) < o.cazadores) {
  if (base.t / cpd >= o.tope) { console.error(`semilla ${o.semilla}: en ${o.tope} días no llega a ${o.cazadores} cazadores`); process.exit(1); }
  avanzar(base, cpd);
}
const estado = estadoDeMundo(base);
const inicio = base.t;
const total = o.nacen + o.sigue;

/** Sigue los linajes de cazadores de una de las tres copias. */
function seguir(brazo) {
  const w = mundoDeEstado(estado);
  const azar = crearAzar(1000 + o.semilla);
  if (brazo === 'fijo') w.umbralParentesco.fill(o.fijo, 0, w.N);
  if (brazo === 'hered') {
    for (let i = 0; i < w.N; i++) w.umbralParentesco[i] = 2 + 6 * uniforme(azar);
    w.p.sigmaUmbralParentesco = 0.5;
  }
  // `fundador` no influye en la simulación: aquí lleva el número de linaje.
  // 0: no es cazador. 1: cazador de un linaje anterior a la separación (no se cuenta).
  for (let i = 0; i < w.N; i++) w.fundador[i] = esCazador(w, i) ? 1 : 0;
  const linajes = [null, null];
  w.alMorir = (i, t, inanicion, _x, comido) => {
    const l = linajes[w.fundador[i]];
    if (!l || t >= l.ini + o.sigue * cpd) return;
    if (inanicion) l.hambre++; else if (comido) l.comidos++; else l.azar++;
  };
  let sumaCaz = 0, sumaDef = 0, sumaUmbral = 0, dias = 0;
  const c0 = { ...w.cont };
  for (let c = 0; c < total * cpd; c++) {
    avanzar(w, 1);
    const t = w.t - 1;
    for (let i = 0; i < w.N; i++) {
      if (w.nacimiento[i] === t) {
        if (!esCazador(w, i)) w.fundador[i] = 0;
        else if (w.fundador[i] === 0) {
          w.fundador[i] = linajes.length;
          linajes.push({ ini: t, fin: t, n: 0, pico: 0, hambre: 0, comidos: 0, azar: 0 });
        }
      }
      const f = w.fundador[i];
      if (f > 1) linajes[f].n++;
    }
    for (let f = 2; f < linajes.length; f++) {
      const l = linajes[f];
      if (l.n > 0 && t < l.ini + o.sigue * cpd) { l.fin = t + 1; if (l.n > l.pico) l.pico = l.n; }
      l.n = 0;
    }
    if (c % cpd === 0) {
      dias++;
      let d = 0, u = 0;
      for (let i = 0; i < w.N; i++) { if (w.fundador[i] > 0) sumaCaz++; d += w.defensa[i]; u += w.umbralParentesco[i]; }
      sumaDef += (0.14 * d) / w.N; sumaUmbral += u / w.N;
    }
  }
  const g = linajes.slice(2).filter((l) => l.ini < inicio + o.nacen * cpd);
  const dep = w.cont.muertesDepredacion - c0.muertesDepredacion;
  return {
    linajes: g.map((l) => ({ dura: (l.fin - l.ini) / cpd, pico: l.pico, hambre: l.hambre, comidos: l.comidos, azar: l.azar })),
    cazadores: sumaCaz / dias, defensa: sumaDef / dias, umbral: sumaUmbral / dias, cazas: dep / total,
    perdonados: (w.cont.perdonados - c0.perdonados) / (w.cont.encuentros - c0.encuentros),
  };
}

const res = { semilla: o.semilla, separacion: inicio / cpd, organismos: base.N, brazos: {} };
for (const b of ['sin', 'fijo', 'hered']) {
  const r = seguir(b);
  res.brazos[b] = r;
  const de10 = r.linajes.filter((l) => l.pico >= 10);
  const media = (v) => v.reduce((s, x) => s + x, 0) / v.length;
  console.log(`semilla ${o.semilla} · día ${res.separacion} · ${b} · linajes ${r.linajes.length} · duran 30 días ${r.linajes.filter((l) => l.dura >= 30).length}`
    + ` · con pico de 10 o más ${de10.length}, duran ${media(de10.map((l) => l.dura)).toFixed(1)} días · cazadores ${r.cazadores.toFixed(0)}`
    + ` · defensa ${r.defensa.toFixed(2)} · umbral ${r.umbral.toFixed(2)} · perdonados ${(100 * r.perdonados).toFixed(0)} % · ${((performance.now() - t0) / 1000).toFixed(0)} s`);
}
if (o.salida) writeFileSync(o.salida, JSON.stringify(res));
