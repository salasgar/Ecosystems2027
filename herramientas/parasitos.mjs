// Parásitos con un hospedador modelo (experimento 24): simula una serie (unos parámetros,
// varias semillas) y deja las medidas de cada semilla en un JSON. No hace ningún informe:
// eso es cosa de herramientas/parasitos-analisis.mjs.
//
//   node herramientas/parasitos.mjs --parametros archivo.json --serie NOMBRE --salida CARPETA
//        [--semillas 1,2,3] [--anios 40] [--hilos 6] [--corte 0.15] [--tras 5] [clave=valor ...]
//        --tras 5: si los parásitos se extinguen, la corrida se corta 5 años después (0: no se corta)
//   node herramientas/parasitos.mjs --parametros archivo.json --arranque 3 [--semillas 1,2,3]
//        solo dice qué semillas acaban el arranque antes de ese año (un hilo)
//
// La semilla que ya tenga su JSON no se repite: se puede cortar y volver a lanzar. Junto al JSON
// queda el mundo final (NOMBRE-SEMILLA.eco, se abre en la app), por si después hace falta otra medida.
//
// Medidas (las definiciones, en la ficha):
//   cada 90 días  población, infectados, robo y su testigo, nivel de fotosíntesis; diversidad
//                 de los cromosomas y de los modelos en una muestra; grupos; incidencia de la
//                 infección en los 5 días siguientes según la abundancia del tipo.
//   cada año      foto de todos los cromosomas y modelos: con las marcas que heredan las crías
//                 se sabe de quién desciende cada uno un año después. De ahí salen los cambios
//                 por generación, la descendencia según la abundancia y los clados que conviven.
//   cada 5 años   las letras de la muestra de organismos y de la de modelos, tal cual.
//
// Medir no gasta azar del mundo ni cambia nada. Misma semilla y parámetros, mismo resultado.

import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { existsSync, mkdirSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

import { crearMundo, sembrar, activarRastro } from '../js/motor/mundo.js';
import { avanzar } from '../js/motor/ciclo.js';
import { crearAzar, entero32 } from '../js/motor/azar.js';
import { LARGO_CODIGO, LARGO_NIVEL, posicionDe } from '../js/motor/cromosoma.js';
import { guardarSimulacion } from '../js/motor/serializar.js';
import { podriaInfectar, infectados } from '../js/motor/parasitos.js';
import { leerArgumentos } from './argumentos.mjs';

const DIAS_MUESTRA = 90;
const DIAS_INCIDENCIA = 5;
const MUESTRA = 200;       // organismos (y parásitos) de la muestra para las distancias
const GRUPO_MINIMO = 0.02; // un grupo cuenta si tiene al menos esta parte de la muestra
const PROFUNDIDADES = [1, 2, 5, 10]; // años de separación con los que se buscan clados
const CLADO_MINIMO = 0.05;
const TRAMOS = [0.05, 0.15, 0.35, 0.65]; // límites de los tramos fijos de abundancia

const red = (v, n = 5) => (Number.isFinite(v) ? Number(v.toPrecision(n)) : null);
const media = (v) => (v.length ? v.reduce((a, b) => a + b, 0) / v.length : NaN);

/** Letras distintas entre dos trozos de L letras. */
function distintas(a, da, b, db, L) {
  let d = 0;
  for (let k = 0; k < L; k++) if (a[da + k] !== b[db + k]) d++;
  return d;
}

/** Grupos por enlace simple: dos están en el mismo si hay una cadena de parecidos con menos de `corte`. `D`: matriz n×n. */
function grupos(D, n, corte) {
  const padre = Int32Array.from({ length: n }, (_, i) => i);
  const raiz = (i) => { while (padre[i] !== i) { padre[i] = padre[padre[i]]; i = padre[i]; } return i; };
  for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) if (D[i * n + j] < corte) padre[raiz(i)] = raiz(j);
  const cuenta = new Map();
  for (let i = 0; i < n; i++) cuenta.set(raiz(i), (cuenta.get(raiz(i)) ?? 0) + 1);
  return [...cuenta.values()].sort((a, b) => b - a);
}

