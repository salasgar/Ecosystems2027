// Trueque (experimento 26): simula una serie (unos parámetros, varias semillas) y deja las
// medidas de cada semilla en un JSON. El informe lo hace herramientas/trueque-analisis.mjs.
//
//   node herramientas/trueque.mjs --parametros archivo.json --serie NOMBRE --salida CARPETA
//        [--semillas 1,2,3] [--anios 25] [--hilos 6] [--limite 0] [clave=valor ...]
//        --limite S: pasados S segundos no se empieza otra semilla (0: sin límite)
//
// La semilla que ya tenga su JSON no se repite: se puede cortar y volver a lanzar. De la
// semilla 1 queda además el mundo final (SERIE-1.eco, se abre en la app).
//
// Medidas (las definiciones, en la ficha). Un registro por año:
//   - medias de 10 fotos (cada 35 días), por distancia a la frontera (1 = la columna que la toca):
//     organismos, disposición, testigo, velocidad y su testigo, quién tiene los dos minerales
//     para criar, quién ha dado de los dos en su vida (`intermediarios`; puede ser un ir y venir, no un oficio) y cuántos están en la zona
//     contraria a la que los vio nacer;
//   - cuentas del año: nacimientos, muertes, tratos (y dónde), crías por distancia y lo que pasa
//     de una zona a otra por trueque y a pie;
//   - nueve seguimientos al año, de 11 días: se marca a todos los vivos, se mira durante 1 día quién
//     hace algún trato y, durante los 10 siguientes, cuántas crías tiene cada uno y si sigue vivo.
//     Se compara dentro de cada columna, zona y clase de edad. De ahí salen dos cosas: la
//     diferencia entre quien ha comerciado y quien no, y la pendiente de los descendientes sobre
//     la disposición y sobre el testigo;
//   - origen: qué parte de los vivos desciende de quienes hace 2 años estaban junto a la frontera.
//
// Medir no gasta azar del mundo ni cambia nada. Misma semilla y parámetros, mismo resultado.

import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { existsSync, mkdirSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

import { crearMundo, sembrar, activarRastro } from '../js/motor/mundo.js';
import { avanzar } from '../js/motor/ciclo.js';
import { guardarSimulacion } from '../js/motor/serializar.js';
import { leerArgumentos } from './argumentos.mjs';

const FOTOS = 10;                  // por año
const SEGUIMIENTOS = [1, 2, 3, 4, 5, 6, 7, 8, 9]; // después de estas fotos (duran 11 días y las fotos van cada 35: no se pisan)
const DIAS_CLASIFICAR = 1;
const DIAS_CONTAR = 10;
const EDADES = [0, 2, 5, 10, 20];  // clases de edad, en días
const ANIOS_ORIGEN = 2;
const CUENTAS = ['nacimientos', 'muertesInanicion', 'muertesAzar', 'cambiosLogrados', 'pasos'];

const red = (v, n = 5) => (Number.isFinite(v) ? Number(v.toPrecision(n)) : null);

function simular({ parametros, semilla, anios, serie }) {
  const empieza = Date.now();
  const m = crearMundo(parametros, semilla);
  sembrar(m);
  activarRastro(m, 1); // distancia a la frontera del antepasado, en la última anotación
  const T = m.trueque;
  const D = m.p.ciclosPorDia;
  const A = m.p.diasPorAnio;
  const q = m.p.mineralPorCria;
  const P = Math.max(...T.profundidad); // distancias posibles: 1..P
  const cadaFoto = Math.floor(A / FOTOS);
  const registros = [];

  const foto = (r) => {
    r.fotos++;
    for (let i = 0; i < m.N; i++) {
      const c = m.col[i];
      const z = T.profundidad[c] - 1;
      r.n[z]++;
      r.disposicion[z] += T.disposicion[i];
      r.testigo[z] += T.testigoDisposicion[i];
      r.precio[z] += Math.log(T.precio[i]);
      r.testigoPrecio[z] += Math.log(T.testigoPrecio[i]);
      r.vel[z] += m.vel[i];
      r.testigoVel[z] += m.testigoVel[i];
      if (T.mineralA[i] >= q && T.mineralB[i] >= q) r.listos[z]++;
      if (T.dioA[i] + T.dioB[i] > 0) r.comerciantes[z]++;
      if (T.dioA[i] > 0 && T.dioB[i] > 0) r.intermediarios[z]++;
      if (T.zona[c] !== T.zona[T.colNacer[i]]) r.forasteros[z]++;
      r.reparto[Math.min(1, z >> 1)][Math.min(9, Math.floor(T.disposicion[i] * 10))]++; // junto a la frontera (1 y 2) y el resto
    }
  };

  /** Seguimiento de 11 días a partir de ahora. */
  const seguir = (r) => {
    const N = m.N;
    const tratos = new Float64Array(N);
    for (let i = 0; i < N; i++) { T.marca[i] = i; tratos[i] = T.dioA[i] + T.dioB[i]; }
    T.criasMarcadas = new Float64Array(N);
    avanzar(m, DIAS_CLASIFICAR * D);
    const quienes = []; // [marca, estrato, distancia − 1, ha comerciado, disposición, testigo]
    for (let i = 0; i < m.N; i++) {
      const k = T.marca[i];
      if (k < 0) continue;
      const edad = (m.t - m.nacimiento[i]) / D;
      let e = EDADES.length - 1;
      while (edad < EDADES[e]) e--;
      quienes.push([k, m.col[i] * EDADES.length + e, T.profundidad[m.col[i]] - 1, T.dioA[i] + T.dioB[i] > tratos[k] ? 1 : 0, T.disposicion[i], T.testigoDisposicion[i]]);
    }
    T.criasMarcadas.fill(0);
    avanzar(m, DIAS_CONTAR * D);
    const vivo = new Uint8Array(N);
    for (let i = 0; i < m.N; i++) if (T.marca[i] >= 0) { vivo[T.marca[i]] = 1; T.marca[i] = -1; }
    const estratos = new Map();
    for (const x of quienes) {
      if (!estratos.has(x[1])) estratos.set(x[1], []);
      estratos.get(x[1]).push([x[3], x[4], x[5], T.criasMarcadas[x[0]], vivo[x[0]], x[2]]);
    }
    T.criasMarcadas = null;
    for (const g of estratos.values()) {
      if (g.length < 2) continue;
      const z = g[0][5];
      const med = (h) => g.reduce((a, x) => a + h(x), 0) / g.length;
      const w = (x) => x[3] + x[4]; // descendientes: las crías y él mismo si sigue vivo
      const mw = med(w);
      // Pendiente dentro del estrato, sobre la disposición y sobre el testigo.
      for (const [k, lista] of [[1, r.pendiente], [2, r.pendienteTestigo]]) {
        const mg = med((x) => x[k]);
        for (const x of g) { lista[z][0] += (x[k] - mg) * (w(x) - mw); lista[z][1] += (x[k] - mg) ** 2; }
      }
      r.seguidos[z][0] += g.length;
      r.seguidos[z][1] += g.length * mw;
      // Quien ha comerciado frente a quien no, dentro del estrato.
      const si = g.filter((x) => x[0] === 1);
      const no = g.filter((x) => x[0] === 0);
      if (!si.length || !no.length) continue;
      const peso = (si.length * no.length) / g.length;
      const de = (v, h) => v.reduce((a, x) => a + h(x), 0) / v.length;
      const s = r.comercio[z];
      s[0] += peso;
      s[1] += peso * de(si, (x) => x[3]); s[2] += peso * de(no, (x) => x[3]); // crías
      s[3] += peso * de(si, (x) => x[4]); s[4] += peso * de(no, (x) => x[4]); // siguen vivos
    }
  };

  for (let anio = 1; anio <= anios && m.N > 0; anio++) {
    const ceros = () => new Array(P).fill(0);
    const filas = (k) => Array.from({ length: P }, () => new Array(k).fill(0));
    const r = {
      anio, fotos: 0, n: ceros(), disposicion: ceros(), testigo: ceros(), precio: ceros(), testigoPrecio: ceros(), vel: ceros(), testigoVel: ceros(),
      listos: ceros(), comerciantes: ceros(), intermediarios: ceros(), forasteros: ceros(), reparto: [new Array(10).fill(0), new Array(10).fill(0)],
      pendiente: filas(2), pendienteTestigo: filas(2), seguidos: filas(2), comercio: filas(5),
    };
    const antes = { ...m.cont };
    const antesT = { ...T.cuentas };
    const tratos = T.tratosEn.slice();
    const crias = T.criasEn.slice();
    const principio = m.t;
    if ((anio - 1) % ANIOS_ORIGEN === 0) {
      r.origenAntes = T.profundidad ? ceros() : null;
      for (let i = 0; i < m.N; i++) { m.rastro[i] = T.profundidad[m.col[i]]; r.origenAntes[m.rastro[i] - 1]++; }
    }
    for (let k = 1; k <= FOTOS; k++) {
      avanzar(m, principio + k * cadaFoto * D - m.t);
      foto(r);
      if (SEGUIMIENTOS.includes(k)) seguir(r);
    }
    avanzar(m, principio + A * D - m.t);
    if (anio % ANIOS_ORIGEN === 0) {
      r.origenDespues = ceros(); // de dónde vienen los vivos
      for (let i = 0; i < m.N; i++) if (m.rastro[i] > 0) r.origenDespues[m.rastro[i] - 1]++;
    }
    for (const c of ['disposicion', 'testigo', 'precio', 'testigoPrecio', 'vel', 'testigoVel', 'listos', 'comerciantes', 'intermediarios', 'forasteros']) {
      for (let z = 0; z < P; z++) r[c][z] = red(r[c][z] / r.n[z]);
    }
    for (let z = 0; z < P; z++) r.n[z] = red(r.n[z] / r.fotos);
    for (const c of ['pendiente', 'pendienteTestigo', 'seguidos', 'comercio']) r[c] = r[c].map((f) => f.map((v) => red(v, 6)));
    for (const c of CUENTAS) r[c] = m.cont[c] - antes[c];
    for (const c of Object.keys(T.cuentas)) r[c] = red(T.cuentas[c] - antesT[c], 7);
    r.tratosEn = Array.from({ length: P }, (_, z) => T.tratosEn[z + 1] - tratos[z + 1]);
    r.criasEn = Array.from({ length: P }, (_, z) => T.criasEn[z + 1] - crias[z + 1]);
    r.N = m.N;
    registros.push(r);
  }
  return {
    datos: { serie, semilla, anios, segundos: Math.round((Date.now() - empieza) / 1000), parametros: m.p, columnasEn: Array.from({ length: P }, (_, z) => T.profundidad.filter((d) => d === z + 1).length), registros },
    eco: semilla === 1 ? guardarSimulacion(m, null) : null,
  };
}

if (isMainThread) {
  const { parametros, opciones: o } = leerArgumentos(process.argv.slice(2), {
    semillas: [1, 2, 3, 4, 5, 6], anios: 25, hilos: 6, limite: 0, serie: 'prueba', salida: '/tmp/eco-cola/exp26-crudos',
  });
  mkdirSync(o.salida, { recursive: true });
  const pendientes = o.semillas.filter((s) => !existsSync(join(o.salida, `${o.serie}-${s}.json`)));
  const inicio = Date.now();
  let fallos = 0;
  await Promise.all(Array.from({ length: Math.min(o.hilos, pendientes.length) }, async () => {
    while (pendientes.length) {
      if (o.limite > 0 && Date.now() - inicio > 1000 * o.limite) return;
      const semilla = pendientes.shift();
      try {
        const r = await new Promise((bien, mal) => {
          const w = new Worker(fileURLToPath(import.meta.url), { workerData: { parametros, semilla, anios: o.anios, serie: o.serie } });
          w.once('message', bien);
          w.once('error', mal);
        });
        const base = join(o.salida, `${o.serie}-${semilla}`);
        if (r.eco) writeFileSync(`${base}.eco`, new Uint8Array(r.eco));
        writeFileSync(`${base}.json.tmp`, JSON.stringify(r.datos));
        renameSync(`${base}.json.tmp`, `${base}.json`);
        const u = r.datos.registros.at(-1);
        const media = (c, a, b) => { let s = 0; let n = 0; for (let z = a; z < Math.min(b, u.n.length); z++) { s += (u[c][z] ?? 0) * u.n[z]; n += u.n[z]; } return red(s / n, 3); };
        console.log(`${o.serie} ${semilla}: año ${u.anio}, N ${u.N}, nac/org ${red(u.nacimientos / u.N, 3)}, frontera ${media('disposicion', 0, 2)} (${media('testigo', 0, 2)}), dentro ${media('disposicion', 8, 99)} (${media('testigo', 8, 99)}), tratos/org ${red(u.tratos / u.N, 3)}, reventa ${red(u.tratosReventa / u.tratos, 2)} · ${Math.round((Date.now() - inicio) / 1000)} s`);
      } catch (e) {
        fallos++;
        console.error(`${o.serie} semilla ${semilla}: ERROR ${e.stack}`);
      }
    }
  }));
  process.exit(fallos ? 1 : 0);
} else {
  parentPort.postMessage(simular(workerData));
}