/** Diversidad de n cadenas de L letras (array de comienzos `desde` en `letras`). */
function diversidad(letras, desde, L, corte) {
  const n = desde.length;
  if (n < 2) return { n, distancia: null, tipos: null, grupos: null, mayor: null };
  const D = new Float32Array(n * n);
  let suma = 0;
  let parecidos = 0;
  let parecidos2 = 0;
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < i; j++) {
      const d = distintas(letras, desde[i], letras, desde[j], L) / L;
      D[i * n + j] = d;
      suma += d;
      if (d < corte) parecidos++;
      if (d < 2 * corte) parecidos2++;
    }
  }
  const pares = (n * (n - 1)) / 2;
  const g = grupos(D, n, corte);
  return {
    n, distancia: red(suma / pares),
    tipos: red(pares / Math.max(parecidos, 1)), // 1 / probabilidad de que dos al azar sean del mismo tipo
    tiposAnchos: red(pares / Math.max(parecidos2, 1)), // lo mismo con el doble de corte
    grupos: g.filter((x) => x >= GRUPO_MINIMO * n).length, mayor: red(g[0] / n),
  };
}

function simular({ parametros, semilla, anios, corte, tras }) {
  const m = crearMundo(parametros, semilla);
  sembrar(m);
  activarRastro(m, 1); // la marca de los organismos: su número en la última foto
  const par = m.parasitos;
  const p = m.p;
  const L = m.largoCromosoma;
  const D = p.ciclosPorDia;
  const A = p.diasPorAnio;
  const M = par.M;
  const secuencia = m.tablaCodigo.fotosintesis;
  const total = LARGO_CODIGO + LARGO_NIVEL;
  const propio = crearAzar(semilla ^ 0x24242424); // para elegir muestras; no toca el del mundo
  const alAzar = (n) => Math.floor((entero32(propio) / 4294967296) * n);
  const elegir = (lista, cuantos) => {
    const v = Int32Array.from(lista);
    const c = Math.min(cuantos, v.length);
    for (let k = 0; k < c; k++) { const q = k + alAzar(v.length - k); const x = v[q]; v[q] = v[k]; v[k] = x; }
    return v.subarray(0, c);
  };
  const sitios = () => { const v = []; for (let i = 0; i < m.N; i++) for (let k = 0; k < par.hay[i]; k++) v.push(i * M + k); return v; };
  /** Posiciones de la copia que cuenta de la fotosíntesis, marcadas con 1. */
  const utiles = (letras, desde) => {
    const u = new Uint8Array(L);
    const pos = posicionDe(letras, desde, L, secuencia);
    if (pos >= 0) for (let k = 0; k < total; k++) u[(pos + k) % L] = 1;
    return u;
  };
  /** De cada organismo, con una muestra de referencia: abundancia de su tipo (parte a menos de `corte`) y distancia media. */
  const abundancias = () => {
    const ref = elegir(Array.from({ length: m.N }, (_, i) => i), MUESTRA);
    const tope = corte * L;
    const a = new Float64Array(m.N);
    const lejos = new Float64Array(m.N);
    for (let i = 0; i < m.N; i++) {
      let c = 0;
      let n = 0;
      for (const r of ref) {
        if (r === i) continue;
        n++;
        const d = distintas(m.cromosoma, i * L, m.cromosoma, r * L, L);
        lejos[i] += d / L;
        if (d < tope) c++;
      }
      a[i] = n ? c / n : 0;
      if (n) lejos[i] /= n;
    }
    return { a, lejos };
  };
  /** Tercio (0 = raros) de cada valor; los empates, al azar. */
  const tercios = (a) => {
    const n = a.length;
    const azar = Float64Array.from({ length: n }, () => entero32(propio));
    const orden = Int32Array.from({ length: n }, (_, i) => i).sort((x, y) => a[x] - a[y] || azar[x] - azar[y]);
    const t = new Uint8Array(n);
    orden.forEach((i, k) => { t[i] = Math.min(2, Math.floor((3 * k) / n)); });
    return t;
  };

  const tramoDe = (v) => { let k = 0; while (k < TRAMOS.length && v >= TRAMOS[k]) k++; return k; };
  const muestras = [];
  const genomas = [];
  const aniosFoto = [];
  let pendiente = null; // organismos sanos que se vuelven a mirar a los 5 días
  let foto = null;      // la del último fin de año
  const ascendencia = []; // por foto: de quién desciende cada uno en la anterior
  let contAntes = { ...m.cont };

  const medir = (dia) => {
    const N = m.N;
    const x = { dia, N, infectados: 0 };
    if (N === 0) { muestras.push(x); return; }
    let foton = 0, foton2 = 0, eSanos = 0, eInf = 0, edadS = 0, edadI = 0;
    for (let i = 0; i < N; i++) {
      const nivel = (m.fotosintesis[i] * 14) / 100;
      foton += nivel;
      foton2 += nivel * nivel;
      if (par.hay[i] > 0) { x.infectados++; eInf += m.energia[i]; edadI += m.t - m.nacimiento[i]; } else { eSanos += m.energia[i]; edadS += m.t - m.nacimiento[i]; }
    }
    x.nivel = red(foton / N);
    x.nivelDesviacion = red(Math.sqrt(Math.max(0, foton2 / N - (foton / N) ** 2)));
    x.energiaSanos = red(eSanos / (N - x.infectados));
    x.energiaInfectados = red(eInf / x.infectados);
    x.edadSanos = red(edadS / (N - x.infectados) / D);
    x.edadInfectados = red(edadI / x.infectados / D);
    const losSitios = sitios();
    if (losSitios.length) {
      const lr = losSitios.map((s) => Math.log(par.robo[s])).sort((a, b) => a - b);
      x.robo = red(Math.exp(media(lr)));
      x.robo10 = red(Math.exp(lr[Math.floor(0.1 * lr.length)]));
      x.robo90 = red(Math.exp(lr[Math.floor(0.9 * lr.length)]));
      x.testigo = red(Math.exp(media(losSitios.map((s) => Math.log(par.testigoRobo[s])))));
    }
    const c = m.cont;
    for (const k of ['nacimientos', 'muertesAzar', 'muertesInanicion', 'criasParasitos', 'criasParasitosPerdidas', 'muertesInfectados']) x[k] = c[k] - contAntes[k];
    contAntes = { ...c };
    // Diversidad de los organismos y de los modelos.
    const h = elegir(Array.from({ length: N }, (_, i) => i), MUESTRA);
    x.hosp = diversidad(m.cromosoma, Array.from(h, (i) => i * L), L, corte);
    // Variedad por posición (1 − Σ frecuencia²), en las letras de la fotosíntesis y en las demás.
    const u = new Float64Array(L);
    for (const i of h) { const v = utiles(m.cromosoma, i * L); for (let k = 0; k < L; k++) u[k] += v[k]; }
    let vU = 0, nU = 0, vI = 0, nI = 0;
    for (let k = 0; k < L; k++) {
      const f = [0, 0, 0, 0, 0];
      for (const i of h) f[m.cromosoma[i * L + k]]++;
      const het = 1 - f.reduce((s, q) => s + (q / h.length) ** 2, 0);
      if (u[k] >= h.length / 2) { vU += het; nU++; } else { vI += het; nI++; }
    }
    x.variedadUtiles = red(vU / nU);
    x.variedadInutiles = red(vI / nI);
    const guardar = dia % (5 * A) < DIAS_MUESTRA && dia > A;
    const texto = (v, desde) => Array.from(v.subarray(desde, desde + L)).join('');
    if (guardar) genomas.push({ dia, organismos: Array.from(h, (i) => [texto(m.cromosoma, i * L), par.hay[i], red(m.fotosintesis[i])]), modelos: [] });
    if (losSitios.length) {
      const s = elegir(losSitios, MUESTRA);
      if (guardar) genomas.at(-1).modelos = Array.from(s, (q) => [texto(par.modelo, q * L), red(par.robo[q])]);
      x.par = diversidad(par.modelo, Array.from(s, (q) => q * L), L, corte);
      // Qué parte de los organismos de la muestra podría infectar un parásito medio, por parecido.
      let encajan = 0;
      for (const q of s) for (const i of h) if (podriaInfectar(m, q, i)) encajan++;
      x.alcance = red(encajan / (s.length * h.length));
      x.distanciaPropia = red(media(Array.from(s, (q) => distintas(par.modelo, q * L, m.cromosoma, Math.floor(q / M) * L, L) / L)));
    }
    // Infección según la abundancia del tipo: cuántos lo están ahora, y a quién le pasa en los 5 días siguientes.
    if (x.infectados > 0) {
      const unos = elegir(losSitios, 50); // parásitos con los que se mira a quién podrían infectar
      const e3 = [0, 0, 0];
      const { a } = abundancias();
      const t = tercios(a);
      const n3 = [0, 0, 0], i3 = [0, 0, 0], a3 = [0, 0, 0];
      const sanos = [];
      for (let i = 0; i < N; i++) {
        n3[t[i]]++;
        a3[t[i]] += a[i];
        let e = 0;
        for (const q of unos) if (podriaInfectar(m, q, i)) e++;
        e3[t[i]] += e / unos.length;
        if (par.hay[i] > 0) i3[t[i]]++;
        else sanos.push([m.celda[i], m.nacimiento[i], t[i], a[i]]);
      }
      x.abundancia3 = a3.map((v, k) => red(v / n3[k]));
      x.encaje3 = e3.map((v, k) => red(v / n3[k])); // parte de los parásitos que podrían infectar a uno de ese tercio
      x.prevalencia3 = i3.map((v, k) => red(v / n3[k]));
      pendiente = { sanos, x };
    }
    muestras.push(x);
  };

  /** A los 5 días: de los sanos de entonces que siguen vivos, cuántos se han infectado, por tercios de abundancia. */
  const mirarIncidencia = () => {
    const n = [0, 0, 0], inf = [0, 0, 0];
    for (const [celda, nac, t] of pendiente.sanos) {
      const i = m.rejilla[celda];
      if (i < 0 || m.nacimiento[i] !== nac) continue;
      n[t]++;
      if (par.hay[i] > 0) inf[t]++;
    }
    pendiente.x.vigilados3 = n;
    pendiente.x.contagiados3 = inf;
    pendiente = null;
  };

  const fotografiar = (dia) => {
    const N = m.N;
    const x = { dia, N, infectados: infectados(m) };
    if (foto !== null && N > 0) {
      // Cambios por generación en las letras que no son de la fotosíntesis (de los organismos)
      // y en todo el modelo (de los parásitos), a lo largo de cada línea de antepasados.
      const mapa = new Int32Array(N);
      let sLetras = 0, sGen = 0, sSitios = 0, sU = 0, sUS = 0;
      const hijos = new Float64Array(foto.N);
      for (let i = 0; i < N; i++) {
        const a = m.rastro[i];
        mapa[i] = a;
        hijos[a]++;
        const u = foto.utiles[a];
        let d = 0, dU = 0, nU = 0;
        for (let k = 0; k < L; k++) {
          const dif = m.cromosoma[i * L + k] !== foto.cromosoma[a * L + k] ? 1 : 0;
          if (u[k]) { nU++; dU += dif; } else d += dif;
        }
        sLetras += d; sSitios += L - nU; sU += dU; sUS += nU;
        sGen += par.generacion[i] - foto.generacion[a];
      }
      ascendencia.push(mapa);
      x.gen = red(sGen / N);
      x.cambioInutiles = red(sLetras / sSitios); // fracción de letras cambiadas en un año
      x.cambioUtiles = red(sU / sUS);
      // Descendientes un año después, por tercios de abundancia al empezar (1 = lo que toca de media).
      const w = [0, 0, 0], n = [0, 0, 0];
      for (let a = 0; a < foto.N; a++) { w[foto.tercio[a]] += hijos[a]; n[foto.tercio[a]]++; }
      x.descendencia3 = w.map((v, k) => red((v / n[k]) / (N / foto.N)));
      x.abundancia3 = foto.abundancia3;
      // Y por tercios de distancia media a los demás (0 = los más distintos), que existe aunque todos sean del mismo tipo.
      const wl = [0, 0, 0], nl = [0, 0, 0];
      for (let a = 0; a < foto.N; a++) { wl[foto.tercioLejos[a]] += hijos[a]; nl[foto.tercioLejos[a]]++; }
      x.descendenciaLejos3 = wl.map((v, k) => red((v / nl[k]) / (N / foto.N)));
      x.lejos3 = foto.lejos3;
      x.nivel3 = foto.nivel3; // nivel medio de fotosíntesis de cada tercio
      // Lo mismo solo entre los que tienen el nivel de fotosíntesis más frecuente (tercios hechos entre ellos): así
      // «ser distinto» no se confunde con «tener mejor fotosíntesis». 1 = la media de ese grupo.
      const wn = [0, 0, 0], nn = [0, 0, 0];
      for (let a = 0; a < foto.N; a++) { const t = foto.tercioNivel[a]; if (t < 3) { wn[t] += hijos[a]; nn[t]++; } }
      const mediaGrupo = (wn[0] + wn[1] + wn[2]) / (nn[0] + nn[1] + nn[2]);
      x.mismoNivel = { nivel: foto.nivelModal, n: nn[0] + nn[1] + nn[2], descendientes: wn[0] + wn[1] + wn[2], descendencia3: wn.map((v, k) => red((v / nn[k]) / mediaGrupo)) };
      // Lo mismo por tramos fijos de abundancia y según si estaba infectado al empezar: [organismos, descendientes].
      const porTramo = Array.from({ length: 2 * (TRAMOS.length + 1) }, () => [0, 0]);
      for (let a = 0; a < foto.N; a++) { const q = porTramo[2 * tramoDe(foto.abundancia[a]) + (foto.infectado[a] ? 1 : 0)]; q[0]++; q[1] += hijos[a]; }
      x.porTramo = porTramo; // en orden: tramo 0 sanos, tramo 0 infectados, tramo 1 sanos…
      x.infectadosAntes = foto.infectado.reduce((q, v) => q + v, 0) / foto.N;
      // Parásitos.
      let pLetras = 0, pGen = 0, pn = 0;
      for (const s of sitios()) {
        const a = par.marca[s];
        if (a < 0 || foto.modelos === null) continue;
        pLetras += distintas(par.modelo, s * L, foto.modelos, a * L, L);
        pGen += par.generacionPar[s] - foto.generacionPar[a];
        pn++;
      }
      if (pn) { x.genPar = red(pGen / pn); x.cambioModelo = red(pLetras / (pn * L)); }
      // Clados: descendientes de un mismo organismo de hace T años, con al menos el 5 % de la población.
      x.clados = PROFUNDIDADES.map((T) => {
        if (ascendencia.length < T) return null;
        const cuenta = new Map();
        for (let i = 0; i < N; i++) {
          let a = i;
          for (let q = 0; q < T; q++) a = ascendencia[ascendencia.length - 1 - q][a];
          cuenta.set(a, (cuenta.get(a) ?? 0) + 1);
        }
        const v = [...cuenta.values()];
        return [v.filter((c) => c >= CLADO_MINIMO * N).length, red(1 / v.reduce((s, c) => s + (c / N) ** 2, 0))];
      });
      aniosFoto.push(x);
      if (ascendencia.length > 10) ascendencia.shift();
    }
    // La foto nueva.
    const { a, lejos } = abundancias();
    const tercio = tercios(a);
    const tercioLejos = tercios(lejos.map((v) => -v)); // 0 = los más distintos de los demás
    const s3 = [0, 0, 0], n3 = [0, 0, 0];
    for (let i = 0; i < N; i++) { s3[tercio[i]] += a[i]; n3[tercio[i]]++; }
    const losSitios = sitios();
    const l3 = [0, 0, 0], v3 = [0, 0, 0];
    const cuantosNivel = new Int32Array(LARGO_NIVEL * 16 + 1);
    const nivel = Uint8Array.from({ length: N }, (_, i) => Math.round((m.fotosintesis[i] * 14) / 100));
    for (let i = 0; i < N; i++) { l3[tercioLejos[i]] += lejos[i]; v3[tercioLejos[i]] += nivel[i]; cuantosNivel[nivel[i]]++; }
    const nivelModal = cuantosNivel.indexOf(Math.max(...cuantosNivel));
    const delNivel = [];
    for (let i = 0; i < N; i++) if (nivel[i] === nivelModal) delNivel.push(i);
    const tercioNivel = new Uint8Array(N).fill(9); // 9 = es de otro nivel
    tercios(Float64Array.from(delNivel, (i) => -lejos[i])).forEach((t, k) => { tercioNivel[delNivel[k]] = t; });
    foto = {
      N, tercioLejos, tercioNivel, nivelModal, nivel3: v3.map((v, k) => red(v / n3[k])), lejos3: l3.map((v, k) => red(v / n3[k])), cromosoma: m.cromosoma.slice(0, N * L), generacion: par.generacion.slice(0, N),
      utiles: Array.from({ length: N }, (_, i) => utiles(m.cromosoma, i * L)),
      tercio, abundancia: a, infectado: Uint8Array.from({ length: N }, (_, i) => (par.hay[i] > 0 ? 1 : 0)), abundancia3: s3.map((v, k) => red(v / n3[k])),
      modelos: losSitios.length ? new Uint8Array(losSitios.length * L) : null,
      generacionPar: new Int32Array(losSitios.length),
    };
    for (let i = 0; i < N; i++) m.rastro[i] = i;
    losSitios.forEach((s, q) => {
      foto.modelos.set(par.modelo.subarray(s * L, (s + 1) * L), q * L);
      foto.generacionPar[q] = par.generacionPar[s];
      par.marca[s] = q;
    });
  };

  const inicio = Date.now();
  const total_ = Math.round(anios * A);
  let siembra = null, sinParasitos = null, extinta = null, cortada = null;
  for (let dia = 1; dia <= total_; dia++) {
    avanzar(m, D);
    if (siembra === null && par.sembrados) siembra = dia;
    if (siembra !== null && sinParasitos === null && par.vivos === 0) sinParasitos = dia;
    if (m.N === 0 && !m.arranque.activo) { extinta = dia; medir(dia); break; }
    if (pendiente !== null && dia === pendiente.x.dia + DIAS_INCIDENCIA) mirarIncidencia();
    if (dia % DIAS_MUESTRA === 0) medir(dia);
    if (dia % A === 0 && !m.arranque.activo) fotografiar(dia);
    if (tras > 0 && sinParasitos !== null && p.parasitosIniciales > 0 && dia % A === 0 && dia - sinParasitos >= tras * A) cortada = dia;
    if (dia % A === 0) {
      const u = muestras[muestras.length - 1];
      parentPort.postMessage({ texto: `año ${dia / A}: N ${m.N} infectados ${u.infectados} robo ${u.robo ?? '—'} nivel ${u.nivel} distancia ${u.hosp?.distancia} tipos ${u.hosp?.tipos} grupos ${u.hosp?.grupos} · modelos: tipos ${u.par?.tipos ?? '—'} alcance ${u.alcance ?? '—'}` });
    }
    if (cortada !== null) break;
  }
  parentPort.postMessage({
    mundo: guardarSimulacion(m, null),
    fin: {
      semilla, anios, corte, parametros: p, finArranque: m.arranque.activo ? null : m.arranque.diaFin,
      siembra, sinParasitos, extinta, cortada, segundos: Math.round((Date.now() - inicio) / 1000),
      cont: m.cont, muestras, anuales: aniosFoto, genomas,
    },
  });
}

if (!isMainThread) {
  simular(workerData);
} else {
  const { parametros, opciones: o } = leerArgumentos(process.argv.slice(2), {
    serie: 'prueba', salida: '/tmp/eco-cola/exp24-crudos', semillas: [1, 2, 3, 4, 5, 6], anios: 40, hilos: 6, corte: 0.15, tras: 5, arranque: 0,
  });
  const p = crearMundo(parametros, 1).p;
  if (p.parasitos !== 'si') { console.error('Hace falta cromosoma = si y parasitos = si (el control sin ellos es parasitosIniciales = 0).'); process.exit(1); }
  if (p.mutacionLongitud > 0 || p.mutacionLongitudCiclo > 0) { console.error('Las distancias se miden posición a posición: hacen falta mutacionLongitud = 0 y mutacionLongitudCiclo = 0.'); process.exit(1); }
  if (o.arranque > 0) {
    const valen = [];
    for (const semilla of o.semillas) {
      const m = crearMundo({ ...p, parasitosIniciales: 0 }, semilla);
      sembrar(m);
      while (m.arranque.activo && m.t < o.arranque * p.diasPorAnio * p.ciclosPorDia) avanzar(m, p.ciclosPorDia);
      if (!m.arranque.activo) valen.push(semilla);
      console.log(`semilla ${semilla}: ${m.arranque.activo ? 'no acaba' : `día ${m.arranque.diaFin}`}`);
    }
    console.log(`Acaban antes del año ${o.arranque}: ${valen.join(',')}`);
    process.exit(0);
  }
  mkdirSync(o.salida, { recursive: true });
  const archivo = (s) => join(o.salida, `${o.serie}-${s}.json`);
  const cola = o.semillas.filter((s) => !existsSync(archivo(s)));
  console.log(`${o.serie}: ${p.columnas}×${p.filas}, ${o.anios} años, semillas ${cola.join(',') || 'todas hechas'} · umbral ${p.umbralInfeccion} · cría ${p.energiaCriaParasito} · luz ${p.modoLuz} ${p.ganancia} · mortalidad ${p.mortalidad}`);
  await new Promise((resolver, rechazar) => {
    let enMarcha = 0;
    const lanzar = () => {
      if (enMarcha === 0 && cola.length === 0) { resolver(); return; }
      while (enMarcha < o.hilos && cola.length > 0) {
        const semilla = cola.shift();
        enMarcha++;
        const w = new Worker(fileURLToPath(import.meta.url), { workerData: { parametros, semilla, anios: o.anios, corte: o.corte, tras: o.tras } });
        w.on('message', (x) => {
          if (x.texto) console.error(`${o.serie} ${semilla} ${x.texto}`);
          else {
            writeFileSync(join(o.salida, `${o.serie}-${semilla}.eco`), new Uint8Array(x.mundo));
            // Se escribe con otro nombre y se cambia al final: un JSON a medias no cuenta como hecho.
            writeFileSync(`${archivo(semilla)}.tmp`, JSON.stringify(x.fin));
            renameSync(`${archivo(semilla)}.tmp`, archivo(semilla));
            console.log(`${o.serie} semilla ${semilla}: ${x.fin.segundos} s, N ${x.fin.muestras.at(-1).N}, infectados ${x.fin.muestras.at(-1).infectados}${x.fin.sinParasitos ? `, sin parásitos desde el día ${x.fin.sinParasitos}` : ''}${x.fin.extinta ? `, extinta el día ${x.fin.extinta}` : ''}${x.fin.cortada ? `, cortada el día ${x.fin.cortada}` : ''}`);
          }
        });
        w.on('error', rechazar);
        w.on('exit', () => { enMarcha--; lanzar(); });
      }
    };
    lanzar();
  });
}
